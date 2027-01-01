// Assignment 7A · The Living Landscape.
// Independent wildlife encounters across the panorama painting, shared by
// the Western Realm (tapestry), Eastern Tapestry (east) and Whole Tapestry
// (overview). Every encounter belongs to a surveyed habitat in panorama
// units (1350 x 450), so the three views show the same animals in the same
// place at the same world time. Plans are pure functions of seed and world
// time (excursionEngine), so nothing is simulated while unseen and offline
// progression costs nothing. No plan here feeds ecology, footprints or
// trail wear; those still read only the 6B routes.
import {excursionEngine} from './behavior.mjs'
import {visibleNight} from './night.mjs'
import {rainfall} from './rainfall.mjs'
import {meadow} from './meadow.mjs'

export const panoramaWidth=1350
// Developed and ceremonial ground kept clear of ground wildlife. Birds may
// overfly. The tournament box covers the lists, pavilions, spectator field
// and its fenced approach (Assignment 7A §6).
export const protectedAreas=[
  ['tournament lists, pavilions and spectator field',1075,150,1250,245],
  ['tournament approach lane',1092,330,1165,400],
  ['castle and castle hill',955,30,1105,160],
  ['west village and bridge',795,165,915,262],
  ['east village and lower bridge',925,205,1075,268],
  ['mill, mill bridge and lane',200,220,275,258],
  ['valley cottage and yard',392,282,475,328]
]
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
// Apparent size relative to the existing hillside herd (y ~ 240).
export function perspective(y){return Math.max(.43,Math.min(2.2,(y-65)/175))}
// Nominal heights at perspective 1, in panorama units.
export const stature={deer:11,fox:6.8,hare:3.4,horse:13,heron:10.5,squirrel:3.1}
// Natural ground speeds at perspective 1, units per second.
const pace={deer:4.2,fox:3.6,hare:4.8,horse:4.4,heron:1.1,squirrel:6}

// Surveyed ground routes. Ends lie in cover (woodland, reeds, tall grass or
// beyond the painting) so ground visitors can emerge through the foreground.
// species: [name, weight]; depth corrects perspective for slopes that sit
// nearer or farther than their height on the canvas suggests.
export const habitats=[
  {id:'west-estuary',habitat:'estuary',route:[[22,263],[68,259],[116,266]],depth:.72,species:[['heron',1]],interval:186,chance:0.69},
  {id:'west-marsh',habitat:'marsh',route:[[52,327],[102,323],[156,330]],depth:.78,species:[['heron',1]],interval:223,chance:0.62},
  {id:'mill-meadow',habitat:'meadow',route:[[146,302],[188,293],[228,287],[262,283]],depth:.8,species:[['hare',3],['fox',1],['deer',1]],interval:167,chance:0.7},
  {id:'west-hills',habitat:'hills',route:[[258,183],[298,178],[338,176],[378,181]],depth:.95,species:[['deer',3],['fox',1]],interval:214,chance:0.68},
  {id:'far-ridge',habitat:'hills',route:[[300,150],[340,146],[385,149],[420,153]],depth:1,species:[['deer',1]],interval:340,chance:.55},
  {id:'west-foreground',habitat:'meadow',grass:true,route:[[190,374],[245,364],[300,357],[360,353],[420,352],[470,356]],depth:.7,species:[['hare',3],['fox',1.2]],interval:230,chance:.60},
  {id:'west-oak',habitat:'woodland',route:[[346,322],[362,326],[380,331]],depth:.9,species:[['squirrel',1]],interval:170,chance:.55},
  {id:'mid-oak',habitat:'woodland',route:[[521,320],[540,323],[558,327]],depth:.9,species:[['squirrel',1]],interval:190,chance:.55},
  {id:'grove-edge',habitat:'woodland edge',route:[[724,142],[690,150],[652,160],[612,170]],depth:1.1,species:[['deer',3],['fox',.6]],interval:211,chance:0.7},
  {id:'central-meadow',habitat:'grassland',route:[[590,328],[650,323],[710,329],[770,336]],depth:.75,species:[['hare',2],['fox',1],['deer',1.4]],interval:189,chance:0.69},
  {id:'mid-foreground',habitat:'meadow',grass:true,route:[[520,370],[600,362],[680,367],[760,373],[840,371]],depth:.7,species:[['hare',2.5],['fox',1]],interval:250,chance:.55},
  {id:'east-island',habitat:'lake',route:[[930,318],[972,322],[1008,316]],depth:.8,species:[['heron',1]],interval:197,chance:0.7},
  {id:'east-shore',habitat:'riverbank',route:[[1078,372],[1055,374],[1030,372],[1000,369]],depth:.72,species:[['deer',2],['heron',1],['fox',.7]],interval:201,chance:0.71},
  {id:'east-pasture',habitat:'pasture',route:[[1196,272],[1230,274],[1262,270],[1300,262]],depth:.75,species:[['horse',1]],interval:420,chance:.62},
  {id:'east-foreground',habitat:'meadow',grass:true,route:[[905,372],[960,366],[1020,372],[1080,380]],depth:.7,species:[['hare',2.5],['fox',1.2]],interval:240,chance:.57},
  {id:'east-fields',habitat:'far fields',route:[[1238,141],[1280,136],[1322,138],[1352,141]],depth:1,species:[['deer',1]],interval:257,chance:0.65},
  {id:'east-woods',habitat:'woodland edge',route:[[1352,233],[1322,236],[1300,240]],depth:.9,species:[['deer',1.5],['fox',1]],interval:207,chance:0.65}
]

