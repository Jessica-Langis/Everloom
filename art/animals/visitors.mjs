import {resident,departure} from '../../engine/resident.mjs'
import {excursionEngine} from '../../engine/behavior.mjs'

const ease=u=>u*u*(3-2*u)
function dwell(ctx,action,min,range){
  ctx.add(action,min+range*ctx.random())
}
export const tit=excursionEngine({
  salt:731,interval:73,
  plan(ctx){
    if(ctx.random()<.25)return
    dwell(ctx,{hidden:true},1,44)
    const bird=resident(ctx.seed,'hollow','tit',731)
    const day=departure(ctx,bird)
    if(day.shelter)return
    const frame=ctx.choose([[0,4],[2,day.nesting?1+bird.preference*2:0]])
    dwell(ctx,{frame,rise:1},.4,.45)
    dwell(ctx,{frame},1,4)
    if(!frame && ctx.random()<.7)dwell(ctx,{frame:1},.6,3)
    dwell(ctx,{frame,rise:-1},.35,.36)
  },
  pose(a,u){
    return {lift:a.rise?ease(a.rise>0?u:1-u):1}
  }
})

// Look out from behind a root or descend from the canopy onto the oak limb.
export const red=excursionEngine({
  salt:971,interval:134,
  plan(ctx){
    if(ctx.random()<.31)return
    dwell(ctx,{hidden:true},2,87)
    const squirrel=resident(ctx.seed,'oak','red',971)
    const day=departure(ctx,squirrel)
    if(day.shelter)return
    const limb=ctx.random()<.34+.31*squirrel.preference-.42*day.mast*day.hunger
    const x=limb?510+ctx.random()*36:534+ctx.random()*55
    // Root visits can include a bound over the fork. Keep the route fixed
    // for the whole outing, even when observed after a clock jump.
    const site={limb,x,bound:!limb && x>549 && x<578}
    dwell(ctx,{...site,travel:1},1.45,.65)
    dwell(ctx,{...site,frame:4},.5,2)
    const gather=!limb && ctx.random()<day.mast*(.4+day.hunger)
    if(gather){
      dwell(ctx,{...site,frame:5,gather},1,1.8)
      dwell(ctx,{...site,frame:4,gather},.32,.15)
      // Litter within reach of the left end of the root. A squirrel
      // with less immediate need for food can push its find into cover.
      const store=x<550 && ctx.random()>day.hunger*.65
      dwell(ctx,{...site,frame:3,gather,store},store?.6:2+day.hunger,store?.6:3)
      if(store){
        dwell(ctx,{...site,frame:4,store},.23,.14)
        dwell(ctx,{...site,frame:5,bury:true},1.6,1.5)
      }
    }else{
      const frame=limb?5:ctx.choose([[3,2],[5,2+day.hunger*3]])
      dwell(ctx,{...site,frame},1.4,6)
    }
    dwell(ctx,{...site,frame:4},.5,2)
    dwell(ctx,{...site,frame:9},.25,.65)
    dwell(ctx,{...site,frame:4,returning:true},.15,.38)
    dwell(ctx,{...site,travel:-1},1.25,.52)
  },
  pose(a,u){
    if(!a.travel)return {distance:0,lift:0}
    // The sheet's eight leap beats compress to plant, reach and recovery.
    // Use distance for stride phase so slower approaches shorten the cadence.
    const length=a.limb?263:a.x-282
    const distance=length*ease(a.travel===1?1-u:u)
    // End each approach on a planted beat. No airborne pose at either
    // end of the leap, at the final short step, or on reversing the route.
    const jump=a.bound && distance>5 && distance<82
    const steps=a.limb?8:7
    const beat=!a.bound?distance/length*steps:
      distance>=82?5*(distance-82)/(length-82):
      jump?(distance-5)/77:0
    const phase=beat%1
    const progress=a.travel===1?1-phase:phase
    const flight=Math.min(1,Math.max(0,(progress-.13)/.74))
    const lift=(jump?20:a.limb?1.5:4)*4*flight*(1-flight)
    const frame=distance<5?4:progress<.24?7:progress<.57?8:progress<.84?6:7
    return {distance,frame,lift,pitch:jump?-.27*Math.sin(progress*2*Math.PI):0}
  }
})

