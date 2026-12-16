"""Optional source extraction. Production builds use the committed WebPs."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

out=Path(__file__).resolve().parent
library=out.parents[2]/'Everloom Art Library'
def save(im,name):
    im.save(out/(name+'.webp'),quality=95,method=5)
def source(name):
    return Image.open(next(library.rglob(name+'*.png')))

save(source('Golden Clouds Over Snowy Peaks').crop((0,0,2171,482)),'westernSky')
# Measured harbor sheet. Exclude perches, adjacent wings and printed terrain.
sheet=source('Medieval Harbor Bird').convert('RGBA')
strip=Image.new('RGBA',(150*12,160))
for i,(x,y,r,b) in enumerate([
 (10,611,103,721),(110,607,203,721),(204,630,309,722),(330,644,450,725),
 (466,651,584,725),(610,627,717,735),(728,603,856,711),(853,593,994,703),
 (1003,602,1154,678),(1135,642,1286,727),(1282,601,1421,729),(1660,628,1755,725)]):
    sprite=sheet.crop((x,y,r,b))
    if i in (6,7,8,9):
        mask=Image.new('L',sprite.size)
        ImageDraw.Draw(mask).polygon({6:[(0,0),(128,0),(128,60),(97,108),(0,108)],
          7:[(0,0),(141,0),(141,110),(0,110),(0,54),(20,54)],
          8:[(0,0),(151,0),(151,36),(113,46),(88,76),(0,76)],
          9:[(0,0),(151,0),(151,85),(0,85)]}[i],255)
        sprite=Image.composite(sprite,Image.new('RGBA',sprite.size),mask)
    sprite.thumbnail((146,156))
    strip.paste(sprite,(150*i+75-sprite.width//2,(80-sprite.height//2 if 6<=i<=10 else 158-sprite.height)))
save(strip,'wader')

# Small feathered repairs sampled from neighboring material. Keep the
# original compositions unmodified and retain the foreground rock.
def repair(image,name,box,regions):
    background=Image.open(next((out.parent/'medieval').glob(image+'*.png'))).convert('RGBA')
    layer=Image.new('RGBA',background.size)
    for points,dx,dy in regions:
        mask=Image.new('L',background.size)
        ImageDraw.Draw(mask).polygon(points,255)
        mask=mask.filter(ImageFilter.GaussianBlur(1.6))
        patch=Image.new("RGBA",background.size)
        patch.paste(background,(dx,dy))
        patch.putalpha(mask)
        layer.alpha_composite(patch)
    save(layer.crop(box),name)
repair('Golden','waderBank',(1386,698,1474,792),[
 ([(1390,726),(1397,707),(1429,704),(1436,722),(1431,728),(1457,737),(1469,783),(1424,787),(1414,746),(1413,728)],86,0),
 ([(1406,711),(1432,702),(1438,723),(1428,728),(1411,720)],-35,0)])
repair('Sunlit','villageAir',(214,316,492,398),[
 ([(224,385),(239,354),(231,334),(257,319),(272,343),(246,385)],-48,0),
 ([(410,387),(421,368),(429,343),(475,331),(480,359),(437,378),(423,390)],56,0)])

save(source('Ancient Grove Pond Waterfalls'),'pondApproach')
# The supplied Shoreline Approach is also distributed under its original title.
shore=next(library.rglob('Shoreline Approach*.png'),None)
save(Image.open(shore) if shore else source('Golden-Hour Coastal Sea Arch'),'shorelineApproach')
save(source('Sunken Temple Beneath Turquoise Waves'),'surfApproach')

# Use only the separated cells. Normalize the extremities and remove the
# translucent paper left between poses on the tidepool and fish boards.
def sequence(name, sheet, spans, y, bottom, w, h):
    image=source(sheet).convert('RGBA')
    atlas=Image.new('RGBA',(w*len(spans),h))
    for i,(x,r) in enumerate(spans):
        tile=image.crop((x,y,r,bottom))
        tile.putalpha(tile.getchannel('A').point(lambda a:max(0,min(255,(a-24)*1.12))))
        tile=tile.crop(tile.getbbox()).resize((w-4,h-4),Image.Resampling.LANCZOS)
        atlas.paste(tile,(i*w+2,2))
    save(atlas,name)
sequence('speckle','Pixel Art Underwater',[(20,181),(186,347),(352,510),(515,676),(680,847)],248,324,108,46)
sequence('octopus','Pixel Art Underwater',[(4,198),(202,388),(391,608),(609,805),(807,997)],565,671,112,57)
sequence('shoreCrab','Pixel Art Tidepool',[(9,180),(181,336),(339,490),(492,642),(643,791)],3,111,78,51)
# Isolate four unclipped dolphin silhouettes from the printed ocean guide.
guide=source('Everloom Hidden Ocean Animation').crop((558,486,1054,540)).convert('RGBA')
atlas=Image.new('RGBA',(4*72,56))
for i,(l,r,points) in enumerate([
 (148,212,[(148,41),(155,27),(164,21),(158,14),(169,14),(175,17),(195,18),(205,24),(207,29),(212,32),(190,31),(177,41),(180,32),(160,37),(149,43)]),
 (212,273,[(212,34),(219,19),(226,13),(220,5),(234,9),(253,9),(264,13),(268,18),(273,20),(273,23),(249,23),(235,33),(240,23),(219,32)]),
 (273,333,[(274,39),(282,21),(291,14),(284,5),(300,10),(315,11),(326,16),(328,21),(333,23),(333,26),(308,24),(295,34),(300,24),(279,37)]),
 (333,390,[(334,37),(340,20),(351,12),(345,5),(359,10),(376,10),(385,16),(390,22),(390,25),(369,23),(356,32),(360,23),(340,33)])]):
    mask=Image.new('L',guide.size)
    ImageDraw.Draw(mask).polygon(points,255)
    guide.putalpha(mask.filter(ImageFilter.GaussianBlur(.55)))
    atlas.paste(guide.crop((l,0,r,54)),(72*i+36-(r-l)//2,1))
save(atlas,'dolphin')
