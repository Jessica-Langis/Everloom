// Cell, painted attachment, native size multiplier, resting angle, exposure.
// Attached cutouts only. Shelter varies even across the same tree.
const sprays=[
  [1,652,150,.25,.36,.62],[1,739,114,.23,-.3,.48],
  [5,1138,186,.2,.3,.8],[1,1303,135,.23,-.34,.74],
  [5,1513,146,.19,.38,.52],[1,1627,52,.24,-.15,.75]
]
// 10G.9: ground ferns and the four bank sprays (painted undergrowth, rocks) were removed;
// the last two grass blades sat on painted ferns.
const blades=[[1600,612,66],[1648,615,83],[1330,540,26]]
// 10G.9: dapple pools re-sited onto the litter floor, the fern margin and the meadow bank (they sat on the root and rocks)
const spots=[[500,805,130],[650,850,80],[1085,418,64],[790,868,58],[1495,829,68]]
// Seasonal sprays (10G.9): the oak sprays follow the same oak cycle as the canopy crowns (engine/environment.mjs
// oak.bud / gold / bare). Tinted copies of the two spray cells are rebuilt only when the season key changes.
const seasonal={key:'',atlas:null}
export function sprayAtlas(atlas,oak){
  if(!oak)return atlas
  // A summer baseline of .32 warms the green material toward the golden painted leaves it hangs among.
  const bud=Math.round(oak.bud*40)/40,gold=Math.round((.32+.68*oak.gold)*40)/40
  const key=bud+'/'+gold
  if(seasonal.key!==key||seasonal.src!==atlas){
    const tile=document.createElement('canvas')
    tile.width=atlas.width
    tile.height=atlas.height
    const g=tile.getContext('2d',{willReadFrequently:true})
    g.drawImage(atlas,0,0)
    for(const [cx,cy] of [[627,0],[627,1254]]){
      const px=g.getImageData(cx,cy,627,627),a=px.data
      for(let p=0;p<a.length;p+=4){
        a[p]=Math.min(255,a[p]*(1+.62*gold+.1*bud))
        a[p+1]=a[p+1]*(1-.1*gold+.08*bud)
        a[p+2]=a[p+2]*(1-.34*gold)
      }
      g.putImageData(px,cx,cy)
    }
    seasonal.key=key;seasonal.src=atlas;seasonal.atlas=tile
  }
  return seasonal.atlas
}
export function understory(c,atlas,t,weather,only,oak){
  if(!only||only==='wind'){
    sprays.forEach(([cell,x,y,s,rest,exposure],i)=>{
      const gust=Math.min(1,weather.gust(x*.48+y*.12))
      const wave=.73*Math.sin(t*(1.6+.5*Math.sin(i))+i*4)+.27*Math.sin(t*3.7+i)
      const [u,v]=cell===1?[23,35]:cell===5?[290,393]:[315,552]
      c.save()
      c.translate(x,y)
      if(cell===1||cell===5)c.globalAlpha*=1-.94*(oak?.bare??0)
      c.rotate(rest+exposure*gust*(.044*wave+(cell===1?-.023:.023)))
      c.scale(s,s)
      c.drawImage(cell===1||cell===5?sprayAtlas(atlas,oak):atlas,cell%2*627,Math.floor(cell/2)*627,627,627,-u,-v,627,627)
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
