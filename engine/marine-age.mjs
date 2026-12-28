import {skyHash} from './night.mjs'
import {meadowAt} from './meadow.mjs'
import {toWorld} from './timeline.mjs'

// Visual age of a seasonal cohort, not an extra excursion or a saved animal.
// Sample at entry so a change in speed or season cannot resize a passing animal.
// The profile salt is independent of the planner's random sequence.
export function cohortGrowth(seed,start,profile){
  if(!profile||!Number.isFinite(start))return 1
  const {phase}=meadowAt(seed,toWorld(start))
  const age=(phase-profile.birth+1)%1
  if(age>=profile.span||skyHash(seed^profile.salt,Math.floor(start))>=profile.share)return 1
  const t=age/profile.span
  return t*t*(3-2*t)
}