// Seasonal, daylight and weather suitability (Assignment 7A §10).
function suitability(name,{night,wet,season}){
  const winter=season>.78 || season<.04
  // Diurnal species withdraw through dusk and are gone once it is dark.
  const day=1-smooth((night-.15)/.5)
  const rain=1-smooth((wet-.25)/.5)
  switch(name){
    case 'deer':return (.55+.45*day)*rain*.9+.1
    case 'fox':return (.25+.95*night)*(.4+.6*rain)
    case 'hare':return (.35+.65*day)*(winter?.45:1)*rain
    case 'horse':return day>.6?rain*.8+.2:0
    case 'heron':return day*(.5+.5*rain)*(winter?.7:1)
    case 'squirrel':return day*rain*(winter?.5:1)
    default:return 0
  }
}
function conditions(seed,t){
  const night=visibleNight(t)
  return {night,day:1-smooth((night-.15)/.5),wet:rainfall(seed,t).rain,season:meadow(seed,t).phase}
}

function polyline(points){
  const lengths=[0]
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[X,Y]=points[i]
    lengths.push(lengths[i-1]+Math.hypot(X-x,Y-y))
  }
  const total=lengths.at(-1)
  return {total,at(s){
    s=Math.max(0,Math.min(total,s))
    let i=1
    while(i<lengths.length-1 && lengths[i]<s)i++
    const f=(s-lengths[i-1])/(lengths[i]-lengths[i-1]||1)
    const [x,y]=points[i-1],[X,Y]=points[i]
    return {x:x+(X-x)*f,y:y+(Y-y)*f,dx:Math.sign(X-x)}
  }}
}

function hash(a,b,c=0){
  let k=Math.imul(a^0x9e3779b1,0x85ebca6b)^Math.imul(b+1,0xc2b2ae35)^Math.imul(c+7,0x27d4eb2f)
  k=Math.imul(k^(k>>>15),0x2c1b3c6d)
  return ((k^(k>>>13))>>>0)/4294967296
}

// Group sizes per species (Assignment 7A §7: small groups, never herds of
// a size the painting cannot carry at that distance).
function groupSize(name,ctx,zone){
  if(name==='deer' && visibleNight(ctx.time)<.15 && (zone.habitat==='far fields'||zone.habitat==='hills'))return 2+Math.floor(ctx.random()**1.6*7)
  if(name==='deer'){
    // Singles, pairs, small parties and the occasional larger herd.
    const r=ctx.random()
    return r<.28?1:r<.55?2:r<.8?3:4
  }
  if(name==='horse')return 2+Math.floor(ctx.random()*2)
  if(name==='hare'){
    // Mostly solitary, then pairs, with a small family now and then.
    const r=ctx.random()
    return r<.6?1:r<.87?2:3
  }
  return 1
}

