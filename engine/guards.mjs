import {skyHash} from './night.mjs'
import {frameCount,routePhase} from './animation.mjs'

// Castle activity (10D.1). Pure policy: it reads the existing era, life, hour
// and weather the population already resolves and keeps no state of its own.
// Positions are Kingdom plate units [x, ground, adult height], surveyed on the
// 800 x 450 plate. Ground is where the feet touch the terrace.

// Military presence by era. Prosperity stays restrained: one post and the
// gate attendant. Unrest adds the full garrison. Raids and falls keep only
// the gate. Empty eras never reach this code (no residents).
export const garrisonByEra=Object.freeze({
  prosperity:.25,unrest:.85,raid:.45,fall:.2,return:.3,restoration:.45,renaissance:.3
})
// Strain on the settlement (life.unrest, 0-1) raises presence. Each guard has
// its own stable threshold, so decline and recovery add or remove one at a time.
export function garrison(policy,life){
  const base=garrisonByEra[policy.era]??0
  return Math.min(1,base+.5*(life?.unrest??0))
}

export const posts=Object.freeze([
  {id:'post-a',at:[541,139,6.5],variant:'guardStand',frame:0,left:false,threshold:.1},
  {id:'post-b',at:[563,138,6.5],variant:'guardStand',frame:2,left:true,threshold:.45}
])

// A guard at a post stands still in all weather short of storm, and keeps to
// daylight hours handled by the population context.
export function post(entry,s,hour,stress,level){
  const spec=posts.find(q=>q.id===entry.p.id)
  if(!spec||level<spec.threshold||stress>=.7)return
  const [x,y,h]=spec.at
  const fade=Math.min(1,(hour-6.2)*3,(19.2-hour)*3,(.7-stress)*6)
  if(fade<=0)return
  return {x,y,h,animation:spec.variant,phase:spec.frame%frameCount(spec.variant),activity:'post',
    left:spec.left,destination:{x,y,h},opacity:fade}
}

// Parapet line of the outer curtain wall, the top of the merlons. Walkers keep
// their feet 3 units behind it and the painter clips everything below it.
export const wallTop=x=>147-(x-468)*.125
export const patrols=Object.freeze([
  {id:'patrol-wall',variant:'guardWalk',stance:'guardStand',stanceFrame:3,speed:2.4,pause:7,threshold:.2,
    path:[[470,wallTop(470)+3,5],[512,wallTop(512)+3,5]]}
])
const len=path=>Math.hypot(path[1][0]-path[0][0],path[1][1]-path[0][1])
// One out-and-back circuit per period with a pause at each end. A circuit
// is seen when this visit's roll is under the garrison level, so a restrained
// garrison walks rarely. The stride follows distance, never the clock.
export function patrol(entry,s,hour,stress,level){
  const spec=patrols.find(q=>q.id===entry.p.id)
  if(!spec||level<spec.threshold||stress>=.35)return
  const [a,b]=spec.path,length=len(spec.path)
  const travel=length/spec.speed,period=Math.ceil(2*travel+2*spec.pause+30+skyHash(entry.salt,3)*40)
  const clock=s.seconds+skyHash(s.seed,entry.salt)*period
  const visit=Math.floor(clock/period),t=clock-visit*period
  if(skyHash(s.seed^entry.salt,visit*7+1)>=Math.min(1,(level-.1)*1.2))return
  const total=2*travel+2*spec.pause
  if(t>=total)return
  let d,out,pausing=false
  if(t<travel){d=spec.speed*t;out=true}
  else if(t<travel+spec.pause){d=length;out=true;pausing=true}
  else if(t<2*travel+spec.pause){d=length-spec.speed*(t-travel-spec.pause);out=false}
  else{d=0;out=false;pausing=true}
  const u=d/length,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,h=spec.path[0][2]
  const fade=Math.min(1,t/3,(total-t)/3,(hour-6.2)*3,(19.2-hour)*3)
  if(fade<=0)return
  return pausing?
    {x,y,h,animation:spec.stance,phase:spec.stanceFrame,activity:'post',left:!out,destination:{x,y,h},opacity:fade}:
    {x,y,h,animation:spec.variant,phase:routePhase(entry.path,d,frameCount(spec.variant),1.25,!out),
      activity:'patrol',left:!out,destination:{x:out?b[0]:a[0],y:out?b[1]:a[1],h},opacity:fade}
}

