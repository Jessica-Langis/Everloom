"""10G.4A data tables and writers (imported by build.py). Classifications are preliminary
engineering recommendations, not owner approvals."""
import csv, json, re
from pathlib import Path

CLS = ['Approved - preserve', 'Repaint required', 'Minor artistic refinement', 'Reusable without modification',
       'Requires owner review', 'Requires additional technical investigation']
AP, RP, MN, RU, OR, TI = CLS

# id, asset, registry keys (or explicit paths), destinations, ownership, existing style, status, class, scope,
# animation deps, seasonal deps, civilization deps, landmark correspondence, integration complexity, order, note
M = [
 ('P-HOLLOW', 'Ancient Grove plate', ['hollow'], ['grove'], 'perspective-specific', 'Acrylic composite (10G.3E): original hollow.png + masked acrylic paint', 'Owner-flagged: needs stronger visible acrylic', RP,
  'Full-plate repaint at 1671x941; keep the masked regions that bind to the original only if the new paint matches', 'woodwater, understory, 21 canopy crowns, 7 actor slots, 4 rotating specimens, stream/pool paths', 'procedural only (crown atlas bare/bud/gold)', 'none (no humans)', 'Grove ridge in tapestry/overview/coast; dive entry to Ancient Spring (pool)', 'Medium', 1,
  'Original art/grove/hollow.png is hash-locked and stays the rollback. register.sh is the intended composite step but does not reproduce the committed plate (see register_repro.json).'),
 ('A-GROVE-FLORA', 'Grove botany atlas and ground specimens', ['botany', 'acorn'], ['grove', 'homestead'], 'shared (Grove, Homestead ground)', 'Oil-era atlas 1254x1254, 4 cells used by Grove; ground.mjs also cuts from it', 'In use under both plates', OR,
  'Restyle only the four Grove cells (fern, twig, seedling, brackets) if they read flat on the new plate; Homestead use is a separate decision', 'rotating specimens (limit radians in layers.mjs)', 'none', 'none', 'attachment points fixed in layers.mjs', 'Low', 2,
  '10G.3E notes foreground fungi already read stronger than the older botanical layers.'),
 ('A-GROVE-WILD', 'Grove wildlife poses and strips', ['visitors', 'turn', 'pool', 'frog', 'dragonfly', 'owl', 'chickadee'], ['grove', 'ancientSpring', 'homestead', 'kingdom'], 'shared', 'Poses generated against the ORIGINAL hollow.png pigment', 'Approved for first wildlife study (12/2026)', MN,
  'Restyle to the new Grove plate while keeping poses, frame counts, pivots and contact points; 10G.3C round 3 and 2 cover these', 'frame strips in pool.mjs, frog.mjs, dragonfly.mjs, owl.mjs; slots and contact shadows', 'none', 'none', 'ancientSpring shore windows reuse pool.png', 'Medium', 3,
  'pool.png serves Grove and the Spring shore windows (deer, frog, dragonfly, butterfly). One sheet, two destinations.'),
 ('P-SPRING', 'Ancient Spring plate', ['ancientSpring'], ['ancientSpring'], 'perspective-specific', 'Acrylic composite (10G.3E) over art/depths/ancientSpring.webp', 'Updated with the Grove; verdict open', OR,
  'Repaint only after the Grove master is approved, in one session so pigment and brushwork match across the dive', 'dace lanes, trout lane, 4 small-visitor lanes, pads, reeds, rushes, 3 glint zones, 4 shore windows, surface split y=197', 'none', 'none (no humans)', 'dive entry [580,306] in Grove view; surface split', 'High', 4,
  '10G.3E: review underwater stroke scale against moving fish.'),
 ('X-SPRING-FLORA', 'Spring plants, lilies, fish', ['springLilies', 'springLily', 'springPads', 'springReeds', 'springRushes', 'dace', 'caustic'], ['ancientSpring', 'sunkenSanctuary'], 'shared (caustic) / perspective-specific', 'Prepared WebP strips and cut-outs', 'In use', MN,
  'Restyle after P-SPRING approval; keep cell counts and registration (art/depths/prepare.py)', 'strips animated by underwater.mjs', 'none', 'none', 'placed by spring-survey coordinates', 'Low', 5, 'caustic.webp is shared with the Sanctuary.'),
 ('T-POND', 'Pond approach plate', ['pondApproach'], ['ancientSpring', 'grove'], 'perspective-specific', 'Painted pond plate 1672x941', 'Transition-specific', OR,
  'Must be re-derived from the approved Grove and Spring so the dive reads continuous', 'water cells over plate, caustics', 'none', 'none', 'Grove pool geometry', 'Medium', 4, 'Coordinated with P-SPRING.'),
 ('P-FOLD', 'Coast base plate (Fold)', ['fold'], ['coast'], 'perspective-specific', 'Original oil-era plate gallery/fold.png, unchanged', 'Layer 2 cottage is benchmark; plate itself not updated', OR,
  'Owner decides whether the plate must be brought to the Layer 2 cottage standard or retained', 'coastMotion water/mill/birds/boats, canopy crowns (19 sites), grass, history', 'spring/autumn/winter plates blended in 4 woodland masks', 'shore unit; mill; cottage via hsCoast', 'Fold anchor chain; Grove ridge [551,98]; Sanctuary dive [167,246]', 'High', 6,
  'Any repaint must keep the three season plates, canopy sites and cut-out registration.'),
 ('P-SEASONS', 'Coast seasonal plates', ['spring', 'autumn', 'winter'], ['coast'], 'perspective-specific', 'Full 1672x941 plates, unchanged', 'In use', OR,
  'Derive from the approved base plate by masked repaint (mask regions exist); do not regenerate unmasked areas', 'cross-faded by season phase', 'this is the seasonal system for the Coast', 'none', 'same registration as fold', 'High', 7,
  'Only four masked woodland regions are ever shown from these plates.'),
 ('P-YARD', 'Homestead yard plate', ['yard'], ['homestead'], 'perspective-specific', 'Acrylic yard (10G.3B) over study/art/yard.png', 'Layer 3: owner says NOT a benchmark', OR,
  'Repaint toward Layer 2 quality while keeping the cottage footprint, gate, lane and verge', 'ground cuts, 20 canopy crowns, grass, field animals, household sprites', 'procedural', 'fold unit: cottage wear, restoration, occupancy', 'Fold chain chimney [570,45]; gate/lane per GEOGRAPHY.md', 'High', 8,
  'Coordinated with C-HOMESTEAD and R-VERGE.'),
 ('C-HOMESTEAD', 'Layer 3 cottage cut-out and wear', ['hsHomestead', 'hsWearHomestead'], ['homestead'], 'perspective-specific', 'Acrylic cottage 994x576 + wear atlas 2048x1541 (30 cells)', 'Layer 3: not a benchmark', OR,
  'Reconcile architecture with the Layer 2 cottage first (see continuity C1); wear cells follow the cottage', 'wear alpha by component condition', 'none', 'fold.cottage components (roof, chimney, masonry, windows, door, gate)', 'Cottage identity across 4 perspectives', 'High', 8, ''),
 ('C-LAYER2', 'Layer 2 cottage family', ['hsCoast', 'hsWearCoast', 'hsTapestry', 'hsWearTapestry', 'hsPanorama', 'hsWearPanorama'], ['coast', 'tapestry', 'east', 'overview'], 'shared cottage identity, four registrations', 'Layer 2 Homestead is the owner benchmark', 'Protected benchmark', AP,
  'None. Do not regenerate; later passes must conform to it', 'wear alpha by condition', 'none', 'fold.cottage', 'Fold chain', 'High if touched', 0, 'hsTapestry registers to study/art/coast.png (woven cloth plate), not the panorama.'),
 ('R-VERGE', 'Homestead verge occluder', ['verge'], ['homestead'], 'perspective-specific', 'RGBA 1672x941 derived from the original yard', 'Plate-coupled occluder', TI,
  'Re-derive from the new yard plate; check animals still pass behind it', 'foreground occlusion for sprites', 'none', 'none', 'gate and verge', 'Medium', 8, ''),
 ('P-KING', 'Kingdom plate', ['kingdom'], ['kingdom'], 'perspective-specific', 'Acrylic composite (10G.3E)', 'Named benchmark candidate', AP,
  'None', 'river mask, ripples, falls, mill wheel, flags, 17 lit windows, hearths', 'procedural', 'village unit (realm authority)', 'Keep chain', 'High if touched', 0, 'Confirm Q1 (which plate is the "updated kingdom panorama").'),
 ('P-PAN', 'Panorama plate', ['panorama'], ['tapestry', 'east', 'overview'], 'shared by 3 perspectives', 'Acrylic composite (10G.3E)', 'Named benchmark candidate', AP,
  'None', 'panorama water, ships, 3 cloud banks, leaves, mill wheels, hearths, wildlife, people', 'procedural', 'village unit; fold cottage via hsPanorama', 'Fold, mill, Grove ridge, Keep, village', 'High if touched', 0, 'Confirm Q1.'),
 ('P-TOUR', 'Tournament plate', ['tournament'], ['tournament'], 'perspective-specific', 'Acrylic composite (10G.3E)', 'Updated; verdict open', OR,
  'Decide after Grove sets the bar; excluded raw regions (tent visitors, smoke) stay excluded', 'cloth tiles (8), lit windows (17), hearths, banners, riders, spectators', 'procedural', 'keep unit; gate opening in history', 'Keep chain', 'Medium', 9, 'VIS-001 (scale) is independent of artwork.'),
 ('R-KING', 'Kingdom plate repairs', ['meadowRepair', 'villageAir', 'waderBank'], ['kingdom'], 'perspective-specific', 'Registered patches over the kingdom plate', 'Registered in 10G.3E', RU,
  'Reusable only while P-KING stays', 'static patches', 'none', 'none', 'village, wader bank', 'Low', 0, ''),
 ('P-SANCT', 'Sunken Sanctuary plate and approaches', ['sunkenSanctuary', 'shorelineApproach', 'surfApproach'], ['sunkenSanctuary', 'coast'], 'perspective-specific', 'Original-style plates (6C prepared)', 'Never acrylic-updated', TI,
  'Scope unknown: no owner statement on the ocean. Investigate whether it is in the acrylic programme before preparing', 'channel, ruins, reef, 11 schools, 6 plants, 4 glint zones, surface y=28', 'none', 'none (no humans)', 'dive entry [167,246] in Coast view', 'High', 10, 'Three plates must be consistent with each other.'),
 ('X-SANCT-LIFE', 'Sanctuary plants and animals', ['kelpTip', 'kelpLeaf', 'reefGrass', 'reefFan', 'anemone', 'archAlgae', 'shoal', 'reefFish', 'speckle', 'octopus', 'shoreCrab', 'turtle', 'ray', 'jelly', 'seahorse', 'dolphin'], ['sunkenSanctuary'], 'perspective-specific', 'Prepared WebP strips', 'In use', OR,
  'After P-SANCT scope is decided', 'strips by underwater.mjs', 'none', 'none', 'placed by sanctuary coordinates', 'Medium', 10, ''),
 ('B-FRAMES', 'Borders and cloth master', ['royalFrame', 'garland', 'groveFrame', 'springTrim', 'reefTrim', 'coast'], ['all'], 'shared', 'Embroidered frames', 'Borders default off (owner, 10G audit U1); assets kept', RU,
  'None', 'none', 'none', 'none', 'none', 'Low', 0, 'Omitted from every clean export.'),
 ('A-WATER', 'Water atlas', ['water'], ['coast', 'tapestry', 'east', 'overview', 'kingdom', 'tournament', 'ancientSpring', 'sunkenSanctuary', 'homestead', 'grove'], 'shared', 'Atlas 1536x448 of water patches', 'In use', OR,
  'Restyle once, after plates; patches are keyed by waterPatches centres', 'water marks, glints', 'none', 'none', 'none', 'Medium', 11, '10G.3C round 11 (14 retained, 0 new outputs).'),
 ('A-SKY', 'Western sky plate', ['westernSky'], ['coast', 'tapestry', 'east', 'overview', 'kingdom', 'homestead'], 'shared', 'Painted 2171x482 sky/cloud plate', 'In use', OR,
  'Pair with the panorama benchmark sky; one plate serves six views', 'driftingClouds', 'none', 'none', 'none', 'Low', 11, ''),
 ('A-MEADOW', 'Meadow and flowers', ['buttercup', 'pink', 'flowers', 'forage'], ['tapestry', 'east', 'overview', 'kingdom', 'tournament', 'coast'], 'shared', 'Animated sprite sheets', 'In use', MN,
  'Restyle once for all views', 'flower sway', 'bloom by season (procedural)', 'none', 'none', 'Low', 11, ''),
 ('A-WEAR', 'Structural wear and era overlays', ['historyArt', 'aged', 'atlas'], ['coast', 'homestead', 'tapestry', 'east', 'overview', 'kingdom', 'tournament'], 'shared', 'history.webp 768x1016 cells + legacy aged/atlas study plates', 'In use', TI,
  'Registered to the old plates; check every cell against any repainted plate', 'era and condition alpha', 'none', 'all four settlement units', 'per-site registration', 'High', 12, '10G.3C round 12: 304 cells, 87 proposed outputs.'),
 ('A-HEARTH', 'Smoke and window glow', ['plume', 'lights'], ['coast', 'homestead', 'tapestry', 'east', 'overview', 'kingdom', 'tournament'], 'shared', 'Small sprites', 'In use', RU, 'None', 'hearth gating', 'none', 'occupancy', 'chimney anchors', 'Low', 0, ''),
 ('A-PEOPLE', 'Population atlases', ['people', 'guards', 'migrants', 'civic', 'works', 'household'], ['coast', 'homestead', 'tapestry', 'east', 'overview', 'kingdom', 'tournament'], 'shared', 'Oil-era sprite atlases', '10G.3C rounds 1, 4, 5, 7, 8, 10, 12 prepared', OR,
  'Follow the 10G.3C queue; do not restyle before landscapes are approved', 'walk/work cycles, pivots and foot contacts', 'none', 'all', 'none', 'High', 13, 'No humans in Grove, Ancient Spring or ocean: verified from humanDistrict().'),
 ('A-FIELD', 'Field and park wildlife', ['fieldAnimals', 'fox', 'doe', 'buck', 'flight', 'details', 'visiting', 'wader', 'sheet'], ['homestead', 'tapestry', 'east', 'overview', 'kingdom'], 'shared', 'Sprite sheets', '10G.3C rounds 2 and 3', OR,
  'Follow the 10G.3C queue', 'excursion plans', 'none', 'none', 'none', 'Medium', 13, ''),
 ('A-HORSES', 'Horses and standards', ['bay', 'chestnut', 'palomino', 'standards', 'drapes'], ['tournament', 'kingdom', 'tapestry', 'east', 'overview'], 'shared', 'Sprite sheets', '10G.3C rounds 6 and 8', OR,
  'Follow the 10G.3C queue', 'walk cycles; flagStrip', 'none', 'keep', 'none', 'Medium', 14, ''),
]

