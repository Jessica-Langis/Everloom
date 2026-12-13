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
    const site={limb,x}
    dwell(ctx,{...site,travel:1},1.45,.65)
    dwell(ctx,{...site,frame:4},.5,2)
    const gather=!limb && ctx.random()<day.mast*(.4+day.hunger)
    if(gather){
      dwell(ctx,{...site,frame:5,gather},1,1.8)
      dwell(ctx,{...site,frame:4,gather},.32,.15)
      dwell(ctx,{...site,frame:3,gather},2+day.hunger,3)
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
    const p=a.travel?ease(a.travel>0?u:1-u):1
    const distance=(1-p)*(a.limb?263:161)
    return {distance,frame:a.frame??[6,7,8,7][Math.floor(distance/12)%4]}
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
export function groveActors(image,turn,seed,t,acorn){
  const bird=tit.sample(seed,t),s=red.sample(seed,t),actors={}
  if(bird)actors.nest=c=>{
    c.translate(285,224-19*bird.lift)
    c.globalAlpha=.85*bird.lift
    stamp(c,image,bird.frame,.115*resident(seed,'hollow','tit',731).scale)
  }
  if(s)actors.squirrel=c=>{
    const d=s.distance
    if(s.limb){
      c.translate(s.x+d,103-.69*d)
      c.rotate(-.6)
    }else{
      // Upper edge of the nearest raised root.
      c.clip(new Path2D('M370 400H716V605L624 581L581 581L525 593L474 580L370 529Z'))
      c.translate(s.x-d,582+.003*d*d)
      c.rotate(-Math.atan(.006*d))
    }
    const sign=(s.returning || s.travel===-1?-1:1)*(s.limb?-1:1)
    const sizeFactor=resident(seed,'oak','red',971).scale
    c.scale(sign*sizeFactor,sizeFactor)
    c.fillStyle='rgba(29,17,6,.46)'
    c.beginPath()
    c.ellipse(0,0,24,4,0,0,Math.PI*2)
    c.fill()
    if(s.frame===9){
      const size=s.limb?60:69
      c.globalAlpha=.91
      c.drawImage(turn,-size*.5,-size*.83,size,size)
    }else stamp(c,image,s.frame,s.limb?.166:.19)
    if(s.gather && acorn){
      // Muzzle and forepaw contacts relative to each painted ground anchor.
      const [x,y]=s.frame===5?[37,-4]:s.frame===4?[36,-26]:[16,-23]
      c.translate(x,y)
      c.rotate(-.55)
      c.globalAlpha=s.frame===5?Math.min(1,s.elapsed*4):
        s.frame===3?Math.min(1,(s.end-t)*3):1
      c.drawImage(acorn,-5.4,-5,11.2,10)
    }
  }
  return actors
}
