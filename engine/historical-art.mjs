import {lightOffset} from './night.mjs'
import {visualState,stage,registry} from './structures.mjs'
import {ownerOf} from './settlements.mjs'
import {historyCells} from '../art/history/cells.mjs'
import {homesteadArt} from './homestead-art.mjs'

// Native rectangles measured on the final plate (including villageAir).
// dx is the horizontal displacement of the bottom edge from the ridge.
export const historyFaces={panorama:[],kingdom:[],tournament:[],coast:[],homestead:[]}
function place(id,part,kind,rects){
  for(const [view,[x,y,w,h,dx=0,dy=0]] of Object.entries(rects)){
    if(!registry[id].anchors[view]||!registry[id].parts[part])throw Error(id+'.'+part)
    historyFaces[view].push({id,part,kind,x,y,w,h,dx,dy,owner:ownerOf(id)})
  }
}
place('village.one','roof','roof',{
  panorama:[1388,281,22,14,7],kingdom:[177,401,25,20,-14],tournament:[375,397,31,12,-8]})
place('village.two','roof','roof',{
  panorama:[1322,304,29,16,9],kingdom:[208,399,11,16,-9],tournament:[254,409,19,12,-7]})
place('village.bank','roof','roof',{panorama:[1410,377,25,16,10]})
place('village.bank','masonry','wall',{panorama:[1417,396,15,13]})
place('village.one','chimney','flue',{panorama:[1413,278,5,15],kingdom:[191,389,6,13],tournament:[414,389,5,14]})
place('village.two','chimney','flue',{panorama:[1351,300,5,11],kingdom:[210,396,5,10],tournament:[230,384,5,12]})
place('village.two','masonry','wall',{panorama:[1333,322,25,15]})
place('village.two','windows','pane',{panorama:[1346,331,7,10]})
place('village.one','timber','beam',{panorama:[1403,315,17,2],kingdom:[183,432,26,3]})
place('village.one','shutters','pane',{kingdom:[186,435,9,13],tournament:[381,424,7,11]})
place('village.one','door','entry',{panorama:[1429,323,7,14],kingdom:[198,453,9,16]})
place('village.one','foundation','wall',{panorama:[1411,336,14,5]})

// Existing ivy, weathering and loss still own the damaged cottage roof.
// Restrict new tile patches to survived or replaced courses.
place('fold.cottage','roof','patch',{
  panorama:[672,486,24,11,-10,-3],coast:[1005,546,102,61,-55,-14],
  homestead:[421,104,66,39,-34,-12]})
place('fold.cottage','chimney','flue',{
  panorama:[719,459,12,18],coast:[1172,463,35,55],homestead:[550,44,24,38]})
place('fold.cottage','door','entry',{homestead:[407,196,35,73]})
place('fold.cottage','timber','beam',{homestead:[402,184,46,10]})
place('fold.garden','wall','fort',{homestead:[583,235,46,26,0,-3]})

// Fraction of a returning settlement's households in place (about a seventh to
// three fifths during the return), eased from 0 so the first frame is unchanged.
const settle=occupancy=>{const t=Math.min(1,Math.max(0,(occupancy-.12)/.45));return t*t*(3-2*t)}
export function material(kind,state){
  if(kind==='patch')return ['restored','rebuilding','inherited'].includes(state)?material('roof',state):null
  if(kind==='path')return ({inherited:'worn',weathered:'worn',restored:'paving',rebuilding:'gravel'})[state]??'turf'
  // 10C. A neglected or lost lane is grown over. Restoration reuses the 9F gravel and paving.
  if(kind==='road')return ({weathered:'track',inherited:'track',damaged:'rut',rebuilding:'gravel',restored:'paving',neglected:'laneOvergrown',ruined:'laneOvergrown'})[state]??'verge'
  if(kind==='fort')return ({neglected:'lichen',damaged:'breach',ruined:'foliage'})[state]??material('wall',state)
  if(kind==='gate')return ({closed:'portcullis',damaged:'gateBreach',ruined:'gateMoss'})[state]
  const worn=state==='neglected'||state==='inherited'
  // 10B. Chimney bodies and keep ashlar are faces. Roof gaps are partial overlays
  // inside one painted slope, never a replacement silhouette.
  if(kind==='flue')return ({damaged:'chimney',weathered:'flueWeathered',neglected:'flueNeglected',restored:'flueRestored'})[state]??material('wall',state)
  if(kind==='rampart')return ({weathered:'keepWeathered',restored:'keepRestored',inherited:'keepInherited'})[state]??material('fort',state)
  if(kind==='gap')return ({damaged:'roofGap',ruined:'roofRafters',restored:'roofRepair'})[state]
  if(kind==='pane')return state==='damaged'?'brokenPane':state==='ruined'?'boarded':worn?'ivyPane':null
  if(kind==='entry')return ({neglected:'doorNeglected',damaged:'brokenDoor',ruined:'barred',restored:'rehung',inherited:'oldDoor'})[state]
  return kind+state[0].toUpperCase()+state.slice(1)
}

