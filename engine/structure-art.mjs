// Condition overlays on the approved paintings (10H.4D/E). Each structure's
// overlay is composed once from the painting's own pixels and the supplied
// materials, cached, and rebuilt only when its condition changes. Nothing here
// runs a per-frame filter.
import {plate} from '../study/layers.js'
import {skyHash} from './night.mjs'
import {landmarks,plates,bounds} from './landmarks.mjs'
import {structureCondition,gardenState,turnOf} from './condition.mjs'
import {structureCells} from './structure-cells.mjs'
import {occluders} from './placement.mjs'

export const structureArt={active:true}
// Completed repairs use the same substrate as work in progress.
export function repairMaterial(kind){
  if(kind==='canopy'||kind==='garden')return null
  if(kind==='gate'||kind==='rail'||kind==='door')return 'timberNew'
  return kind==='roof'?'roofNew':'stoneRepaired'
}
const steps=16
const q=x=>Math.round((x??0)*steps)/steps

// Everything an overlay depends on. A structure in good repair has no overlay.
import {ownerOf} from './settlements.mjs'

export function overlayState(s,id){
  const c=structureCondition(s,id)
  if(!c)return null
  const garden=gardenState(s,id)
  const parts=Object.fromEntries(Object.entries(c.parts).map(([name,p])=>
    [name,[q(p.wear),q(p.hurt),p.work===null?-1:q(p.work),Math.min(3,p.repaired)]]))
  const building=!['unrest','raid','fall','abandonment','rediscovery'].includes(c.era)
  const generation=s.settlements?.[ownerOf(id)]?.generation??1
  const state={generation,building,weather:q(c.weather),moss:q(c.moss),boarded:q(c.boarded),scorch:q(c.scorch),
    collapse:q(c.collapse),vacant:c.vacant,history:c.history,parts,
    wild:q(garden.wild),neglect:q(garden.neglect),soil:q(garden.soil),winter:garden.winter>.5}
  const sound=!state.weather&&!state.moss&&!state.boarded&&!state.scorch&&!state.collapse&&!state.history&&
    !state.wild&&!state.neglect&&!state.soil&&!c.vacant&&!Object.values(parts).some(([w,h,k])=>w||h||k>=0)
  if(sound)return null
  if(state.moss){
    const flora=s.environment?.ecology?.habitats?.[id.startsWith('fold.')?'homestead':'valley']?.expression
    if(flora){
      state.ivyFlush=q(flora.ivyFlush)
      state.ivyTint=q(flora.ivyTint)
    }
  }
  return state
}

const area=points=>Math.abs(points.reduce((a,[x,y],i)=>{
  const [X,Y]=points[(i+1)%points.length]
  return a+x*Y-X*y
},0))/2
export function inside([px,py],points){
  let hit=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [x,y]=points[i],[X,Y]=points[j]
    if(y>py!==Y>py&&px<(X-x)*(py-y)/(Y-y)+x)hit=!hit
  }
  return hit
}
// Seeded points inside a mask: the same wound stays in the same place for good.
export function spot(points,salt,n){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
  for(let i=0;i<24;i++){
    const p=[x+w*skyHash(salt,n*53+i),y+h*skyHash(salt+1,n*53+i)]
    if(inside(p,points))return p
  }
  return [x+w/2,y+h/2]
}
const salted=key=>Math.floor(turnOf(key)*1e9)

function outline(g,points){
  g.beginPath()
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
  g.closePath()
}
// A ragged patch: never a rectangle, never the same twice.
function ragged(g,x,y,rx,ry,salt){
  g.beginPath()
  for(let i=0;i<11;i++){
    const a=i/11*Math.PI*2,r=.62+.55*skyHash(salt,i)
    const px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r
    i?g.lineTo(px,py):g.moveTo(px,py)
  }
  g.closePath()
}
function cell(g,atlas,name,x,y,w,h){
  g.drawImage(atlas,...structureCells[name],x,y,w,h)
}

