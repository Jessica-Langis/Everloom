import {windDrive} from './weather.mjs'
import {stemSlope} from '../study/paint.js'
import {coastalWeather} from '../study/weather.js'
import {patches} from './meadow.mjs'
import {plate} from '../study/layers.js'

// Cache the four transparent studies at display scale, including their shadows.
export function meadowPainter(sheet){
  const tufts=Array.from({length:4},(_,i)=>{
    const ctx=plate(320,160)
    ctx.imageSmoothingQuality='high'
    const w=sheet.width/2,h=sheet.height/2
    ctx.drawImage(sheet,i%2*w,Math.floor(i/2)*h,w,h,0,0,320,160)
    // Let the painted ground show through the dense cut edge of each tuft.
    const fade=ctx.createLinearGradient(0,110,0,151)
    fade.addColorStop(0,'#000')
    fade.addColorStop(.65,'#0006')
    fade.addColorStop(1,'#0000')
    ctx.globalCompositeOperation='destination-in'
    ctx.fillStyle=fade
    ctx.fillRect(0,0,320,160)
    return ctx.canvas
  })
  // A compressed copy of the entire sprite left a hard horizontal stripe.
  const contact=plate(160,32)
  contact.scale(80,16)
  const falloff=contact.createRadialGradient(1,1,0,1,1,1)
  falloff.addColorStop(0,'#302414')
  falloff.addColorStop(1,'#30241400')
  contact.fillStyle=falloff
  contact.fillRect(0,0,2,2)
  return (ctx,scene,shade)=>{
    const air=coastalWeather(scene.seconds),drive=windDrive(scene.environment?.weather)
    const front={...air,gust:x=>air.gust(x)*drive}
    const motion=scene.plantMotion ?? 1
    for(const [i,{x,y,w,h}] of patches.entries()){
      const {foliage,bloom,seedheads,winter}=scene.plants[i]
      const stages=[foliage,bloom,seedheads,winter]
      const wind=1.26*motion*stemSlope(scene.seconds,x,front.gust(x),i===1?.22:1)
      const offset=i===0?w*.32:-w*.26
      const companion=1.26*motion*stemSlope(scene.seconds,x+offset,front.gust(x+offset),.72)
      ctx.save()
      ctx.translate(x,y)
      ctx.save()
      ctx.globalAlpha=Math.min(1,foliage+bloom+seedheads+winter)*(.27-.12*shade(x,y))
      // Short projected canopy shade. Match the lateral tip displacement
      // over a fifth of the stem height, with zero drift at ground level.
      ctx.transform(1,0,-5*wind,1,0,0)
      ctx.drawImage(contact.canvas,-w*.43,-h*.24,w*.9,h*.31)
      ctx.restore()
      for(const [stage,opacity] of stages.entries()){
        if(!opacity) continue
        const image=tufts[stage]
        // Fern fronds and basal leaves share a single plate. Keep both still.
        const flexible=stage!==0
        // Smaller companion tufts grow through the same verge at different heights.
        if(i!==1){
          ctx.save()
          ctx.globalAlpha=opacity*.84
          ctx.translate(offset,2)
          ctx.transform(-.74,0,flexible ? -companion*.57 : 0,.57,0,0)
          ctx.drawImage(image,-w/2,-h,w,h)
          ctx.restore()
        }
        ctx.save()
        ctx.globalAlpha=opacity
        ctx.transform(i===1?-1:1,0,flexible ? -wind : 0,1,0,0)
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
