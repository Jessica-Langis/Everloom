import {mistBrush} from './canopy.mjs'
import {cloudCells} from '../art/atmosphere/clouds.mjs'
import {skyHash} from './night.mjs'
import {clothInterior} from './tapestry.mjs'
import {waterPatches} from './water.mjs'

// Survey in 800 x 450. The luminous washes pick out ridges facing the sky.
// Each endpoint receives its own light before the camera composites a trip.
const nightSurveys=[
  {sky:'M24 30H506L395 74L188 108L24 128Z',disc:[87,60,9],horizon:121,
    pools:[[184,117,222,48],[528,214,239,52],[338,263,80,44],[484,344,255,44]],
    fog:[[224,162,160],[464,232,145],[156,277,92]],
    channels:[[62,207,60,6],[73,259,49,5],[169,181,27,4],[294,147,34,5],[68,336,57,12]]},
  {sky:'M0 0H428L370 31L196 64L155 81L0 88Z',disc:[81,31,11],horizon:84,
    pools:[[219,75,190,44],[334,170,111,54],[594,137,218,56],[542,355,242,50]],
    fog:[[167,142,165],[134,274,122],[552,182,161]],
    channels:[[81,350,49,14],[94,272,46,7],[130,247,45,6],[54,207,55,6]]},
  {sky:'M112 128L175 116L245 104L259 78L325 74L272 144L125 144Z',disc:[263,109,12],horizon:145,
    pools:[[205,154,112,44],[436,132,154,66],[328,212,56,51],[544,218,88,55],[398,307,281,42]],
    fog:[[178,272,99],[492,284,140],[632,337,99]],flies:[[174,297],[538,280],[647,374],[329,351]]},
  {horizon:182,pools:[[464,133,154,104],[513,208,86,65],[230,322,139,38],[663,209,98,36],[121,376,150,37]],
    fog:[[474,178,110],[521,268,147],[332,257,86]],flies:[[156,318],[321,309],[614,238],[374,195]]}
]
// Local ridge, moss, roof and bank highlights in the same survey space.
const silverBanks=[
  [[343,196,156,19,-.21],[581,285,171,32,-.28],[255,330,127,21,-.17]],
  [[550,199,136,28,-.18],[363,266,113,27,-.16],[594,345,224,36,-.21]],
  [[376,136,101,36,-.35],[221,252,94,40,0],[400,315,235,25,-.08],[100,370,97,31,.1]],
  [[156,221,121,33,.29],[309,246,85,24,-.21],[484,226,88,34,0],[655,271,98,29,-.33],[228,340,165,47,.12]]
]
// Artwork coordinates share the camera transform with every moving layer.
const valleyLight={
  panorama:{sky:'M0 -160H1350V26L946 31L790 51L765 45L752 39L745 32L732 24L718 22L703 28L695 36L680 33L665 36L655 43L640 49L620 39L605 34L592 37L585 42L410 86L270 99L0 126Z',
    disc:[221,62,10],sun:162,horizon:108,pools:[[176,144,175,34],[621,224,224,55],[1047,112,119,50],[1055,316,159,38]],
    banks:[[506,249,170,23,-.26],[727,340,203,24,.12],[1052,120,90,20,-.04]],fog:[[336,171,145],[920,187,140],[1093,306,103]],
    // Assignment 7A: mill meadow, central meadow, lake shore and woodland edge.
    flies:[[262,318],[690,338],[1010,352],[1262,300]]},
  kingdom:{sky:'M182 65L298 80L392 22H553L568 83L425 59L331 87Z',
    disc:[468,57,10],sun:440,horizon:94,pools:[[374,86,170,38],[620,102,140,57],[455,218,138,36],[511,330,174,48]],
    banks:[[607,130,119,20,-.26],[487,255,114,16,-.08],[547,375,143,19,.1]],
    fog:[[309,157,139],[534,299,113]],flies:[[206,338],[315,354],[628,311],[383,216]]},
  tournament:{sky:'M329 81L433 1H599L585 66L494 93L402 77Z',
    disc:[480,53,11],sun:442,horizon:107,pools:[[329,116,166,37],[597,92,120,60],[327,311,204,44]],
    banks:[[549,166,146,23,-.24],[443,326,170,22,-.14]],fog:[[286,195,139]],flies:[[148,271],[361,372],[577,348],[696,279]]}
}
// Landscape lighting stays independent of the woven frame palette.
function nightWash(c,shade,horizon,scatter,x=0,width=800){
  const stops=scatter
    ? [[0,'#03091c'],[horizon,'#101c32'],[horizon+83,'#050b19'],[450,'#030710']]
    : [[0,'#142750'],[horizon,'#466592'],[horizon+65,'#354e70'],[450,'#2b4053']]
  const g=c.createLinearGradient(0,0,0,450)
  for(const [y,color] of stops)g.addColorStop(y/450,color)
  c.globalCompositeOperation=scatter?'lighter':'multiply'
  c.globalAlpha=shade
  c.fillStyle=g
  c.fillRect(x,width>800?-160:0,width,width>800?800:450)
}

