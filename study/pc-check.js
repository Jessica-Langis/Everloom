// Optional single-file PC check. Use the standard sampler and scene unchanged.
function preparePcCheck() {
  const start = document.createElement('button')
  const panel = document.createElement('section')
  const note = document.createElement('p')
  const summary = document.createElement('textarea')
  const copy = document.createElement('button')
  const test = byId('test')
  const reportLink = byId('report')
  start.textContent = 'Start 10-minute PC check'
  copy.textContent = 'Copy result'
  summary.readOnly = true
  summary.setAttribute('aria-label','Timing summary')
  summary.style.cssText = 'width:100%;height:6em;margin:1em 0'
  summary.hidden = copy.hidden = true
  summary.style.display = 'none'
  note.textContent = 'Keep this tab visible for ten minutes. The view changes every 15 seconds. Results stay on this device.'
  panel.append(start, note, summary, copy)
  canvas.before(panel)
  let running = false
  let full = false

  function finish(message) {
    running = false
    if (document.fullscreenElement===canvas) document.exitFullscreen().catch(()=>{})
    start.disabled = false
    note.textContent = message
    panel.scrollIntoView({block:'start'})
  }
  start.onclick = async () => {
    if (running) return
    start.disabled = true
    summary.style.display = 'none'
    summary.hidden = copy.hidden = true
    reportLink.hidden = true
    copy.textContent = 'Copy result'
    if (state.pause) byId('pause').click()
    if (!state.weather) byId('weather').click()
    if (state.depth) byId('depth').click()
    try { await canvas.requestFullscreen() } catch { /* Keep windowed testing available. */ }
    full = document.fullscreenElement===canvas
    if (document.hidden) return finish('Return to this tab and start again.')
    running = true
    note.textContent = 'Check running. Keep this tab visible. Press Esc to leave full screen.'
    test.click()
  }
  // Leave the ordinary test button available as a stop control during a run.
  test.hidden = true
  const observer = new MutationObserver(()=>{
    if (!running) return
    test.hidden = false
    if (test.textContent !== '10 min check') return
    test.hidden = true
    if (reportLink.hidden) return finish(output.textContent)
    full = full && document.fullscreenElement===canvas
    const mode = full ? 'full screen' : 'windowed or mixed'
    summary.value = 'Everloom Coastal Breeze · ' + mode + ' · 1080p · 10 minutes · ' + output.textContent
    summary.hidden = copy.hidden = false
    summary.style.display = 'block'
    finish('Check complete. Copy the result or save the timing report below.')
  })
  observer.observe(test,{childList:true})
  document.addEventListener('fullscreenchange',()=>{
    if (running && document.fullscreenElement!==canvas) full=false
  })
  copy.onclick = async () => {
    summary.select()
    try {
      await navigator.clipboard.writeText(summary.value)
      copy.textContent = 'Copied'
    } catch {
      note.textContent = 'Result selected. Press Ctrl+C or Command+C to copy.'
    }
  }
}
preparePcCheck()
