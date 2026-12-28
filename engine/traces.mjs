import {plate} from '../study/layers.js'
import {memoryFor} from './memory.mjs'
import {ecologyFor} from './continuity.mjs'
import {views} from './destinations.mjs'
import {panoramaRegions,waterSteps} from './panorama-water.mjs'

// Assignment 6C Â· visible history. Draws the 6A memory and 6B ecology that
// views already receive through memoryFor() and ecologyFor(). Nothing here
// computes weather, wear or growth: every amount is read from those objects.
//
// Geography is fixed per painting, in that painting's own units (800 x 450,
// or 1350 x 450 for the panorama). Ground masks are derived once at load
// from the approved painting itself: soil and grass pigment inside a traced
// ground outline, with sky, water, stone, buildings and dark foliage left
// out. Wetness and snow are composed per pixel into a small cached layer
// that is rebuilt only when a quantised memory value changes. Trails,
// grazing, prints, puddles and water edges are short bounded vector passes.

const traceEase=v=>{v=v<0?0:v>1?1:v;return v*v*(3-2*v)}
const traceClamp=v=>v<0?0:v>1?1:v
function traceHash(i){
  let x=Math.imul(i+0x5bd1,0x9e3779b1)
  x=Math.imul(x^(x>>>16),0x85ebca6b)
  x=Math.imul(x^(x>>>13),0xc2b2ae35)
  return ((x^(x>>>16))>>>0)/4294967296
}
function traceNoise(x,y,salt){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  const h=(a,b)=>traceHash(Math.imul(a,73856093)^Math.imul(b,19349663)^salt)
  const s=u*u*(3-2*u),t=v*v*(3-2*v)
  return (h(i,j)*(1-s)+h(i+1,j)*s)*(1-t)+(h(i,j+1)*(1-s)+h(i+1,j+1)*s)*t
}

// Per-painting survey. ground: traced outlines where soil or grass may
// carry wetness and snow; cut: buildings, chimneys and pools inside them;
// roof: surfaces that hold snow and moss; foliage: suppress sunlit leaves.
// puddles: [x, y, rx, ry, fill order] in the painting's hollows, lowest
// first. Units per metre (ppm) set print size and stride from the contract.
const traceSurveys={
  yard:{W:800,H:450,image:'yard',foliage:false,shelter:.5,
    ground:['M0 300L120 292L330 283L800 286L800 450L0 450Z'],
    cut:['M639 413Q685 406 738 395L800 388V440L737 443Z'],
    roof:['M303 176L335 128L450 96L565 78L578 90L540 140L520 165L420 170Z'],
    puddles:[[634.7,404,22,3.6,0],[150,348,15,2.7,.22],[226,289,9,1.7,.42],[98,312,8,1.6,.6]],
    pool:'M639 413Q685 406 738 395L800 388V440L737 443Z',
    acorns:[30,295,150,25],litter:[[40,300,190,20],[120,281,260,6],[540,284,250,6]],
    ppm:(x,y)=>35.6+9.4*traceClamp((y-309)/46)},
  panorama:{W:1350,H:450,image:'panorama',foliage:true,shelter:.5,
    ground:['M0 405L0 205L140 200L250 152L430 140L600 125L800 112L900 150L1350 140L1350 450L0 450Z'],
    cut:['M925 88L1065 88L1065 168L925 168Z','M795 160L925 160L925 218L795 218Z','M1095 160L1245 160L1245 198L1095 198Z',
      'M1285 105L1335 105L1335 152L1285 152Z','M205 203L268 203L268 252L205 252Z','M392 288L446 288L446 327L392 327Z','M1225 125L1280 125L1280 152L1225 152Z'],
    roof:[],puddles:[],ppm:()=>5.9,litter:[[360,330,140,10],[560,320,120,10],[780,300,90,8]]},
  kingdom:{W:800,H:450,image:'kingdom',foliage:true,shelter:.5,
    ground:['M300 207L560 192L585 236L452 243L300 242Z','M40 238L232 232L245 300L60 302Z','M40 300L305 300L330 398L40 398Z','M560 288L790 285L790 332L560 334Z'],
    cut:['M512 195L612 195L612 222L512 222Z','M445 250L760 250L760 300L445 300Z'],
    roof:[],puddles:[[452,229,6,1.3,.3],[118,276,7,1.4,.5]],acorns:[20,262,90,20],litter:[[30,255,110,18]],ppm:()=>5},
  tournament:{W:800,H:450,image:'tournament',foliage:false,shelter:.5,
    ground:['M80 290L330 284L640 284L660 300L520 332L300 342L80 334Z','M455 322L700 312L760 450L450 450Z','M0 332L300 342L330 450L0 450Z'],
    cut:['M300 225L520 225L520 288L300 288Z'],
    roof:[],puddles:[[232,314,10,2,.25],[178,305,8,1.6,.45],[560,380,9,1.8,.55]],litter:[[40,300,120,16]],ppm:()=>17.5},
  fold:{W:800,H:450,image:'fold',foliage:true,shelter:.5,
    ground:['M150 130L800 95L800 450L0 450L0 412L182 332L150 200Z'],
    cut:['M405 215L628 215L628 322L405 322Z','M178 168L240 168L240 222L178 222Z'],
    roof:[],puddles:[[247,300,5,1.2,.3],[262,318,5,1.1,.55]],litter:[[250,300,170,14],[640,285,150,14]],ppm:()=>14},
  hollow:{W:800,H:450,image:'hollow',foliage:false,shelter:.15,
    // Re-registered to the 10G.8 repaint: leaf-litter floor under the oak, the fern margin and the far meadow strip.
    ground:['M130 305L250 300L330 322L420 372L800 382L800 450L0 450L0 335Z','M420 196L540 196L545 210L420 212Z'],
    cut:['M0 0L270 0L270 300L0 300Z'],
    roof:[],puddles:[[300,405,12,2.2,.35],[520,430,10,1.8,.6]],acorns:[200,385,260,40],litter:[[0,400,800,40],[180,335,160,24]],ppm:()=>40}
}
// Which survey a view paints on, where the cottage sits for small-scale
// reclamation, and water bodies whose edges follow memory water levels.
const traceViews={
  tapestry:{survey:'panorama',cottage:[396,292,48,34]},
  overview:{survey:'panorama',cottage:[396,292,48,34],routesFrom:'tapestry'},
  east:{survey:'panorama',routesFrom:'tapestry'},
  homestead:{survey:'yard'},
  kingdom:{survey:'kingdom'},
  tournament:{survey:'tournament'},
  coast:{survey:'fold',cottage:[405,215,222,106]},
  grove:{survey:'hollow'}
}
// [outline, use painted blue, memory water or a view id to read it from]
const traceWaters={
  panorama:[...panoramaRegions.filter(r=>r[0]!=='sea').map(([name,,,,,outline])=>[outline,true,name==='lake'?'kingdom':'tapestry'])],
  kingdom:[['M163 243L234 234L220 260L206 269L249 285L312 290L350 305L435 300L496 315L584 292L607 292L600 309L556 320L590 327L625 339L681 347L669 358L732 352L732 373L664 372L657 393L508 389L522 370L493 359L468 347L400 337L352 328L254 309L210 281L178 267Z',true,'kingdom']],
  tournament:[['M140 228L300 216L305 252L140 252Z',true,'kingdom']],
  fold:[['M0 140L300 140L300 150L180 200L120 215L60 300L120 400L0 400Z',true,'coast']],
  yard:[['M639 413Q685 406 738 395L800 388V440L737 443Z',false,'homestead']]
}

