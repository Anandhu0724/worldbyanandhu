# Manual QA checklist

Use a fresh browser profile for reset/onboarding checks. Use `?debug=1` for world-test tools; F3 toggles FPS/memory. Keep collision enabled for actual route testing.

- [ ] Desktop: arrows/WASD, direction changes, E/Enter/Space, Shift, C, M, Escape/B.
- [ ] Phone portrait 360×640: DevNav horizontal scroll, visible IST clock, docked pad, readable dialogue.
- [ ] Phone landscape 800×360: overlay pad, scrollable menus, no page overflow.
- [ ] Laptop 1366×768: no overlapping HUD/menu text.
- [ ] Touch multi-input: hold pad + B, pad + A; cancel pointers and background the tab without stuck movement.
- [ ] Audio begins only after first tap/key; mute and volume persist.
- [ ] Walk to every region and every building door; enter, interact and exit all repository cottages.
- [ ] Obtain running shoes from Guide, bicycle from shed, surfboard from dock, climbing gear at mountain base; dive at dock and surface.
- [ ] Search forest loop, waterfall, gardens, viewpoints, Summit Star and underwater objects.
- [ ] New game, autosave, Continue, reset (confirm/cancel), blocked old-save fallback.
- [ ] Low Graphics setting; simulate <40 FPS for 5 seconds and accept/decline prompt (never silently switch).
- [ ] F3 overlay is off initially; debug tools appear only with query parameter.
- [ ] Clock uses UTC+05:30; mock UTC 09:15 -> 14:45 IST and UTC 18:30 -> 00:00 IST. Night mock UTC 15:00 -> 20:30 IST.
- [ ] Every modal closes with Escape, keyboard B and touch B, with focus back on canvas. Inputs retain ordinary B typing.
- [ ] Missing/unapproved photos show placeholders; malformed images fail silently; oversized images downscale to 1280px.
- [ ] Classic View works from title, DevNav, menu and credits; external links use noopener/noreferrer.
- [ ] After publishing: load once online, reload offline; cached exploration works while Guide/GitHub remain online-only. Update service-worker version and verify old caches clear.

## Automated checks
`bunx vitest run --maxWorkers=2`
Tests cover route reachability, every house approach, landmark/collectible accessibility, visible collision terrain, forest trail clearance, IST conversion and consent defaults.

## Browser results from this update
1366×768, 360×640 and 800×360: new game, name entry, help, portrait loading, world-test travel, equipment unlock, forest, F3, settings and Low Graphics passed. No page errors or document-width overflow; Escape returned focus to canvas. Further traversal/equipment checks recorded in the final change report. Offline production behavior needs a published build; local Vite preview does not install the worker.

Verified later: keyboard entrance/exit for all 35 houses; Guide shoes, shed bicycle, dock surfboard and mountain gear acquired through interactions; repository terminal opens GitHub link; cliff climbing, forest trail movement, dive confirmation and surface, save/Continue, mocked 20:30 IST lighting. Five-option top bar, More -> Projects, audio toggle and B/Escape closing checked at all three viewports without page errors. Full reset, physical gamepads, sustained real-device low-FPS prompt, every touch multi-input combination, photo downscaling in Safari and production offline cache update remain manual checks.
