# 10G.1B — External artistic rendering and layered acrylic material audit

Documentation-only research. No production code, artwork, dependency, rendering configuration or active audit file was changed. The repository has no `docs/` directory; the established convention is root-level `NNN_*.md`, so this file lives at the root beside [10G_AUDIT.md](10G_AUDIT.md).

- **Branch:** `claude/10g1b-artistic-rendering-audit`
- **Reviewed Everloom baseline:** `a4ea8bee8f9bd86a8a56dc6a6819d397c5b82f28` ("10F.5B.1: publish reviewed package, matched frames and cliff comparison"), 2026-12-20.
- **Status key used throughout:** **Verified** = read from source, a file, a registry record or a measurement in this session. **Inferred** = derived arithmetically from verified data. **Anticipated** = expected visual or performance outcome that has *not* been validated; no artistic claim in this document is proven until the proof of concept (§11) is reviewed by the owner.

---

## 1. Executive summary

1. **The approved painting already contains the brushwork.** The 2172×724 panorama (`art/Painterly Coastal Castle Valley.png`, SHA-256 `06e8928d…20029fd`) shows woven, impasto-like stroke texture in sky, grass, foliage and water (viewed directly; §2.2 gives measured gradient statistics). The question is therefore not "how do we add acrylic texture" but "how do we make everything *derived from or added to* those paintings (sprites, wear layers, seasonal plates, new artwork, weather, reclamation) carry the same material grain, and is a relief-lighting response worth its cost". Texture applied on top of approved plates is the highest-risk option and probably unnecessary.
2. **Everloom's renderer is Canvas 2D** (`renderer.mjs:57`, `getContext('2d',{alpha:false})`), not WebGL/Pixi, with art embedded as WebP. `ARCHITECTURE.md` lists PixiJS as an unvalidated "candidate"; it was never adopted. Every Pixi-based candidate in the brief (`@pixi/lights`, `pixi-filters`) therefore implies a renderer replacement, which the assignment forbids without compelling evidence and owner approval. No such evidence exists.
3. **Nothing external should be imported.** Of 11 candidates classified (§3), none is ADOPT. The valuable content is *technique*: curvature/direction from structure tensors, multi-scale brush sizes, height-from-stroke relief, deferred normal-map lighting, texture-statistics matching.
4. **Recommended architecture: Hybrid (D), baked-first.** Generate material masks, direction fields and height maps offline from the approved plates; bake grain into *derived* assets (sprites, wear layers, new plates); keep approved plates byte-identical; reserve at most one optional, masked, artifact-coordinate relief composite for materials where it demonstrably helps (snow, stone, impasto accents).
5. **Largest development saving** comes from a measurable *consistency check* (per-material texture statistics of every derived asset versus the plate region it sits in), not from a new renderer. It is cheap, deterministic and reversible.
6. **Blockers/unknowns:** no visual validation was possible; the owner's target GPU is unmeasured (all prior numbers are software-canvas); provenance/licence of the owner-supplied paintings is not established in the repository (§8); Hertzmann's paper page could not be read (§3, §13).

---

## 2. Existing artistic and technical baseline

### 2.1 What exists (verified from the repository)