const traceRes=1 // mask resolution, pixels per painting unit
const traceBand=24 // rows per blit band, painting units
function rasterPaths(w,h,paths,W){
  const g=plate(w,h)
  g.scale(w/W,w/W)
  for(const p of paths)g.fill(new Path2D(p))
  return g.getImageData(0,0,w,h).data
}

function* buildSurvey(name,art){
  const s=traceSurveys[name]
  const image=art[s.image]
  const w=Math.round(s.W*traceRes),h=Math.round(s.H*traceRes)
  const g=plate(w,h)
  g.drawImage(image,0,0,w,h)
  const px=g.getImageData(0,0,w,h).data
  yield
  const inside=rasterPaths(w,h,s.ground,s.W)
  const cut=rasterPaths(w,h,s.cut,s.W)
  const roof=rasterPaths(w,h,s.roof,s.W)
  yield
  // Blurred luminance stands in for shelter: shaded ground under trees and
  // walls takes less snow and dries more slowly.
  g.filter=`blur(${6*traceRes}px)`
  g.drawImage(image,0,0,w,h)
  g.filter='none'
  const soft=g.getImageData(0,0,w,h).data
  yield
  const n=w*h
  const lum=new Uint8Array(n),detail=new Float32Array(n),ground=new Float32Array(n),shelter=new Float32Array(n),noise=new Float32Array(n),grain=new Float32Array(n),roofs=new Float32Array(n)
  // Occupied extent per band of rows, so frames blit only where history
  // can be drawn: ground, roofs, water edges, puddles, litter, the cottage.
  const bands=Array.from({length:Math.ceil(s.H/traceBand)},()=>[Infinity,-Infinity])
  const mark=(x0,y0,x1,y1)=>{
    for(let b=Math.max(0,Math.floor(y0/traceBand));b<=Math.min(bands.length-1,Math.floor(y1/traceBand));b++){
      bands[b][0]=Math.min(bands[b][0],Math.max(0,x0));bands[b][1]=Math.max(bands[b][1],Math.min(s.W,x1))
    }
  }
  for(let i=0;i<n;i++){
    if(i%(w*8)===0)yield
    const p=4*i,r=px[p],gg=px[p+1],b=px[p+2]
    const l=.3*r+.59*gg+.11*b
    lum[i]=l
    let earth=traceEase((r-b-16)/40)*traceEase((l-50)/60)
    if(s.foliage)earth*=1-.85*traceEase((gg-r+4)/14)*traceEase((gg-b-34)/30)
    const k=inside[p+3]/255*(1-cut[p+3]/255)
    ground[i]=earth*k
    roofs[i]=roof[p+3]/255*traceEase((r-b-10)/40)
    if(ground[i]>.01||roofs[i]>.01){const x=(i%w)/traceRes,y=Math.floor(i/w)/traceRes;mark(x-3,y-3,x+3,y+3)}
    const sl=.3*soft[p]+.59*soft[p+1]+.11*soft[p+2]
    shelter[i]=1-traceEase((sl-55)/120)
    // Painted crevices between blades, for snow that lets grass through.
    detail[i]=traceEase((l-sl+18)/36)
    const x=(i%w)/traceRes,y=Math.floor(i/w)/traceRes
    noise[i]=.72*traceNoise(x/16,y/7,17)+.28*traceNoise(x/6,y/3,29)
    grain[i]=traceNoise(x/1.6,y/1.1,41)
  }
  let verge=null
  if(name==='yard' && art.verge){
    const v=plate(w,h)
    v.scale(traceRes,traceRes)
    v.beginPath()
    v.rect(0,295,800,155)
    v.clip()
    verge=v
  }
  for(const [outline] of traceWaters[name]??[]){
    const v=outline.match(/-?\d+(\.\d+)?/g).map(Number),xs=v.filter((_,i)=>i%2===0),ys=v.filter((_,i)=>i%2)
    mark(Math.min(...xs)-8,Math.min(...ys)-8,Math.max(...xs)+8,Math.max(...ys)+8)
  }
  for(const [x,y,rx,ry] of s.puddles)mark(x-2*rx,y-3*ry,x+2*rx,y+3*ry)
  for(const [x,y,bw,bh] of s.litter??[])mark(x-12,y-12,x+bw+12,y+bh+12)
  if(s.acorns){const [x,y,bw,bh]=s.acorns;mark(x-6,y-6,x+bw+6,y+bh+6)}
  for(const v of Object.values(traceViews))if(v.survey===name&&v.cottage){const [x,y,bw,bh]=v.cottage;mark(x-4,y-4,x+bw+4,y+bh+4)}
  if(name==='yard')for(const points of Object.values(yardMoss))for(const [x,y] of points)mark(x-9,y-4,x+9,y+4)
  // Merge neighbouring occupied bands into single rectangles: one draw per
  // run, so no seams can appear between bands.
  const runs=[]
  bands.forEach(([x0,x1],b)=>{
    if(x1<=x0)return
    const last=runs.at(-1),y0=b*traceBand,y1=Math.min(s.H,y0+traceBand)
    if(last&&last[3]===y0){last[0]=Math.min(last[0],Math.floor(x0));last[2]=Math.max(last[2],Math.ceil(x1));last[3]=y1}
    else runs.push([Math.floor(x0),y0,Math.ceil(x1),y1])
  })
  const out=plate(w,h)
  return {s,w,h,runs,lum,detail,ground,shelter,noise,grain,roofs,verge,out,data:out.createImageData(w,h),
    vergeLayer:verge?plate(w,h):null,key:null,any:false,waters:yield* buildWaters(name,image,w,h,s.W)}
}