// Compose one structure in one view. `image` is the painting it sits on.
export function composeOverlay(atlas,image,view,id,state){
  const list=landmarks[view][id]
  const margin=state.wild||state.collapse||Object.values(state.parts).some(p=>p[2]>=0||p[1])?18:6
  const [bx,by,bw,bh]=bounds(list,margin)
  let g=plate(bw,bh)
  const whole=g
  // Wall and garden repaints fade out at their edge; a flat survey line would
  // show against the brushwork. The mask is the shape's blurred shadow.
  const soften=points=>{
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
    const r=Math.max(2,Math.min(9,(Math.max(...xs)-Math.min(...xs))*.2,(Math.max(...ys)-Math.min(...ys))*.3))
    const m=plate(bw,bh),far=bw*2
    m.shadowColor='#000'
    m.shadowBlur=r
    m.shadowOffsetX=far
    m.translate(-bx-far,-by)
    outline(m,points)
    m.fill()
    m.globalCompositeOperation='destination-out'
    m.lineWidth=r
    m.stroke()
    return m.canvas
  }
  const alone=()=>{
    g=plate(bw,bh)
    g.translate(-bx,-by)
  }
  const join=points=>{
    g.setTransform(1,0,0,1,0,0)
    g.globalCompositeOperation='destination-in'
    g.drawImage(soften(points),0,0)
    whole.drawImage(g.canvas,bx,by)
    g=whole
  }
  const ix=image.width/plates[view][0],iy=image.height/plates[view][1]
  const under=()=>g.drawImage(image,bx*ix,by*iy,bw*ix,bh*iy,bx,by,bw,bh)
  const fill=(mode,colour,alpha)=>{
    if(alpha<=0)return
    g.globalCompositeOperation=mode
    g.globalAlpha=alpha
    g.fillStyle=colour
    g.fillRect(bx,by,bw,bh)
    g.globalCompositeOperation='source-over'
    g.globalAlpha=1
  }
  // A material patch takes on the light and brushwork beneath it.
  function patch(name,x,y,rx,ry,salt,alpha,mode='source-over'){
    g.save()
    ragged(g,x,y,rx,ry,salt)
    g.clip()
    g.globalAlpha=alpha
    g.globalCompositeOperation=mode
    const s=Math.max(rx,ry)*2.4
    cell(g,atlas,name,x-s/2,y-s/2,s,s)
    g.globalCompositeOperation='soft-light'
    g.globalAlpha=.75*alpha
    under()
    g.restore()
  }
  g.translate(-bx,-by)
  list.forEach(({component,kind,points},n)=>{
    const [wear,hurt,work,repaired]=state.parts[component]??[0,0,-1,0]
    if(kind==='garden')return
    const salt=salted(id+'.'+component+'.'+n)
    const size=Math.sqrt(area(points))
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
    const small=kind==='window'||kind==='door'
    const boarded=state.boarded>.4
    const material=repairMaterial(kind)
    const mend=work>0?work*work*(3-2*work):0
    const weather=Math.max(state.weather,wear*.8)*(1-.78*mend)
    const touched=weather||hurt||work>=0||repaired||state.moss||state.scorch||state.collapse||state.vacant||
      (small||kind==='gate')&&boarded
    if(!touched)return
    if(kind==='wall')alone()
    g.save()
    outline(g,points)
    g.clip()
    under()
    // Weather drains colour and darkens; brushwork survives beneath.
    if(weather){
      fill('saturation','#808080',.42*weather)
      fill('multiply',kind==='roof'?'#a9a48d':'#bdb49a',.45*weather)
    }
    if(state.vacant&&!small){
      // Keep distant vacant buildings legible at panorama scale.
      const distant=(view==='panorama'||view==='kingdom')&&
        ['roof','canopy','wall','battlement'].includes(kind)
      // Eastern Castle and Overview share these small skyline masks.
      // Cool vacant stone and roofs together, fading out as repairs progress.
      if(distant&&view==='panorama'&&(id.startsWith('keep.')||id.startsWith('village.'))){
        fill('saturation','#888888',.62*(1-mend))
        fill('multiply','#595f60',.72*(1-mend))
      }else fill('multiply',distant?'#898980':'#b5b2a5',.55*(1-mend))
      if(kind==='canopy'||kind==='roof')fill('saturation','#888888',(distant?.78:.42)*(1-mend))
    }
    if(small){
      if(state.vacant||state.collapse)fill('multiply','#241b14',.62)
      if(hurt>.2||state.collapse>.5){
        g.globalAlpha=1-mend
        if(kind==='window')cell(g,atlas,'windowBroken',x-1,y-1,w+2,h+2)
        else fill('source-over','#1d150f',.85*(1-mend))
        g.globalAlpha=1
      }
      if(boarded){
        g.globalAlpha=.96*(1-mend)
        cell(g,atlas,kind==='door'?'doorBraced':'shutterBoarded',x,y,w,h)
        g.globalAlpha=1
      }
      if(work>0){
        g.globalAlpha=.9*mend
        cell(g,atlas,kind==='door'?'timberNew':'shutterShut',x,y,w,h)
        g.globalAlpha=1
      }
      g.restore()
      return
    }
    const at=i=>spot(points,salt,i)
    // Old mends stay: a later generation's stone and tile never quite match.
    for(let i=0;material&&i<Math.max(repaired,component==='roof'||kind==='wall'?Math.min(2,state.history):0);i++){
      const [px,py]=at(40+i+5*((state.generation??1)-1))
      patch(material,px,py,size*.2,size*.15,salt+i,.55)
    }
    if(state.moss && mend<1){
      if(kind==='roof'){
        g.globalAlpha=.65*state.moss*(1-mend)
        cell(g,atlas,'roofMoss',x,y,w,h)
        g.globalAlpha=.6
        g.globalCompositeOperation='soft-light'
        under()
        g.globalCompositeOperation='source-over'
        g.globalAlpha=1
      }else if(kind!=='rail'&&kind!=='canopy'){
        for(let i=0;i<Math.ceil(state.moss*(1+w/26));i++){
          const [px]=at(i),tall=h*(.3+.45*skyHash(salt,i+9))
          g.globalAlpha=Math.min(1,(.35+.58*state.moss)*(1-mend)*(.92+.24*(state.ivyFlush??0)))
          if(state.winter)g.filter='saturate(.34) brightness(.87)'
          else if(state.ivyTint)g.filter='sepia('+state.ivyTint*.65+')'
          cell(g,atlas,'ivy',px-tall*.34,i%3===2?y-1:y+h-tall,tall*.68,tall)
          g.filter='none'
          g.globalAlpha=1
        }
      }
    }
    if(state.scorch&&kind!=='canopy'&&!id.includes('crossing')){
      for(let i=0;i<Math.ceil(state.scorch*2);i++){
        const [px,py]=at(20+i)
        patch('scorch',px,py-size*.08,size*.21,size*.32,salt+20+i,.72*state.scorch*(1-mend),'multiply')
      }
    }
    const wound=Math.max(hurt,state.collapse)*(1-mend)
    if(wound>.1){
      const count=Math.ceil(wound*(kind==='roof'?1.8:1.2))
      for(let i=0;i<count;i++){
        const [px,py]=at(i+3),r=size*(.09+.11*wound)
        if(kind==='roof')patch(work>=0?'rafters':'roofHole',px,py,r*1.15,r*.85,salt+i,1)
        else if(material==='timberNew')patch('timberBroken',px,py,Math.max(r,w*.07),h,salt+i,1)
        else if(kind==='canopy'){
          // Sagging, holed cloth reads as a soft hollow, never a black patch.
          const hollow=g.createRadialGradient(px,py,0,px,py,r*.8)
          hollow.addColorStop(0,'#2a2018')
          hollow.addColorStop(1,'#2a201800')
          fill('multiply',hollow,.5)
        }else{
          patch('cracked',px,py,r*.45,r,salt+i,id.includes('crossing')?.3:.7,'multiply')
          // Crossings stay whole and passable: their stone only weathers.
          if(wound>.55&&i<2&&id.includes('crossing'))patch('stoneWeathered',px,py,r*.7,r*.5,salt+9+i,.55)
          else if(wound>.55&&i<2)patch('missing',px,kind==='battlement'||kind==='parapet'?y+h*.2:py,r*.85,r*.7,salt+9+i,1)
        }
      }
    }
    if(kind==='gate'){
      if(boarded){
        g.globalAlpha=.96*(1-mend)
        cell(g,atlas,'doorBraced',x,y,w,h)
        g.globalAlpha=1
      }
    }
    // Replacement work creeps across the damage as the order is worked.
    if(work>0&&material){
      const done=Math.ceil(work*4)
      for(let i=0;i<done;i++){
        const [px,py]=at(i+3)
        patch(material,
          px,py,size*(.15+.1*work),size*(.12+.08*work),salt+60+i,.88*Math.min(1,4*work-i))
      }
    }
    g.restore()
    if(kind==='wall')join(points)
  })
  for(const {component,kind,points} of list){
    if(kind!=='garden')continue
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
    const salt=salted(id+'.'+component+x)
    alone()
    g.save()
    outline(g,points)
    g.clip()
    if(state.neglect||state.winter){
      under()
      fill('saturation','#808080',.55*state.neglect)
      fill('multiply','#9b8d62',.4*state.neglect)
    }
    // Returning households turn the soil bed by bed before anything grows.
    if(state.soil){
      for(let i=0;i<Math.ceil(state.soil*4);i++){
        const [px,py]=spot(points,salt+5,i)
        g.save()
        ragged(g,px,py,w*.13,h*.22,salt+i)
        g.clip()
        under()
        fill('multiply','#7a4f2c',.85)
        g.restore()
      }
    }
    g.restore()
    join(points)
    const clumps=['tuft','leafy','fern','bramble','mound']
    const n=Math.ceil(state.wild*w/(h*.5+3)*1.6)
    for(let i=0;i<n;i++){
      const [px,py]=spot(points,salt,i)
      const name=clumps[Math.floor(skyHash(salt,i+31)*clumps.length)]
      const [,,cw,ch]=structureCells[name]
      const tall=Math.min(15,h*(.55+.5*skyHash(salt,i+7)))*(state.winter?.7:1)
      g.save()
      if(state.winter)g.filter='saturate(.32) brightness(.92)'
      cell(g,atlas,name,px-tall*cw/ch/2,py+2-tall,tall*cw/ch,tall)
      g.restore()
    }
  }
  // Scaffolding stands only while an order is open; spoil lies where it fell.
  const walls=list.filter(p=>p.kind==='wall'||p.kind==='arch')
  if(walls.length){
    const main=walls.reduce((a,b)=>area(b.points)>area(a.points)?b:a)
    const xs=main.points.map(p=>p[0]),ys=main.points.map(p=>p[1])
    const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,base=Math.max(...ys)
    const h=base-y
    // Orders left open through a fall stand idle: no scaffold until someone builds.
    const working=state.building&&Object.values(state.parts).some(p=>p[2]>=0)
    if(working){
      const [,,cw,ch]=structureCells.scaffold
      const tall=h*1.05,wide=Math.min(tall*cw/ch,w*.6)
      cell(g,atlas,'scaffold',x-wide*.1,base-tall,wide,tall)
      if(w>wide*2.2)cell(g,atlas,'scaffold',x+w-wide*.9,base-tall*.85,wide*.85,tall*.85)
      const t=Math.min(16,h*.5)
      cell(g,atlas,'timbers',x+w*.55,base-t*.45,t,t*.55)
    }else if(!state.building&&Math.max(state.collapse,...Object.values(state.parts).map(p=>p[1]))>.45&&!id.includes('crossing')){
      const t=Math.min(26,w*.4)
      cell(g,atlas,'rubble',x+w*.12,base-t*.45,t,t*.6)
    }
  }
  // Blossom, willow and ivy that stand in front of a building stay untouched.
  g.globalCompositeOperation='destination-out'
  for(const o of occluders[view]??[]){
    outline(g,o.points)
    g.fill()
  }
  g.globalCompositeOperation='source-over'
  return {canvas:g.canvas,x:bx,y:by,w:bw,h:bh}
}

