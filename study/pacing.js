export function summarize(intervals) {
  const sorted = [...intervals].sort((a,b)=>a-b)
  return {
    frames: sorted.length,
    p95: sorted[Math.ceil(sorted.length*.95)-1],
    stalls: sorted.filter(ms=>ms>100).length,
    fps: 1000*sorted.length/sorted.reduce((a,b)=>a+b,0)
  }
}

export function monitor(button, output, transition) {
  const download=document.getElementById("report")
  let samples, elapsed, next, last, report
  button.onclick = () => {
    if (samples) return cancel('Check stopped')
    samples = []
    elapsed = 0
    next = 15000
    last = null
    button.textContent = 'Stop check'
    report = ''
  }
  function cancel(message) {
    samples = null
    button.textContent = '10 min check'
    output.textContent = report = message
  }
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && samples) cancel('Check interrupted · tab hidden')
  })
  return (now, paused) => {
    if (!samples) {
      if (!report) output.textContent = paused ? 'Paused' : '1080p · live'
      return
    }
    if (paused) return cancel('Resume animation before measuring')
    if (last !== null) {
      samples.push(now-last)
      elapsed += now-last
    }
    last = now
    if (elapsed >= 600000) {
      const result = summarize(samples)
      const data = {
        study: 'Homestead 2', finished: new Date().toISOString(),
        browser: navigator.userAgent, viewport: [innerWidth,innerHeight],
        internal: [1920,1080], elapsedMs: elapsed, maxMs: samples.reduce((max,ms)=>Math.max(max,ms),0),
        ...result
      }
      if(download.href) URL.revokeObjectURL(download.href)
      download.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
      download.hidden=false
      cancel(result.fps.toFixed(1)+' fps · p95 '+result.p95.toFixed(2)+' ms · '+result.stalls+' stalls >100 ms')
    } else if (elapsed >= next) {
      transition()
      next += 15000
    }
    if (samples) output.textContent = Math.floor(elapsed/1000)+' / 600 s'
  }
}
