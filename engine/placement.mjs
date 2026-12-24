// Shared scene placement (10H.4A). One description of what stands in front, what
// is water and where feet and props may rest, used by condition overlays,
// workers, animals and props alike. It is geometry only: no navigation or state
// of its own.
import {plates} from './landmarks.mjs'

// Painted foreground. `base` is where the object meets the ground: anything
// whose feet are behind (above) that line passes behind it.
export const occluders={
  kingdom:[
    {id:'blossom-west',base:489,points:[[83,413],[97,403],[120,401],[140,416],[149,434],[137,454],[123,451],[118,489],[106,489],[106,454],[89,441]]},
    {id:'blossom-east',base:505,points:[[256,454],[270,440],[294,430],[320,429],[326,447],[337,460],[337,480],[311,490],[273,489],[256,469]]},
    {id:'mill-willow',base:590,points:[[1215,460],[1228,405],[1255,387],[1278,390],[1300,357],[1350,345],[1398,362],[1405,405],[1390,435],[1360,447],[1352,480],[1330,490],[1340,572],[1330,575],[1320,520],[1300,505],[1298,540],[1272,530],[1260,550],[1252,505],[1232,522],[1212,490]]},
    {id:'mill-bush',base:620,points:[[1270,620],[1272,592],[1305,565],[1330,550],[1365,560],[1365,592],[1340,620]]},
    {id:'mill-wisteria',base:560,points:[[1547,470],[1575,440],[1615,435],[1650,460],[1650,490],[1615,507],[1580,520],[1555,495]]}
  ],
  tournament:[
    {id:'gate-ivy',base:720,points:[[1452,300],[1500,262],[1530,190],[1600,150],[1672,130],[1672,560],[1452,560]]}
  ],
  panorama:[],coast:[],homestead:[]
}

// Open water in each plate. Ground contacts stay out unless a figure wades.
export const openWater={
  kingdom:[[[300,600],[420,560],[520,590],[700,640],[900,655],[1100,640],[1330,640],[1450,660],[1672,740],[1672,941],[900,941],[800,800],[640,700],[470,660],[330,640]]],
  tournament:[[[250,500],[330,480],[480,478],[650,476],[660,505],[480,520],[320,515]]],
  coast:[[[0,370],[110,380],[180,430],[250,470],[300,520],[220,560],[120,540],[60,600],[0,610]]],
  panorama:[],homestead:[]
}

// Scale from plate pixels to the 800 x 450 painting space (1350 wide panorama).
export const plateUnits=view=>{
  const [w,h]=plates[view]??[1672,941]
  return [view==='panorama'?450/h:800/w,450/h]
}
export function inPolygon(x,y,points){
  let hit=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[c,d]=points[j]
    if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
  }
  return hit
}
export function inWater(view,x,y){
  const [sx,sy]=plateUnits(view)
  return (openWater[view]??[]).some(p=>inPolygon(x/sx,y/sy,p))
}

// A standing footprint: feet point, half width and depth, in painting units.
export const footprint=a=>({x:a.x,y:a.y,rx:a.h*(a.prop?.55:.28),ry:a.h*.16})
export const overlaps=(a,b)=>Math.abs(a.x-b.x)<a.rx+b.rx&&Math.abs(a.y-b.y)<a.ry+b.ry
// Fixed things claim their ground first (props, then people in roster order);
// whoever finds the ground taken stays away rather than standing inside it.
export function reserve(actors){
  const taken=[],kept=new Set()
  const order=[...actors].sort((a,b)=>Number(!!b.prop)-Number(!!a.prop))
  for(const a of order){
    const f=footprint(a)
    if(!a.prop&&!a.shares&&taken.some(t=>overlaps(f,t)))continue
    taken.push(f)
    kept.add(a)
  }
  return actors.filter(a=>kept.has(a))
}

// Occluders standing in front of a figure's feet and crossing its body.
export function inFront(view,a){
  const [sx,sy]=plateUnits(view),half=a.h*.6
  return (occluders[view]??[]).filter(o=>{
    if(o.base*sy<=a.y)return false
    const xs=o.points.map(p=>p[0]*sx),ys=o.points.map(p=>p[1]*sy)
    return a.x+half>Math.min(...xs)&&a.x-half<Math.max(...xs)&&a.y>Math.min(...ys)&&a.y-a.h<Math.max(...ys)
  })
}
// Lay the painting's own foreground back over a figure standing behind it, so
// people walk out of sight behind a tree or wall and come back.
export function occlude(c,ground,view,a,width=800){
  if(!ground)return
  const [sx,sy]=plateUnits(view)
  for(const o of inFront(view,a)){
    const x=a.x-a.h,y=a.y-a.h*1.2,w=a.h*2,h=a.h*1.35
    c.save()
    c.beginPath()
    o.points.forEach(([px,py],i)=>i?c.lineTo(px*sx,py*sy):c.moveTo(px*sx,py*sy))
    c.closePath()
    c.clip()
    const kx=ground.width/width,ky=ground.height/450
    c.drawImage(ground,x*kx,y*ky,w*kx,h*ky,x,y,w,h)
    c.restore()
  }
}
