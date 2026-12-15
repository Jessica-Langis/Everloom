// Coordinates are paw contacts on the 800 x 450 Homestead, not sprite centres.
// Expanded exclusions include room for the width of a bounding hare.
export const obstacles=[
  ['cottage, steps and stone walls',0,0,800,299],
  ['oak roots',0,295,143,341],
  ['stone at gate',171,283,265,307],
  ['pond and muddy rim',557,370,860,450],
  ['right wall rubble',551,273,800,312]
]
export function clearRoute(a,b,barriers=obstacles){
  return barriers.every(([,left,top,right,bottom])=>{
    let enter=0,leave=1
    for(const [axis,lo,hi] of [['x',left,right],['y',top,bottom]]){
      const d=b[axis]-a[axis]
      if(!d){if(a[axis]<lo || a[axis]>hi)return true}
      else{
        const p=(lo-a[axis])/d,q=(hi-a[axis])/d
        enter=Math.max(enter,Math.min(p,q))
        leave=Math.min(leave,Math.max(p,q))
      }
    }
    return enter>leave
  })
}
export const yardSites=[
  // name, x, y, cover, food, loose soil
  ['west',-53,358,1,0,0],['roots',88,356,.84,.34,.7],
  ['fern',164,380,.96,.45,.9],['gate',220,321,.58,.51,0],
  ['clover',276,351,.28,1,0],['bank',350,383,.7,.55,.84],
  ['lawn',415,328,.16,.91,0],['verge',499,361,.51,.78,.4],
  ['wall',563,321,.65,.4,0],['rushes',642,355,.79,.62,.35],
  ['east',851,337,1,0,0]
].map(([name,x,y,cover,food,soil])=>({name,x,y,cover,food,soil}))
// Connect neighboring clearings only. Every edge is independently reversible.
export const trails=yardSites.map(a=>yardSites.filter(b=>a!==b &&
  Math.abs(a.x-b.x)<=225 && clearRoute(a,b)))
