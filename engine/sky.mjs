// One sky system for every painting that shows open sky. Cloud artwork comes only
// from the impasto collection atlas (reference/clouds). Each painting's baked
// clouds are covered once, at build or module load, by a clear wash sampled from its own blue
// (art/atmosphere/sky-*.webp, alpha = the hand-surveyed sky). Runtime clouds are
// drawn through that same alpha, so they cannot spill onto ridges or leaves.
import {cloudCells} from '../art/atmosphere/clouds.mjs'

// Painting size, open sky [left, top, right, horizon] and row density, all in
// painting pixels. `over` extends a sky above its painting for zoomed cameras.
export const skies={
  coast:{size:[1672,941],area:[45,58,1625,268],count:4},
  survey:{size:[1672,941],area:[0,0,1672,180],count:4},
  panorama:{size:[2172,724],area:[0,0,2172,175],count:5,over:258,grow:1.02},
  kingdom:{size:[1672,941],area:[200,0,1672,230],count:4},
  tournament:{size:[1672,941],area:[200,0,1672,250],count:4},
  yard:{size:[1672,941],area:[120,0,1450,310],count:3},
  shore:{size:[1672,941],area:[380,0,1672,268],count:4,grade:['#3b4264',.34]}
}
// Which wash covers which painting.
export const washes={
  coast:'skyCoast',fold:'skyFold',autumn:'skyAutumn',winter:'skyWinter',spring:'skySpring',
  panorama:'skyPanorama',whole:'skyWhole',easternPaint:'skyPanorama',westernPaint:'skyPanorama',
  kingdom:'skyKingdom',tournament:'skyTournament',tournamentOriginal:'skyTournament',
  yard:'skyYard',hsHomestead:'skyYard',hsLeft:'skyYard',shoreOriginal:'skyShore',shorelineApproach:'skyShore'
}

// The eastern half takes its blue from the same wash as the western half, at
// the western painting's width, so no tint step splits the sky where they meet.
export const washOffsets={easternPaint:[1288,0],hsLeft:[422,51]}

// Cover a painting's baked sky. Returns a canvas that stands in for the image.
export function cleanSky(image,wash,from=0,top=0){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.naturalWidth=image.width
  canvas.height=canvas.naturalHeight=image.height
  const g=canvas.getContext('2d',{willReadFrequently:false})
  g.drawImage(image,0,0)
  // source-atop keeps a cut-out painting's own transparency.
  g.globalCompositeOperation='source-atop'
  g.drawImage(wash,-from,-top)
  g.globalCompositeOperation='source-over'
  return canvas
}
export function cleanPaintings(paintings){
  for(const [name,wash] of Object.entries(washes))
    if(paintings[name]&&paintings[wash])
      paintings[name]=cleanSky(paintings[name],paintings[wash],...(washOffsets[name]??[]))
}

