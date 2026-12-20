import {peopleCells} from './people-cells.mjs'
import {guardCells} from '../art/people/guard-cells.mjs'
import {migrantCells} from '../art/people/migrant-cells.mjs'
import {civicCells} from '../art/people/civic-cells.mjs'
import {worksCells} from '../art/people/works-cells.mjs'
import {householdCells} from '../art/homestead/household-cells.mjs'

// Shared conventions for painted figures (10D.1). Heights are in 64-unit people
// units: a standing adult is 64 units, drawn at a.h/64 plate pixels per unit.
// Ground contact is the cell's bottom edge (feet, hooves or cart wheels).
// A cell is [x,y,w,h,pivot,k?]. pivot is the x offset of the ground anchor.
// k scales the cell into people units (default 1). Pixels are never resampled.
export const atlasOf=name=>guardCells[name]?'guards':migrantCells[name]?'migrants':civicCells[name]?'civic':worksCells[name]?'works':householdCells[name]?'household':'people'
export const cellsOf=name=>guardCells[name]??migrantCells[name]??civicCells[name]??worksCells[name]??householdCells[name]??peopleCells[name]
export const frameCount=name=>cellsOf(name).length

// Draw a cell with its ground anchor at the origin, facing right.
export function drawCell(c,sheet,cell){
  const [x,y,w,h,pivot,k=1]=cell
  c.drawImage(sheet,x,y,w,h,-pivot*k,-h*k,w*k,h*k)
}
export const cellWidth=cell=>cell[2]*(cell[5]??1)

// Stride convention: one cycle covers `strides` body heights. Phase is
// continuous in distance so stopping, slowing and reversing never slide a foot.
export function stridePhase(distance,height,frames,strides=1.25){
  return distance/height*frames/strides
}
// Integrate distance in body heights along the surveyed path. Dividing
// total distance by the current height would change previous steps as
// the walker approaches. Each segment has linearly varying height.
export function routePhase(path,d,frames,strides=1.25,reverse=false){
  let units=0
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],length=b.length-a.length
    const start=reverse?Math.max(d,a.length):a.length
    const end=reverse?b.length:Math.min(d,b.length)
    if(end<=start)continue
    const slope=(b.body-a.body)/length
    const h=a.body+slope*(start-a.length)
    units+=slope?Math.log1p(slope*(end-start)/h)/slope:(end-start)/h
  }
  return stridePhase(units,1,frames,strides)
}
// Loop only where the 10A seam overlap is at least .6; otherwise ping-pong.
export function frameAt(phase,frames,loop=true){
  const n=Math.floor(phase)
  if(loop)return ((n%frames)+frames)%frames
  const period=2*(frames-1),m=((n%period)+period)%period
  return m<frames?m:period-m
}
// Group members stand at fixed offsets (in body heights) from one anchor so a
// pair or file keeps constant spacing. Returned in painter order (far first).
export function groupAt(anchor,offsets){
  return offsets.map(([dx,dy=0])=>({x:anchor.x+dx*anchor.h,y:anchor.y+dy*anchor.h,h:anchor.h*(1+dy*.04)}))
    .sort((a,b)=>a.y-b.y)
}
