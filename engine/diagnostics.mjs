// Only instantiated on explicit request. Report CPU submission times separately
// from delivered frame intervals. No GPU readbacks, timers or durable storage.
function distribution(values){
  if(!values.length)return null
  const sorted=values.slice().sort((a,b)=>a-b)
  const percentile=p=>sorted[Math.ceil(sorted.length*p)-1]
  return {count:sorted.length,median:percentile(.5),p95:percentile(.95),
    p99:percentile(.99),max:sorted.at(-1)}
}

export function performanceLog(start){
  const trends=[],stalls=[]
  let windowStart=start,prior,previousPhase,frames=[],total=0,stallCount=0
  function summary(now,heap,samples=frames){
    const groups=new Map()
    const intervals=[]
    for(const frame of samples){
      if(!groups.has(frame.phase))groups.set(frame.phase,{draw:[],interval:[]})
      const group=groups.get(frame.phase)
      group.draw.push(frame.cost)
      if(frame.dt!=null){
        intervals.push(frame.dt)
        if(frame.phase===frame.previousPhase)group.interval.push(frame.dt)
      }
    }
    const phases={}
    for(const [name,group] of groups)
      phases[name]={drawMs:distribution(group.draw),intervalMs:distribution(group.interval)}
    const elapsed=intervals.reduce((sum,value)=>sum+value,0)
    return {fromMs:windowStart-start,toMs:now-start,frames:samples.length,
      fps:elapsed?1000*intervals.length/elapsed:null,intervalMs:distribution(intervals),
      stalls:intervals.filter(dt=>dt>100).length,heapBytes:heap??null,phases}
  }
  return {
    pause(){prior=previousPhase=undefined},
    record(now,phase,cost,heap){
      const dt=prior===undefined?null:now-prior
      frames.push({phase,cost,dt,previousPhase})
      total++
      if(dt>100){
        stallCount++
        stalls.push({atMs:now-start,intervalMs:dt,previousPhase,phase,drawMs:cost})
        if(stalls.length>500)stalls.shift()
      }
      previousPhase=phase
      prior=now
      if(now-windowStart>=60000 || frames.length>=18000){
        trends.push(summary(now,heap))
        if(trends.length>1440)trends.shift()
        frames=[]
        windowStart=now
      }
    },
    recent(now,heap){
      return {stats:frames.length?summary(now,heap,frames.slice(-120)):trends.at(-1),stallCount}
    },
    report(now,heap){
      return {elapsedMs:now-start,totalFrames:total,stallCount,stalls:stalls.slice(),
        windows:frames.length?[...trends,summary(now,heap)]:trends.slice()}
    }
  }
}

export function installDiagnostics(canvas,views){
  let log,panel,started,refreshAt
  const heap=()=>performance.memory?.usedJSHeapSize
  function download(){
    const report={version:1,started,browser:navigator.userAgent,
      resolution:[canvas.width,canvas.height],...log.report(performance.now(),heap())}
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
    link.download='Everloom-performance-'+Date.now()+'.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }
  document.addEventListener('keydown',event=>{
    if(event.repeat||event.altKey||event.ctrlKey||event.metaKey)return
    const key=event.key.toLowerCase()
    if(key==='e' && log)download()
    if(key!=='d')return
    if(event.shiftKey){
      panel?.remove()
      panel=log=undefined
      return
    }
    if(panel){
      panel.remove()
      panel=undefined
      return
    }
    if(!log){
      log=performanceLog(performance.now())
      started=new Date().toISOString()
    }
    panel=document.createElement('pre')
    panel.style='position:fixed;left:3%;top:3%;background:#101714ed;color:#fff;padding:14px;font:16px monospace;pointer-events:none'
    document.body.append(panel)
    refreshAt=0
  })
  document.addEventListener('visibilitychange',()=>log?.pause())
  return {
    get active(){return !!log && !document.hidden},
    record(now,depth,cost){
      const phase=typeof depth==='number'?views[depth].id:
        (depth.interrupted?'interrupted':views[depth.from].id)+' → '+views[depth.to].id
      log.record(now,phase,cost,heap())
      if(!panel || now<refreshAt)return
      refreshAt=now+1000
      const {stats:window,stallCount}=log.recent(now,heap())
      const stats=window.intervalMs
      const percentiles=stats?[stats.median,stats.p95,stats.p99].map(x=>x.toFixed(1)).join(' / '):'…'
      panel.textContent=[
        phase+'   '+(window.fps?.toFixed(1)??'…')+' FPS',
        'Median / P95 / P99   '+percentiles+' ms',
        'Draw median   '+window.phases[phase].drawMs.median.toFixed(1)+' ms',
        'Stalls >100 ms   '+stallCount+'    Heap   '+(window.heapBytes?(window.heapBytes/1048576).toFixed(1)+' MiB':'unavailable'),
        'D hide panel   E export JSON'
      ].join('\n')
    }
  }
}
