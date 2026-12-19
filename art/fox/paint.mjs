import {gateFox} from './visit.mjs'

export function foxPainter(sheet,paint){
  // Gate survey at 3 pixels per yard unit. The rails, posts and both
  // braces remain in the original painting, in front of the visitor.
  const gaps=new Path2D('M205 101L310 101L287 121L225 120Z M206 109L218 120H206Z M206 137L234 138L255 157H206Z M258 138H273L265 145Z M206 173H239L219 190H206Z M206 202H209L206 205Z M335 106V121H321Z M302 138H336V158H281Z M286 174H336V192H306Z M263 175L281 192H242Z M226 205L300 206L314 216H214Z M324 207H335V217Z M205 222L337 224V233H205Z')
  return (c,scene)=>{
    const a=gateFox.sample(scene.seed,scene.seconds)
    if(!a)return
    c.save()
    c.translate(140,200)
    c.scale(1/3,1/3)
    c.clip(gaps)
    c.translate((a.x-140)*3,201)
    if(paint)paint(c,sheet,scene,a)
    else drawFoxPose(c,sheet,a)
    c.restore()
  }
}

export function drawFoxPose(c,sheet,a){
    c.scale(a.sign*1.19,1.19)
    c.globalAlpha=.91
    if(a.frame){
      const anchor=[0,83,80,72][a.frame]
      c.rotate(.009*Math.sin(a.elapsed*3))
      c.drawImage(sheet,155*a.frame,0,155,110,-anchor,-103,155,110)
    }else{
      const rise=1.6*Math.sin(2*a.stride)
      c.drawImage(sheet,0,0,155,79,-86,-107+rise,155,79)
      // Offset paired lower legs in opposition, pivoting below the coat.
      for(const [x,w,phase] of [[43,11,0],[54,36,Math.PI],[90,14,Math.PI+.7],[104,36,.7]]){
        c.save()
        c.translate(x+w/2-86,-28+rise)
        c.rotate(.45*Math.sin(a.stride+phase))
        c.drawImage(sheet,x,78,w,32,-w/2,-1,w,32)
        c.restore()
      }
    }
}
