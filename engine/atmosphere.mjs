// Coordinates in the same 600-wide survey as the canopy. Far light, low
// vapour and moving patches of ground shade have separate depth and drift.
const airSites=[
  {rays:[[164,49,-44,86,60],[418,43,-34,104,69]],
   ground:[[172,114,104,16,-.05],[446,165,114,18,-.22],[311,265,117,25,-.14]],
   water:[[103,125,69,9],[143,181,79,9]]},
  {rays:[[127,5,-55,108,76],[271,6,-42,87,52]],
   ground:[[97,129,81,18,-.12],[454,96,111,17,-.26],[359,254,126,31,-.27]],
   water:[[76,112,87,12],[84,197,82,9]]},
  {rays:[[154,31,-73,181,43],[183,42,-52,119,25]],
   ground:[[159,229,97,21,.06],[358,249,119,23,-.13],[481,219,82,13,-.09]],
   water:[[138,124,51,8],[165,204,64,7]]},
  // 10G.9: re-sited to the repainted Grove (survey = native / 2.785): rays leave the three brightest canopy gaps
  // (native 852,89 / 1058,173 / 1351,134), shade pools lie on the litter floor, the meadow bank and the fern margin.
  {rays:[[306,32,-60,110,30],[380,62,-70,150,46],[485,48,-55,120,34]],
   ground:[[205,295,70,14,.2],[413,154,60,9,-.2],[316,310,64,10,-.1]],
   water:[[375,154,56,8],[418,210,86,13],[486,236,59,8]]}
]
const airClamp=x=>Math.max(0,Math.min(1,x))
function airFade(x){
  const v=airClamp(x)
  return v*v*(3-2*v)
}
export function atmosphereAt(scene,view){
  const {hour,oak,sites,bright,clearing,history}=scene.environment
  const local=sites[view]
  const daylight=airFade((hour-5)/2.5)*airFade((20.5-hour)/2.5)
  const lowSun=airFade((Math.abs(hour-13)-2.8)/2.4)
  const cold=airClamp(.76*oak.bare+.24*local.frost)
  const warm=airClamp(.22+lowSun*.59+.42*oak.gold-.35*cold)
  const light=airClamp(daylight*(bright+.35*clearing)*(1-.83*scene.rain))
  const damp=airClamp(.58*history.soil+.42*scene.damp)
  const vapour=airClamp(.68*local.mist+(.15+.34*lowSun+.13*oak.bud)*damp*
    (1-local.wind*.63)*(1-scene.rain))
  return {warm,cold,light,vapour,lowSun}
}

// Small, feathered pigment masks. Only these transparent marks move.
// Two fixed shades and one ray and mist tile per view. Different frost
// levels during a dissolve must not invalidate each other's colours.
function airColour(a,b,t){
  const blend=shift=>Math.round(((a>>shift)&255)*(1-t)+((b>>shift)&255)*t)
  return (blend(16)<<16)|(blend(8)<<8)|blend(0)
}
const airBrushes=new Map(),airMasks=new Map()
function airBrush(kind,colour,view){
  const key=kind==='shade'?colour:kind+view
  let brush=airBrushes.get(key)
  if(!brush){
    if(!airMasks.has(kind))airMasks.set(kind,airMask(kind))
    const mask=airMasks.get(kind)
    const tile=document.createElement('canvas')
    tile.width=mask.width
    tile.height=mask.height
    const g=tile.getContext('2d')
    g.putImageData(mask,0,0)
    g.globalCompositeOperation='source-in'
    brush={tile,g}
    airBrushes.set(key,brush)
  }
  if(brush.colour!==colour){
    const {g,tile}=brush
    g.fillStyle='#'+colour.toString(16).padStart(6,'0')
    g.fillRect(0,0,tile.width,tile.height)
    brush.colour=colour
  }
  return brush.tile
}
function airMask(kind){
  const w=kind==='ray'?480:384,h=kind==='ray'?320:144
  const pixels=new ImageData(w,h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=2*i/(w-1)-1,y=2*j/(h-1)-1
    let value
    if(kind==='ray'){
      const r=x/(.76+.19*y)
      const gaps=.66+.2*Math.sin(14*r)+.11*Math.cos(29*r+.3*y)+.03*Math.cos(83*r)
      value=airFade(1-r*r)*gaps*airFade((y+1)*2.5)*airFade((1-y)*.86)
    }else{
      const edge=1-x*x
      const curl=.16*Math.sin(x*7)+.07*Math.cos(x*17)+.03*Math.sin(x*33+y*4)
      const v=y-edge*curl
      if(kind==='mist'){
        const wisps=.66+.21*Math.sin(10*x-6*y)+.09*Math.sin(23*x+9*y)+.04*Math.sin(48*x-5*y)
        value=airFade(edge)*airFade(1-1.6*v*v)*wisps
      }else{
        const lobes=.1*Math.sin(12*x+3*y)+.05*Math.sin(22*x-y*4)
        value=airFade(1.4*(edge-v*v+edge*lobes))*airFade(3*(1-y*y))
      }
    }
    pixels.data[4*(w*j+i)+3]=value*255
  }
  return pixels
}