def mat_rows(art_paths, F, reg):
    rows = []
    for (id_, asset, keys, dests, own, style, status, cls, scope, anim, season, civ, lm, cx, order, note) in M:
        files = []
        for k in keys:
            p = art_paths.get(k)
            if p:
                f = F(p)
                files.append({'key': k, 'path': p, 'size': f['size'], 'mode': f['mode']})
        rows.append(dict(id=id_, asset=asset, files=files, destinations=dests, ownership=own, existing_style=style,
                         status=status, classification=cls, replacement_scope=scope, animation_dependencies=anim,
                         seasonal_dependencies=season, civilization_dependencies=civ, landmark_correspondence=lm,
                         integration_complexity=cx, generation_order=order, note=note))
    return rows

def sprite_queue():
    m = json.loads(Path('reference/10G.3C/manifest.json').read_text())
    names = {1: 'Household and domestic animals', 2: 'Land wildlife', 3: 'Birds and aquatic life', 4: 'Village, farm and children',
             5: 'Crafts, merchants, court and mill', 6: 'Horses and livestock', 7: 'Guards and attendants', 8: 'Tournament and flags',
             9: 'Transport and vessels', 10: 'Migration parties', 11: 'Plants, light and water', 12: 'Works, damage, repair and remnants'}
    def dests(sys_text):
        s = sys_text.lower(); out = set()
        for key, vs in [('homestead', ['homestead']), ('grove', ['grove']), ('spring', ['ancientSpring']), ('sanctuary', ['sunkenSanctuary']),
                        ('panorama', ['tapestry', 'east', 'overview']), ('tapestry', ['tapestry']), ('kingdom', ['kingdom']),
                        ('tournament', ['tournament']), ('coast', ['coast']), ('household', ['homestead'])]:
            if key in s: out.update(vs)
        if 'water.mjs' in s: out.add('all water views')
        return sorted(out)
    rounds = {}
    for b in m:
        r = rounds.setdefault(b['round'], dict(round=b['round'], theme=names[b['round']], batches=0, outputs=0, frames=0, status={}, destinations={}, unresolved_systems=0))
        r['batches'] += 1; r['outputs'] += b['outputs']; r['frames'] += b['frames']
        r['status'][b['status']] = r['status'].get(b['status'], 0) + 1
        d = set()
        for s in b['systems']: d.update(dests(s))
        if not d: r['unresolved_systems'] += 1
        for x in d:
            r['destinations'][x] = r['destinations'].get(x, 0) + b['outputs']
    return [rounds[k] for k in sorted(rounds)]

