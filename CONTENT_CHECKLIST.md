# Owner content checklist

All unknown facts remain `[placeholder]`; no personal stories have been invented. Runtime content lives in `src/game/data/portfolio.ts` (not portfolio.js). The `assets/` paths below are intake names; upload media through Lovable Assets and map logical names to pointer URLs via `imageSources` and `availableImages`.

## Projects
- [ ] **automata**: confirm live URL and exact repository URL, role, stack, and a one-paragraph story.
- [ ] Supply 2–4 screenshots: `assets/projects/automata-1.jpg` through `automata-4.jpg`, 1280×720; ≤2 MB each.
- [ ] **spotsafe**: confirm live URL and exact repository URL, role, stack, and a one-paragraph story.
- [ ] Supply 2–4 screenshots: `assets/projects/spotsafe-1.jpg` through `spotsafe-4.jpg`, 1280×720; ≤2 MB each.
- [ ] **lokantar**: confirm live URL and exact repository URL, role, stack, and a one-paragraph story.
- [ ] Supply 2–4 screenshots: `assets/projects/lokantar-1.jpg` through `lokantar-4.jpg`, 1280×720; ≤2 MB each.
- [ ] **snehakoodu**: confirm live URL and exact repository URL, role, stack, and a one-paragraph story.
- [ ] Supply 2–4 screenshots: `assets/projects/snehakoodu-1.jpg` through `snehakoodu-4.jpg`, 1280×720; ≤2 MB each.
- [ ] **elamsahayi**: confirm live URL and exact repository URL, role, stack, and a one-paragraph story.
- [ ] Supply 2–4 screenshots: `assets/projects/elamsahayi-1.jpg` through `elamsahayi-4.jpg`, 1280×720; ≤2 MB each.
- [ ] **rudhirasena**: confirm live URL and exact repository URL, role, stack, and a one-paragraph story.
- [ ] Supply 2–4 screenshots: `assets/projects/rudhirasena-1.jpg` through `rudhirasena-4.jpg`, 1280×720; ≤2 MB each.

## Clubs
- [ ] **nss**: confirm role, period, events and achievements.
- [ ] Supply 2–3 photos: `assets/clubs/nss-1.jpg` through `nss-3.jpg`, 1280×960; ≤2 MB each.
- [ ] **iic**: confirm role, period, events and achievements.
- [ ] Supply 2–3 photos: `assets/clubs/iic-1.jpg` through `iic-3.jpg`, 1280×960; ≤2 MB each.
- [ ] **iedc**: confirm role, period, events and achievements.
- [ ] Supply 2–3 photos: `assets/clubs/iedc-1.jpg` through `iedc-3.jpg`, 1280×960; ≤2 MB each.
- [ ] **nest**: confirm role, period, events and achievements.
- [ ] Supply 2–3 photos: `assets/clubs/nest-1.jpg` through `nest-3.jpg`, 1280×960; ≤2 MB each.
- [ ] **foss**: confirm role, period, events and achievements.
- [ ] Supply 2–3 photos: `assets/clubs/foss-1.jpg` through `foss-3.jpg`, 1280×960; ≤2 MB each.
- [ ] **tourism**: confirm role, period, events and achievements.
- [ ] Supply 2–3 photos: `assets/clubs/tourism-1.jpg` through `tourism-3.jpg`, 1280×960; ≤2 MB each.
- [ ] **mulearn**: confirm role, period, events and achievements.
- [ ] Supply 2–3 photos: `assets/clubs/mulearn-1.jpg` through `mulearn-3.jpg`, 1280×960; ≤2 MB each.
- [ ] **campusclubs**: confirm role, period, events and achievements.
- [ ] Supply 2–3 photos: `assets/clubs/campusclubs-1.jpg` through `campusclubs-3.jpg`, 1280×960; ≤2 MB each.
- [ ] **pastroles**: confirm role, period, events and achievements.
- [ ] Supply 2–3 photos: `assets/clubs/pastroles-1.jpg` through `pastroles-3.jpg`, 1280×960; ≤2 MB each.

## Memories
- [ ] For NSS camp, Raksha, RUN FREE, Space Apps, Hack Till Dawn, µQuest and the hidden capsule: supply year, caption/story and image.
- [ ] Name each `assets/memories/<year>-<slug>.jpg`, e.g. `assets/memories/2026-spaceapps.jpg`, 1280×960, ≤2 MB. Update each data image path to match the real year; do not guess it.
- [ ] Record photographer credit, permission and `consent: true` only after permission is supplied.

## Friends
- [ ] Confirm the existing 16 names and roles, how each helped, and one-line dialogue.
- [ ] Optional photos: `assets/friends/<slug>.jpg`, e.g. `assets/friends/alen-shince.jpg`, 512×512, ≤1 MB.
- [ ] Photographer credit and consent for each friend; default is `consent: false`, so silhouettes remain.

## Guide NPC script
- [ ] Review `guideIntro` and `npcLines` in `src/game/data/portfolio.ts`; add only real facts.
- [ ] Optional recorded voice: `assets/voice/guide.mp3` and `assets/voice/<npc-id>.mp3`, mono 44.1 kHz, ≤2 MB. Missing recordings retain text/synthesized sound; recorded voice playback is not enabled yet.

## Resume PDF
- [ ] Supply `assets/resume/anandhu-resume.pdf`, A4, ≤2 MB, or a public resume URL; set `contact.resume` to its asset URL.

## Social preview
- [ ] Replace the procedural game preview: `assets/social-preview.png`, exactly 1200×630, ≤1 MB. Current pointer: `src/game/assets/social-preview.png.asset.json`.
- [ ] Supply an absolute public HTTPS image URL if Open Graph image tags are needed; relative CDN pointers are deliberately not used as social meta URLs.

## Profile
- [x] Owner-supplied monochrome retro snack portrait is the official image; pointer: `src/game/assets/anandhu-official-profile.jpeg.asset.json`.
