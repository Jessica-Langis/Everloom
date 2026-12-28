import {meadow} from './meadow.mjs'
import {successionAt,disturbedSoil,oakRecruit,groundNoise,settleOver} from './succession.mjs'
import {continuityDurable} from './continuity.mjs'

// All placements use the 800 x 450 study grid. Stamps are cut from existing
// transparent specimens and from the living ivy beside the cottage door.
function groundPalette({botany,yard}){
  function cut(image,x,y,w,h,path,tint){
    const tile=document.createElement('canvas')
    tile.width=w
    tile.height=h
    const g=tile.getContext('2d')
    if(path)g.clip(new Path2D(path))
    g.drawImage(image,x,y,w,h,0,0,w,h)
    if(tint){
      g.globalCompositeOperation='source-atop'
      g.fillStyle=tint
      g.fillRect(0,0,w,h)
    }
    return tile
  }
  const ivy=[
    cut(yard,764,362,65,118,'M2 8L21 1L47 3L48 18L64 17L52 33L62 46L51 58L49 81L38 73L30 101L24 94L7 117L10 91L1 85L8 50L2 42L12 28Z'),
    cut(yard,925,350,60,138,'M2 5L25 12L40 0L57 7L45 24L56 42L44 59L58 75L49 79L51 93L39 96L42 118L31 114L18 137L13 114L4 119L6 90L0 68L9 48Z')
  ]
  const [lx,ly,lw,lh,lpath]=botany.leafCut??[627+230,351,161,208,'M73 0L125 24L161 95L145 159L88 208L28 191L0 161L0 97L29 32Z']
  const leaf=['#9c481e88','#8a541e64','#40241397','#5c36129e'].map(tone=>cut(botany,lx,ly,lw,lh,lpath,tone))
  const moss=cut(yard,782,353,46,55,'M4 8L24 0L41 4L46 23L37 45L21 53L3 40L8 26L1 20Z','#48561a70')
  return {ivy,leaf,moss}
}

function groundStamp(c,tile,x,y,w,h,angle,opacity,flip=false){
  if(opacity<.005||w<.1||h<.1)return
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.globalAlpha*=opacity
  if(flip)c.scale(-1,1)
  c.drawImage(tile,-w*.5,-h*.5,w,h)
  c.restore()
}
function groundDot(c,x,y,w,h,angle,colour){
  c.fillStyle=colour
  c.beginPath()
  c.ellipse(x,y,w,h,angle,0,Math.PI*2)
  c.fill()
}
function groundPlant(c,atlas,cell,x,y,size,angle,opacity,flip=false){
  if(size<.35)return
  const [u,v]=(atlas.pivot??[[165,565],null,[315,552],[315,295]])[cell]
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(flip?-1:1,1)
  c.globalAlpha*=opacity
  c.drawImage(atlas,cell%2*627,Math.floor(cell/2)*627,627,627,-size*u/627,-size*v/627,size,size)
  c.restore()
}

function fallenWood(c,x,y,length,angle,weight,rot,botany){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.globalAlpha*=weight
  const shape=new Path2D('M0 0L11 -2L19 1L32 0L40 -4L52 -3L59 -5M19 1L25 -6L31 -8M11 -2L13 -7')
  c.scale(length/60,length/60)
  c.lineCap='round'
  c.lineJoin='round'
  for(const [offset,stroke,width] of [[1.3,'#20160690',4.3],[0,'#392009',2.7],[-.5,'#85552b',1.5],[-.85,'#c19251',.56]]){
    c.save()
    c.translate(0,offset)
    c.strokeStyle=stroke
    c.lineWidth=width
    c.stroke(shape)
    c.restore()
  }
  for(let i=0;i<13;i++)groundDot(c,2+i*.72,-i*.19,.4+i%3*.3,.64,.15,'#56351d9c')
  if(rot>.18)groundPlant(c,botany,3,31,-1,23*rot,0,.85)
  c.restore()
}