| Capability | State at baseline | Evidence |
|---|---|---|
| Renderer | Canvas 2D, opaque canvas, one reusable 1920×1080 scratch surface for transitions; 19 engine modules use `globalCompositeOperation`; 29 lines use `ctx.filter` | `renderer.mjs:57,112`; `ARCHITECTURE.md` "Nonlinear observation"; grep |
| Composite ops in use | `source-over` 9, `source-in` 9, `destination-in` 12, `screen` 4, `lighter` 5, `multiply` 1, `overlay` 1, `color-dodge` 1, `source-atop` 2 (string-literal assignments in `engine/*.mjs`) | grep |
| Paintings | Panorama 2172×724 (Western/Eastern/Overview share it); Kingdom/Tournament 1672×941; Coast/Homestead 800×450 logical; seasonal plates `spring/autumn/winter.webp` ≈0.49–0.52 MB each; `meadow.png` 2.7 MB | `art/ARCHITECTURE.md`; `ls` |
| Build encoding | Approved paintings WebP quality 95; grove 90; everything else 77; all embedded as base64 in one HTML | `engine/build.py` |
| Perspective-specific assets | Registered plates per view (`homestead/coast/tapestry/panorama.webp`, RGBA cut-outs registered to old plates by least-squares; residuals 2.3–21 px) with matching wear atlases | `art/homestead/README.md` |
| Sprite sheets/atlases | people, guards, migrants, civic, works, field animals, household (2560×1345 RGBA, 907 KB), history cells (768×1016), evolution atlases 10B–10E | `engine/artwork.mjs`, `art/*` |
| Seasons | Separate full plates (spring/autumn/winter) plus ecology-driven overlays | `engine/*.webp`, `meadow.mjs` |
| Deterioration/repair/reclamation | State machine (`structures.mjs`, `settlements.mjs`), continuous wear alpha (`wearAlpha`, `layerAlphas` in `homestead-art.mjs`), roof-cut tiles, history faces; rollback flag `homesteadArt.active=false` | `engine/homestead-art.mjs` |
| Light/weather | Four-hour lighting cycle, night washes (multiply + lighter), cloud-shadow wash, rain, atmosphere, moonlight | `night.mjs`, `atmosphere.mjs`, `PERFORMANCE.md` |
| Vegetation/water motion | Procedural pigment masks and feathered brushes (`canopy.mjs`, `grass.mjs`, `water.mjs`, `panorama-water.mjs`); woven border texture is tiled in artifact coordinates (`tapestry.mjs:29-56`) | source |
| Occlusion/depth | Occluder layers and masks surveyed per view (verge, canopy, water masks) | `homestead/README.md` |
| Transitions | Both endpoints drawn into the scratch surface; dissolve/aligned travel | `ARCHITECTURE.md` |
| Asset pipeline | Python + ffmpeg/libwebp + PIL; reproducible `prepare.py`/`pack.py`; SHA-256 manifests for approved sources (`approved.sha256`, `source/sources.json`); approved Grove hashes are *enforced at build time* | `build.py`, `art/*/prepare.py` |

**Not found:** any existing height, normal, relief, impasto, brush-direction or canvas-grain asset or code for the painted plates (searched `impasto|brushstroke|pigment|texture|weave` across `*.md/*.mjs/*.py`; matches are procedural pigment *masks* for moving marks, the woven border, and prose in `ART_DIRECTION.md`/`DECISIONS.md`). The woven-border generator is the only repeating-texture code.

### 2.2 Measured: brushwork already in the approved plate

Read-only analysis of the panorama (NumPy 2.5.3, Pillow 13.0.0; file unchanged; regions chosen by eye from the viewed image, so figures are **indicative, not a calibrated study**). Gradient RMS and high-frequency residual are on 0–255 luma; coherence is structure-tensor anisotropy (0 isotropic, 1 fully directional).

| Region | Gradient RMS | Coherence | HF residual σ |
|---|---|---|---|
| Sky (left clouds) | 15.1 | 0.37 | 6.0 |
| Snow mountains | 27.3 | 0.36 | 13.0 |
| Castle keep | 25.1 | 0.12 | 11.4 |
| Foreground meadow | 27.4 | **0.51** | 13.9 |
| Sea | 20.7 | 0.49 | 10.4 |
| River (right) | 25.3 | 0.25 | 11.7 |
| Cottage roof + wall | 28.6 | 0.34 | 14.3 |
| Oak canopy | 26.0 | 0.16 | 12.4 |
| Stone bridge | 28.2 | 0.28 | 14.0 |

Reading: the plate carries substantial fine-scale energy everywhere (HF σ ≈ 10–14 outside the sky), strongly directional in meadow and sea, near-isotropic in canopy and masonry. Sky is deliberately calmer (HF σ ≈ 6), consistent with "thin washes". These numbers are a usable **target signature per material** for matching derived assets (§5) and an indicator that stacking new texture on the plates would roughly double an already high stroke density.

### 2.3 Performance and memory constraints (verified, with caveats)

From `PERFORMANCE.md` (headless Chromium, **software canvas**, 4 CPUs, 1080p; explicitly *not* TV/GPU data): steady scenes 16–33 ms median; night Kingdom 37.7 ms; transitions 45–57 ms; JS draw 0.4–2.6 ms, so cost is raster fill. Heap 218–326 MB. Decoding all paintings at startup 1,651 ms. Owner reports TV performance "already very good"; no GPU measurement exists.

