import {paintAtmosphere} from './atmosphere.mjs'
import {coastalWeather} from '../study/weather.js'
import {windDrive} from './weather.mjs'

// Outer foliage only. Locations and crown radii in grass survey coordinates.
// The final flag selects a flowering hedge instead of the oak cycle.
const crownSites=[
  // The pasture is the same ochre as the leaves. Keep each moving
  // sample inside a single tuft, clear of the stream, gate and sheep.
  [[241,198,6],[250,191,7],[259,182,7],[274,180,6],[280,191,7],
   [293,187,6],[302,196,6],[316,193,5],[283,199,5],[263,193,6],
   [371,190,6],[385,183,6],[402,180,6],[417,185,6],[430,192,6],
   [443,193,5],[393,197,7],[414,199,5],
   [346,97,11],[365,81,10],[390,103,10],[441,68,12],[478,60,10],
   [525,66,10],[182,145,7,1],[210,208,6,1]],
  [[208,166,23],[222,128,23],[253,109,30],[283,104,25],[310,92,27],
   [335,121,27],[352,151,19],[289,140,28],[253,162,22],[299,170,23],
   [464,161,20],[488,147,26],[530,154,24],[562,168,18],[479,181,16],
   [391,87,15,1],[149,147,14,1],[192,209,10,1],[547,117,12,1]],
  [[19,32,24],[56,31,27],[100,19,28],[144,20,29],[185,30,22],
   [110,53,27],[66,76,24],[28,100,22],[86,106,15],[31,136,14],
   [479,18,25],[524,32,29],[572,25,28],[551,69,26],[589,81,20],
   [532,117,22],[578,131,24],[484,140,15,1],[212,149,13,1],[131,147,12,1]],
  // Ancient Grove repaint (10G.8): 19 sunlit leaf clusters chosen where the canopy colour test
  // keeps most of the pixels, plus two shrubs. Survey units = native px / 2.785.
  // Animate the actual canopy at the old spray attachments.
  [[237,57,16],[266,42,15],[337,39,16],[410,68,16],[468,49,16],[544,54,16],[583,24,14],
   [454,124,17],[239,124,17],[526,81,17],[583,16,15],[576,66,16],
   [289,81,17],[426,16,16],[117,16,16],[59,52,16],[433,81,17],
   [504,124,16],[476,16,16],[354,16,16],[526,31,16],[361,81,16],
   [576,117,15],[325,117,15],[239,74,15],[16,74,12],
   // 10G.9: twelve more crowns on the next-best leaf clusters (same colour test, 1.25 radii clear of the others)
   [446,104,17],[512,98,17],[212,98,17],[194,146,17],[542,98,17],[524,56,17],
   [506,68,17],[548,44,17],[446,146,17],[236,146,17],[266,74,17],[290,104,17],
   [282,138,13,1],[189,138,13,1]]
]

// Build a small transparent atlas once per painter. The feathered masks
// select pigmented leaves and reject sky, trunk shadows and bare ground.
export function crownAtlas(source,sites,life,surveyWidth=600,surveyHeight=337.5){
  const atlas=document.createElement('canvas')
  atlas.width=128*sites.length
  atlas.height=128
  const g=atlas.getContext('2d',{willReadFrequently:true})
  const sx=source.width/surveyWidth,sy=source.height/surveyHeight
  // Both panorama halves share survey indices. Leave the far half blank
  // and preserve registration of crowns crossing the edge of a plate.
  sites.forEach(([x,y,r],i)=>{
    const l=Math.max(0,x-r),t=Math.max(0,y-r)
    const w=Math.min(surveyWidth,x+r)-l,h=Math.min(surveyHeight,y+r)-t
    if(w<=0||h<=0)return
    const k=64/r
    g.drawImage(source,l*sx,t*sy,w*sx,h*sy,i*128+(l-x+r)*k,(t-y+r)*k,w*k,h*k)
  })
  const pixels=g.getImageData(0,0,atlas.width,128),a=pixels.data
  for(let p=0;p<a.length;p+=4){
    const x=((p/4)%128-64)/64,y=(Math.floor(p/4/atlas.width)-64)/64
    const lobes=.13*Math.sin(x*14+y*4)*Math.sin(y*11-x*3)
    const rim=Math.max(0,Math.min(1,(.84+lobes-x*x-y*y)*3))
    const color=Math.max(0,Math.min(1,(a[p+1]-a[p+2]-7)/28,(a[p+1]-42)/48))
    const sky=Math.max(0,Math.min(1,(118-a[p+2])/54,(166-a[p+1])/42))
    const bark=Math.max(0,Math.min(1,(a[p+1]-58)/34,(66-a[p]+a[p+1])/34))
    a[p+3]*=rim*color*sky*bark
    // Stain only cut leaves. Retain the original luminance variation.
    const frost=life.bare*.35
    a[p]=a[p]*(1+.23*life.gold-.06*life.bud)+frost*41
    a[p+1]=a[p+1]*(1-.065*life.gold+.085*life.bud)+frost*60
    a[p+2]+=frost*86
  }
  g.putImageData(pixels,0,0)
  const tips=sites.map((_,i)=>{
    const result=[]
    for(let j=0;j<30 && result.length<5;j++){
      const x=15+(j*71+i*23)%98,y=15+(j*37+i*17)%98
      const k=4*(y*atlas.width+i*128+x)
      if(a[k+3]>175 && a[k+1]<174)result.push([(x-64)/64,(y-64)/64])
    }
    return result
  })
  return {atlas,tips}
}

