// Cell, painted attachment, native size multiplier, resting angle, exposure.
// Attached cutouts only. Shelter varies even across the same tree.
const sprays=[
  [1,652,158,.111,.45,.62],[1,739,120,.104,-.62,.48],
  [1,1138,186,.122,.36,.8],[1,1303,135,.115,-.73,.74],
  [1,1513,146,.09,.64,.52],[1,1627,52,.135,-.15,.75],
  [2,739,350,.093,-.38,.55],[2,779,369,.085,.54,.6],
  [2,1266,387,.093,-.21,.37],[2,1285,362,.073,.64,.39],
  [0,110,836,.156,-.62,.31],[0,168,871,.19,.32,.47],
  [0,342,804,.145,.58,.28],[0,1588,882,.18,-.84,.57],
  [0,1546,854,.134,.17,.42],[0,492,481,.107,-.42,.24]
]
const blades=[[1597,551,66],[1652,562,83],[1304,535,26],[1524,866,101],[1569,840,83]]
const spots=[[555,727,139],[722,755,79],[1034,396,57],[940,792,48],[1495,829,68]]
export function understory(c,atlas,t,weather,only){
  if(!only||only==='wind'){
    sprays.forEach(([cell,x,y,s,rest,exposure],i)=>{
      const gust=Math.min(1,weather.gust(x*.48+y*.12))
      const wave=.73*Math.sin(t*(1.6+.5*Math.sin(i))+i*4)+.27*Math.sin(t*3.7+i)
      const [u,v]=cell===1?[365,37]:cell===2?[315,552]:[165,565]
      c.save()
      c.translate(x,y)
      c.rotate(rest+exposure*gust*(.044*wave+(cell===1?-.023:.023)))
      c.scale(s,s)
      c.drawImage(atlas,cell%2*627,Math.floor(cell/2)*627,627,627,-u,-v,627,627)
      c.restore()
    })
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
