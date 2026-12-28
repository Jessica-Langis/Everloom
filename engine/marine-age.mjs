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

// Only the trailing dolphin changes. Keep the lead adult's position, and
// ease the young animal back to the original separation as it grows.
export function marineMemberScale(profile,growth,index,count,reverse){
  if(!profile||growth===1)return 1
  if(profile.pair&&(count!==2||index!==(reverse?1:0)))return 1
  // Mixed reef schools retain adult silhouettes. Solitary reef fish stay adult.
  if(profile.school&&index%2===0)return 1
  return profile.smallest+(1-profile.smallest)*growth
}
