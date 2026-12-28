// Banner condition (10H.4). The painted banner is its own source: its cloth is
// faded or torn, or painted out of the plate, and keeps the same heraldry and
// the same wind. Supplied tattered sheets give only the shape of the tears.
import {plate} from '../study/layers.js'
import {structureCells,bareBanners} from './structure-cells.mjs'

// `cloth` is the baked wind tile: twelve poses of w x h, hung at (x, y).
// reference/10H4/banners.py prepares the background behind each banner; its
// alpha is also the exact outline of the cloth.
export function bannerArt({tile,x,y,w,h,outline},image,state,hanging,materials,key){
  const bare=bareBanners[key]
  if(!bare)return null
  const [px,py,clean]=bare
  const repair=key==='kingdom.banner5'?materials.archRepair:null
  // Retain the historical fade if an optional repair could not be decoded.
  if(!clean&&!repair&&['torn','severe','furled','absent'].includes(state))state='faded'
  const cell=structureCells['bare.'+key]
  const back=repair?{image:repair,cell:[0,0,repair.width,repair.height],left:x-px,top:y-py}:
    clean?{cell,left:x-px,top:y-py}:null
  if(state==='absent')return {back,frames:null}
  const cloth=plate(w,h)
  cloth.drawImage(materials,...cell,px-x,py-y,cell[2],cell[3])
  const frames=plate(w*12,h)
  const torn=state==='torn'?'tornMask':state==='severe'?'raggedMask':null
  for(let i=0;i<12;i++){
    const g=plate(w,h)
    if(state==='furled'){
      // Rolled to the pole: a narrow bundle that barely stirs.
      if(hanging)g.drawImage(tile,0,0,w,h,w*.34,0,w*.32,h*.92)
      else g.drawImage(tile,0,0,w,h,0,h*.3,w*.3,h*.42)
    }else g.drawImage(tile,i*w,0,w,h,0,0,w,h)
    g.globalCompositeOperation='source-atop'
    const fade={weathered:.25,faded:.5,torn:.4,severe:.65,furled:.25}[state]??0
    g.globalAlpha=fade
    g.fillStyle='#8a7d68'
    g.fillRect(0,0,w,h)
    g.globalAlpha=fade*.8
    g.globalCompositeOperation='multiply'
    g.fillStyle='#9a8a74'
    g.fillRect(0,0,w,h)
    g.globalAlpha=1
    // The tile also carries sky and grass around the cloth; keep only the cloth.
    if(state!=='furled'){
      g.globalCompositeOperation='destination-in'
      g.drawImage(cloth.canvas,0,0)
      // The mask can take in blue hills; the surveyed outline bounds it.
      if(outline){
        g.beginPath()
        outline.forEach(([u,v],j)=>j?g.lineTo(u,v):g.moveTo(u,v))
        g.closePath()
        g.fill()
      }
    }
    if(torn){
      g.globalCompositeOperation='destination-in'
      if(hanging)g.drawImage(materials,...structureCells[torn],0,0,w,h)
      else{
        // A pennant frays towards its free end.
        g.translate(0,h)
        g.rotate(-Math.PI/2)
        g.drawImage(materials,...structureCells[torn],0,0,h,w)
      }
    }
    frames.drawImage(g.canvas,i*w,0)
  }
  return {back,frames:frames.canvas}
}
