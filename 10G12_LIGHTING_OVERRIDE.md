# 10G.12 — Manual lighting override

**Status: implemented on `claude/confident-tesla-o1jnpb`; not merged, not deployed; awaiting owner approval.** No artwork changed.

**Control.** A "Lighting" dropdown sits beside Speed in the M controls menu: Natural cycle (default), Sunrise, Daylight, Sunset, Night. It applies in every destination, including Ancient Spring and the Sunken Sanctuary.

**Design (`engine/lighting.mjs`).** Presentation only. Each frame `main.mjs` observes the real scene as before; the director, sound and world clocks keep using it. Only the painters receive a lighting-adjusted copy (`lighting.scene(scene,dt)`):
- the sky is recomputed with the existing `nightSky` for the chosen clock hour (shade, amber, night, moon altitude, stars, mist veil, aurora and so on);
- `environment.bright`, `clearing` and mist are recomputed through the existing hour terms (`lightTerms`, now shared with `environmentAt`), so landscape light, reflections and mist follow;
- hearth windows and lamps use the shown hour (`scene.lightHour`); household, wildlife and weather schedules still read the real clock;
- moon phase, date, weather, season, rain and the simulated world are not recomputed. With Natural cycle settled the very same scene object is returned (no extra work).

Hours: Sunrise 05:54, Daylight 12:00, Sunset 18:06 (the amber peaks of the existing curve), Night 00:00. Selections glide at 8 clock hours per second, so changes take about 1–3 s and Natural cycle glides back to the current simulated light before releasing.

**Preference.** `localStorage` key `everloom.lighting`, separate from the IndexedDB world saves; absent means Natural; unknown values are ignored; Natural removes the key. Saves, history and migrations are untouched.

**Scope kept.** No new textures, artwork or render passes; no copied scenes. One new module, a small refactor of the hour terms in `environment.mjs` (same arithmetic), one optional parameter on `nightSky`.

**Evidence (Node 24.24.0, Chromium via Playwright).**
- `engine/lighting.test.mjs`: 7 pass (identity under Natural, per-option sky, real scene and phase unchanged, world JSON unchanged, lamps follow the shown light, gradual transition and exact return, finite values for all options, preference persistence and junk rejection).
- Existing clock, environment, hearth, night, nightwatch, settlements, visible-history tests: 17 pass.
- Browser, all ten destinations × five options on the built `index.html`: no page errors; mean brightness is highest for Daylight/Natural, lower for Sunrise/Sunset, lowest for Night in every destination, including Ancient Spring (94.8 → 45.7) and the Sanctuary (82.3 → 38.4). Night persisted through a transition and Observe mode, survived reload (value restored from storage), and choosing Natural cleared the key.
- `browser_test.py` (legacy migration, offline, 12-day absence, backup recovery, mismatched update, future-save protection) passes; its select-count assertion was updated from 1 to 2 (Speed + Lighting). `environment_browser_test.py` runs clean.
- Not done: the full 54-file Node sweep on this change, and owner visual sign-off of the sunrise/sunset look by the owner.

**Known limits.** Painted plates are static: Night darkens through the existing night grading (as the natural cycle does), so scenes with baked daylight look as they do at night today. Sunrise and Sunset are the same amber the cycle already uses at those hours. Weather that reads the real clock (rain, fog sources) is deliberately unchanged, so a clear Night can show real rain.