function groundEngine(zone,index){
  const line=polyline(zone.route)
  const mid=line.at(line.total/2)
  const scale=perspective(mid.y)*zone.depth
  zone.line=line
  zone.midY=mid.y
  return excursionEngine({
    salt:731000+index*7919,interval:zone.interval,
    plan(ctx){
      const end=(Math.floor(ctx.time/zone.interval)+1)*zone.interval-1
      ctx.add({hidden:true},2+ctx.random()*Math.min(36,zone.interval*.18))
      const env=conditions(ctx.seed,ctx.time)
      // Fewer new visitors leave cover in sustained rain. Existing visits finish.
      const shelter=1-.65*smooth((env.wet-.35)/.4)
      if(ctx.random()>Math.min(.88,zone.chance+.24)*shelter)return
      const name=ctx.choose(zone.species.map(([n,w])=>[n,w*suitability(n,env)]))
      const fit=name?suitability(name,env):0
      if(fit<.2 || ctx.random()>.35+.65*fit)return
      const H=stature[name]*scale
      const count=groupSize(name,ctx,zone)
      const members=[]
      const family=name==='deer'||name==='hare'
      // One watchful deer keeps its head up more than the rest.
      const sentinel=name==='deer' && count>2?Math.floor(ctx.random()*count):-1
      for(let i=0;i<count;i++){
        const young=family && i>0 && ctx.random()<(name==='hare'?.5:.25)
        members.push({
          // Juveniles stay close behind an adult.
          lag:i?members[i-1].lag+H*(name==='horse'?1.7:1.15)*(young?.7:1)*(.75+.6*ctx.random()):0,
          lane:(ctx.random()-.5)*H*.35,phase:ctx.random()*40,young,
          sentinel:i===sentinel,delay:name==='deer'&&i?ctx.random():0})
      }
      // Herd members start and finish each move on their own clocks.
      const stagger=name==='deer' && count>1?2.5+ctx.random()*5:0
      const L=line.total
      const enter=ctx.random()<.5?0:L
      const speed=pace[name]*scale*(.82+.36*ctx.random())
      const fraction=.28+.44*ctx.random()
      // Allow the final follower to emerge before the grazing pause.
      const clearance=Math.min(.82,(members.at(-1).lag+H)/L)
      const feed=L*(count<5?fraction:enter===0?Math.max(clearance,fraction):Math.min(1-clearance,fraction))
      const leave=ctx.random()<.6?L-enter:enter
      const burst=ctx.random()<(name==='hare'?.3:name==='deer'?.14:.08)
      const heron=name==='heron'
      // Herons arrive and depart by air; everything else walks from cover.
      const side=heron?(line.at(feed).x<panoramaWidth/2?-1:1):0
      const crossing=heron?(side<0?line.at(feed).x:panoramaWidth-line.at(feed).x)+20:0
      const arrive=heron?Math.max(3.2,crossing/32):Math.abs(feed-enter)/speed
      const stay={deer:[45,120],fox:[16,50],hare:[20,65],horse:[110,240],heron:[50,130],squirrel:[9,24]}[name]
      let hold=stay[0]+ctx.random()*(stay[1]-stay[0])
      const second=!heron && ctx.random()<(name==='fox'?.7:name==='deer'&&count>2?.55:.35) ? Math.max(.08*L,Math.min(.92*L,feed+(ctx.random()<.5?-1:1)*L*(.12+.1*ctx.random()))) : null
      const shift=second==null?0:Math.abs(second-feed)/speed
      const from=second??feed
      const tail=leave===enter?0:members.at(-1).lag
      const depart=heron?arrive:(Math.abs(leave-from)+tail)/(speed*(burst?2.3:1))
      const total=arrive+hold+shift+(second==null?0:hold*.6)+depart
      const room=end-ctx.time
      if(total>room){
        hold-=(total-room)/(second==null?1:1.6)
        if(hold<6)return
      }
      const base={species:name,zone:zone.id,members,H,flock:count,stagger,sign:Math.sign(feed-enter)||1,x:mid.x}
      if(heron){
        ctx.add({...base,kind:'land',at:feed,side},arrive)
        ctx.add({...base,kind:'feed',at:feed,inDir:-side*line.at(feed).dx,outDir:side*line.at(feed).dx,fish:ctx.random()<.7},hold)
        ctx.add({...base,kind:'leave',at:feed,side},depart)
        return
      }
      ctx.add({...base,kind:'move',from:enter,to:feed},arrive)
      ctx.add({...base,kind:'feed',at:feed,inDir:base.sign,outDir:Math.sign((second??leave)-feed)},hold)
      if(second!=null){
        ctx.add({...base,kind:'move',from:feed,to:second},shift)
        ctx.add({...base,kind:'feed',at:second,inDir:Math.sign(second-feed),outDir:Math.sign(leave-second)},hold*.6)
      }
      ctx.add({...base,kind:'move',from,to:leave,burst,tail},depart)
    },
    pose(a,u){return groundPose(zone,a,u)}
  })
}

