import {coastalSeason} from './woodland.mjs'
import {plate} from '../study/layers.js'
import {shelterReady} from './hearth.mjs'
import {workDone} from './repair-progress.mjs'
import {structureCondition} from './condition.mjs'
import {homesteadLayers} from '../art/homestead/layers.mjs'

// Only the yard uses the replacement building and its matching wear atlas.
// The other registrations remain available for historical comparisons.
// `homesteadArt.active=false` restores the original plates, patches and history faces.
export const homesteadArt={active:true}
// Residents are visible by default. Review suppression only affects painting.
export function showResidents(depth){
  return depth!==2||!homesteadRefinement.suspendInhabitants
}
export const homesteadRefinement={suspendInhabitants:false}
const images={homestead:['hsHomestead','hsWearHomestead'],coast:['hsCoast','hsWearCoast'],
  tapestry:['hsTapestry','hsWearTapestry'],panorama:['hsPanorama','hsWearPanorama']}
export const homesteadViews=Object.keys(images)

const clamp=x=>x<0?0:x>1?1:x
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
// Alpha of a wear layer: absent above `on`, complete at `full`. Continuous between.
export const wearAlpha=(condition,on,full)=>smooth((on-condition)/(on-full))

// Fraction of a pending repair order already worked, from the structural clock.
export function workProgress(c,hour){
  return workDone(c,hour)
}
// Per-part conditions (1 = sound) and repair progress, or null before structures exist.
export function cottageProfile(s){
  const cottage=s?.buildings?.['fold.cottage'],garden=s?.buildings?.['fold.garden']
  if(!cottage)return null
  const k=cottage.components,g=garden?.components,hour=s.structureHour
  const condition={roof:k.roof.condition,chimney:k.chimney.condition,masonry:k.masonry.condition,
    windows:k.windows.condition,door:k.door.condition,gate:g?.gate.condition??1}
  const work={roof:workProgress(k.roof,hour),chimney:workProgress(k.chimney,hour),masonry:workProgress(k.masonry,hour),
    windows:workProgress(k.windows,hour),door:workProgress(k.door,hour),gate:workProgress(g?.gate,hour)}
  // How far an empty house has been given back to the weather and the garden,
  // read from the shared Western Realm life. It only deepens what is shown;
  // component conditions and repairs are untouched.
  const read=structureCondition(s,'fold.cottage')
  // The wider settlement may still be empty after this home is repaired.
  // Retain its real component wear without re-opening recovered roof patches.
  const reclaimed=read&&!read.remnant?clamp(read.reclaim/.2):0
  const lapse=shelterReady(s,'fold.cottage')?reclaimed*(1-smooth((condition.roof-.65)/.2)):reclaimed
  const abandoned=read?.era==='abandonment'||read?.era==='rediscovery'
  return {condition,work,lapse,abandoned,remnant:!!cottage.remnant,occupied:!!cottage.occupied}
}
// Displayed loss beyond the recorded condition while a house stands empty. New
// work on a part holds its share back as it progresses.
const lapseLoss={roof:.34,masonry:.34,chimney:.2,windows:.3,door:.32,gate:0}
// Alpha for every wear layer of a view. Pure, so tests and previews share it.
export function layerAlphas(view,profile){
  const cells=homesteadLayers[view]?.cells??{}
  const out={}
  for(const [id,cell] of Object.entries(cells)){
    const progress=clamp(profile.work[cell.part]??0)
    const cond=profile.condition[cell.part]-(profile.lapse??0)*(lapseLoss[cell.part]??0)*(1-(profile.work[cell.part]??0))
    // Reveal the sound painting as repairs advance instead of showing a
    // complete hole behind a newly laid patch. Keep prior damage on untouched parts.
    const mend=progress*progress*(3-2*progress)
    out[id]=cell.kind==='fresh'?Math.pow(progress,.7)*.92
      :wearAlpha(cond,cell.on,cell.full)*(1-mend)
  }
  return out
}
// The scale that maps a view's native plate pixels to its draw space.
export const viewScale=view=>view==='panorama'?[450/724,450/724]:[800/1672,450/941]

