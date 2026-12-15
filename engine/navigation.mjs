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

export function travelSeconds(a,b){
  if(a===b)return 0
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
          duration:interrupted?1.45:travelSeconds(a,b)}
      }
      if(!trip)return settled
      trip.elapsed+=dt
      const u=Math.min(1,trip.elapsed/trip.duration)
      if(u>=1){
        settled=trip.to
        trip=null
        return settled
      }
      const frame={...trip,mix:u*u*(3-2*u)}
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
        (destinations[from].span??800)*(1-mix)+(destinations[to].span??800)*mix)
    const inward=!aligned || destinations[from].scale<destinations[to].scale
    const wide=inward?from:to,near=inward?to:from
    const blend=inward?mix:1-mix
    const a=destinations[wide],b=destinations[near]
    const grove=aligned && groveRoute(a,b)
    const dive=aligned && b.water && draw.passage
    // At the end of the aligned fade the wide layer is fully transparent.
    // Keep the live near endpoint, avoiding a second render and full-size copy.
    const fade=dive?journeyEase((blend-.59)/.28):grove?journeyEase((blend-.39)/.34):aligned?Math.min(1,Math.max(0,(blend-.16)/.74)):blend
    if(aligned && fade===1)return draw(near,scene)
    if(!buffer){
      const c=document.createElement('canvas')
      c.width=canvas.width
      c.height=canvas.height
      buffer=c.getContext('2d',{alpha:false})
    }
    if(dive || grove){
      // Use the existing transition buffer. Never composite all three
      // paintings at once. Reverse travel samples exactly the same path.
      const reveal=dive?journeyEase((blend-.18)/.23):fade
      if(reveal<1){
        draw(wide,scene,true)
        buffer.drawImage(canvas,0,0)
      }
      if(dive && reveal>0){
        if(fade>0){
          draw(near,scene,true)
          buffer.drawImage(canvas,0,0)
        }
        draw.passage(b,scene,journeyEase((blend-.18)/.69))
      }else if(grove && reveal>0)draw(near,scene,true)
      ctx.save()
      ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
      if(reveal<1){
        const [x,y,max]=grove || b.water.entry
        const move=journeyEase(blend/(grove?.74:.45))
        const zoom=1+((max??2.36)-1)*move
        // Clamp the focus pan to the painting bounds at every scale.
        const pan=(size,point,goal)=>Math.max(size*(1-zoom),Math.min(0,(goal-point)*move-point*(zoom-1)))
        ctx.translate(pan(800,x,400),pan(450,y,grove?182:190))
        ctx.scale(zoom,zoom)
        ctx.globalAlpha=1-reveal
        ctx.drawImage(buffer.canvas,0,0,800,450)
      }else if(fade>0){
        const scale=1+.13*(1-fade)
        ctx.globalAlpha=fade
        ctx.translate(400,225)
        ctx.scale(scale,scale)
        ctx.drawImage(buffer.canvas,-400,-225+(b.water.marine?-27:25)*(1-fade),800,450)
      }
      ctx.restore()
      const hem=grove?fade:journeyEase((blend-.32)/.36)
      draw.border?.(wide,scene,1-hem)
      draw.border?.(near,scene,hem)
      return
    }
    if(!interrupted)draw(wide,scene,true)
    if(!interrupted || frame.capture)buffer.drawImage(canvas,0,0)
    draw(near,scene)
    ctx.save()
    ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
    if(aligned){
      const [x,y]=b.water?.entry??a.anchor,[nx,ny]=b.anchor
      const move=1-(1-blend)**2.6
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
