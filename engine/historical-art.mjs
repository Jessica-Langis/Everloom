import {visualState,stage,registry} from './structures.mjs'
import {ownerOf} from './settlements.mjs'
import {historyCells} from '../art/history/cells.mjs'

// Native rectangles measured on the final plate (including villageAir).
// dx is the horizontal displacement of the bottom edge from the ridge.
const views={panorama:[],kingdom:[],tournament:[],coast:[]}
function place(id,part,kind,rects){
  for(const [view,[x,y,w,h,dx=0,dy=0]] of Object.entries(rects)){
    if(!registry[id].anchors[view]||!registry[id].parts[part])throw Error(id+'.'+part)
    views[view].push({id,part,kind,x,y,w,h,dx,dy,owner:ownerOf(id)})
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

function material(kind,state){
  if(kind==='fort')return ({neglected:'lichen',damaged:'breach',ruined:'foliage'})[state]??material('wall',state)
  if(kind==='gate')return ({closed:'portcullis',damaged:'gateBreach',ruined:'gateMoss'})[state]
  const worn=state==='neglected'||state==='inherited'
  if(kind==='flue')return state==='damaged'?'chimney':material('wall',state)
  if(kind==='pane')return state==='damaged'?'brokenPane':state==='ruined'?'boarded':worn?'ivyPane':null
  if(kind==='entry')return state==='damaged'?'brokenDoor':state==='ruined'?'barred':null
  return kind+state[0].toUpperCase()+state.slice(1)
}

export function paintHistory(c,atlas,view,s,left=0,span=800){
  if(!atlas||!s.buildings||!views[view])return
  const master=view==='panorama',scale=master?450/724:800/1672
  c.save()
  c.scale(scale,master?scale:450/941)
  for(const row of views[view]){
    const {id,part,owner,kind,x,y,w,h,dx,dy}=row
    if((x+w+Math.max(dx,0))*scale<left||(x+Math.min(dx,0))*scale>left+span)continue
    const b=s.buildings[id],component=b?.components[part]
    if(!component)continue
    const info=visualState(component,b,s.settlements?.[owner]?.generation)
    const state=kind==='gate'&&s.life?.tournament?.closed?'closed':info.permanent?'ruined':info.state==='weathered'||info.state==='inherited'?
      (stage(component.condition)==='neglected'?'neglected':info.state):info.state
    if(state==='original')continue
    const key=material(kind,state)
    if(!key)continue
    const alpha=state==='weathered'?.18+1.6*(.8-component.condition):
      state==='inherited'?.38:state==='restored'?.62:state==='neglected'?.62:.86
    c.save()
    c.globalAlpha*=alpha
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
  c.restore()
}

place('keep.tower','masonry','fort',{
  panorama:[1684,147,13,31],kingdom:[1360,113,28,68],tournament:[1338,77,22,19]})
place('keep.tower','battlements','wall',{
  panorama:[1680,139,20,6],kingdom:[1357,99,64,12],tournament:[1316,63,43,9]})
place('keep.turret','masonry','fort',{
  panorama:[1662,178,9,24],kingdom:[1210,185,26,65],tournament:[1259,133,39,74]})
place('keep.curtain','masonry','fort',{
  panorama:[1717,203,13,10],kingdom:[1454,211,49,23],tournament:[1209,194,16,55]})
place('keep.curtain','battlements','wall',{
  kingdom:[1415,195,84,9,0,5],tournament:[1175,184,47,8,0,-9]})
place('keep.garden','terrace','fort',{kingdom:[977,308,65,19,0,-10],tournament:[1102,389,86,9]})
// Only the Tournament plate has an unambiguous frontal opening.
place('keep.gate','doors','gate',{tournament:[1450,221,38,30]})
place('keep.gate','arch','fort',{tournament:[1444,209,46,10]})