// Each path covers only a breach in the original painting. Offsets follow intact
// courses on the same roof. Keep the verge, hillside, ivy and silhouettes intact.
const roofCuts={
  panorama:[
    ['cottage',25,-3,'M703 481L709 480 702 498 692 501Z M663 507L666 502 670 502 667 507Z'],
    ['mill',-10,0,'M367 360L380 348 385 349 381 358 375 362 367 362Z']
  ],
  coast:[
    ['cottage',44,16,'M1090 597L1123 543 1144 540 1151 554 1120 592Z'],
    ['cottage',42,-5,'M1150 525L1163 507 1176 506 1167 525Z'],
    ['cottage',-14,24,'M1103 626L1111 608 1132 606 1124 623Z'],
    ['cottage',-51,2,'M865 617L909 563 925 561 888 611Z'],
    ['cottage',62,-6,'M897 588L910 566 938 552 978 546 984 556 950 566 932 584 912 592Z'],
    ['cottage',-52,6,'M1168 527L1186 522 1208 530 1204 550 1184 548 1170 540Z'],
    ['mill',-15,-1,'M412 385L427 367 437 368 423 385Z'],
    ['mill',15,1,'M449 383L456 372 464 372 456 382Z'],
    ['mill',-24,0,'M398 400L412 385 421 384 412 402Z']
  ],
  tapestry:[['cottage',25,-3,'M927 618L938 600 949 600 939 618Z M932 627L935 621 942 621 939 627Z']]
}
const roofCache=new WeakMap()
function roofTiles(image,view){
  if(!roofCache.has(image)){
    const tiles=roofCuts[view].map(([id,dx,dy,path])=>{
      const coords=path.match(/\d+/g).map(Number)
      const xs=coords.filter((_,i)=>!(i%2)),ys=coords.filter((_,i)=>i%2)
      const x=Math.min(...xs)-3,y=Math.min(...ys)-3
      const g=plate(Math.max(...xs)-x+3,Math.max(...ys)-y+3)
      g.translate(-x,-y)
      g.filter=view==='coast'?'blur(1px)':'blur(.55px)'
      g.fill(new Path2D(path))
      g.filter='none'
      g.globalCompositeOperation='source-in'
      g.drawImage(image,dx,dy)
      return {id,x,y,tile:g.canvas}
    })
    roofCache.set(image,tiles)
  }
  return roofCache.get(image)
}
export function roofCoverage(building,hour){
  if(building?.remnant)return 0
  const roof=building?.components.roof
  if(!roof)return 1
  return 1-wearAlpha(roof.condition,.9,.3)*(1-workProgress(roof,hour))
}
function paintRoofs(c,art,view,s){
  const image=view==='coast'?art.fold:view==='panorama'?art.panorama:art.coast
  if(!image||!roofCuts[view])return false
  c.save()
  c.scale(...viewScale(view))
  const alpha=c.globalAlpha
  for(const {id,tile,x,y} of roofTiles(image,view)){
    c.globalAlpha=alpha*roofCoverage(s.buildings?.['fold.'+id],s.structureHour)
    if(c.globalAlpha>0)c.drawImage(tile,x,y)
  }
  c.restore()
  return true
}

// Draw in the view's logical frame: 800x450 for the three plates, the panorama's
// own 450-high frame (before its horizontal offset is applied) for the master.
export function paintCottage(c,art,view,s,profile){
  if(!homesteadArt.active)return false
  // The distant cottages keep their own plates: the roof repaint first, then
  // the same wear and repair layers as the close view.
  if(view!=='homestead'){
    const roofs=paintRoofs(c,art,view,s)
    paintWear(c,art,view,profile??cottageProfile(s))
    return roofs
  }
  profile??=cottageProfile(s)
  const [base,wear]=(images[view]??[]).map(k=>art[k])
  const layers=homesteadLayers[view]
  if(!base||!layers)return false
  const [sx,sy]=viewScale(view)
  c.save()
  c.scale(sx,sy)
  c.drawImage(base,0,0)
  c.restore()
  paintWear(c,art,view,profile)
  return true
}
// The distant paintings hide the doorstep behind grass and have no second window,
// so only what they actually show wears there, and never over the foreground.
const hidden={coast:/^(door|footing|overgrowth|shores|win1)/,
  panorama:/^(door|footing|overgrowth|shores|wallMoss)/,tapestry:/^(door|footing|overgrowth|shores|wallMoss)/}
const foreground={coast:'M760 420H1420V622L1340 622 1250 644 1180 662 1100 672 1000 684 840 690 760 692Z'}
// Regions in the same registered crops as the original wear layers.
const ruinRegions={
  homestead:{key:'hsAbandoned',roof:'M0 0H994V151H765L690 294 0 325Z',
    windows:'M222 320H347V435H222Z M710 312H848V438H710Z',door:'M419 324H523V530H419Z'},
  coast:{key:'coastAbandoned',roof:'M0 0H682V87H417L382 169 0 191Z',
    windows:'M116 184H201V251H116Z'}
}

