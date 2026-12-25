import {paintStructures,covered} from './structure-art.mjs'
import {paintHistory} from './historical-art.mjs'
import {shipPainter} from './sea-motion.mjs'
import {paintPeople} from './population.mjs'
import {paintWorksites,paintForgeLight} from './worksites.mjs'
import {waterWeather} from './water.mjs'
import {panoramaWater} from './panorama-water.mjs'
import {kingdomVisitors,riverHeron} from './kingdom-life.mjs'
import {paintHorses,blendPoses} from './horses.mjs'
import {valleyMotion,valleyLights} from './valley-motion.mjs'
import {hearthState,paintWindows,paintChimney} from './hearth.mjs'
import {paintCottage,homesteadArt,viewScale} from './homestead-art.mjs'
import {paintGrass} from './grass.mjs'
import {poolLife} from '../art/grove/pool.mjs'
import {dragonflyPose,paintDragonfly} from '../art/animals/dragonfly.mjs'
import {views} from './destinations.mjs'
import {paintNight,shadeThread,driftingClouds} from './moonlight.mjs'
import {coastalWeather,cloudShadow} from '../study/weather.js'
import {windDrive} from './weather.mjs'
import {panoramaWildlife} from './panorama-wildlife.mjs'
import {precipitation} from './showers.mjs'
import {snowfall} from './canopy.mjs'

// The owner's RGB frame sheets have solid presentation mats. Remove only
// the connected centre, retaining dark embroidery and light thread outside.
function openMat(image,white){
  const canvas=document.createElement('canvas')
  const w=canvas.width=image.width,h=canvas.height=image.height
  const c=canvas.getContext('2d')
  c.drawImage(image,0,0)
  const pixels=c.getImageData(0,0,w,h),d=pixels.data
  const queue=new Int32Array(w*h)
  let tail=0
  function visit(i){
    const k=i*4
    if(!d[k+3])return
    const value=white?255-Math.min(d[k],d[k+1],d[k+2]):Math.max(d[k],d[k+1],d[k+2])
    if(value>26)return
    d[k+3]=0
    queue[tail++]=i
  }
  visit((h>>1)*w+(w>>1))
  for(let j=0;j<tail;j++){
    const i=queue[j]
    visit(i-1)
    visit(i+1)
    visit(i-w)
    visit(i+w)
  }
  c.putImageData(pixels,0,0)
  return canvas
}

// Keep the original 450-unit survey intact. Reveal more land than sky
// as the lens opens. Both extension bands reuse only unbuilt terrain.
function panoramaFit(span){
  const zoom=800/span
  const extra=450*(1/zoom-1)
  return {zoom,sky:extra*.42,ground:extra*.58}
}

function paintedSky(image,width){
  const depth=Math.ceil(panoramaFit(width).sky)
  const layer=document.createElement('canvas')
  layer.width=Math.ceil(width*1.5)
  const height=depth+74
  layer.height=Math.ceil(height*1.5)
  const g=layer.getContext('2d')
  g.scale(layer.width/width,layer.height/height)
  // Continuous upper sky from Golden Clouds Over Snowy Peaks.
  g.filter='saturate(78%) sepia(19%)'
  g.drawImage(image,0,0,image.width,Math.round(image.width*height/width),0,0,width,height)
  // The high strip carries a different, wispy cloud style. Retain the
  // colour of its sky but let the moving atlas supply the cloud shapes.
  const wash=document.createElement('canvas')
  wash.width=42
  wash.height=5
  const brush=wash.getContext('2d')
  brush.drawImage(layer,0,0,42,5)
  const tint=brush.getImageData(0,0,42,5).data
  // Warm the lower sky and feather across open sky only. The western
  // headland leaves more room than the high central oaks and east peaks.
  const pixels=g.getImageData(0,0,layer.width,layer.height)
  const rgba=pixels.data
  for(let i=0;i<layer.width;i++){
    const x=i*width/layer.width
    const west=Math.max(0,Math.min(1,(540-x)/200))
    const reach=17+west*43+3*Math.sin(x*.038)+2*Math.cos(x*.082)
    for(let j=0;j<layer.height;j++){
      const y=j*height/layer.height-depth
      const p=4*(j*layer.width+i)
      const u=Math.min(1,Math.max(0,(y-1)/reach))
      const warmth=Math.max(0,Math.min(1,(y+102)/106))
      if(y< -4){
        const weight=.72*Math.min(1,(-y-4)/46)
        const ax=40*i/layer.width,ay=4*j/layer.height
        const q=4*(Math.floor(ay)*42+Math.floor(ax))
        const fx=ax%1,fy=ay%1
        for(let k=0;k<3;k++){
          const a=q+k
          const top=tint[a]*(1-fx)+tint[a+4]*fx
          const bottom=tint[a+168]*(1-fx)+tint[a+172]*fx
          rgba[p+k]+=weight*(top*(1-fy)+bottom*fy-rgba[p+k])
        }
      }
      rgba[p]+=24*warmth
      rgba[p+1]+=6*warmth
      rgba[p+2]-=13*warmth
      rgba[p+3]*=1-u*u*(3-2*u)
    }
  }
  g.putImageData(pixels,0,0)
  return c=>c.drawImage(layer,0,-depth,width,height)
}

