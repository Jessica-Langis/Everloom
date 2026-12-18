"""Offline game atlas extraction. Run with Pillow and the sibling art library."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import math
import sys

out = Path(__file__).resolve().parent
def marine_mattes():
    """Refine the saved polygon lifts without needing the external library."""
    target=out/'matted'
    target.mkdir(exist_ok=True)
    for name in ('kelpTip','kelpLeaf','reefGrass','reefFan','anemone','archAlgae'):
        image=Image.open(out/(name+'.webp')).convert('RGBA')
        coral=name in ('reefFan','anemone')
        alpha=Image.new('L',image.size)
        def coverage(pixel):
            r,g,b,a=pixel
            # Separate warm coral from stone and green blades from cyan
            # water. Preserve the original feathered edge as an upper bound.
            signal=min(r-g-14,r-b-18) if coral else min(g-b-5,g-r+12)
            u=max(0,min(1,signal/20))
            return round(a*u*u*(3-2*u))
        pixels=image.get_flattened_data() if hasattr(image,'get_flattened_data') else image.getdata()
        alpha.putdata([coverage(pixel) for pixel in pixels])
        # Suppress isolated flecks without expanding the coarse source mask.
        clean=alpha.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.55))
        if coral or name=='reefGrass':
            # Retain only pigment connected to the main rooted fan.
            link=clean.point(lambda a:255 if a>30 else 0).filter(ImageFilter.MaxFilter(7))
            w,h=link.size
            root=max(((x,y) for y in range(h//2,h) for x in range(w)),
                     key=lambda xy:clean.getpixel(xy)*xy[1])
            ImageDraw.floodfill(link,root,128)
            clean=ImageChops.multiply(clean,link.point(lambda v:255 if v==128 else 0))
        image.putalpha(ImageChops.darker(alpha,clean))
        image.save(target/(name+'.webp'),lossless=True,method=5)

if sys.argv[1:]==['--mattes']:
    marine_mattes()
    raise SystemExit

coast = out.parents[2]/'Everloom Art Library'/'Untamed Coast'
def source(site, prefix):
    return Image.open(next((coast/site/'Hidden World').glob(prefix+'*.png'))).convert('RGB')

def save(image, name):
    image.save(out/(name+'.webp'), quality=95, method=5)

def textile(base, name, side, top):
    cloth = base.convert('RGBA')
    ImageDraw.Draw(cloth).rectangle((side,top,base.width-side,base.height-top), fill=(0,0,0,0))
    save(cloth,name)

# All measurements in the same 800x450 survey as the painter. Lift local
# sprites before repairing their footprints with nearby material.
def lift(points, offset, name=None, box=None, feather=2):
    mask=Image.new('L',base.size)
    ImageDraw.Draw(mask).polygon([(round(x*base.width/800),round(y*base.height/450)) for x,y in points],255)
    if name:
        sprite=base.convert('RGBA')
        sprite.putalpha(mask.filter(ImageFilter.GaussianBlur(1.1)))
        save(sprite.crop(tuple(round(v*d) for v,d in zip(box,[base.width/800,base.height/450]*2))),name)
    region=mask.getbbox()
    x,y,r,b=region
    region=(x-20,y-20,r+20,b+20)
    dx,dy=round(offset[0]*base.width/800),round(offset[1]*base.height/450)
    patch=plate.crop((x-20+dx,y-20+dy,r+20+dx,b+20+dy))
    alpha=mask.crop(region).filter(ImageFilter.MaxFilter(2*feather+5)).filter(ImageFilter.GaussianBlur(feather))
    plate.paste(patch,region,alpha)

base=source('Ancient Grove','Enchanting')
plate=base.copy()
textile(base,'springTrim',32,44)
# Actual fish in the painting. The printed sheet has no swimming row.
fish=base.crop((360,498,466,542)).convert('RGBA')
alpha=Image.new('L',fish.size)
ImageDraw.Draw(alpha).polygon([(3,2),(22,15),(46,13),(42,4),(66,9),(76,15),(94,22),(103,21),(104,31),(80,37),(69,36),(55,42),(55,35),(20,22),(4,29),(10,16)],255)
fish.putalpha(alpha.filter(ImageFilter.GaussianBlur(.8)))
atlas=Image.new('RGBA',(112*12,56))
for i in range(12):
    for x in range(fish.width):
        beat=math.sin(i*math.pi/6+x*.052)
        atlas.paste(fish.crop((x,0,x+1,44)),(112*i+x+3,6+round(5*beat*(1-x/106)**2)))
save(atlas,'dace')
lift([(171,237),(225,245),(236,262),(221,269),(171,254)],(72,-20))
lift([(223,266),(282,272),(330,302),(330,313),(282,302),(223,287)],(39,-45),feather=4)
lift([(350,261),(398,263),(462,274),(431,304),(379,294)],(-25,-43),feather=4)
lift([(462,264),(494,246),(500,253),(470,270)],(-13,-19))
lift([(692,286),(715,266),(734,264),(732,278),(697,292)],(-38,10))
lift([(142,139),(159,121),(194,113),(199,124),(184,134),(178,149),(145,148)],(-52,1))
lift([(280,110),(331,94),(339,102),(317,112),(327,130),(309,118),(288,125)],(58,-24))
lift([(667,135),(689,138),(704,151),(682,154),(668,145)],(34,-5))
for x,y in [(83,117),(286,78),(588,101)]:
    lift([(x-11,y-9),(x+12,y-9),(x+12,y+9),(x-11,y+9)],(20,-19))
lift([(44,176),(53,164),(79,169),(102,162),(127,176),(119,183),(51,183)],(110,7),'springLilies',(44,163,131,184))
lift([(226,162),(246,152),(257,160),(328,157),(333,164),(248,174)],(102,6),'springPads',(226,153,332,176))
lift([(687,181),(723,177),(737,165),(755,180),(744,186),(695,185)],(-92,-10),'springLily',(685,166,767,187))
lift([(344,378),(320,304),(338,330),(335,303),(348,332),(360,296),(359,337),(389,310),(368,357),(393,342),(359,379)],(75,-4),'springReeds',(315,297,394,381))
lift([(655,396),(626,350),(655,374),(641,328),(661,360),(672,310),(677,355),(705,325),(687,370),(670,396)],(-66,-9),'springRushes',(623,300,706,397))
save(plate,'ancientSpring')

base=source('Ocean','Embroidered')
plate=base.copy()
textile(base,'reefTrim',43,56)
# Leave the attached starfish on the rock. Keep clear of the arch masonry.
lift([(174,208),(201,181),(248,158),(297,154),(294,174),(280,181),(286,205),(268,225),(260,206),(238,224),(228,209),(172,215)],(90,-2),feather=4)
lift([(290,222),(311,199),(343,196),(331,223)],(35,4))
lift([(186,82),(273,91),(412,133),(412,159),(325,158),(180,115)],(1,-46),feather=5)
lift([(512,119),(551,91),(599,73),(618,94),(553,117)],(-41,-27))
lift([(432,289),(446,257),(473,268),(514,269),(489,280),(451,291)],(-68,6))
lift([(107,146),(141,151),(144,177),(108,170)],(8,-45))
lift([(113,192),(141,188),(163,204),(157,231),(115,223)],(-9,-37))
lift([(633,287),(630,262),(670,255),(656,241),(681,225),(703,235),(723,271),(681,266),(666,290)],(-69,-25))
lift([(562,310),(575,293),(602,292),(624,318),(604,327)],(-65,19))
lift([(687,210),(714,201),(722,219),(691,221)],(-42,-20))
# Slender individual blades and coral fans. Roots stay at the bottom edge.
for name,x,y,w,h,dx,dy,points in [
 ('kelpTip',450,209,76,103,-72,4,[(421,208),(419,158),(450,107),(445,133),(485,118),(451,151),(469,148),(436,176),(433,209)]),
 ('kelpLeaf',201,103,78,66,61,1,[(167,101),(177,68),(186,59),(228,40),(195,67),(231,63),(191,78),(177,103)]),
 ('reefGrass',592,389,80,77,-53,4,[(579,389),(554,327),(582,366),(583,316),(594,363),(629,318),(597,386)]),
 ('reefFan',212,397,90,65,-55,-10,[(183,396),(168,345),(191,365),(198,335),(211,368),(223,333),(228,358),(253,342),(220,393)]),
 ('anemone',698,328,57,47,-26,-11,[(682,327),(673,290),(689,303),(697,283),(706,302),(723,284),(709,324)]),
 ('archAlgae',535,240,32,36,-21,1,[(527,239),(521,213),(535,229),(542,206),(546,236)])]:
    lift(points,(dx,dy),name,(x-w/2,y-h,x+w/2,y))
save(plate,'sunkenSanctuary')
marine_mattes()
# Assignment 6C: the turtle painted near (480,445) is removed afterwards by
# repair_turtle.py, a localized patch from adjacent open water. Copy this
# output to originals/sunkenSanctuary.pre-6c.webp before re-running it.

marine=coast.parent/'Shared/Wildlife/Marine'
# Measured bounds, including partial-alpha edges. Normalize the body width
# and center before packing. Avoid the sheets' overlapping and joined rows.
def strip(prefix,name,top,bottom,spans,w,h):
    sheet=Image.open(next(marine.glob(prefix+'*.png'))).convert('RGBA')
    result=Image.new('RGBA',(len(spans)*w,h))
    for i,(l,r) in enumerate(spans):
        tile=sheet.crop((l-3,top,r+3,bottom))
        tile.putalpha(tile.getchannel('A').point(lambda a:max(0,min(255,(a-22)*1.13))))
        tile=tile.crop(tile.getbbox())
        tile=tile.resize((w-4,h-4),Image.Resampling.LANCZOS)
        result.paste(tile,(w*i+2,2))
    save(result,name)
strip('Underwater','turtle',153,258,[(49,222),(268,443),(489,665),(709,883),(932,1108),(1155,1326),(1365,1533),(1568,1742)],176,100)
strip('Underwater','ray',265,351,[(17,212),(238,429),(462,656),(693,880),(923,1099),(1139,1317),(1361,1538),(1576,1756)],176,74)
strip('Underwater','jelly',362,507,[(33,139),(210,318),(387,509),(566,703),(746,892),(936,1068),(1122,1235),(1291,1402),(1461,1567),(1632,1729)],90,100)
strip('Underwater','shoal',518,575,[(51,190),(272,405),(496,629),(701,844),(914,1057),(1136,1275),(1352,1495),(1567,1713)],72,28)
strip('Underwater','seahorse',666,777,[(59,129),(226,296),(394,464),(565,637),(734,808),(906,979),(1082,1161),(1269,1344)],44,62)
strip('Pixel Art Under','reefFish',5,87,[(35,131),(154,243),(258,350),(369,458),(478,565),(586,674),(696,784),(806,899)],64,49)

# Interior of the first caustic panel, excluding its rule and caption.
light=source('Ocean','Everloom').crop((25,113,73,179))
fade=Image.new('L',light.size)
for y in range(light.height):
    for x in range(light.width):
        v=max(0,(light.getpixel((x,y))[0]-38)/217)
        fade.putpixel((x,y),round(255*v*math.sin(math.pi*x/47)*math.sin(math.pi*y/65)))
light.putalpha(fade)
save(light,'caustic')
