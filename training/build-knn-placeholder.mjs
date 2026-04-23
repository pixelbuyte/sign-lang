/**
 * Placeholder training script: validates canonical skeletons and writes a tiny
 * manifest for future KNN / TF.js export (see docs/SIGNSKETCH_SPEC.md Page 6).
 * Run: node training/build-knn-placeholder.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const signs = JSON.parse(
  fs.readFileSync(path.join(root, "data", "signs.json"), "utf8"),
);

const manifest = {
  version: 1,
  count: signs.length,
  slugs: signs.map((s) => s.slug),
  note:
    "Replace with exported KNN index or TF.js model weights when training pipeline is connected.",
};

fs.mkdirSync(path.join(root, "public", "data"), { recursive: true });
const out = path.join(root, "public", "data", "model-manifest.json");
fs.writeFileSync(out, JSON.stringify(manifest, null, 2), "utf8");
console.log(`Wrote ${out}`);