Inferred: night Kingdom's two washes (~5.9 Mpx) account for at most ~11 ms over a day Kingdom, so a full-frame 1080p composite pass (2.07 Mpx) costs **≲4 ms in this software environment**; on a GPU canvas probably far less, but that is unmeasured. A decoded 1672×941 RGBA map is 6.3 MB, so one auxiliary map per view across ~10 views is ≈63 MB resident if all are kept.

### 2.4 Where external technology could help, and where it cannot

| Need | Existing sufficiency | External opportunity |
|---|---|---|
| Plate brushwork | Sufficient (baked in paintings) | None; do not touch |
| Derived-asset grain matching | **Gap** (no measure, no tool) | Texture-statistics matching, structure-tensor direction fields (techniques only) |
| Sprite edge/atlas hygiene | Partial (soft/halo notes in homestead README) | Premultiplied-alpha processing, bleed/extrusion (standard practice) |
| Relief lighting | None | Normal-map lighting (technique; Canvas 2D limits apply) |
| Compression | libwebp via ffmpeg, adequate | GPU block formats unusable on Canvas 2D |
| Dynamic per-pixel shading | None; Canvas 2D has no shaders | Would need WebGL = renderer change |

---

## 3. Repository and resource comparison matrix

Verification method: licence and README read from `raw.githubusercontent.com`; maintenance from npm registry timestamps. **GitHub API/repo pages were denied** for repositories outside the session's scope, so commit dates, stars and issue health are **not verified**; "maintenance" below is from release records only. External instructions were treated as untrusted data; nothing was executed or installed. Files inspected were fetched to the scratchpad only.

| Candidate | Verified facts | Licence (code) | Fit | Disposition |
|---|---|---|---|---|
| **rgcesar/painterlybrush** | 224-line Python/OpenCV/NumPy script of Hertzmann 1998. Strokes are chains of **filled circles** at spline control points followed by a small Gaussian blur; multiple brush radii; direction from Sobel of a luma approximation. Defects read in source: `dy` is normalised with the *already-updated* `dx` (`makeSplineStroke`), so direction vectors are not unit length; unseeded `random.shuffle` (non-reproducible); channel weights `.11/.59/.20` applied without verifying channel order; per-cell Python loops; `Pending: colour jitter not implemented`. Re-synthesises the whole image, outputs RGB only (no alpha, no height). | MIT, © 2023 rgcesar (`LICENSE.md`) | Re-painting approved art violates the preservation constraint; the output is a global filter | **LEARN** (algorithm); do not import code |
| **RodZill4/material-maker** | Godot-4.7-based node editor (`project.godot` features "4.7"). Library (`material_maker/library/base.json`, 508 entries) includes *Filter/Normal Map*, *Filter/Blur/Directional*, *Filter/Blur/Slope*, *Filter/Emboss*, *Filter/Make Tileable*, tiler nodes and "Workflow/Effects/Paint" nodes. Desktop app; distributed via itch.io/Steam/Scoop/Chocolatey/Homebrew. Docs host not reachable. | MIT, © 2018-present Rodolphe Suescun and contributors; README: MIT "unless otherwise specified" (per-file exceptions not audited) | Authoring tool for tileable *procedural* grain; not a pipeline component; its nodes are the same filters expressible in NumPy | **LEARN** (node-graph vocabulary); optional manual authoring aid, not a dependency |
| **pixijs-userland/lights** (`@pixi/lights` 4.1.0) | Deferred lighting: separate diffuse, normal and light layers rendered to temporary textures; requires `@pixi/layers` and **PixiJS ≥7**. npm: only 2 versions, **last published 2023-07-12**; package description still says "PixiJS v6". | MIT, © 2015 Ivan Popelyshev | Requires WebGL renderer replacement; stale; npm peer range excludes PixiJS 8 (current 8.24.0) | **REJECT** (technique N·L with normal map retained as LEARN input to §6) |
| **pixijs/filters** (`pixi-filters` 6.1.5) | 65 releases, latest 2025-11-29; peer `pixi.js >=8`. README lists general filters (Adjustment, Bevel, Bloom, Ascii, …). These are full-display-object shader filters. Shader sources not read. | MIT, © 2013-2025 Groves/Engler | Whole-image filters are what the brief prohibits; needs Pixi 8 | **REJECT** |
| **ambientCG** | Docs page (read): all assets "provided under the Creative Commons CC0 1.0 Universal License. This applies to the downloadable asset files and the material preview renders." Attribution not required. | **Assets: CC0 1.0** (no code) | Photographic PBR scans (stone, wood, plaster) → photoreal risk, wrong scale, and Everloom plates already carry grain | **REJECT** as a texture source; permissible as *reference only* if the owner wants a physical comparison. Licence verified; no asset downloaded |
| **Hertzmann, "Painterly Rendering with Curved Brush Strokes of Multiple Sizes" (SIGGRAPH 1998)** | Citation and method known from the paper; the NYU page redirects to `mrl.nyu.edu`, which the session allows no access to (only `www.` was approved), so the paper text was **not re-read this session**. The painterlybrush README describes the method (layered brush sizes, strokes from largest colour error, curvature from image gradient, four styles). | Academic paper; ideas not code | Technique source for stroke direction/scale per material | **LEARN** |
| **Anisotropic Kuwahara / structure-tensor filtering** (Kyprianidis et al.) | *Not fetched; cited from memory only.* | n/a | Stroke-aligned smoothing for *newly generated* assets | **LEARN** (unverified) |
| **Hertzmann "Fast Paint Texture" (NPAR 2002)** | *Not fetched; from memory.* Derives bump/relief from stroke textures | n/a | Relief from stroke height | **LEARN** (unverified) |
| **BinomialLLC/basis_universal; KhronosGroup/KTX-Software** | Basis Universal v2.5 README: KTX2/`.basis` supercompressed GPU formats (ETC1S, UASTC, XUASTC) transcoded to GPU block formats. | Apache-2.0 (basis `LICENSE` read); KTX-Software `LICENSE.md` present (terms not audited here) | GPU block-compressed textures cannot be drawn with Canvas 2D `drawImage`; block artefacts on fine paint | **REJECT** for the current renderer |
| **webmproject/libwebp** | Already used through ffmpeg; BSD-style `COPYING` (read) | BSD-3-Clause-style | Lossless/alpha/near-lossless options already available | **RETAIN** |
| **lovell/sharp 0.35.6 (2026-11-28) / libvips** | Apache-2.0 / LGPL-2.1 (LICENSE files read) | as stated | Node native dependency; Python+PIL+NumPy already cover the pipeline | **REJECT** (not needed) |

