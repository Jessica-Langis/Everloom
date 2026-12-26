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
const drifting={spring:5,summer:4,autumn:18,winter:0}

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

export function breezePainter(atlas){
  const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  return (c,scene,id,season,width,height)=>{
    const clumps=stands[id]
    if(!clumps)return
    const t=still?0:scene.seconds
    const drive=windDrive(scene.environment?.weather)
    const dim=1-.76*Math.max(0,Math.min(1,scene.sky?.shade??0))
    c.save()
    c.setTransform(width/800,0,0,height/450,0,0)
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
      const speed=34+skyHash(71,i)*46
      const run=t*speed*(.8+.3*drive)+skyHash(73,i)*900
      const x=run%900-50,lap=Math.floor(run/900)
      const y=90+skyHash(79+i,lap)*330+Math.sin(t*1.4+i*2.3)*14+(x/800)*40*(skyHash(83,i)-.5)
      const size=5+skyHash(89,i)*8
      c.save()
      c.translate(x,y-7)
      c.rotate(t*(1.2+skyHash(97,i)*2)+i)
      c.scale(1,.35+.65*Math.abs(Math.sin(t*2.2+i*1.7)))
      c.drawImage(atlas,(i%6)*192,192,192,192,-size*1.5,-size*2,size*3,size*3)
      c.restore()
    }
    c.restore()
  }
}