export function livingPainter(view,source,botany,ground){
  const sites=crownSites[view]
  let cache,key
  const skyView=view<2
  return (c,scene,width,height)=>{
    const env=scene.environment
    if(!env)return
    const habitat=env.ecology?.habitats?.[env.sites[view].id??['tapestry','coast','homestead','grove'][view]]
    const tones=[env.oak.bud,env.oak.gold,env.oak.bare].map(v=>Math.round(v*72))
    const season=tones.join('/')
    if(key!==season){
      const [bud,gold,bare]=tones.map(v=>v/72)
      cache=crownAtlas(source,sites,{bud,gold,bare})
      key=season
    }
    const {atlas,tips}=cache
    const site=env.sites[view],t=scene.seconds,front=coastalWeather(t)
    c.save()
    c.scale(width/600,height/337.5)
    const alpha=c.globalAlpha
    const air=site.exposure*(1+.36*env.oak.leaf)
    const drive=windDrive(env.weather)
    for(let i=0;i<sites.length;i++){
      const [x,y,r,hedge]=sites[i]
      const life=hedge?env.thorn:env.oak
      const local=x*4/3+y*.18
      const wave=t-local/205
      const gust=front.gust(local)*drive
      const sway=air*(.1+.74*gust+.18*site.wind)
      // 10F.3B.2. Each crown also breathes on its own slow period, so a calm day is not
      // perfectly still and a breeze does not move every crown in step. Storms add
      // to the independent roll, not to a shared lurch.
      const roll=air*(.012+.034*gust+.02*site.wind)*Math.sin(t*(.5+.083*(i%7))+i*1.7)
      const turn=sway*(.077+.065*Math.sin(wave*1.81+i*.39)+.021*Math.sin(t*2.53+i))+roll
      // The fork is planted. The tip rotates about the moving elbow.
      const side=Math.sin(i*9)>.1?1:-1
      c.save()
      c.translate(x-side*r*.42,y+r*.88)
      c.rotate(turn)
      c.translate(side*r*.24,-r*.48)
      c.rotate(.55*turn+.016*sway*Math.sin(t*3.1+i))
      c.translate(side*r*.18,-r*.4)
      c.globalAlpha=alpha*(view===1?.66*(1-life.bare):.76)
      c.drawImage(atlas,i*128,0,128,128,-r,-r,2*r,2*r)
      // Fine branchlets at the intimate scales, with independent petioles.
      const n=tips[i].length
      for(let j=0;j<n;j++){
        const phase=i*17+j*8.39
        const dx=r*tips[i][j][0],dy=r*tips[i][j][1]
        const size=r*(skyView?.039:.056)
        const flutter=.45*sway*Math.sin(t*(3+.6*Math.sin(phase))+phase)
        const angle=phase+flutter+env.direction
        c.globalAlpha=alpha*.67*(1-life.bare)
        c.fillStyle=j%2?'#b59449':'#555026'
        c.beginPath()
        c.ellipse(dx+size*Math.cos(angle),dy+size*Math.sin(angle),size*(1+life.leaf*.4),size*.48,angle,0,Math.PI*2)
        c.fill()
        const fruit=j%3===0
        const crop=hedge?habitat?.forage?.berries:habitat?.forage?.acornsOnTree
        const amount=fruit?Math.min(1,life.fruit*.76+.36*(crop??life.fruit*.67)):Math.max(life.gold,life.bud,life.flower)
        if(amount>.005){
          c.globalAlpha=alpha*.87*amount
          c.fillStyle=fruit?(hedge?'#973b20':'#9b602a'):
            life.gold>life.bud+life.flower?'#d17726':hedge&&life.flower>life.bud?'#ffe4b7':'#c1be60'
          c.beginPath()
          c.ellipse(dx,dy+size*.46,size*(fruit?.73:1.25),size*.67,angle,0,Math.PI*2)
          c.fill()
        }
      }
      c.restore()
    }
    c.globalAlpha=alpha
    forestFloor(c,view,env,botany)
    ground?.(c,scene)
    localAir(c,view,scene,front)
    c.restore()
  }
}

