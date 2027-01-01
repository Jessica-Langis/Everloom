import {workDone} from './repair-progress.mjs'
import {historyCells} from '../art/history/cells.mjs'
import {bodyHeight} from './scale.mjs'
import {routine} from './routines.mjs'
import {drawCell,cellsOf} from './animation.mjs'
import {worksCells} from '../art/people/works-cells.mjs'
import {householdCells} from '../art/homestead/household-cells.mjs'
import {bodyAt} from './household.mjs'

// Construction and restoration (10E). Specs only; they use the 10D.3 routine
// machinery, so every view and reload agrees and nothing is saved. Workers are
// ordinary roster identities (occupation 'laborer'), never duplicates of an
// existing resident, and have their own small cap so a shrinking village crowd
// does not hide a crew.
//
// Effort follows the era's policy and the settlement's life, never a separate
// clock: no work before habitation returns, none during raid, fall or
// abandonment, most in return and restoration, ordinary upkeep otherwise.
const eraEffort={prosperity:.2,unrest:.08,return:.9,restoration:1,renaissance:.3}
export const effort=(life,policy)=>life&&policy.occupied?(eraEffort[life.era]??0)*Math.min(1,life.residents*1.2):0

// 10F.5B. The Homestead crew cap rises from one to three (cottage roofer, carpenter and carrier,
// or the garden mason), a per-district cap that leaves every global budget unchanged.
export const crewCap={kingdom:4,coast:2,panorama:3,tournament:3,homestead:3}

const clearing=(id,district,path,variant,key,start,threshold,at)=>({
  id,district,variant:'stoneWalk',occupation:'laborer',speed:2.2,strides:1.25,key,
  path,stays:[{at:1,secs:1100,animation:variant,rate:.9,pong:true,activity:'clear'}],
  start,threshold,gain:1.4,maxStress:.4,share:effort,seasons:15,crew:true,job:'clear'
})
export const works=Object.freeze([
  // Land clearance (10E.1). Workers come from the lane end to a neglected yard
  // and cut back brush or weed the beds, then walk home. Brush clearing is the
  // return-era job; weeding continues as ordinary upkeep.
  clearing('clear-brush','kingdom',[[176,229,7],[148,227,7]],'brushClear',41,[7.5,10],.3),
  clearing('clear-weeds','kingdom',[[232,229,6.2],[203,227,6.2]],'weed',42,[8,11],.15)
])

