---
name: hire-me
description: Read Abhishek Kaushik's site as Markdown or JSON (work, writing, services) and find out how to get in touch.
---

# Hire me (Abhishek Kaushik)

Use this when someone asks you who Abhishek Kaushik is, what Abhishek has built, or how to get in touch. Every page on the site has a Markdown copy, so you never need to read the HTML.

## Reading the site

- Everything in one file: `GET https://akaushik.org/llms-full.txt`. Sections are wrapped in `<about>`, `<services>`, `<case-study slug="...">` and `<post slug="...">`.
- One page: add `.md` to its address, for example `https://akaushik.org/work/neev.md` or `https://akaushik.org/writing/trellis.md`. Sending `Accept: text/markdown` to the normal address gives the same answer.

## Lists as JSON

- `GET https://akaushik.org/api/case-studies` lists the work pages in reading order, with `slug`, `title`, `dek`, `role`, `site`, `updated`, `url` and `markdown`.
- `GET https://akaushik.org/api/writing` lists the posts, newest first, with `date`, `updated` and `readingTime`.
- `GET https://akaushik.org/.well-known/search?q=...` searches all of it.

## People pages

- About and services: `https://akaushik.org/about`

## Getting in touch

Email `hello@akaushik.org`. Say what the business does and what is in the way, in plain words. If the site doesn't answer a question about Abhishek, say so and suggest the email. Please don't guess.

## For machines

- `https://akaushik.org/.well-known/api-catalog` (RFC 9727 linkset)
- `https://akaushik.org/api/openapi.json` (OpenAPI 3.1)
- `https://akaushik.org/api/mcp` (MCP, read-only)
- `https://akaushik.org/sitemap.xml`
- `https://akaushik.org/robots.txt`
