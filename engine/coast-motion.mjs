import {shoreWheel} from './hearth.mjs'
import {rimWear} from './historical-art.mjs'
import {westernWheel} from './valley-motion.mjs'
import {shipPainter} from './sea-motion.mjs'
import {mistBrush} from './canopy.mjs'
import {coastalWeather} from '../study/weather.js'
import {heronPose,rampCoast,holdCoast} from './heron.mjs'
import {plate} from '../study/layers.js'

// All paths use the approved Fold's native 1672 x 941 coordinates.
const tauCoast=Math.PI*2
export function coastMotion(source,paintWater,atlas,wood,face){
  const {sin,cos,PI}=Math
  const path=s=>new Path2D(s)
  // Extract once, keeping the source texels and registration point.
  function cut(x,y,w,h,outline){
    const g=plate(w,h)
    g.translate(-x,-y)
    g.clip(path(outline))
    g.drawImage(source,0,0)
    return (c,dx=0,dy=0)=>c.drawImage(g.canvas,x+dx,y+dy)
  }
  function repair(c,outline,dx,dy=0){
    c.save()
    c.clip(outline)
    c.drawImage(source,dx,dy)
    c.restore()
  }
  function ink(c,color,width){
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke()
  }
  const body=cut(72,692,34,36,'M74 726 Q80 706 91 698 Q97 692 102 696 Q107 701 94 717 L94 720 L90 718 L82 720Z')
  const head=cut(99,673,23,11,'M100 678 Q103 671 110 677 L120 682 L111 680 Q106 678 103 681Z')
  const birdHole=path('M72 728 Q78 704 92 695 L100 693 Q102 690 98 682 Q97 670 109 674 L122 682 L106 682 Q111 696 103 705 L96 718 L95 733 H92 L92 720 H91 L89 732 H86 L88 720Z')
  const mirrorHole=path('M72 749 L91 755 L88 745 H97 L98 759 L107 775 L106 795 L100 795 L98 779 L83 775Z')
  function bird(c,t){
    const p=heronPose(t)
    repair(c,birdHole,-43)
    repair(c,mirrorHole,34)
    const hx=104+4*p.reach+17*p.dip+2*p.watch
    const hy=677-5*p.reach+19*p.dip+4*p.watch
    function plumage(){
      c.save()
      c.translate(p.x,p.y)
      body(c)
      c.beginPath()
      c.moveTo(99,701)
      c.bezierCurveTo(111+4*p.dip,692+8*p.dip,hx-10+5*p.reach,hy+5,hx,hy)
      ink(c,'#886f58',5)
      ink(c,'#d7c6ad',3.9)
      ink(c,'#fff0d2',1.6)
      c.translate(hx,hy)
      c.rotate(.46*p.watch+.59*p.dip-.19*p.reach)
      head(c,-104,-677)
      c.fillStyle='#483123'
      c.fillRect(2,-.55,1,1)
      c.restore()
    }
    c.save()
    c.globalAlpha*=.47
    c.translate(1.2*sin(t*1.7),745+727*.88)
    c.scale(1,-.88)
    plumage()
    c.restore()
    for(const [x,step,lift] of [[93,p.a,p.liftA],[89,p.b,p.liftB]]){
      const toe=x+5*step
      c.beginPath()
      c.moveTo(x+p.x,715+p.y)
      c.lineTo(x+p.x-1-2*lift,723-1.4*lift)
      c.lineTo(toe,733-4*lift)
      c.lineTo(toe+2,733-4*lift)
      ink(c,'#453f32',1.45)
      if(lift>.02){
        c.beginPath()
        c.ellipse(toe,734,2+5*lift,1.2*lift,0,0,PI)
        ink(c,'rgba(255,235,192,.53)',.8)
      }
    }
    plumage()
  }

  // Thin interrupted highlights follow surveyed flow lines. Endpoints fade
  // before each stroke reaches a bank or the next rock shelf.
  // Downstream runs. The last value limits the spread of ripples
  // between reeds, at the bridge piers and along the exposed sandbars.
  const rivers=[
    [268,744,171,739,15],[298,722,164,716,17],[235,705,126,694,11],
    [183,690,111,685,9],[87,683,22,678,7],[70,666,10,658,7],
    [4,633,49,628,9],[9,589,80,582,8],[111,579,246,573,9],
    [206,570,293,564,8],[273,557,316,551,9],[272,541,321,542,8],
    [315,530,343,521,9],[365,502,331,511,9],[365,490,335,497,6],
    [344,517,237,523,9],[305,510,199,510,8],[245,518,140,514,7],
    [190,510,123,506,6],[120,502,44,489,6],[86,476,10,469,7],
    [6,457,45,454,5],[119,450,166,442,6],[139,436,193,433,6],
    [180,427,109,415,6],[141,418,57,405,6],[23,402,106,394,6],
    [87,397,169,385,6],[144,382,239,368,7],[251,366,138,364,5],
    [128,415,84,409,5]]
  const falls=[
    [1244,223,1217,227],[1216,235,1213,244],[1223,236,1220,245],
    [1213,246,1231,251],[1230,251,1236,261],[1240,251,1244,260],
    [1250,263,1208,267],[1207,270,1171,276],[1101,278,1106,284],
    [1103,286,1073,291],[1063,300,1059,310],[1070,301,1067,310],
    [1045,302,1041,309],[1057,312,1085,317],[1081,318,1040,329],
    [1059,325,1012,339],[1031,337,1008,339]]
  const sea=[[6,217,116,219],[148,209,203,210],[15,231,128,232],[92,253,188,252],
    [12,271,102,271],[23,297,139,298],[7,309,87,311],[131,277,178,276],
    [174,240,274,240],[279,242,340,243],[362,246,435,250],[416,252,479,254],
    [82,314,107,312],[154,312,183,315],[12,336,112,336],[115,338,213,341]]
  function currents(c,t,lines,kind){
    lines.forEach(([x,y,X,Y],i)=>{
      const vertical=Math.abs(Y-y)>5 && Math.abs(X-x)<13
      const surf=kind==='sea' && i>=8
      const speed=vertical?.89:kind==='falls'?.4:surf?.083:kind==='river'?.16:.072
      const phase=t*speed*(1+.29*sin(x))+i*.617
      const count=vertical?3:2
      for(let k=0;k<count;k++){
        const u=(phase+k/count)%1
        const glow=sin(PI*u)**2
        const start=u*.76, end=start+.18+.055*cos(i+u*4)
        const j=k*1.7+.7*sin(x+t*.83)
        c.beginPath()
        c.moveTo(x+(X-x)*start+(vertical?j:0),y+(Y-y)*start+(vertical?0:j))
        c.quadraticCurveTo(x+(X-x)*(start+.09),y+(Y-y)*(start+.09)+j-.85,
          x+(X-x)*end+(vertical?j:0),y+(Y-y)*end+(vertical?0:j))
        c.save()
        c.globalAlpha*=glow*(vertical?.54:surf?.55:.33)
        ink(c,k && !surf && !vertical?'#435e70':'#fff2d6',surf?1.45:vertical?1.24:.93)
        c.restore()
      }
    })
  }

  // The bridge hides the bottom of the wheel. Rotate in its own plane.
  const wheelFace=new Path2D()
  wheelFace.ellipse(460,435,17.8,29,0,0,tauCoast)
  const paddles=path('M424 447 Q422 414 447 405 Q432 422 437 453Z')
  let millShare=1,millScene
  function mill(c,t){
    if(millShare<.999)millFace(c,0)
    if(millShare>.001){
      c.save()
      if(millShare<.999)c.globalAlpha*=millShare
      millFace(c,t)
      c.restore()
    }
  }
  function millFace(c,t){
    const angle=t*.34+.17*sin(t*.27)
    c.save()
    c.clip(path("M430 390 H485 V460 L430 450Z"))
    c.clip(wheelFace)
    c.translate(460,435)
    // Turn in the wheel's own plane, then project into the painted oval. The
    // face is the same even timber wheel the Panorama shows.
    c.scale(17.8,29)
    const parts=westernWheel(face)
    c.save()
    c.rotate(angle)
    if(parts)c.drawImage(parts.face,-1,-1,2,2)
    else c.drawImage(source,442.2,406,35.6,58,-1,-1,2,2)
    rimWear(c,atlas,millScene,'fold.mill')
    c.restore()
    if(parts)c.drawImage(parts.wet,-1,-1,2,2)
    c.restore()
    c.save()
    c.clip(paddles)
    c.fillStyle='#573c28'
    c.fillRect(422,403,29,53)
    if(wood){c.globalAlpha*=.55;c.drawImage(wood,422,403,29,53);c.globalAlpha/=.55}
    for(let i=0;i<20;i++){
      const a=angle+i*PI/10
      if(cos(a)>0)continue
      const x=458+22*cos(a),y=435+32*sin(a)
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(x-13,y-3)
      ink(c,'#281e15',5)
      ink(c,'#ac8350',2.6)
      ink(c,'#dfb77d',.9)
    }
    c.restore()
  }

  const sails=shipPainter(source,'coast')

  const deerHeads=[[1284,307],[1334,301]].map(([x,y],i)=>{
    const shape='M'+(x-8)+' '+(y-10)+' l10 -2 -4 6 4 5 -2 3 -5 -5 0 -4Z'
    const back='M'+(x-1)+' '+(y-2)+' q13 -3 13 3 l-1 3 -10 0Z'
    const outline='M'+(x-10)+' '+(y-12)+' h13 v8 h10 l3 14 -19 1 v-11Z'
    return {x,y,head:cut(x-11,y-12,21,19,shape),body:cut(x-2,y-5,16,10,back),hole:path(outline),i}
  })
  function deer(c,t){
    for(const {x,y,head,body,hole,i} of deerHeads){
      const local=(t+31*i)%(i?67:49)
      const feed=holdCoast(local,5,2.7,14,1.5)+holdCoast(local,26,2,5,2.1)
      const look=holdCoast(local,37,.72,2.7,1.9)
      repair(c,hole,21,-3)
      // A small adjustment of footing, one hoof at a time on the slope.
      const step=(t+54*i)%(i?157:121)
      const dx=-3*holdCoast(step,12,2,71,2)
      c.save()
      c.translate(x,y)
      for(const [j,hip] of [0,9,3,11].entries()){
        const progress=holdCoast(step,12+j*.47,.43,72.7-j*.94,.43)
        const toe=hip+(j===3?2:-1)-3*progress
        c.beginPath()
        c.moveTo(hip+dx,2)
        c.lineTo((hip+dx+toe)/2+(hip>4?.65:-.35),5)
        c.lineTo(toe,9-.1*toe-1.5*sin(PI*progress))
        ink(c,j<2?'#5d391d':'#87502a',1.28)
      }
      c.translate(dx,-.1*dx)
      body(c,-x,-y)
      // Overlap the neck at the shoulder.
      c.fillStyle='#78431f'
      c.beginPath()
      c.ellipse(1,.45,2.4,2.25,0,0,tauCoast)
      c.fill()
      c.rotate(-feed*(1.56+.07*sin(t*2.1))+.13*look)
      head(c,-x,-y)
      c.restore()
    }
  }

  // A single softly bounded bank of painted clouds. No moving land pixels.
  let sky
  function clouds(c,t){
    if(!sky){
      const g=plate(960,197)
      g.filter='blur(9px)'
      g.fill(new Path2D('M-40 -40 H970 L862 88 L699 97 L536 120 L310 147 L-40 176Z'))
      g.filter='none'
      g.globalCompositeOperation='source-in'
      g.drawImage(source,0,0)
      sky=g.canvas
    }
    const drift=11*(1+sin(t*.012-.9+coastalWeather(t).direction*.24))+2*(1+sin(t*.031))
    c.drawImage(sky,-drift,0)
  }

  // Small isolated leaf crowns and luminous tips only. The dark branches
  // and all ground remain on the underlying, untransformed seasonal plate.
  const crowns=[
    [530,378,17],[572,354,21],[615,320,22],[675,278,19],[740,264,16],
    [801,284,15],[535,473,18],[568,445,17],[554,539,12],[784,395,17],
    [947,405,14],[1027,423,11],[1205,393,19],[1259,359,17],[1399,327,21],
    [1471,313,16],[1523,357,19],[1584,411,14],[1634,474,17],[1307,539,14],
    [965,112,15],[1027,56,17],[1182,75,16],[1258,123,19],[1496,104,14],[1602,48,18]
  ]
  const grasses=[[329,841],[464,792],[577,774],[656,754],[801,765],[888,732],
    [1018,735],[1129,707],[1225,682],[1379,657],[1474,644],[1559,622],
    [522,835],[672,823],[814,840],[924,802],[1106,759],[1398,739],[1550,686]]
  const reeds=[[61,613],[99,610],[140,614],[180,621],[234,625],[269,630],
    [316,638],[26,548],[83,546],[152,543],[218,541],[30,710],[131,723]]
  let tips,stamp
  function extract(base,season){
    const places=[...crowns,...grasses.map(p=>[...p,21]),...reeds.map(p=>[...p,14])]
    const g=plate(48*places.length,48)
    places.forEach(([x,y],i)=>g.drawImage(base,x-24,y-24,48,48,i*48,0,48,48))
    const pixels=g.getImageData(0,0,g.canvas.width,48)
    const a=pixels.data
    for(let j=0;j<a.length;j+=4){
      const px=j/4%g.canvas.width, i=Math.floor(px/48)
      const r=places[i][2],u=(px%48-24)/r,v=(Math.floor(j/4/g.canvas.width)-24)/r
      const edge=rampCoast((1-u*u-v*v)*2)
      const leaf=i<crowns.length
      const gold=rampCoast((a[j]-a[j+2]-19)/45)
      const bright=rampCoast((a[j]-(leaf?108:152))/60)
      a[j+3]=255*edge*gold*bright
    }
    g.putImageData(pixels,0,0)
    tips=g.canvas
    stamp=season
  }
  function windPatch(items,start,kind){
    return (c,t,base,season)=>{
      if(!tips || stamp!==season)extract(base,season)
      const front=coastalWeather(t)
      items.forEach(([x,y,r],i)=>{
        const k=start+i
        const wave=t-x/(kind==='grass'?158:230)
        const shelter=kind==='tree' && (y<150 || x>1500)?.42:1
        const gust=.64*front.gust(x*.48)+.36*rampCoast(.5+.5*sin(wave*1.2))
        const lean=shelter*(.15+.85*gust)*(.74+.18*sin(k*9))*
          (.64+.36*sin(t*1.9+k)+.22*sin(t*2.7+k*.3))
        if(lean<.035)return
        c.save()
        c.globalAlpha*=Math.min(1,lean*3)
        const root=r??21
        c.translate(x,y+root)
        c.transform(1,0,-lean*(kind==='tree'?.086:kind==='reed'?.114:.128),1,0,0)
        c.drawImage(tips,k*48,0,48,48,-24,-24-root,48,48)
        c.restore()
      })
    }
  }

  const systems={
    tree:windPatch(crowns,0,'tree'),
    grass:windPatch(grasses,crowns.length,'grass'),
    reed:windPatch(reeds,crowns.length+grasses.length,'reed'),
    clouds, water:(c,t)=>paintWater?.(c,t,'coast',rivers), sails, sea:(c,t)=>{currents(c,t,sea,'sea');headlandSurf(c,t,coastRough(millScene))},
    river:(c,t)=>currents(c,t,rivers,'river'),
    falls:(c,t)=>currents(c,t,falls,'falls'), mill, bird, deer
  }
  return (c,t,base,only,season=0,scene={seconds:t})=>{
    millScene=scene
    millShare=shoreWheel(scene)
    c.save()
    c.scale(800/1672,450/941)
    c.lineCap='round'
    for(const [key,paint] of Object.entries(systems)){
      if(only && only!==key)continue
      c.save()
      if(key==='sails')sails(c,scene)
      else paint(c,t,base,season)
      c.restore()
    }
    c.restore()
  }
}