// Edge bands around each surveyed water body: an outer ring that fills as
// the level rises, and an inner ring of exposed bank as it falls.
function* buildWaters(name,image,w,h,W){
  const waters=[]
  for(const [outline,blue,read] of traceWaters[name]??[]){
    yield
    const inside=rasterPaths(w,h,[outline],W)
    const g=plate(w,h)
    g.drawImage(image,0,0,w,h)
    const px=g.getImageData(0,0,w,h).data
    const mask=g.createImageData(w,h)
    yield
    for(let i=0;i<w*h;i++){
      if(i%(w*16)===0)yield
      const p=4*i
      const paint=blue?traceEase((px[p+2]-px[p]-6)/34):1
      mask.data[p+3]=inside[p+3]*paint>115?255:0
    }
    const water=plate(w,h)
    water.putImageData(mask,0,0)
    // Outer ring: the shore just beyond painted water.
    const outer=plate(w,h)
    outer.filter=`blur(${3.4*traceRes}px)`
    outer.drawImage(water.canvas,0,0)
    outer.filter='none'
    outer.globalCompositeOperation='destination-out'
    outer.drawImage(water.canvas,0,0)
    // Inner ring: painted water nearest the bank.
    const inner=plate(w,h)
    inner.fillRect(0,0,w,h)
    inner.globalCompositeOperation='destination-out'
    inner.drawImage(water.canvas,0,0)
    const land=plate(w,h)
    land.filter=`blur(${3.4*traceRes}px)`
    land.drawImage(inner.canvas,0,0)
    land.filter='none'
    land.globalCompositeOperation='destination-in'
    land.drawImage(water.canvas,0,0)
    yield
    waters.push({outer:tint(outer.canvas,'#6f8a98'),inner:tint(land.canvas,'#4a3b26'),rim:tint(land.canvas,'#d8cfb6'),read})
  }
  return waters
}
function tint(mask,colour){
  const g=plate(mask.width,mask.height)
  g.drawImage(mask,0,0)
  g.globalCompositeOperation='source-in'
  g.fillStyle=colour
  g.fillRect(0,0,mask.width,mask.height)
  return g.canvas
}

// Wetness, sheen, snow, slush and meltwater from memory, per pixel.
const traceQ=(v,n)=>Math.round(traceClamp(v)*n)/n
function composeKey(site){
  return [traceQ(site.moisture,40),traceQ(site.saturation,40),traceQ(site.snowCover,48),traceQ(site.melt,24)].join('/')
}
function* compose(m,key){
  if(m.key===key)return
  const [moist,sat,cover,melt,fade]=key.split('/').map(Number)
  const wet=traceEase((moist-.42)/.45)
  const sheen=traceEase((sat-.12)/.6)
  const d=m.data.data,n=m.w*m.h
  let any=false
  for(let i=0;i<n;i++){
    if(i%(m.w*24)===0)yield
    const g=m.ground[i],r=m.roofs[i]
    if(g<.01&&r<.01){d[4*i+3]=0;continue}
    const S=m.shelter[i],N=m.noise[i],G=m.grain[i]
    let cr=0,cg=0,cb=0,a=0
    const layer=(Rc,Gc,B,al)=>{if(al<=0)return;cr=Rc*al+cr*(1-al);cg=Gc*al+cg*(1-al);cb=B*al+cb*(1-al);a=al+a*(1-al)}
    // Desaturate only painted terracotta through the existing roof mask.
    if(r>0&&fade>0)layer(155,137,109,r*fade*(.05+.09*G+.04*N))
    // Damp soil darkens unevenly; shade stays wet longer.
    const damp=g*(wet*(.55+.45*N)*(.8+.3*S)+.5*melt*cover)
    layer(36,29,15,.34*traceClamp(damp))
    layer(214,222,228,g*sheen*traceEase((N-.58)/.3)*(1-.4*S)*.16)
    // Snow lies first on open ground; shelter and noise leave it patchy.
    // The covered share tracks snowCover; local shade thins it further
    // where the habitat value does not already include that shelter.
    const rank=traceClamp(.5+(.9*N+.1*G-.5)*1.7)
    const lie=cover*(1-m.s.shelter*S)-rank+.04
    const snow=Math.max(g,r*1.1)*traceEase(lie*2.6+.1)*(.62+.33*m.detail[i]+.05*cover)
    if(snow>0){
      // Keep the brushwork: snow brightness follows the painted surface.
      const shade=.55*S,v=.8+.2*m.lum[i]/255
      layer(v*(244-40*shade),v*(240-30*shade),v*(230-2*shade),snow)
      // Slush and grey edges as it melts.
      const edge=4*snow*(1-snow)*melt
      layer(150,148,138,.5*edge)
    }
    if(a<.004){d[4*i+3]=0;continue}
    d[4*i]=cr/a;d[4*i+1]=cg/a;d[4*i+2]=cb/a;d[4*i+3]=255*a
    any=true
  }
  m.key=key
  m.any=any
  m.out.putImageData(m.data,0,0)
  m.maskSource=null
}