# ------------------------------------------------------------------ per-destination text
REC = {
 'grove': ['First candidate for refinement. No dependency found that requires another order: it is a leaf plate with one child (Ancient Spring) and no human, civilization or seasonal-plate coupling.',
           'Produce one master painting at exactly 1671x941. Keep the existing composition: hollow oak, arch, stream, pool, fallen log and distant clearing.',
           'Derive the registered plate with the existing composite step (art/acrylic/register.sh hollow) only after reconciling it: the script does not reproduce the committed plate (inventory/register_repro.json). Its three mask polygons are meant to decide what stays bound to the original.',
           'Everything animated in the Grove is a code-defined slot, path or attachment in native pixels (see animation map). Those coordinates are the contract: stream and pool paths, 7 actor slots, 4 specimen attachments, 21 canopy crowns.',
           'Rollback: art/grove/hollow.png (hash in art/grove/approved.sha256) and the current art/acrylic/hollow.webp. Do not delete art/acrylic/hollow.png.',
           'Unchanged and reusable: groveFrame, botany atlas (until reviewed), all animation code, masks, owl, frog, dragonfly strips (restyle only if owner asks).'],
 'ancientSpring': ['Coordinate with the Grove. Produce after the Grove master is approved and in the same style session.',
                   'Plate 1674x939. Keep surface split y=197, central opening, roots, pool margins and the fish lanes; the lane polygons are the contract.',
                   'Shore wildlife is drawn from the Grove pool sheet (deer, frog, dragonfly, butterfly) inside four clipped windows, so Grove sprite restyling and the Spring plate must agree.',
                   'Also re-derive pondApproach.webp so the descent reads as one continuous place.',
                   'Rollback: art/depths/ancientSpring.webp and art/acrylic/ancientSpring.webp.'],
 'sunkenSanctuary': ['Do not start until the owner decides whether the ocean is in the acrylic programme. No statement exists.',
                     'If it is, three plates must be made together at their native sizes: sunkenSanctuary 1674x939, surfApproach 1675x939, shorelineApproach 1672x941 (the last also shown from the Coast).',
                     'Eleven fish schools and six plants depend on lane/opening polygons that are in code (annotation map).',
                     'No humans may appear. Rollback: art/depths/sunkenSanctuary.webp and art/depths/originals/sunkenSanctuary.pre-6c.webp.'],
 'coast': ['Layer 2 cottage (hsCoast, hsWearCoast) is the benchmark and must not change.',
           'The base plate and its three season plates are the open question. If repainted: base first, then derive spring/autumn/winter by repainting only the four woodland mask regions so the seasonal blend stays registered.',
           'Preserve the Fold anchor chain [450,283] -> [575,237] -> [570,54], the Grove ridge point [551,98] and the Sanctuary dive [167,246].',
           'Rollback: gallery/fold.png, engine/spring.webp, autumn.webp, winter.webp stay in place; stage new files beside them.'],
 'homestead': ['Layer 3 is not a benchmark. Plate, cottage cut-out and verge occluder should be redone together after the Layer 2 cottage is used as the architecture reference.',
               'Keep the registered cottage footprint (box 422,51 to 1416,627), gate, lane, chimney [570,45] and the wear cell placements; wear cells follow the cottage.',
               'Rollback: study/art/yard.png (original) and art/homestead/acrylic/paint.png (raw).'],
 'tapestry': ['Approved benchmark candidate. Preserve.', 'Shares plate and all derived layers with east and overview; change any of them once, for all three.'],
 'east': ['Approved benchmark candidate. Preserve.', 'Shares plate with tapestry and overview.'],
 'overview': ['Approved benchmark candidate. Preserve.', 'Shares plate with tapestry and east. Renders the full 1350 unit span at scale 0.5926.'],
 'kingdom': ['Approved benchmark candidate (confirm). Preserve plate, masks and the three registered patches.'],
 'tournament': ['Owner review. Updated in 10G.3E; contrast issues noted at that time. Do not repaint before the Grove verdict.',
                'If repainted: keep the gate opening, stands, lists rail and tent regions; the raw generation had moved masonry and added tent visitors and smoke.'],
}

