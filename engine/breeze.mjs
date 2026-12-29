import {windDrive} from './weather.mjs'
import {skyHash} from './night.mjs'

// One wind for every land scene: foreground grass from the owner's library
// sheet and a few loose oak leaves, all moved by the same travelling gusts.
// Positions are 800 x 450 survey units; a clump is [x, root y, height, cell].
export const stands={
  tapestry:[[14,458,34,1],[52,462,28,4],[96,463,22,0],[706,461,26,3],[748,459,34,2],[790,462,30,7]],
  coast:[[18,462,58,0],[66,466,46,4],[118,468,36,3],[690,466,40,1],[742,463,56,6],[790,466,50,2]],
  homestead:[[10,462,66,1],[62,468,44,7],[724,468,42,6],[782,462,68,3]],
  grove:[[16,466,58,2],[772,466,56,0]],
  east:[[12,460,36,3],[58,463,28,5],[730,462,28,4],[786,459,38,0]],
  overview:[[16,459,28,0],[60,462,22,4],[736,462,22,5],[784,459,30,1]],
  kingdom:[[12,462,54,0],[58,468,38,7],[738,468,36,4],[788,464,52,2]],
  tournament:[[10,462,56,3],[56,468,40,6],[786,466,48,1]],
  oceanShoreline:[[14,462,60,1],[58,468,40,3]],
  springShoreline:[[12,462,62,2],[64,468,42,5],[782,464,54,0]]
}
// Loose leaves in the air, by season.
const drifting={spring:5,summer:4,autumn:10,winter:0}

// A gust is a broad front crossing left to right, so neighbouring clumps lean
// one after another instead of swaying as one.
export function gust(seconds,x,drive=1){
  const front=seconds-x/190
  const swell=.5+.5*Math.sin(front*.43)*Math.sin(front*.17+1.3)
  return drive*(.25+.75*swell*swell)
}
export function lean(seconds,x,drive,i){
  const push=gust(seconds,x,drive)
  return .06+.17*push+(.012+.045*push)*Math.sin(seconds*(2.1+i%3*.3)+i*1.9)
}

// Keep the clock independent of weather. A change in wind can bend a
// flight slightly, but cannot retroactively accelerate it or start a new one.
export function leafFlight(seconds,i,drive){
  const duration=12+skyHash(71,i)*6
  const cycle=seconds/duration+skyHash(73,i)
  const lap=Math.floor(cycle),u=cycle-lap
  const origin=42+skyHash(79+i,lap)*680
  const height=25+skyHash(103+i,lap)*132
  const phase=skyHash(97,i)*Math.PI*2
  const sway=Math.sin(phase+u*13)*9+Math.sin(phase+u*23)*2
  const breeze=gust(seconds,origin,Math.min(1.6,Math.max(0,drive)))
  const x=origin+u*(16+skyHash(83,i)*22)+sway+6*breeze
  const y=height+u*(192+skyHash(107,i)*88)+3*Math.sin(phase+u*15)
  // Fade before reseeding at a different branch.
  const fade=Math.max(0,Math.min(1,(u-.04)/.13,(.94-u)/.18))
  return {x,y,opacity:.82*fade*fade*(3-2*fade)}
}

export function breezePainter(atlas){
  const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  // The two close views share a panorama. Follow its camera, blending the
  // overlapping stands by position so either direction gives the same frame.
  return (c,scene,id,season,width,height,offset,span=800)=>{
    if(offset==null || !['tapestry','east','overview'].includes(id))
      return paint(c,scene,id,season,width,height,0,1)
    const zoom=800/span, whole=Math.min(1,Math.max(0,(span-800)/550))
    const east=Math.min(1-whole,Math.max(0,offset/550))
    paint(c,scene,'tapestry',season,width,height,-offset*zoom,1-whole-east,zoom)
    paint(c,scene,'east',season,width,height,(550-offset)*zoom,east,zoom)
    // Resolve overview clumps in the full 1350-unit survey. Scale around
    // the bottom edge so the root line stays below the frame while zooming.
    paint(c,scene,'overview',season,width,height,-offset*zoom,whole,1350/span)
  }
  function paint(c,scene,id,season,width,height,shift,weight,scale=1){
    if(weight<=0)return
    const clumps=stands[id]
    if(!clumps)return
    const t=still?0:scene.seconds
    const drive=windDrive(scene.environment?.weather)
    const dim=1-.76*Math.max(0,Math.min(1,scene.sky?.shade??0))
    c.save()
    c.setTransform(width*scale/800,0,0,height*scale/450,width*shift/800,height*(1-scale))
    c.globalAlpha*=weight
    // Night turns the grass dim and blue-green, like the painting behind it.
    if(dim<.99)c.filter=`brightness(${dim.toFixed(2)}) saturate(${(.35+dim*.65).toFixed(2)}) hue-rotate(${Math.round((1-dim)*70)}deg)`
    for(let i=0;i<clumps.length;i++){
      const [x,y,h,cell]=clumps[i]
      if(season==='winter'&&cell>5)continue     // no flowering clumps in winter
      c.save()
      c.translate(x,y-7)
      // Sheared about the root, so the tips travel and the base never slides.
      c.transform(1,0,still?0:-lean(t,x,drive,i),1,0,0)
      c.drawImage(atlas,cell*192,0,192,192,-h*.68,-h*1.36,h*1.36,h*1.36)
      c.restore()
    }
    const count=still?0:drifting[season]
    for(let i=0;i<count;i++){
      const {x,y,opacity}=leafFlight(t,i,drive)
      if(!opacity)continue
      const size=5+skyHash(89,i)*8
      c.save()
      c.translate(x,y-7)
      c.globalAlpha*=opacity
      c.rotate(t*(.55+skyHash(97,i)*.85)+i)
      c.scale(1,.35+.65*Math.abs(Math.sin(t*1.35+i*1.7)))
      c.drawImage(atlas,(i%6)*192,192,192,192,-size*1.5,-size*2,size*3,size*3)
      c.restore()
    }
    c.restore()
  }
}
