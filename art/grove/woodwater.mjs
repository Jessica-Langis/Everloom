// Native coordinates. All movement is overlaid on a fixed plate.
// Keep the bends separate so a stroke never cuts across a stone.
const channels=[
  // upstream lip, then the five curtains (dy>7 reads as a drop) and the foam line at their feet
  [1112,466,1150,469],[1160,468,1210,471],[1216,471,1262,468],
  [1146,490,1149,580],[1166,492,1173,590],[1182,488,1190,594],[1210,484,1214,596],
  [1226,486,1232,596],[1262,492,1268,586],[1276,490,1280,582],[1294,488,1296,578],
  [1110,598,1152,601],[1172,599,1232,603],[1242,599,1292,597]
]
const fract=x=>x-Math.floor(x)
const noise=n=>fract(Math.sin(n*17.89+1.2)*43217.19)
const pulse=u=>Math.sin(Math.PI*u)**2

function glint(c,x,y,dx,dy,width,alpha,color){
  c.globalAlpha=alpha
  c.strokeStyle=color
  c.lineWidth=width
  c.beginPath()
  c.moveTo(x,y)
  c.quadraticCurveTo(x+dx*.53,y+dy*.56+width*.48,x+dx,y+dy)
  c.stroke()
}

function brook(c,t){
  c.lineCap='round'
  for(let i=0;i<channels.length;i++){
    const [x,y,X,Y]=channels[i],dx=X-x,dy=Y-y
    const drop=dy>7
    const phase=t*(drop?.83:.36)*(1+.21*Math.sin(i*7))+i*.63
    for(let j=0;j<2;j++){
      const u=fract(phase+j*.5),v=u*.73
      glint(c,x+dx*v+j*1.5,y+dy*v+j*.36,dx*.26,dy*.26,
        drop?1.42:1,.7*pulse(u),j?'#fff4d5':'#e9f1e7')
    }
  }
}

// Sparse reflection fragments follow the illuminated columns and dark foliage.
// Only moving wave crests and troughs are drawn. No source pixel displacement.
function surface(c,t,wind){
  c.lineCap='round'
  for(let i=0;i<152;i++){
    const x=690+noise(i)*940
    const y=608+noise(i+311)*(x<900?80:x<1000?120:x<1400?168:130)
    if((x>1560&&y<642)||(x>1480&&y>738)||(x>1020&&x<1125&&y>735))continue
    const phase=t*(.11+.13*noise(i+7))+i*.419
    const u=fract(phase)
    const a=pulse(u)*(.62+.25*Math.sin(t*.73+x)+.13*wind)
    if(a<.035)continue
    const sun=Math.abs(x-1205)<40||Math.abs(x-905)<30
    const v=y+(u-.5)*(4+wind)+.51*Math.sin(x*.2+t)
    const span=(3+noise(i+23)*12)*(.6+.4*pulse(u))
    const left=x+(u-.5)*9
    glint(c,left,v+1.24,span*.93,.1,1.14,.34*a,'#101c17')
    glint(c,left,v,span,-.29,.95,(sun?.78:.41)*a,sun?'#ffdf92':'#c4bd91')
  }
  // Small broken glints within the two strongest reflected sun patches.
  for(let i=0;i<26;i++){
    const x=i<10?1190+noise(i)*50:880+noise(i)*55
    const y=i<10?614+noise(i+6)*50:628+noise(i+6)*58
    const u=fract(.32*t+.19*Math.sin(.41*t+i)+i*.33)
    glint(c,x,y+3*u,3.7,0,1.24,.56*pulse(u),'#ffe2a3')
  }
}

function rings(c,x,y,u,r){
  if(u<=0||u>=1)return
  for(let i=0;i<2;i++){
    const k=u-i*.17
    if(k<=0)continue
    c.globalAlpha=(1-u)*Math.min(1,9*k)*(i?.28:.52)
    c.lineWidth=.95
    c.strokeStyle=i?'#202b28':'#f2d394'
    c.beginPath()
    c.ellipse(x,y,r*k**.74,r*.166*k**.74,0,.17+i,5.97+i)
    c.stroke()
  }
}

