import {bannerOwners} from './landmarks.mjs'
import {bannerState} from './condition.mjs'
import {bannerArt} from './banners.mjs'
import {structureArt} from './structure-art.mjs'
import {westernRotation,shelterReady} from './hearth.mjs'
import {rimWear} from './historical-art.mjs'
import {plate} from '../study/layers.js'
import {civilization,populationContext} from './population.mjs'
import {attendance} from './grandstand.mjs'
import {ownerOf} from './settlements.mjs'
import {windowLit,litShare,householdRhythm} from './hearth.mjs'
import {mistBrush,crownAtlas} from './canopy.mjs'
// Coordinates in the uncropped painting. Use small masks to move only
// cloth, leaf tips and mechanical parts. Keep stone and supports fixed.
// Use the owner's building, even where the view belongs to another district.
// Each primary opening retains its threshold across the three projections.
// Unsurveyed neighbours use their settlement alone.
function valleyOccupied(s,id){
  if(id?.startsWith('village.')&&id!=='village.crossing')return shelterReady(s,id)
  const b=s.buildings?.[id]
  return !b?.remnant&&b?.occupied!==false
}
export function valleyActivity(s,id){
  if(!valleyOccupied(s,id))return 0
  const parts=s.buildings?.[id]?.components
  if(id==='valley.mill'?parts?.wheel?.work:parts?.shaft?.work||parts?.sails?.work)return 0
  const health=id==='valley.mill'?parts?.wheel?.condition:
    Math.min(parts?.shaft?.condition??1,parts?.sails?.condition??1)
  return (s.life?.kingdom?.mill??1)*Math.max(0,Math.min(1,((health??1)-.2)/.35))
}
export function valleyWindow(s,[,,id,threshold]){
  if(!id)return windowLit(s,'village',threshold)
  return valleyOccupied(s,id)?windowLit(s,ownerOf(id),threshold):0
}
const valleyDetails={
  panorama:{
    leaves:[[327,277,15],[345,255,16],[365,267,17],[392,275,13],
      [480,283,16],[503,264,18],[528,251,16],[553,272,18],[571,283,13],[745,74,14],[1216,347,16]],
    sky:[268,59,180,26],
    windows:[
      [1028,117,'keep.turret',1],[1044,106,'keep.turret',2],[1053,96,'keep.tower',11],
      [1065,119,'keep.curtain',21],[1079,122,'keep.curtain',22],[847,199,'village.two',51],
      [865,201,'village.two',52],[891,198,'village.one',41],[917,193,null,98],
      [883,250,'village.bank',61],[905,254,'village.bank',62],[1004,194,null,101],
      [1061,199,'lists.gallery',81]],
    reflections:[[961,228,12],[1039,281,16],[1094,307,19]]
  },
  kingdom:{
    leaves:[[718,313,12,9],[382,245,15,11]],
    sky:[450,43,61,18],
    windows:[
      [92,214,'village.one',41],[127,214,'village.two',51],[147,219,null,92],
      [163,188.5,null,93],[186,211,null,94],[214,216,null,95],
      [579,114,'keep.turret',1],[591,92,'keep.turret',2],[609,95,'keep.curtain',21],
      [633,107,'keep.curtain',22],[652,74,'keep.tower',13],[663,58,'keep.tower',11],
      [674,54,'keep.tower',12],[690,92,'keep.curtain',23],[728,102,'keep.curtain',24],
      [710.5,208,'valley.mill',71],[710.5,189,'valley.mill',72]],
    reflections:[[190,281,8],[470,315,17],[508,324,24],[549,310,12],[663,349,12]],
  },
  tournament:{
    leaves:[[427,195,21,12],[672,143,12,16],[751,121,14,12],[155,67,18,13]],
    sky:[506,32,66,21],
    windows:[
      [151.5,215,'valley.mill',71],[168.5,206,'valley.mill',72],[184.5,208,'village.one',41],
      [240,210,null,94],[514,101,'keep.curtain',21],[526,100,'keep.curtain',22],
      [548,112,'keep.curtain',23],[584,101,'keep.turret',1],[603,87,'keep.turret',2],
      [616,64,'keep.turret',3],[624,57,'keep.tower',12],[637,45,'keep.tower',11],
      [652,66,'keep.tower',13],[667,86,'keep.curtain',24],[679,62,'keep.curtain',25],
      [693,88,'keep.curtain',26],[707,110,'keep.gate',31]],
    reflections:[[166,246,5],[255,226,3]],
    cloth:[[572,102,4,24],
      [84,257,6,30],[106,256,5,31],[127,260,9,9],[359,252,12,6],[543,259,10,12],[579,255,8,11],[629,266,6,13]]
  }
}

function valleyGlow(c,x,y,w,h,color,alpha){
  if(alpha<.002)return
  c.save()
  c.translate(x,y)
  c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color)
  g.addColorStop(1,color+'00')
  c.fillStyle=g
  c.globalAlpha=Math.min(1,alpha)
  c.fillRect(-1,-1,2,2)
  c.restore()
}

// A mill coming into or out of use cross-fades the turning wheel over its
// resting pose as the settlement's mill factor changes by day, rather than
// switching on or off. 1 turns freely and 0 holds the wheel still.
export const millRest=.4
export function spin(c,mill,angle,draw){
  if(mill<=.001)return draw(millRest)
  if(mill>=.999)return draw(angle)
  draw(millRest)
  c.save()
  c.globalAlpha*=mill
  draw(angle)
  c.restore()
}
// The people already painted at the pavilion tables stir now and then. Native plate
// units: centre x, head y, half width, height, lean, period and delay in seconds.
// Ported from codex/spectator-motion (6e5f2fa); its Kingdom entries fell on bare
// meadow marks, so only the seated figures move.
export const spectators=[
  [153,578,6,15,1.35,10.7,.4],[165,578,5,13,-1.1,13.1,3.6],
  [242,582,6,16,.95,14.3,8.2],[267,586,6,15,-1.45,11.9,6.3]
]
function spectatorMotion(c,image,t){
  for(const [x,y,r,h,lean,period,delay] of spectators){
    const u=((t+delay)%period)/2.8
    if(u>=1)continue
    const weight=Math.sin(Math.PI*u)**2
    c.save()
    c.beginPath()
    c.ellipse(x,y+h/2,r,h/2,0,0,2*Math.PI)
    c.clip()
    c.translate(x,y+h)
    c.rotate(lean*weight/h)
    c.translate(0,.045*h*weight*Math.sin(2*Math.PI*u))
    c.drawImage(image,x-r-2,y-2,2*r+4,h+4,-r-2,-h-2,2*r+4,h+4)
    c.restore()
  }
}