CONTINUITY = [
 # id, severity, finding, evidence, owner decision needed
 ('C1', 'high', 'The Homestead cottage is four separate paintings that do not share one architecture. Chimney count, roof colour and pitch, window count and door placement differ between the Layer 3 yard cottage (acrylic) and the Layer 2 coast cottage; the tapestry and panorama cottages differ from both (second small chimney, different door).',
  'Visual comparison of art/homestead/acrylic/cottage.webp, coast.webp, tapestry.webp, panorama.webp (shared/cottages.jpg). Registration residuals are recorded in art/homestead/README.md (Homestead 5.1-21.0 px, Coast 3.5-11.4, Tapestry 2.3-6.6, Panorama 4.3-13.3).', 'Which cottage design is canonical; likely Layer 2.'),
 ('C2', 'high', 'Grove wildlife sheets (pool, visitors, turn) were generated against the original hollow.png pigment. After a Grove repaint they will mismatch the plate and the Spring shore windows that reuse pool.png.', 'art/grove/README.md; engine/spring-survey.mjs shore windows.', 'Accept restyle of those sheets in the same batch.'),
 ('C3', 'medium', 'Grove botany specimens (4 cells of botany.png) are older paint than the acrylic plate; 10G.3E already notes fungi read stronger than the older layers.', 'reference/10G.3E notes; art/grove/layers.mjs.', 'Include botany refinement in the Grove batch?'),
 ('C4', 'medium', 'Three styles coexist along the Grove-to-Spring and Coast-to-Sanctuary descents: Grove and Spring are acrylic; the Sanctuary and both Sanctuary approach plates are not. Moving down the Coast leaves acrylic style at the surface and original style below. The two approach plates (shorelineApproach, surfApproach) read photographic and cinematic beside every painted plate (shared/transitions/sanctuary-descent.jpg).', 'engine/artwork.mjs registry; reference/10G.3E; visual comparison.', 'Is the ocean in scope?'),
 ('C11', 'medium', 'Sunken Sanctuary landmark placement differs between surfApproach (ruined arches and steps left of centre) and the sunkenSanctuary plate (main arch on the right). The descent aims into an arch while dissolving between them, so the arch identity relies on the dissolve, not on registration.', 'shared/transitions/sanctuary-descent.jpg; engine/underwater.mjs surfacePassage translate -93*u.', 'Accept, or register the approach plate to the Sanctuary plate.'),
 ('C5', 'medium', 'Coast seasons are three full plates of the old Fold blended inside four woodland masks. A repainted base plate will not match the season plates unless they are re-derived.', 'engine/woodland.mjs.', 'Whether the base plate is repainted.'),
 ('C6', 'medium', 'Moving leaf crowns and the panorama canopy atlas sample the plate at fixed survey coordinates. Repainted foliage must stay under those sites (Grove 21, Homestead 20, Coast 19, panorama 11).', 'engine/canopy.mjs crownSites; engine/valley-motion.mjs.', 'None; a design constraint.'),
 ('C7', 'medium', 'The tapestry cottage cut-out is registered to study/art/coast.png (woven cloth plate), not to the panorama plate. The panorama uses a separate hsPanorama cut-out. Two cut-outs depict the same Fold cottage from the same camera family.', 'art/homestead/layers.mjs plate fields.', 'None unless C1 is resolved.'),
 ('C8', 'low', '10G.3E records open visual checks: brighter meadow against older distant roofs (panorama), broad willow marks meeting the old bridge (kingdom), underwater stroke scale against moving fish (spring).', '10G3E_WHOLE_TAPESTRY_ACRYLIC.md.', 'Owner visual review.'),
 ('C9', 'low', 'Standing stones are visible on the panorama ridge near the Grove survey point but are not registered in code and do not appear in the Grove plate. They are a panorama-only painted feature.', 'Visual, shared/panorama annotated landmarks.', 'None.'),
 ('C10', 'low', 'Pre-existing: BACKLOG VIS-001 (Tournament human-to-horse scale) and VIS-002 are listed as corrected pending owner acceptance; MISSING_ART.md still lists the Homestead base plate and maritime workers. Not artwork defects of this audit and not touched.', 'BACKLOG.md, MISSING_ART.md.', 'Owner acceptance.'),
]

