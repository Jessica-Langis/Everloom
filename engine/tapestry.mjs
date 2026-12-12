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

// Create two pigment variations per bank. Keep the high-frequency yarn
// component at its original coordinates even as broad colour moves.
function cloudBank(source,x,y,w,h,phase){
  const sx=source.width/1200,sy=source.height/675
  const left=Math.round(sx*x),top=Math.round(sy*y)
  const width=Math.round(sx*w),height=Math.round(sy*h)
  const g=plate(width,height)
  g.drawImage(source,-left,-top)
  const cloth=g.getImageData(0,0,width,height)
  g.filter='blur(2px)'
  g.drawImage(source,-left,-top)
  const pigment=g.getImageData(0,0,width,height).data
  const layers=[-1,1].map(sign=>{
    const result=plate(width,height)
    const target=result.createImageData(width,height)
    const pixels=target.data
    for(let j=8;j<height-8;j++)for(let i=10;i<width-10;i++){
      const u=2*i/width-1,v=2*j/height-1
      const amount=linenEase((1-u*u-v*v)*3.3)
      if(!amount)continue
      const k=4*(j*width+i)
      const offset=4*sign*(7-width)
      for(let channel=0;channel<3;channel++){
        const q=k+channel
        pixels[q]=cloth.data[q]+pigment[q+offset]-pigment[q]
      }
      pixels[k+3]=Math.round(amount*255)
    }
    result.putImageData(target,0,0)
    return result.canvas
  })
  return (c,t)=>{
    const flow=.69*Math.sin(t*.012-.9)+.18*Math.sin(t*.031+phase)
      +.13*Math.sin(t*.023+phase*2)
    c.globalAlpha=Math.abs(flow)*.89
    c.drawImage(layers[Number(flow>0)],left/sx,top/sy,width/sx,height/sy)
  }
}

// Short runs follow existing rows of water and stop before any bank.
const wovenWater={
  sea:[[42,205,114,205],[93,212,181,213],[38,220,97,221],[155,223,194,223],
    [41,231,117,232],[76,240,144,240],[41,252,121,253],[46,264,115,265]],
  surf:[[191,226,222,226],[219,230,255,230],[262,234,310,235],[324,236,370,239],
    [85,278,102,278],[130,281,156,282],[153,287,202,288],[48,292,105,293],
    [78,305,123,306],[137,313,215,314]],
  falls:[[846,217,825,222],[825,226,823,232],[831,226,829,233],
    [821,234,838,237],[835,237,840,243],[839,245,807,250],[763,249,768,255],
    [758,255,738,260],[722,267,720,274],[730,267,727,274],[721,275,737,279]],
  river:[[725,282,703,288],[704,290,681,293],[633,302,647,307],[643,309,620,312],
    [617,316,583,321],[557,326,526,330],[532,333,518,337],[457,345,439,348],
    [447,351,424,354],[363,370,350,373],[359,378,339,378],[348,384,324,389],
    [323,392,290,396],[315,398,278,404],[274,410,212,410]],
  estuary:[[236,420,185,425],[173,427,120,433],[119,442,75,448],[45,453,77,451],
    [67,460,44,466],[41,481,94,483],[110,487,165,490],[174,497,205,493],
    [187,507,165,511],[172,520,166,529],[162,532,122,534],[157,542,111,545],
    [87,543,49,541],[59,553,131,552],[161,550,207,542],
    [130,380,82,377],[156,357,106,350],[113,345,48,345],[126,335,171,330],
    [194,324,144,321],[135,318,63,318]]
}

function threadFlow(c,t,kind,runs,wind){
  const breakers=kind==='surf'
  const fast=kind==='falls'
  runs.forEach(([x,y,X,Y],i)=>{
    const vertical=fast && Math.abs(y-Y)>4 && Math.abs(x-X)<7
    const rate=vertical?.69:fast?.21:breakers?.098:.059
    const cycle=t*rate*(1+.24*Math.sin(x*.33))+x*.13
    const u=cycle-Math.floor(cycle)
    const light=Math.sin(Math.PI*u)**2
    const energy=.63+.23*Math.cos(t*.42+y)+.12*wind
    if(light*energy<.025)return
    const first=.7*u
    const length=.19+.09*Math.sin(u*Math.PI)
    const lift=kind==='sea'?.54*Math.sin(.67*t+x):0
    c.globalAlpha=light*energy*(vertical?.72:breakers?.61:.48)
    c.lineWidth=vertical?1.05:.83
    c.strokeStyle='#f5dfb9'
    c.beginPath()
    for(let j=0;j<3;j++){
      const s=first+length*j/3,e=s+.265*length
      const offset=lift+.29*Math.sin(j+2*u+i)
      c.moveTo(x+(X-x)*s,y+(Y-y)*s+offset)
      c.lineTo(x+(X-x)*e,y+(Y-y)*e+offset)
    }
    c.stroke()
    if(vertical || breakers)return
    c.globalAlpha*=.61
    c.strokeStyle='#384952'
    c.beginPath()
    c.moveTo(x+(X-x)*first,y+(Y-y)*first+1.15+lift)
    c.lineTo(x+(X-x)*(first+length),y+(Y-y)*(first+length)+1.15+lift)
    c.stroke()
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

export function tapestryMotion(source){
  const wheel=wovenWheel(source)
  const banks=[
    cloudBank(source,41,47,219,87,.4),
    cloudBank(source,60,109,196,62,1.9),
    cloudBank(source,178,46,230,124,3.6),
    cloudBank(source,357,49,216,101,4.8),
    cloudBank(source,524,45,301,85,6.9)]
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
    if(!only || only==='clouds')for(const bank of banks)bank(c,t)
    c.globalAlpha=1
    if(!only || only==='sails')for(const boat of boats)boat(c,t)
    if(!only || only==='wheel')wheel(c,t)
    c.lineCap='round'
    for(const [kind,runs] of Object.entries(wovenWater)){
      if(!only || only===kind)threadFlow(c,t,kind,runs,scene.wind)
    }
    tips(c,t,weather,only)
    c.restore()
  }
}
