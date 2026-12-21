"""Scene definitions for reference/10G.7/package.py (data only; every coordinate is read from an existing registry or engine source named in the note)."""
U = lambda W, H: (W / 800, H / 450)
def sc(W, H, pts): return [(x * W / 800, y * H / 450) for x, y in pts]
def rect(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
GLOBAL = ("Traditional palette-knife acrylic painting in the owner's Style C: thick directional knife strokes, pronounced impasto ridges on lit edges, layered natural colour with warm and cool shifts, "
          "match the approved Homestead (stone cottage, mature oaks, heavy bark) and Kingdom panorama in brush scale and light. ")
NEG = ("Do not move, add, remove or resize any landmark, building, tree, rock, path, shoreline or water edge. No text, border, frame, signature, people (unless the scene allows them), animals, boats or birds (the engine draws them), "
       "no baked ripples, foam trails, reflections of actors, smoke or snow. No photorealism, pixel art, cartoon outline, digital smoothing, sharpening halo or uniform texture overlay.")

# ---- Ancient Grove --------------------------------------------------------------------------------------------------
grove = ('grove', 'Ancient Grove', [('master_current_acrylic', 'art/acrylic/hollow.webp'), ('original_protected', 'art/grove/hollow.png')], 'hollow', dict(
    views=['grove'], annotated='hollow', humans=False,
    shared={'grove_route': 'reference/10G.4A/shared/transitions/grove-route.jpg', 'spring_descent': 'reference/10G.4A/shared/transitions/spring-descent.jpg'},
    transitions={'entry_from': 'coast (grove-route, 10 s) and tapestry/overview (10 s)', 'exit_to': 'ancientSpring (8 s) through the dive entry [580,306] u800 = [1211,640] native; coast (10 s); sunkenSanctuary (6.4 s)',
                 'dive_entry_u800': [580, 306], 'dive_entry_native': [1211, 640], 'ridge_correspondence': 'standing stones exist only on the panorama ridge (10G.4A C9): do not paint stones into the Grove'},
    seasons={'layers_required': 'none', 'how': 'day, dusk, night and seasons are applied in code (tone, leaf fall, snow traces); paint the plate as a calm summer day; no seasonal repaint is requested'},
    protected=['art/grove/approved.sha256 (engine/build.py refuses a changed original; the new plate registers as art/acrylic/hollow.webp via register_plate.py)', '21 moving canopy crowns sit on foliage clusters', '4 botany attachments need quiet soil/moss', '7 actor slots need unobstructed backdrops'],
    notes=['Existing full brief: reference/10G.4A/grove-package/BRIEF.md (kept; this package adds the correspondence masks).', 'Current plate was accepted as the woodland benchmark in 10G.5; the owner now wants it repainted to the Homestead standard, so the Homestead oak bark and leaf language is the reference.']),
    GLOBAL + "Repaint the Ancient Grove forest hollow: hollow oak with arch opening and nest knot (left), small cascade running from the distant clearing into a dark green pool (centre right), fallen log with bracket fungi, mossy roots, ferns, mushrooms. Warm light from the distant clearing and through the upper canopy, cool shade under the oak, as in the master plate. "
    "Oak leaves lobed and layered in thick knife strokes with separated sunlit clusters (21 clusters must stay readable with sky or dark gaps between them). Bark ridges heavy and curved. Quiet moss or soil at the four marked botany spots; calm water with no ripples; open backdrops at the seven actor slots. Output exactly 1671 x 941 px RGB. " + NEG)

# ---- Ancient Spring ----------------------------------------------------------------------------------------------------
spring = ('ancientSpring', 'Ancient Spring (with the pond approach plate)', [('master_current_acrylic', 'art/acrylic/ancientSpring.webp'), ('pond_approach_plate', 'art/journeys/pondApproach.webp'), ('pre_acrylic_original', 'art/depths/ancientSpring.webp')], 'ancientSpring', dict(
    views=['ancientSpring'], annotated='ancientSpring', humans=False,
    shared={'spring_descent': 'reference/10G.4A/shared/transitions/spring-descent.jpg'},
    transitions={'entry_from': 'grove (8 s) at dive entry [580,306] u800 of the Grove view; the descent crosses pondApproach (1672x941) before the underwater plate',
                 'exit_to': 'grove (6.4 s), coast, tapestry', 'approach_plate_use': 'engine/underwater.mjs surfacePassage: pondApproach drawn at 800x450, panned up (u*69 units), pond water marks [row,x,y,w,h] u800: [5,600,115,26,32] [5,652,109,45,49] [6,625,134,91,9] [4,374,174,192,12] [3,551,192,157,14] [4,401,246,218,10] [3,507,307,184,13]',
                 'underwater_framing': 'underwater.mjs:295 draws the plate at scale 1.16 - .022 x remaining about the centre; the outer ~7% is never visible: keep it painted but plain'},
    seasons={'layers_required': 'none (underwater); the pondApproach plate shows the Grove pool surface: summer foliage only, seasons in code'},
    protected=['pairs with the Grove: same pool, same palette of dark green water and umber', '18 animation regions (open-water lanes, shore windows) from engine/spring-survey.mjs', 'springReeds, springRushes, springLily sprites are drawn over the plate at fixed anchors'],
    notes=['Treat Grove, pondApproach and Spring as one coordinated set: same pigment and brush scale; generate in one session.']),
    GLOBAL + "Repaint the Ancient Spring underwater scene (clear green-gold water seen from below the surface, sunlight shafts from above, sandy and mossy bed, lily stems and pad undersides, reeds, stones) at exactly 1674 x 939 px, and the pond approach plate (the Grove pool seen at the waterline, surface above, plants below) at exactly 1672 x 941 px. "
    "Keep every stone, bed contour, lily root, shore line and open-water lane where the master puts it. Calm water: no caustic lines, fish, bubbles or ripples (the engine draws them). Both plates share one pigment family with the Ancient Grove. " + NEG)

# ---- Untamed Coast (fold plate + 3 seasons) -----------------------------------------------------------------------------
W, H = 1672, 941
woodland = [sc(W, H, [(390, 92), (450, 44), (516, 18), (583, -20), (820, -20), (820, 91), (604, 116), (489, 162), (415, 145)]),
            sc(W, H, [(247, 184), (332, 107), (410, 119), (522, 213), (516, 236), (446, 255), (369, 280), (254, 273)]),
            sc(W, H, [(557, 195), (611, 163), (702, 134), (821, 184), (821, 261), (641, 277), (602, 240), (601, 210), (554, 209)]),
            sc(W, H, [(-20, 411), (288, 349), (461, 334), (639, 313), (820, 271), (820, 470), (-20, 470)]),
            (rect(*[v * (W / 800 if i % 2 == 0 else H / 450) for i, v in enumerate((598, 135, 649, 156))]), 0)]
coast = ('coast', 'Untamed Coast (fold plate and seasonal plates)', [('master_summer_fold', 'gallery/fold.png'), ('season_spring', 'engine/spring.webp'), ('season_autumn', 'engine/autumn.webp'), ('season_winter', 'engine/winter.webp')], 'fold', dict(
    views=['coast', 'tapestry'], annotated='fold', humans=True,
    shared={'fold_chain': 'reference/10G.4A/shared/transitions/fold-chain.jpg', 'sanctuary_descent': 'reference/10G.4A/shared/transitions/sanctuary-descent.jpg', 'cottages': 'reference/10G.4A/shared/cottages.jpg'},
    seasonal_masks={'woodland': woodland},
    protect_polys=[rect(770, 444, 1452, 808), rect(398, 355, 470, 465), [(430, 390), (485, 390), (485, 460), (430, 450)]],
    transitions={'entry_from': 'tapestry (4.8 s) via the Fold chain anchors [450,283] -> [575,237]; homestead (4.8 s)', 'exit_to': 'homestead via the chain to [570,54]; grove (10 s) ridge [551,98]; sunkenSanctuary (7.4 s) dive entry [167,246] u800 = [350,514] native, crossing shorelineApproach then surfApproach',
                 'fold_chain_u800': [[450, 283], [575, 237], [570, 54]], 'grove_ridge_native_u800': [551, 98], 'sanctuary_dive_u800': [167, 246]},
    seasons={'layers_required': 'spring, autumn, winter plates (same size, same composition as the summer master)', 'how': 'woodland.mjs blends season plates ONLY inside mask_season_woodland (4 polygons, 10 px feather, minus the 51x21 clear rect at [598,135] u800); everything else is the summer master. Generate each season as a full plate for fidelity; only the woodland mask region is used. Winter = bare dormant branches, NO snow (snow is a code overlay)',
             'memory': 'each season plate is a full 1672x941 image resident in memory today; see 10G7 memory note: deliver seasonal repaints so they can be cropped to the mask bounding box'},
    protected=['Layer 2 Homestead cottage cut-out box [770,444,1452,808] (hsCoast) and wear cells', 'mill with wheel (clip M430 390 H485 V460 L430 450Z) and bridge, roofCuts (engine/homestead-art.mjs)', 'river runs and estuary water marks (engine/coast-motion.mjs, water.mjs)', 'canopy crown sites (19) on foliage', 'standing-stone ridge anchor [551,98]'],
    notes=['The cottage in this plate is the Layer 2 benchmark: keep it pixel-exact (composite the original back inside the cottage box after generation).', 'autumn.webp is 1671x941 today (one pixel narrow); the replacement must be 1672x941.']),
    GLOBAL + "Repaint the Untamed Coast valley (fold plate): sea and cliffs on the left, estuary and river with mill and stone bridge, the Fold cottage on the hillside, woodland, meadow and roads. Keep the composition, coastline, river course, mill, bridge and cottage exactly; repaint only surface paint to the Homestead standard (heavy knife foliage, textured meadow, ridged cliff faces). Warm low sun from the upper left. "
    "Deliver four 1672 x 941 px images in one session with identical composition: summer, spring (fresh pale green, blossom), autumn (rust, ochre, thinning), winter (bare branches visible, dormant grass, NO snow). Only the woodland areas differ between seasons. Leave the cottage area unpainted-identical to the master. " + NEG.replace('people (unless the scene allows them), ', 'new people, '))

# ---- Sunken Sanctuary and its three plates ---------------------------------------------------------------------------------------
sanct = ('sunkenSanctuary', 'Sunken Sanctuary (three plates)', [('master_underwater', 'art/depths/sunkenSanctuary.webp'), ('shoreline_approach', 'art/journeys/shorelineApproach.webp'), ('surf_approach', 'art/journeys/surfApproach.webp'), ('pre_6c_original', 'art/depths/originals/sunkenSanctuary.pre-6c.webp')], 'sunkenSanctuary', dict(
    views=['sunkenSanctuary'], annotated='sunkenSanctuary', humans=False,
    shared={'sanctuary_descent': 'reference/10G.4A/shared/transitions/sanctuary-descent.jpg'},
    transitions={'entry_from': 'coast dive entry [167,246] u800 (7.4 s): shorelineApproach (1672x941) zooms 1 -> 1.91 with pan (-38,-56)*push, then surfApproach (1675x939) crosses the surface, then the underwater plate',
                 'exit_to': 'coast (7.4 s), tapestry/homestead/grove/east/kingdom/tournament/overview/ancientSpring (6.4 s)',
                 'shoreline_water_marks_u800': '[0,522,157,160,12] [0,679,170,160,13] [1,509,207,138,21] [1,631,214,145,18] [2,255,263,125,13] [2,298,324,124,18] [3,493,279,182,12]',
                 'surf_water_marks_u800': '[0,210,69,138,26] [0,407,55,214,33] [1,623,68,139,17] [3,344,104,245,12] [4,458,138,163,15]',
                 'underwater_framing': 'plate drawn at scale 1.16 - .022 x remaining about the centre; outer ~7% hidden'},
    seasons={'layers_required': 'none (ocean, no seasons)'},
    protected=['channel, ruins, reef, distant water, octopus den, crab flat and seahorse bed slots (17 regions)', 'kelp, reef grass, fan, anemone and arch algae sprites at fixed anchors', 'open channel leading toward the arches', 'no people, boats or divers'],
    notes=['Never acrylic: the three plates read photographic beside every other plate and are the largest style gap.', 'These three plates are the "three associated plates": underwater (1674x939), shoreline (1672x941), surf (1675x939). The pre-6C original is a rollback only.']),
    GLOBAL + "Repaint three coordinated plates of one place in the same pigment and brush scale, one session: (1) the Sunken Sanctuary underwater plate with sunken arches, open channel, reef and ruins, exactly 1674 x 939 px; (2) the shoreline approach above water at the coast, exactly 1672 x 941 px; (3) the surf approach just under the surface, exactly 1675 x 939 px. "
    "Keep each plate's composition: arches, channel, reef, ruins, shoreline, rocks and horizon where the masters put them. Underwater: teal and blue-green glazes, filtered sunlight from above, warm sand highlights, horizontal knife sweeps in water, crisp ridges on stone. Keep the outer 7% of the underwater plate painted but plain. No fish, kelp sprites, divers, foam trails, bubbles or caustic lines (drawn by the engine). " + NEG.replace('people (unless the scene allows them), ', 'people, '))

# ---- Tournament Grounds ------------------------------------------------------------------------------------------------------------
tour = ('tournament', 'Tournament Grounds', [('master_current_acrylic', 'art/acrylic/tournament.webp'), ('original_protected', 'art/medieval/Sunlit Medieval Tournament Valley.png')], 'tournament', dict(
    views=['tournament'], annotated='tournament', humans=True,
    shared={'keep_chain': 'reference/10G.4A/shared/transitions/keep-chain.jpg'},
    transitions={'entry_from': 'kingdom (keep chain) anchors [502,110] -> [687,83] -> [617,76]; tapestry (3.6 s)', 'exit_to': 'kingdom, east, overview, tapestry', 'keep_chain_u800': [[502, 110], [687, 83], [617, 76]]},
    seasons={'layers_required': 'none requested', 'how': 'seasons, weather and time of day are code overlays on the Kingdom family of plates; paint a sunlit late-spring/summer day'},
    protected=['castle roofs and keep anchor [617,76] (u800)', 'lit windows (valley-motion.mjs)', 'grandstand, lists and flag anchors drawn by engine/grandstand.mjs', 'heron bank / stream water marks (water.mjs tournament set)', '10G.3E: unresolved contrast concerns near the old bridge in the Kingdom plate; keep the bridge identical to the Kingdom plate'],
    notes=['Refinement, not a reimagining: the Kingdom panorama is a benchmark and the Tournament plate must read as the same valley and the same castle.', 'Open owner verdict from 10G.3E; the repaint is the proposed answer.']),
    GLOBAL + "Refine the Tournament Grounds valley painting to match the Kingdom benchmark: same castle on its hill, same village and stream, tournament field with lists and pavilions in the foreground, flowering verge at left, oak and pasture. Keep every building, tent footprint, fence, path and tree position; raise the paint surface to the Kingdom's loaded knife texture and warm golden light. Match the castle and bridge pixel-for-pixel in design with the Kingdom plate (same towers, same roofs). Output exactly 1672 x 941 px RGB. Leave flags, riders, horses and smoke out (drawn by the engine). " + NEG.replace('people (unless the scene allows them), ', 'people, '))

# ---- Homestead seasons (spring, autumn, winter repaints inside masks) -----------------------------------------------------------
W2, H2 = 1672, 941
seasons_masks = {
 'canopy_left_oak': [[(0, 0), (840, 0), (850, 70), (790, 170), (690, 235), (560, 255), (470, 240), (380, 215), (300, 185), (190, 160), (110, 175), (60, 230), (0, 300)]],
 'canopy_right_oak': [[(1050, 0), (1672, 0), (1672, 330), (1590, 300), (1500, 280), (1380, 260), (1250, 200), (1150, 150), (1060, 100)]],
 'background_tree_and_hill': [[(690, 90), (830, 85), (950, 120), (940, 200), (780, 210), (700, 170)], [(165, 290), (330, 260), (500, 330), (540, 420), (400, 430), (250, 440)]],
 'lawn': [[(0, 640), (300, 600), (700, 590), (1100, 590), (1672, 610), (1672, 941), (0, 941)], ((639 * 2.09, 413 * 2.09), (738 * 2.09, 395 * 2.09), (800 * 2.09, 388 * 2.09), (800 * 2.09, 440 * 2.09), (737 * 2.09, 443 * 2.09)) and ([(1335, 863), (1542, 825), (1672, 811), (1672, 920), (1540, 926)], 0)],
 'garden_beds_and_ivy': [rect(170, 505, 440, 550), rect(590, 545, 1672, 615), [(780, 300), (990, 300), (1000, 420), (900, 540), (780, 540)]],
}
home = ('homestead_seasons', 'Forgotten Homestead: spring, autumn and winter', [('master_summer_yard', 'art/homestead/acrylic/yard.webp'), ('cottage_cutout_protected', 'art/homestead/acrylic/cottage.webp')], 'yard', dict(
    views=['homestead'], annotated='yard', humans=True,
    seasonal_masks=seasons_masks,
    protect_polys=[rect(422 * 1672 / 1672, 51, 1416, 627), [(1335, 863), (1542, 825), (1672, 811), (1672, 920), (1540, 926)]],
    shared={'cottages': 'reference/10G.4A/shared/cottages.jpg'},
    transitions={'entry_from': 'coast via the Fold chain to [570,54] u800 (4.8 s)', 'exit_to': 'coast (4.8 s), tapestry (6.2 s)'},
    seasons={'layers_required': 'three repaints (spring, autumn, winter) of the SEASONAL SURFACES ONLY: canopy_left_oak, canopy_right_oak, background_tree_and_hill, lawn, garden_beds_and_ivy (masks included, plate px, indicative polygons drawn on the master; adjust before compositing)',
             'unchanged_in_every_season': 'cottage stonework, roof tiles, chimney, door, windows, gate, stone wall, trunk bases, path, sea and sky, pond outline (M639 413 Q685 406 738 395 L800 388 V440 L737 443Z u800), the foreground verge (separate seasonal overlays exist: verge-spring/autumn/winter.webp)',
             'weather_compat': 'snow, frost, wetness and puddles are code overlays (engine/traces.mjs reads the plate luminance and the verge alpha): the winter plate must contain NO snow, frost or ice and no wet sheen; autumn and spring must contain no rain. Time-of-day tone, dusk, night and wind sway are code (crown sampling sites listed in geometry.json).',
             'foliage_rule': 'tree identities and branch structure fixed: spring = bud-break leaves lighter and sparser; autumn = rust, ochre, gold with thinning; winter = leafless, the same limbs and fork positions visible against the sky (paint the branches hidden under summer leaves consistently), dormant straw lawn with moss left green',
             'delivery': 'return each season as a full 1672x941 image; the pipeline composites it through the masks and stores only the masked bounding rectangles (about 40% of the plate) to avoid another full-plate allocation',
             'tentative': 'the autumn and winter foreground verges already follow the same palette'},
    protected=['Layer 2 Homestead cottage and its wear cells', 'gate, wall, door, pond geometry (protected by 10G.4B.1 validation: 0 pixels outside the verge)', '19 moving crowns (sample sites in geometry.json) remain on foliage in spring, summer and autumn; in winter they sit on branch tips'],
    notes=['The summer master is the governing artistic benchmark and is not repainted.', 'Polygons are indicative: drawn by eye over the master (grid view); the generator output is cut with soft masks, so small errors do not show.']),
    GLOBAL + "Using the attached summer Homestead master as the exact reference, produce three seasonal versions of the same painting (spring, autumn, winter), each exactly 1672 x 941 px, same camera, same cottage, gate, wall, pond, path, sky and trunks, pixel-identical outside the foliage, lawn and garden. "
    "Spring: bud-break light green oak leaves, fresh meadow grass, early flowers. Autumn: rust, ochre and gold oak leaves, some bare gaps, straw-green lawn, late flowers. Winter: leafless oaks with the same limbs and forks visible, dormant straw lawn, bare garden beds, ivy thin but alive. Same warm midday light. "
    "Winter must NOT contain snow, frost, ice, wet ground or puddles (the engine adds these). Heavy palette-knife texture identical to the master. " + NEG)

SCENES = [grove, spring, coast, sanct, tour, home]