// Soft pools of light, distant air and local ground evidence. All marks
// remain inside the native composition and precede the existing rain pass.
// Fixed pigment palette. Cache the feathered brushes instead of rebuilding
// radial gradients for every shaft of light on every frame.
const lightBrushes=new Map()
function fieldLight(c,x,y,w,h,colour,opacity){
  if(opacity<.002)return
  if(!lightBrushes.has(colour)){
    const tile=document.createElement('canvas')
    tile.width=192
    tile.height=96
    const g=tile.getContext('2d')
    g.scale(96,48)
    const pool=g.createRadialGradient(1,1,0,1,1,1)
    pool.addColorStop(0,colour)
    pool.addColorStop(.48,colour+'94')
    pool.addColorStop(1,colour+'00')
    g.fillStyle=pool
    g.fillRect(0,0,2,2)
    lightBrushes.set(colour,tile)
  }
  const alpha=c.globalAlpha
  c.globalAlpha*=opacity
  c.drawImage(lightBrushes.get(colour),x-w,y-h,w*2,h*2)
  c.globalAlpha=alpha
}

const groundSites=[
  [[274,225],[390,196],[474,213]],
  [[252,247],[417,245],[498,223]],
  [[50,231],[241,210],[451,218]],
  // 10G.9: native (455,790) (640,850) (350,865): the orange leaf-litter floor, clear of the trunk, roots and water
  [[163,284],[230,305],[126,309]]
]
function forestFloor(c,view,env,botany){
  const {storm,soil,moss,sapling,decay}=env.history
  const close=view>=2
  const s=close?1:.44
  const alpha=c.globalAlpha
  if(view===2){
    // A shallow hollow briefly holds rain beside the established pool.
    fieldLight(c,476,303,16,2.2,'#b4b9ac',env.runoff*.38)
    fieldLight(c,466,304,9,1,'#e1d9b6',env.runoff*.26)
    for(let j=0;j<8;j++)fieldLight(c,87+j*10,265-j*.88,9,1.6,'#725232',env.track*.24)
  }
  groundSites[view].forEach(([x,y],i)=>{
    c.save()
    c.translate(x,y)
    c.scale(s,s)
    fieldLight(c,0,0,28,7,'#51612a',moss*(.36+.17*soil))
    // New growth occupies a few fixed pockets of shade.
    if(i===1 && sapling>0){
      const size=(view===3?25:14)*sapling
      c.globalAlpha=alpha*.88
      c.drawImage(botany,0,627,627,627,-size*.5,-size*.88,size,size)
    }
    if(!i && close && decay>0){
      const size=(9+6*soil)*decay
      c.globalAlpha=alpha*.85
      c.drawImage(botany,627,627,627,627,-size*.5,-size*.6,size,size)
    }
    c.globalAlpha=alpha
    if(storm>0){
      c.globalAlpha*=storm*.7
      c.strokeStyle='#493421'
      c.lineWidth=1
      c.beginPath()
      c.moveTo(-9,5)
      c.lineTo(2,2)
      c.lineTo(8,3)
      c.moveTo(1,2)
      c.lineTo(4,-1)
      c.stroke()
    }
    c.globalAlpha=alpha*(.66*env.oak.gold+.23*storm)
    for(let j=0;j<9;j++){
      c.fillStyle=j%2?'#a1622a':'#c79847'
      c.beginPath()
      c.ellipse(18*Math.sin(31*i+j*2.3),4+4*Math.cos(j*4),1.7,.77,j,0,7)
      c.fill()
    }
    c.restore()
  })
}
function localAir(c,view,scene,front){
  const {environment:env,seconds:t}=scene
  const site=env.sites[view],alpha=c.globalAlpha
  paintAtmosphere(c,view,scene,front)
  const [x,y]=[[278,260],[320,268],[258,254],[380,158]][view]
  const clear=1-front.cover(x*4/3,y*4/3)
  const light=env.bright*(.24+.76*clear)+env.clearing*.42
  const drift=21*Math.sin(t*.093)+8*Math.sin(t*.24)
  fieldLight(c,x+drift,y,143,38,'#ffe298',light*.16)
  if(view>=2){
    for(let i=0;i<14;i++){
      const u=x+64*Math.cos(i*8.1)+site.wind*7*Math.sin(i+t)
      const v=y+16*Math.sin(i*2.73)
      fieldLight(c,u,v,6+i%5*3,2+i%4,'#ffe3a6',light*(.095+.07*Math.sin(t*1.4+i)))
    }
  }
  const horizon=[100,91,112,150][view]
  const centre=[166,130,157,374][view]
  fieldLight(c,centre+drift,horizon,view<2?270:94,42,'#8493a1',.29*env.approach)
  fieldLight(c,centre+drift,horizon,130,24,'#eee5cf',.075*scene.damp)
  if(site.mist>.01)morningBanks(c,view,t,site.mist,front.direction)
  if(site.frost>0){
    for(const [a,b] of groundSites[view])fieldLight(c,a,b,64,9,'#d9e3e3',site.frost*.35)
  }
  snowfall(c,site,t,view)
  c.globalAlpha=alpha
}
export function snowfall(c,site,t,view){
  const alpha=c.globalAlpha
  if(site.snow>0){
    c.globalAlpha=alpha*site.snow*.86
    c.fillStyle='#fff6e7'
    c.beginPath()
    for(let j=0;j<156;j++){
      const z=t*(.052+.023*Math.sin(j))+j*.618
      const a=(j*97+z*48+5*Math.sin(j+t)+76*(site.wind??0)*(z%1)+600)%600,b=(z%1)*342-2
      c.moveTo(a,b)
      c.arc(a,b,(view<2?.52:.91)+.21*Math.sin(j),0,Math.PI*2)
    }
    c.fill()
  }
  c.globalAlpha=alpha
}