Dispositions summary: ADOPT 0 · ADAPT 0 · LEARN 5 · RETAIN 1 · REJECT 5. ADAPT is empty on purpose: every adaptable idea is a 20–60-line NumPy routine the project would own, which avoids licence notices and review of foreign code.

---

## 4. Relevant rendering algorithms and source references

*Verified* means the mechanism was read in code in this session; others are named for the proof of concept and must be re-read from primary sources before implementation.

| Algorithm | What it provides | Source status | Use in Everloom |
|---|---|---|---|
| Structure tensor of luma gradients, smoothed over a window; dominant angle θ=½·atan2(2Jxy, Jxx−Jyy), coherence (λ₁−λ₂)/(λ₁+λ₂) | Local stroke direction and "how directional" | Used for §2.2 measurements (this session) | Offline direction field per material; the same statistic is the consistency metric |
| Curved strokes along gradient-normal, multiple brush radii, error-driven placement (Hertzmann 98) | Layered strokes, large-to-small | Mechanism **verified** in `painterlybrush.py` (`paintLayer`, `makeSplineStroke`); paper not re-read | Generate *new* stroke grain for new assets/sprite interiors; never for approved plates |
| Anisotropic Kuwahara / flow-aligned smoothing | Painterly smoothing that follows direction, keeps edges | Unverified (memory) | Optional pass for newly generated sprites that look too photographic |
| Height from stroke footprints / luminance high-pass (Hertzmann 02, unverified) | Pseudo-relief map | Unverified | Source of baked relief; band-limited within masks only |
| Normal-from-height (Sobel on height) and N·L lighting | Relief response to light | Normal-map pipeline **verified** as `@pixi/lights` usage and Material Maker *Normal Map* node; shader not read | Bake static shading; optional few-variant crossfade |
| Directional / slope blur | Flow-consistent smoothing for water, sky | *Directional* and *Slope* blur nodes **verified present** in Material Maker | Water/sky wash passes offline |
| Texture-statistics matching (histogram/pyramid, Heeger–Bergen style, unverified) | Make new texture match target energy per band | Unverified | Matching sprite grain to plate region, with the §2.2 signature as target |
| Canvas 2D composite modes (`multiply`, `overlay`, `soft-light`, `destination-in`) | Masked relief and tint | Already used in engine (§2.1) | Runtime overlay B/C without shaders |
| Premultiplied-alpha filtering, edge bleed | No dark halos at sprite edges | Standard practice, not repository-specific | Mandatory in any sprite processing |