// Members keep a fixed spacing behind the arrival direction for the whole
// visit, so moves and pauses join without jumps. During feeding each member
// shuffles a few units on its own clock, every member out of step.
function groundPose(zone,a,u){
  const line=zone.line,L=line.total
  const duration=a.end-a.start,elapsed=u*duration
  const members=[]
  for(let i=0;i<a.members.length;i++){
    const m=a.members[i]
    let poseAge=elapsed,turn=0,lower=0,s,pose='walk',facing,travel=0,lift=0,flap=0
    if(a.kind==='move'){
      const dir=Math.sign(a.to-a.from)||1
      // Spacing is fixed against the arrival direction for the whole visit:
      // followers trail on arrival and lead on a doubled-back departure.
      // Carry the last follower all the way behind cover before expiry.
      const tail=a.tail??0
      const distance=Math.abs(a.to-a.from)+tail
      const lead=Math.min(a.stagger||0,duration*.3)
      const span=duration-lead
      const mu=Math.max(0,Math.min(1,(elapsed-(m.delay||0)*lead)/span))
      const ramp=Math.min(.1,1/span)
      const q=mu<ramp?mu*mu/(2*ramp):mu>1-ramp?1-ramp-(1-mu)**2/(2*ramp):mu-ramp/2
      travel=distance*q/(1-ramp)
      s=a.from+dir*travel-a.sign*m.lag
      facing=dir
      pose=a.burst?'run':'walk'
      if(a.species==='hare')pose=a.burst?'run':'hop'
      // A member waiting its turn stands alert; one that arrived early grazes.
      if(lead>0 && a.species==='deer' && (mu<=0||mu>=1))pose=mu<=0?'look':'graze'
    }else if(a.kind==='feed'){
      const seg=3.6+(m.phase%1)*2.4,k=Math.floor((elapsed+m.phase)/seg)
      // A forager that doubles back takes a few steps beyond the stop,
      // pivots once while planted, then walks back on its outgoing heading.
      const reverse=a.species!=='horse' && a.outDir && a.inDir!==a.outDir
      const middle=duration*(.42+.16*(m.phase%1))
      const pivot=reverse?smooth((elapsed-middle+.75)/1.5):0
      const reach=reverse && duration>12?
        a.inDir*Math.min(a.H*(.35+.3*(m.phase%1)),a.at*.5,(L-a.at)*.5):0
      const outward=smooth((elapsed-middle+4)/2.2)
      const back=smooth((elapsed-middle-1.8)/2.2)
      const drift=reach*(outward-back)
      const step=reach!==0 && ((outward>0 && outward<1)||(back>0 && back<1))
      s=a.at-a.sign*m.lag+drift
      facing=pivot>.5?a.outDir:a.inDir
      travel=Math.abs(reach)*(outward+back)
      poseAge=Math.min(elapsed,elapsed+m.phase-k*seg)
      const r=hash(k,i,a.start|0)
      pose=step?(a.species==='hare'?'hop':'walk'):
        a.species==='heron'?(a.fish && r<.3?'strike':r<.7?'stand':'watch'):
        a.species==='squirrel'?(r<.5?'sit':'forage'):
        r<(m.sentinel?.3:.6)?'graze':r<(m.sentinel?.9:.86)?'look':a.species==='fox'?'sit':'rest'
      if(pivot>0 && pivot<1){
        turn=2*Math.min(pivot,1-pivot)
        pose='turn'
      }
      if(a.species==='horse'){
        const left=duration-elapsed,delay=(m.phase%1)*.7
        const pivot=a.inDir!==a.outDir?smooth((2.5+delay-left)/1.9):0
        turn=2*Math.min(pivot,1-pivot)
        facing=pivot>.5?a.outDir:a.inDir
        const settle=Math.min(elapsed-delay,left-(a.inDir!==a.outDir?3.3:0))
        lower=smooth((settle-.55)/1.4)*smooth(1.8+2*Math.sin(elapsed*.33+m.phase))
        pose=turn?'turn':lower>.5?'graze':'look'
      }
    }else{
      // Herons return to the nearest frame edge after a planted turn.
      const p=line.at(a.at)
      const v=a.kind==='land'?1-u:u
      const H=a.H*perspective(p.y+m.lane)/perspective(zone.midY)
      const edge=a.side<0?-20:panoramaWidth+20
      const x=p.x+(edge-p.x)*v
      const y=p.y+m.lane-H*(1.4*v+.6*Math.sin(Math.PI*v))
      members.push({species:a.species,x,y,ground:p.y+m.lane,h:H,facing:a.kind==='land'?-a.side:a.side,
        pose:v<.08?'brake':'fly',flap:elapsed*2.4,alpha:1,airborne:true})
      continue
    }
    const p=line.at(s)
    const cover=smooth(Math.min(s,L-s)/(a.H*1.4))
    if(cover<=0)continue
    const y=p.y+m.lane
    const height=a.H*(m.young?.68:1)*perspective(y)/perspective(zone.midY)
    // Keep each animal's gait phase independent of changes in lane depth.
    const stride=travel*height/(a.H*(m.young?.68:1))+m.phase*height
    members.push({species:a.species,young:m.young,poseAge,x:p.x,y,h:height,facing:(facing||1)*(p.dx||1),
      pose,coat:a.species==='horse'?(m.phase<20?'bay':'chestnut'):undefined,stride,alpha:1,cover,turn,lower,grass:Boolean(zone.grass),lift,flap})
  }
  return {members}
}