// Sheltered pockets in the 600-wide survey. Keep clear of the frame,
// foreground oak, cottage roof and the nearest bank of the pool.
const mistPockets=[
  [[119,109,93,17],[245,146,97,21],[92,183,64,11],[110,238,79,14]],
  [[95,92,99,17],[221,81,110,15],[89,155,95,19],[70,223,74,13]],
  [[147,119,86,20],[143,169,72,12],[332,213,159,16],[460,224,105,10]],
  [[372,125,116,26],[404,151,102,14],[308,183,74,12],[405,212,125,15]]
]
const mistBrushes=[]
export function mistBrush(k){
  if(mistBrushes[k])return mistBrushes[k]
  const tile=document.createElement('canvas')
  tile.width=384
  tile.height=96
  const g=tile.getContext('2d')
  for(let j=0;j<88;j++){
    const q=j*2.399+k*29
    const x=Math.sin(q)*.97
    const plume=1-x*x
    const y=48+plume*(13*Math.cos(q*8.3)+10*Math.sin(6*x+k)+6*Math.cos(12*x))
    fieldLight(g,192+151*x,y,28+plume*(21+14*Math.cos(q*7)),5+plume*(10+4*Math.sin(q*3.6)),
      j%3?'#eeeadd':'#cdd9de',(.16+.15*Math.sin(q*9.23))*plume)
  }
  return mistBrushes[k]=tile
}
function morningBanks(c,view,t,density,direction){
  const alpha=c.globalAlpha
  mistPockets[view].forEach(([x,y,w,h],i)=>{
    for(let j=0;j<3;j++){
      const phase=t*(.024+.006*i+.013*j)+i*1.73+j*2.1
      const u=phase-Math.floor(phase)
      const fade=Math.sin(Math.PI*u)**2
      const offset=(u-.5)*w*1.24
      c.globalAlpha=alpha*density*fade*(view===0?.68:.88)
      c.drawImage(mistBrush((i+j)%4),x+offset-w,y-h+direction*offset*.22+3*Math.sin(phase*5),2*w,2*h)
    }
  })
  c.globalAlpha=alpha
}
