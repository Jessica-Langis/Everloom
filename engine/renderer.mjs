import {clothInterior,tapestryMotion} from './tapestry.mjs'
import {fieldHare} from './hare-painter.mjs'
import {coastMotion} from './coast-motion.mjs'
import {woodlandPainter} from './woodland.mjs'
import {meadowPainter} from './flowers.mjs'
import {precipitation,poolRings} from './showers.mjs'
import {paintLeaf} from './leaf.mjs'
import {createPainter} from '../study/paint.js'
import {cloudShadow,coastalWeather} from '../study/weather.js'

export const views=[
  {id:'tapestry',anchor:[446,291],zoom:1.28},
  {id:'coast',anchor:[536,271],zoom:1.88},
  {id:'homestead',anchor:[509,121]}
]

export async function loadPaintings() {
  const files={forage:'forage',spring:'spring',autumn:'autumn',winter:'winter',flowers:'meadow',coast:'coast',fold:'fold',yard:'yard',sheet:'hare',atlas:'atlas',aged:'aged',verge:'verge'}
  const entries=await Promise.all(Object.entries(files).map(async ([id,name])=>{
    const image=new Image()
    const path=['spring','autumn','winter'].includes(name)?'./'+name+'.webp':['meadow','forage'].includes(name)?'./'+name+'.png':name==='fold'?'../gallery/fold.png':'../study/art/'+name+'.png'
    image.src=typeof embedded==='undefined'?new URL(path,import.meta.url):embedded[name]
    await image.decode()
    if(!image.naturalWidth) throw new Error(name)
    return [id,image]
  }))
  return Object.fromEntries(entries)
}

export function renderer(canvas,art) {
  const ctx=canvas.getContext('2d',{alpha:false})
  const state={fieldHare:fieldHare(art.forage),weather:true,rig:true,paintMeadow:meadowPainter(art.flowers),paintLeaf,poolRings}
  const {paint,assets}=createPainter(ctx,state,art)
  const coastFor=woodlandPainter(art)

  const textile=tapestryMotion(art.coast)
  const motion=coastMotion(art.fold)
  let transition
  function landscape(index,scene){
    if(index===0){
      ctx.drawImage(art.coast,0,0,800,450)
      textile(ctx,scene)
      if(scene.roof) ctx.drawImage(assets.damage,421,287,17,13)
      if(scene.growth) ctx.drawImage(assets.growth,406,297,13,9)
    } else {
      const phase=scene.plants[0].phase
      const base=coastFor(phase)
      // Fade the regional painting as one layer. Otherwise the cutout repairs
      // and moving subjects would independently expose their original poses.
      if(ctx.globalAlpha<1 && !transition){
        const layer=document.createElement('canvas')
        layer.width=1672
        layer.height=941
        transition=layer.getContext('2d',{alpha:false})
        transition.scale(1672/800,941/450)
      }
      const target=ctx.globalAlpha<1 ? transition : ctx
      target.drawImage(base,0,0,800,450)
      motion(target,scene.seconds,base,scene.coastLayer,Math.floor(phase*112))
      if(target!==ctx)ctx.drawImage(target.canvas,0,0,800,450)
      if(scene.roof) ctx.drawImage(assets.damage,462,251,46,34)
      if(scene.growth) ctx.drawImage(assets.growth,416,299,42,31)
    }
  }

  function draw(depth,scene){
    state.conditions=scene
    const t=scene.seconds
    state.visit=scene.hare
    state.leaf=scene.leaf
    state.roof=scene.roof
    state.growth=scene.growth
    if(depth===2) return paint(t,0,scene.rain*.42)
    const index=Math.floor(depth)
    const u=depth-index
    const mix=u*u*(3-2*u)
    const [x,y]=views[index].anchor
    const [nx,ny]=views[index+1].anchor
    const move=Math.min(1,2*mix)
    const scale=1+move*(views[index].zoom-1)
    if(index===1 && mix>0) paint(t,0,scene.rain*.42)
    ctx.setTransform(2.4,0,0,2.4,0,0)
    ctx.save()
    ctx.translate(x+(nx-x)*move,y+(ny-y)*move)
    ctx.scale(scale,scale)
    ctx.translate(-x,-y)
    ctx.globalAlpha=index===0?1:1-mix
    landscape(index,scene)
    if(index===0 && !scene.isolate){
      // Keep the clip registered to the textile through the camera move.
      clothInterior(ctx)
      ctx.globalAlpha=.32
      cloudShadow(ctx,coastalWeather(t).centre)
      precipitation(ctx,0,{...scene,rain:scene.rain*.48,damp:scene.damp*.48})
    }
    ctx.restore()
    if(index===0 && mix>0){
      ctx.globalAlpha=mix
      landscape(1,scene)
    }
    ctx.globalAlpha=index===0?mix:1-mix
    if(!scene.isolate && ctx.globalAlpha)cloudShadow(ctx,coastalWeather(t).centre)
    ctx.globalAlpha=1
  }

  return (depth,scene)=>{
    draw(depth,scene)
    if(depth>=1)precipitation(ctx,depth,scene)
    else if(depth>0){
      const mix=depth*depth*(3-2*depth)
      precipitation(ctx,depth,{...scene,rain:scene.rain*mix,damp:scene.damp*mix})
    }
  }
}
