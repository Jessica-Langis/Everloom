import {intervene} from './structures.mjs'
import {restoreProsperity,progress,setSpeed,createWorld,recover,owed,settle,observe} from './world.mjs'

// A file from "Save a copy", checked in full before it may replace anything.
// Throws with a message for the person who chose it.
export function readCopy(text,now){
  const {status,world}=text.length<5e6?recover(text,null):{}
  if(status==='newer')throw Error('This copy was saved by a newer version of Everloom. Reload, then try again.')
  if(!world)throw Error('This file is not an Everloom copy, or it is damaged.')
  // A copy from a device whose clock ran ahead must not freeze until we catch up.
  let loaded=progress({...world,through:Math.min(world.through,now)},now)
  while(owed(loaded))loaded=settle(loaded)
  observe(loaded)
  return loaded
}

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

// Keeps saving after a failure: the store is reopened on the next attempt and the
// world watched meanwhile is carried into it. Attempts run one at a time. A
// newer or damaged save is protected and never retried over.
export function keeper(open,write=checkpoint,clock=Date.now){
  let db=null,failures=0,blocked,queue=Promise.resolve()
  async function attempt(setting,live){
    if(blocked)return {blocked}
    try{
      db??=await open()
      const result=await write(db,clock(),setting,undefined,failures?live?.():undefined)
      if(!result.world){
        blocked=result.status
        db.close()
        db=null
        return {blocked}
      }
      failures=0
      return result
    }catch{
      try{db?.close()}catch{}
      db=null
      return {failures:++failures}
    }
  }
  return {
    get db(){return db},
    save:(setting,live)=>queue=queue.then(()=>attempt(setting,live))
  }
}

export function checkpoint(db,now,setting,intervention,live) {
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
      if(intervention?.kind==='load'){
        if(!result.world)return tx.abort()
        let loaded
        try{loaded=readCopy(intervention.text,now)}catch{return tx.abort()}
        const before=JSON.stringify(result.world)
        // The replaced world stays on the device until the next load.
        history.put(before,'preimport')
        history.put(before,'backup')
        history.put(JSON.stringify(loaded),'current')
        result={status:'current',world:loaded}
        return
      }
      // `live` is the world that ran on screen while saving was failing.
      if(live&&result.status==='empty')result={status:'current',world:live}
      if(result.status==='empty'){
        result.world=createWorld(now,crypto.getRandomValues(new Uint32Array(1))[0])
      }
      if(!result.world) return
      const previous=JSON.stringify(result.world)
      // Carry it forward only where it is the same world and further along.
      if(live&&live.seed===result.world.seed&&
        live.clocks.civilization.elapsed>result.world.clocks.civilization.elapsed)result.world=live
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
