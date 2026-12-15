// Coordinates in the uncropped painting. Use small masks to move only
// cloth, leaf tips and mechanical parts. Keep stone and supports fixed.
const valleyDetails={
  panorama:{
    smoke:[[878,165],[927,232]],
    leaves:[[359,282,24,16],[540,285,26,19],[745,74,24,14],[1216,347,22,25]],
    sky:[268,59,180,26],
    windows:[[1028,117],[1044,106],[1053,96],[1065,119],[1079,122],[847,199],[865,201],[891,198],[917,193],[883,250],[905,254],[1004,194],[1061,199]],
    reflections:[[961,228,12],[1039,281,16],[1094,307,19]]
  },
  kingdom:{
    smoke:[[116,188],[199,184],[745,160]],
    leaves:[[718,313,12,9],[382,245,15,11]],
    sky:[450,43,61,18],
    windows:[[92,214],[127,214],[147,219],[158,182],[186,211],[214,216],[579,114],[591,92],[609,95],[633,107],[652,74],[663,58],[674,54],[690,92],[728,102],[710,211],[710,237]],
    reflections:[[190,281,8],[470,315,17],[508,324,24],[549,310,12],[663,349,12]],
    cloth:[[665,93,6,27],[505,247,6,22],[485,193,3,19],[323,198,3,16]]
  },
  tournament:{
    smoke:[[205,183],[240,187]],
    leaves:[[427,195,21,12],[672,143,12,16],[751,121,14,12],[155,67,18,13]],
    sky:[506,32,66,21],
    windows:[[156,216],[174,212],[187,221],[240,210],[514,101],[526,100],[548,112],[584,101],[603,87],[616,64],[624,57],[637,45],[652,66],[667,86],[679,62],[693,88],[707,110]],
    reflections:[[166,246,5],[255,226,3]],
    cloth:[[572,102,4,24],
      [84,257,6,30],[106,256,5,31],[127,260,9,9],[359,252,12,6],[543,259,10,12],[579,255,8,11],[629,266,6,13]]
  }
}

function valleyGlow(c,x,y,w,h,color,alpha){
  if(alpha<.002)return
  c.save()
  c.translate(x,y)
  c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color)
  g.addColorStop(1,color+'00')
  c.fillStyle=g
  c.globalAlpha=Math.min(1,alpha)
  c.fillRect(-1,-1,2,2)
  c.restore()
}

export function valleyMotion(c,image,place,s,front,width){
  const {smoke,leaves,cloth=[],sky}=valleyDetails[place]
  const t=s.seconds
  function patch(x,y,w,h,dx,dy){
    c.drawImage(image,x*image.width/width,y*image.height/450,w*image.width/width,h*image.height/450,x+dx,y+dy,w,h)
  }
  const [cx,cy,rx,ry]=sky
  c.save()
  c.beginPath()
  c.ellipse(cx,cy,rx,ry,0,0,2*Math.PI)
  c.clip()
  c.globalAlpha=.21
  patch(cx-rx-10,cy-ry,rx*2+20,ry*2,9*Math.sin(t*.043),0)
  c.restore()
  for(const group of [leaves,cloth])for(const [x,y,w,h] of group){
    const isLeaf=group===leaves
    const pivot=isLeaf?y+h:y
    const sway=(.16+.6*front.gust(x)+front.strength)*Math.sin(t*1.82+x)*.044
    c.save()
    c.beginPath()
    c.ellipse(x,isLeaf?y:y+h*.49,w,isLeaf?h:h*.48,0,0,2*Math.PI)
    c.clip()
    c.transform(1,0,sway,1,-pivot*sway,0)
    patch(x-w-4,y-h,2*w+8,2*h+2,0,0)
    c.restore()
  }
  if(place==='tournament')tournamentCloth(c,image,t,front)
  if(place==='panorama')turnSails(c,image,t,front)
  if(place==='kingdom'){
    c.save()
    c.scale(800/image.width,450/image.height)
    paintedWheel(c,image,t*.24+.28*Math.sin(t*.13)+.28*s.damp)
    valleyBoughs(c,image,t,front)
    c.restore()
  }
  for(const [x,y] of smoke){
    const plume=Math.max(0,Math.sin(t*.052+x))*(1-s.rain)
    if(!plume)continue
    for(let j=0;j<9;j++){
      const u=(t*.123+j/9+x)%1
      const drift=u*u*(7+front.strength*17)+Math.sin(t+u*7+x)*u
      valleyGlow(c,x+drift,y-29*u,1.5+u*6,3+u*6,'#ece5d6',plume*.28*(1-u)*Math.min(1,u*10))
    }
  }
}