// ---- Construction sites (10E.2 to 10E.5) ----------------------------------
// A site follows a registered building. Work exists only while one of its
// components has a pending repair or rebuild order (`c.work`, set by the
// settlement's restoration progress), plus occasional upkeep on dwellings in
// prosperity, unrest and renaissance. When the order completes the building
// has no `work`, so crews, deliveries and equipment all vanish with it.
// Permanent remnants never receive crews. Coordinates are plate units, h is
// the adult height at that depth. `klass` is the rebuilding priority from
// settlements.mjs (0 shelter, 1 roads, crossings and gate, 2 productive, 3 civic).
const hh=y=>Math.round(bodyAt(y)/1.65*10)/10
const sites=Object.freeze([
  {id:'house-a',building:'village.one',district:'kingdom',klass:0,upkeep:true,props:[
    {cell:'timberStack',x:163,y:229.5,h:7,from:0,to:.92},{cell:'barrel',x:171,y:230,h:7,from:.1,to:.9}]},
  {id:'house-b',building:'village.two',district:'kingdom',klass:0,upkeep:true,props:[
    {cell:'scaffold',x:197,y:222,h:6.5,from:.04,to:.9,rebuild:true},{cell:'tileStack',x:181,y:229.5,h:7,from:0,to:.85}]},
  {id:'span',building:'valley.crossing',district:'kingdom',klass:1,props:[
    {cell:'stoneCart',x:548,y:246.5,h:9,from:0,to:.9},{cell:'crates',x:560,y:246,h:9,from:.15,to:.88}]},
  {id:'gate',building:'keep.gate',district:'kingdom',klass:1,props:[
    {cell:'scaffold',x:536,y:141,h:6.5,from:.04,to:.92},{cell:'timberStack',x:578,y:143,h:6.5,from:0,to:.85}]},
  {id:'mill',building:'valley.mill',district:'kingdom',klass:2,props:[
    {cell:'scaffoldTarp',x:740,y:292,h:11,from:.04,to:.92},{cell:'timberStack',x:700,y:294,h:11,from:0,to:.85}]},
  // 10F.5B. The Homestead cottage and its garden wall and gate. Props come from the approved
  // restoration sheets (household atlas) and exist only while a repair order is unfinished.
  // h is the adult height in route units at the prop's depth (scale.mjs multiplies it by 1.65).
  {id:'cottage',building:'fold.cottage',district:'homestead',klass:0,upkeep:true,props:[
    {cell:'p_ladderA',atlas:'household',x:468,y:290,h:hh(290),from:0,to:.92},
    {cell:'p_scaffoldA',atlas:'household',x:362,y:286,h:hh(286),from:.04,to:.9,rebuild:true},
    {cell:'p_tileStack',atlas:'household',x:548,y:306,h:hh(306),from:0,to:.88},
    {cell:'p_timberStack',atlas:'household',x:578,y:316,h:hh(316),from:.05,to:.85},
    {cell:'p_sawhorse',atlas:'household',x:504,y:314,h:hh(314),from:.05,to:.9},
    {cell:'p_wheelbarrow',atlas:'household',x:392,y:312,h:hh(312),from:.1,to:.85}]},
  {id:'garden',building:'fold.garden',district:'homestead',klass:1,props:[
    {cell:'p_stoneMoundB',atlas:'household',x:278,y:300,h:hh(300),from:0,to:.9},
    {cell:'p_barrels',atlas:'household',x:318,y:312,h:hh(312),from:.1,to:.88},
    {cell:'p_gateB',atlas:'household',x:306,y:300,h:hh(300),from:.3,to:.95}]}
])
const slot=(site,role,o)=>({id:`${site}-${role}`,site,role,occupation:'laborer',speed:2.2,strides:1.25,seasons:15,crew:true,
  threshold:.1,gain:1.3,maxStress:.4,...o})
const dwell=(animation,rate,o={})=>[{at:1,secs:o.secs??1500,animation,rate,pong:true,activity:'repair'}]
export const crews=Object.freeze([
  slot('house-a','roofer',{district:'kingdom',variant:'stoneWalk',key:51,start:[7.5,9],
    path:[[62,229,7],[84,221,6.5]],stays:dwell('ladderUp',.45)}),
  slot('house-a','carpenter',{district:'kingdom',variant:'stoneWalk',key:51,lag:20,start:[7.5,9],
    path:[[190,229,7],[152,228,7]],stays:dwell('benchWork',2.2)}),
  slot('house-a','carrier',{district:'kingdom',variant:'timberWalk',key:52,start:[8,10.5],oneway:true,pending:true,
    path:[[232,229,6.5],[176,229,7]]}),
  slot('house-b','carpenter',{district:'kingdom',variant:'stoneWalk',key:53,start:[8,9.5],
    path:[[232,229,6.5],[176,229,7]],stays:dwell('sawWork',2)}),
  slot('house-b','carrier',{district:'kingdom',variant:'sackWalk',key:54,start:[9,11.5],oneway:true,pending:true,
    path:[[240,229,6.3],[206,227,6.3]]}),
  slot('span','mason',{district:'kingdom',variant:'stoneWalk',key:55,start:[7.5,9.5],progress:true,
    path:[[440,251,9],[520,246,9]],stays:[{at:1,secs:2000,animation:'masonLay',rate:0,activity:'repair'}]}),
  slot('span','carrier',{district:'kingdom',variant:'stoneWalk',key:56,start:[8,11],oneway:true,pending:true,
    path:[[430,251,9],[500,246,9]]}),
  slot('gate','mason',{district:'kingdom',variant:'stoneWalk',key:57,start:[7.5,9.5],progress:true,
    path:[[565,142,6.5],[552,141,6.5]],stays:[{at:1,secs:2000,animation:'masonLay',rate:0,activity:'repair'}]}),
  slot('mill','carpenter',{district:'kingdom',variant:'stoneWalk',key:58,start:[7.5,9.5],
    path:[[772,292,11],[712,293,11]],stays:dwell('sawWork',2)}),
  slot('mill','carrier',{district:'kingdom',variant:'timberWalk',key:59,start:[8.5,11],oneway:true,pending:true,
    path:[[776,291,11],[728,293,11]]}),
  // 10F.5B. Homestead crews. The roofer climbs the ladder at the eave, the carpenter works at a
  // bench by the door, a carrier brings timber from the lane, a mason lays the garden wall.
  slot('cottage','roofer',{district:'homestead',variant:'stoneWalk',key:61,start:[7.5,9],
    path:[[566,318,hh(318)],[474,296,hh(296)]],stays:dwell('hsLadderUp',.45)}),
  slot('cottage','carpenter',{district:'homestead',variant:'stoneWalk',key:61,lag:25,start:[7.5,9],
    path:[[604,326,hh(326)],[520,318,hh(318)]],stays:dwell('hhHammerBench',2.2)}),
  slot('cottage','carrier',{district:'homestead',variant:'timberWalk',key:62,start:[8,10.5],oneway:true,pending:true,
    path:[[650,340,hh(340)],[552,318,hh(318)]]}),
  slot('garden','mason',{district:'homestead',variant:'stoneWalk',key:63,start:[7.5,9.5],progress:true,
    path:[[350,316,hh(316)],[292,304,hh(304)]],stays:[{at:1,secs:2000,animation:'hsMason',rate:0,activity:'repair'}]}),
  slot('garden','carrier',{district:'homestead',variant:'sackWalk',key:64,start:[8.5,11],oneway:true,pending:true,
    path:[[420,344,hh(344)],[330,318,hh(318)]]})
])