const litterBeds=[
  [[98,323,49,13],[275,290,42,6],[503,292,43,9],[685,286,63,10],[190,358,59,12]],
  [[287,485,56,16],[357,523,57,13],[447,504,42,11],[332,562,77,11],[523,555,45,15]]
]
function groundFall(c,art,palette,s,grove,seed){
  const beds=litterBeds[Number(grove)]
  for(const {id,litter,nuts,rot,wood} of s.deposits){
    const r=n=>groundNoise(seed^Math.imul(id,16777619),n)
    const [cx,cy,w,h]=beds[Math.floor(r(0)*beds.length)]
    const x=cx+w*(r(4)-.5)*.65,y=cy+h*(r(5)-.5)*.62
    if(wood>.01)fallenWood(c,x-w*.5,y,37+36*r(1),r(2)*.42-.18,wood,rot,art.botany)
    for(let k=0;k<20;k++){
      const j=10+k*6
      const px=x+(r(j)+r(j+1)-1)*w
      const py=y+(r(j+2)*2-1)*h
      const a=(r(j+3)-.5)*1.2
      const size=(grove?9:5.2)*(1+r(j+4))*(1-.36*rot)
      const opacity=settleOver(2*litter-r(j+5)*.85)
      if(opacity>.01){
        c.save()
        c.globalAlpha*=opacity
        groundDot(c,px,py+size*.12,size*.41,size*.105,a,'#29180891')
        const turn=a+(k%2?1.57:-1.57)
        const old=settleOver((rot-.26)*2.8)
        groundStamp(c,palette.leaf[k%2],px,py,size*.63,size,turn,.92*(1-old))
        groundStamp(c,palette.leaf[k%2+2],px,py,size*.63,size,turn,.92*old)
        c.restore()
      }
      if(k<3 && nuts>.01){
        groundStamp(c,art.acorn,px+1,py,size*.57,size*.51,a+1,nuts)
      }
    }
  }
}

// Extend the vines along mortar and the right gable, clear of the door,
// windows and the two original aging masks. Stagger growth along each stem.
const ivyRoutes=[
  [[509,281],[522,254],[512,227],[522,190],[523,156],[505,154],[481,164]],
  [[527,273],[540,250],[565,242],[594,241],[616,228]],
  [[675,275],[657,258],[665,235],[694,226],[713,229]],
  [[457,195],[461,170],[486,161],[497,153],[487,141]]
]
function reclaimWall(c,palette,s,rec){
  // Durable reclamation thickens the ivy only along stems that already
  // grew; the leaves stay close to the stem, so the reach never changes.
  const full=rec?Math.round(rec.ivyDensity*8):0
  ivyRoutes.forEach((route,i)=>{
    const progress=settleOver((s.ivy-i*.09)/.72)*(route.length-1)
    for(let j=0;j<route.length-1&&full;j++){
      const [x,y]=route[j],[u,v]=route[j+1]
      for(let k=0;k<full;k++){
        const t=(k+.5)/full
        const growth=settleOver((progress-j-t)*1.6)
        if(!growth)continue
        const n=211*j+97*i+k+5000
        const w=(9+groundNoise(9,n)*12)*growth
        const angle=(groundNoise(11,n)-.5)*1.4
        const px=x+(u-x)*t+(groundNoise(12,n)-.5)*7
        const py=y+(v-y)*t+(groundNoise(13,n)-.5)*5
        groundStamp(c,palette.ivy[(j+k+1)%2],px,py,w,w*(1.2+.4*groundNoise(10,n)),angle,.8,k%2===0)
      }
    }
    for(let j=0;j<route.length-1;j++){
      const [x,y]=route[j],[u,v]=route[j+1]
      for(let k=0;k<4;k++){
        const t=k/4
        const growth=settleOver((progress-j-t)*1.6)
        const n=17*j+61*i+k
        const w=(12+groundNoise(9,n)*19)*growth
        const h=w*(1.31+.51*groundNoise(10,n))
        const angle=(groundNoise(11,n)-.5)*1.24
        const px=x+(u-x)*t+Math.sin(n*3.6)*6
        const py=y+(v-y)*t+Math.cos(n*4)*4.1
        groundStamp(c,palette.ivy[(j+k)%2],px,py,w,h,angle,.86,k%3===0)
      }
    }
  })
  // Lost tiles extend the existing opening along its painted battens.
  const holes=[[491,132],[503,137],[495,146],[509,128]]
  const pieces=[[469,288,.22,1],[477,289,-.41,.78],[501,293,.51,.56],[466,292,-.15,.4]]
  holes.forEach(([x,y],i)=>{
    const strength=settleOver((s.tiles-i*.22)*3)
    if(!strength)return
    c.save()
    c.translate(x,y)
    c.globalAlpha=strength
    c.fillStyle='#211506'
    c.fill(new Path2D('M0 0L10 -2L5 7L-6 9Z'))
    c.fillStyle='#684021'
    c.fill(new Path2D('M0 1L9 -1L8 .6L-1 2.8Z'))
    c.fillStyle='#bf8f52'
    c.fill(new Path2D('M-5 8L5 6L5 7L-6 9Z'))
    c.restore()
    c.save()
    c.globalAlpha=strength
    const [px,py,tilt,scale]=pieces[i]
    c.translate(px,py)
    c.rotate(tilt)
    c.scale(scale,scale)
    groundDot(c,2,1,8,1.9,0,'#3b281892')
    c.fillStyle='#552d14'
    c.fill(new Path2D('M-5 0L5 -1L8 1L4 2L-4 2Z'))
    c.fillStyle='#8e512a'
    c.fill(new Path2D('M-5 0L-2 -2L6 -2L8 0L3 1L-3 1Z'))
    c.fillStyle='#be884d'
    c.fill(new Path2D('M-4 0L-1 -2L5 -2L1 -1Z'))
    c.fillStyle='#70401a'
    c.fill(new Path2D('M0 1L3 -2L4 -2L2 1Z'))
    c.restore()
  })
}