export function paintHistory(c,atlas,view,s,left=0,span=800,covered){
  if(!atlas||!s.buildings||!historyFaces[view])return
  const master=view==='panorama',scale=master?450/724:view==='homestead'?1:800/1672
  c.save()
  c.scale(scale,master||view==='homestead'?scale:450/941)
  for(const row of historyFaces[view]){
    const {id,part,owner,kind,x,y,w,h,dx,dy}=row
    if((x+w+Math.max(dx,0))*scale<left||(x+Math.min(dx,0))*scale>left+span)continue
    // 10F.5B. The approved cottage carries its own wear layers; these faces belong to the old ruin plate.
    if(homesteadArt.active&&(id==='fold.cottage'||id==='fold.garden'))continue
    const b=s.buildings[id],component=b?.components[part]
    // A surveyed structural mask (10H.4) replaces the older rectangular face.
    if(!component||covered?.(view,id,part,kind))continue
    // Original sound stonework already spans the arch. Avoid atlas rectangles
    // across the openings and let the mill's own tile repairs carry roof wear.
    if(homesteadArt.active&&(id==='fold.mill'||id==='fold.crossing')){
      if(part==='roof'||(!b.remnant&&!component.work&&component.condition>=.9))continue
    }
    const info=visualState(component,b,s.settlements?.[owner]?.generation)
    let state=info.permanent?'ruined':info.state
    if((state==='weathered'||state==='inherited')&&stage(component.condition)==='neglected')state='neglected'
    const watch=s.life?.tournament
    if(kind==='gate'&&(watch?.closed||watch?.era==='unrest'&&watch.unrest>.6))state='closed'
    if(state==='original')continue
    // Sound arch stones are already painted. No rectangular replacement
    // across the banner, joints or water after the work order clears.
    if((id==='valley.crossing'||id==='village.crossing')&&state==='restored')continue
    const key=material(kind,state)
    if(!key)continue
    const alpha=state==='weathered'?.18+1.6*(.8-component.condition):
      state==='inherited'?.38:state==='restored'?.62:state==='neglected'?.62:.86
    // 10F.3. The new generation's survivors read as old only as settlers arrive,
    // so the whole settlement never changes in one frame when the return begins.
    const unit=s.settlements?.[owner]
    const arrive=state==='inherited'&&unit?.era==='return'?settle((unit.occupancy??1)):1
    if(arrive<=0)continue
    c.save()
    c.globalAlpha*=(view==='homestead'?alpha*.72:alpha)*arrive
    c.transform(1,dy/w,dx/h,1,x,y)
    if(kind==='gate'){
      c.beginPath()
      c.arc(w/2,w/2,w/2,Math.PI,2*Math.PI)
      c.lineTo(w,h)
      c.lineTo(0,h)
      c.clip()
    }
    c.drawImage(atlas,...historyCells[key],0,0,w,h)
    c.restore()
  }
  paintGround(c,atlas,view,s,left/scale,(left+span)/scale)
  c.restore()
}

place('keep.tower','masonry','rampart',{
  panorama:[1684,147,13,31],kingdom:[1360,113,28,68],tournament:[1338,77,22,19]})
place('keep.tower','battlements','wall',{
  panorama:[1680,139,20,6],kingdom:[1357,99,64,12],tournament:[1316,63,43,9]})
