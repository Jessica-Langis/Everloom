import {woodlandWater,shedding} from './woodwater.mjs'
import {understory} from './understory.mjs'
// Native coordinates. Only the transparent specimens rotate about their attachments.
export const grove={
  id:'G',version:1,size:[1671,941],base:'hollow.png',atlas:'botany.png',
  // atlas cell, source pivot within cell, world attachment, scale, maximum radians
  plants:{
    fern:[0,165,565,231,875,.218,.024],
    twig:[1,365,37,938,94,.122,.032],
    seedling:[2,315,552,592,772,.119,.014],
    brackets:[3,315,290,1167,449,.061,0]
  },
  stream:'M1041 418L1061 432L995 452L1011 466L974 486L1050 518L1061 542',
  pool:'M818 585Q1060 542 1470 570L1590 604L1512 681L1330 781L1192 764L943 688Z',
  // Wildlife slots clip the caller's painting, including any contact shadow.
  slots:{
    deer:'M970 332H1122L1094 387L1082 402L1053 405L1026 402L1009 391Z',
    nest:'M272 155L297 149Q318 181 287 202L269 194Z',
    squirrel:'M178 257L360 53L420 0H830V120L541 201L443 267L412 385L487 465L784 573L822 687L341 600Z',
    owl:'M500 134H1671V548H493L426 454L417 371L441 307L457 250Z',
    frog:'M830 598H1210V688L902 692L900 714H830Z',
    butterfly:'M420 496H775V749H420Z',
    dragonfly:'M690 488H1671V735H828L804 666L769 632L748 621L711 612L690 591Z'
  }
}

export function grovePainter(c,base,atlas,paintWater,grass){
  const water=woodlandWater(base,paintWater)
  const stream=new Path2D(grove.stream),pool=new Path2D(grove.pool)
  const slots=Object.fromEntries(Object.entries(grove.slots).map(([k,v])=>[k,new Path2D(v)]))
  function animal(name,actors){
    if(!actors[name])return
    c.save()
    c.clip(slots[name])
    actors[name](c)
    c.restore()
  }
  function plant(name,amount,angle){
    if(!amount)return
    const [cell,u,v,x,y,s,limit]=grove.plants[name]
    c.save()
    c.translate(x,y)
    c.rotate(limit*Math.max(-1,Math.min(1,angle)))
    c.scale(s*amount,s*amount)
    c.drawImage(atlas,cell%2*627,Math.floor(cell/2)*627,627,627,-u,-v,627,627)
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
      understory(c,atlas,t,weather,only)
      if(!only)grass?.(c,t,base.width,base.height,scene)
      if(!only||only==='fall')shedding(c,t,seed,scene?.environment)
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
      c.ellipse(1060,569,57*ripple,8*ripple,0,0,2*Math.PI)
      c.stroke()
      c.restore()
    }
    for(const name of ['nest','owl','squirrel','frog','dragonfly','butterfly'])animal(name,actors)
    if(!hide.includes('brackets'))plant('brackets',decay,0)
    if(!hide.includes('seedling'))plant('seedling',growth,ferns*.5)
    if(!hide.includes('fern'))plant('fern',1,ferns)
    if(!hide.includes('twig'))plant('twig',1,leaves)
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