export function valleyMotion(c,image,place,s,front,width,folds,offset,span,plumeImage,atlas,wood,fold,materials,wheelFace,western,eastern,weatherSite){
  const {leaves,cloth=[],sky}=valleyDetails[place]
  const t=s.seconds
  if(place==='panorama'){
    const split=western.width*450/image.height
    const life={bare:0,bud:0,gold:0}
    const westernLeaves=movingCrownAtlas(western,leaves,life,split)
    const easternLeaves=movingCrownAtlas(eastern,leaves.map(([x,y,r])=>[x-split,y,r]),life,width-split)
    for(let i=0;i<leaves.length;i++){
      const [x,y,r]=leaves[i]
      if(x+r<offset || x-r>offset+span)continue
      const wave=t*1.46-x*.012+i*.61
      c.save()
      c.translate(x,y+r)
      c.rotate((.026+.052*front.gust(x)+.026*front.strength)*(Math.sin(wave)+.32*Math.sin(2.7*wave+i)))
      // Sample the same registered paint as the static crown below.
      const atlas=x<split?westernLeaves:easternLeaves
      c.drawImage(atlas,i*128,0,128,128,-r,-2*r,r*2,r*2)
      c.restore()
    }
  }
  function patch(x,y,w,h,dx,dy){
    c.drawImage(image,x*image.width/width,y*image.height/450,w*image.width/width,h*image.height/450,x+dx,y+dy,w,h)
  }
  for(const group of [leaves,cloth])for(const [x,y,w,h] of group){
    const isLeaf=group===leaves
    if(isLeaf && place==='panorama')continue
    const pivot=isLeaf?y+h:y
    const sway=(.16+.6*front.gust(x)+front.strength)*Math.sin(t*1.82+x)*.044
    c.save()
    c.beginPath()
    c.ellipse(x,isLeaf?y:y+h*.49,w,isLeaf?h:h*.48,0,0,2*Math.PI)
    c.clip()
    c.transform(1,0,sway,1,-pivot*sway,0)
    patch(x-w-4,y-h,2*w+8,2*h+2,0,0)
    c.restore()
  }
  hearthSmoke(c,image,place,s,front,width,offset,span,plumeImage)
  valleyTiles(c,image,place,s,front,width,folds,offset,span,materials,eastern)
  if(place==='panorama' && offset+span>1288 && valleyActivity(s,'valley.windmill')>0)turnSails(c,image,t,front)
  // An idle mill holds the wheel still at its resting angle. The Fold's wheel is
  // the shore's; the valley mill belongs to the village.
  const angle=t*.24+.28*Math.sin(t*.13)+.28*s.damp
  const village=valleyActivity(s,'valley.mill')
  if(place==='panorama' && offset<260){
    c.save()
    c.scale(width/image.width,450/image.height)
    westernRotation(c,s,a=>smallWheel(c,image,a,393,381,8,12,6,atlas,s,'fold.mill',wood,fold&&[fold,460,435,17.8,29],wheelFace))
    c.restore()
  }
  if(place==='tournament'){
    c.save()
    c.scale(800/image.width,450/image.height)
    spin(c,village,angle,a=>smallWheel(c,image,a,360,471,16,21,-10,atlas,s,'valley.mill',wood))
    const crowd=populationContext({id:'tournament'},s)
    if(crowd&&attendance(s,crowd)>0)spectatorMotion(c,image,t)
    valleyBoughs(c,image,t,front,tournamentSprays)
    valleySeasons(c,tournamentSprays,s,front)
    c.restore()
  }
  if(place==='kingdom'){
    c.save()
    c.scale(800/image.width,450/image.height)
    spin(c,village,angle,a=>paintedWheel(c,image,a,atlas,s,wood))
    valleyBoughs(c,image,t,front)
    valleySeasons(c,leafGroups,s,front)
    c.restore()
  }
  const mist=weatherSite?.mist??0
  if(mist>.01){
    c.save()
    for(let i=0;i<3;i++){
      const u=(t*(.012+i*.003)+i/3)%1
      c.globalAlpha=.41*mist*Math.sin(Math.PI*u)**2
      c.drawImage(mistBrush(i),width*(.22+.42*u)-130,sky[1]+50+i*17,240,39)
    }
    c.restore()
  }
}

// Native chimney mouths, rise in painting pixels, shared hearth key.
// The Fold has its own hearth renderer.
export const hearths={
  panorama:[[1416,280,68,1],[1355,297,31,2],[1496,402,46,3]],
  kingdom:[[194,388,37,1],[213,395,28,2],[1563,314,45,3]],
  tournament:[[417,389,62,1],[233,384,46,2],[305,408,26,3]]
}

// Feather small samples along the old trails. Each donor follows the same
// field contour or tree line. Stop above capstones, pennants and ridgelines.
// [left, top, width, height, donor offset x/y, feather, silhouette]
const oldTrails={
  panorama:[
    [1375,198,55,53,42,9,2.6,'M1390 241Q1379 226 1393 217L1392 211Q1395 201 1410 205L1413 218L1399 223L1400 235L1412 243L1403 249Z'],
    [1380,227,55,54,-56,-4,1.9,'M1386 230L1401 232L1411 242Q1423 239 1426 253L1421 257L1423 266L1418 272L1418 280H1413L1412 273L1409 262L1412 257L1403 256L1394 245Z'],
    [1343,274,21,24,-18,-3,1.5,'M1353 297L1350 286L1358 279L1360 284L1357 297Z'],
    [1478,338,30,66,-21,-6,1.7,'M1493 402L1492 387L1483 377L1482 360L1488 355L1485 350L1499 341L1502 348L1492 352L1494 357L1487 363L1490 371L1501 381L1499 402Z']
  ],
  kingdom:[
    [184,362,29,26,-20,-4,1.4,'M191 388L191 378L205 367L210 372L197 382L196 388Z'],
    [208,377,29,18,29,-19,1.3,'M210 395L213 385L221 381L233 389L229 392L220 387L215 395Z']
  ],
  // The existing villageAir plate handles the two large forest plumes.
  // Soften the remaining pale edges on the treetops above the right vent.
  tournament:[
    [411,353,42,34,37,-6,2,'M414 386L413 374L426 361L438 356L447 365L429 377L420 386Z']
  ]
}