OWNER_QUESTIONS = [
 ('Q1', 'Which plate is the "updated kingdom panorama" benchmark: art/acrylic/panorama.webp (Whole Tapestry family), art/acrylic/kingdom.webp, or both? This audit preserves both.'),
 ('Q2', 'Is "Layer 2 Homestead" the Coast view (level 2) cottage art (hsCoast)? Layer numbers are inferred from destinations.mjs level values 1, 2, 3.'),
 ('Q3', 'Is the Sunken Sanctuary and its approach plates in the acrylic programme?'),
 ('Q4', 'Should the Coast base plate and its three seasonal plates be repainted, or is the Layer 2 cottage the only Coast artwork to match?'),
 ('Q5', 'Which Homestead cottage design is canonical across the four perspectives (continuity C1)?'),
 ('Q6', 'May the Grove botany atlas and wildlife sheets be restyled in the same batch as the Grove plate?'),
 ('Q7', 'Tournament Grounds and Ancient Spring: preserve or repaint after the Grove verdict?'),
]

def write_all(OUT, ROOT, reg, art_paths, F, spec, ann, cam, trans, meta):
    inv = OUT / 'inventory'; inv.mkdir(exist_ok=True)
    rows = mat_rows(art_paths, F, reg)
    (inv / 'matrix.json').write_text(json.dumps(rows, indent=1) + '\n')
    cols = ['id', 'asset', 'files', 'destinations', 'ownership', 'existing_style', 'status', 'classification', 'replacement_scope',
            'animation_dependencies', 'seasonal_dependencies', 'civilization_dependencies', 'landmark_correspondence',
            'integration_complexity', 'generation_order', 'note']
    with open(inv / 'matrix.csv', 'w', newline='') as fh:
        w = csv.writer(fh); w.writerow(cols)
        for r in rows:
            w.writerow([r['id'], r['asset'], '; '.join(f['path'] for f in r['files']), ', '.join(r['destinations']), r['ownership'],
                        r['existing_style'], r['status'], r['classification'], r['replacement_scope'], r['animation_dependencies'],
                        r['seasonal_dependencies'], r['civilization_dependencies'], r['landmark_correspondence'],
                        r['integration_complexity'], r['generation_order'], r['note']])
    # --- master asset inventory: one record per image the application can load, plus masters/raws
    users = {}
    for did, d in spec.DEST.items():
        for L in d['layers']:
            if L.get('key'): users.setdefault(L['key'], {}).setdefault(did, L['role'])
    group = {}
    for r in rows:
        for f in r['files']: group.setdefault(f['key'], []).append(r['id'])
    assets = {}
    for k, p in sorted(art_paths.items()):
        if not p or not (ROOT / p).exists(): continue
        rec = F(p)
        rec.update(key=k, used_by=users.get(k, {}), matrix_groups=group.get(k, []))
        assets[k] = rec
    masters = {}
    for pk, P in spec.PLATES.items():
        m = {'plate': pk, 'views': P['views'], 'active': F(P['active']), 'original': F(P['original']), 'recipe': P['recipe']}
        if P.get('raw'): m['raw_generation'] = F(P['raw'])
        if P.get('seasons'): m['seasons'] = [F(x) for x in P['seasons']]
        if P.get('cottage'): m['cottage'] = F(P['cottage'])
        if P.get('protect'): m['protection'] = P['protect']
        masters[pk] = m
    (inv / 'assets.json').write_text(json.dumps({'registered_images': assets, 'plates': masters,
        'note': 'Every image the renderer loads (engine/artwork.mjs plus loadPaintings ladder) with size, mode, alpha coverage and SHA-256. Paths are canonical; nothing is duplicated here.'}, indent=1) + '\n')
    # --- shared dependencies, stated once
    shared = {'cottage_family': ['hsPanorama', 'hsTapestry', 'hsCoast', 'hsHomestead', 'hsWear*'],
              'panorama_family': {'plate': 'panorama', 'views': ['tapestry', 'east', 'overview'], 'camera_windows': spec.CAMERAS},
              'grove_spring_pair': {'shared_art': ['pool', 'visitors', 'turn', 'botany', 'caustic', 'water'], 'transition': ['pondApproach'], 'entry': [580, 306]},
              'coast_sanctuary_pair': {'transition': ['shorelineApproach', 'surfApproach'], 'entry': [167, 246]},
              'sprite_pipeline': 'reference/10G.3C/manifest.json (326 batches, 250 proposed outputs, 12 rounds)',
              'world_state': {'realm': 'western', 'authority': 'village', 'units_by_view': reg['settlementForView'],
                              'humans_by_view': {k: v.get('human') for k, v in reg['population']['humanByView'].items()}}}
    (inv / 'shared.json').write_text(json.dumps(shared, indent=1) + '\n')
    (inv / 'sprite_queue.json').write_text(json.dumps(sprite_queue(), indent=1) + '\n')
    # --- per destination
    for v in reg['views']:
        did = v['id']; D = spec.DEST[did]; P = spec.PLATES[D['plate']]
        d = OUT / 'destinations' / did
        layers = []
        for L in D['layers']:
            rec = dict(L)
            if L.get('key'):
                p = art_paths.get(L['key'])
                if p and (ROOT / p).exists():
                    f = F(p); rec.update(path=p, size=f['size'], mode=f['mode'], alpha=f['alpha'], sha256=f['sha256'])
            layers.append(rec)
        ak = spec.ANN_KEY[did]
        trips = [t for t in reg['trips'] if t['from'] == did and t['seconds'] != 3.6]
        links = {
            'clean_scene': 'destinations/%s/clean/scene_day.jpg' % did,
            'annotated_landmarks': ann[ak]['landmarks']['path'].replace(str(OUT.relative_to(ROOT)) + '/', ''),
            'annotated_animation': ann[ak]['animation']['path'].replace(str(OUT.relative_to(ROOT)) + '/', '')}
        manifest = dict(id=did, label=D['label'], registry=v, plate=dict(key=D['plate'], active=F(P['active']), original=F(P['original']),
                        raw_generation=F(P['raw']) if P.get('raw') else None, recipe=P['recipe'], protection=P.get('protect')),
                        camera=D['camera'], shares_plate_with=D.get('shared_plate_with', []), layers=layers,
                        render=dict(canvas=[1920, 1080], clean='scene_day.jpg', conditions=meta[did], note='Seed-0 world, world second 43200, borders off, unframed render path (renderer render(...,unframed=true)).'),
                        required_dimensions=dict(plate=F(P['active'])['size'], plate_mode=F(P['active'])['mode'], canvas=[1920, 1080],
                                                 note='All code coordinates are in native plate pixels, 800x450 scene units (x plate/800) or 450-high panorama units. Replacement art must match the native size exactly; do not resize or crop.'),
                        annotations=dict(landmarks=ann[ak]['landmarks'], animation=ann[ak]['animation']),
                        transitions=trips, humans_allowed=D['humans'], settlement_unit=D['settlement'],
                        classification=D['classification'], classification_note=D['cls_note'],
                        links=links)
        (d / 'manifest.json').write_text(json.dumps(manifest, indent=1) + '\n')
        lines = ['# %s' % D['label'], '', '**Registry id** `%s` · **Plate** `%s` %dx%d %s · **Preliminary classification:** %s' % (did, P['active'], *F(P['active'])['size'], F(P['active'])['mode'], D['classification']), '',
                 D['cls_note'], '',
                 '| | |', '|---|---|',
                 '| Clean render | [clean/scene_day.jpg](clean/scene_day.jpg) (1920x1080, unframed) |',
                 '| Annotated landmarks | [%s](../../%s) |' % (links['annotated_landmarks'], links['annotated_landmarks']),
                 '| Annotated animation and occlusion | [%s](../../%s) |' % (links['annotated_animation'], links['annotated_animation']),
                 '| Active plate | `%s` |' % P['active'], '| Original master | `%s` |' % P['original']]
        if P.get('raw'): lines.append('| Raw generation | `%s` |' % P['raw'])
        lines += ['| Recipe | `%s` |' % P['recipe'], '| Machine-readable | [manifest.json](manifest.json) |', '', '## Recommendations (preliminary, not owner approval)', '']
        lines += ['- ' + t for t in REC[did]]
        lines += ['', '## Layers, back to front', '', '| Role | Asset | Size | Note |', '|---|---|---|---|']
        for L in layers:
            lines.append('| %s | %s | %s | %s |' % (L['role'], L.get('path') or L.get('name', ''), 'x'.join(map(str, L['size'])) + ' ' + L['mode'] if L.get('size') else 'code', L['note']))
        (d / 'README.md').write_text('\n'.join(lines) + '\n')
    (OUT / 'ann_index.json').write_text(json.dumps({'annotated': ann, 'cameras': cam, 'transitions': trans}, indent=1) + '\n')
    write_index(OUT, reg, ann, cam, trans, spec)
    write_docs(OUT, rows, reg, F, spec)


