import {views} from './destinations.mjs'
// Procedural sound only. No context or samples until the listener opts in.
export function levels(depth,seconds,wind,rain=0,damp=0) {
  if(typeof depth==='object'){
    const a=levels(depth.from,seconds,wind,rain,damp)
    const b=levels(depth.to,seconds,wind,rain,damp)
    return a.map((value,i)=>value+(b[i]-value)*depth.mix)
  }
  if(views[depth]?.water){
    const surge=.5+.28*Math.sin(seconds*.31)+.22*Math.sin(seconds*.73)
    const air=Math.max(0,Math.cos(seconds*.23)*Math.sin(seconds*.57))**8
    return [.082+.036*surge,.012+.014*surge,0,.004+.009*rain+.017*air]
  }
  if(views[depth]?.art==='panorama')depth=0
  else if(views[depth]?.territory==='kingdom')depth=2
  if(depth===3){
    const [,air,leaves,water]=levels(2,seconds,wind,rain,damp)
    return [0,.6*air,.85*leaves,.55*water]
  }
  const yard=Math.max(0,depth-1)
  const coast=1-Math.abs(depth-1)
  const swell=.5+.32*Math.sin(seconds*.75)+.18*Math.sin(seconds*1.19)
  return [
    (.16+.13*coast-.13*yard)*(.38+swell),
    (.048+.064*coast+.035*yard)*(.7+wind),
    (.006+.052*yard)*(.35+wind),
    (.042+.045*yard)*rain+.008*yard*damp
  ]
}

export function ambience(button) {
  let context,master,voices,sleepTimer,enabled=false,last=-1
  function setup() {
    context=new AudioContext()
    master=context.createGain()
    master.gain.value=0
    master.connect(context.destination)
    voices=[185,560,3200,1650].map((hz,i)=>{
      const source=context.createBufferSource()
      const buffer=context.createBuffer(2,context.sampleRate*(5+i),context.sampleRate)
      for(let channel=0;channel<2;channel++){
        const samples=buffer.getChannelData(channel)
        for(let j=0;j<samples.length;j++) samples[j]=Math.random()*2-1
      }
      source.buffer=buffer
      source.loop=true
      const filter=context.createBiquadFilter()
      filter.type=i===0?'lowpass':'bandpass'
      filter.frequency.value=hz
      filter.Q.value=.8
      const volume=context.createGain()
      volume.gain.value=0
      source.connect(filter).connect(volume).connect(master)
      source.start()
      return volume.gain
    })
  }
  function sync(){
    if(!context) return
    clearTimeout(sleepTimer)
    const audible=enabled && !document.hidden
    master.gain.setTargetAtTime(audible ? .48 : 0,context.currentTime,.08)
    if(audible && context.state==='suspended') context.resume().catch(()=>{})
    if(!audible) sleepTimer=setTimeout(()=>context.suspend().catch(()=>{}),600)
    button.textContent=enabled?'Sound on':'Sound off'
    button.setAttribute('aria-pressed',String(enabled))
  }
  button.onclick=async()=>{
    try{
      if(!context) setup()
      clearTimeout(sleepTimer)
      if(!enabled) await context.resume()
      enabled=!enabled
      sync()
    } catch {
      button.textContent='Sound unavailable'
      button.disabled=true
    }
  }
  document.addEventListener('visibilitychange',sync)
  return (depth,scene)=>{
    if(!enabled || context.currentTime-last<.1) return
    last=context.currentTime
    // The existing mix already accounts for enclosure. Remove the snow
    // fraction from rain noise at each endpoint of a camera move.
    const sites=scene.environment?.sites
    const liquid=i=>{
      if(!sites)return scene.rain
      const {rain,snow}=sites[views[i]?.climate??i]
      return rain+snow>0?scene.rain*rain/(rain+snow):0
    }
    const sample=d=>{
      const i=Math.floor(d),f=d-i
      return f?liquid(i)*(1-f)+liquid(i+1)*f:liquid(i)
    }
    const rain=typeof depth==='object'?sample(depth.from)*(1-depth.mix)+sample(depth.to)*depth.mix:sample(depth)
    const mix=levels(depth,scene.seconds,scene.wind,rain,scene.damp)
    voices.forEach((gain,i)=>gain.setTargetAtTime(mix[i],last,.18))
  }
}