const caches=new WeakMap()
let composed=0
export const composedOverlays=()=>composed
export function structureOverlay(atlas,image,view,id,s){
  let cache=caches.get(image)
  if(!cache)caches.set(image,cache=new Map())
  const key=view+'.'+id,state=overlayState(s,id),sig=state?JSON.stringify(state):''
  let entry=cache.get(key)
  if(entry?.sig!==sig){
    if(state)composed++
    cache.set(key,entry={sig,art:state?composeOverlay(atlas,image,view,id,state):null})
  }
  return entry.art
}

// Parts whose masks supersede the older history faces. Flues and the arched
// gate (with its closed portcullis) keep theirs.
export const covered=(view,id,part,kind)=>structureArt.active&&kind!=='gate'&&kind!=='flue'&&
  !!landmarks[view]?.[id]?.some(p=>p.component===part)

// Drawn in the 800 x 450 painting space, beneath people, water and weather.
// `left` and `span` cull the master panorama to what is on screen.
export function paintStructures(c,atlas,image,view,s,left=0,span=800){
  if(!structureArt.active||!atlas||!image||!s.buildings||!landmarks[view])return
  const [pw,ph]=plates[view]
  const sx=view==='panorama'?450/ph:800/pw,sy=450/ph
  c.save()
  c.scale(sx,sy)
  // Quiet the painted pavilion cloth while the gallery stands vacant.
  // Keep the rail, sky and visitors out of the wash.
  if(view==='tournament'){
    const gallery=structureCondition(s,'lists.gallery')
    if(gallery?.vacant){
      c.save()
      const cloth=new Path2D('M0 526L88 466 88 535 0 544Z M113 506L191 431Q236 491 327 524L324 544 114 547Z M1138 535L1201 490 1262 534 1259 578 1139 578Z M1278 546L1323 512 1348 532 1348 575 1275 579Z')
      c.globalCompositeOperation='saturation'
      const vacancy=1-(gallery.parts.canopy?.work??0)
      c.globalAlpha=.82*vacancy
      c.fillStyle='#888'
      c.fill(cloth)
      c.globalCompositeOperation='multiply'
      c.globalAlpha=.28*vacancy
      c.fill(cloth)
      c.restore()
    }
  }
  for(const id in landmarks[view]){
    const art=structureOverlay(atlas,image,view,id,s)
    if(!art||(art.x+art.w)*sx<left||art.x*sx>left+span)continue
    c.drawImage(art.canvas,art.x,art.y)
  }
  c.restore()
}