export function paintNight(c,v,s,place,offset=0){
  const k=s.sky
  if(!k||!k.shade||!Number.isInteger(v)||s.isolate||s.tapestryLayer||s.coastLayer)return
  const map=valleyLight[place]??nightSurveys[v],t=s.seconds
  const {moon,shade,night,amber,clear,arc}=k
  const sin=Math.sin,pi=Math.PI,r=i=>skyHash(s.seed,i)
  const warmth=amber*(.58+.42*clear)
  const xMoon=(map.disc?.[0]??515)+arc*(v===2?4:9)
  c.save()
  if(!place)c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
  c.translate(-offset,0)
  if(!v && !place){
    moonlitHem(c,k)
    clothInterior(c)
  }
  function glow(x,y,w,h,color,a,angle=0){
    if(a<.002)return
    c.save()
    c.translate(x,y)
    if(angle)c.rotate(angle)
    c.scale(w,h)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color)
    g.addColorStop(1,color+'00')
    c.fillStyle=g
    c.globalAlpha=Math.min(1,a)
    c.fillRect(-1,-1,2,2)
    c.restore()
  }
  function mote(x,y,size,color,a){
    c.globalAlpha=Math.min(1,a)
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,size,0,2*pi)
    c.fill()
  }
  // Open the midtones with the original paint underneath. Lighten the
  // pigments on facing slopes before adding any atmospheric scatter.
  nightWash(c,shade,map.horizon,false,offset,place==='panorama'?1350:800)
  // Dodge follows the brightness of the source, retaining leaf veins,
  // stones and dark gaps rather than laying a flat veil over them.
  if(moon){
    c.globalCompositeOperation='color-dodge'
    for(const [x,y,w,h] of map.pools)
      glow(x,y,w,h,'#a3b4d8',.34*moon,-.10)
    for(const [x,y,w,h,angle] of map.banks??silverBanks[v])
      glow(x,y,w*1.15,h*1.48,'#c3c8db',.42*moon,angle)
  }
  nightWash(c,shade,map.horizon,true,offset,place==='panorama'?1350:800)
  const sun=map.sun??[98,85,219,488][v]
  glow(sun,map.horizon,450,105,'#ff7236',warmth*.58)
  glow(sun,map.horizon-8,113,32,'#ffbc65',warmth*.63)
  for(const [x,y,w,h] of map.pools){
    glow(x,y,w,h,'#adcbd9',.071*moon+.025*shade)
    glow(x,y,w,h,'#ff9c47',warmth*.19)
  }
  if(map.sky&&night){
    const y=map.disc[1]+arc*arc*.65,R=map.disc[2]
    glow(xMoon,y,R*6,R*5,'#91b8e2',moon*night*.39)
    glow(xMoon,y,R*2,R*2,'#c8eeff',moon*night*.69)
    if(k.halo>0){
      // Not clipped to the surveyed sky: that hand-cut outline left straight
      // seams across the ring. Dodging follows the paint beneath, so the ring
      // shows on open sky and all but vanishes over dark leaves.
      const ring=c.createRadialGradient(xMoon,y,R*2.4,xMoon,y,R*4.4)
      ring.addColorStop(0,"#c5edff00")
      ring.addColorStop(.55,"#dfebff")
      ring.addColorStop(1,"#94baff00")
      c.save()
      c.globalCompositeOperation='color-dodge'
      c.fillStyle=ring
      c.globalAlpha=.3*k.halo*night*moon
      c.fillRect(xMoon-5*R,y-5*R,10*R,10*R)
      c.restore()
    }
    // Sea and ridge haze under the moon, also free of the sky outline.
    c.save()
    c.globalCompositeOperation='color-dodge'
    glow(xMoon,map.horizon,178,28,'#a5bada',.2*moon+.1*night*k.mist)
    c.restore()
    c.save()
    c.clip(skyClips.get(map)??new Path2D(map.sky))
    const top=v===0&&!place?30:0
    const range=place==='panorama'?260:132
    for(let i=0;i<330;i++){
      const x=(place==='panorama'?1350:place?800:500)*r(i+5),y=(range===260?-130:top)+range*r(i+442)
      const shine=r(i+935)**3*(1-.54*Math.max(0,y/map.horizon)**2)
      const a=night*clear*(.14+.83*shine)*(.85+.15*sin(i+t*(.6+r(i))))
      if(a<.045)continue
      mote(x,y,.21+.49*shine,i%4?'#c8ddff':'#ffe4be',a)
      if(shine>.89)glow(x,y,3,3,'#92bbff',a*.45)
    }
    if(v<2){
      if(k.aurora>.001)for(let i=0;i<190;i++){
        const u=i/190,x=96+298*u,y=top+38+10*sin(8*u+t*.08)+4*sin(23*u+t*.12)-32*u
        const a=k.aurora*sin(pi*u)*(.5+.32*sin(i*.31+t*.11)+.18*sin(i*2))
        glow(x,y,8,32+9*sin(i*.09+t*.09),'#31eda4',a*.145,.23)
        glow(x+3,y-17,6,25,'#7561df',a*.09,.23)
      }
      for(const [period,gain] of [[179,night*clear],[4.7,k.shower]]){
        const slot=Math.floor(t/period),u=(t%period-r(slot)*(.95*period-1))/.87
        if(u<=0||u>=1||!gain)continue
        const x=60+182*r(slot+32)+u*69,y=top+5+17*r(slot+89)+u*27
        const tail=c.createLinearGradient(x-41,y-16,x,y)
        tail.addColorStop(0,'#accfff00')
        tail.addColorStop(1,'#e8fcff')
        c.globalAlpha=gain*sin(pi*u)
        c.lineWidth=.86
        c.strokeStyle=tail
        c.beginPath()
        c.moveTo(x-41,y-16)
        c.lineTo(x,y)
        c.stroke()
        glow(x,y,4,4,'#bfeaff',gain*sin(pi*u))
      }
    }
    // Project the terminator along the unlit hemisphere.
    c.translate(xMoon,y)
    c.scale(k.phase<.5?1:-1,1)
    c.beginPath()
    c.arc(0,0,R,-pi/2,pi/2)
    const q=1-2*k.lit
    c.ellipse(0,0,Math.abs(q)*R,R,0,pi/2,-pi/2,q>0)
    c.fillStyle='#fff6db'
    c.globalAlpha=k.altitude*clear*night
    c.fill()
    c.restore()
  }
  if(v===3){
    for(const [x,w] of [[419,10],[438,26],[493,16],[515,6],[546,28]])
      glow(x,134,w,151,'#bad6e9',moon*(.082+.026*sin(t*.15+x)),.37)
    glow(186,319,124,42,'#9eb669',moon*.074)
  }
  for(const [x,y,w] of map.fog){
    for(let j=0;j<6;j++){
      const drift=sin(t*.024+j*9+x)
      glow(x+w*(j/6-.44+.16*drift),y+5*sin(j+t*.085),w*.65,6+7*r(j+x),
        '#b4c8d0',(.065*k.mist+.16*k.veil)*(.7+.3*drift),-.035)
    }
  }
  // Silver catches only at the existing water stamps. Match the period
  // and phase of breaking crests so plankton flares with the disturbance.
  function water(name,scale){
    const list=name==='channels'?map.channels:waterPatches[name]
    list.forEach((patch,i)=>{
      const [row,X,Y,W,H]=name==='channels'?[3,...patch]:patch
      const x=X*scale,y=Y*scale,w=W*scale,h=H*scale
      const phase=i*2.39+row
      const crest=sin(pi*(t/((row===1?4.9:5.8)*(1+.17*sin(phase)))+phase))**2
      const foam=v===1&&(row===1||row===2)?k.plankton*crest:0
      const centre=name==='puddle'?750:xMoon+3.4*sin(y*.26+t*.76)+1.6*sin(y*.58-t*1.2)
      const beam=Math.exp(-(((x-centre)/(v<2?33:42))**2))
      const a=moon*(.18+.72*beam+(row>=5?.32:0))
      glow(x,y,w*.74,h*.85,'#adcadd',a*(.23+.09*crest))
      glow(x,y,w*.77,h*1.44,'#08fcee',foam*.67)
      glow(x,y,w*.6,h*.7,'#ff9648',warmth*.28)
      for(let j=0;j<12;j++){
        const id=23*i+j,cycle=t*(.55+r(id+72))+id*9
        const dx=(r(id+31)-.5)*.78+(.039+.044*s.wind)*sin(cycle)
        c.globalAlpha=Math.min(1,(a+foam+.21*warmth)*(.5+.5*sin(cycle))**2)
        c.fillStyle=j%3?'#d6edff':'#fff4d7'
        c.fillRect(x+w*dx,y+h*(r(id+77)-.5)*.74,w*(.024+.14*r(id)),.38+.48*r(id+77))
      }
    })
  }
  if(place)water(place,1)
  else if(v<2){
    water(v?'coast':'cloth',800/1672)
    water('channels',1)
  }else if(v===2){
    water('puddle',1)
    water('horizon',1)
  }else{
    water('creek',800/1671)
    water('pond',800/1671)
  }
  if(k.flies&&map.flies)for(let i=0;i<48;i++){
    const [x,y]=map.flies[i%4]
    const u=t*(.29+.36*r(i))+i*67
    const pulse=k.flies*Math.max(0,sin(u*1.67+.7*sin(.54*u)))**2
    if(pulse<.012)continue
    const px=x+118*(r(i+340)-.5)+12*sin(u)+5*sin(2.26*u)
    const py=y+59*(r(i+778)-.5)+6*sin(1.4*u)+2*sin(u*3.08)
    const size=.62+.69*r(i+182)
    glow(px,py,10*size,10*size,'#b5f021',pulse*.35)
    glow(px,py,3*size,3*size,'#ffdf37',pulse*.89)
    mote(px,py,size,'#fffd9e',pulse)
  }
  c.restore()
}