---

## 5. Material-specific artistic recommendations

All entries are **anticipated outcomes**, not validated. "Scale" is stroke length in *artifact* pixels of the source plate, so grain scales with the painting under pan/zoom like real paint on canvas; screen-space grain would swim and contradict `ART_DIRECTION.md` ("texture stable in artifact coordinates").

| Material | Intended treatment | Direction source | Relief | Scale / notes | Plate evidence (§2.2) |
|---|---|---|---|---|---|
| Sky | Thin washes, blended | Smooth directional (dir blur along cloud flow) | None | Long, low energy; no texture added to plate | HF σ 6.0 — already calm |
| Distant mountains | Broad layered strokes, restrained | Slope-aligned (along ridgelines) | Very low | Large strokes, low contrast; atmospheric perspective lowers amplitude | σ 13 on snow |
| Foreground vegetation | Irregular directional | Per-cluster random jitter around plate θ | Low–moderate | Overlapping, size varies per specimen to avoid repetition | canopy coherence 0.16 |
| Grass/fields | Fine overlapping strokes | Wind-consistent field, matches plate θ≈50° | Low | Fine; bake into sprites so animation phase never regenerates it | meadow coherence 0.51 |
| Stone | Rough pigment, dry-brush | Weakly coherent; noise-modulated edges | Moderate, high-frequency | Dry-brush = skipped-pigment mask on raised height | castle coherence 0.12 |
| Timber | Strokes follow structural form | Along beam axis from mask principal axis | Low–moderate | Per-part axis; verify per perspective | — |
| Roofs | Layered weathered pigment | Along courses (registered roof masks already exist) | Moderate | Reuse tile/roof masks from 9F | roof σ 14.3 |
| Water | Smooth, flow-consistent | Flow field of the stream/sea | Minimal | Must not become a repeating wave texture (art direction) | sea coherence 0.49 |
| Snow | Soft, raised palette-knife | Broad, short, flat strokes | **Highest**, soft | Prime candidate for relief; palette-knife = flat plateaus + sharp rims | — |
| People/wildlife | Fine detail, anatomy first | None added | None | Texture only *inside* silhouette at low amplitude; never alter edge pixels; no per-frame variance | — |
| Underwater | Soft translucent | Low-contrast, soft | Restrained | Refraction slices already exist; keep relief off | — |

**Cross-perspective, zoom and season coherence.** Specify grain once per material in artifact units with a *scale relative to the object* (e.g. "roof course length ≈ N × stroke length"), then derive each perspective's value from its registered scale (`scale.mjs`, `viewScale`). Seasonal plates are separate paintings, so each keeps its own grain; consistency for seasonal *overlays* (leaf fall, snow) comes from the same material parameters.

---

## 5A. Consistency across existing artwork

| Subject | Risk | Mitigation (anticipated, to validate) |
|---|---|---|
| Original plates | Must not change (byte-for-byte) | Never an input to a destructive step; outputs are new files |
| New/generated artwork | Smoother or crisper than plates | Statistics matching against §2.2-style signatures; accept/reject by metric then owner review |
| Animated inhabitants/wildlife | Per-frame texture variance → flicker | One fixed grain pattern per *sprite space*, identical across frames; no runtime noise; verify by frame differencing in the proof of concept |
| Seasonal vegetation | Mismatched strokes between plates | Shared material parameters, per-plate signature |
| Aging/deterioration/repair | Wear layers lack paint grain where they overlay a plate | Wear atlases (`wear-*.webp`) are the natural place to bake grain (derived art, alpha-blended by `wearAlpha`) |
| Weather overlays | Procedural marks look digital against paint | Already feathered pigment brushes; evaluate rather than assume |
| Reclamation/remnants | Same as wear | Same as wear |
| Sprite edges/transparency | Halo/fringe from non-premultiplied filtering; lossy alpha at q77 | Premultiplied processing; test alpha fringe at q77 vs q95/lossless |
| Atlas seams | Texture and filtering bleed across cells | Process per cell with padding; never run a filter across the whole atlas; check gutters (not verified to exist in current atlases) |
| Perspective changes | Same object, different scale | §5 relative scale |
| Foreground/background depth | Uniform texture flattens depth | Amplitude and scale decrease with depth (atmospheric perspective) |
| Shimmer/repetition | Tiled grain visible; temporal noise | Large non-periodic grain from stored map, not a small tile; no animated noise; check with autocorrelation peak test |

