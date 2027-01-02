import {plate} from '../study/layers.js'
import {peopleCells} from './people-cells.mjs'
import {skyHash} from './night.mjs'

// Native 1672 x 941 tournament plate. Each bank slopes and widens toward
// the front. Leave the centre stair and the canopy uprights clear.
export const benches=[
  [557,[742,756,771,782,801,815,828, 868,882,896,910,924,938,961,973]],
  [569,[739,753,767,781,800,814,828,842, 883,897,911,925,939,962,976,990]],
  [581,[747,761,775,800,814,828,842,856, 900,914,928,942,962,976,990]]
]
export const capacity=benches.reduce((n,[,xs])=>n+xs.length,0)
const clamp=x=>Math.min(1,Math.max(0,x))

// The two bouts share the calendar but the second draws a larger audience.
// The audience's window extends on both sides of the performers' booking.
export function usableGallery(s){
  const b=s.buildings?.["lists.gallery"]
  if(!b)return true
  return b.occupied&&!b.remnant&&[b.components.benches,b.components.posts].every(c=>c.condition>.4&&!c.work)
}

export function attendance(s,context){
  if(!usableGallery(s))return 0
  const {policy,stress,phase,hour,event}=context
  if(!policy.occupied || !policy.density || (policy.occupations&&!policy.occupations.includes('spectator')))return 0
  const daylight=clamp((hour-6.5)/1.5)*clamp((19-hour)/1.5)
  const base=daylight*(16+8*skyHash(s.seed,event.day))*clamp(1-stress*2)
  const show=event.audience
  const crowd=context.life?context.life.attendance:policy.density
  if(!show || !policy.festivals)return base*crowd
  const season=.045*Math.cos((phase-.35)*Math.PI*2)
  if(show.kind==='training')return base*crowd
  const demand=show.kind==='joust'?
    Math.max(.61,Math.min(.89,.72+show.importance*.14+season-.38*stress)):
    .27+.13*show.importance
  const exposure=clamp((.65-stress)/.19)
  return (base+(capacity*demand-base)*show.fill*exposure)*crowd
}

// One small transparent layer per atlas, independent of the number of dates
// or visits. Stable ranks stagger entry and exit without a simulated queue.
const cache=new WeakMap()
function seating(seed){
  const seats=[]
  for(const [row,[ground,xs]] of benches.entries()){
    for(const x of xs){
      const jitter=skyHash(seed,x+row*997)
      seats.push({x,y:ground-(x-740)*.025,row,jitter,
        order:skyHash(seed^0x5824,seats.length),index:seats.length})
    }
  }
  const ranked=seats.slice().sort((a,b)=>a.order-b.order)
  ranked.forEach((seat,rank)=>{seat.rank=rank})
  return seats
}

function paintBanks(g,atlas,seats,count,context,t,lists){
  g.clearRect(0,0,g.canvas.width,g.canvas.height)
  g.save()
  g.scale(2,2)
  g.translate(-724,-521)
  const event=context.event
  for(const seat of seats){
    const {x,y,row,rank,jitter,index}=seat
    const opacity=clamp(count-rank)
    if(!opacity)continue
    const since=event.elapsed-16-jitter*1.8
    const festival=event.kind==='celebration'&&event.stage==='active'
    const revival=festival&&context.life?.era==='renaissance'
    const react=event.kind==='joust' && since>0 && since<3+jitter && index%3!==1
    const lift=react?Math.sin(Math.PI*since/(3+jitter)):
      festival&&(index%3===1||revival&&index%3===2)?Math.max(0,Math.sin(t*.87+jitter*5))*(revival?.98:.76):0
    const lean=Math.sin(t*(.47+jitter*.35)+index)*.3
    const h=23+row*1.4+jitter*1.4
    const type=jitter<.24?'bench':jitter<.61?'sit':'rest'
    const seedForPose=Math.floor(jitter*65535)
    const frame=type==='bench'?Math.floor(skyHash(seedForPose,index)*3):Math.min(5,3+Math.floor(skyHash(seedForPose,index)*3))
    const [sx,sy,w,sh,pivot]=peopleCells[type][frame]
    g.save()
    // Keep the same seats and attendance. Thin crowds recede slightly.
    g.globalAlpha=Math.min(1,.81+.16*Math.min(1,count/capacity)+(revival?.11:festival?.06:0))*opacity
    g.translate(x+lean,y-2.7*lift)
    g.scale((skyHash(seedForPose,index+41)<.5?1:-1)*h/64,h/64)
    g.rotate(lean*.09+lift*.08)
    if(lists && index%4!==0){
      // Keep a quarter of the older seated silhouettes for age and costume variety.
      // Pose changes use the existing reaction envelope, never a new event.
      const group=jitter<.5?0:4
      const resting=skyHash(seedForPose,index+73)<.5?0:1
      const pose=lift>.63+.12*jitter?3:lift>.19+.1*jitter?2:resting
      g.drawImage(lists,(group+pose)*128,384,128,192,-17,-51,34,51)
    }else g.drawImage(atlas,sx,sy,w,sh,-pivot,-sh,w,sh)
    g.restore()
  }
  // Cut the painted trestle rails and the canopy supports back through.
  g.globalCompositeOperation='destination-out'
  for(const x of [730,790,862,951,1010])g.fillRect(x-1.5,524,3,72)
  g.beginPath()
  g.moveTo(731,580)
  g.lineTo(1011,573)
  g.lineWidth=2.5
  g.stroke()
  g.restore()
}