// Shared thread colours. The colour blend preserves the luminance of
// each stitch and retains a fraction of the original heraldic pigments.
const threadPalette={
  forest:'#18392b',emerald:'#030e0b',sage:'#575852',olive:'#454934',
  silver:'#a6afa7',gold:'#bc843e',dayGold:'#dfaa4e',
  ancientSpring:{upper:'#788848',lower:'#43968b',thread:'#d5b46b',shadow:'#345750'},
  sunkenSanctuary:{upper:'#175965',lower:'#24598a',thread:'#75aa92',shadow:'#143b52'},
  dye:.74,moonGain:.19,amberGain:.14
}

export function shadeThread(c,k,v,place){
  const p=threadPalette
  const {horizon}=valleyLight[place]??nightSurveys[v]
  function coat(mode,paint,amount){
    c.globalCompositeOperation=mode
    c.globalAlpha=amount
    c.fillStyle=paint
    c.fillRect(0,0,800,450)
  }
  const water=p[place]
  if(water){
    // Keep the two submerged textiles in their own hues through the night.
    const dye=c.createLinearGradient(0,0,0,450)
    dye.addColorStop(0,water.upper)
    dye.addColorStop(1,water.lower)
    coat('color',dye,.93)
    coat('multiply',water.shadow,.76*k.shade)
    coat('color-dodge',water.thread,.19*(1-k.shade)+.12*k.moon)
    return
  }
  // Lift the muted base threads in daylight. At full shade the original
  // emerald treatment receives exactly the same source pixels as before.
  const day=1-k.shade
  coat('color',p.dayGold,.79*day)
  coat('screen',p.gold,.19*day)
  const silk=c.createLinearGradient(0,0,0,450)
  silk.addColorStop(0,p.sage)
  silk.addColorStop(1,p.olive)
  coat('color',p.forest,p.dye*k.shade)
  coat('multiply',silk,k.shade)
  coat('screen',p.emerald,k.shade)
  // Reflect light on raised embroidery without a glow in the shadows.
  const metal=c.createLinearGradient(0,0,0,450)
  metal.addColorStop(0,p.silver)
  metal.addColorStop(1,p.olive)
  coat('color-dodge',metal,p.moonGain*k.moon)
  // Only the cached thread layer receives the glancing light.
  const gleam=c.createLinearGradient(0,0,800,180)
  gleam.addColorStop(0,'#b4c6df00')
  gleam.addColorStop(.26,'#dac9a2')
  gleam.addColorStop(.53,'#c3d5ea00')
  gleam.addColorStop(.88,'#b4c6df')
  gleam.addColorStop(1,'#b4c6df00')
  coat('color-dodge',gleam,.095*k.moon+.08*k.amber)
  const sunset=c.createLinearGradient(0,0,0,450)
  sunset.addColorStop(0,p.gold+'00')
  sunset.addColorStop(horizon/450,p.gold)
  sunset.addColorStop(1,p.gold+'00')
  coat('color-dodge',sunset,p.amberGain*k.amber*(.58+.42*k.clear))
}