const frames=[
  [110,33,350,265,285,285],[675,26,290,272,829,285],[1200,32,387,265,1354,285],
  [90,310,360,315,277,611],[590,325,440,295,818,609],[1125,325,450,300,1354,606],
  [14,652,502,232,324,872],[559,660,507,225,873,872],[1110,663,532,222,1436,873]
]
function stamp(c,image,i,scale){
  const [x,y,w,h,u,v]=frames[i]
  c.drawImage(image,x,y,w,h,(x-u)*scale,(y-v)*scale,w*scale,h*scale)
}
// Separate the plume from the back on the already transparent visitor
// sheet. Bounds and pivots are in native pixels relative to the paw anchor.
// A small overlap under the rump keeps fur continuous at the joint.
const plumes=[
  [-48,-82,'M-190 -310H10V-170Q-95 -132 -51 -18L-190 -30Z'],
  [-92,-72,'M-240 -300H-40V-145Q-116 -120 -86 -27L-240 -20Z'],
  [-101,-76,'M-240 -300H-50V-159Q-134 -118 -97 -25L-240 -20Z'],
  ...Array(3).fill([-98,-81,'M-340 -196H-106L-92 -48H-340Z'])
]
const plumeCache=new WeakMap()
function squirrelStamp(c,image,i,scale,t,s){
  let poses=plumeCache.get(image)
  if(!poses){poses=[];plumeCache.set(image,poses)}
  const [x,y,w,h,u,v]=frames[i]
  const [px,py,path]=plumes[i-3]
  if(!poses[i]){
    const mask=new Path2D(path)
    poses[i]=[true,false].map(tail=>{
      const tile=document.createElement('canvas')
      tile.width=w;tile.height=h
      const g=tile.getContext('2d')
      g.translate(u-x,v-y)
      g.drawImage(image,x,y,w,h,x-u,y-v,w,h)
      g.globalCompositeOperation=tail?'destination-in':'destination-out'
      if(!tail)g.translate(-10,0)
      g.fill(mask)
      return tile
    })
  }
  const [tail,body]=poses[i]
  const flick=Math.max(0,Math.sin(t*2.31+s.x))**6
  const turn=s.travel?.045*Math.sin(t*12):.033*Math.sin(t*3.7)+.12*flick*Math.sin(t*13)
  c.save()
  c.scale(scale,scale)
  c.save()
  c.translate(px,py)
  c.rotate(turn)
  c.drawImage(tail,x-u-px,y-v-py)
  c.restore()
  c.drawImage(body,x-u,y-v)
  c.restore()
}

// Blend only the short weight transfer between stationary painted poses.
// Compose on transparent pixels so the bark never bleeds through the torso.
let transferTile,poseTile
function settle(c,image,s,t,seed){
  const scale=s.limb?.166:.19
  const duration=.095
  const last=!s.travel && s.elapsed<duration && red.sample(seed,s.start-.001)
  if(!last || last.frame===9 || last.frame===s.frame || last.travel)
    return squirrelStamp(c,image,s.frame,scale,t,s)
  if(!transferTile){
    transferTile=document.createElement('canvas')
    transferTile.width=256
    transferTile.height=160
    poseTile=transferTile.cloneNode()
  }
  const g=transferTile.getContext('2d')
  g.reset()
  const u=ease(s.elapsed/duration)
  const layer=poseTile.getContext('2d')
  // Merge tail and body first. Additive blending of overlapping fur
  // would otherwise leave a bright seam across the haunch.
  for(const pose of [last,s]){
    layer.reset()
    layer.setTransform(2,0,0,2,128,140)
    squirrelStamp(layer,image,pose.frame,scale,t,pose)
    g.globalAlpha=pose===last?1-u:u
    g.globalCompositeOperation='lighter'
    g.drawImage(poseTile,0,0)
  }
  c.drawImage(transferTile,-64,-70,128,80)
}

// Upper edges of the painted oak limb and raised root (native Grove pixels).
export const limbEdge=x=>118-.12*(x-510)
// Native survey from the dark cavity up onto the sunlit root.
export const rootEdge=x=>x<330 ? 634 : x<413 ? 634-(x-330)*.52 :
  x<470 ? 590.84+(x-413)*.32 : 609.08+(x-470)*.35
