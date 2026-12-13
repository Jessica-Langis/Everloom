import {plate} from '../study/layers.js'
import {coastalWeather} from '../study/weather.js'

// Survey coordinates are on a 1200 x 675 proof of the intact textile.
// Keep the inner piping and corner flourishes out of every weather pass.
export function clothInterior(c){
  c.beginPath()
  c.roundRect(34*2/3,44*2/3,1132*2/3,587*2/3,9)
  c.clip()
}

function linenEase(v){
  v=Math.max(0,Math.min(1,v))
  return v*v*(3-2*v)
}

// Native textile coordinates. Join the two ends in open sky, narrowing
// the overlap above the wooded ridge so no tree pixels enter the repeat.
function wovenSky(source){
  const left=50,top=60,width=1190,height=140,period=835
  const strip=plate(width,height)
  strip.drawImage(source,-left,-top)
  const original=strip.getImageData(0,0,width,height).data
  strip.filter='blur(1.2px)'
  strip.drawImage(source,-left,-top)
  const soft=strip.getImageData(0,0,width,height).data
  const tile=plate(period,height),mask=plate(width,height)
  const pigment=tile.createImageData(period,height)
  const edge=mask.createImageData(width,height)
  const grain=mask.createImageData(width,height)
  for(let j=0;j<height;j++){
    const overlap=245-220*linenEase((j-77)/22)
    for(let i=0;i<width;i++){
      const k=4*(j*width+i)
      if(i<period){
        const mix=linenEase(i/overlap)
        const out=4*(j*period+i)
        for(let ch=0;ch<3;ch++){
          const q=k+ch,r=q+4*period
          const a=.72*original[q]+.28*soft[q]
          const b=.72*original[r]+.28*soft[r]
          pigment.data[out+ch]=a*mix+b*(1-mix)
        }
        pigment.data[out+3]=255
      }
      // Keep the finest thread contrast registered to the stationary cloth.
      const fibre=128+original[k+1]-soft[k+1]
      grain.data.set([fibre,fibre,fibre,255],k)
      const bottom=height-40*linenEase((i-800)/68)
      const right=width-80*linenEase((j-10)/33)
      edge.data[k+3]=255*linenEase(i/10)*linenEase(j/4)*
        linenEase((bottom-j)/30)*linenEase((right-i)/120)
    }
  }
  tile.putImageData(pigment,0,0)
  mask.putImageData(edge,0,0)
  const yarn=plate(width,height)
  yarn.putImageData(grain,0,0)
  const sky=plate(width,height)
  // A single continuous strip avoids fractional-pixel seams during travel.
  const roll=plate(width+period+2,height)
  for(let x=0;x<roll.canvas.width;x+=period)roll.drawImage(tile.canvas,x,0)
  return (c,t)=>{
    const drift=1.45*t+4*Math.sin(.047*t)+2*Math.sin(.083*t)
    const offset=(((-drift)%period)+period)%period
    sky.globalCompositeOperation='copy'
    sky.drawImage(roll.canvas,-offset,0)
    sky.globalCompositeOperation='overlay'
    sky.globalAlpha=.36
    sky.drawImage(yarn.canvas,0,0)
    sky.globalAlpha=1
    sky.globalCompositeOperation='destination-in'
    sky.drawImage(mask.canvas,0,0)
    c.drawImage(sky.canvas,left*1200/source.width,top*675/source.height,
      width*1200/source.width,height*675/source.height)
  }
}

