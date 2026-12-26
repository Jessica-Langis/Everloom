import {mistBrush} from './canopy.mjs'
import {coastalWeather} from '../study/weather.js'
// Centres and extents in each painting's own coordinates. Keep the water
// between stationary shelves, below the actors and inside the woven border.
export function waterPainter(atlas){
  const counts=[16,16,12,16,11,12,12]
  const periods=[6.4,4.9,5.8,7.7,10.6,1.91,1.33]
  const patches=waterPatches
  let falls
  // Trace the separated curtains below each rock lip in native pixels.
  const channels='M639 256L646 257L653 329H636Z M678 259L694 261L700 328L673 332Z M1405 316L1410 313L1411 352H1404Z M1416 308L1430 304L1424 355H1413Z M375 529H396L398 553H368Z M411 530L448 526L443 554H400Z'
  const strength={submerged:.88,panorama:.82,kingdom:.93,tournament:.86,horizon:.91,cloth:.53,coast:.84,puddle:.81,pond:.84,creek:.72}
  return (c,t,name,runs,marks=patches[name])=>{
    c.save()
    const front=coastalWeather(t)
    const fetch=name==='pond'||name==='puddle'?.35:1
    const breeze=fetch*(front.strength-.35)
    const opacity=c.globalAlpha*strength[name]*(1+.1*breeze)
    function stamp(row,x,y,w,h,i,gain=1){
      const n=counts[row], phase=i*2.39+row
      const p=(name==='puddle'?t*1.85:name==='pond'?t*1.6:t)/(periods[row]*(1+.17*Math.sin(phase)))+phase
      const frame=(p-Math.floor(p))*n, a=Math.floor(frame), f=frame-a
      const angle=p*Math.PI*2
      const drift=Math.sin(angle+.36*Math.sin(.73*t+phase)+front.direction*fetch)*(1+.22*breeze)
      const left=x-w/2+w*(name==='puddle'||name==='pond'?.115:.055)*drift
      if(row===0)h*=1.57
      if(row===1)h*=1.28
      const lift=row===2?.34:row===0?.13:.064
      const top=y-h/2+h*lift*Math.sin(angle-1.3)+(row===0?h*.24*Math.sin(angle):0)
      // Fade the spent foam before a fresh crest rises.
      const alpha=gain*opacity*(row===1?Math.sin(Math.PI*frame/n)**2:row===0?.5+.5*Math.sin(Math.PI*frame/n)**2:1)
      c.globalAlpha=alpha*(1-f)
      c.drawImage(atlas,a*96,row*64,96,64,left,top,w,h)
      c.globalAlpha=alpha*f
      c.drawImage(atlas,((a+1)%n)*96,row*64,96,64,left,top,w,h)
    }
    marks.forEach(([row,x,y,w,h],i)=>{
      if(name==='cloth' && row===0)return stamp(row,x,y,w,h*1.08,i,1.07)
      if(name==='horizon'){
        // Link the fine foam line to the breaking panel at this distance.
        stamp(row,x,y,w,h,i)
        const phase=i*2.39+row
        const cycle=t/(periods[row]*(1+.17*Math.sin(phase)))+phase
        const u=cycle-Math.floor(cycle)
        const crest=Math.sin(Math.PI*u)**2
        const left=x-w*(.29+.1*u), top=y+h*(u-.5)*.49
        c.strokeStyle='#fff5dc'
        c.globalAlpha=opacity*.81*crest
        c.lineWidth=h*.21
        c.beginPath()
        c.moveTo(left,top)
        c.lineTo(left+w*.29*crest,top-.12)
        c.moveTo(left+w*.34,top)
        c.lineTo(left+w*(.34+.19*crest),top+.08)
        c.stroke()
        return
      }
      if(row<5)return stamp(row,x,y,w,h,i)
      if(name==='kingdom' && row===5){
        falls??=new Path2D(channels)
        c.save()
        c.scale(800/1672,450/941)
        c.clip(falls)
        c.scale(1672/800,941/450)
      }
      // Two overlapping streams descend past each lip. Reset at zero opacity.
      for(let j=0;j<2;j++){
        const q=t*(name==='cloth'?1.2:1)*(.74+.12*Math.sin(i))+i*.37+j*.5
        const v=q-Math.floor(q)
        stamp(row,x,y+(v-.5)*h*.49,w,h*.93,i+13*j,Math.sin(Math.PI*v)**2)
      }
      if(name==='kingdom' && row===5)c.restore()
    })
    runs?.forEach(([x,y,X,Y,spread],i)=>{
      if(spread){
        // Stagger two travelling patches. Each fades before its next bend.
        const span=Math.abs(X-x)
        const swift=name==='cloth' && y<460
        const period=name==='kingdom' ? (y<280?1.8:y<305?2.8:4.3)+.24*Math.sin(i) : swift ? 2.08+span*.018+.27*Math.sin(i*3)
          : (name==='cloth'?3.1:2.7)+span*.022+.44*Math.sin(i*3)
        for(let j=0;j<2;j++){
          const phase=t/period+i*.618+j*.5
          const v=phase-Math.floor(phase)
          const u=.17+.66*v
          const gain=Math.sin(Math.PI*v)**2
          const cx=x+(X-x)*u
          const cy=y+(Y-y)*u+(j-.5)*spread*.28+(name==='kingdom'?.12*spread*Math.sin(t*1.8+i)*gain:0)
          stamp(j?4:3,cx,cy,span*.54,spread,i+17*j,gain)
          // The textile already has broken gold threads along each run.
          if(name==='cloth' || name==='kingdom' || name==='panorama' || name==='tournament')continue
          // Broken highlights and their shaded edges follow the water.
          for(let k=0;k<3;k++){
            const dx=(k-1)*span*.065
            const dy=(k-1)*spread*.23+.46*Math.sin(t*2+i+k)
            const length=Math.min(13,span*.14)*(.75+.25*Math.cos(t*2+k+i))
            c.globalAlpha=opacity*gain*(.65+.21*Math.sin(i+k+t*1.8))
            c.lineWidth=spread>9?1.55:1.15
            c.strokeStyle=k===1?'#405467':'#fff1ce'
            c.beginPath()
            c.moveTo(cx+dx-length/2,cy+dy)
            c.lineTo(cx+dx+length/2,cy+dy+.44*Math.sin(i+t))
            c.stroke()
          }
        }
        return
      }
    })
    if(name==='puddle'){
      // Low wavelets break up the reflected branches between ring events.
      c.lineCap='round'
      for(let i=0;i<24;i++){
        const phase=t/(2.6+.6*Math.cos(i))+i*.618
        const u=phase-Math.floor(phase)
        const x=692+(i*37%100)+6*u
        const y=(x<738?411:402)+(i*13%11)+4*u
        const span=3+5*Math.sin(Math.PI*u)
        c.globalAlpha=opacity*.44*Math.sin(Math.PI*u)**2
        c.lineWidth=.7
        for(let j=0;j<2;j++){
          c.strokeStyle=j?'#e4cfab':'#352617'
          c.beginPath()
          c.moveTo(x,y+j*.8)
          c.lineTo(x+span,y+j*.8+.4*Math.sin(i+t))
          c.stroke()
        }
      }
      for(const [x,y,period,offset] of [[710,418,5.9,0],[772,409,6.7,.41],[749,420,7.8,.76]]){
        const cycle=t/period+offset
        const centre=x+4*Math.sin(Math.floor(cycle)*5)
        for(let j=0;j<2;j++){
          const u=((cycle-Math.floor(cycle))*period-j*.48)/3.3
          if(u<=0||u>=1)continue
          c.globalAlpha=opacity*(j?.43:.72)*Math.sin(Math.PI*u)**2
          c.lineWidth=.62
          c.strokeStyle='#f2dfbc'
          c.beginPath()
          c.ellipse(centre,y,1+18*u,.3+4*u,0,.35+j,6.1+j)
          c.stroke()
        }
      }
    }
    c.restore()
  }
}

