# Anandhu's World

A playable 2D RPG portfolio: project houses, club offices, repository cottages, friends, memories, forest trails, lake diving and mountains. Sky and lighting follow real Indian Standard Time. Public site: https://worldbyanandhu.lovable.app.

## Run locally
This is a TanStack Start / React / Vite application, not a static HTML directory. Python HTTP Server and Live Server cannot run its server functions.

```sh
bun install
bun run dev
bun run test -- --maxWorkers=2
```

## Structure
- `src/game/`: canvas engine, world, sprites, audio, input, store, clock, goals, photo loader.
- `src/game/data/portfolio.ts`: single source of portfolio facts and media permissions.
- `src/components/game/`: screens, dialogue, journal, help, settings and touch controls.
- `src/game/assets/*.asset.json`: immutable Lovable CDN pointers (including local font URLs).
- `src/routes/`: TanStack routes and head metadata.
- `public/`: favicon, manifest, sitemap, robots and versioned offline worker.
- `assets/`: intake naming templates; not runtime assets.
- `CONTENT_CHECKLIST.md`: owner-supplied facts and media still needed.
- `TESTING.md`: QA checklist.

## Add content
Edit the corresponding projects/clubs/memories/friends array in `portfolio.ts`; never fabricate facts. Projects need stack, features, role, links and images; clubs need role/period/events/photos; memories need year/caption; friends need role/help/dialogue. Add new world building positions explicitly in `world.ts` when increasing array lengths. Run reachability tests after changing positions.

Upload media with `lovable-assets create --file /tmp/photo.jpg --filename photo.jpg > src/game/assets/photo.jpg.asset.json`; import that pointer into the data module, add its URL to `imageSources` under the logical path, and add the logical path to `availableImages`. Set consent true only with documented permission. Photos load on demand and release on closing/leaving. Optional recorded voice assets currently retain text fallback rather than playback.

## Replace art
Swap the corresponding pointer in `src/game/assets/`; keep the sprite key and sprite-sheet layout. Default trainer sheets use 4×4 64px cells, rows down/left/right/up. Custom outfits use code-drawn art. Other layouts require updating source rectangles in `art.ts`. Uploaded CraftPix art is credited in game; do not use ripped Pokémon sprites.

## Controls
Arrows/WASD move; E/Enter/Space interact; Shift/B runs with shoes; C bicycle; M map; Escape/B closes menus. Touch pad/A/B and gamepads are supported. Help reopens from the menu. F3 shows FPS/memory, `?debug=1` exposes QA tools. Progress saves on this device, not across devices.

## Deploy
Publish through Lovable to retain the existing AI Guide and Cloud connection. Vercel hosting requires a TanStack Start-compatible server adapter and configured server secrets; `vercel.json` only supplies cache headers, not a deployment adapter. GitHub Pages cannot host the current server-powered app; a static client-only export would lose Guide server calls unless moved to a separately deployed backend. Do not deploy the source directory with Python/Live Server or promise full GitHub Pages support.

Offline replay works after a production visit caches same-origin core assets. AI Guide and GitHub updates require internet. Bump the worker cache version when changing core files; old app caches clear on activation, with no auth/API data cached. Cache storage may be evicted by the browser.

## Fonts and sharing
Pixelify Sans and Press Start 2P are self-hosted through Lovable Assets, with monospace fallbacks (SIL OFL). Social preview pointer is `src/game/assets/social-preview.png.asset.json`; supply an absolute public HTTPS URL for social image meta tags. The sitemap lists only this origin; Classic View is an external link.
