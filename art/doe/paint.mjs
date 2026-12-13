import {wildlifeClip} from '../../engine/wildlife-clip.mjs'
import {yardDoe} from './visit.mjs'

import {doeCells} from './cells.mjs'

export function doePainter(atlas){
  const poses=doeCells.map(([x,y,r,u,back],i)=>
    [i*120,0,r-x,back+38-y,i*120+u-x,back-y+60])
  const clip=(frames,ms)=>wildlifeClip(atlas,frames.map((id,i)=>[...poses[id],ms[i]??ms[0]]))
  const walk=clip([0,1,2,3,4,5,6,7],[100])
  const watch=clip([18,17,16,15,14,15,16,17,18],[80,60,75,95,430,65,60,65,70])
  const browse=clip([8,9,10,11,12,13,12,11,10,9,8],[70,80,90,100,120,260,90,65,50,40,35])
  const cover=new Path2D('M150 110 L151 140 156 158 163 180 170 198 182 207 199 205 208 209 219 211 231 206 242 208 253 204 264 207 281 204 296 207 309 208 320 203 331 206 346 204 358 201 378 202 380 182 379 167 369 164 363 157 353 150 347 140 337 125 320 110 Z')
  return (ctx,scene)=>{
    const a=yardDoe.sample(scene.seed,scene.seconds)
    if(!a)return
    ctx.save()
    ctx.scale(800/1672,450/941)
    ctx.translate(0,280)
    ctx.clip(cover)
    const motion=a.kind==='walk'?walk:a.kind==='watch'?watch:browse
    const time=a.kind==='walk'?((a.x-a.from)%44)/44:a.elapsed/(a.end-a.start)
    motion.draw(ctx,time*motion.duration,a.x+12,228,.75)
    ctx.restore()
  }
}