// Short runs follow existing rows of water and stop before any bank.
const wovenWater={
  sea:[[42,205,114,205],[93,212,181,213],[38,220,97,221],[155,223,194,223],
    [40,228,58,228],[79,231,144,232],[76,240,144,240],[41,252,121,253],[46,264,100,265],
    [42,216,112,216],[84,224,119,224],[40,244,116,245],[49,257,129,257],
    [38,270,93,270],[145,230,187,230],[199,238,250,238]],
  surf:[[191,226,222,226],[219,230,255,230],[262,234,310,235],[324,236,370,239],
    [85,278,102,278],[130,281,156,282],[153,287,202,288],[49,290,80,290],[42,282,82,282],[110,296,201,297],
    [126,303,203,303],[42,325,103,325],[78,332,110,332],[137,313,215,314]],
  falls:[[846,217,825,222],[825,226,823,232],[831,226,829,233],
    [818,226,817,232],[837,227,835,233],[713,267,712,272],[725,267,723,274],[821,234,838,237],[835,237,840,243],[839,245,807,250],[763,249,768,255],
    [758,255,738,260],[722,267,720,274],[730,267,727,274],[721,275,737,279]],
  river:[[725,282,703,288],[704,290,681,293],[633,302,647,307],[643,309,620,312],
    [617,316,583,321],[557,326,526,330],[532,333,518,337],[457,345,439,348],
    [447,351,424,354],[363,370,350,373],[359,378,339,378],[348,384,324,389],
    [323,392,290,396],[315,398,278,404],[274,410,212,410],
    [628,312,584,316],[558,331,534,335],[480,341,449,345],
    [359,374,345,374],[338,383,307,388],[324,400,303,406],
    [252,405,202,400],[194,398,146,392],[137,390,72,381]],
  estuary:[[185,425,236,420],[120,433,173,427],[75,448,119,442],[44,454,76,450],
    [41,459,67,461],[41,481,94,483],[110,487,165,490],[174,497,205,493],
    [178,501,165,505],[168,510,168,527],[162,532,122,534],[157,542,111,545],
    [87,543,49,541],[86,551,131,550],[161,550,207,542],
    [44,373,73,370],[111,370,137,366],[177,421,220,414],
    [92,440,121,436],[79,478,120,480],[146,484,209,487],
    [215,487,253,487],[256,491,296,491],[48,478,75,478],
    [52,536,86,535],[113,539,154,539],[153,547,194,546],
    [95,381,66,378],[156,357,106,350],[48,345,113,345],[171,330,126,335],
    [194,324,144,321],[135,318,63,318]]
}

// Keep the upper tributary narrow. Give the tidal flats a broader
// reflection, tapering again where the channel crosses the reeds.
const wovenChannels=[...wovenWater.river,...wovenWater.estuary].map(run=>{
  const [x,y,X]=run
  const width=Math.min(y<370?4:y<400?6:9,Math.abs(X-x)*.27)
  return [...run,width]
})

// Follow the two streams through the confluence. Carry individual
// foam flecks past the joins between the short woven reflection runs.
const clothRaces=[
  ['river',31,[[353,364],[354,373],[343,381],[317,388],[288,393],[260,401],[237,402]]],
  ['estuary',26,[[56,455],[98,442],[110,435],[157,429],[207,422],[251,418],[250,410],[221,404]]],
  ['river',32,[[265,405],[219,402],[167,396],[117,387],[73,382],[40,381]]],
  ['estuary',24,[[38,371],[63,367],[108,363],[160,356],[130,350],[86,343],[48,342]]],
  ['estuary',29,[[43,337],[102,333],[157,327],[206,319],[218,315]]]
].map(([kind,speed,points])=>{
  let total=0
  const distances=points.map(([x,y],i)=>{
    if(i)total+=Math.hypot(x-points[i-1][0],y-points[i-1][1])
    return total
  })
  return {kind,speed,points,distances,total}
})

function racingThreads(c,t,kind){
  for(const race of clothRaces){
    if(race.kind!==kind)continue
    const {points,distances,total,speed}=race
    const count=Math.ceil(total/14)
    for(let i=0;i<count;i++){
      const seed=i*2.37+total
      const phase=t*speed/total+(i+.27*Math.sin(seed)+.12*Math.sin(t*1.6+seed))/count
      const d=(phase-Math.floor(phase))*total
      let k=1
      while(distances[k]<d)k++
      const [x,y]=points[k-1],[X,Y]=points[k]
      const u=(d-distances[k-1])/(distances[k]-distances[k-1])
      const a=x+(X-x)*u,b=y+(Y-y)*u+1.45*Math.sin(seed)+.48*Math.sin(t*3+seed)
      const size=2.8+1.6*Math.sin(seed+t*1.3)
      c.globalAlpha=Math.min(1,d/11,(total-d)/11)*(.62+.24*Math.sin(t*2+seed))
      c.strokeStyle='#fff4d8'
      c.lineWidth=1.15
      c.beginPath()
      c.moveTo(a-size,b)
      c.lineTo(a,b-.35)
      c.moveTo(a+1.6,b)
      c.lineTo(a+size*.5+1.6,b+.16)
      c.stroke()
    }
  }
}