const hearthCache=new WeakMap()
function smokeCover(image,place){
  let tiles=hearthCache.get(image)
  if(tiles)return tiles
  tiles=oldTrails[place].map(([x,y,w,h,dx,dy,blur,outline])=>{
    const g=plate(w,h)
    g.translate(-x,-y)
    const path=new Path2D(outline)
    g.filter='blur('+blur+'px)'
    g.lineWidth=blur*2
    g.stroke(path)
    g.fill(path)
    g.filter='none'
    g.fill(path)
    g.globalCompositeOperation='source-in'
    g.drawImage(image,-dx,-dy)
    return {x,y,w,tile:g.canvas}
  })
  hearthCache.set(image,tiles)
  return tiles
}

export function hearthSmoke(c,image,place,s,front,width,offset,span,plume){
  if(!Object.hasOwn(hearths,place))return
  const scale=width/image.width
  const left=offset/scale,right=(offset+span)/scale
  if(place==='panorama' && right<1320)return
  c.save()
  c.scale(scale,450/image.height)
  for(const {x,y,w,tile} of smokeCover(image,place)){
    if(x+w>=left && x<=right)c.drawImage(tile,x,y)
  }
  if(civilization('kingdom',s.eras?.kingdom??s.eras?.[place])?.occupied){
    const weather=s.environment?.valley??s
    const wind=weather.wind??front.strength
    const wet=Math.min(1,(weather.rain??0)+(weather.snow??0)*.5)
    const t=s.seconds
    const smoke=s.life?.kingdom?.smoke??s.life?.[place]?.smoke??1
    for(const [x,y,height,key] of hearths[place]){
      if(x+height*2.4<left || x-height*.55>right)continue
      const id=key===1?'village.one':key===2?'village.two':place==='panorama'?'village.bank':'valley.mill'
      if(!valleyOccupied(s,id)||(s.buildings?.[id]?.components?.chimney?.condition??1)<.45)continue
      // Each hearth goes cold at its own threshold as the household count falls.
      const lit=Math.min(1,Math.max(0,(smoke-[.2,.5,.8][key-1]*.9)*5))
      if(!lit)continue
      const seed=key*2.47
      const gust=front.gust(370+key*57)
      const drift=(.16+wind*.62+gust*.23)*(.74+front.direction*1.8)
      const hearth=key===3&&place!=='panorama'?7:key+3
      const fire=householdRhythm(s,hearth).fire*lit*(.81+.12*Math.sin(.14*t+seed)+.07*Math.sin(.47*t+key))*(1-.52*wet)
      // An absolute emission index gives every breath a stable shape and
      // strength across seeks. Older smoke spreads and catches more wind.
      const clock=t*(1.58+.126*key)+seed
      for(let j=0;j<14;j++){
        const index=Math.floor(clock)-j
        const u=(clock-index)/14
        const phase=seed+index*2.39996
        const curl=Math.sin(u*8+seed+t*.66)+.46*Math.sin(u*13-t*.93+phase)
        const dx=height*u*(drift*u+.085*curl)
        const rise=height*u*(1-.22*wind+.05*Math.sin(phase))
        const size=height*(.155+.48*u)*(.93+.13*Math.cos(phase))
        c.globalAlpha=fire*(.52+.12*Math.sin(phase))*Math.min(1,u*16)*(1-u)**1.36
        c.drawImage(plume,x+dx-size*.49,y-rise-size*.79,size,size)
      }
    }
  }
  c.restore()
}

const lampPools={
  panorama:[[1020,144,4,'keep.curtain'],[1112,199,3,'lists.approach'],[1157,198,3,'lists.gallery']],
  kingdom:[[364,219,5,'lists.approach'],[435,213,4,'lists.gallery'],[543,208,5,'lists.gallery'],[120,223,6,'village.two']],
  tournament:[[604,132,8,'keep.curtain'],[696,114,9,'keep.gate'],[465,258,6,'lists.gallery']]
}
export function valleyLights(c,art,place,s){
  if(!s.sky?.shade)return
  const {windows,reflections}=valleyDetails[place]
  const t=s.seconds,k=s.sky.shade
  const size=place==='panorama'?.67:place==='kingdom'?1:1.3
  c.save()
  c.globalCompositeOperation='lighter'
  const glowAll=Math.max(litShare(s,'village'),litShare(s,'keep'))
  for(const opening of windows){
    const [x,y,id,threshold]=opening
    const home=!id||id.startsWith('village.')||id==='valley.mill'
    const rhythm=home?householdRhythm(s,id?Math.floor(threshold/10):threshold).lamp:1
    const lit=valleyWindow(s,opening)*rhythm
    if(!(lit>.01))continue
    const flicker=.82+.07*Math.sin(t*.47+y)+.035*Math.sin(5.2*t+x)+.02*Math.cos(8.7*t+y)
    const a=Math.max(0,k*(1.2+.24*Math.cos(x))-.27)*flicker*lit
    valleyGlow(c,x,y,7*size,8*size,'#ff7922',a*.45)
    valleyGlow(c,x,y,1.55*size,2.6*size,'#ffbc50',a)
  }
  for(const [x,y,h] of reflections){
    for(let j=0;j<12;j++){
      const u=j/12,phase=t*1.7+x+j*4
      valleyGlow(c,x+(1.3+s.wind*1.7)*Math.sin(phase)+u*2*Math.sin(t*.9+y),y+u*h,2+u*5,.68,'#ffae52',
        k*glowAll*(.24+.13*Math.cos(phase))*(1-u)*(1-.36*s.rain+.14*s.damp))
    }
  }
  for(const [x,y,r,id] of lampPools[place]){
    if(!valleyOccupied(s,id))continue
    const flame=k*litShare(s,ownerOf(id))*(.76+(.09+.06*s.wind)*Math.sin(5*t+x+.4*Math.sin(t*1.3+y))+.06*Math.sin(12*t+y))
    valleyGlow(c,x,y,r,r*.79,'#fa7826',flame*.47)
    valleyGlow(c,x,y,r*.14,r*.27,'#ffca69',flame)
    valleyGlow(c,x,y+r*.72,r*.86,r*.18,'#ffad4f',flame*.24)
  }
  if(place==='tournament'){
    for(const [x,y,w] of [[95,274,44],[369,262,38],[540,272,30],[637,277,20]]){
      valleyGlow(c,x,y,w,19,'#fa671c',k*.57*litShare(s,'keep'))
      valleyGlow(c,x,y+18,w*1.4,6,'#ffb153',k*.21*litShare(s,'keep'))
    }
    for(const [pin,y,torch] of [[75,254,0],[112,255,0],[344,254,0],[546,258,0],[657,266,0],[735,232,1],[268,336,1]]){
      const sway=(.28+.85*s.wind)*Math.sin(t*1.96+pin*.025+.35*Math.sin(t*.8))
      const x=pin+(torch?0:sway)
      const glow=k*litShare(s,'keep')*(1-.18*s.rain)*(.84+.1*Math.sin(6*t+x)+.055*Math.sin(11*t+y))
      const phase=t*8+x,frame=Math.floor(phase)%8,mix=phase%1
      c.globalCompositeOperation='source-over'
      for(let i=0;i<2;i++){
        c.globalAlpha=k*(i?mix:(1-mix)/(1-k*mix))
        c.save()
        c.translate(pin,y-(torch?6:12))
        if(!torch)c.transform(1,0,sway/12,1,0,0)
        c.drawImage(art.lights,(frame+i)%8*110.875,torch?228:0,110.875,torch?215:220,-4,0,8,16)
        c.restore()
      }
      c.globalCompositeOperation='lighter'
      valleyGlow(c,x,y,14,15,'#fc7018',glow*.43)
      valleyGlow(c,x,y,4,6,'#ffbd4a',glow*.74)
      valleyGlow(c,x,y+18,15,4,'#f99038',glow*.22)
    }
  }
  c.restore()
}

