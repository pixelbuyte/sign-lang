# SignSketch — Product & Engineering Specification

**Document type:** Cursor generation basis (MVP)  
**Version:** 1.0  
**Stack target:** Next.js (App Router), TypeScript, Tailwind CSS, optional shadcn/ui  
**Hosting:** Vercel (frontend); optional Supabase (backend)

This specification is organized into **eight printable pages** (use “Page N” markers when splitting for PDF or Cursor context windows).

---

## Page 1 — Vision, Summary, and Success Metrics

### Project title

**SignSketch** — Sign Language Learning Web App with Live Hand-Pose Overlay and Real-Time Feedback

### One-paragraph summary

Build a **browser-first** web application that teaches American Sign Language (ASL), starting with **50 core signs**. Learners use short looping videos or GIFs, structured lessons, and two practice modes (**recognition** and **recall**). A **live camera mode** captures the webcam, runs hand tracking, draws a **21-point hand skeleton overlay**, and compares the user’s pose to a **canonical pose** for the selected sign. The app must return **immediate, human-readable feedback** (for example: “Yes, correct!”, “Almost — rotate your hand”, “Try again”), show the **correct pose side-by-side** (sketch + video), and **persist progress**. The MVP must be **production-deployable**, **accessible**, and **performant** on modern laptops and common mobile browsers.

### Primary goals

1. Teach **50 core ASL signs** with clear lessons and practice flows.
2. Provide **live camera mode** with hand-pose overlay and real-time feedback for **at least 20 signs** in MVP (stretch: 20–30).
3. Enable a user to **start camera mode and receive first meaningful feedback within ~30 seconds** of opt-in (permission + model load).

### Success metrics (MVP)

| Metric | Target |
|--------|--------|
| Time to first “Correct!” (beginner, controlled setup) | ≤ 2 minutes |
| Static-sign recognition accuracy (controlled lighting) | ≥ 75% |
| Engagement (sign interactions, first 30 days post-launch) | 1,000 interactions |
| Account conversion (if auth enabled) | 5% of active users |

### Non-goals for MVP (explicit)

- Full conversational ASL or grammar curriculum.
- Native mobile apps (see post-MVP).
- Guaranteed accuracy in poor lighting without UX messaging and fallbacks.

---

## Page 2 — Audience, MVP Scope, and Content

### Target personas

1. **Beginner learner (16–45):** Social or workplace motivation; mobile and desktop; wants quick wins and visual feedback.
2. **Educator:** Demonstrates signs and assigns practice; needs predictable flows for a classroom.
3. **Accessibility advocate:** Cares about inclusive design; may contribute content or test with assistive technology.

### MVP — must ship

**Content**

- **50 ASL signs:** alphabet, numbers, greetings, common phrases.
- Per sign: **canonical video or GIF**, **short description**, **actionable tips**, **difficulty**, **category**.

**Learn mode**

- Category grid → sign detail with **looping** canonical media and text.
- **Mark as learned** (local persistence in v1).

**Practice mode**

- **Recognition:** show video → **four** text choices → immediate feedback and score update.
- **Recall:** show video → user **types** the word (normalize: trim, case-insensitive where appropriate) → feedback.

**Live camera mode**

- Webcam preview with **hand skeleton overlay** (21 landmarks).
- **Side-by-side** reference: **static wireframe sketch** + **looping canonical video**.
- **Real-time classifier** for **20–30** signs (MVP floor: **20**).
- **Feedback messages** + **confidence** score surfaced in UI.

**Progress**

- **localStorage** for v1 (required).
- Optional **Supabase** for auth and cross-device persistence (nice-to-have in same release only if timeboxed).

**Deployment**

- **Vercel** for the Next.js app.
- **Supabase** (Postgres, Auth, Storage, Edge Functions) **if** backend features ship; otherwise static + client-only is acceptable for MVP with a migration path.

### Post-MVP (nice-to-have)

