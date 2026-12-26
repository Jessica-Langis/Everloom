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
  'pondApproach','pondOriginal',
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
  const w=.95*toneRamp(hue,250,270)
  const grey=.3*r+.59*g+.11*b
  // Spent heads dry to straw rather than turning ash grey.
  for(let c=0;c<3;c++)data[p+c]+=(Math.min(255,grey*[1.08,1,.82][c])-data[p+c])*w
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
// Broadleaf crowns in each painting, [centre x, centre y, radius x, radius y]
// in thousandths of the picture. Pines and firs are left out.
export const crowns={
  whole:[[355,155,40,60],[455,125,55,90],[535,120,60,90],[575,165,35,55],[325,255,35,45],[265,435,48,65],
    [390,430,50,70],[620,415,30,55],[170,355,22,35],[940,500,30,60],[860,560,30,40]],
  westernPaint:[[760,170,65,90],[875,185,75,110],[950,235,45,80],[600,250,60,80],[640,305,50,60],
    [540,370,40,50],[450,590,80,90],[660,590,80,85]],
  easternPaint:[[60,600,70,80],[655,558,50,55],[845,722,50,70],[650,800,45,60],[930,800,60,90],
    [590,742,40,50],[110,650,50,50]],
  kingdom:[[180,80,200,125],[420,60,85,90],[330,545,45,65],[785,480,58,100],[465,570,35,50],[970,290,40,70]],
  tournament:[[120,85,130,125],[330,60,110,90],[460,40,80,60],[415,445,30,45],[290,630,25,35]],
  yard:[[90,85,115,115],[255,50,110,85],[400,60,90,70],[40,220,50,80],[760,90,90,100],[880,95,115,115],
    [950,250,60,85],[500,150,80,60]],
  hollow:[[110,90,135,115],[760,115,245,135],[560,270,240,150],[530,345,40,60]],
  pondApproach:[[200,60,205,95],[405,55,100,80],[350,140,120,100],[650,60,150,80]],
}
crowns.hsHomestead=crowns.yard
// Winter in the current season key, 0 to 1.
export function winterness(key){
  const [from,to,u]=key.split(':')
  return (from==='winter'?1-u:0)+(to==='winter'?+u:0)
}
// A patch of bare twigs from the Coast's winter painting, in thousandths of it.
const twigPatch=[658,22,84,127]
export function twigInk(rgba,w,h){
  const ink=new Float32Array(w*h)
  const l=i=>(rgba[i*4]+2*rgba[i*4+1]+rgba[i*4+2])/4
  for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
    const i=y*w+x
    const local=(l(i-2)+l(i+2)+l(i-w*2)+l(i+w*2))/4
    ink[i]=Math.max(0,Math.min(1,(local-l(i)-6)/42))
  }
  return ink
}
function bareCrowns(pixels,leaves,twigs,ellipses,amount){
  const {width,height,data}=pixels
  const [tx,ty,tw,th]=twigPatch
  const w=Math.round(tw*twigs.naturalWidth/1000),h=Math.round(th*twigs.naturalHeight/1000)
  const tile=document.createElement('canvas')
  tile.width=w;tile.height=h
  const t=tile.getContext('2d',{willReadFrequently:true})
  t.drawImage(twigs,tx*twigs.naturalWidth/1000,ty*twigs.naturalHeight/1000,w,h,0,0,w,h)
  // Only the dark strokes survive. Never sample the Coast's sky colour.
  const relief=twigInk(t.getImageData(0,0,w,h).data,w,h)
  for(const [cx,cy,rx,ry] of ellipses){
    const x0=cx*width/1000,y0=cy*height/1000,a=rx*width/1000,b=ry*height/1000
    for(let y=Math.max(0,y0-b|0);y<Math.min(height,y0+b);y++)for(let x=Math.max(0,x0-a|0);x<Math.min(width,x0+a);x++){
      const p=(y*width+x)*4
      const edge=toneRamp(1-Math.hypot((x-x0)/a,(y-y0)/b),0,.3)
      const r=leaves[p],g=leaves[p+1],blue=leaves[p+2]
      const high=Math.max(r,g,blue),span=high-Math.min(r,g,blue)
      if(!edge||!span)continue
      const hue=60*(high===r?((g-blue)/span+6)%6:high===g?(blue-r)/span+2:(r-g)/span+4)
      const weight=edge*amount*toneRamp(hue,32,44)*(1-toneRamp(hue,150,170))*toneRamp(span/high,.2,.36)
      if(!weight)continue
      // Keep local pigment and value variation between fine branch strokes.
      // Drooping willows already have long branches in the source painting.
      const u=(x+cx)%(w*2),v=(y+cy)%(h*2)
      const q=(v<h?v:2*h-1-v)*w+(u<w?u:2*w-1-u)
      const ink=ellipses===crowns.kingdom && cy>400?0:relief[q]
      // Open small gaps to the existing pale sky between the Homestead
      // leaves. Never cut the warm branch pigments or the opaque roof.
      if(ellipses===crowns.yard && y<height*.17 && ink<.08){
        for(const offset of [-11,16,-23,32]){
          if(x+offset<0 || x+offset>=width)continue
          const n=p+4*offset
          if(leaves[n+2]<136 || leaves[n+2]<leaves[n+1] || leaves[n+3]<245)continue
          for(let c=0;c<3;c++)data[p+c]+=(leaves[n+c]-data[p+c])*weight*.8
          break
        }
      }
      const value=(data[p]+2*data[p+1]+data[p+2])*.25
      for(let c=0;c<3;c++){
        const target=value*[1.08,1,.91][c]*(1-.64*ink)
        data[p+c]+=(target-data[p+c])*weight*.88
      }
    }
  }
}
export function tonePainting(image,tone,winter){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.naturalWidth=image.naturalWidth||image.width
  canvas.height=canvas.naturalHeight=image.naturalHeight||image.height
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.drawImage(image,0,0)
  const pixels=g.getImageData(0,0,canvas.width,canvas.height)
  const leaves=winter&&pixels.data.slice()
  toneLeaves(pixels.data,tone)
  if(winter)bareCrowns(pixels,leaves,winter.twigs,winter.crowns,winter.amount)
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
