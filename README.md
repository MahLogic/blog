# MahLogic Africa blog

Posts in this repo (`MahLogic/blog`) appear on https://mahlogic.africa/blog within about 10 minutes of being pushed (instantly if the webhook is set up). The website never needs a rebuild.

## Writing a post

1. Create a file in `posts/`. The file name becomes the URL, so use lowercase words and dashes: `posts/courier-dispatch-software.md` → `/blog/courier-dispatch-software`.
2. Start the file with this header:

```markdown
---
title: How courier dispatch software saves time
description: One or two sentences shown on Google and on the blog list (aim for 120–160 characters).
date: 2026-12-15
tags: [logistics, dispatch]
cover: images/courier-dispatch.png
author: MahLogic Africa
draft: false
---

Your post starts here, written in Markdown.
```

3. Put images in `images/` and link them like `![Dispatch board](../images/dispatch.png)`.
4. Commit and push to `main`.

## Rules

- `draft: true` hides a post. A `date` in the future hides it until that day.
- Files starting with `_` are ignored, so `_template.md` is a safe place for notes.
- Use `##` for section headings (the page already has the title as the main heading).
- Tags are lowercase and become topic pages, e.g. `/blog/tag/logistics`.

## posts.json (the post list)

`posts.json` lists every published post, newest first. The website builds `/blog`, tag pages, the sitemap, RSS and llms.txt from it, then loads each post's Markdown when someone opens it.

You don't edit it by hand. The **Update posts.json** GitHub Action rebuilds it on every push to `posts/` and commits the change. Drafts (`draft: true`) and files starting with `_` are left out. Posts with a future date are listed but stay hidden on the site until that day.

To rebuild it yourself: `node scripts/build-index.mjs`. The script also fails with a clear message if a post is missing its title or date.

## Getting posts indexed

- **Google:** the site's sitemap (`https://mahlogic.africa/sitemap.xml`) lists every post with its date. Google rereads it on its own. For an important post, paste its URL into Search Console's URL Inspection and click **Request indexing**.
- **Bing, Yandex and others:** the Action pings IndexNow with every new, changed or removed post URL, so they hear about it within minutes.
