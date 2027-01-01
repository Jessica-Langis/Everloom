import {hourOfDay,civilDay} from './night.mjs'
import {skyHash} from './night.mjs'

// 10G.4 Homestead hearth. One pure state function drives the window glow and
// the chimney smoke in every view where the cottage is visible. Occupancy
// comes from the shared Western Realm life of the Fold; nothing is stored.
const hClamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const hSmooth=x=>{x=hClamp(x);return x*x*(3-2*x)}

// Chimney and window anchors per view, in each view's own coordinates
// (homestead face = 800x450 logical, coast native 1672x941, panorama 724-high master).
export const hearthAnchors={
  // The close yard and original distant plates have different visible openings.
  homestead:{scale:1,chimney:[570,45,34],windows:[[345.5,204,12,15],[582,204,13.7,17]]},
  coast:{scale:1,chimney:[1201,458,105],windows:[[922,664,13,14],[1234,573,3,8]]},
  panorama:{scale:1,chimney:[725,453,22],windows:[[653,514,2.6,3],[731,493,1.6,3]]},
  mill:{windows:[[393.5,410,2.6,4],[415.5,413,3,3.6]]},
  distantMill:{windows:[[363.5,371,1.3,2],[376,372,1.2,2]]}
}

export function shoreWheel(s){
  const b=s.buildings?.['fold.mill']
  if(b?.remnant||b?.occupied===false||b?.components?.wheel?.work)return 0
  return (s.life?.coast?.mill??1)*hSmooth(((b?.components?.wheel?.condition??1)-.2)/.35)
}

// Stored trade props and deliveries share the original wheel safety threshold.
export function milling(p,s){
  return p.occupied&&p.trade&&shoreWheel(s)>.001&&
    (s.buildings?.['fold.mill']?.components?.wheel?.condition??1)>.3
}

// The western wheel uses the same face, rest angle and clock at every zoom.
export function westernRotation(c,s,draw){
  const share=shoreWheel(s),t=s.seconds
  if(share<.999)draw(0)
  if(share<=.001)return
  c.save()
  if(share<.999)c.globalAlpha*=share
  draw(t*.34+.17*Math.sin(t*.27))
  c.restore()
}

// Settlement occupancy includes a temporary camp. Everyday household
// activity requires actual shelter, not promised repairs or an era label.
export function shelterReady(s,id){
  const b=s.buildings?.[id]
  if(!b)return true // Older previews have no structural record.
  const parts=b.components??{}
  return !b.remnant&&b.occupied!==false&&
    (parts.roof?.condition??1)>=.65&&(parts.masonry?.condition??1)>=.55&&
    (parts.foundation?.condition??1)>=.45&&(parts.door?.condition??1)>=.4
}

// All three cottage projections belong to the Fold, before the front moves inland.
export function foldWeather(s){
  return s.environment?.sites?.[2]??s.environment?.sites?.[1]??s
}
// Stagger each household once per civil day, shared across the valley paintings.
// The public lamps and the keep retain their own all-night illumination.
export function householdRhythm(s,key){
  const t=s.seconds??0,h=s.lightHour??hourOfDay(t)
  const seed=(s.seed|0)^Math.imul(key,7919),day=civilDay(t)
  const wake=4.6+1.5*skyHash(seed,day*3)
  const dusk=17.1+1.6*skyHash(seed,day*3+1)
  const bed=20.6+2.6*skyHash(seed,day*3+2)
  const morning=hSmooth((h-wake)/.55),evening=hSmooth((h-dusk)/.65)
  const awake=morning*(1-hSmooth((h-bed)/.65))
  const lamp=awake*Math.max(1-hSmooth((h-6.2)/.8),evening)
  const fire=awake*(.44+.56*Math.max(1-hSmooth((h-8)/2),evening))
  return {lamp,fire}
}