def write_index(OUT, reg, ann, cam, trans, spec):
    rel = lambda p: p.replace(str(OUT) + '/', '') if p.startswith(str(OUT)) else p
    L = ['# Everloom artwork reference index (10G.4A)', '',
         'Preparation only. No artwork was generated, replaced or modified. Classifications are **preliminary engineering recommendations, not owner approvals**. '
         'Regenerate with `python3 reference/10G.4A/build.py`; verify with `python3 reference/10G.4A/check.py`.', '',
         '[Audit and continuity](AUDIT.md) · [Production plan and acceptance criteria](PRODUCTION_PLAN.md) · [Matrix](inventory/matrix.csv) · [Inventory](inventory/assets.json) · [Shared dependencies](inventory/shared.json) · [Sprite queue](inventory/sprite_queue.json) · [Registry](registry.json)', '',
         '## Destinations', '',
         'Clean = current rendered daytime scene, 1920x1080, borders and interface off. Annotated maps sit on the registered production plate at its native size and are kept apart from clean art. The original master, raw generation and registered plate are listed in each manifest by canonical path; nothing large is duplicated.', '',
         '| Registry id | Owner name | Preliminary class | Clean | Landmarks | Animation and occlusion | Package |', '|---|---|---|---|---|---|---|']
    owner = {'tapestry': 'Western Realm', 'east': 'Eastern Tapestry', 'overview': 'Whole Tapestry', 'coast': 'Coast', 'homestead': 'Forgotten Homestead',
             'grove': 'Ancient Grove', 'ancientSpring': 'Ancient Spring', 'sunkenSanctuary': 'Sunken Sanctuary', 'kingdom': 'Forgotten Kingdom', 'tournament': 'Tournament Grounds'}
    for v in reg['views']:
        i = v['id']; k = spec.ANN_KEY[i]
        L.append('| `%s` | %s | %s | [scene](destinations/%s/clean/scene_day.jpg) | [map](annotated/%s/landmarks.jpg) | [map](annotated/%s/animation.jpg) | [README](destinations/%s/README.md) · [manifest](destinations/%s/manifest.json) |' %
                 (i, owner[i], spec.DEST[i]['classification'], i, k, k, i, i))
    L += ['', 'Western Realm, Eastern Tapestry and Whole Tapestry share one plate and one set of annotated maps (`annotated/panorama`). Untamed Coast is a territory, not a view: it contains tapestry, coast, homestead, grove, ancientSpring and sunkenSanctuary.', '',
          '## Shared references', '',
          '- [Panorama camera windows](shared/panorama/cameras.jpg)',
          '- [Grove route: survey points in tapestry, overview and coast](shared/transitions/grove-route.jpg)',
          '- [Grove to Ancient Spring descent](shared/transitions/spring-descent.jpg)',
          '- [Coast to Sunken Sanctuary descent](shared/transitions/sanctuary-descent.jpg)',
          '- [Fold landmark chain](shared/transitions/fold-chain.jpg) · [Keep landmark chain](shared/transitions/keep-chain.jpg)',
          '- [Four cottage registrations side by side](shared/cottages.jpg)', '']
    (OUT / 'INDEX.md').write_text('\n'.join(L))