// Height rows of one sky: high wisps, the main cumulus, scattered small cloud and
// distant banks. `wide` is a formation's width in units of sky height.
const skyPick=(kind,...which)=>which.map(i=>cloudCells[kind][i])
const skyRows=[
  {at:.15,wide:1.5,alpha:.82,speed:5.2,cells:[...cloudCells.wisp]},
  {at:.39,wide:1.42,alpha:.96,speed:6.6,cells:[...skyPick('cumulus',0),...skyPick('small',0),...skyPick('cumulus',1),...skyPick('small',2),...skyPick('cumulus',2),...skyPick('small',3)]},
  {at:.64,wide:.76,alpha:.78,speed:4.4,cells:[...skyPick('small',1,3,0,4,2,6,5)]},
  {at:.86,wide:1.1,alpha:.55,speed:2.1,cells:[...skyPick('bank',1),...skyPick('small',4),...skyPick('bank',0),...skyPick('wisp',3),...skyPick('bank',2),...skyPick('small',6)]}
]
const skyFraction=v=>v-Math.floor(v)
// Pure placement, so continuity and repetition can be tested without a canvas.
export function formations(key,t,storm=0){
  const {area:[x0,y0,x1,y1],count,over=0,grow=1}=skies[key]
  const H=y1-y0,list=[]
  function lay(row,r,n,top,height,alpha,wide=row.wide){
    const reach=wide*height*grow*1.25,period=x1-x0+reach
    for(let i=0;i<n;i++){
      const cell=row.cells[(i+r*2)%row.cells.length]
      const jitter=skyFraction((i+1)*.618+r*.371)
      // A second, unrelated draw breaks the even beat of one cloud per slot.
      const scatter=skyFraction(Math.sin(i*37.21+r*11.13)*312.78)
      let w=wide*height*grow*(.62+.62*jitter),h=w*cell[3]/cell[2]
      // Scale uniformly; a formation never stretches to fit its row.
      const tall=Math.min(1,height*.62*grow/h)
      w*=tall;h*=tall
      const run=(i+.85*scatter+r*.29)/n*period+row.speed*t
      const x=x0-reach+((run%period)+period)%period
      const y=top+height*row.at-h/2+height*(over?.46:.27)*(skyFraction(scatter*3.7)-.5)
      list.push({cell,x,y,w,h,alpha:alpha*(r===3?.74:r===2?.85:1),row:r})
    }
  }
  if(over)lay(skyRows[0],4,4,-over,over,.8)
  if(over)lay(skyRows[2],5,2,-over*.8,over,.68,.65)
  if(over)lay(skyRows[1],7,3,-over*.81,over,.89,1.36)
  // Far rows first, so nearer cloud passes in front.
  for(const r of [0,3,2,1])lay(skyRows[r],r,count,y0,H,skyRows[r].alpha)
  // A building storm closes the gaps with broad banks from the same sheet.
  if(storm>.02)lay({at:.3,wide:2.4,speed:8.5,cells:[...cloudCells.bank,...cloudCells.cumulus]},6,count+1,y0,H,Math.min(1,storm))
  return list
}

