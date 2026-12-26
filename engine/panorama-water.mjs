import {seaEnergy} from './sea-motion.mjs'
import {plate} from '../study/layers.js'

// Assignment 6C · moving water across the whole panorama (tapestry, east
// and overview). All coordinates are the 1350 x 450 panorama units used by
// kingdomPainter. Each region is drawn into its own small surface, then
// masked by the painted water itself: a generous hand-traced outline,
// intersected once at load with the painting's blue (and, at falls, white)
// pigment. The ship painter covers the original moorings after refraction.
// Motion is a pure function of world time, so seeking is repeatable.

// [name, box x, y, w, h, outline, falls accepted as water]
export const panoramaRegions=[
  ['sea',0,126,258,78,'M0 130L250 130L250 152L205 158L150 202L0 202Z',false],
  ['estuary',0,196,240,206,'M0 198L135 198L165 222L238 237L238 263L195 288L158 300L152 335L127 350L120 402L0 402Z',false],
  ['stream',255,124,340,124,'M262 212L300 203L330 197L368 182L410 179L440 185L462 167L500 164L540 135L592 126L592 152L548 158L506 193L470 196L436 211L400 223L350 229L300 237L262 247Z',true],
  ['lake',893,153,322,205,'M898 160L915 157L936 184L968 193L982 221L1006 239L1016 251L1052 253L1066 261L1092 261L1097 274L1150 279L1208 289L1212 336L1190 354L1100 357L960 354L925 337L924 300L935 274L958 262L958 246L949 226L939 206L919 196L899 176Z',true]
]

// Downstream polylines. Highlights travel in this direction only.
const panoramaFlows={
  estuary:[[[218,253],[209,259],[187,263],[164,267]],
    [[139,282],[112,286],[83,289],[50,291]],[[236,255],[205,261],[172,267],[140,269],[110,262],[80,255],[50,250],[20,246],[0,244]],
    [[142,232],[110,226],[80,222],[50,218],[20,214],[0,212]],
    [[172,300],[132,305],[92,310],[52,318],[12,325]],
    [[152,344],[112,350],[72,357],[32,364],[0,368]],
    [[122,384],[82,388],[42,392],[0,395]]],
  stream:[[[586,136],[560,146],[530,160],[500,172],[480,181],[455,188],[430,192],[405,197],[388,203],
    [368,208],[345,214],[320,220],[300,226],[280,232],[262,240]]],
  lake:[[[903,162],[916,173],[931,185],[946,196],[958,208],[966,221],[977,233],[991,243],[1006,251],
    [1022,258],[1042,263],[1062,272]],[[1088,268],[1074,276],[1060,286]]]
}
// Cascades and rapids: [x, top, bottom, width].
const panoramaFalls={
  stream:[[478,173,186,7],[553,137,150,8],[573,131,144,7],[415,199,207,6],[492,166,176,5]],
  lake:[[954,187,201,9],[1078,263,278,8]]
}
// Shore lines where swell breaks, with the side the sea lies on.
const panoramaShores=[[[0,197],[30,196],[56,193]],[[62,192],[88,190],[112,189],[140,186]],
  [[126,151],[160,153],[196,154],[236,151]],[[146,186],[160,176],[178,166],[196,160]]]

function waterHash(i){
  let x=Math.imul(i+1,0x9e3779b1)
  x=Math.imul(x^(x>>>15),0x85ebca6b)
  return ((x^(x>>>13))>>>0)/4294967296
}
// A crest is a shallow arc pointed at both ends, never a ruled dash.
function panCrest(g,x,y,X,Y,rise,thick){
  const mx=(x+X)/2,my=(y+Y)/2-rise
  g.beginPath()
  g.moveTo(x,y)
  g.quadraticCurveTo(mx,my-thick,X,Y)
  g.quadraticCurveTo(mx,my+thick,x,y)
  g.fill()
}
const waterEase=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}