place('keep.turret','masonry','rampart',{
  panorama:[1662,178,9,24],kingdom:[1210,185,26,65],tournament:[1259,133,39,74]})
place('keep.curtain','masonry','rampart',{
  panorama:[1717,203,13,10],kingdom:[1454,211,49,23],tournament:[1209,194,16,55]})
place('keep.curtain','battlements','wall',{
  kingdom:[1415,195,84,9,0,5],tournament:[1175,184,47,8,0,-9]})
place('keep.garden','terrace','fort',{kingdom:[977,308,65,19,0,-10],tournament:[1102,389,86,9]})
// Only the Tournament plate has an unambiguous frontal opening.
place('keep.gate','doors','gate',{tournament:[1450,221,38,30]})
place('keep.gate','arch','fort',{tournament:[1444,209,46,10]})

place('fold.mill','roof','roof',{panorama:[374,347,20,16,-14,2],coast:[413,364,43,34,-32,2]})
place('fold.mill','masonry','wall',{panorama:[357,369,17,11],coast:[384,405,37,14]})
place('valley.mill','roof','roof',{kingdom:[1498,350,54,44,43,8],tournament:[308,414,32,22,-21]})
place('valley.mill','masonry','wall',{kingdom:[1439,425,32,32],tournament:[282,441,16,25]})
place('valley.mill','chimney','flue',{kingdom:[1556,330,23,32],tournament:[304,409,4,8]})
place('valley.mill','windows','pane',{kingdom:[1474,382,22,25],tournament:[314,442,5,8]})
place('valley.mill','door','entry',{tournament:[299,462,10,14]})
place('valley.windmill','masonry','fort',{panorama:[2105,226,18,8]})
place('fold.crossing','parapet','wall',{panorama:[327,383,34,4],coast:[344,440,62,9,0,12]})
place('fold.crossing','arch','fort',{panorama:[364,394,12,7],coast:[298,451,32,10,0,-7]})
place('valley.crossing','parapet','wall',{panorama:[1645,390,31,5],kingdom:[1084,516,42,6,0,-2]})
place('valley.crossing','arch','fort',{panorama:[1670,399,13,5,0,5],kingdom:[1091,534,34,8,0,-5]})
place('village.crossing','parapet','wall',{panorama:[1520,325,39,5],tournament:[525,436,55,5]})
place('village.crossing','arch','fort',{panorama:[1512,335,13,8],tournament:[519,444,21,13]})
place('fold.lane','surface','road',{panorama:[424,435,11,21,-15],coast:[467,519,18,48,-35]})

// Called inside the existing unit-circle wheel transform, before bearings.
export function rimWear(c,atlas,s,id){
  const b=s?.buildings?.[id]
  if(!atlas||!b)return
  const {state,permanent}=visualState(b.components.wheel,b,s.settlements?.[ownerOf(id)]?.generation)
  if(id==='fold.mill'&&!permanent&&state==='restored')return
  if(state==='original'&&!permanent)return
  const key=material('beam',permanent?'ruined':state)
  c.save()
  c.globalAlpha*=.78
  c.drawImage(atlas,...historyCells[key],-.34,-.98,.68,.16)
  c.restore()
}

// 10B roof damage. Each gap is an inset of the surveyed roof slope, so the
// shear, bounds and ownership stay those of the 9F rows. The Fold cottage is
// excluded: its legacy loss and ivy masks own that roof.
function gap(id,fx,fy,fw,fh){
  for(const [view,rows] of Object.entries(historyFaces)){
    for(const r of rows.filter(r=>r.id===id&&r.part==='roof'&&r.kind==='roof')){
      historyFaces[view].push({...r,kind:'gap',x:r.x+r.w*fx+r.dx*fy,y:r.y+r.h*fy+r.dy*fx,
        w:r.w*fw,h:r.h*fh,dx:r.dx*fh,dy:r.dy*fw})
    }
  }
}
gap('village.one',.22,.18,.56,.6)
gap('village.two',.2,.2,.6,.58)
gap('village.bank',.25,.2,.55,.6)
gap('valley.mill',.2,.22,.55,.55)
gap('fold.mill',.2,.2,.55,.6)