// Trim follows the painted eave in native plate coordinates. Never bridge
// across the change in perspective at the left corner of the gallery.
const trimPosts=[[730,516],[790,510],[862,512],[909,514],[950,515],[1010,517]]
export function paintGalleryTrim(c,trim,s,context){
  const {event,life,policy}=context
  const show=event.audience
  const ceremony=show?.kind==='celebration'&&context.stress<.46
  if(!trim||life?.era!=='renaissance'||!policy.festivals||(!ceremony&&event.kind!=='celebration')||!usableGallery(s))return
  const parts=s.buildings?.['lists.gallery']?.components
  if(!parts||[parts.canopy,parts.trim].some(p=>!p||p.work||p.condition<=.4))return
  // Hang the cloth with the attendants and take it down as the crowd leaves.
  const fade=ceremony?clamp(Math.min(show.age+80,show.length+43-show.age)/28):
    clamp(Math.min(event.elapsed,event.duration-event.elapsed)/3)
  if(!(fade>0))return
  c.save()
  c.scale(800/1672,450/941)
  c.globalAlpha*=fade
  // The cloth is in place throughout. Let the garlands come into full
  // colour as the existing celebration opens, then soften at its close.
  const garlandAlpha=c.globalAlpha
  const fullness=ceremony?clamp(Math.min(show.age+45,show.length+24-show.age)/35):
    event.stage==='preparation'?clamp(event.elapsed/10):
    event.stage==='conclusion'?clamp((event.duration-event.elapsed)/12):1
  for(let i=0;i<trimPosts.length-1;i++){
    const [x,y]=trimPosts[i],[end,level]=trimPosts[i+1]
    const w=end-x
    c.save()
    c.translate(x,y)
    c.transform(1,(level-y)/w,0,1,0,0)
    if(i>0)c.drawImage(trim,i===2||i===3?266:2,2,256,46,0,0,w,12)
    if(i===0||i===1||i===4){
      c.globalAlpha=garlandAlpha*(.55+.45*fullness)
      c.drawImage(trim,i===0?266:2,52,256,72,-3,6,w+6,17)
    }
    c.restore()
  }
  for(const [i,[x,y]] of trimPosts.entries()){
    const shield=i===2
    const w=shield?12:8
    c.drawImage(trim,shield?46:i===0||i===3?90:2,128,38,52,x-w/2,y+3,w,w*52/38)
  }
  c.restore()
}

export function paintBanksAt(c,atlas,s,context,lists,trim){
  paintGalleryTrim(c,trim,s,context)
  const count=attendance(s,context)
  if(count<=0)return
  let group=cache.get(atlas)
  const seed=s.seed^Math.imul(context.event.day,761)
  if(!group || group.seed!==seed){
    group={g:group?.g??plate(584,144),seats:seating(seed),seed}
    cache.set(atlas,group)
  }
  const tick=Math.floor(s.seconds*5)
  if(tick!==group.tick || Math.abs(group.count-count)>.5){
    paintBanks(group.g,atlas,group.seats,count,context,tick/5,lists)
    group.tick=tick
    group.count=count
  }
  c.save()
  c.filter="brightness(1.12) contrast(1.11) saturate(1.04)"
  c.drawImage(group.g.canvas,724*800/1672,521*450/941,292*800/1672,72*450/941)
  c.restore()
}