function polyLength(line){
  let total=0
  for(let i=1;i<line.length;i++)total+=Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])
  return total
}
function polyAt(line,d){
  for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[X,Y]=line[i]
    const l=Math.hypot(X-x,Y-y)
    if(d<=l||i===line.length-1){
      const u=l?Math.min(1,d/l):0
      return [x+(X-x)*u,y+(Y-y)*u,Math.atan2(Y-y,X-x)]
    }
    d-=l
  }
  return [...line[0],0]
}

// Map a route's own coordinates into painting units.
function routeMap(view){
  if(view==='tapestry')return ([x,y])=>[-15+.85*x/2.4,39+.85*y/2.4]
  return p=>p
}

function trailPass(c,trails,id,map,ppm,cover,homestead){
  for(const t of trails){
    if(t.intensity<.02 && t.snowTrampled<.03)continue
    for(const raw of t.paths[id]){
      const line=raw.map(map)
      const total=polyLength(line)
      const [mx,my]=line[Math.floor(line.length/2)]
      const width=Math.max(1.2,.42*ppm(mx,my))
      const step=Math.max(1.1,width*.32)
      const count=Math.min(260,Math.floor(total/step))
      // Homestead's own worn lane already marks the doe's line.
      const wear=t.intensity*(1-.5*(t.recovery??0))*(homestead&&t.route==='homestead.doe'?.55:1)*(1-.8*cover)
      for(let i=0;i<count;i++){
        const h=traceHash(i*7+total*13)
        const [x,y,a]=polyAt(line,(i+h)*step)
        const off=(traceHash(i*7+3)+traceHash(i*7+5)-1)*width
        const px=x-Math.sin(a)*off*.55,py=y+Math.cos(a)*off*.3
        const fade=traceEase(Math.min(i,count-i)/5)
        const size=width*(.18+.22*traceHash(i*7+9))
        if(wear>.02){
          c.globalAlpha=Math.min(.42,wear*.75)*fade*(.6+.4*h)
          c.fillStyle=['#7a5c35','#93734a','#5f4626'][i%3]
          c.beginPath()
          c.ellipse(px,py,size,size*.32,a,0,7)
          c.fill()
        }
        if(t.disturbance>.03 && h>.55){
          c.globalAlpha=Math.min(.45,t.disturbance*.8)*fade
          c.fillStyle='#3d2b16'
          c.beginPath()
          c.ellipse(px,py,size*.8,size*.26,a,0,7)
          c.fill()
        }
        if(t.snowTrampled>.03 && cover>.05){
          c.globalAlpha=Math.min(.6,t.snowTrampled*.8)*cover*fade
          c.fillStyle=i%2?'#c3c9d2':'#dcdfe4'
          c.beginPath()
          c.ellipse(px,py,size*1.2,size*.36,a,0,7)
          c.fill()
        }
      }
    }
  }
}

// Flatten grass only where a real animal rested. Share the same rain decay
// as recent grazing, with a little more definition at habitual resting sites.
function beddingPass(c,routes,ecology,id,map,ppm,cover){
  for(const mark of routes.bedding){
    const use=ecology.resting.find(r=>r.place===mark.place)?.use??0
    const trend=ecology.regulars.find(r=>r.id===mark.id)?.trend??1
    const [x,y]=map(mark.at[id])
    const size=Math.max(1.45,ppm(x,y)*(mark.species==='hare'?.19:.52))
    const weight=mark.freshness*(.42+.5*use+.08*trend)*(1-.8*cover)
    dab(c,'#62542e',x,y,size,size*.26,.48*weight)
    dab(c,'#c8ad72',x-size*.15,y-size*.07,size*.82,size*.17,.42*weight)
  }
}
function grazePass(c,grazing,foraging,id,map,ppm){
  for(const g of grazing){
    const crop=(1-g.density)*(1+.52*(1-(g.available??1)))
    if(crop<.04)continue
    const [x,y]=map(g.at[id])
    const r=Math.max(3,2.2*ppm(x,y))
    // Cropped turf: paler, flatter and thinner, never bare.
    dab(c,'#b3a56c',x,y,r,r*.28,.42*crop)
    dab(c,'#6a5634',x+r*.15,y+r*.05,r*.55,r*.14,.18*crop)
    for(let i=0;i<10;i++){
      const a=traceHash(i+x*3),b=traceHash(i*5+y)
      dab(c,i%2?'#d2c48c':'#8a7a48',x+(a-.5)*1.7*r,y+(b-.5)*.45*r,r*.07,r*.035,.5*crop)
    }
  }
  for(const f of foraging){
    const fresh=f.freshness
    if(fresh<.03)continue
    const [x,y]=map(f.at[id])
    const s=Math.max(.8,(f.kind==='dig'?.16:.12)*ppm(x,y))
    if(f.kind==='dig'){
      c.globalAlpha=fresh*.75
      c.fillStyle='#3a2611'
      c.beginPath()
      c.ellipse(x,y,s,s*.34,0,0,7)
      c.fill()
      c.fillStyle='#7d5a31'
      for(let i=0;i<5;i++){
        c.beginPath()
        c.ellipse(x+s*(1.1+.5*traceHash(i+x)),y-s*.2+s*.3*traceHash(i+y),s*.22,s*.12,0,0,7)
        c.fill()
      }
    }else{
      c.globalAlpha=fresh*.6
      c.strokeStyle='#d4c58a'
      c.lineWidth=Math.max(.25,s*.12)
      for(let i=0;i<4;i++){
        c.beginPath()
        c.moveTo(x+(i-1.5)*s*.4,y)
        c.lineTo(x+(i-1.5)*s*.45,y-s*.35)
        c.stroke()
      }
    }
  }
}

