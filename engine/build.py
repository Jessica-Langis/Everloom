"""Build a self-contained HTML file and optional hosted service worker."""
from pathlib import Path
import base64
from io import BytesIO
from PIL import Image
import hashlib
import json
import subprocess
import tempfile
import sys

root = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
study = root.parent/'study'
grove = root.parent/'art/grove'
artwork = json.loads((root/'artwork.mjs').read_text().split('=',1)[1])
sources = {root/path:key for key,path in artwork.items()}
grove_files = []
for line in (grove/'approved.sha256').read_text().splitlines():
    digest, name = line.split()
    asset = grove/name if name == "hollow.png" or Path(name).stem not in artwork else root/artwork[Path(name).stem]
    if hashlib.sha256(asset.read_bytes()).hexdigest() != digest:
        raise ValueError('Approved Grove image changed: '+name)
    if Path(name).stem not in artwork: grove_files.append(asset)
# Use the renderer's own registrations. Ship clear skies even when a
# secondary layer is sampled independently of the running sky compositor.
sky = json.loads(subprocess.check_output([
    'node','--input-type=module','-e',
    "import {washes, washOffsets} from './sky.mjs'; console.log(JSON.stringify({washes,washOffsets}))"
], cwd=root))
# Only the public entry retires borders. Source previews keep the entire registry.
release = not {'--field','--almanac'}.intersection(sys.argv[2:])
excluded = set('skyEastern hsCoast hsTapestry hsPanorama archAlgae anemone kelpLeaf kelpTip reefFan reefGrass groveFrame garland royalFrame springTrim reefTrim'.split()) if release else set()
images = {}
for path in [root.parent/'art/water/water.png',root.parent/'art/doe/doe.png',root.parent/'art/doe/buck.png',root.parent/'art/fox/fox.png',root.parent/'art/bird/chickadee.png',*sources,*grove_files,*sorted((study/'art').glob('*.png')), root.parent/'gallery/fold.png', root/'meadow.png',root/'forage.png', *sorted(root.glob('*.webp'))]:
    if path.stem in artwork and path not in sources:
        continue  # A registered painting replaces the original found by name (kept for rollback).
    key = sources.get(path,path.stem)
    if key in excluded:
        continue
    if key in sky['washes']:
        wash = root/artwork[sky['washes'][key]]
        x,y = sky['washOffsets'].get(key,(0,0))
        overlay = f'overlay=x={-x}:y={-y}:format=rgb'
        if key in ('westernPaint','hsLeft'):
            # Restore the original cutout alpha, including the feathered rim.
            graph = f'[0]format=rgba,split[base][a];[a]alphaextract[mask];[base][1]{overlay}[rgb];[rgb][mask]alphamerge'
        else:
            graph = f'[0][1]{overlay}'
        with tempfile.TemporaryDirectory() as scratch:
            encoded = Path(scratch)/'clear.webp'
            subprocess.check_call(['ffmpeg','-v','error','-i',str(path),'-i',str(wash),
                '-filter_complex',graph,'-frames:v','1','-c:v','libwebp','-quality','97',str(encoded)])
            data = encoded.read_bytes()
    elif path.suffix == '.webp':
        data = path.read_bytes()
    else:
        # Encode to a seekable file. FFmpeg's WebP muxer back-patches the RIFF
        # size by seeking, which fails on a pipe once the output outgrows its
        # buffer and leaves a zero RIFF size in every larger image.
        with tempfile.TemporaryDirectory() as scratch:
            encoded = Path(scratch)/'image.webp'
            subprocess.check_call(['ffmpeg','-v','error','-i',str(path),
                '-c:v','libwebp','-quality','95' if path in sources else '90' if path.parent==grove else '77','-f','webp',str(encoded)])
            data = encoded.read_bytes()
    if data[:4] != b'RIFF' or int.from_bytes(data[4:8],'little') != len(data)-8 or data[8:12] != b'WEBP':
        raise ValueError('Invalid WebP container: '+str(path))
    with Image.open(BytesIO(data)) as check:
        if check.format!='WEBP' or min(check.size)<1 or (key=='listsArt' and check.size!=(1024,768)):
            raise ValueError(f'Invalid painting {key}: {check.size}')
        check.load()
    images[key] = 'data:image/webp;base64,'+base64.b64encode(data).decode()

# Local modules use named exports and single-line imports only.
required = set(artwork) | {p.stem for p in grove_files} | set(
    'fox chickadee water doe buck forage spring autumn winter meadow coast fold yard hare atlas aged verge'.split())
if missing := required - excluded - images.keys():
    raise ValueError(f'Missing painting keys: {sorted(missing)}')
