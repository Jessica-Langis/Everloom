"""Run python -X utf8 reference/refinement/extend.py from repository root.
Read-only inputs include the registered pre-stamp plates pinned by knife.py.
"""
from pathlib import Path
import numpy as np
from PIL import Image
import knife
import material

DEST = Path('art/acrylic/survey')
DEST.mkdir(exist_ok=True)
SHARP = Path('art/sharp')


def source(key):
    return knife.array(Image.open(SHARP / (key+'.webp')).convert('RGB'))


def save(key, plate):
    knife.image(plate).save(DEST / (key+'.webp'), quality=97, method=5)
    print(key, flush=True)


def blend(a, b, weight):
    return a + (b-a)*weight[..., None]


def wind(x, y, angle):
    return -32 + 14*np.sin(x/72+y/34) + 7*np.sin(y/12-x/32)


def plan(plate, config, coast=False):
    h, w = plate.shape[:2]
    def mask(name, feather=0):
        return knife.polygon((w, h), config.get(name, []), feather)

    r, g, b = plate.transpose(2, 0, 1)
    green = (g>b+13) & (g>48) & (r<g+68)
    safe = (1-mask('protect', 2))*(1-mask('fronds', 3))
    if not coast:
        safe[:, :1288] = 0
    crown = mask('crowns', 4)*green*safe
    wood = mask('bark', 2)*safe
    meadow = mask('meadow', 6)*(1-mask('crowns', 4))*green*safe
    water = mask('water')*(b>r+5)*safe
    layers = []
    def depth(y):
        return .52 + .00091*y
    for i, (field, style, gain) in enumerate([
            (meadow, 'grass', .87), (water, 'water', .43),
            (crown, 'canopy', .58 if coast else .46), (wood*(1-crown), 'bark', .36)]):
        strokes = knife.plan(field, style, depth, wind, 261+i)
        layers.append((field, style, strokes, gain, 0))
    land = np.maximum(mask('land', 5), crown)
    return layers, depth, crown*(g>93), wood*(g<125), land, safe


def paint(plate, under, recipe, winter=False):
    layers, depth, lit, bark, land, safe = recipe
    y, x = np.ogrid[:plate.shape[0], :plate.shape[1]]
    mix = (.20+.14*np.sin(x/39+y/22)**2)*(1-.8*bark)*safe
    out = blend(plate, under, mix)
    # The winter plate supplies the exposed twigs. No summer dabs on bare limbs.
    out = knife.paint(out, [s for s in layers if not winter or s[1]!='canopy'], seed=75)
    tone = knife.blur(plate, 1)
    for field, name, dims, spacing, strength, angle in [
            (lit, 'canopy', (32,23), 17, .66, (-38,38)),
            (bark, 'bark', (10,30), 8, .46, (-9,9))]:
        if winter and name=='canopy':
            continue
        material.lay(out, tone, material.reach(field, 0),
                     [material.load(n) for n in material.P[name]],
                     depth, dims, spacing, .76, strength, spacing, angle)
    return out


def masonry(out, groups):
    # Crop a single continuous piece per plane. Keep openings and deep shade.
    height, width = out.shape[:2]
    for name, polygons in groups.items():
        family = 'masonry' if name.startswith('field') else 'architecture'
        path = Path('reference/10G.4B/library') / family / f'acr.{family[:3]}.{name}.webp'
        im = Image.open(path).convert('L')
        sample = im.crop((im.width//4, im.height//4, 3*im.width//4, 3*im.height//4))
        for points in polygons:
            x, y = np.array(points).T
            box = np.s_[y.min():y.max()+1, x.min():x.max()+1]
            tile = out[box]
            field = knife.polygon((width,height), [points], .6)[box]
            relief = knife.array(sample.resize((tile.shape[1],tile.shape[0])))
            gate = field*(tile[:,:,1]>60)*(tile[:,:,1]<216)
            tile += (.24*gate*(relief-relief.mean()))[...,None]


def coast():
    config = knife.coast_config()
    summer = knife.healed('gallery/fold.png')
    recipe = plan(summer, config, True)
    # Preserve bird, reflection, deer, their repair donors, and wheel cutouts.
    keep = knife.polygon((1672,941), [(99,732,87,94),(1299,304,69,26),
                         (460,435,24,35),(53,281,30,39)], 3)
    for key in ['fold','spring','autumn','winter']:
        raw = summer if key=='fold' else knife.healed('engine/'+key+'.webp')
        if raw.shape != summer.shape:
            raw = knife.array(knife.image(raw).resize((1672,941), Image.LANCZOS))
        under = knife.array(Image.open('gallery/fold.png' if key=='fold' else
                                       'engine/'+key+'.webp').convert('RGB'))
        out = paint(raw, under, recipe, key=='winter')
        masonry(out, {
            'roof-tile-terracotta': [[(870,619),(992,538),(1180,491),(1097,609)]],
            'fieldstone-wall-sandstone': [[(1199,505),(1291,618),(1145,639)],
                                          [(899,645),(966,642),(963,671),(899,675)]],
            'timber-dark-knot': [[(1199,486),(1206,482),(1316,622),(1306,621)]]})
        save(key, blend(source(key), out, recipe[4]*(1-keep)))


def survey():
    config = knife.panorama_config()
    plate = knife.healed('art/acrylic/panorama.webp')
    recipe = plan(plate, config)
    east = paint(plate, knife.array(Image.open('art/acrylic/panorama.webp')), recipe)
    masonry(east, {
        'fieldstone-wall-sandstone': [[(1590,203),(1680,166),(1680,209),(1590,224)],
            [(1686,143),(1700,143),(1700,211),(1686,206)],
            [(1580,406),(1652,388),(1735,402),(1735,412),(1652,398),(1580,416)]],
        'roof-tile-terracotta': [[(1318,302),(1350,302),(1362,318),(1332,318)],
                                 [(1404,378),(1436,378),(1453,392),(1418,392)]],
        'timber-dark-knot': [[(2104,204),(2111,204),(2111,231),(2104,231)]]})
    keep = knife.polygon((2172,724), [(2109,201,43,40)], 2)
    top = knife.image(blend(source('panorama'), east, recipe[4]*(1-keep)))
    west = Image.open('art/acrylic/western.webp').convert('RGBA')
    top.paste(Image.open(SHARP/'panorama.webp').crop((0,0,1288,724)))
    top.paste(west, (0,0), west)

    # The half view keeps its own lower foreground below the overlap.
    save('easternPaint', knife.array(top.crop((west.width,0,top.width,top.height))))

    # Recover the pre-tuft foreground, leaving flower and rock silhouettes.
    whole = source('whole')
    base = knife.array(knife.original('art/acrylic/whole.webp'))[624:]
    y, x = np.ogrid[:base.shape[0], :base.shape[1]]
    r, g, b = base.transpose(2, 0, 1)
    field = ((g>b+15) & (g>70) & (r<g+60)).astype(np.float32)
    depth = lambda y: 1.12 + y*.0014
    strokes = knife.plan(field, 'grass', depth, wind, 516)
    ground = knife.paint(base, [(field,'grass',strokes,.91,0)], seed=75)
    whole[624:] = blend(whole[624:], ground, .82-.10*np.cos(x/83+y/29))
    # The original extension overlaps the panorama by 100 rows.
    feather = np.clip((np.arange(724)[:,None]-640+9*np.sin(x/54)+6*np.sin(x/17))/68, 0, 1)
    whole[:724] = blend(knife.array(top), whole[:724], feather)
    save('whole', whole)


if __name__ == '__main__':
    survey()
    coast()
