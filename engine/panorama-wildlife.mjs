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
import {horseCells} from './horses.mjs'

const flightRows={swallow:0,crow:1,owl:2,hawk:3,sparrow:4,finch:5}
const flightFrames=[6,5,5,4,5,4]
const tau=2*Math.PI

export function panoramaWildlife(art){
  const cels=new Map()
  let budget=0,readability=1
  let deer,hare
  // Fixed key set (about 110 cels, under 3 MB). New cels are limited per
  // frame; an animal whose cel is not ready yet is skipped for that frame.
  function cel(key,w,h,ox,oy,reduce,draw,shadow){
    let v=cels.get(key)
    if(v)return v
    if(budget<=0)return null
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
    c.drawImage(v.canvas,-v.ox*k,-v.oy*k,v.canvas.width*k,v.canvas.height*k)
    c.restore()
  }
  const deerPose={walk:i=>({kind:'walk',x:0,y:0,from:-i*4,phase:0,u:.5,start:0,end:1}),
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
    })
  }
  function foxCel(frame,i){
    return cel('fox'+frame+'-'+i,220,150,110,136,2,g=>
      drawFoxPose(g,art.fox,{sign:1,frame,stride:i*tau/8,elapsed:0}),70)
  }
  function hareCel(kind,i){
    return cel('hare'+kind+i,180,140,90,124,2,g=>{
      hare??=createHare(art.sheet,fieldHare(art.forage))
      g.scale(2,2)
      const hop=kind==='hop'
      hare(g,0,true,()=>0,{kind,x:0,y:0,direction:1,to:hop,phase:(i+.5)/7,
        elapsed:kind==='graze'?[.5,1][i]:1,start:0,end:10,listen:-9})
    })
  }
  function horseCel(coat,gait,i){
    return cel('horse'+coat+gait+i,190,130,95,120,2,g=>{
      if(gait==='walk'){
        const [sx,sy,sw,sh]=horseCells[coat][0][i]
        const s=100/(coat==='bay'?171:190)
        g.drawImage(art[coat],sx,sy,sw,sh,-sw*s/2,-sh*s,sw*s,sh*s)
      }else{
        // The details grazing cells face left; turn them to the walk heading.
        g.scale(-1,1)
        g.drawImage(art.details,(5+i)*64,(coat==='bay'?0:1)*64,64,64,-62.7,-121.6,125.5,125.5)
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
          const i=Math.floor(m.stride/h*100/4*(pose==='run'?1:1))%12
          put(c,deerCel('walk',(i+12)%12),x,y,100,h,facing,alpha)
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
          hareCel(pose==='look'?'listen':'rest',0)
        put(c,v,x,y,34,h,facing,alpha)
        break
      }
      case 'horse':{
        const coat=m.coat
        const v=moving?horseCel(coat,'walk',((Math.floor(m.stride/(h*1.4)*8)%8)+8)%8):
          horseCel(coat,'graze',Math.floor(performanceClock(c)*.35+m.stride)%2)
        put(c,v,x,y,100,h,facing,alpha)
        break
      }
      case 'heron':{
        const walk=[0,1,2,4,5,3]
        const i=moving?walk[((Math.floor(m.stride/h*4)%6)+6)%6]:pose==='watch'?1:pose==='strike'?2:0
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
    if(m.grass && alpha>.05)grass(c,x,y,h)
  }
  // Re-lay the painting's own grass over the feet in the tall foreground.
  const k=art.panorama.width/1350
  function grass(c,x,y,h){
    const w=h*1.5
    c.save()
    c.globalAlpha=.7
    c.drawImage(art.panorama,(x-w/2)*k,(y-h*.16)*k,w*k,h*.18*k,x-w/2,y-h*.16,w,h*.18)
    c.globalAlpha=.25
    c.drawImage(art.panorama,(x-w/2)*k,(y-h*.3)*k,w*k,h*.14*k,x-w/2,y-h*.3,w,h*.14)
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
        if(m.pose==='brake')put(c,heronCel('stand',7),x,y+h*.6,90,h,facing,m.alpha)
        else put(c,heronCel('fly',m.pose==='glide'?1:Math.floor(m.flap*2)%4),x,y,90,h,facing,m.alpha)
        break
      }
      case 'kingfisher':
        put(c,birdCel('kingfisher',Math.floor(m.flap)%5),x,y,40,h,facing,m.alpha)
        break
      case 'fish':{
        if(m.pose==='leap')c.save(),c.globalAlpha=.9,c.translate(x,y),c.scale(facing,1),
          c.drawImage(art.visiting,64*2,0,64,64,-h*.6,-h*.6,h*1.2,h*1.2),c.restore()
        ring(c,m.x,m.ground,h*1.2,Math.min(1,m.ring/4.5),1)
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
      for(const m of a.members)(m.airborne?flying:landed).push([m,party])
    }
    landed.sort((a,b)=>a[0].y-b[0].y)
    flying.sort((a,b)=>a[0].y-b[0].y)
    let drawn=0
    for(const [m] of landed)if(drawn++<maxAnimals)ground(c,m)
    for(const [m,party] of flying)if(drawn++<maxAnimals)air(c,m,party)
  }
}
// World time for idle cycling (grazing heads, rings). Never wall clock.
let clock=0
function performanceClock(){return clock}