export function valleyLights(c,art,place,s){
  if(!s.sky?.shade)return
  const {windows,reflections}=valleyDetails[place]
  const t=s.seconds,k=s.sky.shade
  const size=place==='panorama'?.67:place==='kingdom'?1:1.3
  c.save()
  c.globalCompositeOperation='lighter'
  for(const [x,y] of windows){
    const a=Math.max(0,k*(1.2+.24*Math.cos(x))-.27)*(.81+.09*Math.sin(t*.47+y))
    valleyGlow(c,x,y,8*size,10*size,'#ff7922',a*.51)
    valleyGlow(c,x,y,1.55*size,2.6*size,'#ffbc50',a)
  }
  for(const [x,y,h] of reflections){
    for(let j=0;j<12;j++){
      const u=j/12,phase=t*1.7+x+j*4
      valleyGlow(c,x+1.7*Math.sin(phase),y+u*h,2+u*5,.68,'#ffae52',
        k*(.28+.17*Math.cos(phase))*(1-u))
    }
  }
  if(place==='tournament'){
    for(const [x,y,w] of [[95,274,44],[369,262,38],[540,272,30],[637,277,20]]){
      valleyGlow(c,x,y,w,19,'#fa671c',k*.57)
      valleyGlow(c,x,y+18,w*1.4,6,'#ffb153',k*.21)
    }
    for(const [x,y,torch] of [[75,254,0],[112,255,0],[344,254,0],[546,258,0],[657,266,0],[735,232,1],[268,336,1]]){
      const glow=k*(.84+.1*Math.sin(6*t+x)+.055*Math.sin(11*t+y))
      const frame=Math.floor(t*8+x)%8
      c.globalCompositeOperation='source-over'
      c.globalAlpha=k
      c.drawImage(art.lights,frame*110.875,torch?228:0,110.875,torch?215:220,x-4,y-(torch?6:12),8,16)
      c.globalCompositeOperation='lighter'
      valleyGlow(c,x,y,19,20,'#fc7018',glow*.57)
      valleyGlow(c,x,y,4,6,'#ffbd4a',glow*.74)
      valleyGlow(c,x,y+18,15,4,'#f99038',glow*.22)
    }
  }
  c.restore()
}

// Native master survey. Cache only the 60-pixel mill head, with fields
// sampled beside the four sails. The roof and stone tower never rotate.
const sailCache=new WeakMap()
function turnSails(c,image,t,front){
  let parts=sailCache.get(image)
  if(!parts){
    function tile(){
      const canvas=document.createElement('canvas')
      canvas.width=canvas.height=60
      return canvas.getContext('2d')
    }
    const base=tile(),sails=tile()
    const mask=new Path2D('M28 30L13 12L18 8L30 26L47 10L52 14L31 28L48 55L46 58L29 31L13 51L8 47Z')
    base.drawImage(image,2077,165,60,60,0,0,60,60)
    sails.clip(mask)
    sails.drawImage(base.canvas,0,0)
    base.clip(mask)
    for(const [x,y,w,h,dx] of [[12,7,16,18,7],[31,8,22,18,-8],[7,30,20,22,-8],[31,30,19,29,9]]){
      base.drawImage(image,2077+x+dx,165+y,w,h,x,y,w,h)
    }
    parts={base:base.canvas,sails:sails.canvas}
    sailCache.set(image,parts)
  }
  c.save()
  c.scale(450/724,450/724)
  c.translate(2106,193)
  c.drawImage(parts.base,-29,-28)
  c.rotate(.27*t+.15*Math.sin(.5*t)+.12*front.gust(1309))
  c.drawImage(parts.sails,-29,-28)
  c.restore()
}