// Sky, water and night routes. Points are panorama units.
const flightLanes={
  // Swallows hawk insects low over the meadows in warm months.
  swallow:[[[120,290],[480,250]],[[560,300],[900,280]],[[880,330],[1260,300]],[[300,230],[700,200]]],
  // Crows and ravens cross the hills and work the cliff tops.
  crow:[[[-30,120],[420,90]],[[380,140],[900,110]],[[1380,120],[860,150]],[[40,150],[260,130]]],
  // Finch and sparrow parties bound between hedges and woodland edges.
  finch:[[[150,240],[520,210]],[[600,215],[960,190]],[[260,300],[640,280]]],
  // Herons travelling between coast, estuary, river and lake.
  heron:[[[-40,175],[200,240]],[[120,320],[420,212]],[[880,215],[1060,300]],[[1380,300],[1010,320]],[[60,250],[-40,190]]],
  // Barn owl quartering the meadows at night.
  owl:[[[150,300],[480,330]],[[560,330],[860,345]],[[900,350],[1250,330]],[[260,190],[620,180]]],
  // Kingfisher dashes along open water.
  kingfisher:[[[300,212],[422,203]],[[930,262],[1065,262]],[[960,335],[1100,338]],[[20,235],[140,238]]]
}
const soaring=[[330,70],[700,60],[1000,55],[180,95],[1220,80]]
const rises=[[972,330],[1040,322],[1100,336],[60,300],[110,345],[24,240],[350,209]]
const sea={x:[18,112],y:136}

