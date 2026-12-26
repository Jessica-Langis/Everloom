import {wildlifeClip} from '../../engine/wildlife-clip.mjs'
import {yardDoe,yardCompanion} from './visit.mjs'
import {doeCells} from './cells.mjs'
import {doeLegPainter} from './legs.mjs'

export function doePainter(atlas,buck){
  const adult=deerPainter(atlas,null,'doe')
  let young,stag
  return (ctx,scene)=>{
    const doe=yardDoe.sample(scene.seed,scene.seconds)
    if(doe)adult(ctx,doe)
    if(!buck)return
    const other=yardCompanion.sample(scene.seed,scene.seconds)
    if(!other)return
    const paint=other.role==='buck'?(stag??=deerPainter(atlas,buck,'buck')):
      (young??=deerPainter(atlas,null,'fawn'))
    paint(ctx,other)
  }
}

const jointCoats=new WeakMap()
function jointCoat(atlas,poses){
  if(jointCoats.has(atlas))return jointCoats.get(atlas)
  // Soften the two cut ends over the far legs only. The rest of each
  // original pose, including the grazing muzzle, remains untouched.
  const coat=document.createElement('canvas')
  coat.width=atlas.width
  coat.height=atlas.height
  const g=coat.getContext('2d')
  g.drawImage(atlas,0,0)
  g.globalCompositeOperation='destination-out'
  for(const [,,,,u,v] of poses.slice(0,6)){
    for(const [x,y,r] of [[-17,-40,8],[18,-36,7]]){
      const blend=g.createRadialGradient(u+x,v+y,1,u+x,v+y,r)
      blend.addColorStop(0,'#000a')
      blend.addColorStop(1,'transparent')
      g.fillStyle=blend
      g.fillRect(u+x-r,v+y-r,2*r,2*r)
    }
  }
  jointCoats.set(atlas,coat)
  return coat
}

export function deerPainter(atlas,buck,role){
  const young=role==='fawn'
  function dapples(c,back){
    c.save()
    c.fillStyle='#fff1c1'
    for(let i=0;i<(back?10:29);i++){
      if(i%7===3)continue
      const x=(back?(i%5)*4-8:i%10*5-26)+1.5*Math.sin(i*13.5)
      const y=(back?-60:-59)+Math.floor(i/(back?5:10))*4+1.52*Math.sin(i*2.6)
      c.globalAlpha=.42+.22*Math.cos(i*7)
      c.beginPath()
      c.ellipse(x,y,1.19+.34*Math.cos(i*4),.79,.36*Math.sin(i),0,Math.PI*2)
      c.fill()
    }
    c.restore()
  }
  const doeLeg=doeLegPainter(atlas,buck)
  const poses=doeCells.map(([x,y,r,b,u,v],i)=>
    [i*120,0,r-x,b-y,i*120+u-x,v-y])
  const coat=buck?atlas:jointCoat(atlas,poses)
  const clip=(ids,ms)=>wildlifeClip(coat,ids.map((id,i)=>[...poses[id],ms[i]??ms[0]]))
  // Round off only the two clipped leg ends. Keep the muzzle clear when
  // browsing, and keep the original plate and the belly between them intact.
  const joins=new Path2D('M-60 -110H65V12H34L32 -47 Q30 -44 27 -42 Q21 -36 10 -37 C-4 -36 -9 -40 -15 -42 Q-22 -38 -29 -42 H-60Z')
  const grazingJoins=new Path2D('M-60 -110H65V12H26V-38 Q20 -36 10 -37 C-4 -36 -9 -40 -15 -42 Q-22 -38 -29 -42 H-60Z')
  const stand=clip([0],[1])
  function profile(ctx,motion,time,distance,stride,bob,listen=0){
    for(const rear of [true,false])doeLeg(ctx,rear,true,distance,stride)
    ctx.save()
    ctx.translate(0,bob)
    if(listen){
      ctx.translate(-15,-46)
      ctx.rotate(listen)
      ctx.translate(15,46)
    }
    if(buck){
      ctx.drawImage(buck,-39,-105,102,69)
    }else{
      ctx.clip(motion===stand?joins:grazingJoins)
      motion.draw(ctx,time,0,0,1)
      if(young){
        // Extend the head about the nape without moving the shoulder.
        ctx.drawImage(atlas,63,0,33,25,28,-92,38,28)
        dapples(ctx,false)
      }
    }
    ctx.restore()
    for(const rear of [true,false])doeLeg(ctx,rear,false,distance,stride)
  }
  const graze=clip([0,1,2,3,4,5,4,5,3,2,1,0],[80,55,60,90,200,140,100,90,55,45,35,50])
  const settle=clip([8,9,10,11,12],[210,150,160,190,290])
  const rise=clip([12,11,10,9,8],[180,180,190,200,250])
  const rest=clip([12,13,12],[420,160,420])
  return (ctx,a)=>{
    const scale=(.96-.11*Math.min(1,Math.max(0,a.x/800)))*(young?.62:buck?1.075:1)
    const length=scale*(young?.89:buck?1.04:1)
    const folding={settle,rise,rest}[a.kind]
    const stride=a.kind==='walk'?Math.min(1,(a.end-a.start)*Math.min(a.u,1-a.u)*4):0
    const travel=Math.abs(a.x-a.from)
    ctx.save()
    ctx.translate(a.x,a.y)
    ctx.scale(length,scale)
    const shadow=ctx.createRadialGradient(0,0,0,0,0,38)
    shadow.addColorStop(0,'#28170699')
    shadow.addColorStop(1,'#28170600')
    ctx.save()
    ctx.scale(1,folding?.23:.16)
    ctx.fillStyle=shadow
    ctx.fillRect(-38,-38,76,76)
    ctx.restore()
    if(folding){
      folding.draw(ctx,a.u*folding.duration,0,0,1)
    }else{
      const motion=a.kind==='graze'?graze:stand
      const attention=a.kind==='listen'?Math.sin(Math.PI*a.u)**2:0
      const listen=-attention*(.023+.011*Math.sin(a.u*9))
      profile(ctx,motion,a.u*motion.duration,travel/length,stride,stride*1.1*Math.sin(travel*Math.PI/12),listen)
    }
    ctx.restore()
  }
}