export function paintAtmosphere(c,view,scene,front){
  const t=scene.seconds
  const {light,warm,cold,vapour,lowSun}=atmosphereAt(scene,view)
  const {rays,ground,water}=airSites[view]
  const alpha=c.globalAlpha*(view===0?.57:1)
  const cover=(x,y)=>front.cover(x*4/3,y*4/3)
  c.save()
  // The feathered masks are already near display resolution. Keep the
  // cheaper sampling local to these marks, never the underlying art.
  c.imageSmoothingEnabled=false
  // Offset the softer penumbra along the same front that shades the grass.
  // A shadow reaches low ground later than an exposed ridge.
  for(const [x,y,w,h,angle] of ground){
    const delta=front.centre-(x+y*.25)*4/3
    const cloud=airFade(1-Math.abs(delta)/440)
    if(cloud<.004)continue
    c.save()
    c.translate(x+delta*.31,y+delta*.31*angle+3*Math.sin(.23*t+x))
    c.rotate(angle)
    c.globalAlpha=alpha*cloud*(.07+light*.22)*(view===3?.66:1)
    c.drawImage(airBrush('shade',0x293448),-w,-h,2*w,2*h)
    c.restore()
  }
  // Beams share the cloud opening but differ in width and local occlusion.
  for(const [x,y,lean,length,width] of rays){
    const gap=1-cover(x,y)
    const strength=light*(.08+.92*gap*gap)*(.7+.3*Math.sin(.29*t+x))
    if(strength<.01)continue
    const drift=6*Math.sin(.17*t+x)+3*Math.sin(.39*t+y)
    const dx=lean*(.82+.35*lowSun)+drift
    const glow=alpha*strength*(view<2?.29:.42)
    c.save()
    c.translate(x+drift,y)
    c.transform(1,0,dx/length,1,0,0)
    c.globalAlpha=glow
    c.drawImage(airBrush('ray',airColour(0xfff4ce,0xffcd77,warm),view),-width,0,2*width,length)
    c.restore()
    c.globalAlpha=glow*.56
    c.drawImage(airBrush('shade',0xffe296),x+drift+dx-width,y+length*.84-width*.24,2*width,width*.48)
  }
  if(vapour>.005){
    for(const [x,y,w,h] of water)for(let i=0;i<2;i++){
      const phase=t*(.029+.009*i+.003*Math.sin(y))+x*.12+i*.47
      const u=phase-Math.floor(phase)
      const dx=w*(u-.5)*1.32
      const lift=h*(.22*Math.sin(phase*4+y)+.21*u)
      const opacity=alpha*vapour*Math.sin(Math.PI*u)**2*.74
      if(opacity<.002)continue
      c.globalAlpha=opacity
      c.drawImage(airBrush('mist',airColour(0xf4ebd7,0xc3d8e8,cold),view),x+dx-w,y-h-lift+dx*front.direction*.13,w*2,h*2)
    }
  }
  c.restore()
}

// Sparse foreground flecks in existing meadow and hanging canopy openings.
// The paths are fixed in painting coordinates and vanish before wrapping.
const motesByView={
  coast:[380,360,320],homestead:[91,368,418],grove:[173,181,382],
  kingdom:[138,316,190],tournament:[64,118,220]
}
export function localMotes(c,scene,id){
  const area=motesByView[id],env=scene.environment
  if(!area||!env)return
  const [x,y,w]=area,t=scene.seconds
  const hanging=id==='grove'||id==='tournament'
  const drops=hanging?scene.damp*(1-scene.rain):0
  const bloom=env.thorn.flower,seed=env.seedheads
  const drift=(1-scene.rain)*Math.max(bloom,seed)*(.32+.52*scene.wind)
  const light=1-.78*scene.sky.shade
  if(Math.max(drops,drift)*light<.035)return
  c.save()
  for(let i=0;i<14;i++){
    const drop=i<4&&hanging
    const u=(t*(drop?.23+i*.019:.064+.017*Math.sin(i))+i*.618)%1
    if(drop&&u>.24)continue
    const age=drop?u/.24:u
    const strength=drop?drops:drift
    if(strength<.025)continue
    const px=x+w*((i*.38197)%1)+(drop?2:58)*age+Math.sin(7*age+i)*(drop?.6:9)
    const py=y+(drop?68*age*age:(hanging?84:-39)*age+9*Math.cos(10*age+i))
    c.globalAlpha=light*strength*Math.sin(Math.PI*age)*.82
    c.fillStyle=drop?'#daebef':bloom>seed?'#ffe1c3':'#fff2bb'
    c.beginPath()
    c.ellipse(px,py,drop?.57:1.44,drop?1+age:.64,drop?-.06:t*1.6+i,0,Math.PI*2)
    c.fill()
  }
  c.restore()
}