function flightEngine(kind,index,options){
  return excursionEngine({
    salt:913000+index*6151,interval:options.interval,
    plan(ctx){
      const end=(Math.floor(ctx.time/options.interval)+1)*options.interval-1
      ctx.add({hidden:true},2+ctx.random()*options.interval*.3)
      const env=conditions(ctx.seed,ctx.time)
      if(ctx.random()>options.chance(env))return
      const lanes=flightLanes[kind]
      let [A,B]=lanes[Math.floor(ctx.random()*lanes.length)]
      if(ctx.random()<.5)[A,B]=[B,A]
      const count=options.count(ctx)
      const altitude=(ctx.random()-.5)*options.wander
      const L=Math.hypot(B[0]-A[0],B[1]-A[1])
      const mean=(A[1]+B[1])/2
      const scale=Math.max(.7,perspective(mean)*(options.depth??1))
      // A distant bird still has to cross its lane inside this plan.
      // The old .2 multiplier made a 450-unit crossing take over 300s
      // in a 95s block, silently dropping the entire encounter.
      const speed=Math.max(options.speed*Math.max(.8,scale)*(.8+.4*ctx.random()),
        L/(end-ctx.time-1))
      const duration=L/speed
      const members=[]
      for(let i=0;i<count;i++)members.push({dx:i?(ctx.random()-.75)*options.spread*scale*2:0,
        dy:i?(ctx.random()-.5)*options.spread*scale:0,phase:ctx.random()*9,rate:.85+.3*ctx.random()})
      ctx.add({species:kind,kind:'fly',from:A,to:B,altitude,members,size:options.size*scale,flock:count},duration)
    },
    pose(a,u){
      const [start,y0]=a.from,[end,y1]=a.to
      // Keep low skims inside their waterway. Other flights cross the
      // frame on the original lane's heading and elevation.
      const skim=a.species==='kingfisher'
      const x0=skim?start:start<end?-80:panoramaWidth+80
      const x1=skim?end:start<end?panoramaWidth+80:-80
      const facing=Math.sign(x1-x0)||1
      const elapsed=u*(a.end-a.start)
      const members=a.members.map((m,i)=>{
        const t=elapsed*m.rate+m.phase
        let x=x0+(x1-x0)*u+m.dx+Math.sin(t*.31)*a.size*.8
        let y=y0+(y1-y0)*u+a.altitude+m.dy+Math.sin(t*.47+i)*a.size*.6
        let glide=0
        if(a.species==='swallow'){
          // Each bird swoops on its own loop while the party drifts.
          x+=Math.sin(t*.9)*a.size*7
          y+=Math.sin(t*1.7+i)*a.size*2.6
        }else if(a.species==='finch'){
          y+=Math.abs(Math.sin(t*2.2))*-a.size*1.4
          glide=Math.sin(t*2.2)>.55?1:0
        }else if(a.species==='crow' || a.species==='owl'){
          glide=Math.sin(t*.7)>.35?1:0
        }else if(a.species==='heron'){
          glide=Math.sin(t*.45)>.6?1:0
        }
        const vx=(x1-x0)/(a.end-a.start)+m.rate*a.size*(.248*Math.cos(t*.31)+
          (a.species==='swallow'?6.3*Math.cos(t*.9):0))
        const bank=skim?Math.min(u,1-u)*Math.abs(end-start):0
        return {species:a.species,x,y,h:a.size,bank:skim?Math.min(1,bank/(a.size*3)):1,facing:Math.sign(vx)||facing,
          pose:glide?'glide':'fly',flap:t*(a.species==='heron'?2.2:a.species==='owl'?2.6:a.species==='crow'?3.2:7.5),
          alpha:1,airborne:true}
      })
      return {members}
    }
  })
}