export function groveActors(image,turn,seed,t,acorn,nest){
  const bird=tit.sample(seed,t),s=red.sample(seed,t),actors={}
  if(bird||nest?.occupancy)actors.nest=c=>{
    // The stage is an estimate. Show lining inside the existing hollow,
    // never invent a chick or schedule an extra visit.
    if(nest?.occupancy){
      c.save()
      // Once feeding starts the existing lining is more exposed.
      const feeding=nest.stage==='feed'?Math.min(1,(nest.progress-.6)*5):0
      c.globalAlpha=.5+.28*nest.activity+.14*feeding
      // Keep the lining inside the existing hollow as it fills out.
      c.lineWidth=nest.stage==='build'?1.1+.25*Math.min(1,nest.progress*4):1.35+.35*feeding
      const count=nest.stage==='build'?Math.ceil(nest.progress*48):12
      for(let i=0;i<count;i++){
        const x=414+i*1.5,y=232-i%4
        c.strokeStyle=['#a58043','#715832','#d1b177'][i%3]
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5,y+2,x+9,y-2);c.stroke()
      }
      c.restore()
    }
    if(!bird)return
    c.translate(425,257-19*bird.lift)
    c.globalAlpha=.85*bird.lift
    const titTraits=resident(seed,'hollow','tit',731)
    c.filter='saturate('+(.79+.42*titTraits.preference)+')'
    stamp(c,image,bird.frame,.115*titTraits.scale)
  }
  if(s)actors.squirrel=c=>{
    const d=s.distance
    if(s.limb){
      c.translate(s.x+d,limbEdge(s.x+d))
      c.rotate(-Math.atan(.12))
    }else{
      const x=s.x-d
      c.translate(x,rootEdge(x))
      c.rotate(Math.atan((rootEdge(x+16)-rootEdge(x-16))/32))
      // Emerge from the shaded hollow with the entire tail intact.
      c.globalAlpha*=ease(Math.max(0,Math.min(1,(x-282)/52)))
    }
    const sign=(s.returning || s.travel===-1?-1:1)*(s.limb?-1:1)
    const {scale:sizeFactor,preference}=resident(seed,'oak','red',971)
    c.scale(sign*sizeFactor,sizeFactor)
    c.fillStyle='rgba(29,17,6,'+(.46/(1+s.lift*.18))+')'
    c.beginPath()
    c.ellipse(0,0,24,4,0,0,Math.PI*2)
    c.fill()
    c.translate(0,-s.lift)
    const pulse=Math.sin(s.elapsed*16)*Math.sin(s.elapsed*5)
    // Dip from the haunches for a bite or two short raking strokes.
    const nod=s.bury?.062*pulse:s.frame===3?.022*pulse:s.frame===5?.028*Math.sin(t*5):0
    c.rotate((s.pitch||0)+nod)
    // One coat per resident, independent of the visit, weather and camera.
    c.save()
    c.filter='saturate('+(.79+.42*preference)+') brightness('+(.93+.14*preference)+')'
    if(s.frame===9){
      const size=s.limb?60:69
      c.globalAlpha=.91
      c.drawImage(turn,-size*.5,-size*.83,size,size)
    }else settle(c,image,s,t,seed)
    c.restore()
    if((s.gather || s.store || s.bury) && acorn){
      // Muzzle and forepaw contacts relative to each painted ground anchor.
      const reach=ease(Math.min(1,s.elapsed/.095))
      let x=37,y=-4
      if(s.frame===4){
        x=s.store?16+20*reach:37-reach
        y=s.store?-23-3*reach:-4-22*reach
      }else if(s.frame===3){
        x=36-20*reach
        y=-26+3*reach
      }else if(s.bury){
        x=36+reach
        y=-26+22*reach
      }
      const depth=s.bury?ease(Math.min(1,s.elapsed/(s.end-s.start)*1.5)):0
      if(s.bury){
        c.beginPath()
        c.rect(24,-38,26,38)
        c.clip()
      }
      c.translate(x,y+depth*10)
      c.rotate(-.55)
      c.globalAlpha=s.store || s.bury?1:s.frame===5?Math.min(1,s.elapsed*4):
        s.frame===3?Math.min(1,(s.end-t)*3):1
      c.drawImage(acorn,-5.4,-5,11.2,10)
    }
  }
  return actors
}
