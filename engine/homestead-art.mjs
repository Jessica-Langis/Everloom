import {homesteadLayers} from '../art/homestead/layers.mjs'

// 10F.5B. The owner-approved Homestead cottage, drawn as a cut-out registered onto the
// existing plate of each perspective, plus localized wear layers that fade in
// against the shared structural condition. Nothing here owns state: every alpha is
// derived from the live `fold.cottage` and `fold.garden` components, so the three
// perspectives cannot disagree and Restore Prosperity needs no art-specific reset.
//
// `homesteadArt.active=false` restores the original plates, patches and history faces.
export const homesteadArt={active:true}
const images={homestead:['hsHomestead','hsWearHomestead'],coast:['hsCoast','hsWearCoast'],
  tapestry:['hsTapestry','hsWearTapestry'],panorama:['hsPanorama','hsWearPanorama']}
export const homesteadViews=Object.keys(images)

const clamp=x=>x<0?0:x>1?1:x
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
// Alpha of a wear layer: absent above `on`, complete at `full`. Continuous between.
export const wearAlpha=(condition,on,full)=>smooth((on-condition)/(on-full))

// Fraction of a pending repair order already worked, from the structural clock.
export function workProgress(c,hour){
  if(!c?.work||!c.base)return 0
  return clamp(((hour??c.base.hour)-c.base.hour)/c.work.hours)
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
  return {condition,work,remnant:!!cottage.remnant,occupied:!!cottage.occupied}
}
// Alpha for every wear layer of a view. Pure, so tests and previews share it.
export function layerAlphas(view,profile){
  const cells=homesteadLayers[view]?.cells??{}
  const out={}
  for(const [id,cell] of Object.entries(cells)){
    const cond=profile.condition[cell.part]
    out[id]=cell.kind==='fresh'?profile.work[cell.part]>0?Math.pow(profile.work[cell.part],.7)*.92:0
      :wearAlpha(cond,cell.on,cell.full)
  }
  return out
}
// The scale that maps a view's native plate pixels to its draw space.
export const viewScale=view=>view==='panorama'?[450/724,450/724]:[800/1672,450/941]

// Draw in the view's logical frame: 800x450 for the three plates, the panorama's
// own 450-high frame (before its horizontal offset is applied) for the master.
export function paintCottage(c,art,view,s,profile=cottageProfile(s)){
  const [base,wear]=(images[view]??[]).map(k=>art[k])
  const layers=homesteadLayers[view]
  if(!homesteadArt.active||!base||!layers)return false
  const [sx,sy]=viewScale(view)
  c.save()
  c.scale(sx,sy)
  c.drawImage(base,layers.box[0],layers.box[1])
  if(profile&&wear){
    const alphas=layerAlphas(view,profile),was=c.globalAlpha
    for(const [id,cell] of Object.entries(layers.cells)){
      const a=alphas[id]
      if(!(a>.01))continue
      const [x,y,w,h]=cell.rect
      c.globalAlpha=was*a
      c.drawImage(wear,x,y,w,h,cell.at[0],cell.at[1],w,h)
    }
    c.globalAlpha=was
  }
  c.restore()
  return true
}
