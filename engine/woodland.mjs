// Wrap the last interval through New Year so leaf return has no seam.
export function coastalSeason(day){
  const keys=[[4,'spring'],[8,'fold'],[17,'autumn'],[24,'winter'],[32,'spring']]
  if(day<4) day+=28
  const i=keys.findIndex(([start],i)=>i<4 && day>=start && day<keys[i+1][0])
  const [start,from]=keys[i], [end,to]=keys[i+1]
  const u=(day-start)/(end-start)
  return {from,to,mix:u*u*(3-2*u)}
}

// One season for every land painting. Each was painted with its own leaf
// colour, so leaf and grass pigment is moved to one shared hue and saturation
// per season: [hue in degrees, saturation, brightness gain,
// how much of each pixel's own hue difference survives].
export const leafTones={spring:[74,.64,1.04,.8],fold:[62,.6,1,.8],autumn:[33,.7,.98,.45],winter:[37,.32,.97,.5]}
export const seasonPaintings=['panorama','westernPaint','easternPaint','whole','fold','coast','yard',
  'hsHomestead','hsLeft','hollow','kingdom','tournament','tournamentOriginal',
  'shorelineApproach','shoreOriginal','pondApproach','pondOriginal',
  'meadowRepair','waderBank',
  'breeze','coastPlanting','botany','groveBotany']
// The season as a short key that changes only in quarter steps of a turn, so
// paintings are retoned a few times a season and never every frame.
export function seasonStep(phase=0){
  const {from,to,mix}=coastalSeason(Math.round(phase*2800)/100)
  const step=Math.round(mix*4)/4
  return step===0?from+':'+from+':0':step===1?to+':'+to+':0':from+':'+to+':'+step
}
export function leafTone(key){
  const [from,to,u]=key.split(':')
  return leafTones[from].map((v,i)=>v+(leafTones[to][i]-v)*u)
}
const toneRamp=(x,a,b)=>x<=a?0:x>=b?1:(x-a)/(b-a)
// How leaf-like a pixel is: olive to green, saturated enough not to be stone.
function leafPixel(r,g,b){
  const high=Math.max(r,g,b),span=high-Math.min(r,g,b)
  if(!span||high<13)return null
  const hue=60*(high===r?((g-b)/span+6)%6:high===g?(b-r)/span+2:(r-g)/span+4)
  const sat=span/high
  const weight=toneRamp(hue,36,48)*(1-toneRamp(hue,135,160))*toneRamp(sat,.18,.34)*toneRamp(high,13,36)
  return weight?[hue,sat,high,weight]:null
}
// Violet and pink petals lose most of their colour; red cloth and roofs do not.
function fadeBlossom(data,p){
  const r=data[p],g=data[p+1],b=data[p+2]
  const high=Math.max(r,g,b),span=high-Math.min(r,g,b)
  if(b<=g||!span||span/high<.14)return
  const hue=60*(high===r?((g-b)/span+6)%6:high===g?(b-r)/span+2:(r-g)/span+4)
  const w=.65*toneRamp(hue,255,275)*(1-toneRamp(hue,340,355))
  const grey=.3*r+.59*g+.11*b
  for(let c=0;c<3;c++)data[p+c]+=(grey-data[p+c])*w
}
// Recolour RGBA pixels in place so their typical leaf matches the tone.
export function toneLeaves(data,[hue,sat,gain,spread]){
  const hues=new Uint32Array(360),sats=new Uint32Array(101)
  let count=0
  for(let p=0;p<data.length;p+=28){
    const leaf=data[p+3]>200&&leafPixel(data[p],data[p+1],data[p+2])
    if(!leaf||leaf[3]<.5)continue
    hues[leaf[0]|0]++;sats[Math.round(leaf[1]*100)]++;count++
  }
  if(!count)return data
  const median=bins=>{let i=0,sum=0;while((sum+=bins[i])<count/2)i++;return i}
  const middle=median(hues),turn=hue-middle,scale=sat/(median(sats)/100)
  // In winter the painted blossom fades toward dry seed heads.
  const fade=sat<.4
  for(let p=0;p<data.length;p+=4){
    if(fade)fadeBlossom(data,p)
    const leaf=leafPixel(data[p],data[p+1],data[p+2])
    if(!leaf)continue
    const [h,s,v,w]=leaf
    const H=((h+(turn-(h-middle)*(1-spread))*w)%360+360)%360,S=Math.min(1,s*(1+w*(scale-1))),V=Math.min(255,v*(1+w*(gain-1)))
    for(let c=0;c<3;c++){
      const k=([5,3,1][c]+H/60)%6
      data[p+c]=V*(1-S*Math.max(0,Math.min(k,4-k,1)))
    }
  }
  return data
}
export function tonePainting(image,tone){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.naturalWidth=image.naturalWidth||image.width
  canvas.height=canvas.naturalHeight=image.naturalHeight||image.height
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.drawImage(image,0,0)
  const pixels=g.getImageData(0,0,canvas.width,canvas.height)
  toneLeaves(pixels.data,tone)
  g.putImageData(pixels,0,0)
  return canvas
}

export function woodlandPainter(art){
  let cached,blend,mask,result
  function surface(){
    const c=document.createElement('canvas')
    c.width=art.fold.naturalWidth
    c.height=art.fold.naturalHeight
    const g=c.getContext('2d')
    g.scale(c.width/800,c.height/450)
    return g
  }
  function prepare(){
    blend=surface()
    result=surface()
    mask=surface()
    mask.filter='blur(10px)'
    mask.fill(new Path2D(`
      M390 92 Q450 44 516 18 L583 -20 H820 V91 L604 116 L489 162 L415 145 Z
      M247 184 L332 107 L410 119 L522 213 L516 236 L446 255 L369 280 L254 273 Z
      M557 195 L611 163 L702 134 L821 184 V261 L641 277 L602 240 L601 210 L554 209 Z
      M-20 411 L288 349 L461 334 L639 313 L820 271 V470 H-20 Z`))
    mask.clearRect(598,135,51,21)
  }
  return phase=>{
    const day=Math.round(phase*2800)/100
    if(day===8) return art.fold
    if(day===cached) return result.canvas
    if(!mask) prepare()
    const {from,to,mix}=coastalSeason(day)
    blend.globalAlpha=1
    blend.globalCompositeOperation='source-over'
    blend.drawImage(art[from],0,0,800,450)
    blend.globalAlpha=mix
    blend.drawImage(art[to],0,0,800,450)
    blend.globalAlpha=1
    blend.globalCompositeOperation='destination-in'
    blend.drawImage(mask.canvas,0,0,800,450)
    result.drawImage(art.fold,0,0,800,450)
    result.drawImage(blend.canvas,0,0,800,450)
    cached=day
    return result.canvas
  }
}
