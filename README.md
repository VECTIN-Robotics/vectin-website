# VECTIN website

Static website for VECTIN, a company building software for programmable autonomous drone flight. Plain HTML, CSS and JavaScript: no framework, bundler or runtime dependencies.

## Run locally

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open <http://127.0.0.1:4173/>. Serve over HTTP rather than `file://`, or the local font will not load.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | The home page. Source of truth for all content. |
| `about/`, `technology/`, `research/`, `applications/`, `careers/`, `contact/`, `photo-credits/` | Detail pages. **Generated**, do not edit by hand. |
| `build-pages.mjs` | Generates the detail pages from sections of `index.html`. |
| `tokens.css` | Colors, radius, spacing and easing variables. |
| `style.css` | All layout and motion styles. |
| `site.js` | Menu, header, reveals, video playback, count-up and the scroll-driven scenes. |
| `assets/` | Fonts, icons, logos, images and videos. |
| `ATTRIBUTION.md` | Sources and licenses for assets. |
| `DESIGN.md` | Design notes. |

## Editing content

1. Edit `index.html`.
2. Run `node build-pages.mjs` (Node 18+) to regenerate the detail pages.

The build script picks sections by `id` or `aria-labelledby`, turns the first `<h2>` into the page `<h1>`, and rewrites asset paths for the subfolders. Nested `<section>` elements are not supported. To add a section to a detail page, add its key to that page's list in `build-pages.mjs`. The photo credits table lives in the same file.

## Scroll scenes

`site.js` drives these from scroll position by setting CSS variables and a `.live` class, which `style.css` uses to make the sections tall and sticky:

- `[data-pin]`: the Mission film (video, typed prompt, route drawing).
- `[data-loop]`: the on-aircraft pipeline steps.
- `[data-reel]`: the Research recordings.
- `[data-hscroll]`: the horizontal Applications track.
- `[data-marquee]`: the large moving type under the "world's drones" heading.

Word-by-word headline brightening and the media card scale use CSS `animation-timeline: view()`, which only Chrome-based browsers support. Other browsers show the static result.

## Accessibility and motion

With `prefers-reduced-motion`, the pinned scenes and animations are skipped, sections stack normally, and videos show native controls.

## Content rules

- Technical figures come from the A2RL research project. Simulation and real hardware are kept distinct, and no on-aircraft Jetson measurements are claimed.
- VECTIN does not build an aircraft yet. Supported aircraft are stated only as a goal.
- Add the source and license of every new image or video to `ATTRIBUTION.md` and to the credits in `build-pages.mjs`.

## Before publishing

- The A2RL repository declares no license at the cited revision. Confirm rights to the competition graphics in the research recordings.
- Several images are Creative Commons with attribution (see `photo-credits/`). The bridge photo is CC BY-SA.
- Safari and Firefox have not been tested.