place('lists.gallery','benches','beam',{tournament:[743,564,105,6,0,-1]})
place('lists.gallery','benches','beam',{tournament:[875,572,113,6,0,-2]})
place('lists.gallery','posts','beam',{panorama:[1835,338,99,6],tournament:[733,548,84,5]})
place('lists.rail','rails','beam',{panorama:[1780,353,34,3,0,9],kingdom:[925,485,87,4,0,-3],tournament:[731,610,108,6,0,-5]})
place('lists.fence','rails','beam',{tournament:[394,721,166,16,0,23]})
place('lists.fence','rails','beam',{tournament:[196,678,167,15,0,30]})
place('lists.approach','surface','path',{kingdom:[1119,492,46,9],tournament:[1160,757,84,35,-18]})

// Ground contacts in native pixels. Fields belong to settlements, not new
// buildings. Strength follows the same habitation and occupancy as 9C.
export const historySites={panorama:[],kingdom:[],tournament:[],coast:[],homestead:[]}
function site(view,district,key,x,y,w,h,rule,id,part){
  historySites[view].push({district,key,x,y,w,h,rule,id,part})
}
site('panorama','kingdom','fallow',1994,270,86,19,'growth')
site('panorama','kingdom','fallowOvergrown',1994,270,86,19,'overgrown')
site('panorama','kingdom','tilled',1994,270,86,19,'tilled')
site('panorama','kingdom','shoots',1994,270,86,19,'crop')
site('kingdom','kingdom','fallow',873,396,62,12,'growth')
site('kingdom','kingdom','fallowOvergrown',873,396,62,12,'overgrown')
site('kingdom','kingdom','tilled',873,396,62,12,'tilled')
site('kingdom','kingdom','shoots',873,396,62,12,'crop')
site('kingdom','tournament','bush',1006,301,29,15,'growth')
site('tournament','tournament','bush',1144,391,32,18,'growth')
site('tournament','tournament','sapling',1098,389,14,21,'growth')
site('tournament','tournament','verge',1038,812,115,31,'growth')
site('tournament','tournament','turf',1259,786,103,29,'growth')
site('panorama','tournament','turf',1809,364,58,10,'growth')
site('coast','homestead','verge',487,524,31,9,'growth')

export const reclaimSpan=.3
function strength(row,s){
  const {district,rule}=row,life=s.life?.[district]
  if(!life)return 0
  if(rule==='remnant')return s.buildings[row.id]?.remnant ? .94 : 0
  if(rule==='work'){
    const b=s.buildings[row.id]
    if(!b?.components[row.part].work||b.remnant)return 0
    if(row.key==='mason')return life.residents>0?daylight(s):0
    return .92
  }
  if(rule==='leftBehind'){
    if(life.era==='fall'||life.era==='raid')return life.departing
    return life.era==='abandonment'||life.era==='rediscovery' ? .9 : 0
  }
  if(rule==='observer')return life.era==='rediscovery'?daylight(s):0
  const summer=1-(s.plants?.[0]?.winter??0)
  // 10C. Overgrowth begins once reclamation passes half, so ordinary fallow stays 9F.
  // It recedes as habitation returns; tilled soil follows restoration progress.
  // 10F.2B. The era model's reclamation tops out near .25 in a normal abandonment,
  // so visual strength is read against that span, not against a full ruin.
  const taken=Math.min(1,life.reclaim/reclaimSpan)
  if(rule==='overgrown')return Math.min(1,Math.max(0,(taken-.5)/.4))*(.6+.4*summer)
  if(rule==='tilled'){
    const u=s.settlements?.village
    return u?.generation>1?life.farming*u.progress*.85:0
  }
  if(rule==='remnantGrowth')return s.buildings[row.id]?.remnant?Math.min(1,taken*1.5)*.8*(.5+.5*summer):0
  if(rule==='growth')return Math.min(1,taken*1.5)*(.52+.48*summer)
  if(rule==='crop'){
    const u=s.settlements?.village
    if(!u?.health)return 0
    const planted=u.generation>1?u.progress:0
    return life.farming*planted*summer*(.45+.45*u.health.food)
  }
  return 0
}

