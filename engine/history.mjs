import {intervene} from './structures.mjs'
import {advance,changeRate,createWorld,recover} from './world.mjs'

// One read/write transaction serializes checkpoints across tabs. Each writer
// advances the latest stored clock, never a stale local copy.
export function openHistory() {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('everloom.world',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('history')
    request.onerror=()=>reject(request.error)
    request.onblocked=()=>reject(new Error('Database blocked'))
    request.onsuccess=()=>{
      const db=request.result
      db.onversionchange=()=>db.close()
      resolve(db)
    }
  })
}

export function checkpoint(db,now,setting,intervention) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('history','readwrite')
    const history=tx.objectStore('history')
    const primary=history.get('current')
    const backup=history.get('backup')
    let result
    backup.onsuccess=()=>{
      result=recover(primary.result??null,backup.result??null)
      if(result.status==='empty'){
        result.world=createWorld(now,crypto.getRandomValues(new Uint32Array(1))[0])
      }
      if(!result.world) return
      const previous=JSON.stringify(result.world)
      result.world=setting?changeRate(result.world,now,setting.key,setting.rate):advance(result.world,now)
      if(intervention)result.world=intervene(result.world,intervention.id,intervention.action)
      if(result.status!=='recovered') history.put(previous,'backup')
      history.put(JSON.stringify(result.world),'current')
    }
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(tx.error)
  })
}