const aerial=[
  ['swallow',{interval:110,chance:e=>e.night<.3&&e.wet<.35&&e.season>.2&&e.season<.7?.7:0,count:c=>2+Math.floor(c.random()*4),
    wander:40,speed:9,spread:10,size:2.9,depth:.9}],
  ['swallow',{interval:135,chance:e=>e.night<.3&&e.wet<.35&&e.season>.2&&e.season<.7?.55:0,count:c=>1+Math.floor(c.random()*3),
    wander:50,speed:9,spread:10,size:2.9,depth:.9}],
  ['crow',{interval:95,chance:e=>e.day*(e.wet<.6?.62:.25),count:c=>2+Math.floor(c.random()*2),
    wander:30,speed:7,spread:9,size:5.5}],
  ['crow',{interval:120,chance:e=>e.day*(e.wet<.6?.5:.2),count:c=>1+Math.floor(c.random()*3.2),
    wander:30,speed:7,spread:9,size:5.5}],
  ['finch',{interval:105,chance:e=>e.day*(e.wet<.4?.7:.1),count:c=>c.random()<.3?1+Math.floor(c.random()*2):4+Math.floor(c.random()*3),
    wander:25,speed:8,spread:7,size:2.8}],
  ['finch',{interval:140,chance:e=>e.day*(e.wet<.4?.62:.1),count:c=>3+Math.floor(c.random()*3),
    wander:25,speed:8,spread:7,size:2.8}],
  ['heron',{interval:150,chance:e=>e.day*(e.wet<.55?.5:.15),count:()=>1,
    wander:15,speed:6.5,spread:0,size:8,depth:.8}],
  ['owl',{interval:120,chance:e=>e.night>.55&&e.wet<.4?.6:0,count:()=>1,
    wander:12,speed:5.5,spread:0,size:3.4,depth:.8}],
  ['kingfisher',{interval:49,chance:e=>e.day*(e.wet<.4?.76:.05),count:()=>1,
    wander:2,speed:14,spread:0,size:3.4}]
]

// Raptor soaring: slow circles that drift with the air (Assignment 7A §4).
const hawkEngine=excursionEngine({
  salt:96557,interval:260,
  plan(ctx){
    ctx.add({hidden:true},2+ctx.random()*90)
    const env=conditions(ctx.seed,ctx.time)
    if(env.night>.3 || env.wet>.4 || ctx.random()>.55)return
    const [cx,cy]=soaring[Math.floor(ctx.random()*soaring.length)]
    ctx.add({species:'hawk',kind:'soar',cx,cy,radius:22+ctx.random()*26,turn:(ctx.random()<.5?-1:1)*(.11+.06*ctx.random()),
      drift:(ctx.random()-.5)*1.6,size:5.6+ctx.random()*1.5,flock:1},60+ctx.random()*90)
  },
  pose(a,u){
    const e=u*(a.end-a.start)
    const angle=e*a.turn
    const x=a.cx+a.drift*e+Math.cos(angle)*a.radius
    const y=a.cy+Math.sin(angle)*a.radius*.32-(a.cy+35)*(1-smooth(Math.min(u,1-u)*6))
    const facing=Math.sign(a.drift-Math.sin(angle)*a.turn*a.radius)||1
    const flaps=Math.sin(e*.23)>.82
    return {members:[{species:'hawk',x,y,h:a.size,facing,pose:flaps?'fly':'glide',flap:e*3,
      alpha:1,airborne:true}]}
  }
})

// Fish rising on still water: a leap and its rings.
const riseEngine=excursionEngine({
  salt:44371,interval:36,
  plan(ctx){
    ctx.add({hidden:true},1+ctx.random()*30)
    const env=conditions(ctx.seed,ctx.time)
    if(ctx.random()>.78*(1-.6*env.wet)*(env.season>.8||env.season<.1?.3:1))return
    const [x,y]=rises[Math.floor(ctx.random()*rises.length)]
    ctx.add({species:'fish',kind:'rise',x,y,size:3.2*perspective(y),flock:1},4.5)
  },
  pose(a,u){
    const e=u*(a.end-a.start)
    const leap=e<1.1?e/1.1:null
    return {members:[{species:'fish',x:a.x+(leap??1)*a.size*1.2,y:a.y+(leap==null?0:(.35-Math.sin(Math.PI*leap)*1.6)*a.size),
      ground:a.y,origin:a.x,h:a.size,facing:1,pose:leap==null?'ring':'leap',ring:e,alpha:1,airborne:true}]}
  }
})

// A rare distant whale off the western headland (marine visitor).
const whaleEngine=excursionEngine({
  salt:61813,interval:900,
  plan(ctx){
    ctx.add({hidden:true},5+ctx.random()*600)
    const env=conditions(ctx.seed,ctx.time)
    if(env.night>.5 || ctx.random()>.32)return
    const x=sea.x[0]+ctx.random()*(sea.x[1]-sea.x[0]-30)
    ctx.add({species:'whale',kind:'surface',x,dir:ctx.random()<.5?-1:1,blows:2+Math.floor(ctx.random()*2),flock:1},60)
  },
  pose(a,u){
    const e=u*60,period=60/a.blows,k=Math.min(a.blows-1,Math.floor(e/period)),local=(e-k*period)/period
    const rise=smooth(local/.18)*smooth((.62-local)/.2)
    return {members:[{species:'whale',x:a.x+a.dir*u*28,y:sea.y,h:3.2,facing:a.dir,pose:'surface',
      rise,blow:local<.3?local/.3:null,alpha:.8,airborne:true}]}
  }
})

