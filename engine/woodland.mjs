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
  'pondApproach','pondOriginal','springLilies','springLily','springPads','springRushes','springReeds',
  'meadowRepair','waderBank',
  'breeze','coastPlanting','botany','groveBotany']
// The season as a short key that changes in eighths of each transition, so
// paintings are retoned a few times a season and never every frame.
export function seasonStep(phase=0){
  const {from,to,mix}=coastalSeason(Math.round(phase*2800)/100)
  const step=Math.round(mix*8)/8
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

// Winter replacements use the same 800-wide registration in both halves
// and in the overview. All cuts happen before motion extracts its samples.
export function winterWood(art,cold){
  if(!cold)return
  const surface=(w,h)=>{
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    return c.getContext('2d')
  }
  const oak=surface(389,318)
  oak.filter='sepia(.47) saturate(.95) brightness(.68)'
  oak.drawImage(art.oakWinter,0,682,389,318,0,0,389,318)
  const scale=art.winter.width/800
  // Reuse two scratch buffers across the survey cuts. Reset on resize
  // and discard earlier transformations before each new registration.
  const layer=surface(1,1),mask=surface(1,1)
  // Shared 800-wide survey coordinates, including both cropped views.
  const cottages='M235 185L243 177 262 174 265 166H271L272 175 280 186V194H235Z M513 144L516 135 527 137 530 134 532 141 542 148V156H513Z'
  function paint(name,path,feather,draw,avoidHomes=false){
    const target=art[name],w=target.width,h=target.height
    const k=['westernPaint','easternPaint'].includes(name)?art.panorama.width/800:w/800
    const left=name==='easternPaint'?art.westernPaint.width:0
    for(const ctx of [layer,mask]){
      if(ctx.canvas.width!==w||ctx.canvas.height!==h){
        ctx.canvas.width=w;ctx.canvas.height=h
      }else{
        ctx.resetTransform();ctx.clearRect(0,0,w,h)
        ctx.globalCompositeOperation='source-over'
      }
    }
    layer.setTransform(k,0,0,k,-left,0)
    draw(layer)
    mask.setTransform(k,0,0,k,-left,0)
    mask.filter='blur('+feather*k+'px)'
    mask.fill(new Path2D(path))
    if(avoidHomes){
      mask.save()
      mask.globalCompositeOperation='destination-out'
      mask.filter='blur('+(.65*k)+'px)'
      mask.fill(new Path2D(cottages))
      mask.restore()
    }
    // Extend the cut through the top edge where the canopy leaves frame.
    if(name==='yard'&&feather>0){
      mask.filter='none'
      mask.fillRect(84,0,342,2);mask.fillRect(484,0,316,2)
    }
    layer.resetTransform()
    layer.filter='none'
    layer.globalCompositeOperation='destination-in'
    layer.drawImage(mask.canvas,0,0)
    const g=target.getContext('2d')
    g.save()
    g.globalAlpha=cold
    g.drawImage(layer.canvas,0,0)
    g.restore()
  }
  function coast(g,x,y,w,h,l,t,a,b){
    g.drawImage(art.winter,x*scale,y*scale,w*scale,h*scale,l,t,a,b)
  }
  // The ridge is one continuous winter wood in the Coast survey. Cut
  // above the stream and below the cloud layer. Keep the mill and roof.
  for(const name of ['whole','panorama','westernPaint','easternPaint']){
    paint(name,'M235 79L254 42 312 38 351 16 394 18 425 10 457 17 481 51 474 83 442 86 408 74 369 87 339 84 314 99 273 93Z',4,g=>{
      coast(g,414,0,367,148,218,6,270,100)
    })
    for(const [x,y,w,h,flip] of [[208,191,77,57,0],[310,192,81,62,1],[493,184,52,50,0],[687,174,39,38,1]]){
      if((name==='easternPaint'&&x<400)||(name==='westernPaint'&&x>550))continue
      paint(name,'M'+(x-w*.48)+' '+(y-h*.3)+'q-13 -'+(h*.78)+' '+(w*.5)+' -'+(h*.74)+'q'+(w*.6)+' 0 '+(w*.48)+' '+(h*.74)+'l-'+(w*.31)+' 1 -6 '+(h*.29)+'h-11l-2 -12Z',3,g=>{
        g.translate(x,y)
        if(flip)g.scale(-1,1)
        g.filter='contrast(1.19) brightness(1.04)'
        coast(g,564,113,235,202,-w*.55,-h*1.09,w*1.1,h*1.18)
      },true)
    }
    // Lift the painted masonry and shingles only, before motion sampling.
    // Limit the filtered draw to the two small building footprints.
    paint(name,cottages,1.25,g=>{
      const plate=art[name],k=g.getTransform().a,left=-g.getTransform().e
      g.filter='contrast(1.22) brightness(1.10) saturate(1.12)'
      for(const [x,y,w,h] of [[228,160,59,41],[506,127,43,36]]){
        const sx=x*k-left
        if(sx>=plate.width||sx+w*k<=0)continue
        g.drawImage(plate,sx,y*k,w*k,h*k,x,y,w,h)
      }
    })
  }
  function protect(wash,draw){
    const image=art[wash],ctx=surface(image.width,image.height)
    ctx.drawImage(image,0,0)
    ctx.globalCompositeOperation='destination-out'
    ctx.globalAlpha=cold
    ctx.scale(image.width/800,image.width/800)
    draw(ctx)
    art[wash]=ctx.canvas
  }
  protect('skyPanorama',g=>{
    g.filter='blur(8px)'
    g.fill(new Path2D('M245 63L278 44 337 33 401 12 466 23 481 75 246 91Z'))
  })
  function sprays(g,sites){
    for(const [x,y,length,angle,mirror=1] of sites){
      g.save()
      g.translate(x,y);g.rotate(angle)
      g.scale(length/385,length*mirror/385)
      g.drawImage(oak.canvas,-23,-300)
      g.restore()
    }
  }
  // The origin of each sprite is the broken end of the woody stem.
  // Continue the local sky wash and the adjacent distant mountain slope.
  function open(name,path,column,sites){
    if(name==='yard'){
      // The building overlay extends through the right canopy. Reveal
      // the matching yard beneath, keeping the chimney and roof opaque.
      const overlay=art.hsHomestead,g=overlay.getContext('2d')
      g.save()
      g.globalAlpha=cold
      g.globalCompositeOperation='destination-out'
      g.scale(overlay.width/800,overlay.width/800)
      g.fill(new Path2D('M528 0H800V130L775 146 751 141 727 125 686 108 653 131 593 67 590 39 588 32 584 32 583 36 548 42 546 65 532 63Z'))
      g.restore()
    }
    paint(name,path,1.1,g=>{
      const image=art[name],s=image.width/800
      const yard=name==='yard'
      const fill=g.createLinearGradient(0,0,0,yard?144:100)
      for(const [stop,x,y] of yard?[[0,455,5],[.48,289,69],[1,182,139]]:[[0,column,3],[.5,357,51],[1,310,54]]){
        const [red,green,blue]=image.getContext('2d').getImageData(x*s,y*s,1,1).data
        fill.addColorStop(stop,'rgb('+red+','+green+','+blue+')')
      }
      g.fillStyle=fill
      g.fillRect(0,0,800,145)
      if(!yard){
        const ridge=name==='kingdom'?214:175
        g.save();g.translate(ridge,0);g.scale(-1,1)
        g.beginPath();g.moveTo(0,78);g.lineTo(55,82);g.lineTo(103,91);g.lineTo(169,94);g.lineTo(169,146);g.lineTo(0,146);g.clip()
        g.drawImage(image,ridge*s,77*s,169*s,70*s,0,77,169,70)
        g.restore()
      }
    })
    protect({yard:'skyYard',kingdom:'skyKingdom',tournament:'skyTournament'}[name],g=>sprays(g,sites))
    paint(name,'M0 0H800V195H0Z',0,g=>sprays(g,sites))
  }
  // hsHomestead is a transparent building layer, never a sky source.
  open('yard','M83 0H428V38L343 49 267 79 246 126 107 112 81 126 84 95 120 72 146 44 184 32 229 17 177 20 138 34 115 60 77 77 66 46Z M483 0H800V133L775 144 753 139 771 102 726 117 690 91 644 124 594 72 589 33 585 32 548 41 545 63 480 58Z',463,
      [[78,74,136,.26],[115,60,104,1.12],[152,28,87,.45],[188,21,146,.86],[258,4,87,.35],[715,127,149,-2.08,-1],[750,122,114,-.31],[757,110,84,.05],[684,96,85,-2.66,-1],[706,106,133,-2.35,-1]])
  open('kingdom','M48 0H405V65L310 66 295 85 222 75 196 51 159 71 219 99 207 136 57 140 78 95 118 72 151 50 102 66 52 91 35 67Z',417,
    [[55,89,144,.4],[99,68,94,1.12],[122,61,146,.18],[152,42,132,.62],[227,20,98,.94]])
  open('tournament','M104 0H447V71L358 60 336 90 199 91 164 73 186 128 62 130 76 101 131 71 103 65 68 85 48 72 78 42 126 34Z',461,
    [[70,92,76,.87],[73,50,122,.31],[124,30,151,.72],[211,12,98,1.05],[246,10,118,.47]])
  // Fine drooping stems from the Coast's winter thicket follow the
  // willows, preserving their long lower branches and the mill wheel.
  for(const [x,y,w,h] of [[263,241,33,30],[632,204,38,33],[376,250,23,20]]){
    paint('kingdom',`M${x-w} ${y+9}q0 -${h+12} ${w} -${h+10}t${w} ${h+10}l-12 8 -18 -4 -17 3Z`,4,g=>{
      g.save()
      g.filter='contrast(1.45) brightness(1.08)'
      g.globalAlpha=.72
      coast(g,440,106,56,47,x-w-8,y-h-9,w*2+16,h+36)
      g.restore()
    })
  }
  // In the enclosed woods the space between limbs shows more forest.
  paint('hollow','M0 0H175L123 44 77 79 0 84Z M258 0H369L309 25 263 21Z M387 0H800V107L697 127 586 143 511 160 426 146 366 138 368 99 301 161 269 170 289 96 346 61 412 105 460 97 536 57 597 68 662 49 590 40 531 27 463 66 426 75 378 43Z',6,g=>{
    coast(g,454,35,321,76,0,-10,800,200)
  })
  for(const [name,sites] of [
    ['hollow',[[24,85,129,.18],[339,58,97,1.4],[425,86,114,1.04],[495,69,136,.5],[591,46,169,.88],[627,49,131,.37]]],
    ['pondApproach',[[167,39,94,.6],[247,21,79,1.14],[381,7,86,.94]]],
    ['ancientSpring',[[307,42,75,.45],[554,37,59,-2.65,-1]]]
  ])paint(name,'M0 0H800V202H0Z',0,g=>sprays(g,sites))
}
