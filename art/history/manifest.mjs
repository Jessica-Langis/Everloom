// Join source, extraction and surveyed placement data without shipping the ledger.
import {readFileSync,writeFileSync} from 'node:fs'
import {historyFaces,historySites,material} from '../../engine/historical-art.mjs'
import {registry,visualStates} from '../../engine/structures.mjs'
import {historyCells} from './cells.mjs'
import assert from 'node:assert/strict'
const local=name=>new URL(name,import.meta.url)
const json=name=>JSON.parse(readFileSync(local(name)))
const cells=json('cells.json'),sources=json('sources.json').sheets
// 10B cells come from the committed 10A candidate atlas instead of an external PNG.
const atlases=JSON.parse(readFileSync(new URL('../evolution/atlases.json',import.meta.url)))
const evolution={'art/evolution/10B.webp':{sha256:atlases['10B'].sha256},'art/evolution/10C.webp':{sha256:atlases['10C'].sha256}}
const uses={}
function register(key,site){
  if(!key)return
  assert.ok(cells[key],key)
  ;(uses[key]??=new Set()).add(site)
}
for(const [view,rows] of Object.entries(historyFaces)){
  for(const {id,kind,part} of rows){
    for(const state of [...visualStates.slice(1),'neglected',...(kind==='gate'?['closed']:[])]){
      register(material(kind,state),id+'.'+part+'@'+view)
    }
  }
}
for(const [view,rows] of Object.entries(historySites)){
  for(const {id,part,key,district,rule} of rows){
    if(id)assert.ok(registry[id]?.anchors[view]&&(!part||registry[id].parts[part]),id)
    const where=(id??district)+'.'+(part??rule)+'@'+view
    if(key==='shoots')for(const crop of ['ripeGrain','cutRows'])register(crop,where)
    if(key==='mason')for(let i=0;i<7;i++)register('mason'+i,where)
    else register(key,where)
  }
}
for(const id of ['fold.mill','valley.mill']){
  for(const view of Object.keys(registry[id].anchors)){
    for(const state of visualStates.slice(1))register(material('beam',state),id+'.wheel@'+view)
  }
}
register('produceCrates','market@kingdom')
register('produceCrates','quay@coast')
const rows=['asset\tstate\tmaterial\tstatus\tcomponent or site @ perspective\tmask\tpivot\txywh\tsource xyxy\tsheet\tsha256']
for(const [key,c] of Object.entries(cells)){
  assert.deepEqual(c.cell,historyCells[key])
  const targets=[...(uses[key]??[])].sort()
  rows.push([key,c.state,c.material,targets.length?'integrated':'requires alignment',targets.join(' '),
    c.mask,c.pivot,c.cell,c.evolution?c.evolution+' '+c.source:c.source,c.sheet,(sources[c.sheet]??evolution[c.sheet]).sha256].join('\t'))
}
writeFileSync(local('manifest.tsv'),rows.join('\n')+'\n')
console.log(Object.keys(uses).length,'referenced of',Object.keys(cells).length)
