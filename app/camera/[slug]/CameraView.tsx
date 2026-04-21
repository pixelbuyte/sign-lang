"use client";

import { LiveCameraSession } from "@/components/camera/LiveCameraSession";
import type { Sign } from "@/lib/types";

export function CameraView({ sign }: { sign: Sign }) {
  return <LiveCameraSession sign={sign} />;
}