// One print: cloven slot, hare pad or hoof, by surface.
function printMark(c,x,y,a,len,wid,t,alpha){
  if(alpha<.02)return
  const soft=traceClamp(t.rainSince/.35)
  const filled=traceClamp(Math.max(t.concealed,t.snowSince/2))
  const surface=t.surface
  const deep=.6+.6*t.depth
  c.save()
  c.translate(x,y)
  c.rotate(a)
  c.scale(1,.58)
  const L=len*(1+.35*soft),W=wid*(1+.35*soft)
  if(surface==='snow'){
    c.globalAlpha=alpha*.85*deep*(1-.8*filled)
    c.fillStyle='#8696ad'
    c.beginPath();c.ellipse(0,0,L,W,0,0,7);c.fill()
    c.globalAlpha=alpha*.5*(1-filled)
    c.fillStyle='#ffffff'
    c.beginPath();c.ellipse(0,-W*.9,L*.9,W*.45,0,0,7);c.fill()
  }else if(surface==='dry'){
    c.globalAlpha=alpha*.45
    c.fillStyle='#8f7752'
    c.beginPath();c.ellipse(0,0,L,W,0,0,7);c.fill()
  }else{
    const mud=surface==='mud'
    c.globalAlpha=alpha*(mud?.8:.5)*deep*(1-.55*soft)
    c.fillStyle=mud?'#2b1c0d':'#34331b'
    c.beginPath();c.ellipse(0,0,L,W,0,0,7);c.fill()
    if(mud){
      c.globalAlpha=alpha*.4*(1-soft)
      c.fillStyle='#a88b5a'
      c.beginPath();c.ellipse(0,-W*1.05,L*.85,W*.4,0,0,7);c.fill()
    }
    // New snow fills older prints in soil.
    if(filled>.02){
      c.globalAlpha=alpha*filled*.9
      c.fillStyle='#f1f2f2'
      c.beginPath();c.ellipse(0,0,L*1.05,W*1.05,0,0,7);c.fill()
    }
  }
  c.restore()
}

function printPass(c,tracks,id,map,ppm){
  for(const t of tracks){
    if(t.legibility<.04)continue
    const line=t.paths[id].map(map)
    if(line.length<2)continue
    const total=polyLength(line)
    const [mx,my]=line[Math.floor(line.length/2)]
    const k=ppm(mx,my)
    const stride=t.stride*k
    if(stride<.8)continue
    const len=Math.max(.6,t.print*.01*k*.62),wid=len*(t.species==='horse'?.85:.55)
    // Never ahead of the animal: leave the ground under a walking body clear.
    const stop=total-(t.complete?0:.6*t.body*k)
    const lanes=Math.min(t.count||1,4)
    const gap=.18*k
    for(let lane=0;lane<lanes;lane++){
      const shift=(lane-(lanes-1)/2)*gap*1.6
      for(let d=stride*.5+lane*stride*.37,i=0;d<stop && i<40;d+=stride,i++){
        const [x,y,a]=polyAt(line,d)
        const nx=-Math.sin(a),ny=Math.cos(a)*.35
        const side=i%2?1:-1
        const alpha=t.legibility*traceEase((stop-d)/(stride*.6))
        const at=(o,f)=>[x+nx*(o+shift)+Math.cos(a)*f,y+ny*(o+shift)+Math.sin(a)*f]
        if(t.pattern==='bounding groups of four'){
          for(const [o,f,s] of [[-.06,.18,1.4],[.06,.18,1.4],[0,-.08,.8],[0,-.22,.8]]){
            const [px,py]=at(o*k,f*k)
            printMark(c,px,py,a,len*s,wid*(s>1?.8:1),t,alpha)
          }
        }else if(t.pattern==='paired hoofprints'){
          for(const o of [-.11,.11]){
            const [px,py]=at(o*k,o*.3*k)
            printMark(c,px,py,a,len,wid,t,alpha)
          }
        }else{
          const o=t.pattern==='single file'?side*.015*k:side*.07*k
          const [px,py]=at(o,0)
          printMark(c,px,py,a,len,wid,t,alpha)
        }
      }
    }
  }
}