export function hearthState(s,mill=false){
  const life=mill?s?.life?.coast:s?.life?.homestead
  const building=s?.buildings?.[mill?'fold.mill':'fold.cottage']
  const occupancy=s?.settlements?.[mill?'shore':'fold']?.occupancy??life?.residents??0
  const base={lit:0,smoke:0,windows:[0,0],occupancy:0}
  if(building?.remnant||building?.occupied===false||!life||!(life.residents>0))return base
  if(!mill&&!shelterReady(s,'fold.cottage'))return base
  const seconds=s.seconds??0
  // Lamps follow the light being shown (10G.12 override); schedules stay on the real clock.
  const hour=s.lightHour??hourOfDay(seconds),day=civilDay(seconds),seed=s.seed|0
  const presence=hClamp(Math.min(life.residents*1.2,occupancy*1.5))
  const dark=hClamp(s.sky?.shade??0)
  // Lamps are lit from dusk until a per-day bedtime; some nights the household
  // sleeps early; a few rise before dawn.
  const bed=21.2+2.6*skyHash(seed^7711,day)
  const early=skyHash(seed^5309,day)<.18
  const rise=skyHash(seed^1913,day)<.3
  const evening=hSmooth((hour-17)/1.6)*(1-hSmooth((hour-(early?bed-1.5:bed))/.7))
  const morning=rise?hSmooth((hour-4.4)/.5)*(1-hSmooth((hour-5.9)/.6)):0
  const gate=Math.max(evening,morning)*hClamp(.25+dark*1.4)*presence
  const flick=i=>.82+.1*Math.sin(seconds*(.9+.31*i)+seed*.13+i)+.06*Math.sin(seconds*(2.3+.7*i)+i*4.1)
  const second=hSmooth((hour-17.5-.5)/1.4)*(1-hSmooth((hour-(early?bed-2:bed-.5))/.6))
  const windows=[gate*flick(0)*(.85+.15*second),gate*flick(1)*second]
  // Smoke: chores in the morning and evening, little at midday, more in the cold.
  const activity=.28+.62*Math.max(hSmooth((hour-5.5)/1.2)*(1-hSmooth((hour-10)/1.8)),
    hSmooth((hour-16)/1.5)*(1-hSmooth((hour-bed-.5)/.8)))+.1*hSmooth((hour-11)/1.5)*(1-hSmooth((hour-14)/1.5))
  const air=foldWeather(s)
  const cold=hClamp((s.plants?.[0]?.winter??0)*.7+(s.sky?.shade??0)*.2+
    (air.rain??0)*.2+(air.snow??0)*.35+hClamp((8-(air.temperature??8))/14)*.3)
  const smoke=mill||(building?.components?.chimney?.condition??1)<.45?0:hClamp(life.smoke*presence*activity*(.2+1.05*cold)*(skyHash(seed^2203,day*3+Math.floor(hour/8))<.1?.4:1))
  return {lit:Math.max(...windows),smoke,windows,occupancy:presence}
}

// Window glow: warm, subtle, additive. Draws in the caller's coordinates.
export function paintWindows(c,view,s,state=hearthState(s)){
  const a=hearthAnchors[view]
  if(!a||!(state.lit>.01))return
  c.save()
  c.globalCompositeOperation='lighter'
  a.windows.forEach(([x,y,w,h],i)=>{
    const k=state.windows[i]
    if(!(k>.01))return
    for(const [grow,color,alpha] of [[2.8,'#d7701c',.2],[1.4,'#f2a43c',.34],[.85,'#ffd68a',.16]]){
      c.save()
      c.translate(x,y)
      c.scale(w*grow,h*grow)
      const g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,color)
      g.addColorStop(1,color+'00')
      c.fillStyle=g
      c.globalAlpha=Math.min(1,k*alpha)
      c.fillRect(-1,-1,2,2)
      c.restore()
    }
  })
  c.restore()
}

// Chimney plume reusing the settlement plume image and the valley wind model.
export function paintChimney(c,plume,view,s,state=hearthState(s)){
  const a=hearthAnchors[view]
  if(!a||!plume||!(state.smoke>.01))return
  const weather=foldWeather(s)
  const wind=weather.wind??s.wind??.2
  const wet=hClamp((weather.rain??0)+(weather.snow??0)*.5)
  const gust=weather.gust?typeof weather.gust==='function'?weather.gust(400):weather.gust:0
  const direction=s.environment?.direction??.5
  const t=s.seconds,[x,y,height]=a.chimney
  const drift=(.16+wind*.62+gust*.23)*(.74+direction*1.8)
  const fire=state.smoke*(.84+.12*Math.sin(.14*t)+.04*Math.sin(.47*t))*(1-.5*wet)
  const clock=t*1.7
  c.save()
  for(let j=0;j<14;j++){
    const index=Math.floor(clock)-j
    const u=(clock-index)/14
    const phase=index*2.39996
    const curl=Math.sin(u*8+t*.66)+.46*Math.sin(u*13-t*.93+phase)
    const dx=height*u*(drift*u+.085*curl)
    const rise=height*u*(1-.22*wind+.05*Math.sin(phase))
    const size=height*(.155+.48*u)*(.93+.13*Math.cos(phase))
    c.globalAlpha=hClamp(fire*(.52+.12*Math.sin(phase))*Math.min(1,u*16)*(1-u)**1.36)
    c.drawImage(plume,x+dx-size*.49,y-rise-size*.79,size,size)
  }
  c.restore()
}

// 10F.1. Share of a settlement's lit windows and lamps. Occupied buildings glow;
// declining ones go dark one window at a time (stable order) and come back in
// the same order on resettlement. Owner is a settlement unit id.
export function litShare(s,owner){
  const u=s?.settlements?.[owner]
  if(!u)return 1
  return hSmooth((u.occupancy-.08)/.84)
}
export const windowLit=(s,owner,i)=>{
  const share=litShare(s,owner)
  return share>=1?1:hSmooth((share-skyHash(((s.seed|0)^0x5eed)+i*31,7)*.9)*6)
}