function paintGround(c,atlas,view,s,left,right){
  for(const row of historySites[view]){
    const {x,y,w,h,key}=row
    if(x+w/2<left||x-w/2>right)continue
    const opacity=strength(row,s)
    if(!(opacity>.005))continue
    c.save()
    c.globalAlpha*=opacity
    if(['cart','wagon','mason','scout','timber','stone'].includes(key)){
      c.fillStyle='rgba(43,30,17,.32)'
      c.beginPath()
      c.ellipse(x-w*.06,y-h*.055,w*.52,h*.074,-.04,0,Math.PI*2)
      c.fill()
    }
    const pose=key==='mason'?'mason'+trowel[Math.floor(s.seconds*4)%trowel.length]:key
    if(row.rule==='crop'&&s.plants?.[0]?.seedheads!=null){
      const alpha=c.globalAlpha
      const {seedheads,phase}=s.plants[0]
      // Use the meadow's existing ripening pulse and its receding side.
      const ripe=Math.min(1,seedheads)
      const cut=phase>.61?Math.min(1,(phase-.61)/.12,(1-phase)/.12)*(1-ripe):0
      for(const [cell,share] of [['shoots',1-ripe-cut],['ripeGrain',ripe],['cutRows',cut]]){
        if(share<=0)continue
        c.globalAlpha=alpha*share
        c.drawImage(atlas,...historyCells[cell],x-w/2,y-h,w,h)
      }
    }else c.drawImage(atlas,...historyCells[pose],x-w/2,y-h,w,h)
    c.restore()
  }
}

function daylight(s){
  const hour=(lightOffset(s.seconds)+24)%24
  return Math.max(0,Math.min(1,hour-7,18-hour))*(1-(s.rain??0))
}
// Broken handcart on the verge, clear of the procession. A standing pose
// pauses beside the approach only while visitors are rediscovering the site.
site('tournament','tournament','cart',1113,770,55,35,'leftBehind')
site('tournament','tournament','scout',1252,743,18,27,'observer')
site('kingdom','kingdom','cart',340,481,22,14,'leftBehind')
// 10C. Plough left inside the surveyed Kingdom field footprint (x 842-904).
site('kingdom','kingdom','plough',860,398,26,15,'leftBehind')

// Native ground contacts outside traffic lanes. No additional walk routes.
// The seven mortar poses share a fixed bucket and footing.
const trowel=[0,0,1,2,3,4,5,6,6,5,4,3,2,1]
site('kingdom','kingdom','mason',931,515,18,16,'work','valley.crossing','parapet')
site('kingdom','kingdom','stone',954,514,15,11,'work','valley.crossing','parapet')
site('kingdom','kingdom','scaffold',1451,459,44,39,'work','valley.mill','masonry')
site('tournament','tournament','timber',457,783,44,23,'work','lists.fence','rails')
site('tournament','tournament','wagon',1117,780,64,37,'work','lists.approach','surface')
site('tournament','tournament','scaffold',737,601,41,47,'work','lists.gallery','posts')
site('panorama','kingdom','scaffold',1430,338,19,17,'work','village.one','roof')
site('coast','coast','timber',390,439,20,10,'work','fold.mill','timber')

// A loss in the registry is the only permission to leave permanent debris.
// 10C. Inherited footing beneath the same debris, and growth that never covers the stone.
site('kingdom','kingdom','foundationLow',1538,577,47,22,'remnant','valley.mill')
site('kingdom','kingdom','fallen',1538,577,47,31,'remnant','valley.mill')
site('kingdom','kingdom','ivyMound',1560,577,22,14,'remnantGrowth','valley.mill')
site('tournament','kingdom','rubble',318,481,27,14,'remnant','valley.mill')
site('coast','coast','rubble',392,443,35,14,'remnant','fold.mill')
site('panorama','coast','rubble',367,385,15,7,'remnant','fold.mill')
site('panorama','kingdom','fallen',2108,236,15,10,'remnant','valley.windmill')
site('kingdom','tournament','rubble',1439,270,49,19,'remnant','keep.curtain')
site('tournament','tournament','fallen',1190,287,24,15,'remnant','keep.curtain')
site('panorama','tournament','rubble',1722,219,17,8,'remnant','keep.curtain')
site('tournament','tournament','bush',765,600,59,26,'remnant','lists.gallery')
site('tournament','tournament','bush',391,788,74,44,'remnant','lists.fence')
