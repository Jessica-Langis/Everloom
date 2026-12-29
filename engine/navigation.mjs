import {views} from './destinations.mjs'

// Survey coordinates of the same wooded ridge at the three wider scales.
const groveRoutes={
  tapestry:[584,104,2.08],overview:[346,139,2.65],coast:[551,98,1.87]
}
function groveRoute(a,b){
  return a.id==='grove'?groveRoutes[b.id]:b.id==='grove'?groveRoutes[a.id]:null
}
function journeyEase(x){
  const u=Math.max(0,Math.min(1,x))
  return u*u*(3-2*u)
}

function springRoute(a,b){
  return a.id==='grove'&&b.id==='ancientSpring'||b.id==='grove'&&a.id==='ancientSpring'
}

function sanctuaryRoute(a,b){
  return a.id==='coast'&&b.id==='sunkenSanctuary'||b.id==='coast'&&a.id==='sunkenSanctuary'
}

export function travelSeconds(a,b){
  if(a===b)return 0
  if(springRoute(a,b))return 8
  if(sanctuaryRoute(a,b))return 7.4
  if(groveRoute(a,b))return 10
  if(a.water || b.water)return a.parent===b.id || b.parent===a.id?14:6.4
  if(a.offset!=null && b.offset!=null)return a.span!==b.span?16:12
  if(a.landmark && a.landmark===b.landmark)return Math.abs(a.level-b.level)>1?6.2:4.8
  return 3.6
}

// A trip has exactly two endpoints. Never interpolate a list index.
export function navigation(destinations=views){
  let settled=destinations.findIndex(v=>v.ready!==false),trip=null
  return {
    get current(){return trip?null:settled},
    advance(dt,target){
      if(!destinations[target] || destinations[target].ready===false)target=settled
      if(trip?target!==trip.to:target!==settled){
        const interrupted=Boolean(trip)
        const a=destinations[settled],b=destinations[target]
        const dive=(a.water && a.parent===b.id) || (b.water && b.parent===a.id)
        const aligned=!interrupted && (dive || groveRoute(a,b) || (a.landmark && a.landmark===b.landmark))
        trip={from:settled,to:target,elapsed:0,interrupted,
          capture:interrupted,aligned:Boolean(aligned),
          duration:interrupted?1.85:travelSeconds(a,b)}
      }
      if(!trip)return settled
      trip.elapsed+=dt
      const u=Math.min(1,trip.elapsed/trip.duration)
      if(u>=1){
        settled=trip.to
        trip=null
        return settled
      }
      const descent=trip.aligned&&(destinations[trip.from].water||destinations[trip.to].water)
      const frame={...trip,mix:descent?journeyEase(u):u*u*u*(10+u*(6*u-15))}
      trip.capture=false
      return frame
    }
  }
}

