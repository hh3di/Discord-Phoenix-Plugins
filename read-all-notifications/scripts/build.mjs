import { build, transform } from "esbuild";

import { mkdir, readFile, writeFile } from "node:fs/promises";

import { Buffer } from "node:buffer";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));

const manifestSource = await readFile(resolve(root, "manifest.ts"), "utf8");

const transformedManifest = await transform(manifestSource, {
  loader: "ts",
  format: "esm",
  target: "node24",
});

const manifestUrl = `data:text/javascript;base64,${Buffer.from(
  transformedManifest.code,
).toString("base64")}`;

const { default: manifest } = await import(manifestUrl);

const result = await build({
  entryPoints: [resolve(root, "src/index.ts")],

  bundle: true,
  write: false,

  format: "iife",
  platform: "neutral",
  target: "es2023",

  minify: false,
  sourcemap: false,
  legalComments: "none",
});

const header = [
  `// @description ${manifest.description}`,
  `// @version ${manifest.version}`,
  `// @author ${manifest.author}`,
  `// @permissions ${manifest.permissions.join(",")}`,
].join("\n");

const output = `${header}\n\n${result.outputFiles[0].text}`;

const outputDirectory = resolve(root, "dist");

await mkdir(outputDirectory, {
  recursive: true,
});

const outputPath = resolve(outputDirectory, "read-all-notifications.js");

await writeFile(outputPath, output, "utf8");

console.log("[Build] Successfully compiled plugin.");
console.log(`[Build] Output: ${outputPath}`);