// Native toe of the cliff and offshore stacks. Inland channels never break.
const impactSites=[[276,239,28],[324,244,36],[383,248,23],[461,253,21],[153,315,18],[102,313,13]]
// 10F.3B.3. Sea state 0-1 from the same wind, storm and rain that rock the ships.
function coastRough(scene){
  const site=scene?.environment?.sites?.[0]
  const wind=Math.min(1.2,site?.wind??scene?.wind??.4)
  return Math.max(0,Math.min(1,(wind-.25)*.85+.5*(scene?.environment?.weather?.storm??0)+.3*(site?.rain??0)))
}
// Weather may strengthen a breaker, but cannot retime the entire elapsed clock.
// Bounded modulation leaves the phase strictly increasing, including on re-entry.
export function headlandCycle(t,i){
  const warp=t-impactSites[i][0]*.012+.95*Math.sin(t*.21+i*2.3)+.7*Math.sin(t*.083+i)
  return warp/(5.8+.38*Math.sin(i*3))+i*.17
}
function headlandSurf(c,t,rough=.4){
  const front=coastalWeather(t)
  c.save()
  c.fillStyle='#fff9df'
  c.strokeStyle='#e7f4f0'
  for(let i=0;i<impactSites.length;i++){
    const [x,y,size]=impactSites[i]
    const cycle=headlandCycle(t,i)
    const round=Math.floor(cycle),lull=Math.sin(round*12.9898+i*78.233)*43758.5453%1
    const quiet=.42+.58*rampCoast((Math.abs(lull)-.3*(1-rough)+.08)/.16)
    const u=cycle-round,force=(.5+.5*rough)*(.68+.22*Math.sin(round*4+i)+.32*front.strength)*quiet
    const run=rampCoast(u/.33),back=rampCoast((u-.34)/.66)
    const toe=x-43*(1-run)-17*back,base=y+6*(1-run)+4*back
    const wash=Math.sin(Math.PI*u)**.8
    for(let j=0;j<3;j++){
      c.globalAlpha=wash*(.53-.12*j)
      c.lineWidth=1.6-j*.38
      c.beginPath()
      for(let k=0;k<=16;k++){
        const v=k/16
        c.lineTo(toe+size*(v-.74)-j*4,base+j*1.7+2*Math.sin(4*v+i)+.7*Math.sin(k*2+t*3)-5*(1-run)*v)
      }
      c.stroke()
    }
    const age=(u-.27)/.54
    if(age<=0||age>=1)continue
    const lift=size*force,fan=rampCoast(age*5)*(1-age)
    c.globalAlpha=.71*fan
    c.drawImage(mistBrush(i%4),x-size*.83+age*15,y-lift*fan*1.47,size*(1.4+age),lift*fan*1.6)
    for(let j=0;j<30;j++){
      const q=age*1.7-(j%7)*.037
      if(q<=0||q>=1)continue
      const h=lift*(.55+.42*Math.sin(j*7.4))
      c.globalAlpha=.87*rampCoast(q*12)*(1-q)
      const dx=Math.cos(j*3.7)*size
      c.fillRect(x+dx*(.25+.45*q)+front.strength*q*9,y-4*h*q*(1-q),1.1+j%3*.48,1.3+2*(1-q))
    }
  }
  c.restore()
}
