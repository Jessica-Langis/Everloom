import {stemSlope} from '../study/paint.js'
import {coastalWeather} from '../study/weather.js'
import {patches} from './meadow.mjs'
import {plate,silhouette} from '../study/layers.js'

// Cache the four transparent studies at display scale, including their shadows.
export function meadowPainter(sheet){
  const tufts=Array.from({length:4},(_,i)=>{
    const ctx=plate(320,160)
    ctx.imageSmoothingQuality='high'
    const w=sheet.width/2,h=sheet.height/2
    ctx.drawImage(sheet,i%2*w,Math.floor(i/2)*h,w,h,0,0,320,160)
    return {image:ctx.canvas,shadow:silhouette(ctx.canvas)}
  })
  return (ctx,scene,shade)=>{
    const front=coastalWeather(scene.seconds)
    const motion=scene.plantMotion ?? 1
    for(const [i,{x,y,w,h}] of patches.entries()){
      const {foliage,bloom,seedheads,winter}=scene.plants[i]
      const stages=[foliage,bloom,seedheads,winter]
      const wind=motion*stemSlope(scene.seconds,x,front.gust(x),i===1?.22:1)
      const offset=i===0?w*.32:-w*.26
      const companion=motion*stemSlope(scene.seconds,x+offset,front.gust(x+offset),.72)
      ctx.save()
      ctx.translate(x,y)
      for(const [stage,opacity] of stages.entries()){
        if(!opacity) continue
        const {image,shadow}=tufts[stage]
        // Smaller companion tufts grow through the same verge at different heights.
        if(i!==1){
          ctx.save()
          ctx.globalAlpha=opacity*.84
          ctx.translate(offset,2)
          ctx.transform(-.74,0,-companion*.57,.57,0,0)
          ctx.drawImage(image,-w/2,-h,w,h)
          ctx.restore()
        }
        ctx.save()
        ctx.globalAlpha=opacity*(.36-.16*shade(x,y))
        ctx.transform(1,0,-.58,-.14,0,-3)
        ctx.drawImage(shadow,-w/2,-h,w,h)
        ctx.restore()
        ctx.save()
        ctx.globalAlpha=opacity
        ctx.transform(i===1?-1:1,0,-wind,1,0,0)
        ctx.drawImage(image,-w/2,-h,w,h)
        ctx.restore()
      }
      ctx.restore()
    }
    for(const [i,bug] of scene.insects.entries()){
      if(!bug.opacity) continue
      const beat=scene.seconds*(37+i*3)+i
      ctx.save()
      ctx.translate(bug.x,bug.y-bug.rise+1.6*Math.sin(beat*.17))
      ctx.globalAlpha=bug.opacity
      ctx.fillStyle='#48301b'
      ctx.beginPath()
      ctx.ellipse(0,0,1.5,.78,-.2,0,Math.PI*2)
      ctx.fill()
      ctx.fillStyle='#ffdfa0'
      ctx.fillRect(-.6,-.6,.6,1.2)
      ctx.fillStyle='#fff2cbba'
      ctx.beginPath()
      ctx.ellipse(-.45,-1,1.35,.32+.46*(1+Math.sin(beat)),.7,0,2*Math.PI)
      ctx.fill()
      ctx.restore()
    }
  }
}