export const waterPatches={
    // Shoreline contact points for rain rings, mist and night glints.
    oceanShoreline:[[1,330,160,24,8],[3,452,152,26,7],[1,565,208,63,16],[3,690,182,30,9],
      [4,318,262,24,11],[3,452,296,36,14],[1,350,372,32,13],[4,640,300,32,13],
      [3,690,356,36,15],[1,470,424,40,16],[4,250,338,24,10]],
    springShoreline:[[3,330,170,30,7],[3,480,158,33,7],[4,636,152,40,9],[3,280,232,28,11],
      [4,430,214,36,12],[3,640,226,33,12],[4,352,296,32,14],[3,556,306,43,15],
      [4,700,338,30,14],[3,420,388,34,16],[4,590,388,29,15]],
    panorama:[[6,220,255,12,4],[4,197,262,26,4],[0,48,150,75,6],[1,57,183,45,4],[3,105,276,70,6],[3,73,336,86,7],
      [5,479,189,11,9],[5,546,154,10,6],[3,967,230,35,4],[3,1061,285,52,6],
      [3,1104,302,81,9],[3,1031,331,90,7],[3,1092,322,74,6]],
    kingdom:[[6,186,267,22,5],[5,308,139,5,27],[5,328,140,10,32],[5,673.5,159,4,18],[5,680,157,7,24],[5,184,258,10,9],[5,204,258,16,9],[3,217,277,56,5],
      [3,388,321,85,6],[3,491,313,116,9],[3,529,335,122,8],[3,620,353,81,8],
      [4,451,312,65,5],[4,514,319,31,3],[4,578,320,29,4],
      [3,545,343,62,6],[4,499,346,47,4],[4,639,355,34,3],
      [6,531,374,19,4],[6,562,380,24,5],[6,593,382,23,4],
      [6,621,387,28,4],[4,653,388,19,3],
      // 10G.12 whitewater of the acrylic repaint: its foam is broader than the
      // original's, so foam stamps follow the painted white (kept left of the
      // rock at x 660-713) and the lip and plunge below it.
      [6,508,358,26,6],[6,531,364,30,6],[6,556,366,28,6],[6,573,374,34,8],[6,592,381,38,9],
      [6,617,382,36,9],[6,638,386,30,8],[6,606,392,40,8],[6,630,395,34,7],[6,562,386,32,7],
      [6,652,399,30,6],[6,680,401,34,6],[3,586,372,60,8],[3,628,392,70,9]],
    tournament:[[6,171,237,13,4],[4,180,240,18,3],[3,175,243,53,4],[3,270,226,66,3]],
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
    // Distant sea through the gate. Centres avoid stacks and headlands.
    horizon:[[1,155,156,6,1.4],[1,180,157,8,1.6],[1,166,160,9,2],
      [1,183,163,9,2],[1,211,167,10,2.2],[1,197,169,11,2.3],
      [1,224,171,14,2.5],[1,233,174,10,2.6],[1,211,175,13,2.7],
      [1,256,179,14,2.8],[1,229,181,15,3],[1,218,184,12,3]],
    puddle:[[4,698,418,42,12],[3,723,421,48,15],[3,770,407,62,20],
      [4,780,423,56,15],[4,739,412,45,13]],
    // Ancient Grove (native pixels): the upstream lip, the five curtains and the foam below them,
    // then calm and sun-column panels spread over the pool (re-registered to the 10G.8 repaint).
    creek:[[5,1135,468,60,9],[5,1210,470,80,9],
      [6,1146,538,14,98],[6,1166,540,34,102],[6,1226,538,52,112],[6,1275,538,32,98],[6,1296,534,12,90],
      [2,1210,597,210,16]],
    pond:[[4,780,650,120,70],[3,890,632,100,64],[4,985,652,130,80],[3,1095,644,115,80],
      [4,1185,702,150,112],[3,1285,642,110,70],[4,1360,692,140,100],[3,1455,642,110,70],
      [4,1545,692,120,80],[4,985,722,110,40],[3,1150,742,90,44],[4,1265,746,120,44],
      [3,1625,644,90,62],[4,860,666,100,40]]
  }

