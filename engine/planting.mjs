import {coastalWeather} from '../study/weather.js'
import {windDrive} from './weather.mjs'
import {plate} from '../study/layers.js'

// Planted clumps on the approved Fold, in its native 1672 x 941 coordinates:
// [atlas cell, root x, root y, height, stiffness 0-1 (reeds give, shrubs resist), flowering].
export const coastPlanting=[
  // Cattails and plumes rooted on the lower edges of the estuary islands.
  [1,72,455,40,.15],[2,150,456,30,.15],[0,34,592,46,.15],[2,170,592,32,.1],
  [1,122,668,52,.15],[3,216,672,42,.1],[0,286,664,42,.15],[2,306,566,34,.1],[0,22,728,60,.15],
  // Shrubs on the banks below the mill road and beside the cottage.
  [5,372,608,38,.8],[8,338,570,28,.75],[6,562,670,44,.85],[4,612,694,44,.7,true],
  [7,742,880,56,.5,true],[9,806,894,46,.6,true],[5,1356,692,56,.8],[6,780,724,40,.85]
]

export function plantingPainter(atlas,plants=coastPlanting){
  const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  const probe=plate(1,1)
  let tinted,key
  // Each clump takes on the colour of the ground it stands in, sampled from the
  // seasonal plate, so frost, autumn and spring carry over without new artwork.
  function tint(base){
    const sx=base.width/1672,sy=base.height/941
    return plants.map(([cell,x,y,h])=>{
      probe.clearRect(0,0,1,1)
      probe.drawImage(base,(x-h*.6)*sx,(y-h*.35)*sy,h*1.2*sx,h*.45*sy,0,0,1,1)
      const [r,g,b]=probe.getImageData(0,0,1,1).data
      const w=Math.ceil(h*1.2),g2=plate(w*2,h*2)
      g2.drawImage(atlas,cell*192,0,192,160,0,0,w*2,h*2)
      g2.globalCompositeOperation='source-atop'
      g2.globalAlpha=y<600?.3:.18            // farther clumps sit deeper in the air
      g2.fillStyle=`rgb(${r},${g},${b})`
      g2.fillRect(0,0,w*2,h*2)
      return {image:g2.canvas,w,pale:(r+g+b)/3>170&&Math.max(r,g,b)-Math.min(r,g,b)<30}
    })
  }
  return (c,base,scene,season)=>{
    if(season!==key||!tinted){tinted=tint(base);key=season}
    const t=still?0:scene.seconds
    const gust=still?0:coastalWeather(t).strength*windDrive(scene.environment?.weather)
    c.save()
    c.scale(800/1672,450/941)
    for(let i=0;i<plants.length;i++){
      const [cell,x,y,h,stiff,flower]=plants[i],{image,w,pale}=tinted[i]
      // The round shrubs sat on top of the painted banks like pads; only the
      // reeds, which grow out of the water's edge, are still planted.
      if(cell>3)continue
      if(flower&&pale)continue                // under snow the flowers are gone
      // Root-anchored: the offset grows with height, so the base never slides.
      const sway=still?0:h*(.16-.12*stiff)*(.45*gust+(.35+.65*gust)*Math.sin(t*(1.15+stiff)+i*2.1+x*.01)*.55)
      const bands=6
      for(let b=0;b<bands;b++){
        const u=1-(b+.5)/bands,row=image.height/bands
        c.drawImage(image,0,b*row,image.width,row,x-w/2+sway*u*u,y-h+b*h/bands,w,h/bands+.6)
      }
    }
    c.restore()
  }
}
