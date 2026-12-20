import {intervene} from './structures.mjs'
import {restoreProsperity,progress,setSpeed,createWorld,recover,owed,settle} from './world.mjs'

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
    const restoring=intervention?.kind==='prosperity'
    let result
    backup.onsuccess=()=>{
      result=recover(primary.result??null,backup.result??null)
      // Never manufacture a replacement or intervene on an unverified save.
      if(restoring&&result.status!=='current')return tx.abort()
      if(result.status==='empty'){
        result.world=createWorld(now,crypto.getRandomValues(new Uint32Array(1))[0])
      }
      if(!result.world) return
      const previous=JSON.stringify(result.world)
      result.world=setting?setSpeed(result.world,now,setting.speed):progress(result.world,now)
      // Owed history is resolved before the save, so a stored world is never
      // behind its own clock and no stale structure is ever shown after a load.
      while(owed(result.world))result.world=settle(result.world)
      if(intervention&&!restoring)result.world=intervene(result.world,intervention.id,intervention.action)
      // Last saves written before the shared-realm format and before the unified
      // clock are kept once each, so a rollback is a key swap. Nothing else
      // ever overwrites them.
      if(typeof primary.result==='string'){
        const keep=(key,test)=>{if(test)history.get(key).onsuccess=e=>{if(e.target.result===undefined)history.put(primary.result,key)}}
        keep('premigration',!primary.result.includes('"realms"'))
        keep('premigration-2',primary.result.includes('"realms"')&&!primary.result.includes('"speed"'))
      }
      if(restoring){
        // The rolling backup is replaced by ordinary saves. Retain this point
        // separately until the next confirmed restore. Both writes and both
        // readbacks are in the same transaction, including across tabs.
        const before=JSON.stringify(result.world)
        const verified=(key,text,next)=>{
          history.put(text,key)
          history.get(key).onsuccess=event=>{
            const saved=event.target.result
            if(saved!==text||recover(saved,null).status!=='current')return tx.abort()
            next?.()
          }
        }
        verified('preprosperity',before,()=>{
          const restored=restoreProsperity(result.world)
          history.put(before,'backup')
          verified('current',JSON.stringify(restored))
          result.world=restored
        })
        return
      }
      if(result.status!=='recovered') history.put(previous,'backup')
      history.put(JSON.stringify(result.world),'current')
    }
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(tx.error)
  })
}
