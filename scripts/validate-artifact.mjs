import { Script } from "node:vm";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "dist/server/index.js");
const manifestPath = resolve(projectRoot, "dist/.openai/hosting.json");

const [source, manifest] = await Promise.all([
  readFile(workerPath, "utf8"),
  readFile(manifestPath, "utf8"),
]);
JSON.parse(manifest);

// A data URL forces ESM parsing even though the generated output has no package.json.
const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const workerModule = await import(moduleUrl);
assert.equal(
  typeof workerModule.default?.fetch,
  "function",
  `${pathToFileURL(workerPath)} must export default.fetch`,
);

// The HTML string contains a classic browser script, which ESM parsing alone
// cannot validate. Compile it without executing any browser or provider code.
const declaration = source.split("\n", 2)[1];
assert.ok(declaration?.startsWith("const HTML=") && declaration.endsWith(";"), "Missing generated HTML");
const html = JSON.parse(declaration.slice("const HTML=".length, -1));
const script = html.match(/<script>([\s\S]*?)<\/script>/i);
assert.ok(script?.[1]?.length, "Missing embedded client script");
new Script(script[1], { filename: "embedded-client.js" });

console.log("Artifact is valid ESM, exports default.fetch, and embeds valid classic browser JS");