const eraOf=life=>life?.era
const active=new Set(['prosperity','unrest','return','restoration','renaissance'])
// What a site is doing now: {level, progress, rebuild} or nothing.
export function activity(site,s,life,policy){
  const b=s.buildings?.[site.building]
  if(!b||b.remnant||!policy?.occupied||!life||!active.has(eraOf(life)))return
  let progress=0,n=0,rebuild=false
  for(const c of Object.values(b.components)){
    if(!c.work)continue
    const hour=s.structureHour,t=hour===undefined||!c.base?.hour&&c.base?.hour!==0?.5:workDone(c,hour)
    progress+=Math.min(1,Math.max(0,t));n++;rebuild||=c.work.kind==='rebuild'
  }
  if(n)return {level:.95,progress:progress/n,rebuild,pending:true}
  if(site.upkeep&&policy.maintenance&&b.occupied){
    // A freshly restored house must not immediately rebook the same crew
    // as ordinary upkeep. Resume normal eligibility as its fabric wears.
    if(Object.values(b.components).every(c=>c.base?.condition===1&&c.condition===1))return
    return {level:effort(life,policy),progress:0,rebuild:false,pending:false}
  }
}
const bySite=Object.fromEntries(sites.map(q=>[q.id,q]))
export const siteOf=id=>bySite[id]
export const sitesFor=district=>sites.filter(q=>q.district===district)

export function labor(entry,s,hour,stress,life,policy){
  const spec=works.find(q=>q.id===entry.p.id)
  if(spec)return routine(spec,entry,s,hour,stress,life,policy)
  const crew=crews.find(q=>q.id===entry.p.id)
  if(!crew)return
  const site=bySite[crew.site],a=activity(site,s,life,policy)
  if(!a||crew.pending&&!a.pending)return
  // Finishing: the crew stands down in the last stretch, equipment follows.
  if(a.pending&&a.progress>.97)return
  // Deliveries come while there is something left to build.
  if(crew.pending&&a.progress>.8)return
  const r=routine({...crew,share:()=>a.level,threshold:.1},entry,s,hour,stress,life,policy)
  if(r&&crew.progress&&r.activity==='repair'){
    // Courses rise with the work: the pose is chosen by progress, not by time.
    const n=cellsOf(r.animation).length
    r.phase=Math.min(n-1,Math.floor(a.progress*n))
  }
  return r
}

