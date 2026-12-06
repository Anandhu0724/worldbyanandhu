<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- The game lives in `src/game/` (engine, world, art, audio, input, store) and React UI in `src/components/game/`; `/` renders it client-only via `ClientOnly` + `lazy` because it needs canvas, Web Audio and localStorage.
- Game modules use `// @ts-nocheck`: they are dynamic canvas/game code where strict index typing adds noise without catching real bugs.
- All portfolio content lives in `src/game/data/portfolio.ts`; UI and world read from it, never hard-code content elsewhere.
- Sprites are uploaded with lovable-assets into `src/game/assets/*.asset.json` and looked up by key in `src/game/sprites.ts`; replacing art means swapping pointers, not game code.
- Photos only render when listed in `availableImages` in the data file, so missing files show a placeholder instead of a 404.
- The engine and React UI talk only through `src/game/store.ts` (external store) and `engineRef`.
- Touch controls own one captured pointer per control and release held input on capture loss, pause, visibility loss and unmount so layout changes cannot leave movement stuck.
- The in-game "Ask the Guide" chat calls `askGuide` in `src/lib/guide.functions.ts` (AI Gateway, facts from `portfolio.ts` only); questions it can't answer are saved to the `guide_questions` table, written only by the server.
- Repo Row reads public repos from the GitHub REST API in the browser (no token needed); `githubHighlights` in the data file is the offline fallback.
- World lighting uses a pure UTC-offset clock helper, updated once per second through the game store, so browser timezone cannot alter the sky.
- Exploration goals derive from existing saved stats, not a second progress store, to keep the journal and achievements consistent.
- Photo resources are demand-loaded in UI and released at modal/interior boundaries; consent and media URLs live in portfolio data to prevent unsafe or broken image rendering.
- Keep sprite discovery restricted to PNG pointers; fonts and non-sprite media must not enter eager Image loading.
- Offline caching is production-only and restricted to same-origin public game assets; never cache auth, server functions or API requests.
- Living-world effects and activity progress use the existing engine flags/save schema; the React store carries only live display state to preserve old saves.
- Fictional Chaya dialogue is editable in `src/data/banter.js`; personal facts and owner updates still come only from portfolio data so village humour cannot invent biography.
- Share explicit effect budgets, reuse visible objects for overhead rendering, and disable costly effects in Low Graphics to keep mobile rendering bounded.
- Mini-game rules are pure browser-safe helpers with concrete regression tests so UI changes cannot change rewards or puzzle outcomes silently.
- Camera smoothing uses elapsed render time and held-direction look-ahead; store notifications skip unchanged patches to avoid refresh-rate differences and unnecessary UI work.
- Full sprite bounds drive visibility; door corridors are reserved before scenery so art and accessible entrances stay consistent.
- Scene-qualified interior returns and a separate surface return preserve dive-only interiors; companion terrain checks and access rules stay in browser-safe helpers with regression tests.
- Uploaded UI frames use shared CSS asset variables, and single-row street animal animations use a shared renderer for wildlife and pets.
- Main-road traffic uses a pure timed route without collision tiles; village residents use explicit roaming bounds so scenery cannot block players or leak NPCs into adjacent districts.
- Mansion stays walk visitors to fixtures before cancellable staged activities, saving only completion; shared spaces remain open-plan and separate toilet/shower rooms enforce occupancy and opaque privacy covers, while naps never change the real-world clock.
