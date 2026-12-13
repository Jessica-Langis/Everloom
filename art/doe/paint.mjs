import {wildlifeClip} from '../../engine/wildlife-clip.mjs'
import {yardDoe} from './visit.mjs'
import {doeCells} from './cells.mjs'

// Four offset stance cycles. Travel determines phase so a planted foot
// moves back relative to the shoulder at the same rate the body advances.
function doeLeg(c,rear,far,travel,amount,width,facing=1,spread=0){
  const cycle=(travel/48+(rear?.25:0)+(far?.5:0))%1
  const swing=Math.max(0,(cycle-.6)/.4)
  const dx=amount*(swing?28.8*(swing-.5):14.4-48*cycle)
  const lift=amount*9*Math.sin(Math.PI*swing)
  const hip=(rear?-21:15)*width+(far?3:-2)*facing+(far?1:-1)*spread
  const foot=hip+dx+(rear?-5:0)*facing,base=(far?-1:0)-lift
  const knee=hip+dx*.42+(rear?-6:1)*facing+(rear?-1:1)*lift*.6
  const h=rear?-17:-16
  const shade=c.createLinearGradient(hip-4,-39,hip+3,-35)
  shade.addColorStop(0,far?'#563621':'#714221')
  shade.addColorStop(.55,far?'#855733':'#a26a39')
  shade.addColorStop(1,far?'#78502e':'#bd8d58')
  c.beginPath()
  c.moveTo(hip-3.7,-42)
  c.quadraticCurveTo(hip-3,-30,knee-1.6,h)
  c.lineTo(foot-1.3,base-1)
  c.lineTo(foot+2,base)
  c.lineTo(foot+1,base-3)
  c.lineTo(knee+1.6,h)
  c.quadraticCurveTo(hip+3,-30,hip+3.7,-42)
  c.closePath()
  c.fillStyle=shade
  c.fill()
  c.lineWidth=.55
  c.strokeStyle='#63432b'
  c.stroke()
  c.beginPath()
  c.moveTo(knee+1,h)
  c.lineTo(foot+.5,base-3)
  c.strokeStyle='#ce995d'
  c.stroke()
  c.beginPath()
  c.ellipse(foot+.5,base-1,2.1,1.2,.26,0,Math.PI*2)
  c.fillStyle='#443120'
  c.fill()
}

export function doePainter(atlas){
  const poses=doeCells.map(([x,y,r,b,u,v],i)=>
    [i*120,0,r-x,b-y,i*120+u-x,v-y])
  const clip=(ids,ms)=>wildlifeClip(atlas,ids.map((id,i)=>[...poses[id],ms[i]??ms[0]]))
  const stand=clip([0],[1])
  // Keep the face at its painted width. The shoulders follow the gaze,
  // with the two flank layers meeting underneath the forward-facing neck.
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  // Blend on transparent pixels so the gate never shows through the coat.
  let layer
  function pivot(ctx,u){
    const heading=1-2*ease((u-.14)/.72)
    const gaze=1-2*ease((u-.09)/.72)
    const front=ease(u/.15)*ease((1-u)/.15)
    const arc=Math.sin(Math.PI*u)
    const width=.66+.34*heading*heading
    const bob=-1.4*arc*Math.cos(4*Math.PI*u)
    for(const far of [true,false])for(const rear of [true,false]){
      const step=1-2*ease((u-(rear ? .24 : .08))/.68)
      doeLeg(ctx,rear,far,u*72,.42*arc,step,step,(rear?4:7)*(1-step*step))
    }
    if(!layer){
      const canvas=document.createElement('canvas')
      canvas.width=240
      canvas.height=160
      layer=canvas.getContext('2d')
      layer.setTransform(2,0,0,2,120,200)
    }
    const c=layer
    c.clearRect(-60,-100,120,80)
    c.save()
    c.globalCompositeOperation='lighter'
    c.translate(0,bob)
    const side=u<.5?1:-1
    if(front<1){
      c.save()
      c.scale(side,1)
      c.globalAlpha*=1-front
      stand.draw(c,0,0,0,1)
      c.restore()
    }
    if(front>0){
      const mix=ease((u-.38)/.24)
      for(const dir of [1,-1]){
        const weight=dir===1?1-mix:mix
        if(!weight)continue
        c.save()
        c.globalAlpha*=front*weight
        c.scale(dir*width,1)
        c.drawImage(atlas,720,34,69,31,-32,-62,69,31)
        c.restore()
      }
      c.save()
      c.globalAlpha*=front
      c.globalCompositeOperation='source-over'
      // Keep the ears clear of the shoulders while the neck swings.
      const head=30*gaze
      c.drawImage(atlas,766,0,34,27,head-16,-92,34,27)
      c.translate(head,-65)
      c.transform(1,0,(16*heading-head)/21,1,0,0)
      c.drawImage(atlas,770,27,20,22,-12,-.4,20,22)
      c.restore()
    }
    c.restore()
    ctx.drawImage(c.canvas,-60,-100,120,80)
  }
  const graze=clip([0,1,2,3,4,5,4,5,3,2,1,0],[80,55,60,90,200,140,100,90,55,45,35,50])
  const settle=clip([8,9,10,11,12],[210,150,160,190,290])
  const rise=clip([12,11,10,9,8],[180,180,190,200,250])
  const rest=clip([12,13,12],[420,160,420])
  const oak=new Path2D('M70 160L71 196 80 228 92 245 104 264 115 275 129 294 151 305 165 320H800V160Z')
  return (ctx,scene)=>{
    const a=yardDoe.sample(scene.seed,scene.seconds)
    if(!a)return
    const angle=(a.kind==='turn'?a.u:a.phase)*Math.PI
    const scale=.96-.20*a.phase
    const folding={settle,rise,rest}[a.kind]
    const turning=a.kind==='turn'
    const stride=a.kind==='walk'?Math.min(1,(a.end-a.start)*Math.min(a.u,1-a.u)*4):0
    const travel=Math.abs(a.x-a.from)
    ctx.save()
    if(a.returning)ctx.clip(oak)
    ctx.translate(a.x+20*Math.sin(angle),a.y)
    ctx.scale((a.returning?-1:1)*scale,scale)
    const width=1-.32*Math.sin(angle)**2
    const shadow=ctx.createRadialGradient(0,0,0,0,0,38)
    shadow.addColorStop(0,'#28170699')
    shadow.addColorStop(1,'#28170600')
    ctx.save()
    ctx.scale(width,folding?.23:.16)
    ctx.fillStyle=shadow
    ctx.fillRect(-38,-38,76,76)
    ctx.restore()
    if(turning){
      pivot(ctx,a.u)
    }else if(folding){
      folding.draw(ctx,a.u*folding.duration,0,0,1)
    }else{
      for(const far of [true,false])for(const rear of [true,false])
        doeLeg(ctx,rear,far,travel,stride,width)
      const motion=a.kind==='graze'?graze:stand
      const bob=stride*1.1*Math.sin(travel*Math.PI/12)
      motion.draw(ctx,a.u*motion.duration,0,bob,1)
    }
    ctx.restore()
  }
}