// Golden Valley native pixels. Only timber from the unobstructed upper
// half supplies the turning wheel. The bearing, pier and rear wall stay put.
const wheelParts=new WeakMap()
function paintedWheel(c,image,angle){
  let parts=wheelParts.get(image)
  if(!parts){
    const surface=()=>{
      const tile=document.createElement('canvas')
      tile.width=tile.height=256
      const ctx=tile.getContext('2d')
      ctx.translate(128,128)
      ctx.scale(128/50,128/66)
      return ctx
    }
    const rim=surface(),back=surface()
    for(const sign of [1,-1]){
      rim.save()
      rim.scale(1,sign)
      rim.beginPath()
      rim.ellipse(0,0,50,66,0,Math.PI,2*Math.PI)
      rim.ellipse(0,0,38,50,0,2*Math.PI,Math.PI,true)
      rim.closePath()
      rim.clip()
      rim.drawImage(image,1401,467,100,66,-50,-66,100,66)
      rim.restore()
    }
    // Repeat the north spoke at equal angles in the wheel's own plane.
    for(let i=0;i<12;i++){
      rim.save()
      rim.scale(1,66/50)
      rim.rotate(i*Math.PI/6)
      rim.scale(1,50/66)
      rim.drawImage(image,1448,470,5,63,-2.5,-63,5,63)
      rim.restore()
    }
    back.beginPath()
    back.ellipse(0,0,48,62,0,0,2*Math.PI)
    back.clip()
    back.drawImage(image,1453,487,9,17,-49,-65,98,130)
    back.fillStyle='#100b06a6'
    back.fillRect(-50,-66,100,132)
    parts={back:back.canvas,rim:rim.canvas}
    wheelParts.set(image,parts)
  }
  c.drawImage(parts.back,1401,467,100,132)
  c.save()
  c.translate(1451,533)
  c.scale(50,66)
  c.rotate(angle)
  c.drawImage(parts.rim,-1,-1,2,2)
  c.restore()
  c.save()
  c.clip(new Path2D('M1410 598L1419 540L1434 540Q1427 525 1444 524Q1459 513 1461 539L1467 541L1470 590L1484 590L1490 565L1508 563V603H1410Z'))
  c.drawImage(image,1408,514,102,90,1408,514,102,90)
  c.restore()
}

// Each group follows a hanging spray. The narrow blades within it have
// their own flutter and a shared gust that arrives later downstream.
const leafGroups=[
  [1225,446,32,89],[1251,461,34,86],[1289,435,31,60],[1247,391,38,60],
  [1291,370,42,54],[1339,353,49,51],[1350,425,29,41],
  [490,474,28,60],[523,460,34,47],[556,477,25,40],
  // Broad leaves against the sky, with shorter stems than the willows.
  [219,84,40,39,10],[355,78,68,46,12],[499,99,65,57,11],
  [314,108,62,44,9],[224,176,63,46,10],[249,220,49,35,12],
  [307,161,74,61,10],[319,220,110,38,11]
]
const leafCache=new WeakMap()
function valleyBoughs(c,image,t,front){
  let groups=leafCache.get(image)
  if(!groups){
    groups=leafGroups.map(([x,y,w,h,step=4])=>{
      const tile=document.createElement('canvas')
      tile.width=w
      tile.height=h
      const g=tile.getContext('2d')
      g.drawImage(image,x,y,w,h,0,0,w,h)
      const pixels=g.getImageData(0,0,w,h),d=pixels.data
      // Keep only the olive and yellow leaves, excluding masonry and sky.
      for(let i=0;i<d.length;i+=4){
        const green=Math.min(d[i+1]-d[i+2]-17,d[i+1]-d[i]*.72,d[i+1]-53)
        const px=(i/4)%w,py=Math.floor(i/4/w)
        const edge=Math.min(px,w-1-px,py,h-1-py)
        const tip=Math.sin(Math.PI*((px%step)+.5)/step)
        d[i+3]*=Math.min(1,edge/3)*(.45+.55*tip)*Math.min(1,Math.max(0,green/24))
      }
      g.putImageData(pixels,0,0)
      return {x,y,w,h,step,tile}
    })
    leafCache.set(image,groups)
  }
  for(const {x,y,w,h,step,tile} of groups){
    const gust=.36+front.strength+.66*front.gust(x*.48)
    const drift=Math.sin(1.57*t-x*.021)*gust
    for(let i=0;i<w;i+=step){
      const len=h
      const phase=x+i*1.37
      const dx=drift*len*.044+gust*.85*Math.sin(3.9*t+phase)
      const strip=Math.min(step,w-i)
      c.save()
      c.translate(x+i,y)
      c.transform(1,.07*gust*Math.cos(phase+t*2),dx/len,1,0,0)
      c.drawImage(tile,i,0,strip,len,0,0,strip,len)
      c.restore()
    }
  }
}