function wornLane(c,wear,seed){
  if(!wear)return
  c.save()
  c.globalAlpha*=wear
  for(let i=0;i<460;i++){
    const x=72+147*groundNoise(seed,800+i)
    const near=i%3!==0
    const y=(near?355:313)-13*settleOver((x-95)/100)+
      13*(groundNoise(seed,i)+groundNoise(seed,i+490)-1)
    const opacity=settleOver((x-72)/42)*settleOver((219-x)/30)
    c.globalAlpha=wear*opacity
    groundDot(c,x,y,1+groundNoise(seed,i+1050)*4,.4+i%4*.15,-.08,
      ['#58351954','#62431f72','#99703c65','#d7ab6281'][i%4])
  }
  c.restore()
}

function regeneration(c,art,palette,s,grove,seed,season,durable,flora){
  // Multi-year development deepens what each pocket already grows.
  const dev=durable?.development[grove?'grove':'homestead']
  const moss=Math.min(1,s.moss*(1+.6*(dev?.moss??0)))
  const fern=s.fern*(1+.3*(dev?.fern??0)),fungi=s.fungi*(1+.4*(dev?.fungi??0))
  const bronze=flora?.fernBronze??0
  const leaf=flora?.shrubLeaf??1
  const pockets=grove?
    [[166,485,37],[268,530,46],[383,485,57],[625,271,25],[485,562,45]]:
    [[83,309,29],[313,285,16],[513,289,35],[610,287,23],[720,280,19]]
  pockets.forEach(([x,y,size],i)=>{
    const r=n=>groundNoise(seed^Math.imul(i+1,431),n)
    for(let j=0;j<64;j++){
      const px=x+size*(r(j)+r(j+173)-1)*1.6
      const py=y+size*(r(j+87)-.64)*.5
      const w=size*(.08+r(j+242)*.32)
      groundStamp(c,palette.moss,px,py,w,w*.5,r(j+303)*.6-.3,moss*.68*(.72+.38*(flora?.moss??.74)))
    }
    if(i!==1 && i!==3){
      c.save()
      if(bronze>.05)c.filter='sepia('+(.55*bronze)+') saturate('+(1-.24*bronze)+')'
      for(let j=0;j<7;j++){
        const length=size*(.66+r(j+42)*.98)*settleOver(fern*1.46-j*.068)
        groundPlant(c,art.botany,0,x+(j-3)*1.5,y,length*(1-.36*season.winter)*(.78+.31*(flora?.fern??.71)),
          (j<3?1:-1)*(.12+r(84+j)*.47)+.22*Math.sin(i*2),.94,j<3)
      }
      c.restore()
    }
    if(i%2){
      const scale=size*s.saplings*(.86+.29*(flora?.seedlings??.48))
      groundPlant(c,art.botany,2,x+6,y,scale*1.29,r(41)*.5-.25,.91-.38*season.winter)
      groundPlant(c,art.botany,2,x-4,y+1,scale*.74,-.43,.83-.38*season.winter,true)
    }
  })
  // Seedling slots: a seedling, a young plant, then a small shrub; never a
  // tree, and never in a pocket that already holds the original saplings.
  for(const slot of durable?.slots[grove?'grove':'homestead']??[]){
    if(!slot.size||slot.existingSapling)continue
    const r=n=>groundNoise(seed^0x51ed,slot.pocket*13+n)
    const size=slot.radius*slot.size*1.5
    groundPlant(c,art.botany,2,slot.x+(r(1)-.5)*slot.radius*.8,slot.y+2,size,r(2)*.4-.2,
      (.9-.38*season.winter)*(.72+.28*leaf),r(3)>.5)
  }
  const shelves=grove?[[147,396,42],[172,412,32],[392,432,26]]:[[39,259,26],[58,282,18]]
  for(const [x,y,size] of shelves){
    groundPlant(c,art.botany,3,x,y,size*fungi*(.8+.52*(flora?.fungi??.38)),.08,.93)
    groundPlant(c,art.botany,3,x-4,y-5,size*fungi*.58*(.8+.52*(flora?.fungi??.38)),-.11,.91,true)
  }
}