// The wider painting expands about the common landmark. Unrelated places
// dissolve in place. Only an interrupted manual move freezes the outgoing mix.
export function composeTrip(canvas,draw,destinations=views){
  const ctx=canvas.getContext('2d')
  let buffer
  return (frame,scene)=>{
    if(typeof frame==='number')return draw(frame,scene)
    if(!buffer && frame.interrupted && !frame.capture)return draw(frame.to,scene)
    const {from,to,aligned,interrupted,mix}=frame
    const start=destinations[from].offset,end=destinations[to].offset
    if(!interrupted && start!=null && end!=null)
      return draw(from,scene,false,start+(end-start)*mix,
        (destinations[from].span??800)+((destinations[to].span??800)-(destinations[from].span??800))*mix)
    const inward=!aligned || destinations[from].scale<destinations[to].scale
    const wide=inward?from:to,near=inward?to:from
    const blend=inward?mix:1-mix
    const a=destinations[wide],b=destinations[near]
    const grove=aligned && groveRoute(a,b)
    const dive=aligned && b.water
    // Register matching landmarks before the two distinct paintings overlap.
    // Keep travel duration, interruption handling and settled cameras intact.
    const cottage=aligned&&a.id==='coast'&&b.id==='homestead'
    const registered=cottage||(aligned&&a.landmark==='keep'&&b.landmark==='keep')
    const fade=dive?journeyEase((blend-.32)/.56)
      :grove?journeyEase((blend-.39)/.34)
      :cottage?journeyEase((blend-.39)/.34)
      // The two keep skylines separate during a long overlap. Keep its midpoint.
      :registered?journeyEase((blend-.44)/.24)
      :aligned?journeyEase((blend-.16)/.74):blend
    if(aligned && fade===1)return draw(near,scene)
    if(!buffer){
      const c=document.createElement('canvas')
      c.width=canvas.width
      c.height=canvas.height
      buffer=c.getContext('2d',{alpha:false})
    }
    // Both directions sample the same live layers and fixed water landmark.
    if(dive || grove){
      draw(wide,scene,true)
      buffer.drawImage(canvas,0,0)
      if(fade>0)draw(near,scene,true)
      const [x,y,max]=grove || b.water.entry
      const move=journeyEase(blend/(grove?.74:.95))
      const zoom=1+((max??1.62)-1)*move
      const pan=(size,point,goal)=>Math.max(size*(1-zoom),Math.min(0,(goal-point)*move-point*(zoom-1)))
      ctx.save()
      ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
      ctx.translate(pan(800,x,400),pan(450,y,grove?182:225))
      ctx.scale(zoom,zoom)
      ctx.globalAlpha=1-fade
      ctx.drawImage(buffer.canvas,0,0,800,450)
      ctx.restore()
      draw.border?.(wide,scene,1-fade)
      draw.border?.(near,scene,fade)
      return
    }
    if(!interrupted)draw(wide,scene,true)
    if(!interrupted || frame.capture)buffer.drawImage(canvas,0,0)
    draw(near,scene)
    ctx.save()
    ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
    if(interrupted){
      // Keep the last composite registered at the instant of a redirect.
      // A small continuing push carries it through the short dissolve.
      const drift=.012*mix
      ctx.translate(-400*drift,-225*drift)
      ctx.scale(1+drift,1+drift)
    }else if(aligned){
      // Use chimney caps in the two local surveys, rather than the roof centres.
      const [x,y]=cottage?[575,219]:a.anchor,[nx,ny]=cottage?[570,45]:b.anchor
      const move=1-(1-blend)**(registered?5:2.6)
      const scale=1+(b.scale/a.scale-1)*move
      ctx.translate(x+(nx-x)*move,y+(ny-y)*move)
      ctx.scale(scale,scale)
      ctx.translate(-x,-y)
    }
    ctx.globalAlpha=1-(aligned?fade*fade*(3-2*fade):fade)
    ctx.drawImage(buffer.canvas,0,0,800,450)
    const opacity=ctx.globalAlpha
    ctx.restore()
    if(!interrupted)draw.border?.(wide,scene,opacity)
  }
}

// Fixed points of a modest push-in, measured in the final 800 × 450 view.
// A point inside the painting guarantees that all four edges remain covered.
export const compositions={
  coast:[['Cliff breakers',95,112,.17],['Mill and estuary',225,267,.19]],
  homestead:[['Meadow flowers',195,380,.16],['Pond edge',695,389,.17]],
  grove:[['Woodland pool',544,330,.18],['Falls through the leaves',575,235,.19]],
  kingdom:[['Village stream',92,277,.12],['Heron bank',725,388,.13]],
  tournament:[['Oak and pasture',124,294,.19],['Castle roofs',637,67,.16],['Flowering verge',315,403,.17]],
  ancientSpring:[['Lily roots',274,115,.12],['Spring bed',545,355,.11]],
  sunkenSanctuary:[['Open channel',339,74,.12],['Sunken arches',604,159,.12]]
}

// Presentation only. Cycle framings on actual arrivals, without timers,
// destination changes, persistent state or influence on director scoring.
export function observationLens(){
  const visits=new Uint32Array(views.length)
  let at=-1,index=0,elapsed=0,duration=10,departure=0
  const lens={view:-1,zoom:0,x:400,y:225}
  let x=0,y=0,z=0
  return (frame,dt,automatic,request)=>{
    if(typeof frame!=='number'){
      if(frame.interrupted){at=-1;return null}
      lens.zoom=departure*(1-journeyEase(frame.mix/.58))
      at=-1
      return lens
    }
    const options=compositions[views[frame].id]
    if(frame!==at){
      at=frame
      index=options&&automatic?++visits[frame]%(options.length+1):0
      lens.view=frame
      x=y=z=elapsed=departure=0
      duration=10
    }
    if(!options)return null
    const next=request==='next'?(index+1)%(options.length+1):
      Number.isInteger(request)&&request>=0&&request<=options.length?request:index
    if(next!==index){
      x=lens.x*lens.zoom
      y=lens.y*lens.zoom
      z=lens.zoom
      index=next
      duration=6
      elapsed=0
    }
    elapsed+=dt
    const preset=options[index-1]
    const u=journeyEase(elapsed/duration)
    const target=preset?.[3]??0
    departure=lens.zoom=z*(1-u)+target*u
    if(lens.zoom>0){
      lens.x=(x*(1-u)+(preset?.[1]??400)*target*u)/lens.zoom
      lens.y=(y*(1-u)+(preset?.[2]??225)*target*u)/lens.zoom
    }
    return lens
  }
}
