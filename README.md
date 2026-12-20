# askdipper.com

The landing page for [Dipper](https://github.com/ask-dipper/dipper). It's one static page:
React draws it to HTML at build time, and the browser takes it over so the demo cards respond.
Cloudflare serves the built files.

## Where things are

| Path                                                                                | What it holds                                                  |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `src/page.tsx`                                                                      | The page, top to bottom: sky, top bar, sections, footer        |
| `src/hero.tsx`, `sections.tsx`, `why.tsx`, `build.tsx`                              | The sections                                                   |
| `src/parts.tsx`, `charts.tsx`                                                       | Shared layout, buttons, and the small charts                   |
| `src/data.ts`                                                                       | Acme's numbers. Acme is the made-up brand in Dipper's fixtures |
| `src/bird.tsx`, `pond.tsx`, `motion.ts`, `tokens.css`, `styles.css`, `home-sky.css` | Copies of Dipper's brand pieces and design tokens              |
| `public/_headers`                                                                   | Security and cache headers Cloudflare sends with every file    |
| `wrangler.jsonc`                                                                    | The Cloudflare project and the askdipper.com domain            |

The design follows Dipper's `DESIGN.md`. When the app's tokens or bird change, copy the change
here. The page started as the `Prototypes/Website` story in `packages/ui` of the Dipper repo.

## Work on it

```sh
pnpm install
pnpm dev        # live reload at http://localhost:5173
pnpm check      # types and formatting
pnpm preview    # the built site on Cloudflare's local runtime, with the real headers
```

## Publish

```sh
pnpm exec wrangler login   # once per laptop
pnpm release               # builds, then uploads to askdipper.com
```

Cloudflare keeps earlier versions. To go back, run `pnpm exec wrangler rollback`.

Visitor counts come from Cloudflare Web Analytics, which Cloudflare adds to the page on its own
once it's turned on for askdipper.com in the dashboard. It sets no cookies.