// Width, rather than destination ID, keeps both directions of a zoom
// registered. The two 800-unit views still use their original plate.
export function wholeWeight(span){
  const u=Math.max(0,Math.min(1,(span-800)/550))
  return u*u*(3-2*u)
}

// Keep one composite per renderer. Quantise only the slow environmental
// washes. Wind, navigation, visitors, history and lighting remain live.
export function wholePainter(art){
  let layer,halves,key=-1
  return (c,width,mix,env)=>{
    const plate=art.whole,site=env?.memory?.sites[0]
    const leaf=site?Math.round(48*env.oak.leaf*(1-env.oak.gold)):0
    const wet=site?Math.round(32*site.moisture*(1-site.snowCover)):0
    const snow=site?Math.round(64*Math.min(1,site.snowCover+.25*site.frost)):0
    const next=(leaf*33+wet)*65+snow
    if(next!==key){
      if(!layer){
        layer=document.createElement('canvas')
        layer.width=plate.width
        layer.height=plate.height
      }
      const g=layer.getContext('2d'),masks=art.wholeSeasons,h=masks.height/3
      g.drawImage(plate,0,0)
      for(const [i,strength] of [[0,leaf/48],[1,wet/32],[2,snow/64]]){
        if(!strength)continue
        g.globalAlpha=strength
        g.drawImage(masks,0,i*h,masks.width,h,0,0,layer.width,layer.height)
      }
      g.globalAlpha=1
      key=next
    }
    c.drawImage(layer,0,0,width,width*layer.height/layer.width)
    if(mix<1){
      c.save()
      c.globalAlpha=1-mix
      // Dissolve a single opaque survey so the unpainted base cannot
      // show through between two independently fading colour layers.
      if(!halves && art.easternPaint){
        halves=document.createElement('canvas')
        halves.width=art.panorama.width
        halves.height=art.panorama.height
        const g=halves.getContext('2d')
        g.drawImage(art.panorama,0,0)
        g.drawImage(art.westernPaint,0,0)
        g.drawImage(art.easternPaint,art.westernPaint.width,0)
      }
      c.drawImage(halves??art.panorama,0,0,width,450)
      c.restore()
    }
  }
}