Whether material-specific processing can reduce stylistic inconsistency **without repainting** is plausible but unproven; the proof of concept answers it.

---

## 6. Comparison of offline, runtime and hybrid approaches

Ratings are analytic judgments (L/M/H), not measurements, except where §2.3 supplies a basis.

| | **A Offline bake** | **B Runtime masked overlays** | **C Surface relief lighting** | **D Hybrid** | **E Renderer-extension (shader/Pixi/WebGL)** |
|---|---|---|---|---|---|
| Expected quality | Highest control; judged per asset | Medium; risk of "filter" look | Medium; risk of embossed look if over-used | Highest control with a small dynamic range | Highest flexibility; most risk |
| Preserves originals | Yes (new files) | Yes (overlay) but alters appearance | Yes (overlay) | Yes | Depends |
| Complexity | Low–M (Python, existing pipeline) | M | M–H | M | **H** |
| Runtime cost | None | One masked composite per material region; ≲ full-frame pass (≲4 ms software, inferred) | Same, per light variant | Low | GPU shaders; unmeasured |
| GPU/memory | None | +1 decoded map per view (≈6.3 MB at 1672×941 RGBA) | Same | Small | Needs WebGL context, texture budgets |
| Download size | Replaces assets; WebP grain raises entropy so files grow (unmeasured) | + one mask/texture per view | + height/normal per view | Small | Large |
| Browser compat | Universal | Universal (2D canvas) | Universal with blend modes; per-pixel needs shaders | Universal | WebGL2 required |
| Long TV/PC runs | Best (static) | Good | Good | Good | Unknown |
| Animation stability | Best if sprite-space | Risk of swim if screen-space | Stable if artifact-space | Good | Depends |
| Maintainability | Reproducible scripts, hashes | Extra layers per view | Extra maps per view | Moderate | New dependency, version churn |
| Licensing | None | None | None | None | MIT deps (Pixi) + obligations |
| Reversibility | Remove generated files | Flag off | Flag off | Flag per layer | **Hard** |
| Development saving | Moderate (scripts we own) | Low | Low | Moderate–High | Low (migration cost) |

Dynamic rendering is not assumed superior. In Canvas 2D, per-pixel relief lighting each frame (≈2 Mpx via `getImageData`) is not viable; relief must be either **baked** or a **small number of pre-rendered light-direction variants crossfaded** (an anticipated technique, unproven here).

---

## 7. Proposed reusable Acrylic Material Library architecture

*Proposal for owner decision, not an approved requirement.* The six conceptual layers map to storage as follows; only two are runtime items.

| Concept | Where it lives | Form |
|---|---|---|
| 1 Original approved painting | Untouched plate (existing hashes) | unchanged |
| 2 Directional stroke info | **Offline** only | float/16-bit direction field; used by the baker; not shipped |
| 3 Paint thickness | **Offline** → baked, or optional shipped 8-bit height | relief map per view (optional) |
| 4 Pigment/canvas variation | **Baked** into derived assets | in sprite/wear WebP |
| 5 Subtle surface lighting | Baked static shading; optional ≤3 variant crossfade | optional runtime composite |
| 6 Environmental light/animation | Existing systems | unchanged |

**Library contents.** `art/material/` (new, future):
- `materials.json`: material IDs (§5), artifact-unit stroke scale, relative-scale rules, relief amplitude, pigment-jitter amplitude, edge policy, per-perspective registered scale.
- `masks/<view>/<material>.webp`: 8-bit coverage masks registered to the plate (reusing the 9F registration approach and existing roof/tile/moss/wall masks where they exist).
- `bake.py` (NumPy+PIL, seeded, deterministic): structure tensor → direction field → grain/pigment → height → baked outputs; writes hashes and parameters beside each output.
- `check.py`: per-material signature (gradient RMS, coherence, HF σ) of every derived asset versus its target plate region; fails if outside tolerance bands.
- Manifest records: source SHA-256, parameters, tool versions, output SHA-256.

Integration boundary: output files drop into the existing `artwork.mjs` map and `build.py`; **no renderer or simulation change** unless the optional relief composite is approved. Rollback: a single `acrylicMaterial.active=false` flag (mirroring `homesteadArt.active`) plus the old files kept in place.

