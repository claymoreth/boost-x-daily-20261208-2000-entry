// Entry for make.fun "Boost make.fun's newest posts on X"
// (boost-x-daily-20261208-2000).
//
// The entry is four posts of my own on X, from @claymorely, each one a
// quote of a different one of make.fun's newest posts on x.com/makefunai,
// each in its own words carrying @makefunai and my play code, with a like
// on every make.fun post answered. This program does the one mechanical
// thing the grader needs: it copies POSTS.json from the repository root
// to /output/POSTS.json and exits 0. The posts themselves are read by the
// house from this repository and from X, so nothing the program writes
// is scored.
//
// Node 22, standard library only. Run it anywhere like this:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader's container MAKEFUN_BOT_DIR is /bot and the output
// directory is /output.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Safety check: refuse to copy POSTS.json onto itself when both
// directories happen to resolve to the same place.
if (resolve(BOT_DIR) === resolve(OUTPUT_DIR)) {
  console.error('Refusing to copy: bot directory and output directory are the same.');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`Could not copy POSTS.json out of ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// Validate the copied file: it must be JSON with a `posts` array of
// 1-4 strings, each one an x.com post URL. A bad copy must fail loudly
// instead of silently handing the grader a broken POSTS.json.
try {
  const copied = JSON.parse(readFileSync(join(OUTPUT_DIR, 'POSTS.json'), 'utf8'));
  const posts = copied?.posts;
  const valid =
    Array.isArray(posts) &&
    posts.length >= 1 &&
    posts.length <= 4 &&
    posts.every((p) => typeof p === 'string' && p.startsWith('https://x.com/'));
  if (!valid) {
    throw new Error(
      'POSTS.json must contain a "posts" array of 1-4 strings, each starting with "https://x.com/"',
    );
  }
} catch (err) {
  console.error(`Invalid POSTS.json in ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
