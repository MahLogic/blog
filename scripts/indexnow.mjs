// Tells Bing, Yandex and other IndexNow search engines which post URLs were added, changed or removed.
// Usage: node scripts/indexnow.mjs <old posts.json> <new posts.json>
// Google doesn't use IndexNow; it reads the sitemap submitted in Search Console.
import { readFile } from "node:fs/promises";

const SITE = "https://mahlogic.africa";
const KEY = process.env.INDEXNOW_KEY;
if (!KEY) { console.log("INDEXNOW_KEY not set, skipping"); process.exit(0); }

const load = async (p) => { try { return JSON.parse(await readFile(p, "utf8")).posts ?? []; } catch { return []; } };
const [oldPosts, newPosts] = await Promise.all([load(process.argv[2]), load(process.argv[3])]);
const oldBySlug = new Map(oldPosts.map((p) => [p.slug, JSON.stringify(p)]));
const newSlugs = new Set(newPosts.map((p) => p.slug));
const today = new Date().toISOString().slice(0, 10);

const changed = newPosts.filter((p) => p.date <= today && oldBySlug.get(p.slug) !== JSON.stringify(p)).map((p) => p.slug);
const removed = oldPosts.filter((p) => !newSlugs.has(p.slug)).map((p) => p.slug);
if (!changed.length && !removed.length) { console.log("No post URLs changed"); process.exit(0); }

const urlList = [
  ...[...changed, ...removed].map((s) => `${SITE}/blog/${s}`),
  `${SITE}/blog`,
  `${SITE}/sitemap.xml`,
];
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} for ${urlList.length} URL(s)`, urlList);
if (res.status >= 400 && res.status !== 429) process.exit(1);
