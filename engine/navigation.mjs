import {views} from './destinations.mjs'

export function travelSeconds(a,b){
  if(a===b)return 0
  if(a.water || b.water)return a.parent===b.id || b.parent===a.id?9.6:6.4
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
        const aligned=!interrupted && (dive || (a.landmark && a.landmark===b.landmark))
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
    // At the end of the aligned fade the wide layer is fully transparent.
    // Keep the live near endpoint, avoiding a second render and full-size copy.
    const fade=aligned?Math.min(1,Math.max(0,(blend-.16)/.74)):blend
    if(aligned && fade===1)return draw(near,scene)
    if(!buffer){
      const c=document.createElement('canvas')
      c.width=canvas.width
      c.height=canvas.height
      buffer=c.getContext('2d',{alpha:false})
    }
    if(!interrupted)draw(wide,scene,true)
    if(!interrupted || frame.capture)buffer.drawImage(canvas,0,0)
    draw(near,scene)
    ctx.save()
    ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
    if(aligned){
      const a=destinations[wide],b=destinations[near]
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