- Supabase auth and user profiles.
- More signs and **movement-based** signs (temporal model).
- Webcam recording and review.
- Shareable progress cards (social).
- Mobile wrapper (Capacitor / Expo).
- Admin upload UI for new signs.

---

## Page 3 — Technical Architecture and Stack

### Recommended stack

| Layer | Choice |
|-------|--------|
| UI | Next.js (React) + TypeScript + Tailwind CSS; **shadcn/ui** optional |
| Hand tracking | **MediaPipe Hands** (WASM / WebGL) or `@mediapipe/hands` via **TensorFlow.js** |
| Classification | **TensorFlow.js**: KNN or small MLP on landmark-derived features; geometric baseline acceptable for MVP |
| Media | Supabase Storage, **or** BunnyCDN / comparable |
| Backend (optional) | Supabase: Postgres + Auth + Storage + Edge Functions |
| Analytics | Plausible or **events table** in Postgres |
| CI | GitHub Actions |

### High-level architecture (logical)

1. **Content layer:** static or CDN-backed assets + JSON metadata (signs, categories, canonical skeletons).
2. **Client runtime:** camera → MediaPipe → landmarks → feature extraction → classifier → smoothed prediction → UI state.
3. **Progress layer:** `localStorage` adapter (v1); optional Supabase sync adapter behind the same interface.

### Performance principles

- **Lazy-load** TensorFlow.js and MediaPipe **only when** entering live camera mode.
- Prefer **Web Worker** for tracking if integration cost allows; otherwise throttle inference (see Page 7).
- Draw overlay with **`requestAnimationFrame`**; avoid blocking the main thread beyond budget.

---

## Page 4 — UX, UI Layout, Sketch Style, Accessibility

### Global information architecture

- **Header:** app name, compact progress summary, settings (contrast, font scale, hand dominance).
- **Main:** mode switcher — Learn | Practice | **Live Camera** (camera is never auto-started).

### Live camera screen layout (desktop-first, responsive)

| Region | Content |
|--------|---------|
| **Left** | Live camera (~640×480 logical); **semi-transparent** skeleton overlay on canvas. |
| **Right** | **Correct pose card:** SVG wireframe (canonical) → looping video/GIF → label + tips (“Palm faces out”, “Fingers together”). |
| **Bottom** | **Feedback bar:** confidence %, human message, **Retry** / **Next** (or **Back to lesson**). |

### Sketch / overlay style

- Minimal line art: **circles** at joints, **lines** for bones.
- **Color coding:** green = matched / within tolerance; yellow = near; red = mismatch / high error.
- **Temporal smoothing** between frames to reduce jitter (EMA or sliding window on landmarks and/or joint colors).

### Accessibility (requirements)

- All feedback and labels exposed to **screen readers** (live region for feedback messages; avoid relying on color alone).
- **Text descriptions** and **captions** for video content where feasible; at minimum, **text equivalent** on the sign detail page.
- **High contrast** theme toggle; **adjustable font sizes** (respect `prefers-reduced-motion` for non-essential animations).

---

## Page 5 — Data Model and API Contracts

### Entity: `Sign`

| Field | Type | Notes |
|-------|------|--------|
| `id` | uuid | Primary key if backend exists; else stable string id in JSON. |
| `slug` | string | URL-safe; unique. |
| `label` | string | Display name, e.g. “Hello”. |
| `category` | string | Grouping for grid filters. |
| `difficulty` | enum | e.g. `beginner` \| `intermediate` \| `advanced`. |
| `description` | text | Short lesson copy. |
| `tips` | text | Pose hints for camera mode. |
| `canonical_video_url` | string | MP4/WebM preferred; GIF fallback optional. |
| `canonical_skeleton` | JSON | 21 landmarks, normalized; schema below. |
| `created_at`, `updated_at` | timestamptz | If persisted server-side. |

**Landmark schema (per point):** `{ x, y, z, visibility? }` in normalized image space or model space; document the normalization rule in code (wrist-relative + scale is recommended).