export function abandonmentAlpha(profile,part){
  if(!profile.abandoned||profile.occupied||profile.remnant)return 0
  const damage=1-profile.condition[part]
  return smooth((damage+profile.lapse*lapseLoss[part]-.3)/.58)*(1-smooth(profile.work[part]))
}

function paintAbandoned(c,art,view,profile,layers,alpha){
  const region=ruinRegions[view]
  if(!region||!art[region.key]||!profile.abandoned||profile.occupied||profile.remnant)return
  const image=art[region.key]
  const [x,y]=layers.box
  c.save()
  c.translate(x,y)
  const parts=region.door?['roof','masonry','windows','door']:['roof','masonry','windows']
  const amounts=parts.map(part=>abandonmentAlpha(profile,part))
  // Avoid seams and extra draws when all surfaces have the same wear.
  if(amounts.every(v=>v===amounts[0])){
    c.globalAlpha=alpha*amounts[0]
    if(amounts[0]>.01)c.drawImage(image,0,0)
    c.restore()
    return
  }
  const openings=region.windows+(region.door??'')
  for(const [i,part] of parts.entries()){
    const amount=amounts[i]
    if(amount<=.01)continue
    c.save()
    if(part==='masonry'){
      const wall=new Path2D(region.roof)
      wall.rect(0,0,image.width,image.height)
      c.clip(wall,'evenodd')
      const holes=new Path2D(openings)
      holes.rect(0,0,image.width,image.height)
      c.clip(holes,'evenodd')
    }else c.clip(new Path2D(region[part]))
    c.globalAlpha=alpha*amount
    c.drawImage(image,0,0)
    c.restore()
  }
  c.restore()
}

function paintWear(c,art,view,profile){
  const wear=art[images[view]?.[1]],layers=homesteadLayers[view]
  if(!profile||!wear||!layers)return
  const alphas=layerAlphas(view,profile)
  c.save()
  c.scale(...viewScale(view))
  if(foreground[view])c.clip(new Path2D(foreground[view]))
  const was=c.globalAlpha
  for(const [id,cell] of Object.entries(layers.cells)){
    const a=alphas[id]
    if(!(a>.01)||hidden[view]?.test(id))continue
    const [x,y,w,h]=cell.rect
    // Reinforce existing roof openings at panorama scale only.
    const distant=view==='panorama'&&profile.abandoned&&!profile.occupied&&id.startsWith('roofOpen')
    c.globalAlpha=was*a
    if(distant){
      c.save()
      c.globalCompositeOperation='multiply'
      c.drawImage(wear,x,y,w,h,cell.at[0],cell.at[1],w,h)
      c.restore()
      continue
    }
    c.drawImage(wear,x,y,w,h,cell.at[0],cell.at[1],w,h)
  }
  paintAbandoned(c,art,view,profile,layers,was)
  c.restore()
}

// 10G.6: the close-up foreground follows the same season the Coast plate follows (coastalSeason: spring, fold = summer,
// autumn, winter). Each season has its own verge painting on the same footprint; adjacent seasons cross-fade as one layer.
// Without the seasonal paintings the summer verge is returned, so the old behaviour is the fallback.
export function seasonalVerge(art){
  const season={spring:art.vergeSpring,fold:art.verge,autumn:art.vergeAutumn,winter:art.vergeWinter}
  if(!art.vergeSpring||!art.vergeAutumn||!art.vergeWinter)return ()=>art.verge
  let key,canvas,ctx
  return phase=>{
    const day=Math.round(((phase%1)+1)%1*2800)/100
    const {from,to,mix}=coastalSeason(day)
    const q=Math.round(mix*48)/48
    const id=from+'>'+to+':'+q
    if(id===key)return canvas
    if(q===0||from===to)return season[from]
    if(q===1)return season[to]
    if(!canvas){canvas=document.createElement('canvas');canvas.width=art.verge.naturalWidth;canvas.height=art.verge.naturalHeight;ctx=canvas.getContext('2d')}
    ctx.globalAlpha=1
    ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(season[from],0,0)
    ctx.globalAlpha=q
    ctx.drawImage(season[to],0,0)
    ctx.globalAlpha=1
    key=id
    return canvas
  }
}