export function framePainter(c,art){
  const masks={}
  // Two slots cover both ends of a dissolve. Cache only the border,
  // never a scene snapshot. Preserve native thread detail at 1080p.
  const slots=[]
  function mask(name){
    // Hidden-world rails were isolated during asset preparation.
    if(name==='springTrim'||name==='reefTrim'){
      const tile=document.createElement('canvas')
      tile.width=c.canvas.width
      tile.height=c.canvas.height
      const g=tile.getContext('2d')
      g.filter='saturate(58%) contrast(85%) brightness(79%)'
      g.drawImage(art[name],0,0,tile.width,tile.height)
      return tile
    }
    const cloth=name==='hem'?document.createElement('canvas'):openMat(art[name],name==='groveFrame')
    if(name==='hem'){
      cloth.width=art.coast.width
      cloth.height=art.coast.height
      const hem=cloth.getContext('2d')
      hem.scale(cloth.width/800,cloth.height/450)
      hem.beginPath()
      hem.rect(0,0,800,450)
      hem.roundRect(22,28,756,394,8)
      hem.clip('evenodd')
      hem.drawImage(art.coast,0,0,800,450)
    }
    const tile=document.createElement('canvas')
    const W=tile.width=c.canvas.width,H=tile.height=c.canvas.height
    const g=tile.getContext('2d')
    const w=cloth.width,h=cloth.height
    // Nine slices preserve the corners. Sample only the embroidery, leaving
    // the opening transparent. The medieval rails skip the central crests.
    const wide=name==='royalFrame'
    const cut=Math.round(w*(name==='hem'?.038:wide?.055:.061))
    const cap=Math.round(W*.023)
    const xs=[0,cut,w-cut,w],ys=[0,cut,h-cut,h]
    const dx=[0,cap,W-cap,W],dy=[0,cap,H-cap,H]
    g.filter='saturate(63%) contrast(87%) brightness(83%)'
    for(let y=0;y<3;y++)for(let x=0;x<3;x++){
      if(x===1 && y===1)continue
      if(wide && x===1){
        const len=(W-2*cap)/4
        for(let i=0;i<4;i++){
          g.drawImage(cloth,cut,ys[y],w*.38,cut,cap+i*len,dy[y],len,cap)
        }
      }else{
        g.drawImage(cloth,xs[x],ys[y],xs[x+1]-xs[x],ys[y+1]-ys[y],
          dx[x],dy[y],dx[x+1]-dx[x],dy[y+1]-dy[y])
      }
    }
    return tile
  }
  const daylight={shade:0,moon:0,amber:0,clear:1}
  function litFrame(clean,v,k){
    const view=views[v]
    const id=view.art
    const key=!k.shade&&!k.amber?'day':[k.shade,k.moon,k.amber,k.clear].map((x,i)=>Math.round(x*(i?48:255))).join('/')
    const index=slots.findIndex(slot=>slot.id===id)
    const slot=index>=0?slots.splice(index,1)[0]:
      slots.length===2?slots.pop():{canvas:document.createElement('canvas')}
    slots.unshift(slot)
    if(slot.id===id && slot.key===key)return slot.canvas
    slot.id=id
    slot.key=key
    const layer=slot.canvas
    if(layer.width!==clean.width || layer.height!==clean.height){
      layer.width=clean.width
      layer.height=clean.height
    }
    const g=layer.getContext('2d')
    g.save()
    g.fillStyle='#000'
    g.fillRect(0,0,layer.width,layer.height)
    g.drawImage(clean,0,0)
    g.scale(layer.width/800,layer.height/450)
    shadeThread(g,k,view.water?view.climate:v,id)
    g.restore()
    g.save()
    g.globalCompositeOperation='destination-in'
    g.drawImage(clean,0,0)
    g.restore()
    return layer
  }
  return (v,s,opacity=1,span=views[v]?.span)=>{
    const name=views[v]?.border
    if(!name||s.borders===false||opacity<=0)return
    const clean=masks[name]??=mask(name)
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    c.globalAlpha=opacity
    const frame=litFrame(clean,v,s.sky??daylight)
    c.drawImage(frame,0,0,800,450)
    c.restore()
  }
}

