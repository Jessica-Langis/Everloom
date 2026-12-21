import {poolLife} from '../../art/grove/pool.mjs'
import {duskOwl} from '../../art/grove/owl.mjs'
import {tit,red} from '../../art/animals/visitors.mjs'
const seed=45
const want={
 frogBank:[poolLife.frog,a=>a.elapsed>4&&a.elapsed<6],
 frogJump:[poolLife.frog,a=>a.dip&&!a.reverse&&Math.abs(a.elapsed-(a.end-a.start)*.52)<.2],
 dragon:[poolLife.dragonfly,a=>a.dip&&Math.abs(a.elapsed-(a.end-a.start)/2)<.3],
 dragonReed:[poolLife.dragonfly,a=>a.elapsed/(a.end-a.start)>.1&&a.elapsed/(a.end-a.start)<.2&&!a.reverse],
 butterfly:[poolLife.butterfly,a=>a.u>.45&&a.u<.55],
 deer:[poolLife.deer,a=>a.u>.45&&a.u<.55],
 owl:[duskOwl,a=>a.phase==='perch'&&a.elapsed>5],
 tit:[tit,a=>a.lift>.9],
 squirrelRoot:[red,a=>!a.limb&&a.frame===5],
 squirrelRoot2:[red,a=>!a.limb&&a.frame===3&&a.gather],
 squirrelLimb:[red,a=>a.limb&&a.frame===5],
}
for(const [k,[e,f]] of Object.entries(want)){
  let found
  for(let t=20;t<4e6 && !found;t+=.25){const a=e.sample(seed,t); if(a&&f(a))found=t}
  console.log(k,found)
}
