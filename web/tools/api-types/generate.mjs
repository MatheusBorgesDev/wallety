// Generates the typed client of the web app from the OpenAPI document that the API builds
// out of its route declarations. With --check, nothing is written: the script fails when
// the committed file differs from what the API would generate now.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";

const apiDir = fileURLToPath(new URL("../../../api/", import.meta.url));
const target = fileURLToPath(new URL("../../src/api/schema.d.ts", import.meta.url));

const document = JSON.parse(
  execFileSync("npm", ["run", "--silent", "openapi"], { cwd: apiDir, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }),
);
const header = "// Generated from the OpenAPI document of the API by tools/api-types. Do not edit.\n\n";
const generated = header + astToString(await openapiTS(document));

if (process.argv.includes("--check")) {
  let committed = "";
  try {
    committed = readFileSync(target, "utf8");
  } catch {
    // A missing file is as stale as a different one.
  }
  if (committed !== generated) {
    console.error("web/src/api/schema.d.ts is out of date with the API. Run `npm run generate:api` in web/.");
    process.exit(1);
  }
  console.log("web/src/api/schema.d.ts matches the API.");
} else {
  writeFileSync(target, generated);
  console.log(`Wrote ${target}`);
}