export const panoramaLife=[
  ...habitats.map((zone,i)=>({id:zone.id,kind:'ground',life:groundEngine(zone,i)})),
  ...aerial.map(([kind,o],i)=>({id:kind+'-'+i,kind,life:flightEngine(kind,i,o)})),
  {id:'hawk',kind:'hawk',life:hawkEngine},
  {id:'rise',kind:'fish',life:riseEngine},
  {id:'whale',kind:'whale',life:whaleEngine}
]
// Hard bounds (Assignment 7A §12). Engines are independent; at most one
// encounter each. Drawing stops at maxAnimals even in a crowded moment.
export const maxEncounters=panoramaLife.length
export const maxAnimals=48

// Encounters visible in [left, right] panorama units at world time t.
export function panoramaActivity(seed,t,left=0,right=panoramaWidth){
  const out=[]
  for(const {id,kind,life} of panoramaLife){
    const a=life.sample(seed,t)
    if(!a)continue
    const members=a.members.filter(m=>m.x>left-20 && m.x<right+20)
    if(members.length)out.push({id,kind,species:a.species,action:a.kind,start:a.start,end:a.end,members,flock:a.flock,H:a.H??a.size})
  }
  return out
}

// Director awareness (Assignment 7A §11). Bounded and read-only.
export function panoramaInterest(seed,t,left=0,right=panoramaWidth){
  const active=panoramaActivity(seed,t,left,right)
  let notable=0
  for(const a of active){
    if(a.species==='deer' && a.flock>=3 && a.action==='move' && a.H>=5)notable=Math.max(notable,.08)
    else if(a.species==='whale')notable=Math.max(notable,.1)
    else if(a.species==='hawk' || (a.species==='heron' && a.action!=='feed'))notable=Math.max(notable,.06)
    else if(a.flock>=5)notable=Math.max(notable,.05)
  }
  // Comparable to the existing hillside-herd term; never a compulsory visit.
  // A single ordinary encounter is not a reason to stay or travel.
  if(active.length<2 && !notable)return 0
  return Math.min(.12,.02*Math.min(3,active.length)+notable)
}
// Wild land animals near a settlement keep somewhat clear of its people.
// Active settlements hide up to a quarter of their visits, and the hidden share
// returns as residents depart, so reclaimed ground is never emptier than before.
// The hash makes the same encounter always answer the same way.
const settled={'mill-meadow':'coast','west-foreground':'coast','mid-foreground':'kingdom','central-meadow':'kingdom',
  'east-pasture':'kingdom','east-fields':'kingdom','east-foreground':'tournament'}
export function wary(zone,species,start,life){
  const l=life?.[settled[zone]]
  if(!l||!['deer','hare','fox'].includes(species))return false
  return (Math.imul(Math.floor(start*100),2654435761)>>>0)/2**32<.25*l.residents
}
// Read the same neighbouring animals in a crop and the full panorama.
export function watchfulPose(m,zone,threats,s){
  if(!['hare','deer'].includes(m.species)||!['look','graze','rest'].includes(m.pose))return m.pose
  const danger=threats.some(p=>p.species==='fox'?
    Math.abs(p.x-m.x)<76&&Math.abs(p.y-m.y)<48:
    p.species==='hawk'&&m.species==='hare'&&Math.abs(p.x-m.x)<56&&p.y<m.y)
  if(danger)return 'look'
  const life=s.life?.[settled[zone]]
  const phase=s.plants?.[0]?.phase
  if(life?.era==='abandonment'&&phase>.1&&phase<.72&&m.pose==='look'&&!m.young)return 'graze'
  return m.pose
}
export function viewRange(id){
  return id==='east'?[550,1350]:id==='tapestry'?[0,800]:[0,1350]
}
