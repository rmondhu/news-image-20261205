// main.ts — news-image-20261205 entrypoint.
// Writes the entry image to MAKEFUN_OUTPUT_DIR/entry.png.
//
// The image is pre-rendered (see render.mjs) and shipped in this repo as
// entry.png. At grade time the program runs with no network in a read-only
// repo, so it only copies bytes: the run is deterministic and exits 0 as
// long as a valid entry.png is present. If the grader hands the repo an
// /input copy of the image (MAKEFUN_INPUT_DIR), that copy is preferred;
// otherwise the repo's own entry.png is used. Node 22, stdlib only.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// PNG files start with these eight bytes; refuse anything else so a
// corrupt or misplaced input fails loudly instead of shipping bad bytes.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pickSource(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const repoCopy = join(here, 'entry.png');
  const inputDir = (process.env.MAKEFUN_INPUT_DIR || '').trim();
  if (inputDir) {
    const inputCopy = join(inputDir, 'entry.png');
    if (existsSync(inputCopy)) return inputCopy;
  }
  return repoCopy;
}

function main(): void {
  const source = pickSource();
  if (!existsSync(source)) {
    throw new Error(`entry.png not found at ${source}`);
  }
  const bytes = readFileSync(source);
  if (bytes.length < 8 || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error(`entry.png at ${source} is not a PNG file`);
  }
  if (bytes.length > 1048576) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB limit`);
  }
  const outDir = (process.env.MAKEFUN_OUTPUT_DIR || '/output').trim() || '/output';
  mkdirSync(outDir, { recursive: true });
  copyFileSync(source, join(outDir, 'entry.png'));
}

main();