// Mounted patrol along the valley road and bridge. Two windows a day (morning
// and late afternoon), only when the garrison is above restrained levels and the
// weather is fair. One crossing per visit, direction alternating by visit.
export const riders=Object.freeze([
  {id:'patrol-road',variant:'mountedWalk',speed:6,threshold:.45,strides:1.7,maxStress:.25,chance:l=>l-.2,
    hours:[[6.5,10.5],[15,18.5]],
    path:[[425,251,9],[465,245,9],[509,243,9],[555,245,9],[586,248,9]]},
  // Royal messenger on foot between village and castle. Rare in prosperity,
  // frequent under strain, and he walks through light rain.
  {id:'messenger-road',variant:'messengerWalk',speed:4.6,threshold:.1,strides:1.25,maxStress:.4,chance:l=>.12+.7*l,
    hours:[[6.5,18.5]],
    path:[[425,251,9],[465,245,9],[509,243,9],[555,245,9],[586,248,9]]}
])
export function rider(entry,s,hour,stress,level){
  const spec=riders.find(q=>q.id===entry.p.id)
  if(!spec||level<spec.threshold||stress>=spec.maxStress)return
  if(!spec.hours.some(([a,b])=>hour>=a&&hour<b))return
  const pts=spec.path,seg=[];let length=0
  for(let i=1;i<pts.length;i++){length+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(length)}
  const travel=length/spec.speed,period=Math.ceil(travel+90+skyHash(entry.salt,3)*120)
  const clock=s.seconds+skyHash(s.seed,entry.salt)*period
  const visit=Math.floor(clock/period),t=clock-visit*period
  if(t>=travel||skyHash(s.seed^entry.salt,visit*7+1)>=Math.min(1,spec.chance(level)))return
  const back=visit%2===1,d=back?length-spec.speed*t:spec.speed*t
  const i=Math.max(0,seg.findIndex(v=>v>=d)),from=i?seg[i-1]:0,u=(d-from)/(seg[i]-from)
  const a=pts[i],b=pts[i+1]
  return {x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,h:a[2],animation:spec.variant,
    phase:routePhase(entry.path,d,frameCount(spec.variant),spec.strides,back),activity:'patrol',
    left:back,destination:back?{x:pts[0][0],y:pts[0][1],h:a[2]}:{x:b[0],y:b[1],h:b[2]},
    opacity:Math.min(1,t/4,(travel-t)/4)}
}

// Gate attendant: unarmed, stands between the two posts and shifts pose
// slowly. Attends while the gate is in use (morning to late afternoon), so it
// is the one castle figure kept in prosperity.
export const attendants=Object.freeze([
  {id:'gate-attendant',at:[552,139.5,6.5],variant:'attendant',threshold:.1,opens:7,closes:17.5}
])
export function attendant(entry,s,hour,stress,level){
  const spec=attendants.find(q=>q.id===entry.p.id)
  if(!spec||level<spec.threshold||stress>=.5)return
  const fade=Math.min(1,(hour-spec.opens)*2,(spec.closes-hour)*2,(.5-stress)*6)
  if(fade<=0)return
  const [x,y,h]=spec.at,n=frameCount(spec.variant)
  const frame=Math.floor((s.seconds+skyHash(entry.salt,5)*200)/45)%n
  return {x,y,h,animation:spec.variant,phase:frame,activity:'post',left:skyHash(s.seed,entry.salt)<.5,
    destination:{x,y,h},opacity:fade}
}

// Heralds (civic, not military: independent of the garrison). One announces
// the jousts and the celebration from the end of the lists, one leads the
// procession over the bridge. They follow the existing dated programme.
export const heralds=Object.freeze([
  {id:'herald-lists',district:'tournament',kinds:['joust','celebration'],speed:5,
    path:[[246,316,16.2],[296,312,15.7]]},
  {id:'herald-parade',district:'kingdom',kinds:['procession'],speed:4,lead:6,
    path:[[425,251,9],[465,245,9],[509,243,9],[555,245,9],[586,248,9]]}
])
const lengthOf=pts=>pts.slice(1).reduce((n,q,i)=>n+Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]),0)
export function pointAt(pts,d){
  let from=0
  for(let i=1;i<pts.length;i++){
    const seg=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])
    if(d<=from+seg||i===pts.length-1){
      const u=Math.min(1,Math.max(0,(d-from)/seg)),a=pts[i-1],b=pts[i]
      return {x:a[0]+(b[0]-a[0])*u,y:a[1]+(b[1]-a[1])*u,h:a[2]+(b[2]-a[2])*u}
    }
    from+=seg
  }
}
export function herald(entry,s,event){
  const spec=heralds.find(q=>q.id===entry.p.id)
  if(!spec||!event.kind||!spec.kinds.includes(event.kind))return
  const {elapsed:t,duration}=event,length=lengthOf(spec.path),n=frameCount('heraldWalk')
  const fade=Math.min(1,t/2,(duration-t)/2)
  if(fade<=0)return
  const walking=(d,left)=>({...pointAt(spec.path,d),animation:'heraldWalk',phase:routePhase(entry.path,d,n,1.25,left),
    activity:event.kind==='procession'?'procession':'walk',left,destination:pointAt(spec.path,left?0:length),opacity:fade})
  if(event.kind==='procession'){
    const d=(t-10-spec.lead)*spec.speed
    return d>0&&d<length?{...walking(d,false),opacity:Math.min(1,d/6,(length-d)/6)}:undefined
  }
  const arrive=length/spec.speed
  if(t<arrive)return walking(spec.speed*t,false)
  if(t>duration-arrive)return walking(Math.max(0,length-spec.speed*(t-(duration-arrive))),true)
  const end=pointAt(spec.path,length),fanfare=t-arrive
  // Fanfare frames raise the trumpet; the later still is the proclamation.
  const sound=fanfare<9
  return {...end,animation:'herald',phase:sound?Math.floor(fanfare*3)%3:4,activity:'announce',
    left:false,destination:end,opacity:fade}
}