function nutCover(c,a,opacity){
  c.save()
  c.translate(a.x,a.y)
  c.globalAlpha*=opacity
  groundDot(c,0,1.5,11,3,-.08,'#281707b5')
  for(let i=0;i<23;i++){
    groundDot(c,10*Math.sin(i*3.6),2.5*Math.cos(i*1.94),1+i%4,.6+i%3*.28,i*.3,
      ['#6b4622','#4d3315','#95662d','#b88542'][i%4])
  }
  c.restore()
}

// Cache only slow ground changes. Sample at the start of each elapsed
// minute so returning to a date produces identical pixels. Actual digging
// and the small cache-site shoot are sampled at full world time.
export function groundPainter(view,art){
  const grove=view===3
  const zones=grove?[[40,385,720,215],[550,245,160,50]]:
    [[0,215,360,180],[420,100,380,225]]
  let stamp,seed,palette,tiles
  return (c,scene)=>{
    const t=scene.environmentSeconds??scene.seconds,origin=scene.seed%997
    const sample=origin+Math.floor((t-origin)/60)*60
    if(!tiles){
      palette=groundPalette(art)
      tiles=zones.map(([x,y,w,h])=>{
        const tile=document.createElement('canvas')
        tile.width=w*2.4
        tile.height=h*2.4
        return {x,y,w,h,tile,g:tile.getContext('2d')}
      })
    }
    const built=grove?sample:origin+Math.floor(((scene.architectureSeconds??t)-origin)/60)*60
    const key=[sample,built,scene.roofWear,scene.wallWear,Math.floor(scene.seconds/60)].join('/')
    if(key!==stamp || seed!==scene.seed){
      seed=scene.seed
      stamp=key
      const s=successionAt(seed,sample,view)
      const season=meadow(seed,Math.floor(scene.seconds/60)*60)
      const durable=continuityDurable(seed,sample)
      for(const {x,y,w,h,g} of tiles){
        g.setTransform(2.4,0,0,2.4,-2.4*x,-2.4*y)
        g.clearRect(x,y,w,h)
        if(!grove){
          // The cottage's own wear layers replace this older ivy and roof loss.
          if(x){
            if(!art.cottageOwned?.()){
            const aging=built===sample?s:successionAt(seed,built,view)
            reclaimWall(g,palette,{...aging,tiles:aging.tiles*(scene.roofWear??1),ivy:aging.ivy*(scene.wallWear??1)},
              scene.environment?.ecology?.reclamation??durable.reclamation)
            }
          }
          else wornLane(g,s.wear,seed)
        }
        groundFall(g,art,palette,s,grove,seed)
        regeneration(g,art,palette,s,grove,seed,season,durable,scene.environment?.ecology?.habitats?.[grove?'grove':'homestead']?.expression)
      }
    }
    c.save()
    c.scale(.75,.75)
    for(const {x,y,w,h,tile} of tiles)c.drawImage(tile,x,y,w,h)
    if(grove){
      c.scale(800/1671,450/941)
      for(const a of disturbedSoil(seed,t))nutCover(c,a,a.weight)
      for(const a of oakRecruit(seed,t)){
        if(a.cover)nutCover(c,a,a.cover*.82)
        if(a.sprout)groundPlant(c,art.botany,2,a.x,a.y,96*a.sprout,-.14,.96)
      }
    }
    c.restore()
  }
}
