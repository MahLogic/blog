// Builds posts.json from the Markdown files in posts/.
// Run locally with `node scripts/build-index.mjs`. A GitHub Action runs it on every push.
import { readdir, readFile, writeFile } from "node:fs/promises";

const POSTS_DIR = new URL("../posts/", import.meta.url);
const OUT = new URL("../posts.json", import.meta.url);

function parseValue(raw) {
  const v = raw.trim();
  if (v === "true") return true;
  if (v === "false") return false;
  if (v.startsWith("[") && v.endsWith("]")) return v.slice(1, -1).split(",").map((s) => String(parseValue(s))).filter(Boolean);
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  return v;
}

function frontmatter(source) {
  const m = source.replace(/^﻿/, "").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: source };
  const data = {};
  let listKey = null;
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && listKey) { data[listKey].push(String(parseValue(item[1]))); continue; }
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kv) continue;
    if (kv[2].trim() === "") { data[kv[1]] = []; listKey = kv[1]; } else { data[kv[1]] = parseValue(kv[2]); listKey = null; }
  }
  return { data, body: m[2] };
}

const files = (await readdir(POSTS_DIR)).filter((f) => f.endsWith(".md") && !f.startsWith("_")).sort();
const posts = [];
const problems = [];
for (const file of files) {
  const slug = file.replace(/\.md$/, "");
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) { problems.push(`${file}: file name must be lowercase letters, numbers and dashes`); continue; }
  const { data, body } = frontmatter(await readFile(new URL(file, POSTS_DIR), "utf8"));
  if (data.draft === true) continue;
  const date = String(data.date ?? "").slice(0, 10);
  if (!data.title) problems.push(`${file}: missing title`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { problems.push(`${file}: missing or invalid date (use YYYY-MM-DD)`); continue; }
  const tags = (Array.isArray(data.tags) ? data.tags : typeof data.tags === "string" ? data.tags.split(",") : [])
    .map((t) => String(t).trim().toLowerCase()).filter(Boolean);
  posts.push({
    slug,
    title: String(data.title ?? slug),
    description: String(data.description ?? ""),
    date,
    ...(data.updated ? { updated: String(data.updated).slice(0, 10) } : {}),
    tags,
    ...(data.cover ? { cover: String(data.cover) } : {}),
    author: String(data.author ?? "MahLogic Africa"),
    readingMinutes: Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200)),
    path: `posts/${file}`,
  });
}
posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));

await writeFile(OUT, JSON.stringify({ version: 1, posts }, null, 2) + "\n");
console.log(`posts.json: ${posts.length} post(s)`);
if (problems.length) { console.error(problems.map((p) => `- ${p}`).join("\n")); process.exit(1); }
