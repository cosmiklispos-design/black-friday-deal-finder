// DealHound — make.fun entry hand-in.
//
// Copies the site (app/) and its screenshots (screenshots/) from this repo into
// the output directory, then writes /output/dossier.json using the kit's
// buildDossier from vendor/makefun-frontend.ts. Outside the grader,
// MAKEFUN_OUTPUT_DIR replaces /output. Run twice: the output is deterministic.
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

const CAPS = {
  text_max_bytes: 1572864, // dossier.json at most 1.5 MiB
  screenshots: { max: 4, max_bytes: 262144 }, // each at most 256 KiB
  app_max_files: 993, // app/ at most 993 files and directories
  app_max_bytes: 16777216, // app/ at most 16 MiB
  app_path_max_bytes: 1000, // every app/ path at most 1,000 UTF-8 bytes
};

async function main() {
  const appOut = join(outputDir, "app");
  const shotsOut = join(outputDir, "screenshots");

  await mkdir(appOut, { recursive: true });
  await mkdir(shotsOut, { recursive: true });

  // Start clean so a stale file from an earlier run cannot leak into the dossier.
  await rm(appOut, { recursive: true, force: true });
  await rm(shotsOut, { recursive: true, force: true });
  await mkdir(appOut, { recursive: true });
  await mkdir(shotsOut, { recursive: true });

  await cp(join(repoRoot, "app"), appOut, { recursive: true });
  await cp(join(repoRoot, "screenshots"), shotsOut, { recursive: true });

  const dossier = buildDossier(outputDir, CAPS);
  await writeFile(join(outputDir, "dossier.json"), dossier);
  console.log("wrote " + join(outputDir, "dossier.json") + " (" + dossier.length + " bytes)");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
