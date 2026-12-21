# Everloom artwork reference index (10G.4A)

Preparation only. No artwork was generated, replaced or modified. Classifications are **preliminary engineering recommendations, not owner approvals**. Regenerate with `python3 reference/10G.4A/build.py`; verify with `python3 reference/10G.4A/check.py`.

[Audit and continuity](AUDIT.md) · [Production plan and acceptance criteria](PRODUCTION_PLAN.md) · [Matrix](inventory/matrix.csv) · [Inventory](inventory/assets.json) · [Shared dependencies](inventory/shared.json) · [Sprite queue](inventory/sprite_queue.json) · [Registry](registry.json)

## Destinations

Clean = current rendered daytime scene, 1920x1080, borders and interface off. Annotated maps sit on the registered production plate at its native size and are kept apart from clean art. The original master, raw generation and registered plate are listed in each manifest by canonical path; nothing large is duplicated.

| Registry id | Owner name | Preliminary class | Clean | Landmarks | Animation and occlusion | Package |
|---|---|---|---|---|---|---|
| `tapestry` | Western Realm | Approved - preserve | [scene](destinations/tapestry/clean/scene_day.jpg) | [map](annotated/panorama/landmarks.jpg) | [map](annotated/panorama/animation.jpg) | [README](destinations/tapestry/README.md) · [manifest](destinations/tapestry/manifest.json) |
| `coast` | Coast | Requires owner review | [scene](destinations/coast/clean/scene_day.jpg) | [map](annotated/fold/landmarks.jpg) | [map](annotated/fold/animation.jpg) | [README](destinations/coast/README.md) · [manifest](destinations/coast/manifest.json) |
| `homestead` | Forgotten Homestead | Requires owner review | [scene](destinations/homestead/clean/scene_day.jpg) | [map](annotated/yard/landmarks.jpg) | [map](annotated/yard/animation.jpg) | [README](destinations/homestead/README.md) · [manifest](destinations/homestead/manifest.json) |
| `grove` | Ancient Grove | Repaint required | [scene](destinations/grove/clean/scene_day.jpg) | [map](annotated/hollow/landmarks.jpg) | [map](annotated/hollow/animation.jpg) | [README](destinations/grove/README.md) · [manifest](destinations/grove/manifest.json) |
| `east` | Eastern Tapestry | Approved - preserve | [scene](destinations/east/clean/scene_day.jpg) | [map](annotated/panorama/landmarks.jpg) | [map](annotated/panorama/animation.jpg) | [README](destinations/east/README.md) · [manifest](destinations/east/manifest.json) |
| `kingdom` | Forgotten Kingdom | Approved - preserve | [scene](destinations/kingdom/clean/scene_day.jpg) | [map](annotated/kingdom/landmarks.jpg) | [map](annotated/kingdom/animation.jpg) | [README](destinations/kingdom/README.md) · [manifest](destinations/kingdom/manifest.json) |
| `tournament` | Tournament Grounds | Requires owner review | [scene](destinations/tournament/clean/scene_day.jpg) | [map](annotated/tournament/landmarks.jpg) | [map](annotated/tournament/animation.jpg) | [README](destinations/tournament/README.md) · [manifest](destinations/tournament/manifest.json) |
| `overview` | Whole Tapestry | Approved - preserve | [scene](destinations/overview/clean/scene_day.jpg) | [map](annotated/panorama/landmarks.jpg) | [map](annotated/panorama/animation.jpg) | [README](destinations/overview/README.md) · [manifest](destinations/overview/manifest.json) |
| `ancientSpring` | Ancient Spring | Requires owner review | [scene](destinations/ancientSpring/clean/scene_day.jpg) | [map](annotated/ancientSpring/landmarks.jpg) | [map](annotated/ancientSpring/animation.jpg) | [README](destinations/ancientSpring/README.md) · [manifest](destinations/ancientSpring/manifest.json) |
| `sunkenSanctuary` | Sunken Sanctuary | Requires additional technical investigation | [scene](destinations/sunkenSanctuary/clean/scene_day.jpg) | [map](annotated/sunkenSanctuary/landmarks.jpg) | [map](annotated/sunkenSanctuary/animation.jpg) | [README](destinations/sunkenSanctuary/README.md) · [manifest](destinations/sunkenSanctuary/manifest.json) |

Western Realm, Eastern Tapestry and Whole Tapestry share one plate and one set of annotated maps (`annotated/panorama`). Untamed Coast is a territory, not a view: it contains tapestry, coast, homestead, grove, ancientSpring and sunkenSanctuary.

## Shared references

- [Panorama camera windows](shared/panorama/cameras.jpg)
- [Grove route: survey points in tapestry, overview and coast](shared/transitions/grove-route.jpg)
- [Grove to Ancient Spring descent](shared/transitions/spring-descent.jpg)
- [Coast to Sunken Sanctuary descent](shared/transitions/sanctuary-descent.jpg)
- [Fold landmark chain](shared/transitions/fold-chain.jpg) · [Keep landmark chain](shared/transitions/keep-chain.jpg)
- [Four cottage registrations side by side](shared/cottages.jpg)