---

## 8. Licensing and asset provenance assessment

| Item | Code licence | Asset/output licence | Obligation / note |
|---|---|---|---|
| painterlybrush | MIT (rgcesar 2023) | outputs are the user's images | Not imported; if ever adapted, keep MIT notice |
| Material Maker | MIT (+ per-file exceptions not audited) | Textures you author are yours; bundled library assets/images were **not** audited and could carry separate terms | Don't ship bundled library content without a per-file check |
| @pixi/lights, pixi-filters, @pixi/layers | MIT | n/a | Not used |
| ambientCG | n/a | **CC0 1.0** for files and previews (docs read) | No attribution required; none used |
| basis_universal | Apache-2.0 | outputs yours | Not used |
| libwebp | BSD-style | n/a | Already used |
| Hertzmann (paper) | n/a | Research publication; ideas unrestricted, text copyrighted | Cite, do not copy |

**Repository provenance gaps (important).** The approved paintings and sprite sheets are owner-supplied PNG files (e.g. `art/homestead/source/*.png`, hashed in `sources.json`); the repository does not record how they were produced or their licence, and `10G_AUDIT.md` already flags unreviewed zips as "unlicensed-status unknown". Texture baked into derived files inherits that status. This audit establishes nothing about it; it is an owner question (§13).

---

## 9. Performance and compatibility risks

1. **Canvas 2D has no shaders.** Runtime relief lighting is limited to composite blend modes and variant crossfades; anything per-pixel implies WebGL.
2. **Software-canvas numbers** (`PERFORMANCE.md`) can't rank GPU cost; real TV measurement is a prerequisite for any runtime layer.
3. **Memory:** every extra full-view map is ≈6.3 MB decoded; the scratch surface and ~10 views already put heap at 218–326 MB (headless).
4. **Download growth:** adding grain raises WebP entropy; bake size is unmeasured and may exceed the savings of lower-quality encoding.
5. **Lossy alpha:** `-quality 77` on non-source art may fringe baked edges.
6. **Texture swim/shimmer:** any screen-space or per-frame regenerated grain.
7. **Double lighting:** using plate luminance as height re-lights already painted light/shadow; amplitude and band limits are essential (the "no indiscriminate embossing" rule).
8. **Registration error** (2–21 px on homestead plates) matters for masks/height aligned to plates; relief offset by a few px would read as a halo.
9. **Pixel-art-looking or photoreal outputs** from careless scale choice; guard with owner review.
10. **Transitions** draw two endpoints; any overlay doubles in transition frames (45–57 ms software today).
11. **Pipeline determinism:** the only external algorithm read (painterlybrush) is non-deterministic and has the normalisation bug; do not reuse its code.

---

## 10. Ranked recommendations

1. **Build the consistency metric first** (`check.py` signature per material), run it read-only on existing derived assets to quantify the real mismatch before any texture is made. Cost: low; reversible: trivially.
2. **Adopt hybrid D with baked-first A** for derived/new art; approved plates stay untouched.
3. **Bake grain into wear and sprite assets in sprite space** with seeded, deterministic scripts and premultiplied alpha.
4. **Evaluate relief lighting (C) only as a baked static shade, then optionally ≤3 variants** for snow/stone, behind a flag, after owner visual review.
5. **Learn-only** from Hertzmann, anisotropic Kuwahara and Material Maker vocabulary; own any code written.
6. **Do not** change the renderer, add Pixi, or add dependencies.

---

## 11. Proposed Codex proof-of-concept assignment (design only — not executed)

**Title:** 10G.1C — Forgotten Homestead acrylic material proof of concept. *Use copies only; original hashes must match before and after.*

**Inputs (copies):** the four Homestead plates (`art/homestead/{homestead,coast,tapestry,panorama}.webp`) with wear atlases, and the Homestead region of the panorama (cottage anchor ≈700,497) and the 1684×934 `Restored Cottage by the Sea-1.png` source for registered reference. Include **stone, timber, roof, grass, trees, sky** crops at 1× and 2× scale, plus one sprite atlas cell and one wear layer for edge/alpha tests.

**Variants (all rendered side by side from the same crop):** (0) control, untouched; (1) subtle acrylic grain; (2) moderate layered acrylic; (3) pronounced impasto; (4) material-specific grain + subtle baked surface lighting, *only if* the §6 evaluation justifies it.