def write_docs(OUT, rows, reg, F, spec):
    q = sprite_queue()
    dims = []
    for pk, P in spec.PLATES.items():
        f = F(P['active'])
        dims.append('| %s | %s | %d x %d %s | %s |' % (', '.join(P['views']), '`%s`' % P['active'], f['size'][0], f['size'][1], f['mode'], '`' + P['original'] + '`'))
    cont = ['| ID | Severity | Finding | Evidence | Owner decision |', '|---|---|---|---|---|'] + ['| %s | %s | %s | %s | %s |' % c for c in CONTINUITY]
    quest = ['- **%s** %s' % x for x in OWNER_QUESTIONS]
    A = f'''# 10G.4A audit: how the artwork is built and what could break

Method: one coordinated pass. `discover.mjs` imports the application modules and records the registry. `render.mjs` renders every registered view from a fresh package build made in a temporary directory with `engine/build.py` (the committed `index.html` was built before the 10G.3E acrylic plates and is intentionally untouched). Existing tooling reused: `engine/build.py`, `art/acrylic/register.sh`, the 10G.3C inventory, manifest and `check.py` (still passes: 1,358 records, 326 batches). Nothing outside `reference/10G.4A` and the root summary was changed.

## 1 Registered destinations (discovered from `engine/destinations.mjs`)

Ten views: tapestry, coast, homestead, grove, east, kingdom, tournament, overview, ancientSpring, sunkenSanctuary. "Western Realm", "Eastern Tapestry" and "Whole Tapestry" are the three panorama windows (tapestry, east, overview). "Untamed Coast" is a territory, not a view (`engine/ENVIRONMENT.md`). Parents: coast under tapestry, homestead and grove under coast, ancientSpring under grove, sunkenSanctuary under coast, kingdom under east, tournament under kingdom. Camera data is in each manifest.

| Views | Active plate | Native size | Original master |
|---|---|---|---|
''' + '\n'.join(dims) + '''

Every plate is a single flat painting. There are no separately painted foreground, middle-ground and background layers for the landscapes. Depth comes from the painting itself plus code-defined masks and small cut-outs registered to it. The cut-outs and repair patches that are separate files are listed per destination ("static-repair" and "state-driven" layers).

## 2 What is static, animated or state-driven

- **Static painted:** the eight plates, three Coast season plates, four cottage cut-outs, three Kingdom repair patches, the Homestead verge occluder, three approach plates, the borders (omitted from clean renders).
- **Animated from the plate (no separate art):** panorama water, ships, cloud banks, leaf crowns, mill wheels and cloth are sampled from the plate pixels inside hand-traced masks. Grove stream runs, pool glints, leaf silhouettes and the four rotating specimens are painted over the plate. Replacing a plate therefore re-skins these automatically if the painted features stay under the masks. This is the largest saving in the plan.
- **Animated from sprite files:** wildlife, fish, flowers, flags, horses, plants (see `inventory/sprite_queue.json`).
- **State-driven:** cottage wear cells, history overlays, smoke, window glow, people, Coast seasons (plates blended in four woodland masks). Seasons for every other view are procedural (crown atlas tint), so they need no seasonal art.

## 3 Geometry that replacement art must respect

- All code coordinates are native plate pixels, 800x450 scene units (x plate/800) or 450-high panorama units (x 724/450). Plates are not all the same size: 1671x941 (Grove), 1672x941, 1674x939, 1675x939, 2172x724. Match them exactly; do not resize or crop.
- **Water views are cropped.** Ancient Spring and Sunken Sanctuary draw the plate scaled 1.16 about its centre, so the outer 7% on each side (the sewn rail band) is never visible; the trim is drawn separately (`engine/underwater.mjs`). The Kingdom is cropped to `[64,18,672]`. These windows are outlined on the landmark maps.
- Panorama windows: tapestry offset 0, east offset 550, overview full 1350 (`shared/panorama/cameras.jpg`).
- Grove is drawn contain-fit on the 1920x1080 canvas with no parallax.
- Aligned zooms pivot on anchors: Fold chain [450,283] to [575,237] to [570,54]; Keep chain [502,110] to [687,83] to [617,76]; Grove ridge points tapestry [584,104], overview [346,139], coast [551,98]; dive entries Grove [580,306] and Coast [167,246] (`shared/transitions`).

## 4 Shared world state and the no-humans rule

One civilization (`realm` western, authority unit `village`) drives every view; units are fold (homestead), shore (coast), village (panorama, kingdom) and keep (tournament). Discovery confirms `humanDistrict()` returns nothing for grove, ancientSpring and sunkenSanctuary, so no settlement unit and no people exist there (`inventory/shared.json`). Replacement artwork changes none of this and must not add figures, buildings or landmarks to those three.

## 5 Continuity: existing defects and risks (documented, not corrected)

''' + '\n'.join(cont) + '''

## 6 Reusable tooling: what was verified

- `reference/10G.3C/check.py` passes on main (1,358 records, 326 batches). The Style C sprite queue is reusable as is.
- **`art/acrylic/register.sh` does not reproduce the committed composites** under the ImageMagick available here (6.9.12). Re-running it in a scratch copy changes 4% (Grove) to 35% (Kingdom) of pixels by more than 60 levels. The committed WebP files sit within compression noise (3 to 5 levels) of the raw generations, including inside the polygons the script protects, so the original is not preserved there. Cause not determined: tool version, script revision or a manual step. Evidence: `inventory/register_repro.json`, `register_repro.py`. This must be reconciled before it is used as the integration recipe; until then treat the committed WebP files as the only authoritative registered plates and the originals as rollback.
- Not exercised (out of scope for a preparation audit): `art/homestead/*.py`, `art/depths/prepare.py`, `art/journeys/prepare.py`, `art/people/prepare.py`, `art/field/prepare.py`.

`art/acrylic/register.sh` is designed to composite a new painting over an original with a black-and-white mask, asserting identical dimensions. `art/homestead/acrylic/prepare.sh`, `art/depths/prepare.py`, `art/journeys/prepare.py`, `art/medieval/prepare.sh`, `art/people/prepare.py`, `art/field/prepare.py` and `reference/10G.3C` (manifest, `check.py`) cover the other families. The only extension in this assignment is `reference/10G.4A` (discovery, render, annotation and check). No new framework or dependency was added; Pillow, Node and Playwright were already used by 10G.3C and the review scripts.
'''
    (OUT / 'AUDIT.md').write_text(A)
    srows = ['| %d | %s | %d | %d | %d | %s |' % (r['round'], r['theme'], r['batches'], r['outputs'], r['frames'], ', '.join('%s %d' % kv for kv in sorted(r['destinations'].items(), key=lambda kv: -kv[1])) or '-') for r in q]
    order = sorted([r for r in rows if r['generation_order']], key=lambda r: (r['generation_order'], r['id']))
    seq = ['| %d | %s | %s | %s | %s |' % (r['generation_order'], r['id'], r['asset'], r['classification'], r['integration_complexity']) for r in order]
    P = f'''# 10G.4A production plan (proposal, awaiting owner approval)

Nothing here is approved. No replacement art may be generated or integrated until the owner approves this plan, the criteria below and the answers in section 7.

## 1 Artistic acceptance criteria

Benchmarks: updated panorama and Layer 2 Homestead (confirm identity, Q1 and Q2). Layer 3 Homestead is not a benchmark.

- Traditional, richly textured acrylic landscape painting with clearly visible directional brushstrokes that follow form: bark runs along the trunk and root, foliage in short overlapping dabs, water in horizontal sweeps, sky in curved cloud-edge strokes.
- Layered pigment and selective impasto: thick paint only on lit edges, bark ridges, stone tops, highlights and flower heads; thin glazes in shadow and distance.
- Organic colour variation: warm and cool shifts inside every mass; no flat digital gradients, no smooth fills.
- Surface-specific brushwork: bark, moss, foliage, weathered stone, water and sky each have their own stroke shape and scale. No universal texture overlay.
- Expressive dappled sunlight, rich warm highlights, cool woodland shadows; atmospheric depth by temperature and reduced detail, not blur.
- No digital smoothing, artificial sharpening or photorealism.
- Preserve geography, identity, perspective and the secluded woodland mood. No new buildings, landmarks, people or fantasy structures. No humans in the Grove, Ancient Spring or ocean.
- Measurable gates, checked by script where possible: exact native dimensions and mode; protected-region equality with the original (mask polygons); every annotated landmark, slot, path, anchor, crown site and cut-out box still on the same painted feature (overlay review on the annotated maps); alpha and size of every derived layer unchanged; original and prior active files retained with hashes.

## 2 Strategy

1. **One master per plate.** Generate against the clean scene, the guide map and the Layer 2 benchmark. Stage candidates outside production paths. One owner approval per master.
2. **Derive the registered plate with the existing recipe, after reconciling it.** `art/acrylic/register.sh` is meant to composite the new painting over the original through a mask and keep everything the mask protects. It does not reproduce the committed plates here (`inventory/register_repro.json`), so the first task of the Grove wave is to determine why and make the recipe deterministic. Then retune only the mask polygons the new master actually disturbs.
3. **Do not regenerate animated layers.** Water, canopy crowns, leaves, wheels, ships, clouds, cloth and Grove specimens attach to the plate through code masks. After approval, check the painted features still lie under them. The Grove, Spring and Sanctuary slot and lane polygons are the contract.
4. **Seasons.** Only the Coast has seasonal plates. Derive spring, autumn and winter from the approved base by repainting only the four woodland mask regions. Every other view is procedural and needs none.
5. **Continuity.** Lock anchors, dive entries, cut-out boxes and survey points from the manifests. Treat Grove with Spring (shared `pool.png`, `pondApproach`) and Coast with Sanctuary (two approach plates) as coordinated pairs.
6. **Rollback.** Never overwrite. Originals stay at their canonical paths (hash in `art/grove/approved.sha256` for the Grove). Each plate is one key in `engine/artwork.mjs`, so reverting is a one-line change plus a rebuild. Repackaging regenerates the service worker digest.

## 3 Recommended generation sequence

| Order | Group | Asset | Class | Integration complexity |
|---|---|---|---|---|
''' + '\n'.join(seq) + f'''

Order 0 items are preserved or reused and are not in the sequence.

**Why the Grove first.** It is the owner-named priority, a leaf plate with one child, no humans, no civilization or seasonal-plate coupling, and the only destination whose original is hash-locked with a ready composite recipe. No audited dependency requires another order. Its three side effects must ride with it: the wildlife sheets were generated against the old pigment (C2), the botany atlas is older paint (C3), and Ancient Spring shares its pool sheet.

**Independence.**
- Independent: Grove (wave 1), Tournament Grounds, Sunken Sanctuary (all three plates together), Coast with Homestead (one coordinated set, after Q5).
- Coordinated: Grove with Ancient Spring and `pondApproach`; Coast base plate with its season plates and the Layer 2 cottage; Homestead plate with cottage, wear atlas and verge; Coast with the Sanctuary approach plates only if the ocean is in scope.
- Preserved (no work): panorama family (shared by three views) and Kingdom. Touching either affects every view that shares it, so treat any change as a separate decision.

**Integration in controlled batches.** One destination per batch, each with its own build, hash check, focused tests and seeded visual comparison (day, plus sunset and rain once). Never mix a plate with its sprites in the same batch.

## 4 Shared sprite production queue

The sprite pipeline already exists: `reference/10G.3C/manifest.json` (326 batches, 250 proposed outputs, 12 rounds, Style C). This plan reuses it unchanged. Destination columns are derived from each batch's `systems` text and are heuristic; unresolved batches (mostly round 12 history overlays) are counted in the JSON.

| Round | Theme | Batches | Outputs | Frames | Outputs by destination |
|---|---|---:|---:|---:|---|
''' + '\n'.join(srows) + '''

Reordering for this plan (no change to batches): Grove and Spring subsets of rounds 2, 3 and 11 follow the Grove master. Rounds 4 to 10 serve the Kingdom, Tournament and panorama, whose plates are preserved, so they do not wait for any landscape wave and can proceed once Style C is approved. Rounds 1 and 12 (Homestead household and wear) wait for the Coast and Homestead set. One returned sheet can serve several destinations: `pool.png` (Grove and Spring shore), the panorama wildlife and people sheets (three views), `water.png` (every water view), `caustic.webp` (Spring and Sanctuary), the horse sheets (Tournament, Kingdom, panorama).

Existing conventions to keep (10G.3C): cell rectangles, pivots, foot contacts, `k` scales, frame counts and counts of empty cells, atlas packers per family, uniform scale per sequence.

## 5 Seasonal and environmental production queue

| Item | Source | Needed? | Notes |
|---|---|---|---|
| Coast spring, autumn, winter plates (3 x 1672x941) | derive from approved base | Only if the base plate is repainted (Q4) | Four mask regions only |
| Other seasons | procedural crown atlas | No art | Canopy sites in the manifests must stay on foliage |
| Wear atlases (4) and `history.webp` | registered to old plates | After plates, if the cottage or sites change | Check all 30 cells per view |
| `water.png` atlas | restyle once | After plates | 14 retained cells, no new outputs in 10G.3C |
| `westernSky.webp`, meadow sheets, plume, lights | shared | Optional restyle | Six views share the sky |
| Weather, hydrology, night | procedural | No art | |

## 6 What stays and what is replaced

- **Unchanged:** all code and masks, the panorama and Kingdom plates and their repairs, Layer 2 cottage family, borders, smoke and glow sprites, hash-locked originals, every approach and trim plate unless its pair changes.
- **Genuinely replaced (proposal):** the Grove plate. Conditional on owner answers: Ancient Spring (with `pondApproach`), Coast base and seasons, Homestead plate with cottage, wear and verge, Tournament plate, the three Sanctuary plates.
- **Restyled to match, poses frozen:** Grove wildlife, botany, Spring plants and fish.

## 7 Risks, blockers and owner decisions

Blockers: no approvals exist for any master. Q1 to Q3 gate the sequence; the recipe discrepancy gates integration. Risks: the registration recipe does not reproduce current plates (section 2 step 2); registration drift under moving masks (mitigated by the contract above); plates have different native sizes, so a generator that returns a standard size needs exact resizing and verification; ancillary generated sheets need Style C approval first (10G.3C); the committed `index.html` is older than main's art, so a repackage is a separate release step; style discontinuity along the Coast to Sanctuary descent until the ocean is decided.

''' + '\n'.join(quest) + '\n'
    (OUT / 'PRODUCTION_PLAN.md').write_text(P)