function threadFlow(c,t,kind,runs,wind){
  const breakers=kind==='surf'
  const fast=kind==='falls'
  runs.forEach(([x,y,X,Y],i)=>{
    const vertical=fast && Math.abs(y-Y)>4 && Math.abs(x-X)<7
    const sea=kind==='sea', swell=sea || breakers
    const rate=vertical?1.28:fast?.61:breakers?.19:sea?.13:kind==='river'?.46:y<460?.34:.16
    const cycle=t*rate*(1+.18*Math.sin(x*.33))+x*.13+y*.07
    const energy=.82+.12*Math.cos(t*.42+y)+.06*wind
    // Overlap two trains. Each fades out before wrapping back upstream.
    for(let k=0;k<2;k++){
      const phase=cycle+k*.5
      const u=phase-Math.floor(phase)
      const light=Math.sin(Math.PI*u)**2*energy*(k?.79:1)
      if(light<.025)continue
      const length=(vertical?.5:swell?.43:.35)*(.91+.09*Math.sin(i+phase*3))
      const first=(1-length)*u
      // Swells advance toward shore. River reflections follow the channel.
      const lift=swell?(u-.5)*(sea?5.5:3.2):vertical?0:(k-.5)*1.25
      const dx=X-x,dy=Y-y
      if(!vertical){
        c.globalAlpha=light*(breakers?.25:.37)
        c.strokeStyle='#354855'
        c.lineWidth=sea?1.45:1
        c.beginPath()
        c.moveTo(x+dx*first,y+dy*first+1.22+lift)
        c.lineTo(x+dx*(first+length),y+dy*(first+length)+1.22+lift)
        c.stroke()
      }
      c.globalAlpha=light*(vertical?.94:breakers?.84:sea?.62:.78)
      c.strokeStyle='#fff0cd'
      c.lineWidth=vertical?1.35:breakers?1.26:1.03
      c.beginPath()
      const count=vertical?1:swell?5:3
      for(let j=0;j<count;j++){
        const s=first+length*j/count
        const e=s+length*(.76+.18*Math.sin(i+j))/count
        const offset=lift+.32*Math.sin(j+4*u+i)
        c.moveTo(x+dx*s,y+dy*s+offset)
        c.lineTo(x+dx*e,y+dy*e+offset)
      }
      c.stroke()
    }
  })
}

// Root, tip and width of each local cluster. Nothing is displaced beneath it.
const wovenPlants={
  grass:[[347,595,373,550,9],[384,573,403,536,9],[410,608,443,567,12],
    [462,622,493,583,10],[548,558,576,515,10],[596,547,623,506,10],
    [670,548,702,508,11],[738,539,767,503,10],[765,615,794,576,10],
    [839,586,868,548,11],[930,528,954,495,10],[1001,491,1026,450,10],
    [1087,466,1111,429,9],[110,454,108,436,7],[205,468,202,443,7],
    [262,477,265,452,8],[127,524,128,498,6]],
  fern:[[54,625,43,594,12],[72,623,57,583,12],[188,619,174,584,11],
    [1053,625,1037,588,13],[1102,627,1076,599,13],[1127,625,1100,589,11]],
  flower:[[95,625,104,604,13],[116,626,115,613,9],[281,626,277,611,10],
    [313,624,301,605,9],[511,620,525,578,9],[542,616,545,581,10],
    [747,589,769,551,9],[899,623,885,606,12],[1005,615,1009,589,9],
    [1054,556,1066,524,11],[1124,588,1133,558,9]],
  tree:[[480,409,473,389,10],[510,381,506,363,10],[546,367,547,348,10],
    [588,387,593,366,11],[631,409,642,394,10],[723,411,720,394,9],
    [767,373,771,354,12],[818,367,817,349,11],[874,395,886,382,9],
    [701,150,700,132,10],[893,93,899,72,10],[1033,117,1046,96,11]]
}

function wovenTips(source){
  const sites=Object.entries(wovenPlants).flatMap(([kind,list])=>list.map(p=>[kind,...p]))
  const g=plate(52*sites.length,52)
  const sx=source.width/1200,sy=source.height/675
  sites.forEach(([, , ,x,y],i)=>g.drawImage(source,x*sx-26,y*sy-26,52,52,52*i,0,52,52))
  const pixels=g.getImageData(0,0,g.canvas.width,52)
  const data=pixels.data
  for(let k=0;k<data.length;k+=4){
    const x=k/4%g.canvas.width,y=Math.floor(k/4/g.canvas.width)
    const [kind,,,,,radius]=sites[Math.floor(x/52)]
    const u=(x%52-26)/(sx*radius),v=(y-26)/(sy*radius)
    const edge=linenEase((1-u*u-v*v)*2.5)
    const warm=linenEase((data[k]-data[k+2]-13)/43)
    const bright=linenEase((data[k]-(kind==='tree'?111:137))/62)
    data[k+3]=255*edge*warm*bright
  }
  g.putImageData(pixels,0,0)
  return (c,t,weather,only)=>{
    sites.forEach(([kind,x,y,X,Y],i)=>{
      if(only && only!==kind)return
      const local=t-x/307.5
      const strength=weather.gust(x*2/3)
      const pulse=linenEase((Math.sin(local*.55)+.65*Math.cos(local*.31)+.55)*.61)
      const wind=.53*strength+.47*pulse
      if(wind<.045)return
      const bend=kind==='grass'?.033:kind==='flower'?.023:kind==='fern'?.017:.019
      const angle=bend*wind*(.67+.28*Math.sin(t*(1.2+.2*Math.cos(i))+i)+.18*Math.sin(local*2.7))
      c.save()
      c.globalAlpha=.66*linenEase(wind*2)
      c.translate(x,y)
      c.rotate(angle)
      c.drawImage(g.canvas,i*52,0,52,52,X-x-26/sx,Y-y-26/sy,52/sx,52/sy)
      c.restore()
    })
  }
}