// Two drifting oak leaves. The repainted pool carries no floating leaf, so each is
// drawn as a small vector silhouette (same outlines as the original pair, moved onto open water).
function makeLeaf(x,y,w,h,path,dx,dy){
  const shape=new Path2D()
  shape.addPath(new Path2D(path),new DOMMatrix().translate(dx,dy))
  const tile=document.createElement('canvas')
  tile.width=w
  tile.height=h
  const g=tile.getContext('2d')
  g.translate(-x,-y)
  g.globalAlpha=.82
  g.fillStyle='#7d5a2c'
  g.fill(shape)
  g.lineWidth=1
  g.strokeStyle='#c49a4e'
  g.globalAlpha=.45
  g.stroke(shape)
  return {x,y,w,h,leaf:tile}
}
// Only the down-pool side of each front is visible. Split it into
// brush marks so the reflected trees show through between crests.
function inletWaves(c,t){
  c.save()
  c.lineCap='round'
  for(let i=0;i<9;i++){
    const phase=t/12.7+i/9+.021*Math.sin(i*4+t*.54)
    const u=fract(phase)
    const x=1215+7*Math.sin(i*3)+45*u
    const y=606+78*u
    const radius=12+232*u
    const depth=4+63*u
    const fade=Math.sin(Math.PI*.5*Math.min(1,u/.16)) // brief lift at the lip
    const gain=fade*(1-u**1.7)
    for(let j=0;j<17;j++){
      const angle=.18+j*.164+.025*Math.sin(t*.7+i+j)
      const glint=.5+.5*Math.sin(i*13+j*7+t*1.36)
      const width=.036+.091*glint
      const dy=2.2*Math.sin(6*angle+i+t*.83)
      for(let k=0;k<2;k++){
        c.globalAlpha=gain*(.16+.39*glint)*(k?1:.75)
        c.lineWidth=k?1.56:2.1
        c.strokeStyle=k?(j>7?'#efd598':'#d4d9bc'):'#1b2418'
        c.beginPath()
        c.ellipse(x,y+dy+(k?0:1.75),radius,depth,0,angle,angle+width)
        c.stroke()
      }
    }
  }
  c.restore()
}

export function woodlandWater(base,paintWater){
  const pair=[
    makeLeaf(1230,715,54,17,'M1232 721L1245 721Q1243 715 1250 719L1256 723L1262 720L1271 720L1263 723L1281 723L1281 726L1264 726L1266 729L1255 727L1246 730L1249 726L1234 728L1240 724Z',0,0),
    makeLeaf(1330,718,68,20,'M1260 767L1278 768L1281 762L1286 762L1290 766L1298 762L1303 763L1301 766L1312 763L1309 768L1322 769L1311 772L1304 772L1306 775L1292 773L1285 777L1276 776L1279 772L1267 773Z',73,-42)
  ]
  const poolShape=new Path2D('M665 600L870 594L1100 604L1310 606L1470 612L1560 632L1671 652V740L1560 754L1490 766L1380 760L1290 764L1200 772L1130 748L1100 738L1030 738L1000 752L950 745L920 727L800 703L670 683Z')
  return (c,t,wind,only)=>{
    c.save()
    if(!only||only==='brook'){
      c.save()
      paintWater?.(c,t,'creek')
      brook(c,t)
      for(let i=0;i<3;i++){
        const u=fract(t/(3.7+i*.52)+i*.36)
        rings(c,1215+22*Math.sin(i*2+t*.22),606+u*6,u,64+i*9)
      }
      c.restore()
    }
    if(!only||only==='surface')paintWater?.(c,t,'pond')
    if(!only||only==='surface'){
      c.save()
      c.clip(poolShape)
      surface(c,t,wind)
      if(paintWater){
        inletWaves(c,t)
        rings(c,1382,690,fract(t/8.71+.43),75)
      }
      c.restore()
    }
    if(!only||only==='drift')pair.forEach(({leaf,x,y,w,h},i)=>{
      const p=t*(i?.054:.071)+i*2.2
      c.save()
      c.globalAlpha=1
      c.translate(x+w/2+29*Math.sin(p)+7*Math.sin(.127*t+i),
        y+h/2+6*Math.cos(p)+1.1*Math.sin(.59*t+i))
      c.rotate(.22*Math.sin(.103*t+i)+.045*Math.sin(.76*t))
      c.drawImage(leaf,-w/2,-h/2)
      c.restore()
    })
    c.restore()
  }
}

// One opportunity per minute or so. Some intervals pass without a fall.
export function shedding(c,t,seed,climate){
  const block=Math.floor(t/71),n=block+seed*31
  const dropChance=climate?.oak
  if(noise(n+30)<(dropChance ? .35-.27*dropChance.gold+.46*dropChance.bare:.35))return
  const age=t-block*71-3-15*noise(n+49)
  if(age<0||age>49)return
  const flight=6+noise(n+2)*3
  const x=960+noise(n+3)*440,y=640+noise(n+4)*80
  const u=Math.min(1,age/flight),a=Math.max(0,age-flight)
  const angle=age*2.4+n
  c.save()
  rings(c,x,y,a/3.6,43)
  c.globalAlpha=.9*Math.min(1,age*1.6,(49-age)/9)
  c.translate(x+(1-u)*(31*Math.sin(angle)-48)+a*2.15+9*Math.sin(a*.38),
    y-(1-u)*(y-94)+(1-u)*9*Math.sin(angle*2)+a*.92)
  c.rotate((1-u)*Math.sin(angle)*1.7+.18*Math.sin(a*.52))
  c.scale(1,u===1?.44:.68+.28*Math.sin(angle))
  c.fillStyle='#94602e'
  c.fill(new Path2D('M-9 0Q-7 -3 -4 -2Q-2 -6 1 -3Q3 -4 7 0Q3 3 1 2Q-4 5 -5 2Z'))
  glint(c,-7,0,16,.15,.8,c.globalAlpha,'#e5b264')
  c.restore()
}