// Native master survey. Cache only the 60-pixel mill head, with fields
// sampled beside the four sails. The roof and stone tower never rotate.
const sailCache=new WeakMap()
function turnSails(c,image,t,front){
  let parts=sailCache.get(image)
  if(!parts){
    function tile(){
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=60
      return canvas.getContext('2d')
    }
    const base=tile(),sails=tile()
    const mask=new Path2D('M28 30L13 12L18 8L30 26L47 10L52 14L31 28L48 55L46 58L29 31L13 51L8 47Z')
    base.drawImage(image,2077,165,60,60,0,0,60,60)
    sails.clip(mask)
    sails.drawImage(base.canvas,0,0)
    base.clip(mask)
    for(const [x,y,w,h,dx] of [[12,7,16,18,7],[31,8,22,18,-8],[7,30,20,22,-8],[31,30,19,29,9]]){
      base.drawImage(image,2077+x+dx,165+y,w,h,x,y,w,h)
    }
    parts={base:base.canvas,sails:sails.canvas}
    sailCache.set(image,parts)
  }
  c.save()
  c.scale(450/724,450/724)
  c.translate(2106,193)
  c.drawImage(parts.base,-29,-28)
  c.rotate(.27*t+.15*Math.sin(.5*t)+.04*front.gust(1309))
  c.drawImage(parts.sails,-29,-28)
  c.restore()
}

// Golden Valley native pixels. Only timber from the unobstructed upper
// half supplies the turning wheel. The bearing, pier and rear wall stay put.
// A season change supplies new canvases. Let old paint and samples expire together.
const seasonalCrowns=new WeakMap()
function movingCrownAtlas(image,sites,life,width){
  if(!seasonalCrowns.has(image))
    seasonalCrowns.set(image,crownAtlas(image,sites,life,width,450).atlas)
  return seasonalCrowns.get(image)
}

