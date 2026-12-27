// One world calendar for every system that follows world progression (10G.2).
//
// Physical motion (people, animals, water, wind, smoke, camera) runs on real
// time, the `scene.seconds` clock. Daylight, seasons and weather read the
// calendar clock, which runs at the world speed. This module maps one onto the
// other. `observe()` installs the line for the world being drawn; with none
// installed (tests, tools) real time and calendar time are the same.
//
// Calendar seconds are the legacy world seconds: 28 of the 86,400-second
// units make a year. At the default 4x speed they pass one per real second, so
// a 24-hour world day (21,600 calendar seconds) lasts six real hours, a
// 28-day season seven real days and a 112-day year 28 real days.
export const speeds=[1,4,8,16,32]
export const defaultSpeed=4
export const dayLength=21600      // calendar seconds in one 24-hour world day
export const hourLength=dayLength/24
export const yearDays=112
const identity={marks:[[0,0,1]],shift:0,lunar:0}
let line=identity

export function setTimeline(next){line=next??identity}
// A scene may be read after another world has installed its calendar.
export function onSceneTimeline(compute){
  const snapshot=line
  return ()=>{
    const previous=line
    try{line=snapshot;return compute()}
    finally{line=previous}
  }
}
export function resetTimeline(){line=identity}
// marks: [real seconds, calendar seconds, calendar seconds per real second],
// one per speed change, oldest first, so the past keeps the speed it had.
export function toWorld(t){
  const {marks}=line
  let m=marks[0]
  for(let i=marks.length-1;i>=0;i--)if(marks[i][0]<=t){m=marks[i];break}
  return m[1]+(t-m[0])*m[2]
}
// The inverse of toWorld: real seconds at which the calendar read `c`.
export function toReal(c){
  const {marks}=line
  let m=marks[0]
  for(let i=marks.length-1;i>=0;i--)if(marks[i][1]<=c){m=marks[i];break}
  return m[0]+(c-m[1])/m[2]
}
export const worldShift=()=>line.shift
export const worldLunar=()=>line.lunar??0   // days added to the lunar phase (migration continuity)
// Real seconds in one world hour at the current speed.
export const worldRate=()=>line.marks.at(-1)[2]
export const hourSeconds=()=>hourLength/line.marks.at(-1)[2]