function panMeasure(line){
  const lengths=[0]
  for(let i=1;i<line.length;i++)lengths.push(lengths[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  return {line,lengths,total:lengths[lengths.length-1]}
}
function panAlong({line,lengths},d){
  let i=1
  while(i<lengths.length-1 && lengths[i]<d)i++
  const u=(d-lengths[i-1])/Math.max(1e-6,lengths[i]-lengths[i-1])
  const [x,y]=line[i-1],[X,Y]=line[i]
  return [x+(X-x)*u,y+(Y-y)*u,X-x,Y-y]
}

// One-off preparation runs in idle time, never inside a frame, so first
// arrival and page start-up are not delayed. The layer appears once ready.
export function waterIdle(task){
  const later=globalThis.requestIdleCallback
  if(later)later(deadline=>task(deadline),{timeout:2500})
  else setTimeout(()=>task(null),50)
}
// Run a preparation generator in short idle slices (about 8 ms each), so no
// single task holds the page; done receives the generator's return value.
export function waterSteps(steps,done){
  const slice=deadline=>{
    const budget=Math.max(4,Math.min(10,deadline?.timeRemaining?.()??8))
    const until=performance.now()+budget
    for(;;){
      const r=steps.next()
      if(r.done){done(r.value);return}
      if(performance.now()>=until)break
    }
    waterIdle(slice)
  }
  waterIdle(slice)
}

export function panoramaWater(image,K=2){
  let regions,queued=false
  function* prepare(){
    // One read of the painting at panorama scale. Never repeated.
    const W=1350*K,H=450*K
    const full=plate(W,H)
    full.drawImage(image,0,0,W,H)
    yield
    const ready=[]
    for(const [name,x,y,w,h,outline,falls] of panoramaRegions){
      const pixels=full.getImageData(x*K,y*K,w*K,h*K)
      const shape=plate(w*K,h*K)
      shape.scale(K,K)
      shape.translate(-x,-y)
      shape.fill(new Path2D(outline))
      const inside=shape.getImageData(0,0,w*K,h*K).data
      const a=pixels.data
      yield
      for(let p=0;p<a.length;p+=4){
        if(p%(4*w*K*16)===0)yield
        const r=a[p],g=a[p+1],b=a[p+2]
        const blue=waterEase((b-r-6)/34)*waterEase((b-g+22)/30)
        const white=falls?waterEase((Math.min(r,g,b)-168)/40)*waterEase((b-r+18)/18):0
        a[p]=a[p+1]=a[p+2]=0
        a[p+3]=inside[p+3]*Math.max(blue,white)
      }
      const mask=plate(w*K,h*K)
      mask.putImageData(pixels,0,0)
      // Feather by half a unit so the moving copy melts into the bank.
      const soft=plate(w*K,h*K)
      soft.filter=`blur(${.5*K}px)`
      soft.drawImage(mask.canvas,0,0)
      soft.filter='none'
      soft.globalCompositeOperation='destination-in'
      soft.drawImage(mask.canvas,0,0)
      soft.globalCompositeOperation='source-over'
      soft.drawImage(mask.canvas,0,0)
      ready.push({name,x,y,w,h,mask:soft.canvas,g:plate(w*K,h*K),
        flows:(panoramaFlows[name]??[]).map(panMeasure),falls:panoramaFalls[name]??[]})
      yield
    }
    return ready
  }

  // Refraction: the painting's own water rows drift sideways in slow,
  // independent swells. Amplitude in panorama units.
  function shimmer(g,r,t,amp,rate){
    const step=2
    for(let j=0;j<r.h;j+=step){
      const y=r.y+j
      const dx=amp*(Math.sin(t*rate*(1+.13*Math.sin(y*.37))+y*.61)+.45*Math.sin(t*rate*1.71-y*1.37+2))
      g.drawImage(image,r.x*image.width/1350,y*image.height/450,r.w*image.width/1350,step*image.height/450,
        r.x+dx,y,r.w,step+.6)
    }
  }

  function swell(g,t,energy){
    // Crest lines roll toward the coast, each on its own clock.
    g.lineCap='round'
    for(let i=0;i<22;i++){
      const period=26+9*waterHash(i)
      const u=(t/period+waterHash(i+40))%1
      const y=131+68*u**1.35
      const fade=Math.sin(Math.PI*u)**1.5
      const spread=.35+.65*u
      for(let k=0;k<5;k++){
        const h=waterHash(i*7+k)
        const x=h*250+8*Math.sin(t*.07+i)
        const length=(4+8*waterHash(i*13+k))*spread
        const lift=.5*Math.sin(t*.9+x*.2+i)
        g.globalAlpha=fade*energy*.2
        g.fillStyle='#28445a'
        panCrest(g,x,y+1.1+lift,x+length,y+1.3+lift,.9*spread+.3,1.2*spread+.4)
        g.globalAlpha=fade*energy*(.24+.2*h)
        g.fillStyle='#e9eee6'
        panCrest(g,x,y+lift,x+length,y+.2+lift,.9*spread+.3,.8*spread+.4)
      }
    }
    // Surf breaking along the western shore, segment by segment.
    panoramaShores.forEach((line,s)=>{
      for(let i=0;i<line.length-1;i++){
        const [x,y]=line[i],[X,Y]=line[i+1]
        const period=7.5+2.6*waterHash(s*9+i)
        const u=(t/period+waterHash(s*9+i+70))%1
        const wash=Math.sin(Math.PI*Math.min(1,u*1.6))**2*(u<.62?1:0)
        if(wash<.02)continue
        const back=-3.5*(1-u)
        g.fillStyle='#fffaf0'
        // Broken into unequal flecks of surf, so no ruled line shows.
        const pieces=Math.max(2,Math.round(Math.hypot(X-x,Y-y)/9))
        for(let p=0;p<pieces;p++){
          const id=s*97+i*13+p,a=(p+.3*waterHash(id))/pieces,b=a+(.4+.35*waterHash(id+5))/pieces
          const jut=2.2*(waterHash(id+9)-.5)+back
          g.globalAlpha=wash*energy*(.3+.4*waterHash(id+3))
          panCrest(g,x+(X-x)*a,y+(Y-y)*a+jut,x+(X-x)*b,y+(Y-y)*b+jut,.8,1.1)
        }
      }
    })
  }

  function currents(g,r,t,energy,speed){
    g.lineCap='round'
    r.flows.forEach((flow,f)=>{
      const count=Math.max(3,Math.round(flow.total/6))
      for(let k=0;k<count;k++){
        const h=waterHash(f*31+k)
        const v=speed*(.75+.5*h)
        const length=6+8*waterHash(f*31+k+5)
        // Each glint travels a stretch, then fades before its next start.
        const span=26+30*h
        const u=((t*v/span)+h*7.3)%1
        const d=(k/count*flow.total+u*span)%flow.total
        const [x,y,dx,dy]=panAlong(flow,d)
        const n=Math.hypot(dx,dy)||1
        const side=(waterHash(f*31+k+9)-.5)*4
        const px=x-dy/n*side,py=y+dx/n*side
        const fade=Math.sin(Math.PI*u)**2*energy
        g.globalAlpha=fade*.4
        g.strokeStyle='#25394a'
        g.lineWidth=1.3
        g.beginPath()
        g.moveTo(px-dx/n*length*.5,py-dy/n*length*.5+.9)
        g.lineTo(px+dx/n*length*.5,py+dy/n*length*.5+.9)
        g.stroke()
        g.globalAlpha=Math.min(1,fade*.95)
        g.strokeStyle='#fff6e0'
        g.lineWidth=1.2
        g.beginPath()
        g.moveTo(px-dx/n*length*.5,py-dy/n*length*.5)
        g.lineTo(px+dx/n*length*.5,py+dy/n*length*.5)
        g.stroke()
      }
    })
  }

  function cascades(g,r,t,energy){
    g.lineCap='round'
    r.falls.forEach(([x,top,bottom,w],i)=>{
      const fall=bottom-top
      for(let k=0;k<6;k++){
        const h=waterHash(i*17+k+300)
        const u=(t*(1.6+.7*h)+h*5)%1
        const px=x-w/2+w*((k+.5)/6)+.6*Math.sin(t*3+k)
        const y=top+fall*u
        g.globalAlpha=Math.sin(Math.PI*u)*energy*.9
        g.strokeStyle='#ffffff'
        g.lineWidth=.9
        g.beginPath()
        g.moveTo(px,y-3)
        g.lineTo(px,y+1.5)
        g.stroke()
      }
      // Churning foam at the plunge pool.
      for(let k=0;k<4;k++){
        const h=waterHash(i*23+k+500)
        const u=(t*(.55+.3*h)+h*3)%1
        g.globalAlpha=Math.sin(Math.PI*u)*energy*.7
        g.fillStyle='#f8f6ee'
        g.beginPath()
        g.ellipse(x+(h-.5)*w*1.4+u*2,bottom+.5-u*1.2,1+2.2*u,.6+.7*u,0,0,Math.PI*2)
        g.fill()
      }
    })
  }

  function stillWater(g,r,t,energy){
    // Calm lake: slow ripple rings and broken reflected light, no flow.
    g.lineCap='round'
    for(let i=0;i<14;i++){
      const h=waterHash(i+800)
      const period=9+7*h
      const u=(t/period+h*4)%1
      const x=940+250*waterHash(i+820),y=282+62*waterHash(i+840)
      g.globalAlpha=Math.sin(Math.PI*u)**2*energy*.7
      g.strokeStyle='#eef3f0'
      g.lineWidth=.9
      g.beginPath()
      g.ellipse(x,y,2+11*u,.7+2.6*u,0,.2,Math.PI-.2)
      g.stroke()
    }
    for(let i=0;i<26;i++){
      const h=waterHash(i+900)
      const x=935+265*h,y=280+66*waterHash(i+930)
      const glow=Math.max(0,Math.sin(t*(.55+.4*h)+i*1.7))**3
      g.globalAlpha=glow*energy*.6
      g.strokeStyle='#fff6df'
      g.lineWidth=.8
      g.beginPath()
      g.moveTo(x-3-2*h,y)
      g.lineTo(x+3+2*h,y+.15)
      g.stroke()
    }
  }

  return (c,t,s,offset=0,span=800)=>{
    if(!regions){
      if(!queued){queued=true;waterSteps(prepare(),r=>{regions=r})}
      return
    }
    const site=s.environment?.sites[0]
    const wind=Math.min(1.2,site?.wind??s.wind??.4)
    const energy=seaEnergy(s)
    for(const r of regions){
      if(r.x+r.w<offset || r.x>offset+span)continue
      const g=r.g
      // Water surfaces refresh at most 30 times a second; frames between
      // reuse them. A seek (any jump) refreshes at once.
      if(r.t!=null && Math.abs(t-r.t)<1/30){
        c.drawImage(g.canvas,r.x,r.y,r.w,r.h)
        continue
      }
      r.t=t
      g.setTransform(1,0,0,1,0,0)
      g.globalCompositeOperation='source-over'
      g.globalAlpha=1
      g.clearRect(0,0,r.w*K,r.h*K)
      g.setTransform(K,0,0,K,-r.x*K,-r.y*K)
      const calm=r.name==='lake'?.8:r.name==='stream'?.81:r.name==='sea'?1.32:1.04
      shimmer(g,r,t,calm*(.75+.35*wind),r.name==='sea'?.62:r.name==='lake'?.38:.9)
      if(r.name==='sea')swell(g,t,energy)
      if(r.name==='lake')stillWater(g,r,t,energy)
      currents(g,r,t,energy,r.name==='stream'?17:r.name==='lake'?11:9)
      cascades(g,r,t,energy)
      g.setTransform(1,0,0,1,0,0)
      g.globalAlpha=1
      g.globalCompositeOperation='destination-in'
      g.drawImage(r.mask,0,0)
      g.globalCompositeOperation='source-over'
      c.drawImage(g.canvas,r.x,r.y,r.w,r.h)
    }
  }
}
