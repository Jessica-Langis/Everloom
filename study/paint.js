import {coastalWeather,cloudShadow} from './weather.js'
import {sprite,silhouette,rafters,patch} from './layers.js'
import {createHare} from './hare.js'

// For transparent plant sprites only. A point at height h moves h*slope
// horizontally, leaving the entire local root line fixed.
export function stemSlope(t,x,gust,exposure) {
  const phase=x*.071
  const flutter=.006*Math.sin(t*(1.16+.17*Math.cos(phase))+phase)
    +.003*Math.sin(t*2.31-phase)
  return exposure*(.014*Math.min(1.5,gust)+flutter)
}

export function createPainter(ctx,state,{yard,coast,atlas,sheet,verge,aged}) {
  const hare = createHare(sheet,state.fieldHare)
  const grass = sprite(atlas,22,615,610,561)
  const shadow = silhouette(grass)
  const assets = {
    damage:patch(aged,373,104,80,60,'M378 151 L397 127 414 122 420 114 451 110 447 126 419 145Z'),
    growth:patch(aged,262,166,110,110,'M265 236 L280 215 293 181 341 170 345 184 334 190 334 218 368 218 359 246 319 272 287 250Z')
  }
  const water = new Path2D('M639 413 Q685 406 738 395 L800 388 V440 L737 443Z')

  function pool(t,gust) {
    ctx.save()
    ctx.clip(water)
    if(state.paintWater)state.paintWater(ctx,t,'puddle')
    else for(let i=0;i<18;i++){
      const y=391+3*i
      const offset = (1+.55*gust)*(1.4*Math.sin(t*2.1+i*.83)+.55*Math.sin(i+t*3.2))
      ctx.drawImage(yard,620*2.09,y*2.09,180*2.09,6.27,620+offset,y,180,3)
    }
    ctx.restore()
  }

  function clump(x,y,w,h,t,shade,gust) {
    const wind = stemSlope(t,x,gust,.18)*(state.conditions?.plantMotion ?? 1)
    ctx.save()
    ctx.translate(x,y)
    ctx.save()
    ctx.globalAlpha = .42-.24*shade
    ctx.transform(1,0,-.58,-.17,0,0)
    ctx.drawImage(shadow,-w/2,-h,w,h)
    ctx.restore()
    ctx.transform(1,0,-wind,1,0,0)
    ctx.drawImage(grass,-w/2,-h,w,h)
    ctx.restore()
  }

  function paint(t,depth,shade) {
    ctx.setTransform(ctx.canvas.width/800,0,0,ctx.canvas.height/450,0,0)
    const front=state.weather ? coastalWeather(t) : null
    // Weather-adjusted wind (Assignment 6C); 1 without an environment.
    const drive=state.windDrive?.(state.conditions?.environment?.weather) ?? 1
    const gust=x=>(front?.gust(x) ?? 0)*drive
    const shadowAt=(x,y)=>shade+(1-shade)*(front?.cover(x,y) ?? 0)
    const mix = depth*depth*(3-2*depth)
    if (mix<1) {
      ctx.drawImage(yard,0,0,800,450)
      state.paintSky?.(ctx,state.conditions)
      state.paintCottage?.(ctx,'homestead',state.conditions)
      state.paintWater?.(ctx,t,'horizon')
      state.canopy?.(ctx,state.conditions,800,450)
      state.paintFox?.(ctx,state.conditions)
      state.paintBird?.(ctx,state.conditions)
      state.paintDoe?.(ctx,state.conditions)
      if(state.roof) ctx.drawImage(assets.damage,373,104,80,60)
      if(state.growth) {
        ctx.drawImage(assets.growth,262,166,110,110)
        clump(363,290,42,27,t,shadowAt(363,290),gust(363))
      }
      pool(t,gust(740))
      state.poolRings?.(ctx,state.conditions?.environment ? {...state.conditions,rain:state.conditions.environment.sites[2].rain}:state.conditions)
      state.paintLeaf?.(ctx,state.leaf)
      if(state.paintRabbits)state.paintRabbits(ctx,state.conditions,shadowAt,hare)
      else if(state.visit!==null) hare(ctx,t,state.rig,shadowAt,state.visit)
      state.paintMeadow?.(ctx,state.conditions,shadowAt)
      ctx.save()
      // Keep faint stray alpha above the tallest seed head off the walls.
      ctx.beginPath()
      ctx.rect(0,295,800,155)
      ctx.clip()
      // The occluder includes painted soil. Keep its registration fixed.
      ctx.drawImage(state.vergeFor?.(state.conditions)??verge,-6,162,812,293)
      ctx.restore()
      // Wet ground and snow continue across the foreground verge (6C).
      state.traceVerge?.(ctx,state.conditions)
      if(front)state.yardGrass?.(ctx,t,800,450,state.conditions,state.doe)
    }
    if (mix>0) {
      ctx.save()
      ctx.globalAlpha = mix
      // Hold the roof break in register while the surrounding weave recedes.
      const scale = 1+1.10*(1-mix)
      ctx.translate(446+63*(1-mix),291-170*(1-mix))
      ctx.scale(scale,scale)
      ctx.drawImage(coast,-446,-291,800,450)
      if(state.roof) ctx.drawImage(assets.damage,-25,-4,17,13)
      if(state.growth) ctx.drawImage(assets.growth,-40,6,13,9)
      ctx.restore()
    }
    if(front) cloudShadow(ctx,front.centre)
    if(shade>0){
      const wash=ctx.createLinearGradient(0,0,650,450)
      wash.addColorStop(0,'#a8b7c633')
      wash.addColorStop(.6,'#26355366')
      wash.addColorStop(1,'#13263f88')
      ctx.globalAlpha=shade
      ctx.fillStyle=wash
      ctx.fillRect(0,0,800,450)
      ctx.globalAlpha=1
    }
  }

  return {paint,assets}
}
