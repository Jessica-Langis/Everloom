export function startGallery({ctx,canvas,paint,coast,fold,cloudShadow,coastalWeather}) {
  const buttons=[...document.querySelectorAll('[data-view]')]
  const status=document.querySelector('output')
  const byId=id=>document.getElementById(id)
  const captions=[
    'Follow the estuary inland to the mill. Look for a red roof beyond the ridge.',
    'Trace the lane under the oak. The ridge still hides the door.',
    'Watch the seed heads as the hare crosses the yard.'
  ]
  const anchors=[[446,291],[536,271],[509,121]]
  let depth=1, target=1, time=0, last, dwell=0, direction=1
  let touring=false, paused=false

  function select(index,automatic=false) {
    if(!automatic) touring=false
    target=Math.max(0,Math.min(2,index))
    dwell=0
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===target)))
    byId('tour').setAttribute('aria-pressed',String(touring))
    byId('guide').textContent=captions[target]
    canvas.style.cursor=target===2?'zoom-out':'zoom-in'
    status.textContent=['WOVEN PANORAMA','REGIONAL OIL','INTIMATE OIL'][target]
    if(paused) {
      depth=target
      draw()
    }
  }

  function draw() {
    if(depth===2) return paint(time,0,0)
    const from=Math.floor(depth)
    const u=depth-from
    const mix=u*u*(3-2*u)
    // Register both roof openings at peak overlap. The outgoing view
    // expands just enough to keep the canvas covered as its anchor travels.
    const [x,y]=anchors[from], [nextX,nextY]=anchors[from+1]
    const move=Math.min(1,2*mix)
    const zoom=1+move*(from===0?.28:.88)
    if(from===1) paint(time,0,0)
    ctx.save()
    ctx.setTransform(2.4,0,0,2.4,0,0)
    ctx.translate(x+(nextX-x)*move,y+(nextY-y)*move)
    ctx.scale(zoom,zoom)
    ctx.globalAlpha=from===0?1:1-mix
    ctx.drawImage(from===0?coast:fold,-x,-y,800,450)
    ctx.restore()
    ctx.setTransform(2.4,0,0,2.4,0,0)
    if(from===0 && mix>0) {
      ctx.globalAlpha=mix
      ctx.drawImage(fold,0,0,800,450)
    }
    ctx.globalAlpha=from===0?1:1-mix
    cloudShadow(ctx,coastalWeather(time).centre)
    ctx.globalAlpha=1
  }

  function tick(now) {
    const dt=Math.min(.07,(now-(last??now))/1000)
    last=now
    if(!paused) {
      time+=dt
      if(depth===target) {
        dwell+=dt
        if(touring && dwell>=(target===2?12:7)) {
          if(target===2) direction=-1
          if(target===0) direction=1
          select(target+direction,true)
        }
      }
      depth+=Math.sign(target-depth)*Math.min(Math.abs(target-depth),dt/2.4)
      draw()
    }
    requestAnimationFrame(tick)
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i))
  canvas.onclick=()=>select(target===2?1:target+1)
  byId('tour').onclick=()=>{
    touring=!touring
    if(touring && paused) byId('pause').click()
    direction=1
    select(touring?0:target,true)
  }
  byId('pause').onclick=()=>{
    paused=!paused
    byId('pause').textContent=paused?'Resume':'Pause'
  }
  byId('full').onclick=()=>canvas.requestFullscreen()
  document.onkeydown=e=>{
    if(e.key==='ArrowRight') select(target+1)
    if(e.key==='ArrowLeft') select(target-1)
    if(e.code==='Space' && e.target.tagName!=='BUTTON'){
      e.preventDefault()
      byId('pause').click()
    }
  }
  select(1)
  requestAnimationFrame(tick)
}
