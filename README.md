# Griv Finance website

The single-page site for Griv Finance, the money-transfer arm of Griv. It's plain HTML, CSS and JS, with no framework.

## Edit and build

1. Pages live in `src/pages/` (`index.html` is the home page, `about.html` is `/about/`). The shared head, nav and footer are in `src/partials/layout.html`. Links and facts are in `src/site.config.json`.
2. Run `node tools/build.mjs`. This writes each page (`index.html`, `about/index.html`) and `robots.txt`, plus `sitemap.xml` once `siteUrl` is set.

To add a page, create `src/pages/<name>.html` starting with `<!--page {"out": "<name>/index.html", "path": "/<name>/", "title": "…", "description": "…"} -->`.
3. To preview, serve the folder, e.g. `python3 -m http.server 4320`.

Commit the built HTML. Vercel serves the folder as is, with no build step.

## Config-driven pieces (`src/site.config.json`)

| Key | What it controls |
| --- | --- |
| `siteUrl` | Canonical, Open Graph URL and sitemap. They're omitted while this is empty. |
| `signup`, `login`, `links.*`, `contactEmail` | Button and footer link targets |
| `ticker.items` | The scrolling strip under the hero. Keep it to things that are true today. |
| `stats.items` | The row under the phone banner. An empty list hides it. |
| `testimonials.items` | Real quotes only. An empty list hides the section. |
| `apps.ios` / `apps.android` | Shows store badges on the phone banner. While both are empty it shows "Get started" instead. |
| `subscribe.endpoint` | Footer email form. While empty it never claims success. |
| `social.*` | Footer social icons. Empty ones are hidden. |

## Notes

- The hero video (`assets/media/hero-globe-griv.mp4`) has the Griv colours baked in and is cropped to the dome. It's plain H.264 MP4, so it looks the same in every browser, Safari included.
- The phone banner's app screen is HTML positioned over the photo (`.screen` in `css/styles.css`), so the copy can be edited.
- The flags in `assets/flags/` come from [flag-icons](https://github.com/lipis/flag-icons) (MIT licence).
