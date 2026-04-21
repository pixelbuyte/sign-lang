"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HAND_CONNECTIONS } from "@/lib/hand-connections";
import type { Results } from "@mediapipe/hands";
import { ReferenceSketch } from "./ReferenceSketch";
import { drawSkeletonOverlay } from "@/lib/draw-skeleton";
import { handsCdnUrl } from "@/lib/mediapipe-version";
import { pickHandLandmarks } from "@/lib/hand-selection";
import { smoothLandmarks, pushSmoothedConfidence } from "@/lib/smooth";
import {
  classifyAgainstTarget,
  feedbackMessage,
} from "@/lib/classifier";
import { loadProgress, recordAttempt } from "@/lib/progress-storage";
import { useProgress } from "@/components/providers/ProgressProvider";
import { useSettings } from "@/components/providers/SettingsProvider";
import type { Sign } from "@/lib/types";
import type { Landmark } from "@/lib/types";

type Phase = "idle" | "loading" | "live" | "denied" | "error";

export function LiveCameraSession({ sign }: { sign: Sign }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const handsRef = useRef<import("@mediapipe/hands").Hands | null>(null);
  const smoothRef = useRef<Landmark[] | null>(null);
  const confBuffer = useRef<{ t: number; v: number }[]>([]);
  const lastCountedCorrect = useRef(false);

  const { replace } = useProgress();
  const { settings } = useSettings();

  const [phase, setPhase] = useState<Phase>("idle");
  const [statusMsg, setStatusMsg] = useState<string>(
    "Camera is off. Start when you are ready — nothing is recorded.",
  );
  const [feedback, setFeedback] = useState<string>("");
  const [confidence, setConfidence] = useState<number>(0);

  const width = 640;
  const height = 480;

  const stopLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const cleanup = useCallback(async () => {
    stopLoop();
    const v = videoRef.current;
    if (v?.srcObject) {
      for (const t of (v.srcObject as MediaStream).getTracks()) t.stop();
      v.srcObject = null;
    }
    if (handsRef.current) {
      await handsRef.current.close();
      handsRef.current = null;
    }
    smoothRef.current = null;
    confBuffer.current = [];
  }, [stopLoop]);

  useEffect(() => {
    return () => {
      void cleanup();
    };
  }, [cleanup]);

  const onResults = useCallback(
    (results: Results) => {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      if (!canvas || !video) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const landmarks = results.multiHandLandmarks ?? [];
      const handed = results.multiHandedness ?? [];

      const picked = pickHandLandmarks(landmarks, handed, settings.dominantHand);

      if (!picked) {
        setStatusMsg("No hand detected — place your hand in view.");
        smoothRef.current = null;
        ctx.clearRect(0, 0, width, height);
        setFeedback("");
        setConfidence(0);
        return;
      }

      const visAvg =
        picked.reduce((a, p) => a + (p.visibility ?? 1), 0) / picked.length;
      if (landmarks.length > 1) {
        setStatusMsg(
          "Multiple hands detected — use one hand or set dominance in Settings.",
        );
      } else if (visAvg < 0.45) {
        setStatusMsg(
          "Lighting is low — move to a brighter area or adjust your camera.",
        );
      } else {
        setStatusMsg("Tracking…");
      }

      const asLandmark: Landmark[] = picked.map((p) => ({
        x: p.x,
        y: p.y,
        z: p.z,
        visibility: p.visibility,
      }));

      smoothRef.current = smoothLandmarks(smoothRef.current, asLandmark, 0.4);
      const displayLm = smoothRef.current ?? asLandmark;

      drawSkeletonOverlay(
        ctx,
        displayLm,
        HAND_CONNECTIONS,
        width,
        height,
        sign.canonical_skeleton,
      );

      const raw = classifyAgainstTarget(displayLm, sign);
      const now = performance.now();
      const smoothed = pushSmoothedConfidence(
        confBuffer.current,
        raw.confidence,
        now,
        200,
      );
      setConfidence(smoothed);
      const msg = feedbackMessage(sign.label, smoothed, sign.tips);
      setFeedback(msg);

      const ok = smoothed >= 0.72 && raw.predictedSlug === sign.slug;
      if (ok && !lastCountedCorrect.current) {
        lastCountedCorrect.current = true;
        replace(recordAttempt(loadProgress(), sign.id, true));
      } else if (!ok) {
        lastCountedCorrect.current = false;
      }
    },
    [height, replace, settings.dominantHand, sign, width],
  );

  const startCamera = useCallback(async () => {
    lastCountedCorrect.current = false;
    setPhase("loading");
    setFeedback("");
    try {
      const { Hands } = await import("@mediapipe/hands");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play();

      const hands = new Hands({
        locateFile: (file) => handsCdnUrl(file),
      });
      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
        selfieMode: true,
      });
      hands.onResults(onResults);
      await hands.initialize();
      handsRef.current = hands;

      const loop = () => {
        const h = handsRef.current;
        const vid = videoRef.current;
        if (h && vid?.readyState === 4) {
          void h.send({ image: vid });
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
      setPhase("live");
      setStatusMsg("Tracking…");
    } catch (e) {
      console.error(e);
      if (e instanceof DOMException && e.name === "NotAllowedError") {
        setPhase("denied");
        setStatusMsg(
          "Camera permission denied. You can still use Learn and Practice modes.",
        );
      } else {
        setPhase("error");
        setStatusMsg("Could not start camera. Check browser support and HTTPS.");
      }
    }
  }, [onResults]);

  const stopCamera = useCallback(async () => {
    await cleanup();
    setPhase("idle");
    setStatusMsg("Camera stopped.");
    setFeedback("");
    setConfidence(0);
  }, [cleanup]);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-xl border border-[var(--sk-border)] bg-black">
          <video
            ref={videoRef}
            className="h-[480px] w-full object-cover opacity-90"
            width={width}
            height={height}
            playsInline
            muted
            aria-label="Live camera preview for sign practice"
          />
          <canvas
            ref={canvasRef}
            width={width}
            height={height}
            className="pointer-events-none absolute inset-0 h-[480px] w-full"
            aria-hidden
          />
          {phase === "idle" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55 p-4 text-center text-white">
              <p className="max-w-sm text-sm">
                Camera stays off until you press Start. Your video is processed
                locally for hand landmarks only.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-[var(--sk-border)] bg-[var(--sk-surface)] p-4">
          <h2 className="text-lg font-semibold text-[var(--sk-fg)]">
            Correct pose — {sign.label}
          </h2>
          <div className="rounded-lg bg-[var(--sk-surface-2)] p-3">
            <ReferenceSketch landmarks={sign.canonical_skeleton} title={sign.label} />
          </div>
          <video
            className="w-full max-w-md rounded-lg border border-[var(--sk-border)]"
            src={sign.canonical_video_url}
            autoPlay
            loop
            muted
            playsInline
            controls
            aria-label={`Looping reference video for ${sign.label}`}
          />
          <p className="text-sm text-[var(--sk-muted)]">{sign.description}</p>
          <p className="text-sm font-medium text-[var(--sk-fg)]">
            Tips: {sign.tips}
          </p>
        </div>
      </div>

      <div
        className="flex flex-col gap-3 rounded-xl border border-[var(--sk-border)] bg-[var(--sk-surface-2)] p-4"
        role="region"
        aria-label="Recognition feedback"
      >
        <div className="flex flex-wrap items-center gap-3">
          {phase === "idle" || phase === "denied" || phase === "error" ? (
            <button
              type="button"
              onClick={() => void startCamera()}
              className="rounded-lg bg-[var(--sk-accent)] px-4 py-2 text-sm font-semibold text-[var(--sk-on-accent)]"
            >
              Start camera
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void stopCamera()}
              className="rounded-lg border border-[var(--sk-border)] px-4 py-2 text-sm font-medium text-[var(--sk-fg)]"
            >
              Stop camera
            </button>
          )}
          <span className="text-sm text-[var(--sk-muted)]">{statusMsg}</span>
        </div>
        <p className="text-sm text-[var(--sk-muted)]">
          Confidence: {(confidence * 100).toFixed(0)}%
        </p>
        <div
          className="min-h-[2.5rem] text-base font-medium text-[var(--sk-fg)]"
          aria-live="polite"
          aria-atomic="true"
        >
          {feedback || "Feedback appears here when your hand is visible."}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/sign/${sign.slug}`}
            className="rounded-lg border border-[var(--sk-border)] px-4 py-2 text-sm"
          >
            Back to lesson
          </Link>
          <button
            type="button"
            className="rounded-lg border border-[var(--sk-border)] px-4 py-2 text-sm"
            onClick={() => {
              lastCountedCorrect.current = false;
              confBuffer.current = [];
              setFeedback("");
              setConfidence(0);
            }}
          >
            Retry scoring
          </button>
          <Link
            href="/camera"
            className="rounded-lg border border-[var(--sk-border)] px-4 py-2 text-sm"
          >
            Pick another sign
          </Link>
        </div>
      </div>
    </div>
  );
}
