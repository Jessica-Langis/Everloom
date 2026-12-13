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
    const frame=ctx.choose([[0,4],[2,1]])
    dwell(ctx,{frame,rise:1},.4,.45)
    dwell(ctx,{frame},1,4)
    if(!frame && ctx.random()<.7)dwell(ctx,{frame:1},.6,3)
    dwell(ctx,{frame:0,rise:-1},.35,.36)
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
    const limb=ctx.random()<.45
    const x=limb?510+ctx.random()*36:534+ctx.random()*55
    const site={limb,x}
    dwell(ctx,{...site,travel:1},1.45,.65)
    dwell(ctx,{...site,frame:4},.5,2)
    const frame=limb?5:ctx.choose([[3,2],[5,3]])
    dwell(ctx,{...site,frame},1.4,6)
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
export function groveActors(image,turn,seed,t,climate){
  const bird=tit.sample(seed,t),s=red.sample(seed,t),actors={}
  if(bird)actors.nest=c=>{
    c.translate(285,224-19*bird.lift)
    c.globalAlpha=.85*bird.lift
    stamp(c,image,bird.frame,.115)
  }
  if(s)actors.squirrel=c=>{
    // A ground-feeding squirrel uncovers a nut in the autumn litter.
    // Only expose it during nose-down foraging.
    const harvest=climate?.oak.fruit??0
    const feed=harvest && !s.limb && red.plan(seed,Math.floor(t/red.interval)).find(a=>a.frame===5)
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
    c.scale(sign,1)
    c.fillStyle='rgba(29,17,6,.46)'
    c.beginPath()
    c.ellipse(0,0,24,4,0,0,Math.PI*2)
    c.fill()
    if(s.frame===9){
      const size=s.limb?60:69
      c.globalAlpha=.91
      c.drawImage(turn,-size*.5,-size*.83,size,size)
    }else stamp(c,image,s.frame,s.limb?.166:.19)
    if(feed && t>feed.start && t<feed.end){
      c.globalAlpha=harvest*Math.min(1,(t-feed.start)*4,(feed.end-t)*4)
      c.fillStyle='#a37432'
      c.beginPath()
      c.ellipse(38,-4,3.8,2.8,-.5,0,Math.PI*2)
      c.fill()
      c.fillStyle='#50361d'
      c.fillRect(34,-6,3,5)
    }
  }
  return actors
}