let skyAtlas=null,skyWarm=null,skyWarmStep=-1
const skyArt={},skyLayers={}
export function useSkyArt(source){
  skyAtlas=source.clouds;skyWarm=null;skyWarmStep=-1
  for(const key of Object.keys(skies)){skyArt[key]=source[washes[{shore:'shoreOriginal',survey:'fold'}[key]??key]];delete skyLayers[key]}
}
// Sunrise and sunset grade of the same sprites, rebuilt only when the quantised
// amber light changes: warm gold on top, rose and lavender beneath.
function warmAtlas(amber){
  const step=Math.round(Math.min(1,amber)*4)
  if(step<1)return skyAtlas
  if(step!==skyWarmStep||!skyWarm){
    skyWarm??=document.createElement('canvas')
    skyWarm.width=skyAtlas.width;skyWarm.height=skyAtlas.height
    const g=skyWarm.getContext('2d'),k=step/4
    g.drawImage(skyAtlas,0,0)
    g.globalCompositeOperation='source-atop'
    g.globalAlpha=.42*k;g.fillStyle='#ffc678';g.fillRect(0,0,skyWarm.width,skyWarm.height)
    for(const set of Object.values(cloudCells))for(const [x,y,w,h] of set){
      const grade=g.createLinearGradient(0,y,0,y+h)
      grade.addColorStop(.35,'#d8849a00');grade.addColorStop(1,'#9a7ac4')
      g.globalAlpha=.34*k;g.fillStyle=grade;g.fillRect(x,y,w,h)
    }
    skyWarmStep=step
  }
  return skyWarm
}
function skySurface(width,height){
  const c=document.createElement('canvas')
  c.width=width;c.height=height
  return c
}
function layerFor(key){
  if(skyLayers[key])return skyLayers[key]
  const {size,over=0}=skies[key],wash=skyArt[key]
  const width=size[0],height=wash.height+over
  const layer=skySurface(width,height),mask=skySurface(width,height)
  const m=mask.getContext('2d')
  m.fillStyle='#000'
  if(over)m.fillRect(0,0,width,over)
  m.drawImage(wash,0,over)
  // Above the painting there is no paint of its own: continue its top row.
  let margin=null
  if(over){
    margin=skySurface(width,over+2)
    // Continue the top colours without extruding one row into vertical stripes.
    const g=margin.getContext('2d')
    g.drawImage(wash,0,0,width,10,0,0,width,over+2)
    const pixels=g.getImageData(0,0,width,over+2),a=pixels.data
    const row=a.slice((over+1)*width*4)
    const avg=[0,0,0]
    for(let j=0;j<row.length;j+=4)for(let k=0;k<3;k++)avg[k]+=row[j+k]/width
    for(let j=0;j<a.length;j+=4){
      const x=j/4%width,v=1-Math.floor(j/4/width)/(over+1)
      const grain=skyFraction(Math.sin(j*.237)*451.7)-.5
      for(let k=0;k<3;k++)a[j+k]=row[x*4+k]*(1-v)+v*(avg[k]-[17,21,19][k]+grain*4)
    }
    g.putImageData(pixels,0,0)
  }
  return skyLayers[key]={layer,mask,margin,state:''}
}
export function stormAmount(scene){
  const climate=scene.inland?scene.environment?.valley:scene.environment
  return Math.max(0,Math.min(1,(scene.rain??0)+.75*(climate?.approach??0)))
}
// Draw one painting's sky over it: (x, y, width) is where the painting itself
// sits in the current context.
export function paintClouds(c,key,scene,x=0,y=0,width=800){
  if(!skyArt[key])return
  const sky=skies[key],over=sky.over??0,scale=width/sky.size[0]
  const entry=layerFor(key),{layer,mask,margin}=entry
  // Zoom overscan belongs to the background, including cloud-free captures.
  if(margin)c.drawImage(margin,x,y-over*scale,margin.width*scale,margin.height*scale)
  if(key==='shore'){
    // The protected solar opening in the shoreline wash retains daytime
    // paint. At dusk cover just that opening with adjacent clear sky.
    const shade=Math.min(1,(scene.sky?.shade??0)*1.55)
    if(shade){
      if(!entry.dusk){
        const patch=skySurface(202,185),g=patch.getContext('2d')
        g.drawImage(skyArt.shore,1090,0,202,185,0,0,202,185)
        g.globalCompositeOperation='destination-in'
        const fade=g.createRadialGradient(101,111,51,101,111,81)
        fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0')
        g.fillStyle=fade;g.fillRect(0,0,202,185)
        entry.dusk=patch
      }
      c.save();c.globalAlpha*=shade
      c.drawImage(entry.dusk,x+1288*scale,y,202*scale,185*scale)
      c.restore()
    }
  }
  if(!skyAtlas)return
  const t=scene.seconds,storm=stormAmount(scene),amber=scene.sky?.amber??0
  // Cloud drift is a few pixels a second; thirty redraws a second is seamless.
  const state=Math.round(t*30)+'/'+Math.round(storm*50)+'/'+Math.round(amber*4)
  if(state!==entry.state){
    entry.state=state
    const g=layer.getContext('2d'),image=warmAtlas(amber)
    g.globalCompositeOperation='source-over';g.globalAlpha=1
    g.clearRect(0,0,layer.width,layer.height)
    for(const f of formations(key,t,storm)){
      const [sx,sy,sw,sh]=f.cell
      if(f.x+f.w<0||f.x>layer.width)continue
      g.globalAlpha=f.alpha
      g.drawImage(image,sx,sy,sw,sh,f.x,f.y+over,f.w,f.h)
    }
    // Colour grading only: the brushwork is the sheet's own.
    g.globalCompositeOperation='source-atop'
    for(const [color,strength] of [sky.grade??['#000000',0],['#4d566e',.6*storm]]){
      if(strength<.01)continue
      g.globalAlpha=strength;g.fillStyle=color
      g.fillRect(0,0,layer.width,layer.height)
    }
    g.globalAlpha=1
    g.globalCompositeOperation='destination-in'
    g.drawImage(mask,0,0)
  }
  c.drawImage(layer,x,y-over*scale,layer.width*scale,layer.height*scale)
}
