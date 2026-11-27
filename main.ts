// makefun-x-reposts-02 entry (Node 22, standard library only).
//
// The entry is the posts themselves: posts of your own on X, all from one
// public account, each quoting or replying directly to a different one of
// make.fun's newest posts on x.com/makefunai, with make.fun (or @makefunai)
// and your play code in each post's own words. POSTS.json at the repository
// root names up to 15 of them, and the house reads their reposts, quotes and
// likes from X through FxTwitter's public read. Score: 2 points per repost,
// 2 per quote, 1 per like, summed over all your posts; top 50 share $500.
//
// This program copies POSTS.json to /output/POSTS.json, where the gate reads
// it, after refusing the starter placeholder and any address that is not a
// real X status URL. Nothing this program writes about the posts is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_POSTS = 15;

// A real X status address: https://x.com/<handle>/status/<digits>
const STATUS_URL = /^https:\/\/x\.com\/[^/]+\/status\/\d+$/;

const postsPath = join(BOT_DIR, 'POSTS.json');
let raw: string;
try {
  raw = readFileSync(postsPath, 'utf8');
} catch (err) {
  console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(raw);
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof data !== 'object' || data === null || !Array.isArray((data as { posts?: unknown }).posts)) {
  console.error('POSTS.json must be an object with a "posts" array of X status URLs.');
  process.exit(1);
}

const posts = (data as { posts: unknown[] }).posts;
if (posts.length === 0 || posts.length > MAX_POSTS) {
  console.error(`POSTS.json must name 1 to ${MAX_POSTS} posts, found ${posts.length}.`);
  process.exit(1);
}

const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !STATUS_URL.test(post)) {
    console.error(`Not a real X status address (placeholder refused): ${String(post)}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`Duplicate post address (one post of yours per make.fun pool post): ${post}`);
    process.exit(1);
  }
  seen.add(post);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

console.log(`OK: ${posts.length} post(s) listed in POSTS.json, copied to ${OUTPUT_DIR}/POSTS.json.`);
