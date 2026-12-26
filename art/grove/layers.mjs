import {woodlandWater,shedding} from './woodwater.mjs'
import {understory,sprayAtlas} from './understory.mjs'
// Native coordinates. Only the transparent specimens rotate about their attachments.
export const grove={
  id:'G',version:2,size:[1671,941],base:'hollow.png',atlas:'botany_impasto.png',
  // atlas cell, source pivot within cell, world attachment, scale, maximum radians
  plants:{
    // 10G.9: the animated fern was removed (the painting carries the same ferns); twig and seedling are impasto oak materials.
    twig:[1,23,35,938,94,.19,.032],
    seedling:[2,315,552,592,772,.125,.014],
    brackets:[3,315,290,1400,395,.061,0]
  },
  stream:'M1148 490L1150 584M1176 488L1182 592M1205 482L1212 595M1228 484L1236 596M1268 490L1272 584',
  pool:'M665 600L870 594L1100 604L1310 606L1470 612L1560 632L1671 652V740L1560 754L1490 766L1380 760L1290 764L1200 772L1130 748L1100 738L1030 738L1000 752L950 745L920 727L800 703L670 683Z',
  // Wildlife slots clip the caller's painting, including any contact shadow.
  slots:{
    deer:'M870 368H1120L1105 425L1080 442L1040 446L990 446L930 446L880 436Z',
    nest:'M402 188L440 184Q462 206 446 230L412 234L400 212Z',
    squirrel:'M470 20H900V130L470 170ZM160 440H800V790H160Z',
    owl:'M520 100H1671V700H640L585 650L540 590L515 500L505 400L510 300L525 200Z',
    frog:'M790 600H1210V740L960 748L930 752L790 735Z',
    butterfly:'M420 600H800V860H420Z',
    dragonfly:'M650 500H1671V760H960L900 730L800 705L650 690Z'
  }
}

export function grovePainter(c,base,atlas,paintWater,grass){
  const water=woodlandWater(base,paintWater,atlas)
  const stream=new Path2D(grove.stream),pool=new Path2D(grove.pool)
  const slots=Object.fromEntries(Object.entries(grove.slots).map(([k,v])=>[k,new Path2D(v)]))
  function animal(name,actors){
    if(!actors[name])return
    c.save()
    c.clip(slots[name])
    actors[name](c)
    c.restore()
  }
  function plant(name,amount,angle,oak){
    if(!amount)return
    const [cell,u,v,x,y,s,limit]=grove.plants[name]
    c.save()
    if(name==='twig')c.globalAlpha*=1-.94*(oak?.bare??0)
    // The leaves sit back into the shade of the painted crown.
    if(name==='twig')c.filter='brightness(.8) saturate(.82)'
    c.translate(x,y)
    c.rotate(limit*Math.max(-1,Math.min(1,angle)))
    c.scale(s*amount,s*amount)
    c.drawImage(name==='twig'?sprayAtlas(atlas,oak):atlas,cell%2*627,Math.floor(cell/2)*627,627,627,-u,-v,627,627)
    c.restore()
  }
  return ({ferns=0,leaves=0,growth=1,decay=1,light=0,current=0,ripple=0,
    environment,scene,canopy,actors={},hide=[]}={})=>{
    c.drawImage(base,0,0)
    animal('deer',actors)
    if(environment){
      const {t,weather,seed,only}=environment
      if(!only)canopy?.(c,scene,base.width,base.height)
      water(c,t,Math.min(1,weather.gust(566)),only)
      understory(c,atlas,t,weather,only,scene?.environment?.oak)
      if(!only)grass?.(c,t,base.width,base.height,scene)
      if(!only||only==='fall')shedding(c,t,seed,scene?.environment,atlas)
    }
    if(current){
      c.save()
      c.strokeStyle='#ffefd4'
      c.lineCap='round'
      for(let i=0;i<4;i++){
        c.lineWidth=1.15+i*.17
        c.setLineDash([2+i,43+i*4])
        c.lineDashOffset=-current*(.83+i*.15)-i*13
        c.globalAlpha=.41+.13*Math.sin(current*.13+i)
        c.stroke(stream)
      }
      c.restore()
    }
    if(ripple>0 && ripple<1){
      c.save()
      c.clip(pool)
      c.strokeStyle='#f1cf87'
      c.globalAlpha=.45*Math.sin(Math.PI*ripple)
      c.beginPath()
      c.ellipse(1215,614,90*ripple,12*ripple,0,0,2*Math.PI)
      c.stroke()
      c.restore()
    }
    for(const name of ['nest','owl','squirrel','frog','dragonfly','butterfly'])animal(name,actors)
    if(!hide.includes('brackets'))plant('brackets',decay,0)
    if(!hide.includes('twig'))plant('twig',1,leaves,scene?.environment?.oak)
    if(light){
      c.save()
      c.translate(561+light*14,728)
      c.rotate(.21)
      c.scale(1,.23)
      const shade=c.createRadialGradient(0,0,0,0,0,236)
      shade.addColorStop(0,'#282618')
      shade.addColorStop(1,'#28261800')
      c.globalAlpha=.23*Math.abs(light)
      c.fillStyle=shade
      c.fillRect(-236,-236,472,472)
      c.restore()
    }
  }
}
