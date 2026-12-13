# Painted water

The two original PNGs came from the owner's December 13 water ZIP. Keep these
opaque sheets separate from the protected Grove paintings. From the repository
root run `node art/water/pack.mjs` with FFmpeg on PATH to regenerate water.png.
Then run `python3 engine/build.py .` to embed the WebP and regenerate the worker.
Only the packed atlas ships in the offline application.

The packer samples seven rows of water, excluding labels, seams and banks.
The calm row has eleven painted panels despite its caption. Soft elliptical
alpha follows pigment contrast, retaining warm reflected light on the pond.
The source panels vary in composition. At close inspection adjacent strokes
can dissolve into each other. They aren't a physical fluid simulation.

engine/water.mjs places these strokes in each painting's native coordinates.
Independent rates and phases derive from world time. Breakers fade before
reset, two overlapping streams descend across each drop and the river follows
existing surveyed runs. The packaged Homestead uses the calm row in place of
sliding strips of the yard. The standalone study retains its original fallback.
Wildlife, rain contacts and the lifted leaf layers remain separate.

Run `node --test engine/water.test.mjs` for bounds, repeatability and wrap
checks. Review the packaged application at keys 1–4. Inspect the left ocean
and inland falls, the lower right puddle and the inlet and sun columns in the
Grove. Older standalone layer studies omit the shared atlas. Use
`python3 engine/pacing_test.py index.html` for short local timing samples.
Target hardware, long sessions and owner acceptance remain open.

The Homestead mixes the calm and sun rows with short paired strokes and
three staggered ripple sources. The Grove adds a continuous train of broken
wave fronts from the inlet. A shared travel time bounds the gap between
fronts while phase offsets vary their spacing. The ambient pond layer runs
independently of leaf contacts and rain.

The Coast uses the fifth value on each surveyed river segment to constrain
its width. Staggered calm and sun panels follow the bends with light and
shadow strokes. They reset at zero opacity. Recheck the narrow sandbars,
bridge opening and heron margins when adjusting the runs.

The Master Tapestry uses the same overlapping reflection panels as the
Coast along its surveyed tributary and estuary. The woven thread highlights
remain the fine detail. Ocean swell height increases by 8% at this scale
with unchanged timing. Check the tributary at the bridge and reed beds.

The Homestead horizon reuses the breaker row in the sea beyond the gate.
A fine broken foam line follows each crest. Sizes decrease from 15 to 6
yard units toward the horizon. Inspect the sea stacks and headlands at zoom.

On the master, foam now follows continuous routes through the bridge,
lake outlet and seaward bends. Faster reflection cycles and cascade timing
apply to those channels. The open sea keeps its previous swell timing.