### Entity: `UserProgress` (when backend enabled)

| Field | Type |
|-------|------|
| `user_id` | uuid |
| `sign_id` | uuid |
| `attempts` | integer |
| `correct_count` | integer |
| `last_attempted_at` | timestamptz |
| `learned` | boolean |

### REST-shaped API (optional Supabase-backed routes)

- **`GET /api/signs`** — List signs with metadata (no large blobs if paginated).
- **`GET /api/signs/{slug}`** — Full sign detail including `canonical_skeleton` and media URL.
- **`POST /api/progress`** — Body: `{ user_id, sign_id, correct: boolean, confidence: number }` → returns updated aggregates or row.

**Client-only MVP:** implement the same TypeScript types and replace HTTP with **static JSON imports** or `fetch` to public `/data/signs.json`.

---

## Page 6 — Hand Pose Representation, Features, and Classifier

### Landmark format

- **21 landmarks** per hand (MediaPipe convention).
- Normalize: express positions **relative to wrist**; scale by **hand size** (e.g. max distance from wrist to middle MCP or bounding-box diagonal).

### Derived features (Phase 1 — static signs)

- Inter-joint **angles** along each finger chain.
- **Distances** between anatomically meaningful pairs (thumb–index, etc.).
- **Palm orientation** proxy (normal from wrist–index MCP–pinky MCP or similar).
- Optional: ratios to reduce absolute scale sensitivity.

### Classifier approach

- **Phase 1 (MVP):** geometric features + **KNN** or small **MLP** in TensorFlow.js; start with **canonical skeletons** + **synthetic augmentation** (rotation ±15°, scale ±10%, Gaussian noise).
- **Phase 2 (post-MVP):** short temporal windows (0.5–1 s) for movement signs — **LSTM** or **1D CNN** on feature sequences.

### Confidence and messaging

- Use **softmax** probability (MLP) or **distance-to-class** (KNN) mapped to `[0,1]`.
- Map bands to copy, for example:
  - above high threshold → “Correct! This is {LABEL}”
  - mid band → “Almost — {specific hint from error vector or heuristic}”
  - below low threshold → “Try again — match the reference pose”

### Training deliverables

- **`training/` script** (Node or browser notebook) that loads canonical JSON, augments, trains/export weights **or** builds KNN index.
- **Versioned** `model.json` / weights **or** `knn-index.json` committed or fetched from CDN (document size limits).

---

## Page 7 — Real-Time Pipeline, Edge Cases, Privacy, Testing

### Browser pipeline (target 30 FPS capture)

1. Acquire `getUserMedia` stream **only** after explicit user action.
2. Run MediaPipe Hands on incoming frames (or throttled subset).
3. Render video frame; draw skeleton on **canvas** overlay.
4. Compute features → classifier → **aggregate predictions** over **100–300 ms** sliding window (majority vote or mean probability).
5. Update joint colors, feedback text, and progress counters **idempotently** (avoid double-counting on sustained “correct”).

### Edge cases

| Condition | User-facing message / behavior |
|-----------|----------------------------------|
| Low light / low confidence | “Lighting is low — move to a brighter area.” |
| No hand detected | “No hand detected — place your hand in view.” |
| Multiple hands | Track **dominant hand** (larger box or user setting) or prompt to show one hand. |
| Permission denied | Explain value; offer Learn/Practice modes without camera. |

### Privacy and permissions

- Request camera **at runtime** with a **clear explanation** before `getUserMedia`.
- **Do not** upload raw video without **explicit opt-in** and a visible privacy notice.
- If collecting landmarks for improvement, **opt-in only**, minimal retention, documented in privacy policy.

### Testing strategy

- **Unit tests:** feature extraction (angles, distances, normalization), classifier wrapper, threshold → message mapping.
- **Integration tests:** mock MediaPipe outputs (fixed landmark frames) → expect stable predictions after smoothing.
- **E2E:** prerecorded frame injection or stubbed navigator media where feasible; assert feedback strings and progress persistence.

