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
  let buffer,masked=false
  // Keep only one transition buffer. The ocean needs alpha for the soft
  // opening through the shallows and the second opening around the ruins.
  function oceanLayer(progress,x,y,z,dx,dy){
    buffer.save()
    buffer.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
    buffer.drawImage(canvas,dx,dy,800*z,450*z)
    if(progress>0){
      const radius=progress*850
      const opening=buffer.createRadialGradient(x,y,0,x,y,radius)
      opening.addColorStop(0,'#000')
      opening.addColorStop(.32,'#000')
      opening.addColorStop(1,'#0000')
      buffer.globalCompositeOperation='destination-out'
      buffer.globalAlpha=journeyEase(progress*3)
      buffer.fillStyle=opening
      buffer.fillRect(0,0,800,450)
    }
    buffer.restore()
  }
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
    const spring=dive&&springRoute(a,b)
    const sea=dive&&sanctuaryRoute(a,b)
    const fade=sea?journeyEase((blend-.73)/.27)
      :spring?journeyEase((blend-.39)/.61)
      :dive?journeyEase((blend-.55)/.34)
      :grove?journeyEase((blend-.39)/.34)
      :aligned?journeyEase((blend-.16)/.74):blend
    if(aligned && fade===1)return draw(near,scene)
    if(!buffer || (sea&&!masked)){
      const c=document.createElement('canvas')
      c.width=canvas.width
      c.height=canvas.height
      masked=Boolean(sea)
      buffer=c.getContext('2d',{alpha:masked})
    }
    if(sea){
      // Both directions sample the same eased distance. Each adjacent pair
      // expands concurrently, with the nearer image opening at the landmark.
      const shore=journeyEase((blend-.065)/.26)
      if(shore<1){
        draw(wide,scene,true)
        const [x,y]=b.water.entry
        const q=blend/.325,z=1+1.24*q
        const dx=Math.min(0,Math.max(800*(1-z),q*(342-x)-x*(z-1)))
        const dy=Math.min(0,Math.max(450*(1-z),q*(222-y)-y*(z-1)))
        oceanLayer(shore,x*z+dx,y*z+dy,z,dx,dy)
      }
      if(shore>0)draw.passage(b,scene,blend)
      if(fade>0){
        oceanLayer(fade,500,151,1,0,0)
        draw(near,{...scene,reefArrival:fade},true)
      }
      if(shore<1||fade>0){
        ctx.save()
        ctx.setTransform(1,0,0,1,0,0)
        ctx.globalAlpha=1-(shore<1?shore:fade)**3
        ctx.drawImage(buffer.canvas,0,0)
        ctx.restore()
      }
      const hem=journeyEase((blend-.46)/.28)
      draw.border?.(wide,scene,1-hem)
      draw.border?.(near,scene,hem)
      return
    }
    if(dive || grove){
      // Use the existing transition buffer. Never composite all three
      // paintings at once. Reverse travel samples exactly the same path.
      const reveal=spring?journeyEase((blend-.07)/.29):dive?journeyEase((blend-.14)/.29):fade
      if(reveal<1){
        draw(wide,scene,true)
        buffer.drawImage(canvas,0,0)
      }
      if(dive && reveal>0){
        if(fade>0){
          draw(near,scene,true)
          buffer.drawImage(canvas,0,0)
        }
        draw.passage(b,scene,spring?journeyEase((blend-.07)/.93):journeyEase((blend-.14)/.75))
      }else if(grove && reveal>0)draw(near,scene,true)
      ctx.save()
      ctx.setTransform(canvas.width/800,0,0,canvas.height/450,0,0)
      if(reveal<1){
        const [x,y,max]=grove || b.water.entry
        const move=journeyEase(blend/(grove?.74:.45))
        const zoom=1+((spring?1.83:max??2.36)-1)*move
        // Clamp the focus pan to the painting bounds at every scale.
        const pan=(size,point,goal)=>Math.max(size*(1-zoom),Math.min(0,(goal-point)*move-point*(zoom-1)))
        ctx.translate(pan(800,x,400),pan(450,y,grove?182:190))
        ctx.scale(zoom,zoom)
        ctx.globalAlpha=1-reveal
        ctx.drawImage(buffer.canvas,0,0,800,450)
      }else if(spring&&fade>0){
        // Align the live Spring image by its painted waterline. The submerged
        // half rises into view first, while the distant shores dissolve.
        const line=b.anchor[1]
        const surface=line+(455-line)*(1-fade)
        const top=surface-line
        const unit=canvas.height/450
        // Translate the shore without stretching trees. Feather its leading
        // edge into the approach until it reaches the top of the screen.
        const feather=Math.min(54,top*3)
        const shore=journeyEase((fade-.21)/.79)
        if(shore>0){
          for(let i=0;i<12;i++){
            const h=feather/12,y=i*h
            ctx.globalAlpha=shore*journeyEase((i+.5)/12)
            ctx.drawImage(buffer.canvas,0,y*unit,canvas.width,h*unit,0,top+y,800,h)
          }
          ctx.globalAlpha=shore
          ctx.drawImage(buffer.canvas,0,feather*unit,canvas.width,(line-feather)*unit,
            0,top+feather,800,line-feather)
        }
        ctx.globalAlpha=1
        ctx.drawImage(buffer.canvas,0,line*unit,canvas.width,canvas.height-line*unit,
          0,surface,800,450-line)
      }else if(fade>0){
        const scale=1+.095*(1-fade)
        ctx.globalAlpha=fade
        ctx.translate(400,225)
        ctx.scale(scale,scale)
        ctx.drawImage(buffer.canvas,-400,-225+(b.water.marine?-16:16)*(1-fade),800,450)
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
    if(interrupted){
      // Keep the last composite registered at the instant of a redirect.
      // A small continuing push carries it through the short dissolve.
      const drift=.012*mix
      ctx.translate(-400*drift,-225*drift)
      ctx.scale(1+drift,1+drift)
    }else if(aligned){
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

// Fixed points of a modest push-in, measured in the final 800 × 450 view.
// A point inside the painting guarantees that all four edges remain covered.
export const compositions={
  coast:[['Cliff breakers',95,112,.17],['Mill and estuary',225,267,.19]],
  homestead:[['Meadow flowers',195,380,.16],['Pond edge',695,389,.17]],
  grove:[['Woodland pool',544,314,.18],['Falls through the leaves',429,173,.19]],
  kingdom:[['Mill race',92,277,.12],['Heron bank',725,388,.13]],
  tournament:[['Oak and pasture',124,294,.19],['Castle roofs',637,67,.16],['Flowering verge',315,403,.17]],
  ancientSpring:[['Lily roots',274,115,.12],['Spring bed',545,355,.11]],
  sunkenSanctuary:[['Open channel',339,74,.12],['Sunken arches',533,279,.12]]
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