// The printed flag guide includes labels and opaque charcoal between
// individual poses. Sample just the pennants and hanging standards once.
function flagStrip(sheet,x,y,step,w,h,frames=12){
  const strip=document.createElement('canvas')
  strip.width=12*w
  strip.height=h
  const g=strip.getContext('2d')
  for(let i=0;i<12;i++){
    const pose=frames===12?i:Math.round((frames-1)*(.5-.5*Math.cos(i*Math.PI/6)))
    g.drawImage(sheet,Math.round(x+pose*step),y,w,h,i*w,0,w,h)
  }
  const pixels=g.getImageData(0,0,strip.width,h),d=pixels.data
  for(let i=0;i<d.length;i+=4){
    const brightness=Math.max(d[i],d[i+1],d[i+2])
    d[i+3]*=Math.max(0,Math.min(1,(brightness-32)/42))
  }
  g.putImageData(pixels,0,0)
  return {w,h,data:d}
}

export function kingdomPainter(c,art,props,water,herd,details,traces){
  // Assignment 6C: sea, river, lake and falls across the whole panorama.
  const wholeGround=wholePainter(art)
  const panWater=panoramaWater(art.panorama)
  const ships=shipPainter(art.panorama,'panorama')
  // Sample the opaque cloud banks once. Feather into the fixed ridgeline
  // and pin the panorama ends. Each band moves on its own slow wind cycle.
  const banks=[[12,0,379,82],[389,0,151,35],[804,0,515,24]]
  function driftBanks(image,t,wind,offset,span){
    for(const bank of banks){
      const [x,y,w,h]=bank
      if(x+w+12<offset||x-12>offset+span)continue
      if(!bank.tile){
        const tile=document.createElement('canvas')
        const scale=image.height/450
        tile.width=Math.round(w*scale)
        tile.height=Math.round(h*scale)
        const g=tile.getContext('2d')
        g.drawImage(image,x*scale,y*scale,w*scale,h*scale,0,0,tile.width,tile.height)
        g.globalCompositeOperation='destination-in'
        const fade=g.createLinearGradient(0,0,0,tile.height)
        fade.addColorStop(0,'#fff')
        fade.addColorStop(.54,'#fff')
        fade.addColorStop(1,'#fff0')
        g.fillStyle=fade
        g.fillRect(0,0,tile.width,tile.height)
        const edge=g.createLinearGradient(0,0,tile.width,0)
        edge.addColorStop(0,'#fff0')
        edge.addColorStop(.09,'#fff')
        edge.addColorStop(.91,'#fff')
        edge.addColorStop(1,'#fff0')
        g.fillStyle=edge
        g.fillRect(0,0,tile.width,tile.height)
        bank.tile=tile
      }
      const phase=t*(.041+h*.00051)+x
      const dx=(4+h*.06)*Math.sin(phase+.28*wind)+1.2*Math.sin(t*.134+x)
      c.drawImage(bank.tile,x+dx,y,w,h)
    }
  }
  let meadowPatch,skyMargin
  // Refract only narrow strips of the actual bridge reflection below each pier.
  // Water curtains, upstream pools, three arch openings and downstream
  // shallows. Leave the island, wader rock and bridge piers untouched.
  const riverMask=new Path2D('M300 110H341V164H300Z M665 136H692V174H665Z M163 243L234 234L220 260L206 269L249 285L312 290L350 305L435 300V289H461V302H478V289H496V315H529V290H554V315H584V292H607L600 309L556 320L590 327L625 339L681 347L669 358L732 352V373L664 372L657 393L508 389L522 370L493 359L468 347L400 337L352 328L254 309L210 281L178 267Z')
  const ripples=[[437,302,21],[480,304,15],[532,305,20],[586,303,13],[437,318,41],[474,322,50],[488,327,67],[502,332,53],
    [499,339,60],[528,344,52],[565,348,51],[581,354,62],[612,359,43]]
  function reflect(t,s){
    const image=art.kingdom
    c.save()
    for(const [x,y,w] of ripples){
      for(let i=0;i<3;i++){
        const phase=t*(1.4+i*.23)+x*.08+i*1.3
        const dy=y+i*1.25
        c.globalAlpha=.42+.18*Math.sin(phase)
        c.drawImage(image,x*image.width/800,dy*image.height/450,w*image.width/800,2,
          x+2.15*Math.sin(phase),dy+.45*Math.cos(phase),w,1)
      }
      // Narrow broken echoes of sky and riverbank below the arches.
      const wave=t*1.32+x*.17
      const cloud=x<510
      const source=cloud?art.westernSky:image
      const sx=cloud?(source.width-225)*(.5+.48*Math.sin(t*.046+x*.004)):x*image.width/800
      c.globalAlpha=(.09+.06*Math.sin(wave))*(1-.68*s.rain)
      c.drawImage(source,sx,cloud?232:Math.floor((298-(y-310))*image.height/450),
        cloud?220:88,6,x+Math.sin(wave)*2,y+3.6,w*.84,1.4)
    }
    c.restore()
  }
  const visitors=kingdomVisitors(art)
  // Assignment 7A: independent habitat encounters across the panorama.
  const wildlife=panoramaWildlife(art)
  const meadow=paintGrass(0,[
    [124,301,226,262,9,14,36],[201,299,435,248,14,15,49],
    [334,302,541,265,11,16,42],[472,252,663,270,9,13,45],
    [575,287,783,302,12,16,40],[311,185,485,141,6,7,34]
  ])
  const foreground=paintGrass(0,[
    [490,304,848,294,9,13,63],[755,306,990,315,6,16,44],
    [20,354,977,360,14,20,115],[82,404,985,390,16,29,138],
    [30,460,956,440,10,35,92]
  ])
  const bank=paintGrass(1,[[242,284,295,301,4,11,18],[190,237,226,249,4,7,14]])
  const verge=paintGrass(2,[[181,305,303,316,8,10,22],[302,293,358,306,5,8,12]])
  const folds={
    curtain:flagStrip(art.drapes,39,1,108,54,36,8),
    red:flagStrip(art.standards,231,770,51.4,40,24),
    blue:flagStrip(art.standards,1114,277,53.4,40,24),
    lion:flagStrip(art.standards,230,403,53.5,29,44)
  }
  // Short runs inside the painted banks, using the shared feathered atlas.
  const currents={
    kingdom:[[437,297,454,306,5],[481,300,494,311,5],
      [531,298,550,310,6],[587,301,600,307,4],[220,237,188,247,4],[179,269,209,272,5],[199,273,248,281,4],
      [231,280,286,284,4],[285,292,342,302,4],[357,309,421,311,5],[419,306,489,310,5],
      [481,324,550,332,6],[510,345,581,350,5],[563,358,644,362,5],
      [203,245,183,248,3],[198,266,217,268,4],[258,293,321,306,5],
      [333,312,414,317,6],[390,323,470,330,7],[453,299,489,305,4],
      [491,313,555,321,6],[507,301,535,311,5],[554,306,590,312,4],
      [419,339,509,351,7],[486,337,561,350,6],[531,351,594,359,5],
      [583,367,638,375,5],[646,359,672,363,4],[703,363,730,367,4],
      // 10G.12 downstream ripples that leave the repainted rapids, left to right and toward the viewer.
      [500,358,556,372,6],[540,368,615,386,8],[588,376,660,394,8],[625,390,700,406,8],[651,396,720,410,6],
      [501,317,529,320,3],[558,316,586,319,3]],
    tournament:[[168,238,193,242,4],[249,225,293,226,3],[155,243,192,244,3]],
    panorama:[[1037,281,1080,290,4],[1072,299,1120,306,5]]
  }
  function flowers(image,x,y,width,t,front,alpha){
    const cols=image===art.pink?4:6,w=image.width/cols,h=image.height/(12/cols)
    const gust=front.gust(x),phase=t*3+x+.48*gust
    const height=h*width/w
    c.save()
    c.globalAlpha=alpha
    c.translate(x,y)
    c.transform(1,0,-.116*gust-.052*Math.sin(t*1.7+x)*(1+front.strength),1,0,0)
    blendPoses(c,phase,12,(g,f)=>g.drawImage(image,f%cols*w,Math.floor(f/cols)*h,w,h,-width/2,-height,width,height))
    c.restore()
  }
  return (v,s,offset=0,span=800)=>{
    const {art:place,crop}=views[v]
    const master=place==='panorama',near=place==='tournament'
    const image=art[place],width=master?450*image.width/image.height:800
    const t=s.seconds,siteIndex=views[v].climate??0
    const env=s.environment,site=master?env?.sites[siteIndex]:env?.valley??env?.sites[siteIndex]
    // Weather-adjusted gusts reach foliage, flags and flowers (6C).
    const air=coastalWeather(master?t:t-4),drive=windDrive(env?.weather)
    const front={...air,gust:x=>air.gust(x)*drive}
    if(!master && env?.valley)s={...s,inland:true,rain:site.rain,damp:site.damp,wind:site.wind}
    const bloom=env?(.27+.73*env.thorn.flower)*(1-env.oak.bare):.65
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    const fit=span>800?panoramaFit(span):null
    if(fit){
      c.scale(fit.zoom,fit.zoom)
      c.translate(0,fit.sky)
    }
    if(crop){
      c.scale(800/crop[2],800/crop[2])
      c.translate(-crop[0],-crop[1])
    }
    c.save()
    c.translate(-offset,0)
    if(master&&fit)wholeGround(c,width,wholeWeight(span),env)
    else c.drawImage(image,0,0,width,450)
    // Keep the feathered join above the opaque moving banks at every
    // zoom. The same overlap remains visible in both half views.
    if(master){
      // Keep the approved left-hand draw and extend it at native x=1288.
      // Both cameras see the same paint during the horizontal pan.
      if(!fit && art.westernPaint){
        const split=art.westernPaint.width*450/image.height
        c.drawImage(art.westernPaint,0,0,split,450)
        if(offset+span>split)c.drawImage(art.easternPaint,split,0,width-split,450)
      }
      driftBanks(image,t,front.strength,offset,span)
      skyMargin??=paintedSky(art.westernSky,width)
      skyMargin(c)
    }
    if(place==='kingdom'){
      meadowPatch??=restoreMeadow(art.meadowRepair)
      c.drawImage(meadowPatch,0,422*450/941,480*800/1672,480*450/941)
    }
    if(!master){
      c.save()
      c.scale(800/1672,450/941)
      if(near)c.drawImage(art.villageAir,214,316)
      else c.drawImage(art.waderBank,1386,698)
      c.restore()
    }
    if(master)paintCottage(c,art,'panorama',s)
    paintHistory(c,art.historyArt,place,s,offset,fit?width:span,art.structure?covered:undefined)
    paintStructures(c,art.structure,image,place,s,offset,fit?width:span)
    driftingClouds(c,v,s,art.westernSky,place,width,offset,span)
    if(master){
      panWater(c,t,s,offset,fit?width:span)
      ships(c,s,offset,fit?width:span)
    }
    // Memory and ecology traces (6C), beneath animals and moving foliage.
    traces?.(c,s,views[v].id)
    const runs=currents[place]
    if(place==='kingdom'){
      c.save()
      c.clip(riverMask)
      reflect(t,s)
    }
    water(c,t,place,runs)
    waterWeather(c,s,place,site)
    if(place==='kingdom')c.restore()
    if(place==='kingdom')riverHeron(c,art,s)
    valleyMotion(c,image,place,s,front,width,folds,offset,span,art.plume,art.historyArt,art.wheelWood,art.fold,art.structure,art.wheelFace,art.westernPaint,art.easternPaint)
    paintPeople(c,art,views[v],s,offset,offset+span,image,width)
    if(place==='kingdom')paintWorksites(c,art,views[v],s,image)
    if(master){
      c.save()
      c.translate(-15,39)
      c.scale(.85,.85)
      herd(c,s)
      c.restore()
      visitors(c,s,place)
      wildlife(c,s,offset,offset+span)
      meadow(c,t,800,450,s)
      if(offset+span>620 || fit)foreground(c,t,800,450,s)
      if(fit){
        const growth=wholeWeight(span)*bloom
        flowers(art.buttercup,159,593,56,t,front,growth)
        flowers(art.pink,485,621,62,t,front,growth)
        flowers(art.buttercup,1040,563,46,t,front,growth)
        flowers(art.pink,295,573,72,t,front,bloom)
        flowers(art.buttercup,705,588,63,t,front,bloom)
        flowers(art.pink,1202,583,66,t,front,bloom)
      }
      if(s.roof&&!homesteadArt.active)c.drawImage(props.damage,419,298,18,13)
      if(s.growth&&!homesteadArt.active)c.drawImage(props.growth,398,315,16,11)
      flowers(art.buttercup,631,411,36,t,front,bloom)
      flowers(art.pink,949,404,42,t,front,bloom)
    }else{
      paintHorses(c,art,s,near)
      if(near){
        // Only detached foreground flowers move against the rooted meadow.
        verge(c,t,800,450,s)
        c.save()
        if(s.lens?.view===v)c.translate((400-s.lens.x)*s.lens.zoom*.062,s.lens.zoom*6)
        flowers(art.pink,310,386,54,t,front,bloom)
        flowers(art.buttercup,416,412,48,t,front,bloom)
        c.restore()
      }else{
        // Map contact and perch to open water and the right bank.
        const flight=poolLife.dragonfly.sample((s.seed^781)>>>0,t)
        if(flight){
          c.save()
          c.clip(new Path2D('M307 268H657V380H307Z'))
          c.translate(37,100)
          c.scale(.37,.37)
          paintDragonfly(c,art.dragonfly,dragonflyPose(flight))
          c.restore()
        }
        bank(c,t,800,450,s)
        flowers(art.pink,304,356,42,t,front,bloom)
        flowers(art.buttercup,672,333,25,t,front,bloom)
      }
      visitors(c,s,place)
    }
    details?.(c,s,place)
    if(env){
      const pigment=c.createLinearGradient(0,100,0,410)
      pigment.addColorStop(0,'#00000000')
      pigment.addColorStop(1,env.oak.bare>env.oak.gold?'#d9e4eb':'#c67a24')
      c.globalAlpha=.3*env.oak.bare+.23*env.oak.gold
      c.fillStyle=pigment
      c.fillRect(0,0,width,450+(fit?.ground??0))
    }
    c.restore()
    c.save()
    c.globalAlpha=.48
    cloudShadow(c,front.centre-offset,span,450+(fit?.ground??0),-(fit?.sky??0))
    c.restore()
    if(site){
      c.save()
      c.scale(4/3,4/3)
      snowfall(c,site,t,siteIndex)
      c.restore()
    }
    precipitation(c,views[v].level-1,{...s,rain:site?.rain??s.rain})
    paintNight(c,master?0:v,s,place,offset)
    c.translate(-offset,0)
    valleyLights(c,art,place,s)
    if(place==='kingdom')paintForgeLight(c,views[v],s)
    if(master&&offset<480){
      const h=hearthState(s)
      c.scale(...viewScale('panorama'))
      paintChimney(c,art.plume,'panorama',s,h)
      paintWindows(c,'panorama',s,h)
      paintWindows(c,'distantMill',s,hearthState(s,true))
    }
    c.restore()

  }
}

// The original remains the base plate. Feather only the two affected
// silhouettes in the 480 px study at native source origin (0,422).
function restoreMeadow(image){
  const patch=document.createElement('canvas')
  patch.width=patch.height=480
  const g=patch.getContext('2d')
  g.filter='blur(4px)'
  g.fill(new Path2D('M102 86L166 79L180 36L200 20L264 24L271 97L250 123L333 132L366 190L354 215L293 219L160 199L124 165Z M222 338L242 295L291 251L317 229L359 246L368 286L346 340Z'))
  g.filter='none'
  g.globalCompositeOperation='source-in'
  g.imageSmoothingQuality='high'
  g.drawImage(image,0,0,480,480)
  return patch
}
