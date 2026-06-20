import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const buildDir = join(root, "build");
const copyTargets = ["index.html", "assets", "src"];

if (existsSync(buildDir)) {
  rmSync(buildDir, { recursive: true, force: true });
}

mkdirSync(buildDir, { recursive: true });

for (const target of copyTargets) {
  const sourcePath = join(root, target);
  if (!existsSync(sourcePath)) {
    throw new Error(`Build failed: missing ${target}`);
  }

  cpSync(sourcePath, join(buildDir, target), { recursive: true });
}

writeFileSync(join(buildDir, "_redirects"), "/*    /index.html   200\n", "utf8");

console.log("Build complete.");
console.log(`Upload this folder to Netlify: ${buildDir}`);