// Repaint the turning timbers in the wheel's own plane, where the rim is a
// unit circle. source-atop keeps the surveyed spokes and felloes: the grain
// and knife strokes never widen the silhouette or add a spoke.
function impastoWheel(rim,wood){
  const c=rim
  c.save()
  c.setTransform(128,0,0,128,128,128)
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<12;i++){
    c.save()
    c.rotate(i*Math.PI/6)
    c.globalAlpha=.66
    // Spoke grain runs outward from the hub.
    c.save()
    c.rotate(-Math.PI/2)
    c.drawImage(wood,(i*29)%90,(i*17)%50,180,30,.1,-.065,.68,.13)
    c.restore()
    // One felloe board between each pair of spokes.
    c.rotate(Math.PI/12)
    c.drawImage(wood,(i*37)%120,(i*13)%40,150,48,-.29,-1.02,.58,.29)
    c.globalAlpha=1
    c.lineCap='butt'
    for(let k=0;k<5;k++){
      const r=.79+.045*k+.006*((i+k)%3),from=-Math.PI/2-.24+.1*((i*3+k)%4),long=.1+.045*((i+k*2)%4)
      c.strokeStyle=['#e7c384a6','#4a2b14b0','#b98448a0','#24150a99','#f0d7a066'][k]
      c.lineWidth=.014+.008*((i+k)%2)
      c.beginPath()
      c.arc(0,0,r,from,from+long)
      c.stroke()
    }
    // The joint between boards, and weathered paler wood beside it.
    c.fillStyle='#1d1008c4'
    c.fillRect(-.012,-1.02,.018,.27)
    c.fillStyle=i%3?'#cda66c70':'#a9a18f80'
    c.fillRect(.012,-.99,.03+.012*(i%2),.16)
    c.restore()
    c.save()
    c.rotate(i*Math.PI/6)
    c.fillStyle='#eec98a8c'
    c.fillRect(-.03,-.7+.05*(i%3),.016,.3)
    c.fillStyle='#2a180b8c'
    c.fillRect(.014,-.66,.018,.4)
    c.restore()
  }
  // Settle the grain into the painting's warm afternoon light.
  c.globalAlpha=.2
  c.fillStyle='#b5661c'
  c.fillRect(-1,-1,2,2)
  c.restore()
}
function wetRim(c){
  c.save()
  c.setTransform(128,0,0,128,128,128)
  c.beginPath()
  c.arc(0,0,1,0,2*Math.PI)
  c.arc(0,0,.76,0,2*Math.PI,true)
  c.clip()
  const soak=c.createLinearGradient(0,-.05,0,1)
  soak.addColorStop(0,'#14100c00')
  soak.addColorStop(.6,'#14100c78')
  soak.addColorStop(1,'#101a1ca8')
  c.fillStyle=soak
  c.fillRect(-1,-1,2,2)
  c.lineCap='round'
  for(let i=0;i<16;i++){
    const a=Math.PI*(.14+.72*((i*7)%16)/16),r=.8+.18*((i*5)%7)/7
    c.strokeStyle=i%3?'#cfe0dc8c':'#fff1cfa0'
    c.lineWidth=.012
    c.beginPath()
    c.arc(0,0,r,a,a+.035+.02*(i%3))
    c.stroke()
  }
  c.restore()
  return c.canvas
}
// Project transverse paddles from the same angular position as the face.
// The far half is hidden behind the rim.
function paddles(c,angle,x,y,rx,ry,depth,count,wood){
  c.save()
  c.translate(x,y)
  c.beginPath()
  c.ellipse(0,0,rx,ry,0,0,Math.PI*2)
  c.ellipse(depth,0,rx,ry,0,0,Math.PI*2,true)
  c.clip('evenodd')
  // Conceal the fixed rungs on the exposed side only.
  c.fillStyle='#211711'
  c.fillRect(0,-ry,Math.sign(depth)*(rx+Math.abs(depth)),2*ry)
  if(wood){
    // The drum boards follow the rim round into shadow, broken by their joints.
    c.save()
    c.globalAlpha*=.5
    c.drawImage(wood,0,0,wood.width,wood.height,0,-ry,rx+Math.abs(depth),2*ry)
    c.restore()
    c.lineWidth=ry*.018
    for(let i=1;i<4;i++){
      c.strokeStyle=i===2?'#8a623a80':'#0d0805b0'
      c.beginPath()
      c.ellipse(depth*i/4,0,rx,ry,0,0,Math.PI*2)
      c.stroke()
    }
  }
  for(let i=0;i<count;i++){
    const a=angle+2*Math.PI*i/count
    if(Math.cos(a)*depth<0)continue
    const u=rx*Math.cos(a),v=ry*Math.sin(a)
    const left=Math.min(u,u+depth),wide=Math.abs(depth)
    c.fillStyle='#291b10'
    c.fillRect(left,v-ry*.075,wide,ry*.15)
    if(!wood){
      c.fillStyle='#b68a53'
      c.fillRect(left,v-ry*.052,wide,ry*.035)
      continue
    }
    // Each board keeps its own cut of grain and a broken knife highlight.
    c.drawImage(wood,(i*47)%160,(i*23)%60,110,26,left,v-ry*.066,wide,ry*.11)
    c.fillStyle=i%3?'#d9ae6ea6':'#c7b08a96'
    c.fillRect(left+wide*.06*(i%2),v-ry*.066,wide*(.62+.08*(i%4)),ry*.028)
  }
  c.restore()
}
// The smaller mills share the Kingdom wheel's timber: grain and knife strokes turn with
// the rim only (never the view through the spokes), and the wet shading stays put.
const smallFaces=new WeakMap()
// `mirror` rebuilds the face from its upper half, turned half round: use it where a
// wall or rail painted across the lower spokes would otherwise turn with them.
export function timberWheel(image,x,y,rx,ry,wood,mirror=false){
  let faces=smallFaces.get(image)
  if(!faces)smallFaces.set(image,faces=new Map())
  const key=x+','+y
  let parts=faces.get(key)
  if(!parts){
    const surface=()=>{
      const tile=document.createElement('canvas')
      tile.width=tile.height=256
      const ctx=tile.getContext('2d')
      ctx.setTransform(128,0,0,128,128,128)
      return ctx
    }
    const face=surface(),rim=surface()
    for(const [ctx,hole] of [[face,0],[rim,.68]]){
      ctx.save()
      ctx.beginPath()
      ctx.arc(0,0,1,0,2*Math.PI)
      if(hole)ctx.arc(0,0,hole,0,2*Math.PI,true)
      ctx.clip()
      if(mirror)for(const turn of [0,Math.PI]){
        ctx.save()
        ctx.rotate(turn)
        ctx.drawImage(image,x-rx,y-ry,2*rx,ry,-1,-1,2,1.02)
        ctx.restore()
      }
      else ctx.drawImage(image,x-rx,y-ry,2*rx,2*ry,-1,-1,2,2)
      ctx.restore()
    }
    impastoWheel(rim,wood)
    face.globalAlpha=.45
    face.drawImage(rim.canvas,-1,-1,2,2)
    faces.set(key,parts={face:face.canvas,wet:wetRim(surface())})
  }
  return parts
}
// `near` is a closer painting of the same mill, [image, x, y, rx, ry], used where the
// wheel is too small in this plate to carry clean spokes of its own.
// The Western mill's wheel is one painted face, shared by every view of it.
let wet
export const westernWheel=face=>face&&{face,wet:wet??=(()=>{
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const ctx=tile.getContext('2d')
  ctx.setTransform(128,0,0,128,128,128)
  return wetRim(ctx)
})()}
function smallWheel(c,image,angle,x,y,rx,ry,depth,atlas,s,id,wood,near,painted){
  paddles(c,angle,x,y,rx,ry,depth,16,wood)
  const parts=westernWheel(painted)||wood&&(near?timberWheel(...near,wood,true):timberWheel(image,x,y,rx,ry,wood))
  c.save()
  c.translate(x,y)
  c.scale(rx,ry)
  c.beginPath()
  c.arc(0,0,1,0,2*Math.PI)
  c.clip()
  c.save()
  c.rotate(angle)
  if(parts)c.drawImage(parts.face,-1,-1,2,2)
  else c.drawImage(image,x-rx,y-ry,2*rx,2*ry,-1,-1,2,2)
  rimWear(c,atlas,s,id)
  c.restore()
  if(parts)c.drawImage(parts.wet,-1,-1,2,2)
  c.restore()
  if(!(wood&&near))c.drawImage(image,x-2,y-2,4,4,x-2,y-2,4,4)
}
const wheelParts=new WeakMap()
function paintedWheel(c,image,angle,atlas,s,wood){
  let parts=wheelParts.get(image)
  if(!parts){
    const surface=()=>{
      const tile=document.createElement('canvas')
      tile.width=tile.height=256
      const ctx=tile.getContext('2d')
      ctx.translate(128,128)
      ctx.scale(128/50,128/66)
      return ctx
    }
    const rim=surface(),back=surface()
    for(const sign of [1,-1]){
      rim.save()
      rim.scale(1,sign)
      rim.beginPath()
      rim.ellipse(0,0,50,66,0,Math.PI,2*Math.PI)
      rim.ellipse(0,0,38,50,0,2*Math.PI,Math.PI,true)
      rim.closePath()
      rim.clip()
      rim.drawImage(image,1401,467,100,66,-50,-66,100,66)
      rim.restore()
    }
    // Repeat the north spoke at equal angles in the wheel's own plane.
    for(let i=0;i<12;i++){
      rim.save()
      rim.scale(1,66/50)
      rim.rotate(i*Math.PI/6)
      rim.scale(1,50/66)
      rim.drawImage(image,1448,470,5,63,-2.5,-63,5,63)
      rim.restore()
    }
    back.beginPath()
    back.ellipse(0,0,48,62,0,0,2*Math.PI)
    back.clip()
    // The original wheel is baked into the plate. Borrow the adjacent
    // shaded blocks and tailrace at native height, under the open spokes.
    // This layer never rotates. The pier and bearing are restored last.
    for(let i=0;i<4;i++){
      back.save()
      back.translate(-50+25*i+(i%2?25:0),0)
      back.scale(i%2?-1:1,1)
      back.drawImage(image,1377,467+i%2*5,25,112,0,-66,25,112)
      back.restore()
    }
    back.drawImage(image,1355,575,47,21,-50,46,100,21)
    const shadow=back.createRadialGradient(0,3,5,0,0,61)
    shadow.addColorStop(0,'#23170dd4')
    shadow.addColorStop(.56,'#190e08a0')
    shadow.addColorStop(1,'#100b06db')
    back.fillStyle=shadow
    back.fillRect(-50,-66,100,132)
    if(wood)impastoWheel(rim,wood)
    parts={back:back.canvas,rim:rim.canvas,wet:wood&&wetRim(surface())}
    wheelParts.set(image,parts)
  }
  paddles(c,angle,1446,533,50,66,26,12,wood)
  c.save()
  c.translate(-5,0)
  c.drawImage(parts.back,1401,467,100,132)
  c.save()
  c.translate(1451,533)
  c.scale(50,66)
  c.rotate(angle)
  c.drawImage(parts.rim,-1,-1,2,2)
  rimWear(c,atlas,s,'valley.mill')
  c.restore()
  // Water darkens whichever timbers are low, so this shading never turns.
  if(parts.wet)c.drawImage(parts.wet,1401,467,100,132)
  c.restore()
  c.save()
  c.clip(new Path2D('M1410 598L1419 540L1434 540Q1427 525 1444 524Q1459 513 1461 539L1467 541L1470 590L1484 590L1490 565L1508 563V603H1410Z'))
  c.drawImage(image,1408,514,102,90,1408,514,102,90)
  c.restore()
}

