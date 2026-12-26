const blades=[[1600,612,66],[1648,615,83],[1330,540,26]]
// 10G.9: dapple pools re-sited onto the litter floor, the fern margin and the meadow bank (they sat on the root and rocks)
const spots=[[500,805,130],[650,850,80],[1085,418,64],[790,868,58],[1495,829,68]]
export function understory(c,atlas,t,weather,only,oak){
  if(!only||only==='wind'){
    c.save()
    for(const [x,y,h] of blades){
      const gust=Math.min(1,weather.gust(x*.48+y*.12))
      for(let i=0;i<7;i++){
        const length=h*(.62+.32*Math.cos(i*1.91+x))
        const lean=(i-3)*h*.17
        const bend=h*gust*(.036+.052*Math.sin(t*(2+.13*i)+y+i))
        const root=x+i*2
        c.beginPath()
        c.moveTo(root,y)
        c.quadraticCurveTo(root+lean*.28,y-length*.86,root+lean+bend,y-length)
        c.quadraticCurveTo(root+lean*.28+2,y-length*.85,root+1.6,y)
        c.fillStyle=['#776231','#a38a47','#524724','#bd9b52'][i%4]
        c.fill()
      }
    }
    c.restore()
  }
  if(!only||only==='light'){
    spots.forEach(([x,y,r],i)=>{
      const wind=Math.min(1,weather.gust(x*.48))
      const cloud=weather.cover(x*.48,y*.48)
      c.save()
      c.translate(x+r*.14*Math.sin(.32*t+i)+4*wind,y+2*Math.cos(.49*t+i))
      c.rotate(.16*Math.cos(i))
      c.scale(1,.27)
      c.globalAlpha=(1-cloud)*(.052+.042*Math.sin(t*(.28+.06*i)+x))
      const g=c.createRadialGradient(0,0,0,0,0,r)
      g.addColorStop(0,'#ffe3a1')
      g.addColorStop(1,'#ffe3a100')
      c.fillStyle=g
      c.fillRect(-r,-r,2*r,2*r)
      c.restore()
    })
  }
}