// Native Tournament pixels. Each section traces the two edges of the
// painted cloth at a distance from its fixed attachment. Poles, rope,
// crossbars and the spectator canopy are outside the moving sections.
const tournamentPennants=[
  // Castle, pavilion, grandstand and the three eastern tents.
  [1087,5,[[0,124,136],[10,124,136],[23,129,138],[36,130,139],[52,135,143]]],
  [1282,5,[[0,21,38],[13,21,38],[30,29,39],[43,30,42],[59,36,43]]],
  [194,6,[[0,369,394],[13,371,393],[31,382,397],[48,384,400],[66,392,404]]],
  [734,2,[[0,470,478],[10,474,481],[23,479,485]]],
  [791,5,[[0,440,459],[12,444,460],[30,452,463],[45,454,466],[61,459,469]]],
  [864,3,[[0,462,478],[14,469,482],[29,475,483],[44,479,485]]],
  [951,3,[[0,470,483],[12,473,486],[27,478,486],[43,483,489]]],
  [1097,2,[[0,472,481],[12,477,483],[25,481,487]]],
  [1204,4,[[0,455,471],[13,459,471],[25,465,472],[41,471,477]]],
  [1325,2,[[0,485,496],[12,489,498],[22,492,499]]]
]
const tournamentBanners=[
  // Large hanging standards, then the alternating rail colours.
  [378,6,[[0,110,159],[85,110,159],[116,109,159],[135,109,157]]],
  [389,6,[[0,1422,1489],[71,1423,1488],[92,1427,1486],[116,1445,1467],[131,1453,1459]]],
  [610,3,[[0,642,675],[44,642,673],[74,644,671]]],
  [600,3,[[0,849,876],[42,850,875],[62,852,873]]],
  [594,2.6,[[0,983,1003],[38,983,1002],[56,984,1000]]],
  [589,2.3,[[0,1109,1128],[30,1110,1126],[51,1112,1124]]],
  [581,2,[[0,1202,1218],[30,1203,1217],[47,1205,1216]]],
  [577,1.6,[[0,1289,1302],[40,1291,1301]]]
]

// Read the fabric once. Keep a narrow margin of stationary scenery on
// either side to reveal behind a lifting edge. No full-frame pixel reads.
function clothTile(image,[anchor,amplitude,sections],hanging){
  const length=sections.at(-1)[0]
  const pad=Math.ceil(amplitude)+1
  const low=Math.min(...sections.map(p=>p[1]))-pad
  const breadth=Math.max(...sections.map(p=>p[2]))+pad-low+1
  const x=hanging?low:anchor,y=hanging?anchor:low
  const tile=document.createElement('canvas')
  const w=tile.width=hanging?breadth:length
  const h=tile.height=hanging?length:breadth
  const g=tile.getContext('2d')
  g.drawImage(image,x,y,w,h,0,0,w,h)
  const source=g.getImageData(0,0,w,h).data
  const buffer=g.createImageData(w,h)
  const stride=hanging?4:w*4
  const rows=Array.from({length},(_,i)=>{
    const j=sections.findIndex(p=>p[0]>i)
    const [a,l,r]=sections[j-1],[b,L,R]=sections[j]
    const u=(i-a)/(b-a)
    return {base:i*(hanging?w*4:4),along:i/length,
      left:Math.round(l+(L-l)*u)-low,right:Math.round(r+(R-r)*u)-low}
  })
  const phase=x*.071+y*.037
  return (c,t,front)=>{
    const gust=front.gust(x*800/image.width)
    const strength=amplitude*Math.min(1,.4+.26*front.strength+.36*gust)
    const time=phase+t*((hanging?1.8:4.4)+.28*Math.sin(phase))
    const out=buffer.data
    for(const {base,along,left,right} of rows){
      const wave=time-along*(hanging?2.5:6)
      const bend=along*strength*(.76*Math.sin(wave)+.24*Math.sin(wave*1.82+phase))
      const shift=Math.floor(bend),mix=bend-shift
      // Keep folds subtle on the heavier banners. Night lighting follows.
      const fold=hanging?.052*along*strength/amplitude*Math.cos(wave):0
      // Only the exposed sliver borrows the neighbouring background.
      // Interpolate between texels so the tips never snap a whole pixel.
      for(let j=left-pad+1;j<=right+pad-1;j++){
        const dest=base+j*stride
        const pos=j-shift
        if((j<left || j>right) && (pos<left || pos>right+1)){
          out[dest+3]=0
          continue
        }
        const a=base+Math.max(left-1,Math.min(right+1,pos))*stride
        const b=base+Math.max(left-1,Math.min(right+1,pos-1))*stride
        const light=pos>left && pos<right?1+fold:1
        for(let ch=0;ch<3;ch++)out[dest+ch]=(source[a+ch]*(1-mix)+source[b+ch]*mix)*light
        out[dest+3]=255
      }
    }
    g.putImageData(buffer,0,0)
    c.drawImage(tile,x,y)
  }
}

const tournamentTiles=new WeakMap()
function tournamentCloth(c,image,t,front){
  let tiles=tournamentTiles.get(image)
  if(!tiles){
    tiles=[...tournamentPennants.map(p=>clothTile(image,p,false)),
      ...tournamentBanners.map(p=>clothTile(image,p,true))]
    tournamentTiles.set(image,tiles)
  }
  c.save()
  c.scale(800/image.width,450/image.height)
  for(const paint of tiles)paint(c,t,front)
  c.restore()
}
