"""Region definitions per production plate (plate pixels; polygons drawn by eye on the grid view). Materials are library ids (reference/10G.4B/registry.json)."""
STONE = ['acr.mas.rock-face-moss', 'acr.mas.boulder-lichen-orange', 'acr.mas.rock-slate-violet-a', 'acr.mas.rock-strata-violet-b', 'acr.mas.boulder-moss']
SAND = ['acr.ter.sand-smooth', 'acr.ter.dirt-plain-a', 'acr.ter.gravel-tan']
WATER = ['acr.wat.water-calm-bands-a', 'acr.wat.water-calm-bands-b', 'acr.wat.swell-long-a', 'acr.wat.swell-long-b']
SHORELINE = [
  dict(name='cliff and rocks left', box=(0, 0, 520, 941), kind='stone', mids=STONE, gain=.55, scale=.5, ramp=(0, 941), ramp_gain=(.6, 1.0), detail_keep=.35, calm_floor=1.0),
  dict(name='wet sand', box=(150, 380, 760, 900), kind='warm', mids=SAND, gain=.40, scale=.6, ramp=(380, 900), ramp_gain=(.6, 1), detail_keep=.45, calm_floor=1.0),
]
PLATES = {'shorelineApproach': ('art/journeys/shorelineApproach.webp', SHORELINE)}
CLOUDS_ALL = ['cloud:%d' % i for i in range(7)]
FOLD = [
  dict(name='sky clouds', box=(0, 0, 900, 190), kind='cloud', mids=CLOUDS_ALL, gain=.16, scale=.9, hp=6.0, detail_keep=.7, calm_floor=1.0, feather=4, chroma=0, sigma_color=18, sigma_space=3, smooth_passes=1),
]
PLATES['fold'] = ('gallery/fold.png', FOLD)
GRASS = ['acr.ter.dirt-grass-edge-tufts', 'acr.veg.moss-carpet', 'acr.ter.dirt-grass-edge-sparse', 'acr.veg.groundcover-leaf-green']
FOLD.append(dict(name='hillside grass', poly=[(0, 330), (800, 250), (1672, 300), (1672, 941), (0, 941)], holes=[[(620, 330), (1000, 330), (1000, 560), (620, 560)]], kind='green', mids=GRASS, gain=.28, scale=.7, detail_keep=.55, calm_floor=.6, feather=14, chroma=.2, ramp=(300, 941), ramp_gain=(.3, 1.0)))
YARD = [dict(name='sky clouds', poly=[(234, 154), (679, 150), (679, 301), (234, 301)], kind='cloud', mids=CLOUDS_ALL, gain=.22, scale=.8, hp=6.0, detail_keep=.5, calm_floor=1.0, feather=5, chroma=0, sigma_color=14, sigma_space=3, smooth_passes=1)]
PLATES['yard'] = ('art/homestead/acrylic/yard.webp', YARD)