// Each group follows a hanging spray. The narrow blades within it have
// their own flutter and a shared gust that arrives later downstream.
const leafGroups=[
  [1225,446,32,89],[1251,461,34,86],[1289,435,31,60],[1247,391,38,60],
  [1291,370,42,54],[1339,353,49,51],[1350,425,29,41],
  [490,474,28,60],[523,460,34,47],[556,477,25,40],
  // Broad leaves against the sky, with shorter stems than the willows.
  [219,84,40,39,10],[355,78,68,46,12],[499,99,65,57,11],
  [314,108,62,44,9],[224,176,63,46,10],[249,220,49,35,12],
  [307,161,74,61,10],[319,220,110,38,11],
  [876,531,45,45,7],[1148,518,44,44,6],[1293,460,27,67],[1232,399,36,57]
]
const leafCache=new WeakMap()
const tournamentSprays=[[102,25,113,68,15],[202,8,108,91,14],[324,12,120,95,15],
  [437,16,101,72,14],[547,13,106,74,14],[665,4,100,67,14],[757,0,96,54,15],
  [85,149,88,76,11],[207,182,109,62,12],[285,181,68,65,10],[533,86,95,61,11],
  [162,121,66,58,9],[239,141,78,54,9],[320,101,81,61,10],
  [365,156,83,68,8],[467,95,70,77,10],[569,123,75,47,9],[137,202,56,65,8]]
function valleyBoughs(c,image,t,front,sprays=leafGroups){
  let groups=leafCache.get(image)
  if(!groups){
    groups=sprays.map(([x,y,w,h,step=4])=>{
      const tile=document.createElement('canvas')
      tile.width=w
      tile.height=h
      const g=tile.getContext('2d')
      g.drawImage(image,x,y,w,h,0,0,w,h)
      const pixels=g.getImageData(0,0,w,h),d=pixels.data
      // Keep only the olive and yellow leaves, excluding masonry and sky.
      for(let i=0;i<d.length;i+=4){
        const green=Math.min(d[i+1]-d[i+2]-17,d[i+1]-d[i]*.72,d[i+1]-53)
        const px=(i/4)%w,py=Math.floor(i/4/w)
        const edge=Math.min(px,w-1-px,py,h-1-py)
        const tip=Math.sin(Math.PI*((px%step)+.5)/step)
        d[i+3]*=Math.min(1,edge/9)*(.45+.55*tip)*Math.min(1,Math.max(0,green/24))
      }
      g.putImageData(pixels,0,0)
      return {x,y,w,h,step,tile}
    })
    leafCache.set(image,groups)
  }
  for(const {x,y,w,h,step,tile} of groups){
    const gust=.45+.58*front.strength+.94*front.gust(x*.48)
    const drift=Math.sin(1.57*(t-x*.48/205)+.46*Math.sin(t*.72+y))*gust
    for(let i=0;i<w;i+=step){
      const len=h
      const phase=x*.08+i*.13+y*.051
      const dx=drift*len*.082+gust*1.3*Math.sin(3.1*t+phase)
      const strip=Math.min(step,w-i)
      c.save()
      c.translate(x+i,y)
      // Carry the wave down flexible willow sprays. The top stays pinned.
      const count=len>55?3:2,dy=len/count
      let last=0
      for(let j=1;j<=count;j++){
        const u=j/count
        const tip=u*u*(dx+gust*1.9*Math.sin(t*2.2+phase-u*2))
        c.save()
        c.translate(last,(j-1)*dy)
        c.transform(1,0,(tip-last)/dy,1,0,0)
        c.drawImage(tile,i,(j-1)*dy,strip,dy,0,0,strip,dy+.15)
        c.restore()
        last=tip
      }
      c.restore()
    }
  }
}

// Native Tournament pixels. Each section traces the two edges of the
// painted cloth at a distance from its fixed attachment. Poles, rope,
// crossbars and the spectator canopy are outside the moving sections.
const tournamentPennants=[
  // Castle, pavilion, grandstand and the three eastern tents.
  [1087,5,[[0,124,136],[10,124,136],[23,129,138],[36,130,139],[52,135,143]]],
  [1282,5,[[0,21,38],[13,21,38],[30,29,39],[43,30,42],[59,36,43]]],
  [194,6,[[0,369,394],[13,371,393],[31,382,397],[48,384,400],[66,392,404]]],
  [734,2,[[0,470,478],[10,474,481],[23,479,485]]],
  [791,5,[[0,440,459],[12,444,460],[30,452,463],[45,454,466],[61,459,469]]],
  [864,3,[[0,462,478],[14,469,482],[29,475,483],[44,479,485]]],
  [951,3,[[0,470,483],[12,473,486],[27,478,486],[43,483,489]]],
  [1097,2,[[0,472,481],[12,477,483],[25,481,487]]],
  [1204,4,[[0,455,471],[13,459,471],[25,465,472],[41,471,477]]],
  [1325,2,[[0,485,496],[12,489,498],[22,492,499]]]
]
const tournamentBanners=[
  // Large hanging standards, then the alternating rail colours.
  [378,6,[[0,110,159],[85,110,159],[116,109,159],[135,109,157]]],
  [389,6,[[0,1422,1489],[71,1423,1488],[92,1427,1486],[116,1445,1467],[131,1453,1459]]],
  [610,3,[[0,642,675],[44,642,673],[74,644,671]]],
  [600,3,[[0,849,876],[42,850,875],[62,852,873]]],
  [594,2.6,[[0,983,1003],[38,983,1002],[56,984,1000]]],
  [589,2.3,[[0,1109,1128],[30,1110,1126],[51,1112,1124]]],
  [581,2,[[0,1202,1218],[30,1203,1217],[47,1205,1216]]],
  [577,1.6,[[0,1289,1302],[40,1291,1301]]]
]

