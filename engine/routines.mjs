import {skyHash,civilDay} from './night.mjs'
import {hourSeconds} from './timeline.mjs'
import {frameCount,routePhase} from './animation.mjs'
import {pointAt} from './guards.mjs'

// Daily routines (10D.3). A routine is a pure function of world time, so every
// view and every reload agrees and nothing is saved. Each day an identity
// leaves its door at a jittered hour, walks to a place, stays there doing one
// thing, and walks back (or, for deliveries, only out). Outside that window it
// is indoors and absent. Presence thins one identity at a time as the
// settlement declines and returns in the same order as it recovers.
//
// spec: {id, variant, path, speed, strides, start:[hours], stays:[{at, secs, animation, frames, rate}],
//        oneway, threshold, share(life, policy), maxStress, left}
// `at` indexes a path point; the walker stops there for `secs` seconds. The
// stay animation is a people or civic cell name stepped at `rate` frames per second.
const rclamp=x=>Math.min(1,Math.max(0,x))
const rease=x=>{const u=rclamp(x);return u*u*(3-2*u)}
const lengthTo=(pts,i)=>{let n=0;for(let k=1;k<=i;k++)n+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);return n}
export const dayOf=civilDay

// Presence from life and policy: ordinary activity falls with unrest and decline.
export const ordinary=(life,policy)=>life?life.residents*(1-.5*life.unrest):policy.density
export function routineTime(spec,entry,s,hour,stress,life,policy){
  if(stress>=(spec.maxStress??.5))return
  const share=(spec.share??ordinary)(life,policy)
  if(share<=spec.threshold)return
  const day=dayOf(s.seconds)+s.seed
  // Partners share attendance as well as the start time. Keep individual pose phases.
  const attendanceKey=spec.meeting?spec.key:entry.salt
  if(skyHash(s.seed^attendanceKey,day*3+1)>=rclamp((share-spec.threshold)*(spec.gain??2)))return
  const [h0,h1]=spec.start
  const begin=h0+(h1-h0)*skyHash(s.seed^(spec.key??entry.salt),day*3+2)
  return (hour-begin)*hourSeconds()-(spec.lag??0)
}
export function routine(spec,entry,s,hour,stress,life,policy){
  const t=routineTime(spec,entry,s,hour,stress,life,policy)
  if(t===undefined||t<0)return
  const pts=spec.path,stays=(spec.stays??[]).slice().sort((a,b)=>a.at-b.at)
  const full=lengthTo(pts,pts.length-1),legSecs=full/spec.speed
  // Timeline of the outward walk with stays, then the walk back unless oneway.
  const timeline=[];let clock=0,done=0
  for(const st of stays){
    const reach=lengthTo(pts,st.at)
    clock+=(reach-done)/spec.speed;timeline.push({from:clock,to:clock+st.secs,at:reach,st})
    clock+=st.secs;done=reach
  }
  const outEnd=clock+(full-done)/spec.speed
  const total=spec.oneway?outEnd:outEnd+legSecs
  if(t>=total)return
  // Ease workers and households out before the existing shelter threshold.
  const shelter=rease(((spec.maxStress??.5)-stress)/.12)
  const fade=rease(Math.min(t,total-t)/3)*shelter
  const stay=timeline.find(q=>t>=q.from&&t<q.to)
  if(stay){
    const here=pointAt(pts,stay.at)
    const st=stay.st
    return {...here,animation:st.animation,phase:(t-stay.from)*(st.rate??.6)+skyHash(entry.salt,9)*4,
      activity:st.activity??'rest',pong:!!st.pong,left:st.left??false,destination:here,opacity:fade}
  }
  // Distance along the path at time t (walking out, or back).
  let dist,backwards=false
  if(t<outEnd){
    let walked=0,rest=0
    for(const q of timeline){if(t>=q.to){rest+=q.st.secs;walked=q.at}}
    dist=Math.min(full,walked+(t-rest-walked/spec.speed)*spec.speed)
  }else{dist=full-(t-outEnd)*spec.speed;backwards=true}
  const n=frameCount(spec.variant)
  const left=spec.left?!backwards:backwards
  return {...pointAt(pts,dist),animation:spec.variant,phase:routePhase(entry.path,dist,n,spec.strides,backwards),
    activity:'walk',left,destination:pointAt(pts,backwards?0:full),opacity:fade}
}
