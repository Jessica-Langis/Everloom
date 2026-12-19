"""Rebuild from original owner ZIPs. Run from repository root."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
from io import BytesIO
import json, sys
import numpy as np
from PIL import Image
from scipy.ndimage import label, find_objects, binary_dilation

root = Path(__file__).parent
sources = json.loads((root/'sources.json').read_text())
files = {}
for path in Path(sys.argv[1]).rglob('*.zip'):
    with ZipFile(path) as z:
        for name in z.namelist():
            if name in sources:
                data = z.read(name)
                assert sha256(data).hexdigest() == sources[name]
                files[name] = data

# Half-size survey coordinates. Identify whole silhouettes, even when
# adjacent lances overlap the next bounding box. Preserve original edge alpha.
frames = {}
def row(sheet, key, y, xs, height, pivots=None):
    rgba = np.asarray(Image.open(BytesIO(files[list(sources)[sheet]])))
    if sheet in (9,13,18):
        rgba = rgba.copy()
        rgba[:,:,3] = np.clip((rgba[:,:,3].astype(float)-105)*1.7,0,255)
    labels,_ = label(rgba[:,:,3] > 55)
    boxes = find_objects(labels)
    areas = np.bincount(labels.ravel())
    candidates = {n:((x.start+x.stop)/4,(v.start+v.stop)/4)
                  for n,(v,x) in enumerate(boxes,1) if areas[n]>1600}
    seq = frames[key] = []
    for i,x in enumerate(xs):
        n = min(candidates,key=lambda k: (candidates[k][0]-x)**2+(candidates[k][1]-y)**2)
        v,u = boxes[n-1]
        assert abs(candidates[n][0]-x)<18 and abs(candidates[n][1]-y)<25
        sl = np.s_[v.start-4:v.stop+4,max(0,u.start-4):u.stop+4]
        tile = rgba[sl].copy()
        tile[:,:,3] *= binary_dilation(labels[sl]==n,iterations=2)
        im = Image.fromarray(tile)
        im = im.crop(im.getbbox())
        scale = 64/(2*height)
        im = im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS)
        seq.append((im,round((pivots[i]-u.start/2)*2*scale) if pivots else im.width//2))

row(1,'rider',75,[49,140,237,337],103)
row(1,'wagon',198,[79,235,390],96)
row(1,'pack',313,[49,145,250,354],76)
row(1,'sailor',430,[32,94],105)
row(2,'walk',40,[385,431,477,520,560,602,645,685],71)
row(2,'hoe',125,[77,162,246,327,411,501,592],75,[68,151,233,313,397,486,580])
row(2,'sow',205,[64,150,246,333,422,502,588],76,[64,150,237,325,412,502,588])
row(2,'reap',288,[58,148,244,329,424,512],74,[58,139,227,316,412,505])
row(2,'rake',367,[69,161,250,339,431,523,612],79,[54,145,234,318,411,504,596])
row(3,'basket',250,[71,160,251,338,428,518,608,696],92)
row(3,'garden',355,[69,149,242,335,423,512,608],92,[69,145,236,325,414,503,602])
row(4,'flute',50,[244,286,327,369],82)
row(4,'drum',50,[416,461,502,544],82)
row(4,'dance',140,[392,448,510,568,627,680,736],80)
row(4,'watch',235,[25,76,119,167,249,295,337,376],92)
row(5,'blue',45,[55,137,221,315],75,[48,129,211,304])
row(5,'red',45,[448,532,615,708],75,[439,522,605,699])
row(5,'standard',220,[238],89,[222])
row(5,'child',331,[203,389,501],61)
row(5,'cheer',320,[235,309,353,423,464,557],86)
row(6,'talk',310,[405,446,492,541,595,647,695],89,[405,446,489,540,590,645,694])
row(6,'sit',444,[29,80,131,189,245,300],99)
row(7,'stroll',145,[90,177,264,353,444,534,625,720],74)
row(7,'reply',440,[44,100,158,213,266,316],104)
row(7,'rest',440,[393,463,534,603,670,730],107,[383,451,522,592,660,723])

row(9,'hammer',330,[47,140,234,329,425],116)
row(10,'mason',335,[56,162,272,382,493,605,714],122)
row(13,'water',140,[145,243,337,431],91,[134,227,321,415])
row(15,'shepherd',44,[49,151,248,347,448,543,638,734],77)
row(15,'flock',300,[341,440,540,639,730],64)
row(18,'market',195,[54,155,256,354],119)
row(18,'sale',455,[55,164,270,376,490,604,714],115)
row(19,'play',60,[229,281,335],86)
row(19,'elder',300,[32,89,145,201,258,327],107)
row(19,'cane',300,[386,434],107)
row(19,'bench',436,[526,588,643],114)

atlas = Image.new('RGBA',(1024,1024))
seen = set()
manifest = {}
x=y=2
for key,seq in frames.items():
    manifest[key]=[]
    for im,pivot in seq:
        w,h=im.size
        if x+w+2>1024:
            x,y=2,y+72
        assert h<=68 and y+h<1024 and im.getchannel('A').getextrema()[0]==0,(key,w,h,y)
        digest=sha256(im.tobytes()).digest()
        assert digest not in seen,key
        seen.add(digest)
        atlas.paste(im,(x,y))
        manifest[key].append([x,y,w,h,pivot])
        x+=w+4
atlas.crop((0,0,1024,y+70)).save(root/'people.webp',lossless=True,method=6)
(root/'../../engine/people-cells.mjs').write_text('export const peopleCells={\n'+
    ',\n'.join('  '+k+':'+json.dumps(v,separators=(',',':')) for k,v in manifest.items())+'\n}\n')
print(len(seen),'distinct frames')