// Reuse surveyed channels for rain contact. No impacts on waterfall faces.
export function waterWeather(c,s,name,site){
  const rain=site?.rain??s.rain,wet=site?.damp??s.damp,mist=site?.mist??0
  if(!(rain||wet||mist>.08))return
  const marks=waterPatches[name],t=s.seconds
  c.save()
  c.lineWidth=name==='coast'?.93:.5
  c.strokeStyle=s.sky?.amber>.35?'#ffde96':'#e3f3f4'
  for(let i=0;i<marks.length;i++){
    const [row,x,y,w,h]=marks[i]
    if(row>=5||w<17)continue
    if(mist>.08&&w>=60){
      c.globalAlpha=.29*mist
      c.drawImage(mistBrush(i%4),x-w*.7+w*.18*Math.sin(.19*t+i),y-h*1.3,w*1.4,h*1.6)
    }
    for(let j=0;j<4;j++){
      const tick=t*(.82+j*.19)+i*.71+j*.382,age=tick%1
      const px=x+w*.36*Math.sin(Math.floor(tick)*31+i*8+j)
      const py=y+h*.27*Math.cos(Math.floor(tick)*13+j*7)
      const r=Math.min(h*.76,w*.12)*Math.sqrt(age)
      c.globalAlpha=(1-age)*(.65*rain+.095*wet)
      c.beginPath()
      c.ellipse(px,py,r,r*.23,0,0,Math.PI*2)
      c.stroke()
    }
  }
  c.restore()
}