// Feathered brushes, built once per colour.
const traceBrushes=new Map()
function traceBrush(colour){
  if(traceBrushes.has(colour))return traceBrushes.get(colour)
  const g=plate(128,64)
  g.scale(64,32)
  const fill=g.createRadialGradient(1,1,0,1,1,1)
  fill.addColorStop(0,colour)
  fill.addColorStop(.38,colour)
  fill.addColorStop(.72,colour.slice(0,7)+'8c')
  fill.addColorStop(1,colour.slice(0,7)+'00')
  g.fillStyle=fill
  g.fillRect(0,0,2,2)
  traceBrushes.set(colour,g.canvas)
  return g.canvas
}
function dab(c,colour,x,y,w,h,alpha){
  if(alpha<.005)return
  const a=c.globalAlpha
  c.globalAlpha=a*alpha
  c.drawImage(traceBrush(colour),x-w,y-h,2*w,2*h)
  c.globalAlpha=a
}

// Standing water fills the painted hollows from the lowest; an irregular
// outline of overlapping lobes, darker than the ground, holding the sky.
function puddlePass(c,s,site,t,rain,part){
  if(!s.puddles.length)return
  const standing=site.standing,ice=site.ice
  const alpha=c.globalAlpha
  for(const [x,y,rx,ry,order] of s.puddles){
    const fill=traceEase((standing-order)/(1-order)*1.6)
    if(fill<.02)continue
    const k=.35+.65*Math.sqrt(fill)
    const w=rx*k,h=ry*k
    const frozen=traceClamp(ice/Math.max(.01,standing))
    if(part==='motion'){
      if(frozen<=.02)puddleMotion(c,x,y,w,h,fill,t,rain,alpha)
      continue
    }
    // Five uneven lobes per hollow, so no puddle reads as a clean ellipse.
    const lobes=[0,1,2,3,4].map(i=>{
      const u=traceHash(x*3+i*17),v=traceHash(y*5+i*29)
      return [(u-.5)*1.3,(v-.5)*.7,.45+.4*traceHash(x+i*7),.6+.5*v]
    })
    dab(c,'#2f2616',x,y+h*.15,w*1.25,h*1.5,.3*fill)
    for(const [dx,dy,sw,sh] of lobes)dab(c,'#3b3a31',x+dx*w,y+dy*h,w*sw,h*sh,.62*fill)
    // Broken warm sky light, only where the far edge catches it.
    for(const [dx,dy,sw,sh] of lobes.slice(0,2))dab(c,'#a39d86',x+dx*w*.8,y+(dy-.25)*h,w*sw*.55,h*sh*.35,.3*fill)
    if(frozen>.02){
      for(const [dx,dy,sw,sh] of lobes)dab(c,'#dbe3e6',x+dx*w,y+dy*h,w*sw*.92,h*sh*.9,.8*frozen*fill)
      c.globalAlpha=alpha*.45*frozen*fill
      c.strokeStyle='#8e9ca4'
      c.lineWidth=Math.max(.15,h*.07)
      c.beginPath()
      for(let i=0;i<4;i++){
        const a=traceHash(i+x)*6.28
        c.moveTo(x+Math.cos(a)*w*.1,y)
        c.lineTo(x+Math.cos(a)*w*.75,y+Math.sin(a)*h*.6)
      }
      c.stroke()
    }
    c.globalAlpha=alpha
  }
}
// Rain rings, or a faint drifting wrinkle that keeps calm water alive.
function puddleMotion(c,x,y,w,h,fill,t,rain,alpha){
    if(rain>.04){
      c.strokeStyle='#e9ece6'
      c.lineWidth=Math.max(.15,h*.09)
      for(let i=0;i<3;i++){
        const rate=.9+.3*i,u=(t*rate+traceHash(i+x*7)*5)%1
        const px=x+(traceHash(i*3+Math.floor(t*rate+traceHash(i+x*7)*5))-.5)*w
        c.globalAlpha=alpha*(1-u)*Math.min(1,rain*2)*.55*fill
        c.beginPath();c.ellipse(px,y,w*.3*u+.2,h*.3*u+.1,0,0,7);c.stroke()
      }
    }else{
      // A faint drifting wrinkle keeps calm water alive.
      const u=(t*.23+traceHash(x))%1
      c.globalAlpha=alpha*.25*Math.sin(Math.PI*u)*fill
      c.strokeStyle='#d7dccf'
      c.lineWidth=Math.max(.15,h*.08)
      c.beginPath();c.moveTo(x-w*.5+w*u*.6,y+h*.15);c.lineTo(x-w*.2+w*u*.6,y+h*.12);c.stroke()
    }
    c.globalAlpha=alpha
}

