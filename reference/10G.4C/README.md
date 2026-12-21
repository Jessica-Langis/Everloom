# 10G.4C Ancient Grove acrylic refinement

Status: **pilot evaluated and rejected; Grove plate unchanged (preserved as shipped).**

Pilot: composite library material onto the roots-and-moss region of `art/acrylic/hollow.webp` (the strongest correspondence in `reference/10G.4B/grove/correspondence.json`), with the library's feathered blend alpha. Evidence: `pilot_trial.jpg` (top left: shipped; top right: `tre.moss-on-bark-patch` unshaded; bottom left: same, multiplied to 0.55; bottom right: `veg.fern-green-small` at 0.9, multiplied to 0.5).

| Criterion | Result |
|---|---|
| Material scale | workable (measured stroke scale matches at about 1.0, `reference/10G.4B.1/stroke_scale.json`) |
| Brush direction and edge blending | fail: the patch reads as a pasted slab with a pale feathered ring (the quilted outline) |
| Lighting | fail: the sprites carry no dappled light; the plate's light shafts run straight across the region |
| Geometry and occlusion | fail: the bark slab hides the arch root and the root flare that the plate defines |
| Visual consistency | fail: the existing roots, moss and ferns are denser and finer than the library items. The fern is the closest, but it only sits on top of existing ferns |

Conclusion: the shipped Grove already meets the palette-knife standard in the places the library could address. Material patches would lower it. Per the instruction not to repeat a failed technique, no expansion across the Grove was attempted, and no Grove file changed. No Ancient Spring, geometry, wildlife or inhabitant change was made either.

What would change this: oak canopy/leaf-litter material, dark green forest reflections, dappled light and curved bark (10G.4B.2). Those are what the Grove lacks, and the library has none of them. The pilot's pale-ring defect is a library-tool issue: the `.blend` alphas should be re-feathered with an inner colour fill before any patch is used on a dark plate.
