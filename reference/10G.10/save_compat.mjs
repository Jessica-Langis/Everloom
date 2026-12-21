// Cross-version save and civilization-history check. Usage:
//   node reference/10G.10/save_compat.mjs write SAVES_DIR     (run in the OLD tree, e.g. origin/main)
//   node reference/10G.10/save_compat.mjs verify SAVES_DIR    (run in the NEW tree)
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {advance,createWorld,recover} from '../../engine/world.mjs'
const S=1000,D=24*3600*S
const cases=[[0,5,0],[0,5,45],[0,5,400],[0,45,120],[0,1,730]]
const [mode,dir]=process.argv.slice(2)
const name=(a,seed,d)=>`${dir}/seed${seed}_age${a}_${d}d`
if(mode==='write'){
  fs.mkdirSync(dir,{recursive:true})
  for(const [a,seed,d] of cases){
    const w=advance(createWorld(a,seed),d*D)
    fs.writeFileSync(name(a,seed,d)+'.save.json',JSON.stringify(w))
    // what the same engine produces 60 days later, for cross-version comparison
    fs.writeFileSync(name(a,seed,d)+'.after60.json',JSON.stringify(advance(w,60*D)))
  }
  console.log('wrote',cases.length,'saves')
}else{
  let n=0
  for(const [a,seed,d] of cases){
    const text=fs.readFileSync(name(a,seed,d)+'.save.json','utf8')
    const r=recover(text,null)
    assert.ok(r.world,`save ${seed}/${d}d loads (status ${r.status})`)
    assert.deepEqual(JSON.parse(JSON.stringify(r.world)),JSON.parse(text),`loaded world equals saved world (${seed}/${d}d)`)
    const later=JSON.parse(JSON.stringify(advance(r.world,60*D)))
    const old=JSON.parse(fs.readFileSync(name(a,seed,d)+'.after60.json','utf8'))
    assert.deepEqual(later.clocks.civilization.history,old.clocks.civilization.history,`civilization history after +60 days matches the previous engine (${seed}/${d}d)`)
    assert.deepEqual(later.structures,old.structures,`structures after +60 days match (${seed}/${d}d)`)
    assert.deepEqual(later,old,`entire world after +60 days matches (${seed}/${d}d)`)
    n++
  }
  console.log('verified',n,'saves written by the previous engine: load, history and +60 day continuation identical')
}
