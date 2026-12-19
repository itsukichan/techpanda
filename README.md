# techpanda

A personal portfolio built with Astro. The page looks like a terminal: code is typed in an editor, and running it prints the introduction. ASCII-art scenes (a keyboard, a laptop and a globe) animate in the background.

https://techpanda.netlify.app/

## Features

- Posts and works written in Markdown (Astro Content Collections)
- Terminal-style text animation that keeps the content in the HTML, so it stays readable without JavaScript and with reduced motion
- ASCII background drawn on a canvas, switched per section
- Dark theme only. Not indexed by search engines (`noindex`)

## Make it yours

Edit `src/site.config.ts`. The site name, URL, your name, role, bio, avatar, links, career and the start and end of the walk on the globe are all read from there.

| What | Where |
|---|---|
| Name, profile, links, career | `src/site.config.ts` |
| Memo (notes to self) | `src/content/memo/*.md` (copy `_template.md`) |
| Works | `src/content/works/*.md` |
| Avatar image | `src/images/` (set the file name in `profile.avatar`) |
| Colors and fonts | `src/styles/global.css` (see `DESIGN.md`) |

## Commands

Requires Node.js 24 (`.nvmrc`).

| Command | Action |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start the dev server at `localhost:4321` (draft posts are shown) |
| `npm run build` | Build the site to `./dist/` |
| `npm run preview` | Preview the build |

## Stack

- [Astro](https://astro.build/) 5
- [Tailwind CSS](https://tailwindcss.com/) 3
- Deployed on Netlify