export function propsOf(s,district,policy,life){
  const out=[]
  for(const site of sitesFor(district)){
    const a=activity(site,s,life,policy)
    if(!a?.pending)continue
    for(const p of site.props){
      if(p.rebuild&&!a.rebuild)continue
      const fade=Math.min(1,Math.max(0,(a.progress-p.from)/.04),Math.max(0,(p.to-a.progress)/.06))
      // Consume local stock at the rate of the repair that owns it.
      const pile=district==='homestead'?['p_tileStack','p_timberStack','p_stoneMoundB'].includes(p.cell):
        p.cell==='timberStack'||p.cell==='tileStack'
      const used=pile ? .7*Math.max(0,(a.progress-p.from)/(p.to-p.from)) : 0
      if(fade>0)out.push({...p,used,cell:p.cell==='p_gateB'&&a.rebuild?'p_gateA':p.cell,h:bodyHeight(district,p.y,p.h),opacity:fade,site:site.id})
    }
  }
  return out.sort((a,b)=>a.y-b.y)
}
export function paintProps(c,art,list,left,right,yard=false){
  for(const p of list){
    if(p.x+p.h*3<left||p.x-p.h*3>right)continue
    c.save()
    const stockAlpha=c.globalAlpha*p.opacity
    c.globalAlpha=stockAlpha
    if(yard&&p.cell==='p_scaffoldA'){
      // Leave the painted lavender tips in front of the lower uprights.
      c.clip(new Path2D('M260 155H370V276L350 273 348 267 345 274 340 269 337 275 334 265 330 273 325 270 320 277 313 273 306 278 299 274 295 277 289 270 285 275 280 272 260 281Z'))
    }
    c.translate(p.x,p.y)
    c.scale(p.h/64,p.h/64)
    if(p.widthScale)c.transform(p.widthScale,0,p.lean??0,1,0,0)
    c.fillStyle='rgba(58,39,22,.22)'
    c.beginPath()
    const cell=(p.atlas==='household'?householdCells:worksCells)[p.cell][0]
    if(yard){
      // Keep the shadow on the ground, independent of any rail lean.
      c.save()
      if(p.lean)c.transform(1,0,-p.lean/p.widthScale,1,0,0)
      c.scale(cell[2]*cell[5]*.54,4)
      const shade=c.createRadialGradient(0,0,0,0,0,1)
      shade.addColorStop(0,'rgba(48,31,15,.46)')
      shade.addColorStop(1,'rgba(48,31,15,0)')
      c.fillStyle=shade
      c.fillRect(-1,-1,2,2)
      c.restore()
    }else{
      c.ellipse(0,-1,cell[2]*cell[5]*.42,2.6,0,0,Math.PI*2)
      c.fill()
    }
    if(p.used){
      // Lower the painted top behind the ground line without stretching it.
      const [x,y,w,h,pivot,k=1]=cell
      const visible=h*(1-p.used)
      c.drawImage(yard?art.household:art.works,x,y,w,visible,-pivot*k,-visible*k,w*k,visible*k)
    }else if(p.produce&&art.historyArt){
      const alpha=c.globalAlpha
      c.globalAlpha=alpha*(1-p.produce)
      drawCell(c,art.works,cell)
      c.globalAlpha=alpha*p.produce
      c.drawImage(art.historyArt,...historyCells.produceCrates,-31,-44,62,44)
    }else if(yard&&art.yardTools&&p.cell==='p_ladderA'){
      // Keep the original foot and eave contacts. The new rails lean less
      // in the source, so compensate about the foot after the shadow pass.
      c.transform(1,0,-.13,1,0,0)
      c.drawImage(art.yardTools,1,1,81,210,-30,-118,92,118)
    }else if(yard&&art.yardTools&&p.cell==='p_scaffoldA'){
      c.drawImage(art.yardTools,88,1,159,254,-59,-92,110,92)
    }else drawCell(c,p.atlas==='household'?art.household:art.works,cell)
    if(p.grain&&art.workActions){
      // Reuse the deposited grain sack from the miller's last delivery pose.
      c.globalAlpha=stockAlpha*p.grain
      c.drawImage(art.workActions,6*128+78,74,35,22,-8,-61,45,28)
    }
    c.restore()
  }
}
