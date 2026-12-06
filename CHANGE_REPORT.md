# World update report

## Added and changed
- Replaced hidden grass collisions with visible mountain barriers; protected Summit Star from tree placement. Graph tests verify every zone, house approach, landmark and collectible.
- Added denser CraftPix trees, layered woodland and clear loop trails. Forest now labels correctly rather than overlapping the River zone.
- Real IST clock (UTC+05:30) updates every second; sky/window colors and outdoor darkness follow the same time, including Hackathon Ridge. This uses device time, not an external weather/time service.
- Exploration Journal with five goal tracks and saved progress, How to Play on first creation, reopenable help and persisted skip preference.
- F3 FPS/cache/heap display, optional debug tools at `?debug=1`, Low Graphics setting and a five-second low-FPS consent prompt. Browser heap measurement is supported only on some browsers; otherwise tile-cache estimate is shown.
- Demand-loaded, cached and downscaled photos (1280px maximum; 12 MB input limit), WebP/JPEG fallback; missing images stay placeholders. Friends/memories default to no photo consent. Recorded voice playback remains unimplemented; text and synthesized audio work.
- Self-hosted pixel fonts and licenses, reduced motion and dark UI preference support.
- Official profile artwork replaced everywhere through the portfolio data source.
- Top navigation contains only Map, More, Audio, Classic View and About; other content is inside More.
- Manifest, versioned public-asset offline worker, noscript, sitemap, cache-header configuration, procedural preview artwork and content/QA documentation.

## Main files
`src/game/{engine,world,input,store,sprites,data/portfolio}.ts`, new `worldTime.ts`, `quests.ts`, `photos.ts`, `performance.ts`; `src/components/game/{GameApp,Modals,Touch,WorldOverlay}.tsx`; `src/styles.css`, `src/routes/__root.tsx`; asset pointers, tests, `public/{manifest.webmanifest,sw.js,sitemap.xml,robots.txt}`, `vercel.json`, content intake READMEs, `CONTENT_CHECKLIST.md`, `TESTING.md`, `README.md`, `AGENTS.md` and `roadmap.md`.

## Verification
15 tests pass. Browser checks at 360×640, 800×360 and 1366×768 reported no page errors or document overflow. All 35 house doors were entered/exited by keyboard; real equipment interactions, repository links, climbing, forest walking, diving/surfacing, save/Continue and mocked IST night rendering passed. B/Escape returns focus to canvas.

## Owner input and limits
See `CONTENT_CHECKLIST.md`: resume, project stories/roles/screenshots, club periods/photos, memory years/stories and photo permissions remain owner input. No facts were invented. Social preview pointer is generated but Open Graph/Twitter image tags need an absolute public HTTPS URL, not a relative asset pointer. Metadata remains in TanStack heads (there is no static index.html). Sitemap excludes external-origin Classic View as required by sitemap rules. Offline behavior must be checked after publishing; Guide/GitHub require internet. Vercel needs a suitable server adapter; GitHub Pages cannot host the current server-powered app unchanged. Physical gamepads, full reset and all real-device touch/performance cases remain in the manual QA checklist. No claim of guaranteed addiction is made: exploration goals encourage optional, self-paced play without manipulative mechanics.
