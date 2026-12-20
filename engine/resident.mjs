import {hourOfDay} from './night.mjs'
import {meadow} from './meadow.mjs'
import {rainfall} from './rainfall.mjs'

// A single home territory per resident. Traits survive seeks and save recovery.
export function resident(seed,home,species,salt){
  const trait=n=>(Math.imul((seed^salt^n)>>>0,0x9e3779b1)>>>0)/4294967296
  return {id:[seed,home,species,salt].join('/'),home,
    scale:.965+.07*trait(7),caution:trait(31),preference:trait(103)}
}

// Make the decision once at departure, never halfway through a visible action.
export function departure(ctx,animal){
  const {rain,damp}=rainfall(ctx.seed,ctx.time)
  const {phase,winter}=meadow(ctx.seed,ctx.time)
  const hour=hourOfDay(ctx.time)
  const risk=rain*(.65+.35*animal.caution)
  return {shelter:hour<6 || hour>=19 || risk>.55,
    hunger:.32+.28*winter+.21*damp+.18*ctx.random(),
    nesting:phase>.08 && phase<.32 && rain<.25,
    mast:Math.max(0,1-Math.abs(phase-.595)/.14)}
}
