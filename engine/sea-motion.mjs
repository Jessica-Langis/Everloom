import {plate} from '../study/layers.js'

// Keep the same sea state through the panorama crops and the Fold.
export function seaEnergy(s){
  const site=s.environment?.sites?.[0]
  const wind=Math.min(1.2,site?.wind??s.wind??.4)
  return Math.min(1.32,1.02+.3*wind+.25*(site?.rain??0))
}

export function shipMotion(s,id,height){
  const t=s.seconds
  const rough=Math.min(1,(seaEnergy(s)-1.02)/.3+.42*(s.environment?.weather?.storm??0))
  const gain=.12+.88*rough
  const phase=id*2.37+.71
  // Follow the rolling crest and the faster reflected chop. The smaller
  // vessels respond more quickly but cover less distance on the painting.
  const wave=t*.9+phase,chop=t*(1.53+.17*id)+phase*2.2
  return {
    lift:height*gain*(.041*Math.sin(wave)+.014*Math.sin(chop)),
    pitch:gain*(.033*Math.cos(wave)+.012*Math.cos(chop)),
    roll:gain*(.038*Math.sin(.73*chop+phase)+.012*Math.sin(wave))
  }
}

// Native pixels. Each silhouette includes the broken reflection just below
// its waterline. A separate feathered tile borrows water from the same rows.
const fleet={
  panorama:[
    [46,260,25,30,'M36 257L38 252H41L43 244L41 242L45 240L47 234L49 241L53 242L51 245L54 256L56 258L52 262L50 271H43L41 262Z'],
    [139,239,17,20,'M134 238L137 229L139 222L141 223L143 237L144 239L142 246L138 247L136 240Z']
  ],
  coast:[
    [60,267,33,31,'M49 265L51 253L55 257L58 246L56 242L61 242L62 233L64 241L69 241L67 245L71 266L65 279L54 281Z',138,371],
    [147,243,18,25,'M138 242L147 226L153 225L155 243L151 254L143 253Z',177,523],
    [164,207,6,12,'M161 207L164 201L166 201L167 209L162 209Z']
  ]
}

export function shipPainter(image,place){
  const boats=fleet[place].map(([x,y,h,borrow,outline,range,period],id)=>{
    const radius=Math.ceil(h*.55)+6,top=y-h-6,left=x-radius
    const sprite=plate(radius*2,h*2+12),patch=plate(radius*2,h*2+12)
    const shape=new Path2D(outline)
    sprite.translate(-left,-top)
    sprite.clip(shape)
    sprite.drawImage(image,0,0)
    patch.translate(-left,-top)
    patch.lineJoin='round'
    patch.lineWidth=h>10?5:2
    patch.filter=h>10?'blur(1.3px)':'blur(.65px)'
    patch.stroke(shape)
    patch.fill(shape)
    patch.filter='none'
    patch.fill(shape)
    patch.globalCompositeOperation='source-in'
    patch.drawImage(image,borrow,0)
    const phase=period?Math.asin(2*(x-18)/range-1):0
    return {id,x,y,h,range,period,phase,radius,left,top,sprite:sprite.canvas,patch:patch.canvas}
  })
  return (c,s,offset=0,span=800)=>{
    const scale=place==='panorama'?1350/image.width:1
    if(offset>105 && place==='panorama')return
    c.save()
    c.scale(scale,place==='panorama'?450/image.height:1)
    for(const b of boats){
      if((b.x+b.radius)*scale<offset || b.left*scale>offset+span)continue
      c.drawImage(b.patch,b.left,b.top)
    }
    for(const b of boats){
      const x=b.period?18+b.range*(.5+.5*Math.sin(s.seconds*2*Math.PI/b.period+b.phase)):b.x
      if((x+b.radius)*scale<offset || (x-b.radius)*scale>offset+span)continue
      const {lift,pitch,roll}=shipMotion(s,b.id,b.h)
      c.save()
      c.translate(x,b.y+lift)
      c.rotate(pitch)
      // Foreshorten the deck and lean the mast around the hull contact.
      c.transform(Math.cos(roll),0,roll,Math.cos(roll),0,0)
      c.drawImage(b.sprite,-b.radius,b.top-b.y)
      c.restore()
    }
    c.restore()
  }
}
