# 10G.6 Visual catalog

Before (left) is the 10G.4B.1 checkpoint (`f765ff0`); after (right) is this stage. Same fresh-page, deterministic renders for both (`reference/10G.6/run.sh`). The only difference is the foreground verge, by design: the validation proves 0 changed pixels outside it in all 17 scenes (`reference/10G.6/validation.json`).

## Homestead, representative conditions

### Daylight (time 3000 s: this clock reads as spring)

![day](reference/10G.6/previews/day.jpg)

### Spring

![spring](reference/10G.6/previews/spring.jpg)

### Summer (unchanged foreground)

![summer](reference/10G.6/previews/summer.jpg)

### Autumn

![autumn](reference/10G.6/previews/autumn.jpg)

### Winter

![winter](reference/10G.6/previews/winter.jpg)

### Rain

![rain](reference/10G.6/previews/rain.jpg)

### Snow request (the harness cannot build real snow cover)

![snow](reference/10G.6/previews/snow.jpg)

### Sunset

![sunset](reference/10G.6/previews/sunset.jpg)

### Night

![night](reference/10G.6/previews/night.jpg)

## Library contact sheets

![dark](reference/10G.6/previews/library_dark.jpg)

![light](reference/10G.6/previews/library_light.jpg)

## Foreground through the year

![year](reference/10G.6/previews/foreground_seasons.gif)

## Per destination

| Destination | Retained | Refined | Replaced | Seasonal | Animation | Validation | Remaining blockers |
|---|---|---|---|---|---|---|---|
| tapestry | panorama plate, cottage cut-out, clouds (10G.4D) | none | none this stage | coast seasonal plates and procedural weather (unchanged) | existing water, cloud, hearth animation kept | not re-rendered in 10G.6 (nothing changed in this view) | cottage perspective (D-COTTAGE) |
| east | panorama plate | none | none | as tapestry | existing | not re-rendered (unchanged) | none |
| overview | panorama plate, impasto clouds | none | none | as tapestry | clouds drift; water atlas retained | clouds validated in 10G.4D | none |
| coast | fold plate, 3 seasonal plates, mill, Layer 2 cottage | none (pilot approach rejected) | none | existing spring/autumn/winter blend | existing | not re-rendered (unchanged) | masked plate regeneration (B02); cottage set |
| homestead | yard plate, cottage cut-out, wear atlases, hearth, pond, wildlife | none | foreground verge (10G.4B.1), plus 3 seasonal verges (10G.6) | foreground now follows spring, summer, autumn, winter (yard plate stays summer) | inhabitants suspended (render flag); simulation intact; water and grass animate | 17 scenes PASS: 0 pixels outside the verge; day, sunset, night, 4 seasons, rain, snow frames reviewed. Real snow cover not reproducible in the harness | seasonal yard plate; painted snow; population overhaul |
| grove | Ancient Grove plate (benchmark), botany, wildlife | none | none | procedural | existing | not re-rendered (unchanged) | oak/light/water materials ready, placement needs owner decision (pilot rejected earlier) |
| ancientSpring | Spring plate and its reeds, rushes, lily sprites | none | none | n/a (underwater) | sprites animate | unchanged | none; no humans |
| sunkenSanctuary | Sanctuary sprites and depth effects | none | none | n/a | sprites animate | unchanged | three non-acrylic plates (no source exists); no humans |
| kingdom | Kingdom plate (benchmark), flags, grandstand | none | none | procedural | existing | unchanged | none |
| tournament | Tournament plate, flags, horses | none | none | procedural | existing | unchanged | owner verdict on the plate is still open |

Destinations not shown above were not touched in 10G.6 (benchmark paintings retained by decision); their before and after are identical by construction.