parts = ['const embedded = '+json.dumps(images)]
almanac = '--almanac' in sys.argv[2:]
field = '--field' in sys.argv[2:]
entry = 'field' if field else 'almanac' if almanac else 'main'
for module in ['../study/layers.js','../study/hare.js','../study/weather.js','../study/paint.js',
               'meadow.mjs','weather.mjs','flowers.mjs','rainfall.mjs','showers.mjs','behavior.mjs','resident.mjs','../art/bird/nest.mjs','../art/bird/visit.mjs','../art/bird/paint.mjs','wildlife-clip.mjs','../art/doe/cells.mjs','../art/doe/visit.mjs','../art/doe/legs.mjs','../art/doe/paint.mjs','../art/doe/herd.mjs','habitat.mjs','../art/fox/visit.mjs','../art/fox/paint.mjs','hare-life.mjs','hare-painter.mjs','ecology.mjs','leaf.mjs','sound.mjs','environment.mjs','timeline.mjs','night.mjs','phenomena.mjs','memory.mjs','world.mjs','history.mjs','heron.mjs','artwork.mjs','horses.mjs','field-animals.mjs','panorama-life.mjs','panorama-wildlife.mjs','small-visits.mjs','kingdom-life.mjs','reef.mjs','marine-age.mjs','underwater.mjs','spring-survey.mjs','sanctuary.mjs','shoreline.mjs','destinations.mjs','navigation.mjs','encounters.mjs','framing.mjs','events.mjs','director.mjs','woodland.mjs','sea-motion.mjs','coast-motion.mjs','planting.mjs','breeze.mjs','shelter.mjs','tapestry.mjs','water.mjs','grass.mjs','atmosphere.mjs','succession.mjs','continuity.mjs','ground.mjs','canopy.mjs','../art/atmosphere/clouds.mjs','sky.mjs','moonlight.mjs','valley-motion.mjs','panorama-water.mjs','traces.mjs','structure-cells.mjs','landmarks.mjs','placement.mjs','repair-progress.mjs','condition.mjs','structure-art.mjs','banners.mjs','people-cells.mjs','../art/people/guard-cells.mjs','../art/people/migrant-cells.mjs','../art/people/civic-cells.mjs','../art/people/works-cells.mjs','../art/homestead/household-cells.mjs','animation.mjs','scale.mjs','guards.mjs','migration.mjs','routines.mjs','household.mjs','works.mjs','village.mjs','grandstand.mjs','population.mjs','worksites.mjs','structures.mjs','settlements.mjs','../art/history/cells.mjs','../art/homestead/layers.mjs','homestead-art.mjs','historical-art.mjs','hearth.mjs','lighting.mjs','kingdom.mjs','renderer.mjs','diagnostics.mjs',entry+'.mjs']:
    if module == 'small-visits.mjs':
        # Isolate local helper names from the legacy single-file bundle.
        for unit, exports in [('woodwater','woodlandWater,shedding'),('understory','understory'),
                              ('layers','grovePainter'),('motion','groveMotion'),
                              ('visitors','tit,red,groveActors,rootEdge'),('frog','frogPose,paintFrog,frogLaunch'),
                              ('dragonfly','dragonflyPose,paintDragonfly'),('pool','poolLife,pondActors,butterfly'),
                              ('owl','duskOwl,owlActor,owlFlightTime')]:
            parts.append('const {'+exports+'}=(()=>{')
            parts.extend(line.removeprefix('export ') for line in
                         ((grove if unit not in ('visitors','frog','dragonfly') else grove.parent/'animals')/(unit+'.mjs')).read_text().splitlines() if not line.startswith('import '))
            parts.append('return {'+exports+'}})()')
    # Keep private route names (habitats, clock, etc.) local to 7A.
    exports = {
        'grandstand.mjs':'paintBanksAt,usableGallery,attendance',
        'landmarks.mjs':'plates,landmarks,bannerOwners,wallBanners,bounds',
        'placement.mjs':'occluders,inWater,reserve,occlude',
        'condition.mjs':'structureCondition,bannerState,gardenState,turnOf',
        'structure-art.mjs':'paintStructures,covered,structureArt',
        'banners.mjs':'bannerArt',
        'structures.mjs':'adoptStructures,restoreBuildings,structuralHistory,validStructures,structuresFor,intervene,interveneAll,stage,registry,provenance,visualState,visualStates',
        'historical-art.mjs':'paintHistory,rimWear',
        'settlements.mjs':'adoptHistory,restoreSettlements,ownerOf,catchUp,settlements,createSettlements,stepSettlements,validSettlements,reconcile,completeHistory,settlementEras,settlementFor,previewHistory,previewSession,chronicle,headline,recordLosses,lifecycle,lifeOf,settlementLife',
        'population.mjs':'paintPeople,populationContext,inhabitants,civilization,eras,policies,humanDistrict,calendar',
        'sea-motion.mjs':'seaEnergy,shipMotion,shipPainter',
        'field-animals.mjs':'yardRabbits,gateStamp,foxStamp,hareStamp',
        'panorama-life.mjs':'panoramaLife,panoramaActivity,panoramaInterest,viewRange,maxAnimals,wary,watchfulPose',
        'panorama-wildlife.mjs':'panoramaWildlife',
    }.get(module)
    if exports:
        parts.append('const {'+exports+'}=(()=>{')
    lines = (root/module).read_text().splitlines()
    parts.extend(line.removeprefix('export ') for line in lines if not line.startswith('import '))
    if exports:
        parts.append('return {'+exports+'}})()')
html = (root/('index.html' if entry=='main' else entry+'.html')).read_text().replace(f'src="{entry}.mjs">','>\n'+'\n'.join(parts))
data = html.encode()
digest = hashlib.sha256(data).hexdigest()
if almanac or field:
    (out/(entry+'.html')).write_bytes(data)
    sys.exit(0)
(out/'index.html').write_bytes(data)
(out/'sw.js').write_text((root/'sw.js').read_text().replace('BUILD_SHA256',digest))
print(digest, len(data))
