"""Compose the wide survey only. Run from the repo root with Pillow and NumPy."""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy.ndimage import map_coordinates

here = Path(__file__).parent
library = here.parent/'10G.4B'
registry = {m['name']:m for m in json.loads((library/'registry.json').read_text())['materials']}
out = Path('art/acrylic')
base = Image.open(out/'panorama.webp').convert('RGB')
grid = Image.open(next(here.glob('Painterly*.png'))).convert('RGB')
W,H = base.size
depth = 290
picture = Image.new('RGB',(W,H+depth))
picture.paste(base)
rng = np.random.default_rng(184)
used = set()

def cell(key):
    item = registry[key]
    assert not item.get('quarantine'),key
    used.add(item['id'])
    return Image.open(library/item['variants']['original']).convert('RGBA')

def core(key):
    im=cell(key)
    w,h=im.size
    return im.crop((w*.22,h*.26,w*.78,h*.72)).convert('RGB')

def rgb(a):
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))

def pixels(im):
    return np.asarray(im,dtype='float32')

def smooth(t):
    t=np.clip(t,0,1)
    return t*t*(3-2*t)

# Feathered envelopes traced at half resolution. Keep the original low-frequency
# lighting and use the swatch's actual painted planes at the local stroke scale.
meadow=grid.crop((24,554,359,703))
oak=grid.crop((1178,30,1501,397))
tile=grid.crop((806,38,1114,390))
def patch(source,points,amount,kind='stone',stroke=1):
    coords=np.array(points)*2
    left,top=coords.min(axis=0)
    right,bottom=coords.max(axis=0)
    box=(left,top,right,bottom)
    original=picture.crop(box)
    w,h=original.size
    path=Image.new('L',(w,h))
    ImageDraw.Draw(path).polygon([tuple(p) for p in coords-(left,top)],255)
    feather=pixels(path.filter(ImageFilter.GaussianBlur(min(w,h)*.06)))/255
    a=pixels(original)
    r,g,b=a.transpose(2,0,1)
    if kind in ('gold','tree'):
        feather*=smooth((g-b-4)/29)*smooth((g-25)/42)
    elif kind=='masonry':
        feather*=smooth((b-g+40)/29)*smooth((r-35)/40)
    elif kind=='roof':
        feather*=smooth((r-g-10)/35)
    elif kind=='rock':
        feather*=smooth((b-g+35)/30)
    elif kind=='bark':
        feather*=smooth((140-g)/55)
    # Sample across the slope, gently varying scale with distance.
    y,x=np.mgrid[:h,:w]
    sw,sh=source.size
    i=int(rng.integers(sw))
    j=int(rng.integers(sh))
    slope=(.19*np.sin((x+left)/172)-.1) if kind=='gold' else 0
    def reflect(v,n):
        return (n-1-abs(v.astype(int)%(2*n-2)-(n-1)))
    pigment=pixels(source)[reflect(j+(y+x*slope)/stroke,sh),reflect(i+x/stroke,sw)]
    band=pixels(original.filter(ImageFilter.GaussianBlur(max(1,stroke*3))))
    tint=pigment-pixels(rgb(pigment).filter(ImageFilter.GaussianBlur(max(3,stroke*11))))
    painted=band*.86+pigment*.14+tint*.79
    picture.paste(rgb(a+(painted-a)*(feather*amount)[:,:,None]),box)

slate=core('rock-slate-violet-a')
ashlar=core('castle-masonry-ashlar-moss')
rock=core('fieldstone-wall-large')
wood=core('wood-weathered-grey')
bark=core('bark-oak-rust')
earth=core('dirt-plain-a')
# Mountains, distant vineyard strips, tilled fields and the grazing slope.
patch(slate,[(626,43),(717,25),(767,38),(877,15),(943,33),(1086,19),(1086,78),(901,62),(779,77),(660,58)],.23,'rock',.6)
for poly in [
 [(176,122),(303,99),(315,132),(239,154),(132,159)],
 [(644,63),(774,80),(746,135),(683,130)],
 [(897,84),(1086,62),(1086,133),(1004,143),(929,123)],
 [(317,191),(508,125),(601,129),(623,178),(446,188),(341,211)],
 [(439,190),(576,164),(630,189),(616,228),(470,239)],
 [(249,265),(451,253),(617,228),(794,293),(535,273),(273,322)],
 [(70,338),(264,264),(470,262),(307,330),(161,329)],
 [(488,271),(641,245),(910,310),(888,339),(618,313)]]:
    patch(meadow,poly,.46 if poly[0][1]>150 else .32,'gold',.85)