function litterPass(c,s,eco,memory,ppm){
  const d=eco?.habitat?.decomposition
  if(!d||!s.litter)return
  const litter=memory.site.litter,debris=memory.site.debris*(1-.25*(memory.site.recovery??0))
  const stage=d.litterStage,wood=d.woodStage
  // Fresh leaves are russet; decomposing litter darkens and breaks up.
  const leafTones=stage<.5?['#9a5a2a','#86512a','#a87a3e']:['#5e4026','#4f3a22','#6d5638']
  s.litter.forEach(([x0,y0,w,h],b)=>{
    const scale=ppm(x0+w/2,y0+h/2)/40
    const n=Math.round(Math.min(26,litter*28*(w/120)))
    for(let i=0;i<n;i++){
      const px=x0+w*traceHash(b*97+i),py=y0+h*traceHash(b*97+i+500)
      const size=Math.max(.5,(1.4+1.6*traceHash(i+b))*scale*(1-.35*stage))
      c.globalAlpha=(.28+.22*traceHash(i*3+b))*(1-.4*stage)
      c.fillStyle=leafTones[i%3]
      c.beginPath();c.ellipse(px,py,size,size*.42,traceHash(i+7)*3,0,7);c.fill()
    }
    // Storm wood: short branches; bracket fungi on part-decayed wood.
    const sticks=Math.round(Math.min(5,debris*7))
    for(let i=0;i<sticks;i++){
      const px=x0+w*traceHash(b*31+i+900),py=y0+h*traceHash(b*31+i+950)
      const len=(6+8*traceHash(i+b*5))*scale,a=(traceHash(i+13)-.5)*.8
      c.globalAlpha=.8
      c.strokeStyle=wood<.5?'#4a3019':'#5d4b37'
      c.lineWidth=Math.max(.35,.9*scale*(1-.3*wood))
      c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(a)*len,py+Math.sin(a)*len);c.stroke()
      if(d.fungiOnWood>.05 && i%2===0){
        c.globalAlpha=.85*d.fungiOnWood
        c.fillStyle='#c9a46a'
        c.beginPath();c.ellipse(px+Math.cos(a)*len*.5,py+Math.sin(a)*len*.5-.6*scale,1.3*scale,.55*scale,0,Math.PI,0);c.fill()
      }
    }
    // Enrichment: a faint greener flush around old beds.
    if(d.enrichment>.05){
      c.globalAlpha=.16*d.enrichment
      c.fillStyle='#5f7a2c'
      for(let i=0;i<6;i++){
        c.beginPath()
        c.ellipse(x0+w*traceHash(b*11+i+60),y0+h*(.5+traceHash(b*11+i+70)*.5),5*scale,1.6*scale,0,0,7)
        c.fill()
      }
    }
  })
}

function acornPass(c,s,eco,art){
  const amount=eco?.habitat?.forage?.acorns??0
  if(!s.acorns||amount<.03||!art.acorn)return
  const [x0,y0,w,h]=s.acorns
  const n=Math.round(Math.min(14,amount*22))
  for(let i=0;i<n;i++){
    const px=x0+w*traceHash(i+3100),py=y0+h*traceHash(i+3200)
    const size=2.6+traceHash(i+3300)
    c.globalAlpha=.92
    c.drawImage(art.acorn,px,py,size,size*.9)
  }
}

// Homestead close view: slow moss on the lower roof courses, the wall foot,
// the doorstep and the garden wall's top stones; grass creeping back over
// the lane's edges except where the doe still walks it. Every mark is a
// soft low-alpha dab, so the painted architecture stays legible
// (architectureVisible bounds the roof and wall cover).
const yardMoss={
  roof:[[312,166],[338,161],[366,157],[392,152],[421,148],[449,145],[478,141],[506,137],[534,133],[352,146],[430,134],[503,124]],
  wall:[[306,272],[338,274],[470,271],[515,270],[548,268]],
  garden:[[600,224],[640,222],[690,221],[735,224],[770,226]],
  steps:[[388,272],[404,276],[425,277],[442,273]]
}
function yardReclaimPass(c,rec,trails){
  if(!rec)return
  const cover=traceClamp((1-rec.architectureVisible)/.12)
  const parts=[['roof',rec.mossRoof*(.5+.5*cover),'#66702f',5.5,1.8],['wall',rec.mossWall,'#56662a',6,1.7],['garden',rec.mossGarden??rec.mossWall,'#686537',6,1.7],['steps',rec.mossSteps,'#5f6d2d',4.5,1.3]]
  for(const [name,amount,colour,w,h] of parts){
    if(amount<.02)continue
    yardMoss[name].forEach(([x,y],i)=>{
      const k=.7+.6*traceHash(i*7+x)
      dab(c,colour,x+(traceHash(i+y)-.5)*3,y,w*k,h*k,Math.min(.5,amount*.75)*(.6+.4*traceHash(i+31)))
    })
  }
  const lane=trails?.find(x=>x.route==='homestead.doe')
  const reclaim=rec.yardReclaim*(1-traceClamp(lane?.intensity??0))
  if(reclaim<.02)return
  for(let i=0;i<34;i++){
    const x=78+138*traceHash(i+6100),near=i%2
    const y=(near?362:306)-13*traceEase((x-95)/100)+(traceHash(i+6200)-.5)*5
    dab(c,'#7d7a3a',x,y,4+3*traceHash(i+6300),1.4,.3*reclaim)
  }
}

// Durable reclamation at the scales where the cottage is small. Shares the
// one reclamation object with the Homestead close view.
function cottagePass(c,box,rec){
  if(!rec||!box)return
  const cover=Math.min(1-rec.architectureVisible,.12)
  const ivy=rec.ivyDensity,moss=Math.max(rec.mossRoof,rec.mossWall)
  if(ivy+moss<.02)return
  const [x,y,w,h]=box
  for(let i=0;i<18;i++){
    const roofSide=i%3===0
    const px=x+w*traceHash(i+4100),py=y+h*(roofSide?.15+.25*traceHash(i+4200):.55+.4*traceHash(i+4200))
    c.globalAlpha=Math.min(.55,(roofSide?moss:ivy)*.8)*(cover>0?1:.6)
    c.fillStyle=roofSide?'#6f7a36':'#3f5a22'
    c.beginPath();c.ellipse(px,py,w*.035,h*.03,0,0,7);c.fill()
  }
}

