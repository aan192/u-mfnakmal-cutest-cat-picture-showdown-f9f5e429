import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_CAT_SIZE = 177909;

/**
 * Returns the absolute directory path of the current module.
 */
function getCurrentDirectory(): string {
  return path.dirname(fileURLToPath(import.meta.url));
}

/**
 * A helper that loads cat.jpg from the repo directory and returns its bytes,
 * with a guard that throws if the size does not match EXPECTED_CAT_SIZE.
 */
async function loadCatPictureBytes(): Promise<Buffer> {
  const filePath = path.join(getCurrentDirectory(), "cat.jpg");
  const bytes = await fs.readFile(filePath);
  
  if (bytes.length !== EXPECTED_CAT_SIZE) {
    throw new Error(
      `Guard failed: cat.jpg expected exactly ${EXPECTED_CAT_SIZE} bytes, but found ${bytes.length} bytes.`
    );
  }
  
  return bytes;
}

/**
 * Resolves the target output directory from MAKEFUN_OUTPUT_DIR or /output.
 */
function getTargetDirectory(): string {
  return process.env.MAKEFUN_OUTPUT_DIR || "/output";
}

async function execute(): Promise<void> {
  const outputDir = getTargetDirectory();
  const destinationPath = path.join(outputDir, "entry.png");

  console.log("[entry] Loading and validating cat.jpg bytes...");
  const imageBytes = await loadCatPictureBytes();

  console.log(`[entry] Ensuring output directory exists: ${outputDir}`);
  await fs.mkdir(outputDir, { recursive: true });

  console.log(`[entry] Writing ${imageBytes.length} validated bytes to ${destinationPath}`);
  await fs.writeFile(destinationPath, imageBytes);

  console.log(`[entry] Success! Written ${imageBytes.length} bytes to ${destinationPath}`);
}

execute().catch((err) => {
  console.error("[entry] Fatal error:", err);
  process.exit(1);
});