for poly in [[(899,168),(970,164),(980,180),(894,189)],[(995,122),(1086,108),(1086,133),(1019,143)],[(150,173),(159,169),(190,207),(177,212)],[(617,202),(644,188),(653,193),(623,217)]]:
    patch(earth,poly,.34,'gold',.55)
# Oak crowns, woodland, individual hill and riverbank trees, conifers.
for x,y,w,h in [(317,102,138,60),(390,61,99,69),(458,34,104,64),(521,23,98,67),
 (595,42,78,87),(230,185,106,64),(367,181,109,65),(642,183,74,54),(883,179,83,55),
 (988,220,98,89),(938,250,65,41),(202,99,105,36),(668,84,76,64),(772,226,46,41),
 (996,161,90,60),(271,143,66,28),(470,105,53,19),(551,134,65,24)]:
    patch(oak,[(x,y+h//2),(x+w//3,y),(x+3*w//4,y),(x+w,y+h//2),(x+w-4,y+h),(x+6,y+h-5)],.49,'tree',.69)
for x,y in [(501,84),(573,78),(610,96),(280,237),(418,232),(676,220)]:
    patch(bark,[(x-7,y-9),(x+5,y-11),(x+9,y+17),(x-9,y+18)],.46,'bark',.6)
for poly in [[(98,92),(190,91),(153,115),(93,121)],[(64,127),(143,132),(115,149),(45,154)],[(555,130),(623,117),(651,148),(578,143)],[(770,108),(870,97),(910,139),(777,131)],[(314,154),(395,124),(418,146),(319,179)],[(716,230),(813,235),(825,262),(723,252)]]:
    patch(slate,poly,.38,'rock',.78)
# Maintain the existing roof breaks, bridge openings and fenestration.
for x,y,w,h in [(175,171,39,26),(319,231,59,30),(777,58,103,52),(655,141,77,31),
 (697,184,46,25),(880,136,92,27),(994,101,30,21),(146,192,47,20),(745,158,47,18),(799,193,68,20)]:
    box=[(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
    patch(ashlar if x>740 else rock,box,.42,'masonry',.52)
    patch(tile,box,.37,'roof',.48)
for x,y,w,h in [(888,158,91,9),(214,241,48,9),(151,204,31,6),(901,296,68,20)]:
    patch(wood,[(x,y),(x+w,y+3),(x+w,y+h),(x,y+h-3)],.36,'bark',.65)

# Compose overlapping sweeps in order of depth. Sample at close to native
# resolution to preserve individual marks, and shear along the ridge.
second=Image.open(next(here.glob('Everloom Material*'))).convert('RGB')
gold=grid.crop((39,557,358,694))
green=second.crop((47,644,344,787))
grass=base.crop((486,556,806,635))
a=pixels(base.crop((0,H-100,W,H)))
a=np.pad(a,((0,depth),(0,0),(0,0)),mode='edge')
def sweep(src,cx,cy,w,h,angle,light,opacity=1):
    l=max(0,int(cx-w*.6))
    r=min(W,int(cx+w*.6))
    t=max(0,int(cy-h))
    b=min(depth+100,int(cy+h))
    y,x=np.mgrid[t:b,l:r]
    u=(x-cx)/w
    v=(y-cy-(x-cx)*angle)/h
    source=pixels(src)
    sh,sw=source.shape[:2]
    sx=np.clip((u+.5)*(sw-1),0,sw-1)
    sy=np.clip((v+.5)*(sh-1),0,sh-1)
    dab=np.stack([map_coordinates(c,[sy,sx],order=1) for c in source.transpose(2,0,1)],axis=2)
    edge=np.maximum(abs(u),abs(v))
    # Feather along the blades, breaking up any horizontal join.
    m=smooth((.49-edge)*5.7+(dab[:,:,1]-148)*.003)
    dst=a[t:b,l:r]
    dst+=(dab*light-dst)*(m*opacity)[:,:,None]

for row in range(5):
    cx=0
    while cx<W+175:
        cy=63+row*84+25*np.sin(cx/251+row*.87)+rng.uniform(-17,17)
        w=int(rng.uniform(290,470))
        brush=[grass,gold,green][(row+int(rng.integers(3)))%3]
        if brush is grass and row>1: brush=gold
        sweep(brush,cx,cy,w,int(w*.49),rng.uniform(-.18,.13),rng.uniform(.84,1.05))
        cx+=int(w*rng.uniform(.49,.65))
# Longer drifts of lupines, fern and daisies follow the downhill side of the ridge.
flowers=grid.crop((26,578,355,908))
daisies=second.crop((45,647,336,854))
for cx,cy,w,h,src,angle in [
 (175,288,446,354,flowers,-.08),(410,357,393,282,daisies,-.12),
 (695,397,465,298,flowers,-.15),(1168,340,342,216,daisies,.07),
 (1488,369,440,324,grid.crop((415,579,715,874)),.14),
 (1716,356,311,289,flowers,.08),(2035,289,484,294,daisies,-.17)]:
    sweep(src,cx,cy,w,h,angle,.92)
y,x=np.mgrid[:depth+100,:W]
slope=21*np.sin(x/273)+13*np.cos(x/118)
a*=(.98+.10*np.cos((y-slope)/53+x/240)-.06*y/390)[:,:,None]
join=smooth((y-24-slope*.4)/86)
a[:100]=pixels(picture)[H-100:H]*(1-join[:100,:,None])+a[:100]*join[:100,:,None]
picture.paste(rgb(a),(0,H-100))
# Grouped accents in native pixels. All roots sink into the painted understorey.
def place(name,x,y,w,flip=False):
    im=cell(name)
    if flip: im=ImageOps.mirror(im)
    im=im.resize((w,round(w*im.height/im.width)),Image.Resampling.LANCZOS)
    data=pixels(im)
    v=np.linspace(0,1,im.height)[:,None]
    data[:,:,3]*=smooth((1-v)*4)*.96
    data[:,:,:3]*=(.92-.24*v[:,:,None])*[1.05,.99,.91]
    picture.paste(rgb(data[:,:,:3]),(x-w//2,y-im.height),Image.fromarray(data[:,:,3].astype('uint8')))

for name,group in [
 ('shrub-low',[(87,855,166),(2102,881,183),(1388,915,96)]),
 ('moss-mound-a',[(259,975,207),(1572,928,136),(1976,906,94)]),
 ('boulder-moss',[(97,971,291),(1451,974,226),(2157,936,223)]),
 ('rock-slate-violet-a',[(318,1029,183),(1626,986,142)]),
 ('fern-green-small',[(189,1022,162),(1343,1018,103),(1998,956,178)]),
 ('grass-tuft-green-b',[(347,947,98),(1575,980,119),(1942,994,132),(738,1022,67)]),
 ('grass-tuft-green',[(406,999,69),(784,1015,143),(1297,993,72),(1783,985,84),(50,1023,150)])]:
    for j,args in enumerate(group): place(name,*args,j%2)
# Keep the oak sheet within the existing crown silhouettes. These leaves
# are deliberately reduced to small canopy facets. Do not stamp whole limbs.
for family,name,slots in [
 ('oak','summer-dense-cluster',[(766,184,39),(1015,121,44),(1148,111,38),(1264,164,34),(595,455,41),(867,448,43)]),
 ('oak','early-autumn-gold-cluster',[(720,182,28),(972,101,36),(1124,95,31),(1208,134,34),(535,439,31),(828,420,32)]),
 ('oak','summer-cluster-large',[(801,219,33),(974,148,31),(1078,126,32),(1334,443,34),(905,465,38)]),
 ('water','reeds-iris-rock',[(120,486,30),(203,546,39),(293,513,24),(1598,522,23),(1818,548,27)])]:
    leaf=Image.open(here.parent/'10G.6'/'library'/family/(name+'.webp')).convert('RGBA')
    for j,(x,y,w) in enumerate(slots):
        im=leaf.resize((w,round(w*leaf.height/leaf.width)),Image.Resampling.LANCZOS)
        if j%2: im=ImageOps.mirror(im)
        alpha=im.getchannel('A').point(lambda a:a*(.69 if family=='oak' else .85))
        picture.paste(im,(x-w//2,y-im.height),alpha)

picture.save(out/'whole.webp',quality=95,method=5)
# The renderer adds live flowers above the verge. Seasonal masks follow
# existing highlights, keeping shadow planes and skyline open.
plate=pixels(picture)
R,G,B=plate.transpose(2,0,1)
rows=np.arange(H+depth)[:,None]
land=smooth((rows-170)/100)*smooth((G-B-3)/32)
verge=smooth((rows-610)/116)
tops=smooth((G-61)/143)
masks=Image.new('RGBA',(1086,3*507))
for i,(colour,weight) in enumerate([
 ((69,118,51),land*(.21+.12*verge)*(1.16-.66*tops)),
 ((60,42,31),verge*.28*(1-tops*.55)),
 ((230,238,247),verge*(.24+.64*tops))]):
    layer=Image.new('RGBA',picture.size,colour)
    layer.putalpha(Image.fromarray((np.clip(weight,0,1)*255).astype('uint8')))
    masks.paste(layer.resize((1086,507),Image.Resampling.LANCZOS),(0,507*i))
masks.save(out/'wholeSeasons.webp',quality=85)
print(sorted(used))
