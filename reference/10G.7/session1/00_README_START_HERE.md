# Everloom - Session 1: Ancient Grove, Ancient Spring, Pond Approach

Generate these three paintings in ONE session so they share one pigment family, brush scale and light. Each is a complete, flat acrylic repaint of its master; the game engine adds water motion, fish, creatures, birds, lilies, reeds and weather on top.

## Order
1. `01_ancient_grove/` -> 1671 x 941. Generate first; it sets the palette (olive/bottle green, umber bark, ochre light, dark green pool).
2. `03_pond_approach/` -> 1672 x 941. The same pool seen at the waterline; match the Grove's pool, light and plants.
3. `02_ancient_spring/` -> 1674 x 939. The underwater world under that pool; same pigments, cooler and more jade.

## What is in each folder
- `PROMPT.txt` - paste this with the images.
- master PNG (`01_...`) - the composition lock. Keep every landmark where it is.
- `overlay_landmarks.jpg`, `overlay_animation.jpg` - position guides (landmarks / animation regions). Guides only: never paint their colours, outlines or labels.
- `mask_protected_landmarks_*.png` (white = protected shapes) and `mask_animation_regions_*.png` (R = water the engine animates, G = actor slots that stay open, B = other animated/botany spots).
- `geometry.json` - the same information as data (scene units are 800 x 450; plate px = units x width/800).
- `ref_*.jpg` - how the player moves between these scenes (Grove -> pool -> Spring).
- `04_benchmark/` - the approved Homestead and Kingdom paintings: the quality bar for brush scale, edge handling and light.
- `05_style_references/` - the five approved woodland material sheets: artistic reference only.

## Hard rules (all three)
Exact output size per painting; RGB; no text, frame, border or signature; no people, animals, boats or birds; no baked ripples, foam, caustics, fish, bubbles, smoke or reflections of actors; no photorealism, pixel art, outlines, smoothing or sharpening halos. Do not move, add, remove or resize any landmark.

## After generating
Return the three PNGs at their exact sizes. They are NOT shipped until the owner has approved them and an integration pass has checked registration against the geometry. Source masters here are unchanged originals; nothing in the game has been modified.