// Read the fabric once. Keep a narrow margin of stationary scenery on
// either side to reveal behind a lifting edge. No full-frame pixel reads.
function clothTile(image,[anchor,amplitude,sections],hanging,sheet,rooted){
  const length=sections.at(-1)[0]
  const pad=Math.ceil(amplitude)+1
  const low=Math.min(...sections.map(p=>p[1]))-pad
  const breadth=Math.max(...sections.map(p=>p[2]))+pad-low+1
  const x=hanging?low:anchor,y=hanging?anchor:low
  const tile=document.createElement('canvas')
  const w=hanging?breadth:length
  tile.width=12*w
  const h=tile.height=hanging?length:breadth
  const g=tile.getContext('2d')
  g.drawImage(image,x,y,w,h,0,0,w,h)
  const source=g.getImageData(0,0,w,h).data
  const buffer=g.createImageData(w,h)
  const stride=hanging?4:w*4
  const rows=Array.from({length},(_,i)=>{
    const j=sections.findIndex(p=>p[0]>i)
    const [a,l,r]=sections[j-1],[b,L,R]=sections[j]
    const u=(i-a)/(b-a)
    return {base:i*(hanging?w*4:4),along:i/length,
      left:Math.round(l+(L-l)*u)-low,right:Math.round(r+(R-r)*u)-low}
  })
  const phase=x*.071+y*.037
  // Bake all twelve poses once. Borrow only fold shading from the guide
  // so its poles, colours and printed symbols never replace painted details.
  for(let frame=0;frame<12;frame++){
    const time=frame*Math.PI/6
    const out=buffer.data
    for(const {base,along:u,left,right} of rows){
      const along=rooted?(1-u)**2:u
      const wave=time-along*(rooted?.55:hanging?5.4:7.8)
      const bend=(rooted?along:along*along*(hanging?.65:1))*amplitude*(.76*Math.sin(wave)+.24*Math.sin(wave*2+phase))
      const shift=Math.floor(bend),mix=bend-shift
      // Keep folds subtle on the heavier banners. Night lighting follows.
      const fold=rooted?0:.075*along*Math.cos(wave)
      // Only the exposed sliver borrows the neighbouring background.
      // Interpolate between texels so the tips never snap a whole pixel.
      for(let j=left-pad+1;j<=right+pad-1;j++){
        const dest=base+j*stride
        const pos=j-shift
        if((j<left || j>right) && (pos<left || pos>right+1)){
          out[dest+3]=0
          continue
        }
        const a=base+Math.max(left-1,Math.min(right+1,pos))*stride
        const b=base+Math.max(left-1,Math.min(right+1,pos-1))*stride
        let light=1
        if(sheet && pos>left && pos<right){
          const v=(pos-left)/(right-left)
          const col=Math.floor((hanging?v:u)*sheet.w)
          const row=Math.floor((hanging?u:v)*sheet.h)
          const k=4*((12*row+frame)*sheet.w+col)
          const d=sheet.data
          light+=fold+along*d[k+3]/255*((d[k]+d[k+1]+d[k+2])/765-.35)*.12
        }
        for(let ch=0;ch<3;ch++)out[dest+ch]=(source[a+ch]*(1-mix)+source[b+ch]*mix)*light
        out[dest+3]=255
      }
    }
    g.putImageData(buffer,frame*w,0)
  }
  const paint=(c,t,front,worldX)=>{
    const gust=front.gust(worldX)
    const power=Math.min(1,(hanging?.42:.64)+.26*front.strength+.36*gust)
    const rate=(rooted?1.36:hanging?1.85:4.4)+.26*Math.sin(phase)
    const pose=(phase+t*rate+.45*gust+.23*Math.sin(t*.83+phase)+.12*Math.sin(t*1.7-worldX*.013))*6/Math.PI
    const i=Math.floor(pose),f=pose-i
    const alpha=c.globalAlpha
    // Blend adjacent poses over the stationary painting in calm weather.
    c.globalAlpha=alpha*power*(1-f)/(1-power*f)
    c.drawImage(tile,i%12*w,0,w,h,x,y,w,h)
    c.globalAlpha=alpha*power*f
    c.drawImage(tile,(i+1)%12*w,0,w,h,x,y,w,h)
    c.globalAlpha=alpha
  }
  const edge=side=>sections.map(q=>hanging?[q[side]-x,anchor+q[0]-y]:[anchor+q[0]-x,q[side]-y])
  paint.cloth={tile,x,y,w,h,outline:[...edge(1),...edge(2).reverse()]}
  // A faded or torn cloth replaces the painted one, so it covers it completely.
  paint.worn=(c,t,front,worldX,art,materials)=>{
    const back=art.back
    if(back)c.drawImage(back.image??materials,...back.cell,x-back.left,y-back.top,back.cell[2],back.cell[3])
    if(!art.frames)return
    const pose=(phase+t*(hanging?1.85:4.4)+.45*front.gust(worldX))*6/Math.PI
    const i=Math.floor(pose),alpha=c.globalAlpha
    c.drawImage(art.frames,i%12*w,0,w,h,x,y,w,h)
    c.globalAlpha=alpha*(pose-i)
    c.drawImage(art.frames,(i+1)%12*w,0,w,h,x,y,w,h)
    c.globalAlpha=alpha
  }
  return paint
}

