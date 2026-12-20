import {hourOfDay} from './night.mjs'
import {gateFox} from '../art/fox/visit.mjs'
import {excursionEngine} from './behavior.mjs'
import {yardSites,trails} from './habitat.mjs'
import {rainfall} from './rainfall.mjs'
import {coastalWeather} from '../study/weather.js'

function unitHare(v){return Math.max(0,Math.min(1,v))}
function planHare(ctx){
  const {random,choose,seed}=ctx
  let hunger=.24+.7*random(), energy=.27+.66*random(), curiosity=random()
  let alertness=.08+.32*random()
  const delay=3+random()*87
  const hour=hourOfDay(ctx.time+delay)
  const caution=hour<4.5||hour>21?.22:0
  if(random()<.1+caution+.24*rainfall(seed,ctx.time+delay).rain)return
  ctx.add({hidden:true},delay)
  let direction=random()<.5?1:-1
  const exits=[yardSites[0],yardSites.at(-1)]
  let site=exits[direction===1?0:1]
  let previous, last, stops=0
  const deadline=ctx.time+53+random()*92
  function travel(to,sprint=false){
    const sign=Math.sign(to.x-site.x)
    if(direction!==sign)ctx.add({kind:'turn',site,direction},.73)
    direction=sign
    const distance=Math.hypot(to.x-site.x,to.y-site.y)
    const hop=!sprint && distance<115 && random()<.72
    const count=Math.max(1,Math.round(distance/(sprint?63:hop?32:49)))
    const pace=(sprint ? .42 : hop ? .69 : .52)+random()*.11
    ctx.add({kind:sprint?'sprint':hop?'hop':'explore',site,to,direction,count,pace},count*pace)
    energy=unitHare(energy-distance*(sprint ? .0013 : .0007))
    hunger=unitHare(hunger+distance*.00035)
    curiosity*=.76
    previous=site
    site=to
    stops=0
    last=null
  }
  const nearby=()=>trails[yardSites.indexOf(site)]
  for(let n=0;n<25 && ctx.time<deadline;n++){
    const rain=rainfall(seed,ctx.time).rain
    const wind=coastalWeather(ctx.time).gust(site.x)
    alertness=unitHare(.6*alertness+.19*wind+.31*rain+.16*random())
    const safety=unitHare(.48+.48*site.cover-.55*alertness-.24*rain)
    const move=()=>choose(nearby().filter(b=>!exits.includes(b)).map(b=>[
      b,(b===previous ? .12 : 1)*(Math.sign(b.x-site.x)===direction?1:.58)*
        (.1+hunger*b.food+curiosity*random()+(1-safety+rain)*b.cover)]))
    if(exits.includes(site)){travel(move());continue}
    const fox=site.x<360 && gateFox.sample(seed,ctx.time)
    // The fox is heard and scented as it nears the gate, before it is seen.
    if(fox && fox.x>175 && fox.x<285 && last!=='alarm'){
      ctx.add({kind:'listen',site,direction,listen:2,tempo:1,alarm:true,
        needs:{hunger,energy,curiosity,alertness:1,safety:0}},2.6)
      alertness=1
      last='alarm'
      // Retreat to the best cover on the far side from the fox.
      if(site.cover<.7){
        const away=Math.sign(site.x-fox.x)||-fox.sign
        const refuge=nearby().filter(b=>Math.sign(b.x-site.x)===away)
        const pool=refuge.length?refuge:nearby()
        travel(pool.reduce((a,b)=>a.cover>b.cover?a:b),true)
      }
      continue
    }
    const choices=[
      ['graze',hunger*site.food*safety*4],['listen',.17+alertness*1.8],
      ['groom',safety*energy*(1-rain)*.58],['rest',(1-energy)*safety*site.cover*2],
      ['hide',site.cover>.69?site.cover*(1-safety+rain)*2:0],
      ['dig',site.soil*curiosity*safety*energy*2.4],
      ['move',stops===0 ? .15 : .65+curiosity],['sprint',alertness>.43?alertness*.88:0]
    ]
    const kind=stops>=3?'move':choose(choices.filter(([key])=>key!==last))
    if(kind==='move'||kind==='sprint'){
      const target=kind==='sprint'?nearby().reduce((a,b)=>a.cover>b.cover?a:b):move()
      travel(target,kind==='sprint')
      if(exits.includes(site))return
      continue
    }
    const [min,span]={graze:[5,14],listen:[2,9],groom:[4,9],rest:[18,38],hide:[13,35],dig:[2,5]}[kind]
    const duration=min+span*random()
    ctx.add({kind,site,direction,listen:.9+random()*3,tempo:.75+random()*.48,
      needs:{hunger,energy,curiosity,alertness,safety}},duration)
    hunger=unitHare(hunger+duration*(kind==='graze'?-.045:.003))
    energy=unitHare(energy+duration*(kind==='rest'||kind==='hide' ? .021 : kind==='dig' ? -.04 : -.001))
    curiosity=unitHare(curiosity+(kind==='dig'?-.36:duration*.006))
    alertness*=kind==='listen'?.23:.72
    last=kind
    stops++
  }
  // Leave along a safe monotone path, including an offscreen landing.
  const exit=site.x<400?exits[0]:exits[1]
  while(site!==exit){
    const d=Math.sign(exit.x-site.x)
    const next=nearby().filter(s=>Math.sign(s.x-site.x)===d)
    if(!next.length)throw Error('Broken escape route')
    travel(next.reduce((a,b)=>d*a.x>d*b.x?a:b),alertness>.48)
  }
}
function hareLocation(a,u){
  if(!a.to)return {x:a.site.x,y:a.site.y}
  const step=Math.min(a.count-1,Math.floor(u*a.count))
  const phase=u*a.count-step
  const f=unitHare((phase-.21)/.57)
  const p=(step+f*f*(3-2*f))/a.count
  return {x:a.site.x+(a.to.x-a.site.x)*p,y:a.site.y+(a.to.y-a.site.y)*p,phase}
}
export const hareLife=excursionEngine({salt:0x3b42,interval:330,plan:planHare,pose:hareLocation})
