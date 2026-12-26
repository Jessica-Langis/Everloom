"""Remaining landscapes. Run python -X utf8 reference/refinement/finish.py from root.
Coordinates below are on a 530 x 300 tracing grid for each uncropped plate.
All masks and strokes are resolved at the source resolution, without moving pixels.
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
import knife
import material
from extend import masonry, wind

ROOT = Path('art/acrylic')
OUT = ROOT/'details'
OUT.mkdir(exist_ok=True)

# Polygons describe material interiors. Tuples specify elliptical clusters.
# Keep oak hollows, the falls and the moving waterline clear.
SCENES = {
    'hollow': dict(
        leaf=[(44,20,53,29),(181,24,49,23),(293,15,84,22),(396,44,56,29),
              (473,18,60,24),(175,85,26,21)],
        bark=['0 62 91 17 166 4 96 97 64 137 35 171 0 144',
              '119 95 148 66 160 153 194 199 134 177',
              '144 51 214 22 305 32 275 47 207 42 147 72',
              '420 139 528 102 529 127 457 147'],
        rock=['191 176 236 158 310 151 347 170 325 184 243 191',
              '445 156 517 141 514 194 460 191','385 285 434 258 507 278 524 299 383 299'],
        pool=['222 200 321 194 393 199 511 202 469 232 362 258 304 241']),
    'kingdom': dict(
        leaf=[(48,25,61,34),(158,15,59,22),(122,70,26,16),(207,111,39,16),
              (178,165,26,20),(245,173,21,24),(406,142,27,22),(518,92,17,29)],
        meadow=['55 160 93 163 106 175 141 192 115 193 58 177',
                '169 137 250 122 314 123 296 133 228 142',
                '114 254 166 235 210 279 202 289 142 272'],
        rock=['344 113 374 97 411 93 430 111 421 122 385 117',
              '20 268 83 239 137 254 119 279 44 293','457 219 504 204 524 229 510 240'],
        pool=['226 200 299 195 366 205 433 204 407 226 331 237 271 222',
              '339 243 440 253 509 265 512 284 403 272'],
        stone=['304 168 356 162 420 168 410 174 358 170 312 176',
               '343 174 358 175 359 197 346 197','383 60 418 55 418 84 383 87',
               '434 39 450 39 450 84 434 84','454 70 482 66 481 83 454 86'],
        roof=['453 134 471 118 478 118 465 134','488 117 510 117 528 134 509 133'],
        keep=[(460,169,24,25),(215,93,13,17),(447,103,11,17),(334,173,7,13)]),
    'tournament': dict(
        leaf=[(30,29,40,32),(133,16,61,17),(487,14,48,26),(206,134,23,17),
              (358,119,31,13),(410,137,23,14),(503,66,25,20)],
        bark=['0 62 32 29 77 18 42 48 0 102'],
        meadow=['111 197 185 196 310 192 302 204 149 218',
                '154 221 245 211 224 231 165 241','224 268 307 242 294 266 257 278'],
        rock=['19 268 52 243 131 257 148 297 95 299','165 293 201 273 244 291 250 299 176 299'],
        stone=['336 66 352 66 352 94 337 94','389 45 416 44 415 85 392 89',
               '445 40 472 49 469 76 445 69','310 100 424 83 422 97 302 113',
               '491 132 507 109 519 117 505 137 505 180 487 187',
               '245 224 338 206 333 219 258 239'],
        keep=[(452,231,30,32),(209,205,10,17),(367,70,8,11),(460,146,15,26)]),
    'ancientSpring': dict(
        bark=['59 20 106 21 113 45 157 70 94 52 41 55',
              '400 22 429 18 443 56 398 78 413 52','456 22 491 22 481 68 447 83'],
        rock=['30 91 66 72 118 84 128 103 63 109','133 76 191 58 237 66 233 89 183 90',
              '347 68 378 59 406 75 373 90 338 86','416 256 461 252 506 233 507 272 405 276'],
        pool=['132 109 237 95 336 94 408 108 476 109 465 126 135 126'],
        bed=['164 256 242 242 319 237 378 245 371 268 212 275'],
        keep=[(263,72,29,21),(296,73,17,19)]),
    'sunkenSanctuary': dict(
        reef=['4 151 62 161 99 181 79 211 5 199','356 172 402 151 450 143 456 164 421 169 370 194',
              '321 222 378 210 428 199 449 215 359 235 319 231'],
        stone=['395 76 437 58 478 71 472 86 429 77 397 92',
               '393 91 412 88 411 148 394 154','448 93 464 92 461 126 448 132',
               '322 102 335 101 333 157 322 159','363 115 374 115 373 145 363 149'],
        bed=['159 196 244 176 348 184 301 213 349 241 285 272 248 249 228 217',
             '199 288 272 271 390 253 399 269 295 298 216 298'],
        keep=[(55,258,32,22),(164,229,27,24),(469,185,48,22)]),
    'pondApproach': dict(
        leaf=[(48,10,55,17),(168,16,54,20),(261,20,77,23),(370,41,34,17),
              (475,10,66,19),(125,85,39,18)],
        bark=['14 38 39 10 130 7 79 40 69 85 95 117 48 107 45 60 14 87'],
        rock=['153 84 235 69 293 58 353 87 301 93 224 87',
              '9 203 73 186 114 208 129 242 63 233 5 226',
              '250 282 322 242 406 263 370 294 260 298',
              '412 288 448 247 494 264 529 296 438 298'],
        pool=['141 105 231 91 355 100 504 101 485 151 357 176 275 190 159 166'],
        bed=['204 218 284 185 462 163 471 211 405 252 318 225 243 238'],
        keep=[(166,139,38,17),(482,124,39,17),(426,64,21,35),(454,191,44,15)]),
    'shorelineApproach': dict(
        rock=['0 0 62 0 70 42 105 69 144 104 108 111 48 77 0 97',
              '83 9 149 6 193 14 241 32 293 73 264 87 200 76 165 48 132 48 107 70',
              '1 95 48 78 113 105 136 129 59 124 2 144',
              '2 140 47 150 28 170 57 190 112 228 84 266 0 292',
              '73 134 107 127 165 154 129 162 84 153',
              '339 258 378 241 434 256 514 291 363 290'],
        pool=['168 96 322 85 519 94 527 166 440 180 322 159 193 163',
              '158 174 283 164 484 183 514 239 406 228 273 225 171 211'],
        sand=['74 165 184 153 268 221 372 270 307 299 180 280 122 237'],
        foam=['162 122 247 110 344 123 399 124 493 120 438 155 339 147 241 129'],
        keep=[(98,249,19,16),(161,81,17,17),(427,95,22,8)]),
    'surfApproach': dict(
        pool=['53 13 238 8 449 10 509 36 438 60 260 54 141 76 67 56'],
        reef=['0 79 41 52 74 75 49 105 3 126','4 206 65 216 133 283 4 295',
              '434 220 497 175 528 171 529 247 477 264','268 232 310 179 354 148 402 156 313 241'],
        stone=['349 113 380 91 409 105 406 116 374 103 351 128',
               '340 124 357 123 347 169 333 174','396 74 409 72 409 111 397 107',
               '416 113 439 117 431 154 415 145','249 166 268 162 270 203 255 202'],
        keep=[(116,159,32,19),(469,131,33,17),(180,117,37,12)])
}


def load(name):
    if name.endswith('Approach'):
        path = Path('art/journeys')/(name+'.webp')
    elif name == 'sunkenSanctuary':
        path = Path('art/depths/ruins.webp')
    else:
        path = ROOT/(name+'.webp')
    return knife.array(Image.open(path).convert('RGB'))


def render(name):
    plate = load(name)
    h, w = plate.shape[:2]
    def trace(shape):
        if isinstance(shape, tuple):
            return tuple(round(v*s) for v,s in zip(shape, [w/530,h/300]*2))
        coords = np.fromstring(shape, sep=' ', dtype=int).reshape(-1,2)
        return [tuple(pair) for pair in np.rint(coords*[w/530,h/300]).astype(int).tolist()]

    fields = {key:[trace(shape) for shape in shapes] for key,shapes in SCENES[name].items()}
    safe = 1-knife.polygon((w,h), fields.pop('keep',[]), 3)
    r,g,b,lum,sat = knife.channels(plate)
    green = (g>b+14) & (r<g+62) & (lum>42) & (lum<226)
    # Fade before silhouetted branches, dark joints, white foam and lit window edges.
    tone = knife.blur(plate, 1.8)
    edge = np.max(abs(tone-plate),axis=2)
    safe *= np.clip((88-edge)/52,0,1)
    masks = {key:knife.polygon((w,h),shapes,4)*safe for key,shapes in fields.items()}
    shore = name=='shorelineApproach'
    styles = {
        'leaf':('canopy',.64,green), 'meadow':('grass',.82,green),
        'bark':('bark',.62,(r>b+9)&(lum>35)),
        'rock':('rock',.94 if shore else .6,(sat<93)&(lum<211)&(lum>30)),
        'reef':('rock',.52,(b>r)&(g>r)&(lum>25)),
        'pool':('water',.91 if shore else .56,(lum>40)&(lum<233)),
        'foam':('water',.72,(lum>155)&(sat<67)),
        'sand':('hill',.83,(r>b+9)&(lum<196)),
        'bed':('hill',.61,(lum>35)&(g>r-5))
    }
    def scale(y):
        return (.87 if shore else .68)+.82*y/h

    # Fine directional layers follow the local grain. The shore has broad
    # lit facets, with shorter marks on the receding cliff face.
    contour = knife.flow(plate)
    layers = []
    for i,(key,mask) in enumerate(masks.items()):
        if key not in styles:
            continue
        style,gain,select = styles[key]
        field = mask*select
        masks[key] = field
        strokes = knife.plan(field,style,scale,wind if key=='meadow' else contour,830+i)
        if key in ('rock','reef','bark'):
            angled = []
            for x,y,L,W,th,dv,hue in strokes:
                angle = np.radians(contour(x,y,-80 if key=='bark' else -19))
                angled.append((x,y,L*1.27,W,angle+.38*th,dv,hue))
            strokes = angled
        layers.append((field,style,strokes,gain,0))
    out = knife.paint(plate,layers,seed=336)
    # Sparse, differently inclined real sprays leave branch forks visible.
    for key,library,dims,step,gain,turn in [
            ('leaf','canopy',(38,27),19,.62,(-12,38)),
            ('bark','bark',(14,38),12,.48,(-3,16))]:
        if key in masks:
            material.lay(out,tone,material.reach(masks[key],0),
                         [material.load(p) for p in material.P[library]],scale,
                         dims,step,.77,gain,732+step,turn)
    # Existing stone and tile marks, confined to their traced planes.
    for key,swatch in [('stone','fieldstone-wall-sandstone'),('roof','roof-tile-terracotta')]:
        if key in fields:
            relief = out.copy()
            masonry(relief,{swatch:fields[key]})
            out += (relief-out)*safe[...,None]*(1.75 if name!='surfApproach' else 1)
    # Clip pigment to the selection again after the feathered brush pass.
    alpha = np.maximum.reduce(list(masks.values()))
    if name.endswith('Approach'):
        result = knife.image(plate+(out-plate)*alpha[...,None])
    else:
        # Retain fine veins and high-relief rims from the released drawing.
        # Low-contrast passages take more pigment than raised or incised edges.
        original = knife.array(Image.open(Path('art/sharp')/(name+'.webp')).convert('RGB'))
        weight = np.clip(.92-edge/75,.25,.92)
        if 'leaf' in masks:
            weight *= 1-.44*masks['leaf']
        if 'bark' in masks:
            weight *= 1-.25*masks['bark']
        result = knife.image(original+(out-original)*(alpha*weight)[...,None])
    result.save(OUT/(name+'.webp'),quality=97,method=5)
    print(name,w,h,round(100*(alpha>.5).mean(),1),flush=True)


if __name__=='__main__':
    for scene in sys.argv[1:] or SCENES:
        render(scene)
