---
title: Test post – checking the blog works
description: A temporary post to check that new blog posts appear on mahlogic.africa without rebuilding the site.
date: 2026-12-11
tags: [test]
author: MahLogic Africa
draft: false
---

This is a **test post**. If you can read it on the website, the blog is working: posts pushed to the `MahLogic/blog` repo appear on the site without a rebuild.

## What this post checks

- Headings, **bold** text and [links](https://www.mahlogic.africa/quote)
- Bullet and numbered lists
- Quotes and code

1. Write a post in `posts/`
2. Push it to `main`
3. It shows up on the blog

> Delete `posts/test-post.md` (or set `draft: true`) to remove this post.

```
npx wrangler deploy   # not needed for new posts
```