**Tools:** Python 3, NumPy, Pillow (already present, no install); structure tensor, directional smoothing, seeded procedural stroke grain, texture-statistics matching. No external code imported.

**Material masks:** stone, timber, roof, grass, tree canopy, sky, plus sprite-alpha interiors; derived from existing 9F masks, `plates.json` registration and manual polygons. Record mask provenance.

**Controls:** per-material `scale` (artifact px), `intensity` (0–1), `directionJitter`, `reliefAmplitude`, seed. Three global presets map to variants 1–3.

**Visual acceptance (owner review, not metrics alone):** still reads as the approved painting; no embossed/filter/pixel look; sky stays calm; stone/timber/roof distinguishable; sprites keep clean edges and anatomy; no visible tile repetition; relief never contradicts painted light.

**Measured acceptance:** signature (gradient RMS, coherence, HF σ) within bands set from the control plate per material; zero change inside control files (hash); alpha-edge halo ≤ threshold at q77; autocorrelation shows no periodic peaks; frame differencing of an animated sprite shows no grain flicker; pan/zoom sequence shows no swim.

**Performance and size:** encoded size per variant (WebP q77/q95/lossless), decoded memory per added map, and, if any runtime composite is tested, frame time with the existing `perf_probe.py` under identical conditions (and on the owner's TV if available).

**Comparison method:** fixed crops, identical viewport and light, A/B and four-up sheets at 1× and 2×, randomised order, owner picks per material.

**Reversibility:** all outputs in a new directory with a manifest; nothing referenced by `artwork.mjs`; deleting the directory restores the baseline; run `git diff --stat` to show no tracked-file change.

**Stop conditions:** if variants 1–3 are indistinguishable from control at normal viewing distance, report that texture adds nothing and stop.

---

## 12. Explicitly rejected approaches

- Hertzmann-style repainting of approved plates (including importing painterlybrush) — destroys preserved artwork, non-deterministic, filled-circle strokes.
- Global canvas/paper filter or screen-space grain overlay — violates artifact-coordinate rule and the "no generic painting filter" constraint.
- Pixi/WebGL renderer replacement, `@pixi/lights`, `pixi-filters`.
- GPU block-compressed textures (Basis/KTX2) on Canvas 2D.
- Photographic PBR scans (ambientCG) as texture sources.
- Uniform emboss/sharpen/bevel on any asset.
- Per-frame procedural noise on sprites.

---

## 13. Uncertainties and unresolved questions

1. No visual validation was done; every artistic outcome above is anticipated. I viewed only the panorama plate; the Homestead plates/sprites were not opened.
2. §2.2 regions were chosen by eye and are indicative; no per-material masks exist to compute rigorous statistics.
3. Hertzmann (1998), Kuwahara and "Fast Paint Texture" are cited from memory; the NYU page redirects to an unapproved host. The Hertzmann-derived claims are limited to the painterlybrush README and source.
4. GitHub API was denied for external repos: commit dates, stars, issues unknown. Material Maker's release cadence is not verified; the tool's own docs site was not read.
5. Material Maker per-file licence exceptions and bundled assets unaudited; `pixi-filters` shader source and KTX-Software licence terms not read.
6. GPU/TV performance is unmeasured; software numbers only. Download-size impact of baked grain is unmeasured.
7. **Owner decisions needed:** (a) provenance/licence of the approved paintings and sprite sheets; (b) whether any runtime relief layer is acceptable at all; (c) whether the target TV/GPU can be measured; (d) go/no-go for the §11 proof of concept.
8. Atlas gutter presence and the `ARCHITECTURE.md` PixiJS "candidate" versus the shipped Canvas 2D renderer should be reconciled in `DECISIONS.md`; no decision was made here.

---

## Verification and scope record

- Files changed: this document only. No production code, assets, dependencies or configuration touched; no tests run (documentation-only).
- Commands run: git status/log, file reads, read-only NumPy/Pillow analysis of the approved panorama (hash recorded above), `raw.githubusercontent.com` fetches of README/LICENSE/source for candidates, npm registry metadata, ambientCG licence page. Network allowlist extended for ambientcg.com, docs.ambientcg.com and www.mrl.nyu.edu at the owner's request (environment setting, not a repository change).
- Acceptance status: audit delivered; **no gate marked complete**; implementation awaits owner approval.
