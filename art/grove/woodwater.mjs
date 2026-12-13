// Native coordinates. All movement is overlaid on a fixed plate.
// Keep the bends separate so a stroke never cuts across a stone.
const channels=[
  [1043,418,1059,427],[1057,430,1066,432],[1063,434,1031,441],
  [1031,441,996,448],[995,451,1006,459],[1003,450,1017,459],
  [1005,461,1012,466],[1017,462,1020,466],[1015,468,980,474],
  [982,477,973,486],[992,477,983,487],[1001,478,994,487],
  [976,490,1007,494],[1001,500,1036,511],[1017,498,1046,510],
  [1035,515,1061,522],[1043,525,1052,538],[1053,524,1061,539],
  [1063,527,1068,539],[1082,527,1074,538],[1097,528,1090,536],
  [1060,542,1021,547],[1064,544,1115,545]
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
    const x=837+noise(i)*740
    const y=566+noise(i+311)*(x<941?68:x<1150?116:x<1400?139:107)
    if((x>1470&&y<587)||(x>1520&&y>654))continue
    const phase=t*(.11+.13*noise(i+7))+i*.419
    const u=fract(phase)
    const a=pulse(u)*(.62+.25*Math.sin(t*.73+x)+.13*wind)
    if(a<.035)continue
    const sun=Math.abs(x-1056)<25||Math.abs(x-1440)<41
    const v=y+(u-.5)*(4+wind)+.51*Math.sin(x*.2+t)
    const span=(3+noise(i+23)*12)*(.6+.4*pulse(u))
    const left=x+(u-.5)*9
    glint(c,left,v+1.24,span*.93,.1,1.14,.34*a,'#101c17')
    glint(c,left,v,span,-.29,.95,(sun?.78:.41)*a,sun?'#ffdf92':'#c4bd91')
  }
  // Small broken glints within the two strongest reflected sun patches.
  for(let i=0;i<26;i++){
    const x=i<10?1040+noise(i)*36:1412+noise(i)*53
    const y=i<10?582+noise(i+6)*44:599+noise(i+6)*58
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

// Extract the two painted oak leaves once. The replacement under each
// silhouette is stationary, sampled a few pixels upstream at equal scale.
function liftLeaf(base,x,y,w,h,path){
  const shape=new Path2D(path)
  function cut(offset){
    const tile=document.createElement('canvas')
    tile.width=w
    tile.height=h
    const g=tile.getContext('2d')
    g.translate(-x,-y)
    if(offset){g.lineWidth=4;g.stroke(shape);g.fill(shape);g.globalCompositeOperation="source-in"}
    else g.clip(shape)
    g.drawImage(base,0,offset)
    return tile
  }
  return {x,y,w,h,leaf:cut(0),bed:cut(17)}
}
// Only the down-pool side of each front is visible. Split it into
// brush marks so the reflected trees show through between crests.
function inletWaves(c,t){
  c.save()
  c.lineCap='round'
  for(let i=0;i<9;i++){
    const phase=t/12.7+i/9+.021*Math.sin(i*4+t*.54)
    const u=fract(phase)
    const x=1062+7*Math.sin(i*3)+73*u
    const y=548+99*u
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
    liftLeaf(base,1230,715,54,17,'M1232 721L1245 721Q1243 715 1250 719L1256 723L1262 720L1271 720L1263 723L1281 723L1281 726L1264 726L1266 729L1255 727L1246 730L1249 726L1234 728L1240 724Z'),
    liftLeaf(base,1257,760,68,19,'M1260 767L1278 768L1281 762L1286 762L1290 766L1298 762L1303 763L1301 766L1312 763L1309 768L1322 769L1311 772L1304 772L1306 775L1292 773L1285 777L1276 776L1279 772L1267 773Z')
  ]
  return (c,t,wind,only)=>{
    c.save()
    if(!only||only==='brook'){
      c.save()
      paintWater?.(c,t,'creek')
      brook(c,t)
      for(let i=0;i<3;i++){
        const u=fract(t/(3.7+i*.52)+i*.36)
        rings(c,1059+13*Math.sin(i*2+t*.22),549+u*6,u,37+i*6)
      }
      c.restore()
    }
    if(!only||only==='drift')for(const f of pair)c.drawImage(f.bed,f.x,f.y)
    if(!only||only==='surface')paintWater?.(c,t,'pond')
    if(!only||only==='surface')surface(c,t,wind)
    if(paintWater && (!only||only==='surface')){
      inletWaves(c,t)
      rings(c,1382,675,fract(t/8.71+.43),75)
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
  const x=1010+noise(n+3)*305,y=602+noise(n+4)*54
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
