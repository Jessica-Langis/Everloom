// Assignment 7A painter for panorama-life encounters. Reuses the existing
// deer, fox, hare, horse, heron, squirrel and kingfisher painters and
// atlases, plus the flight atlas (art/flight). Each pose is articulated
// once into a small cached cel at about twice its largest display size,
// so distant animals are smooth reductions, never aliased atlas cells.
import {panoramaActivity,maxAnimals} from './panorama-life.mjs'
import {deerPainter} from '../art/doe/paint.mjs'
import {drawFoxPose} from '../art/fox/paint.mjs'
import {createHare} from '../study/hare.js'
import {fieldHare} from './hare-painter.mjs'
import {horseCells,blendPoses,horseDetailSize} from './horses.mjs'

const flightRows={swallow:0,crow:1,owl:2,hawk:3,sparrow:4,finch:5}
const flightFrames=[6,5,5,4,5,4]
const tau=2*Math.PI

export function panoramaWildlife(art){
  const cels=new Map()
  let budget=0,readability=1
  let deer,hare
  // Reserve one build for each articulated species on its first visible
  // frame. Reuse its last complete pose under load. Simple atlas stamps
  // can draw directly without allocating another pair of canvases.
  const ready=new Map(),pending=new Set()
  function cel(key,w,h,ox,oy,reduce,draw,shadow,rig){
    let v=cels.get(key)
    if(v){
      if(rig)ready.set(rig,v)
      return v
    }
    if(rig)pending.delete(rig)
    if(budget<=pending.size)return rig?ready.get(rig):{draw,reduce:1}
    budget--
    const big=document.createElement('canvas')
    big.width=w
    big.height=h
    const g=big.getContext('2d')
    g.imageSmoothingQuality='high'
    g.translate(ox,oy)
    if(shadow){
      g.fillStyle='#2a180a55'
      g.beginPath()
      g.ellipse(0,0,shadow,shadow*.13,0,0,tau)
      g.fill()
    }
    draw(g)
    const small=document.createElement('canvas')
    small.width=Math.ceil(w/reduce)
    small.height=Math.ceil(h/reduce)
    const q=small.getContext('2d')
    q.imageSmoothingQuality='high'
    q.drawImage(big,0,0,small.width,small.height)
    v={canvas:small,ox:ox/reduce,oy:oy/reduce,reduce}
    if(rig)ready.set(rig,v)
    cels.set(key,v)
    return v
  }
  function put(c,v,x,y,nominal,H,facing,alpha){
    if(!v || alpha<=.01)return
    const k=H/nominal*v.reduce*readability
    c.save()
    c.globalAlpha=alpha
    c.translate(x,y)
    if(facing<0)c.scale(-1,1)
    if(v.draw){c.scale(k,k);v.draw(c)}
    else c.drawImage(v.canvas,-v.ox*k,-v.oy*k,v.canvas.width*k,v.canvas.height*k)
    c.restore()
  }
  const deerPose={walk:i=>({kind:'walk',x:0,y:0,from:-i*4,phase:0,u:.5,start:0,end:1}),
    turn:i=>({kind:'turn',x:0,y:0,phase:0,u:i/8,start:0,end:1}),
    graze:i=>({kind:'graze',x:0,y:0,from:0,phase:0,u:[.3,.45,.55,.7][i],start:0,end:1}),
    look:()=>({kind:'listen',x:0,y:0,from:0,phase:0,u:.5,start:0,end:1}),
    rest:()=>({kind:'rest',x:0,y:0,from:0,phase:0,u:.5,start:0,end:1})}
  function deerCel(pose,i){
    return cel('deer'+pose+i,132,112,55,104,2,g=>{
      deer??=deerPainter(art.doe,null,'doe')
      deer(g,deerPose[pose](i))
      g.setTransform(1,0,0,1,0,0)
      g.globalCompositeOperation='source-atop'
      g.fillStyle='#361d0d33'
      g.fillRect(0,0,132,112)
    },0,'deer')
  }
  function foxCel(frame,i){
    return cel('fox'+frame+'-'+i,220,150,110,136,2,g=>
      drawFoxPose(g,art.fox,{sign:1,frame,stride:i*tau/8,elapsed:0}),70,'fox')
  }
  function hareCel(kind,i){
    return cel('hare'+kind+i,180,140,90,124,2,g=>{
      hare??=createHare(art.sheet,fieldHare(art.forage))
      g.scale(2,2)
      const hop=kind==='hop'
      hare(g,0,true,()=>0,{kind,x:0,y:0,direction:1,to:hop,phase:(i+.5)/7,
        elapsed:kind==='graze'?[.5,1][i]:1,start:0,end:10,listen:-9})
    },0,'hare')
  }
  function horseCel(coat,gait,i){
    return cel('horse'+coat+gait+i,190,184,95,174,2,g=>{
      if(gait==='walk'){
        const [sx,sy,sw,sh]=horseCells[coat][0][i]
        const s=100/(coat==='bay'?171:190)
        g.drawImage(art[coat],sx,sy,sw,sh,-125*s,-100,250*s,100)
      }else{
        // Both rows face right. Register feet at row 62 and match barrel width.
        const span=250*100/(coat==='bay'?171:190)
        const width=horseDetailSize(coat,span,gait==='turn')
        g.drawImage(art.details,i*64,(coat==='bay'?0:1)*64,64,64,-width/2,-width*62/64,width,width)
      }
    },62)
  }
  function heronCel(pose,i){
    if(pose==='fly')return cel('heronfly'+i,150,150,75,75,2,g=>
      g.drawImage(art.wader,(7+i)*150,0,150,160,-64,-68,128,136.5))
    return cel('heron'+i,130,130,64,124,2,g=>
      g.drawImage(art.details,i*64,192,64,64,-64,-124,128,128),26)
  }
  function squirrelCel(i){
    return cel('squirrel'+i,64,64,32,62,1,g=>
      g.drawImage(art.visiting,i*64,512,64,64,-32,-62,64,64),12)
  }
  function birdCel(kind,i){
    if(kind==='kingfisher')return cel('kingfisher'+i,64,64,32,32,2,g=>
      g.drawImage(art.visiting,(1+i)*64,448,64,64,-32,-32,64,64))
    const row=flightRows[kind]
    return cel('bird'+kind+i,64,48,32,24,2,g=>
      g.drawImage(art.flight,i*64,row*48,64,48,-32,-24,64,48))
  }

  function ground(c,m){
    const {x,y,h,facing,pose}=m
    const haze=.91+.09*Math.min(1,Math.max(0,(y-130)/90))
    const alpha=m.alpha*haze
    const moving=pose==='walk'||pose==='run'||pose==='hop'
    switch(m.species){
      case 'deer':{
        if(moving){
          const i=Math.floor(m.stride/h*100/4)%12
          put(c,deerCel('walk',(i+12)%12),x,y,100,h,facing,alpha)
        }else if(pose==='turn'){
          put(c,deerCel('turn',Math.round(4*m.turn)),x,y,100,h,facing,alpha)
        }else if(pose==='graze'){
          const i=Math.floor((m.stride+performanceClock(c))*.8)%4
          put(c,deerCel('graze',i),x,y,100,h,facing,alpha)
        }else put(c,deerCel(pose==='rest'?'rest':'look',0),x,y,100,h,facing,alpha)
        break
      }
      case 'fox':{
        const frame=moving?0:pose==='look'?1:pose==='graze'?3:2
        const i=moving?((Math.floor(m.stride/(h*.6)*8)%8)+8)%8:0
        put(c,foxCel(frame,i),x,y,120,h,facing,alpha)
        break
      }
      case 'hare':{
        const cyc=m.stride/(h*1.5)
        const v=moving?hareCel('hop',((Math.floor(cyc*7)%7)+7)%7):
          pose==='graze'?hareCel('graze',Math.floor(performanceClock(c)*.9+m.stride)%2):
          hareCel(m.turn>.3?'turn':pose==='look'?'listen':'rest',0)
        put(c,v,x,y,86,h,facing,alpha)
        break
      }
      case 'horse':{
        const coat=m.coat
        const step=Math.floor(m.stride/(h*1.4)*8)%8
        const graze=5+Math.floor(performanceClock(c)*.35+m.stride)%2
        const phase=m.turn?5*m.turn:m.lower
        const frame=i=>moving?horseCel(coat,'walk',step):
          m.turn&&i?horseCel(coat,'turn',i-1):i?horseCel(coat,'graze',graze):horseCel(coat,'walk',0)
        if(!moving && phase%1){
          const a=frame(Math.floor(phase)),b=frame(Math.ceil(phase))
          if(a.draw||b.draw)put(c,phase%1<.5?a:b,x,y,100,h,facing,alpha)
          else{
            c.save()
            c.translate(x,y)
            const k=readability*h/36
            c.scale(facing*k,k)
            c.globalAlpha=alpha
            blendPoses(c,phase%1,2,(g,j)=>{
              const v=j?b:a
              g.drawImage(v.canvas,-v.ox*.72,-v.oy*.72,v.canvas.width*.72,v.canvas.height*.72)
            })
            c.restore()
          }
        }else put(c,frame(phase),x,y,100,h,facing,alpha)
        break
      }
      case 'heron':{
        const walk=[0,1,2,4,5,3]
        const i=moving?walk[((Math.floor(m.stride/h*4)%6)+6)%6]:m.turn>.35?6:pose==='watch'?1:pose==='strike'?2:0
        put(c,heronCel('stand',i),x,y,90,h,facing,alpha)
        if(pose==='strike')ring(c,x+facing*h*.5,y,h,(performanceClock(c)%3)/3,alpha)
        break
      }
      case 'squirrel':{
        const i=moving?1+((Math.floor(m.stride/h*3)%4)+4)%4:0
        put(c,squirrelCel(i),x,y,30,h,facing,alpha)
        break
      }
    }

  }
  // Clip only the visitor. The original moving grass and terrain remain intact.
  const fringe=new Path2D('M-2 -3H2V0L1 -.04 .84 0 .72 -.11 .68 0 .5 -.04 .44 -.13 .4 0 .23 -.05 .16 -.12 .1 0 0 -.04 -.14 0 -.21 -.1 -.25 0 -.4 -.03 -.46 -.15 -.5 0 -.7 -.07 -.8 0 -1 -.05 -2 0Z')
  function rooted(c,m){
    if(!m.grass && m.cover===1)return ground(c,m)
    const h=m.h*readability,base=m.y-h*((m.grass?.06:0)+1.5*(1-m.cover))
    c.save()
    c.translate(m.x,base)
    c.scale(h,h)
    c.clip(fringe)
    c.scale(1/h,1/h)
    c.translate(-m.x,-base)
    ground(c,m)
    c.restore()
  }
  function ring(c,x,y,h,q,alpha){
    c.save()
    c.globalAlpha=.45*(1-q)*alpha
    c.strokeStyle='#f3e4c0'
    c.lineWidth=Math.max(.25,h*.04)
    c.beginPath()
    c.ellipse(x,y,h*(.1+.5*q),h*(.03+.12*q),0,0,tau)
    c.stroke()
    c.restore()
  }
  function air(c,m,party){
    const {x,y,h,facing}=m
    switch(m.species){
      case 'heron':{
        if(m.pose==='brake')put(c,heronCel('stand',7),x,y,90,h,facing,m.alpha)
        else put(c,heronCel('fly',m.pose==='glide'?1:[0,1,2,3,2,1][Math.floor(m.flap*2)%6]),x,y,90,h,facing,m.alpha)
        break
      }
      case 'kingfisher':
        if(m.bank<1){
          c.save()
          c.beginPath()
          c.rect(x-h,y-h,2*h,2*h*m.bank)
          c.clip()
        }
        put(c,birdCel('kingfisher',[0,1,2,3,4,3,2,1][Math.floor(m.flap)%8]),x,y,40,h,facing,m.alpha)
        if(m.bank<1)c.restore()
        break
      case 'fish':{
        if(m.pose==='leap'){
          c.save()
          c.beginPath()
          c.rect(x-h,m.ground-2*h,2*h,2*h)
          c.clip()
          c.translate(x,y)
          c.rotate((m.ring/1.1-.5)*1.7)
          c.drawImage(art.visiting,64*2,0,64,64,-h*.6,-h*.6,h*1.2,h*1.2)
          c.restore()
        }
        if(m.ring<1.1)ring(c,m.origin,m.ground,h,m.ring/1.1,.65)
        else ring(c,x,m.ground,h*1.2,(m.ring-1.1)/3.4,1)
        break
      }
      case 'whale':{
        const width=h*5.4
        c.save()
        c.beginPath()
        c.rect(x-width,y-h*2,width*2,h*2)
        c.clip()
        c.globalAlpha=m.alpha
        c.translate(x,y+(1-m.rise)*h*1.2)
        c.scale(m.facing,1)
        c.drawImage(art.visiting,64*3,384,64,64,-width/2,-width/2,width,width)
        c.restore()
        if(m.blow!=null){
          c.save()
          c.globalAlpha=.55*Math.sin(Math.PI*m.blow)
          c.fillStyle='#f4f2ea'
          c.beginPath()
          c.ellipse(x,y-h*(.5+1.1*m.blow),h*(.25+.5*m.blow),h*(.4+.6*m.blow),0,0,tau)
          c.fill()
          c.restore()
        }
        break
      }
      default:{
        const kind=m.species==='finch'?party:m.species
        const n=flightFrames[flightRows[kind]]
        const frame=m.pose==='glide'?0:((Math.floor(m.flap)%n)+n)%n
        put(c,birdCel(kind,frame),x,y,48,h,facing,m.alpha*(m.species==='owl'?1:.94))
      }
    }
  }
  return (c,s,left,right)=>{
    // Ease the reduction as the camera opens to the full panorama.
    // Keep foot positions, route timing and gait phase in world units.
    readability=1+.21*Math.max(0,Math.min(1,(right-left-800)/550))
    budget=6
    clock=s.seconds
    const active=panoramaActivity(s.seed,s.seconds,left,right)
    const landed=[],flying=[]
    for(const a of active){
      const party=(a.start*13|0)&1?'finch':'sparrow'
      for(const m of a.members){
        if((m.species==='deer'||m.species==='fox'||m.species==='hare')&&!ready.has(m.species))pending.add(m.species)
        const layer=m.airborne?flying:landed
        layer.push([m,party])
      }
    }
    landed.sort((a,b)=>a[0].y-b[0].y)
    flying.sort((a,b)=>a[0].y-b[0].y)
    let drawn=0
    for(const [m] of landed)if(drawn++<maxAnimals)rooted(c,m)
    for(const [m,party] of flying)if(drawn++<maxAnimals)air(c,m,party)
  }
}
// World time for idle cycling (grazing heads, rings). Never wall clock.
let clock=0
function performanceClock(){return clock}
