// Centres and extents in each painting's own coordinates. Keep the water
// between stationary shelves, below the actors and inside the woven border.
export function waterPainter(atlas){
  const counts=[16,16,12,16,11,12,12]
  const periods=[6.4,4.9,5.8,7.7,10.6,1.91,1.33]
  const patches={
    cloth:[
      [0,77,210,83,9],[0,150,218,88,10],[0,99,226,116,10],
      [0,57,249,46,11],[0,110,243,69,11],[0,78,264,85,13],
      [1,208,226,45,5],[1,278,234,74,6],[1,69,295,67,7],
      [2,152,301,89,8],[2,79,326,81,9],
      [6,825,230,21,10],[6,721,271,25,11],[6,838,241,10,8]
    ],
    coast:[
      [0,51,216,105,14],[0,167,211,115,12],[0,111,230,66,13],
      [0,24,241,54,12],[0,207,241,80,10],[0,309,248,115,11],
      [0,122,257,90,15],[0,35,278,95,17],[0,127,282,99,17],
      [0,66,295,131,15],[1,275,237,61,7],[1,424,251,102,8],
      [1,52,311,99,12],[1,194,324,74,10],[1,129,337,122,10],
      [2,77,352,70,8],[2,215,351,91,9],[2,169,378,115,12],
      [2,57,398,96,11],
      [6,1217,240,26,13],[6,1238,256,20,14],[6,1102,281,15,9],
      [6,1055,305,36,16],[5,1050,321,42,9]
    ],
    puddle:[[4,698,418,42,12],[4,724,424,51,15],[4,770,407,62,20],
      [4,780,423,56,15],[4,739,412,45,13]],
    creek:[[5,1043,438,28,6],[5,1005,455,26,13],[5,1014,464,21,8],
      [5,989,482,36,14],[5,994,492,29,7],[5,1026,505,29,12],
      [6,1054,532,32,20],[6,1077,533,30,17],[2,1060,545,95,10]],
    pond:[[4,942,616,114,79],[3,1058,605,113,101],[3,1075,677,94,82],
      [4,1167,653,123,127],[4,1281,603,128,86],[4,1344,694,133,96],
      [3,1433,626,87,91],[3,1478,689,115,76],[4,1551,619,101,91],
      [4,995,694,124,57],[4,1137,744,99,61]]
  }
  const strength={cloth:.53,coast:.84,puddle:.54,pond:.64,creek:.72}
  return (c,t,name,runs)=>{
    c.save()
    const opacity=c.globalAlpha*strength[name]
    function stamp(row,x,y,w,h,i,gain=1){
      const n=counts[row], phase=i*2.39+row
      const p=t/(periods[row]*(1+.17*Math.sin(phase)))+phase
      const frame=(p-Math.floor(p))*n, a=Math.floor(frame), f=frame-a
      const angle=p*Math.PI*2
      const drift=Math.sin(angle+.36*Math.sin(.73*t+phase))
      const left=x-w/2+w*.055*drift
      if(row===0)h*=1.42
      if(row===1)h*=1.28
      const lift=row===2?.16:row===0?.13:.064
      const top=y-h/2+h*lift*Math.sin(angle-1.3)
      // Fade the spent foam before a fresh crest rises.
      const alpha=gain*opacity*(row===1?Math.sin(Math.PI*frame/n)**2:1)
      c.globalAlpha=alpha*(1-f)
      c.drawImage(atlas,a*96,row*64,96,64,left,top,w,h)
      c.globalAlpha=alpha*f
      c.drawImage(atlas,((a+1)%n)*96,row*64,96,64,left,top,w,h)
    }
    patches[name].forEach(([row,x,y,w,h],i)=>{
      if(row<5)return stamp(row,x,y,w,h,i)
      // Two overlapping streams descend past each lip. Reset at zero opacity.
      for(let j=0;j<2;j++){
        const q=t*(.74+.12*Math.sin(i))+i*.37+j*.5
        const v=q-Math.floor(q)
        stamp(row,x,y+(v-.5)*h*.36,w,h*.93,i+13*j,Math.sin(Math.PI*v)**2)
      }
    })
    runs?.forEach(([x,y,X,Y],i)=>{
      if(Math.abs(X-x)<16)return
      const progress=t/(4.2+.85*Math.cos(i))+i*.381
      const v=progress-Math.floor(progress),u=.25+.5*v
      stamp(4,x+(X-x)*u,y+(Y-y)*u,Math.abs(X-x)*.78,name==='cloth'?6:10,i+37,Math.sin(Math.PI*v)**2)
    })
    if(name==='puddle'){
      for(let i=0;i<2;i++){
        const cycle=t/(i?11.7:8.3)+i*.41
        const u=(cycle-Math.floor(cycle))*3
        if(u>=1)continue
        c.globalAlpha=opacity*.62*Math.sin(Math.PI*u)**2
        c.strokeStyle='#eedab0'
        c.lineWidth=.45
        c.beginPath()
        c.ellipse((i?771:714)+6*Math.sin(Math.floor(cycle)*5),i?408:419,1+12*u,.3+2.6*u,0,0,Math.PI*2)
        c.stroke()
      }
    }
    c.restore()
  }
}
