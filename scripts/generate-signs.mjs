/**
 * Generates data/signs.json — 50 ASL signs with deterministic canonical skeletons.
 * Run: node scripts/generate-signs.mjs
 */
import fs from "fs";
import path from "path";
import { createHash } from "crypto";

const DEMO_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm";

const SIGNS = [
  // Alphabet (26)
  ..."abcdefghijklmnopqrstuvwxyz".split("").map((ch) => ({
    slug: ch,
    label: ch.toUpperCase(),
    category: "Alphabet",
    difficulty: "beginner",
    description: `The ASL letter ${ch.toUpperCase()} — practice the handshape and orientation shown in the reference.`,
    tips: "Keep fingers crisp; match palm orientation to the reference sketch.",
  })),
  // Numbers 0–9
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({
    slug: `number-${n}`,
    label: String(n),
    category: "Numbers",
    difficulty: "beginner",
    description: `The ASL numeral ${n}.`,
    tips: "Use a steady hand; some numbers share shapes — rely on context and motion when applicable.",
  })),
  // Greetings (6)
  {
    slug: "hello",
    label: "Hello",
    category: "Greetings",
    difficulty: "beginner",
    description: "A common greeting in ASL.",
    tips: "Salute motion from the forehead; keep the movement small and clear.",
  },
  {
    slug: "please",
    label: "Please",
    category: "Greetings",
    difficulty: "beginner",
    description: "Polite request — flat hand on chest.",
    tips: "Palm flat against the chest; move in a circular motion.",
  },
  {
    slug: "thank-you",
    label: "Thank you",
    category: "Greetings",
    difficulty: "beginner",
    description: "Expressing gratitude.",
    tips: "Flat hand moving from chin outward — thank-you motion.",
  },
  {
    slug: "sorry",
    label: "Sorry",
    category: "Greetings",
    difficulty: "intermediate",
    description: "Apologizing briefly.",
    tips: "Fist on chest with a small rubbing motion (variant exists — follow reference).",
  },
  {
    slug: "yes",
    label: "Yes",
    category: "Greetings",
    difficulty: "beginner",
    description: "Affirmation — fist nodding.",
    tips: "Closed hand, pivot at wrist like a head nod.",
  },
  {
    slug: "no",
    label: "No",
    category: "Greetings",
    difficulty: "beginner",
    description: "Negation — index and middle finger tap.",
    tips: "Index and middle extended; tap together like “scissors”.",
  },
  // Phrases (8)
  {
    slug: "help",
    label: "Help",
    category: "Phrases",
    difficulty: "beginner",
    description: "Ask for assistance.",
    tips: "Closed fist on open palm (common variant) — align with reference.",
  },
  {
    slug: "eat",
    label: "Eat",
    category: "Phrases",
    difficulty: "beginner",
    description: "Food / eating.",
    tips: "Bring pinched fingers to mouth.",
  },
  {
    slug: "water",
    label: "Water",
    category: "Phrases",
    difficulty: "beginner",
    description: "Request water.",
    tips: "Index finger to cheek or “W” handshape — follow reference video.",
  },
  {
    slug: "friend",
    label: "Friend",
    category: "Phrases",
    difficulty: "intermediate",
    description: "Friendship.",
    tips: "Linked index fingers hooking — keep contact visible.",
  },
  {
    slug: "learn",
    label: "Learn",
    category: "Phrases",
    difficulty: "beginner",
    description: "Learning / study.",
    tips: "Flat hands alternating toward forehead.",
  },
  {
    slug: "sign",
    label: "Sign",
    category: "Phrases",
    difficulty: "intermediate",
    description: "Sign language / to sign.",
    tips: "Hands alternating in front of body — smooth, small motion.",
  },
  {
    slug: "name",
    label: "Name",
    category: "Phrases",
    difficulty: "beginner",
    description: "What is your name / name introduction.",
    tips: "H-hand taps twice on upper palm — follow reference pacing.",
  },
  {
    slug: "nice-to-meet-you",
    label: "Nice to meet you",
    category: "Phrases",
    difficulty: "advanced",
    description: "Polite introduction.",
    tips: "Combine nice + meet variants; keep expression friendly.",
  },
];

function hashBytes(str) {
  return createHash("sha256").update(str).digest();
}

/** Deterministic 21-point MediaPipe-style landmarks in normalized image space. */
function canonicalSkeletonForSlug(slug) {
  const h = hashBytes(slug);
  const landmarks = [];
  for (let i = 0; i < 21; i++) {
    const a = h[i % 32] / 255;
    const b = h[(i + 11) % 32] / 255;
    const c = h[(i + 23) % 32] / 255;
    landmarks.push({
      x: 0.32 + a * 0.36 + (i % 4) * 0.008,
      y: 0.28 + b * 0.4 + (i % 6) * 0.006,
      z: (c - 0.5) * 0.06,
      visibility: 1,
    });
  }
  return landmarks;
}

const now = new Date().toISOString();
const out = SIGNS.map((s, idx) => ({
  id: `550e8400-e29b-41d4-a716-${String(446655440000 + idx).padStart(12, "0")}`,
  slug: s.slug,
  label: s.label,
  category: s.category,
  difficulty: s.difficulty,
  description: s.description,
  tips: s.tips,
  canonical_video_url: DEMO_VIDEO,
  canonical_skeleton: canonicalSkeletonForSlug(s.slug),
  created_at: now,
  updated_at: now,
}));

const root = path.join(process.cwd(), "data");
fs.mkdirSync(root, { recursive: true });
const dest = path.join(root, "signs.json");
fs.writeFileSync(dest, JSON.stringify(out, null, 2), "utf8");
console.log(`Wrote ${out.length} signs to ${dest}`);