// Native painting coordinates. Each section follows a free edge away
// from the pole or crossbar. Foliage is measured from tip down to root.
function valleyPennant(x,y,w,h,drop,blue=false){
  return [x,Math.min(2.4,w*.075),[[0,y,y+h],[w*.43,y+drop*.45,y+h+drop*.5],
    [w,y+drop,y+drop+h*.54]],blue?'blue':'red']
}
function valleyTip(x,y,r,h,lean=0){
  return [y,Math.min(2.6,h*.031),[[0,x-1,x+1],[h*.48,x+lean*.48-r*.74,x+lean*.48+r*.74],
    [h,x+lean-r,x+lean+r]]]
}
const valleyFabric={
  panorama:{
    flags:[[1662,133,12,3,2],[1604,155,11,3,1],[1719,152,11,3,2],[1791,274,12,3,1]].map(a=>valleyPennant(...a)),
    banners:[[280,1,[[0,1757,1766],[24,1757,1765]]]],
    tips:[[1791,191,4,38],[1822,199,5,37],[1559,190,4,39]].map(a=>valleyTip(...a))
  },
  kingdom:{
    flags:[[1236,123,25,9,7,true],[1393,56,27,10,11,true],[1537,131,24,8,9],
      [1107,197,15,6,6],[769,396,16,6,6],[795,393,20,8,7,true],
      [898,407,13,5,4],[919,406,12,5,3],[1111,383,14,6,3],[1139,378,23,8,7]].map(a=>valleyPennant(...a)),
    banners:[
      [191,2,[[0,1376,1401],[51,1376,1402],[63,1388,1391]]],
      [415,1.7,[[0,665,680],[43,665,680]]],
      [396,1.7,[[0,836,851],[46,836,851]]],
      [397,2,[[0,1008,1026],[56,1008,1026]]],
      [393,2,[[0,1074,1091],[54,1074,1091]]],
      [518,2.2,[[0,1043,1069],[42,1044,1069],[56,1055,1059]]]
    ],
    tips:[[1067,216,6,50],[1080,205,6,55],[1121,180,6,57],[1139,178,7,61],
      [714,679,3,63,-20],[732,695,3,66,-18],[768,710,3,57,8],
      [813,679,3,82,-22],[836,697,3,69,-27]].map(a=>valleyTip(...a))
  },
  tournament:{
    flags:tournamentPennants,banners:tournamentBanners,
    tips:[[904,267,6,39],[965,256,7,42]].map(a=>valleyTip(...a))
  }
}

// Thin scallops and hanging panels. Keep every attachment row stationary.
const pavilionCloth={
  panorama:[[298,1790,1798,17],[298,1857,1865,18]],
  kingdom:[[458,738,751,32],[458,772,786,28],[458,795,801,26],
    [445,887,893,19],[441,1102,1110,22],[440,1146,1155,22]],
  tournament:[[533,178,235,70,22],[538,113,130,61],[537,296,318,59],
    [518,664,723,14],[517,737,786,15],[517,815,857,13],[517,875,939,14],
    [517,959,1006,13],[542,1050,1067,34],[542,1102,1118,32],
    [536,1161,1181,38],[536,1229,1246,39],[548,1296,1307,24],[548,1339,1351,24]]
}
const valleyTileCache=new WeakMap()
function valleyTiles(c,image,place,s,front,width,folds,offset,span,materials,eastern){
  const t=s.seconds
  const scale=width/image.width
  if(place==='panorama' && offset+span<1530*scale)return
  let tiles=valleyTileCache.get(image)
  if(!tiles){
    const {flags,banners,tips}=valleyFabric[place]
    tiles=[]
    function add(spec,hanging,rooted=false,owner,cloth){
      const [anchor,,sections,key]=spec
      const left=hanging?Math.min(...sections.map(a=>a[1])):anchor
      const right=hanging?Math.max(...sections.map(a=>a[2])):anchor+sections.at(-1)[0]
      const sheet=rooted?null:folds[key||(hanging?'lion':'red')]
      tiles.push({left:(left-5)*scale,right:(right+5)*scale,rooted,hanging,owner,key:cloth,worn:{},
        bake:()=>clothTile(image,spec,hanging,sheet,rooted)})
    }
    const owners=bannerOwners[place]??{}
    const owner=(list,i)=>typeof list==='string'?list:list?.[i]
    flags.forEach((flag,i)=>add(flag,false,false,owner(owners.flags,i),place+'.flag'+i))
    banners.forEach((banner,i)=>add(banner,true,false,owner(owners.banners,i),place+'.banner'+i))
    for(const tip of tips)add(tip,true,true)
    for(const [y,l,r,h,taper=0] of pavilionCloth[place]){
      add([y,Math.min(2.7,h*.067),[[0,l,r],[h,l+taper,r-taper]],'curtain'],true)
    }
    valleyTileCache.set(image,tiles)
  }
  c.save()
  c.scale(scale,450/image.height)
  const clock=t
  for(const tile of tiles){
    if(tile.right<offset || tile.left>offset+span || (span>800 && tile.rooted))continue
    tile.paint??=tile.bake()
    const state=materials&&tile.owner&&structureArt.active&&s.buildings?bannerState(s,tile.owner,tile.key):'intact'
    if(state==='intact'||state==='renewed')tile.paint(c,clock,front,tile.left)
    else{
      const art=tile.worn[state]!==undefined?tile.worn[state]
        :tile.worn[state]=bannerArt(tile.paint.cloth,image,state,tile.hanging,materials,tile.key,eastern)
      if(art)tile.paint.worn(c,clock,front,tile.left,art,materials)
      else tile.paint(c,clock,front,tile.left)
    }
  }
  c.restore()
}

// Match shedding to the moving crowns in the native painting survey.
function valleySeasons(c,groups,s,front){
  const env=s.environment
  if(!env)return
  const t=s.seconds,gold=env.oak.gold,flower=env.thorn.flower
  const frost=env.valley?.frost??0
  if(Math.max(gold,flower,frost)<.025)return
  c.save()
  for(let i=0;i<36;i++){
    const [x,y,w,h]=groups[i%groups.length]
    const phase=i*7.314
    const px=x+w*(.5+.35*Math.sin(phase)),py=y+h*(.5+.3*Math.cos(phase))
    const wind=front.gust(px*.48)
    c.fillStyle=frost>gold&&frost>flower?'#e3eef3':gold>flower?(i%2?'#e6a343':'#c36926'):'#ffe6cd'
    c.globalAlpha=.64*Math.max(frost,gold,flower)
    c.fillRect(px+wind,py,4,2)
    if(i>=16||Math.max(gold,flower)<.04)continue
    const u=(t*(.12+.017*Math.sin(phase))+i*.618)%1
    c.globalAlpha=.85*Math.max(gold,flower)*Math.sin(Math.PI*u)
    c.beginPath()
    c.ellipse(px+u*(42+18*front.strength)+14*Math.sin(phase+u*12),py+u*205,
      3.7,1.5+.95*Math.sin(t*5+i),phase+u*9,0,Math.PI*2)
    c.fill()
  }
  c.restore()
}