// Same tacks as the regional boats, shorter travel on the textile.
// Lift only sail, hull and reflection, borrowing adjacent open water.
function wovenBoat(source,x,y,outline,origin,range,period,travel){
  const hole=new Path2D(outline)
  const phase=Math.asin(2*(origin-18)/range-1)
  // Feather the repair beyond the hull to remove its antialiased fringe.
  // Sample the same rows of woven water and keep the repair fixed.
  const patch=plate(48,72)
  patch.translate(-x,-y)
  patch.lineWidth=9
  patch.lineJoin='round'
  patch.filter='blur(1.4px)'
  patch.stroke(hole)
  patch.fill(hole)
  patch.filter='none'
  patch.fill(hole)
  patch.globalCompositeOperation='source-in'
  patch.drawImage(source,-27,0)
  const boat=plate(48,72)
  boat.translate(-x,-y)
  boat.clip(hole)
  boat.drawImage(source,0,0)
  return (c,t)=>{
    const dx=travel*(Math.sin(t*2*Math.PI/period+phase)-Math.sin(phase))
    c.save()
    c.scale(1200/source.width,675/source.height)
    c.drawImage(patch.canvas,x,y)
    c.drawImage(boat.canvas,x+dx,y)
    c.restore()
  }
}

// Native textile coordinates. Complete the hidden spokes from the opposite
// half of the face so the stone parapet never rotates into view.
function wovenWheel(source){
  const face=plate(20,32)
  face.drawImage(source,527,468,20,16,0,0,20,16)
  face.translate(20,32)
  face.scale(-1,-1)
  face.drawImage(source,527,468,20,16,0,0,20,16)
  const opening=new Path2D()
  opening.ellipse(0,0,7.8,13.6,0,0,2*Math.PI)
  const parapet=new Path2D('M-10 -16H10V16L-10 6Z')
  return (c,t)=>{
    c.save()
    c.scale(1200/source.width,675/source.height)
    c.translate(537,484)
    c.clip(parapet)
    c.clip(opening)
    // Turn in the wheel plane and project back into the fixed oval rim.
    c.scale(8/14,1)
    c.rotate(t*2*Math.PI/45)
    c.drawImage(face.canvas,-17.5,-16,35,32)
    c.restore()
  }
}

export function tapestryMotion(source,paintWater){
  const wheel=wovenWheel(source)
  const clouds=wovenSky(source)
  const tips=wovenTips(source)
  const boats=[
    wovenBoat(source,70,300,'M82 344 L84 334 L89 328 L90 321 L92 320 L92 314 H96 L96 320 H100 L102 345 L99 348 L99 359 L90 359 L89 347Z',60,138,371,40),
    wovenBoat(source,158,287,'M173 322 L181 307 L181 301 H185 L188 305 L188 322 L183 329 L176 329Z',147,177,523,48)]
  return (c,scene)=>{
    const {seconds:t,tapestryLayer:only}=scene
    const weather=coastalWeather(t)
    c.save()
    clothInterior(c)
    c.scale(2/3,2/3)
    if(!only || only==='clouds')clouds(c,t)
    c.globalAlpha=1
    if(!only)paintWater?.(c,t,'cloth',wovenChannels)
    if(!only || only==='sails')for(const boat of boats)boat(c,t)
    if(!only || only==='wheel')wheel(c,t)
    c.lineCap='round'
    for(const [kind,runs] of Object.entries(wovenWater)){
      if(only && only!==kind)continue
      threadFlow(c,t,kind,runs,scene.wind)
      if(kind==='river' || kind==='estuary')racingThreads(c,t,kind)
    }
    tips(c,t,weather,only)
    c.restore()
  }
}
