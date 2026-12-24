// GitHub Pages serves this repository's root folder, so the finished build has to live there too.
import { cpSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "assets");

for (const file of readdirSync(assets)) {
  if (/^index-[\w-]+\.(js|css)$/.test(file) || file.endsWith(".woff2")) rmSync(path.join(assets, file));
}

cpSync(path.join(root, "dist"), root, { recursive: true });
console.log("Build copied to the repository root for GitHub Pages.");
