# Director

The observer chooses where to look. It cannot summon animals, move the weather clock, rearrange the landscape or change world history. Geographic nesting defines alignment. Any two ready compositions can be endpoints, including different landmarks or non-adjacent levels. A stay is a valid decision. There is no tour, quota or required stop.

## Attention and memory

Each destination supplies visual appeal, local activity, minimum observation time and optionally persistent story evidence. Each automatic decision estimates arrival with the same 2.4 or 3.1 second journey used by navigation. Wind, rainfall, drying ground, pollinators, falling leaves and Homestead changes still matter. The Grove checks seven residents and discounts sightings with less than 1.1 seconds left at arrival. The director only reads plans. No actor depends on these scores.

At each decision, engine/encounters.mjs checks up to six seconds beyond arrival for the herd, heron reach, gate alarm, young bird's first flight, deer pauses, squirrel activity, frog leap, dragonfly contact and owl encounters. Only the strongest opportunity adds weight, up to .36. Less than 1.2 seconds left gives no extra reason to travel. A bonus never bypasses readiness, dwell or cooldown.

The observer still lets the current rabbit bound finish. In the current view it can also stay through an action in progress or about to start, with half a second for the aftermath. An owl about to leave gets up to four seconds of notice. This hold runs on world time, lasts at most twelve seconds and cannot renew itself before a fresh comparison. Normal scoring can still choose to stay. Manual selection always takes priority.

On arrival, hold the tapestry for 21–28 seconds, the Grove for 22–29 seconds or the Coast and Homestead for 16–23 seconds before reconsidering. Travel time never consumes this hold. Compare all ready destinations with staying. A switching margin, a 13-second return cooldown, a recent-return penalty and memory of the last outgoing route discourage oscillation. Discovery and neglect contribute a bounded bonus. Small, time-dependent preferences break ties. If staying wins, reconsider after 6–11 seconds. A hold can continue indefinitely. These weights and timings are provisional.

### Environmental awareness · Assignment 5B

The observer reads the sky events in `engine/phenomena.mjs` (rainbow, halo, maturing storm, aurora and meteors). It may hold up to 18 seconds for one already in view, under the same single-extension rule. Beautiful moments lengthen arrival and stay holds. Arrival holds also vary naturally by 1–1.22×. A bounded session balance favours neglected places, and related paintings get a small journey bonus. In automatic mode it selects an established 5C framing on arrival through `observer.framing()`, and occasionally on a long stay. It keeps the original view for sky events or unlocated wildlife. Manual viewing and "Next framing" are never overridden.

## Travel and manual control

One request chooses one endpoint. Aligned paintings ease toward their common landmark and dissolve directly. Unrelated places dissolve without invented geographic travel. The world continues behind every view. A manual selection overrides automatic timing immediately and holds until Observe or A. A second selection during travel continues from the visible composite. Unavailable destinations cannot replace a ready painting.

Tap the artwork or press M to reveal controls. Select any destination by name or number (1–4). Home and End choose the first and last view. Left and right provide neighboring shortcuts. Escape hides the controls. No labels or clocks are required during ordinary observation.

## Verification

Run engine/core.test.mjs and engine/encounters.test.mjs with Node and engine/navigation_test.py with Chromium. Check all ordered pairs, quiet holds, unavailable art, repeated routes, cooldowns, interrupted requests, shared scene identity, exact arrivals and manual override. Additional levels and unrelated landmarks use synthetic entries for policy tests until art exists. Long-session observation and artistic acceptance remain separate.

The [observation study](engine/ENVIRONMENT.md#atmospheric-depth--observation-study) replays four decisions in isolation. Try #owl to see the camera reach the Grove before the owl arrives and stay during its departure. Try #fox to watch the gate and the nearby rabbit. These are selected moments from seed 1. The normal application opens on the viewer's own clock.

In a dusk simulation, seeds 1–6 each ran for 7,500 world seconds starting at second 37,500, at half-second steps. The Grove was settled for 50 of 60 airborne owl samples, up from 34 of 60 at 3968ffe. Automatic destination changes rose from 1,425 to 1,492 over the six runs. The sample counts include multiple moments in one flight. Daytime pacing and owner acceptance remain separate checks.