function moonlitHem(c,k){
  c.save()
  c.beginPath()
  c.rect(0,0,800,450)
  c.roundRect(34*2/3,44*2/3,1132*2/3,587*2/3,9)
  c.clip('evenodd')
  shadeThread(c,k,0)
  c.restore()
}

const skyClips=new Map()
let vaporTiles
// Recover illuminated cloud edges from blue sky once at native resolution.
// Survey positions are relative to the 850-wide reference.
function vaporTile(image,x,y,w,h){
  const tile=document.createElement('canvas')
  tile.width=w*2
  tile.height=h*2
  const g=tile.getContext('2d'),scale=image.width/850
  g.drawImage(image,x*scale,y*scale,w*scale,h*scale,0,0,w*2,h*2)
  const pixels=g.getImageData(0,0,w*2,h*2),d=pixels.data
  for(let p=0;p<d.length;p+=4){
    const u=(p/4%(2*w)-w)/w,v=(Math.floor(p/(8*w))-h)/h
    const rim=Math.max(0,Math.min(1,(1-u*u-v*v)*3))
    d[p+3]=255*rim*Math.max(0,Math.min(1,(d[p]-d[p+2]+76)/79,(d[p]-80)/100))
  }
  g.putImageData(pixels,0,0)
  return tile
}
// 10G.4D. Prepared impasto cloud sprites (art/atmosphere/clouds.webp) replace the vapor tiles cut
// from the western sky strip. Drift, fade, weather darkening and sky clipping are unchanged.
// Set `impastoClouds.active=false` (or leave the atlas unregistered) to return to the original tiles.
export const impastoClouds={active:true}
let cloudAtlas=null,warmAtlas=null,warmStep=-1
export function useCloudAtlas(image){cloudAtlas=image;warmAtlas=null;warmStep=-1}
// 10G.12. Sunrise and sunset clouds from the existing sprites: one extra
// atlas-sized canvas, re-tinted only when the quantised amber light changes
// (a handful of times per dusk). Warm gold on the lit faces, rose and lavender
// beneath. No new artwork and no extra pass.
function warmClouds(amber){
  const step=Math.round(Math.min(1,amber)*4)
  if(step<1)return cloudAtlas
  if(step!==warmStep||!warmAtlas){
    warmAtlas??=document.createElement('canvas')
    warmAtlas.width=cloudAtlas.width;warmAtlas.height=cloudAtlas.height
    const g=warmAtlas.getContext('2d'),k=step/4
    g.drawImage(cloudAtlas,0,0)
    g.globalCompositeOperation='source-atop'
    g.globalAlpha=.42*k;g.fillStyle='#ffc678';g.fillRect(0,0,warmAtlas.width,warmAtlas.height)
    // Lavender-rose undersides: a fine vertical grade inside each cell.
    for(const set of [cloudCells.near,cloudCells.far])for(const [x,y,w,h] of set){
      const grade=g.createLinearGradient(0,y,0,y+h)
      grade.addColorStop(.35,'#d8849a00');grade.addColorStop(1,'#9a7ac4')
      g.globalAlpha=.34*k;g.fillStyle=grade;g.fillRect(x,y,w,h)
    }
    g.globalCompositeOperation='source-over';g.globalAlpha=1
    warmStep=step
  }
  return warmAtlas
}
// The yard's sky is a small opening between the oak and the roof. A hard path
// clip cut drifting sprites into a flat blue patch there, so they pass through a
// feathered matte and only ever lighten the painted sky in fair weather.
// Where a painted sky opening is small, its outline is cut by hand, so clouds pass
// through a feathered matte and only ever lighten the sky beneath in fair weather.
// Each box is survey units [x, y, width, height]: the opening and its feather only.
const softBoxes={yard:[88,48,317/1.2,120],tournament:[310,0,310,120]}
const softSkies={}
function softSky(key,path){
  if(softSkies[key])return softSkies[key]
  const box=softBoxes[key]
  const surface=()=>{
    const canvas=document.createElement('canvas')
    canvas.width=Math.round(box[2]*1.2);canvas.height=Math.round(box[3]*1.2)
    return canvas
  }
  const layer=surface(),matte=surface(),g=matte.getContext('2d')
  g.setTransform(1.2,0,0,1.2,-box[0]*1.2,-box[1]*1.2)
  g.filter='blur(11px)'
  g.fill(path)
  return softSkies[key]={layer,matte,box}
}
export function driftingClouds(c,v,s,image,place,width=800,offset=0,span=800){
  const map=valleyLight[place]??nightSurveys[v]
  if(!map?.sky)return
  vaporTiles??=[[12,3,205,94],[399,64,116,57],[474,33,208,138],[677,85,173,79],
    [143,52,144,79],[259,9,193,73],[271,120,146,68]].map(box=>vaporTile(image,...box))
  if(!skyClips.has(map))skyClips.set(map,new Path2D(map.sky))
  c.save()
  const key=v===2&&!place?'yard':place==='tournament'?place:null
  const soft=key&&softSky(key,skyClips.get(map)),target=c
  if(!soft)c.clip(skyClips.get(map))
  else{
    c.save();c.clip(skyClips.get(map));weatherLight(c,s.sky,map);c.restore()
    c=soft.layer.getContext('2d')
    const [bx,by]=soft.box
    c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,soft.layer.width,soft.layer.height);c.setTransform(1.2,0,0,1.2,-bx*1.2,-by*1.2)
  }
  if(!soft)weatherLight(c,s.sky,map)
  const t=s.seconds,wide=place==='panorama'
  const atlas=cloudAtlas&&impastoClouds.active?warmClouds(s.sky?.amber??0):null
  const storm=Math.min(1,(s.rain??0)+.75*((s.inland?s.environment?.valley:s.environment)?.approach??0))
  const left=place==='tournament'?305:place==='kingdom'?164:v===2?96:0
  const extent=wide?width:place?304:v===2?246:438
  for(let i=0;i<(wide?15:7);i++){
    // Widen the high bank about its existing centre. Keep the path
    // and cycle independent of zoom, including at long elapsed times.
    const high=wide&&i>=7?Math.max(0,(span-800)/550):0
    const far=i%3===1,travel=(far?84:148)+i*53%76
    const w=travel*(1+high*(far?.32:.53)),h=w*(.19+.045*(i%4))
    const cycle=(t*((far?1.7:3.6)+i*.23)+i*313)/(extent+travel)
    const u=cycle%1,x=left+u*(extent+travel)-travel-(w-travel)*.5
    if(x+w<offset||x>offset+span)continue
    const y=(wide&&i>=7?-34-((i*43)%108):map.horizon*(far?.66:.13+.09*(i%5)))-h*.5+4*Math.sin(t*.09+i)
    const fade=Math.min(1,u*9,(1-u)*9)*(.78+.22*Math.sin(t*.13+3*i))
    c.globalAlpha=fade*((far?.39:.69)+storm*.12+high*.15)
    let dy=y,dh=h
    if(cloudAtlas&&impastoClouds.active){
      const set=far?cloudCells.far:cloudCells.near,[sx,sy,sw,sh]=set[(i+Math.floor(cycle)*3)%set.length]
      dh=w*sh/sw
      dy=y+h*.5-dh*.5
      c.drawImage(atlas,sx,sy,sw,sh,x,dy,w,dh)
    }else c.drawImage(vaporTiles[(i+Math.floor(cycle)*3)%7],x,y,w,h)
    if(storm>.01){
      c.globalAlpha=storm*fade*.68
      c.globalCompositeOperation='multiply'
      c.drawImage(mistBrush(i%4),x,dy+dh*.25,w,dh)
      c.globalCompositeOperation='source-over'
    }
  }
  if(soft){
    c.globalAlpha=1
    c.globalCompositeOperation='destination-in'
    c.setTransform(1,0,0,1,0,0)
    c.drawImage(soft.matte,0,0)
    c.restore()
    target.globalCompositeOperation=storm>.01?'source-over':'lighten'
    target.drawImage(soft.layer,...soft.box)
  }
  target.restore()
}

// Event envelopes arrive with the observed sky. No local event clock.
const bowColors=['#ff8260','#ffbb63','#f6ea8e','#95d880','#79cbea','#8681da']
function weatherLight(c,k,map){
  if(!k)return
  const [x,y]=map.disc
  if(k.rainbow>0){
    c.save()
    c.translate(x,map.horizon+18)
    for(let j=0;j<(k.doubleRainbow?2:1);j++){
      c.globalAlpha=k.rainbow*(j?.08:.19)
      c.lineWidth=2.5
      for(let i=0;i<6;i++){
        c.strokeStyle=bowColors[j?5-i:i]
        c.beginPath()
        c.arc(0,0,77+22*j-i*2.2,Math.PI,Math.PI*2)
        c.stroke()
      }
    }
    c.restore()
  }
  if(k.lightning>0){
    c.save()
    c.translate(x+22,y-14)
    c.globalAlpha=.85*k.lightning
    c.strokeStyle='#efeaff'
    c.lineWidth=1
    c.beginPath()
    c.moveTo(0,0)
    c.lineTo(-6,11)
    c.lineTo(-2,10)
    c.lineTo(-10,23)
    c.lineTo(-7,21)
    c.lineTo(-16,39)
    c.stroke()
    c.restore()
  }
}