---

## Page 8 — Deployment, Acceptance Criteria, Deliverables, Timeline

### Deployment checklist

- Environment variables for Supabase (if used), public asset base URL, analytics keys.
- Vercel **preview** builds for PRs; production promotion gated on CI green.
- Error monitoring (e.g. Sentry) optional but recommended.
- Seed **demo account** and **sample dataset** for reviewers.

### MVP acceptance criteria (binary)

1. Users can browse **50** signs and play canonical videos/GIFs.
2. **Recognition** and **recall** practice work for all **50** signs (content-driven).
3. Live camera mode shows **skeleton overlay** and **side-by-side** reference sketch + video.
4. Classifier provides feedback for **≥ 20** signs with **≥ 75%** accuracy under **controlled** lighting (document test protocol in README).
5. Progress persists across sessions via **localStorage** (or Supabase if implemented).
6. App deploys to **Vercel** and achieves **LCP-friendly** load on a modern laptop (target: interactive under **~3 seconds** on broadband; document caveats for first TFJS load in camera mode).

### Deliverables

- Full **Next.js + TS + Tailwind** codebase with modular components.
- **MediaPipe** integration + **canvas overlay** component.
- **TensorFlow.js** classifier + **training/ export script** with sample data.
- **Sample dataset:** media URLs or bundled short clips + **canonical skeleton JSON** per sign.
- **README:** setup, run, deploy, and **evaluation** instructions.
- **Tests + CI** (GitHub Actions).

### Suggested timeline (3 weeks)

| Window | Milestone |
|--------|-----------|
| Days 0–2 | Scaffold, content ingestion, static Learn pages |
| Days 3–7 | MediaPipe + overlay + classifier for **10** signs |
| Days 8–14 | Expand to **20–30** signs, smoothing, feedback copy |
| Days 15–21 | Practice modes, progress polish, deploy |

### Developer hints (final)

- Prove UX first with **static canonical skeletons** and a **tiny** classifier before scaling content.
- Prefer **clear feedback** over perfect accuracy in early iterations.
- Use **motion and color** sparingly so the overlay aids focus rather than distraction.
- Never upload raw camera frames without informed consent.

---

## Appendix A — Example implementation stubs (non-normative)

### Canvas skeleton (pseudo-TypeScript)

```ts
function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  landmarks: Landmark[],
  width: number,
  height: number
) {
  ctx.clearRect(0, 0, width, height);
  for (const joint of landmarks) {
    ctx.beginPath();
    ctx.arc(joint.x * width, joint.y * height, 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fill();
  }
  // Connect bones per MediaPipe HAND_CONNECTIONS
}
```

### Feature extraction (pseudo-TypeScript)

```ts
function computeFeatures(landmarks: Landmark[]): number[] {
  const wrist = landmarks[0];
  const features: number[] = [];
  for (let i = 1; i < landmarks.length; i++) {
    features.push(landmarks[i].x - wrist.x, landmarks[i].y - wrist.y);
  }
  // Append joint angles, distances, etc.
  return features;
}
```

### Asset checklist (content ops)

- 50 short videos or GIFs (MP4/WebM + optional GIF fallback).
- 50 canonical skeleton JSON files (validated against one schema).
- App icon and wordmark.
- Privacy policy and terms (link from footer).

### Optional monetization (out of scope for OSS MVP)

- Freemium: Learn + Practice free; Live Camera behind subscription.
- Or: 7-day trial for camera mode, then paid plan.

### Launch notes (marketing)

- Product Hunt with a **short demo** emphasizing privacy and local-first tracking.
- Short clips on X/TikTok showing live recognition (with consent).
- Partner with educators and community orgs for feedback (not as a substitute for Deaf-led review).

---

**End of specification — use this file as the single source of truth for Cursor “generate project” tasks and incremental feature work.**