// Everything but prints and puddle ripples changes only with memory and
// ecology, so it is painted into one combined surface per survey at 2 px per
// unit. Frames only blit it. When its quantised inputs change (or once a
// world minute) the surface is rebuilt in idle slices, never inside a frame;
// until then the previous surface stays on screen. Survey preparation is
// staggered the same way, and nothing is drawn before it completes. The two
// most recent surfaces are kept.
const traceSlowScale=2
export function tracePainter(art){
  const built={},queued=new Set(),slow=new Map()
  function survey(name){
    if(!built[name]&&!queued.has(name)){
      queued.add(name)
      waterSteps(buildSurvey(name,art),m=>{built[name]=m})
    }
    return built[name]
  }
  function surface(name,s){
    let entry=slow.get(name)
    if(!entry){
      const g=plate(Math.ceil(s.W*traceSlowScale),Math.ceil(s.H*traceSlowScale))
      entry={g,key:null,wanted:null,busy:false,ready:false}
      if(slow.size>=2)slow.delete(slow.keys().next().value)
      slow.set(name,entry)
    }
    return entry
  }
  function* rebuild(entry,m,job){
    const {key,site,levels,eco,routes,id,map,viewId,cottage,memory,ecology}=job
    yield* compose(m,composeKey(site)+'/'+job.fade)
    const s=m.s,g=entry.g
    g.setTransform(1,0,0,1,0,0)
    g.clearRect(0,0,g.canvas.width,g.canvas.height)
    g.setTransform(traceSlowScale,0,0,traceSlowScale,0,0)
    g.lineCap='round'
    if(m.any)g.drawImage(m.out.canvas,0,0,s.W,s.H)
    // Water edges: the same memory level in every view of one water body.
    m.waters.forEach((water,i)=>{
      const level=levels[i]
      if(level>.03){
        g.globalAlpha=Math.min(.85,level*1.1)
        g.drawImage(water.outer,0,0,s.W,s.H)
      }else if(level<-.03){
        g.globalAlpha=Math.min(.9,-level*1.2)
        g.drawImage(water.inner,0,0,s.W,s.H)
        g.globalAlpha=Math.min(.3,-level*.35)
        g.drawImage(water.rim,0,0,s.W,s.H)
      }
    })
    g.globalAlpha=1
    puddlePass(g,s,site,0,0,'body')
    litterPass(g,s,eco,memory,s.ppm)
    acornPass(g,s,eco,art)
    if(routes){
      trailPass(g,routes.trails,id,map,s.ppm,site.snowCover,viewId==='homestead')
      beddingPass(g,routes,ecology,id,map,s.ppm,site.snowCover)
      grazePass(g,routes.grazing,routes.foraging,id,map,s.ppm)
    }
    g.globalAlpha=1
    cottagePass(g,cottage,eco?.reclamation)
    if(viewId==='homestead')yardReclaimPass(g,eco?.reclamation,eco?.trails)
    g.globalAlpha=1
    entry.key=key
    entry.ready=true
  }
  // c is in the painting's units; view is the destination object.
  return (c,scene,viewId,pass='ground',source=art.verge)=>{
    const v=traceViews[viewId]
    const env=scene.environment
    if(!v||!env?.memory||!env?.ecology)return
    const view=views.find(x=>x.id===viewId)
    const memory=memoryFor(env.memory,view)
    if(!memory)return
    const m=survey(v.survey)
    if(!m)return
    const s=m.s
    const site=memory.site
    const entry=surface(v.survey,s)
    if(pass==='verge'){
      if(!entry.ready||!m.vergeLayer||!m.any)return
      // A crossfade reuses one canvas. Track its seasonal day as well as identity.
      const day=source.getContext?Math.round(((scene.plants[0].phase%1)+1)%1*2800):0
      if(source!==m.maskSource||day!==m.maskDay){
        m.verge.clearRect(0,295,800,155)
        m.verge.drawImage(source,-6,162,812,293)
        const v=m.vergeLayer
        v.globalCompositeOperation='copy'
        v.drawImage(m.out.canvas,0,0)
        v.globalCompositeOperation='destination-in'
        v.drawImage(m.verge.canvas,0,0)
        m.maskSource=source
        m.maskDay=day
      }
      c.drawImage(m.vergeLayer.canvas,0,0,s.W,s.H)
      return
    }
    const levels=m.waters.map(water=>memoryFor(env.memory,views.find(x=>x.id===water.read))?.water??0)
    const routesView=v.routesFrom?views.find(x=>x.id===v.routesFrom):view
    const eco=ecologyFor(env.ecology,view)
    const routes=routesView===view?eco:ecologyFor(env.ecology,routesView)
    const id=routesView.id,map=routeMap(id)
    const fade=viewId==='homestead'?traceQ(scene.roofWear??0,16):0
    const key=[viewId,scene.seed,Math.floor(scene.environmentSeconds/60),Math.floor(scene.architectureSeconds/60),
      fade,scene.wallWear,scene.gardenWear,scene.laneWear,composeKey(site),traceQ(site.standing,40),traceQ(site.ice,40),
      ...levels.map(l=>Math.round(l*30)),Math.floor(scene.seconds/60)].join('/')
    if(entry.key!==key&&!entry.busy){
      entry.busy=true
      waterSteps(rebuild(entry,m,{key,fade,site,levels,eco,routes,id,map,viewId,cottage:v.cottage,memory,ecology:env.ecology}),()=>{entry.busy=false})
    }
    if(!entry.ready)return
    const alpha=c.globalAlpha
    c.save()
    const K=traceSlowScale
    for(const [x0,y0,x1,y1] of m.runs)
      c.drawImage(entry.g.canvas,x0*K,y0*K,(x1-x0)*K,(y1-y0)*K,x0,y0,x1-x0,y1-y0)
    const rain=viewId==='homestead'?env.sites[2].rain:env.sites[0].rain
    puddlePass(c,s,site,scene.seconds,rain,'motion')
    c.lineCap='round'
    if(routes)printPass(c,routes.tracks,id,map,s.ppm)
    c.globalAlpha=alpha
    c.restore()
  }
}
