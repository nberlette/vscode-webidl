import { createRequire } from "node:module";

const __filename = new URL(import.meta.url).pathname;
const require = createRequire(__filename);

interface PackageManifest {
  name: string;
  version: string;
}

const manifest = require("../package.json") as PackageManifest;

const artifactsDir = Deno.env.get("ARTIFACTS_DIR") ?? ".artifacts";
const vsixTemplate = Deno.env.get("VSIX_TEMPLATE") ??
  `${manifest.name}-{{VERSION}}.vsix`;
const vsixFile = vsixTemplate.replaceAll(
  /\{\{?(\s*(VERSION|0)\s*)\}(?:(?<=\{\{\1\})\})?/ig,
  manifest.version,
);
const outPath = `${artifactsDir}/${vsixFile}`;

Deno.mkdirSync(artifactsDir, { recursive: true });

const command = new Deno.Command(Deno.execPath(), {
  args: [
    "run",
    "-A",
    "npm:@vscode/vsce",
    "package",
    "--no-dependencies",
    "--out",
    outPath,
  ],
  stdout: "inherit",
  stderr: "inherit",
});

const result = command.outputSync();

Deno.exit(result.code);
