import test from 'node:test'
import assert from 'node:assert/strict'
import {cohortGrowth} from './marine-age.mjs'
import {setTimeline} from './timeline.mjs'

const year=28*86400
const spring={birth:.125,span:.5,salt:9,share:1}
test('same cohort grows from young through developing to mature across reloads',()=>{
  const ages=()=>[0,.125,.375,.625,.875].map(p=>cohortGrowth(0,p*year,spring))
  assert.deepEqual(ages(),[1,0,.5,1,1])
  assert.deepEqual(ages(),[1,0,.5,1,1])
  assert.equal(cohortGrowth(0,year*.125,{...spring,share:0}),1)
  assert.equal(cohortGrowth(0,year*.125,undefined),1)
})
test('age follows calendar marks at entry and survives later speed changes',()=>{
  try{
    setTimeline({marks:[[0,0,2],[year*.25,year*.5,4]]})
    assert.equal(cohortGrowth(0,year*.1875,spring),.5)
  }finally{setTimeline(null)}
})

import {marineMemberScale} from './marine-age.mjs'
import {sunkenSanctuary} from './sanctuary.mjs'
const schools=sunkenSanctuary().water.schools
const dolphin=schools.find(s=>s.alternates?.[0].sheet==='dolphin')
test('one calf follows an unchanged adult in either direction, never on a solo visit',()=>{
  const profile=dolphin.alternates[0].cohort
  for(const reverse of [true,false]){
    const size=(i,n=2,g=0)=>marineMemberScale(profile,g,i,n,reverse)
    assert.equal(size(0,1),1)
    assert.equal(size(reverse?0:1),1)
    assert.equal(size(reverse?1:0),.62)
    assert.equal(size(reverse?1:0,2,1),1)
  }
  assert.ok(dolphin.alternates.slice(2).every(p=>!p.cohort))
})

test('both reef lanes mix sizes while turtle and ray travel alone',()=>{
  assert.deepEqual(schools.filter(p=>p.cohort).map(p=>p.sheet),['reefFish','reefFish','turtle','ray'])
  for(const p of schools.filter(p=>p.cohort)){
    const school=p.sheet==='reefFish'
    const scale=i=>marineMemberScale(p.cohort,0,i,school?4:1,false)
    assert.equal(scale(0),school?1:p.cohort.smallest)
    if(school)assert.deepEqual([1,2,3].map(scale),[.69,1,.69])
    const visits=Array.from({length:800},(_,i)=>p.life.plan(0,5000+i)).flat().filter(a=>!a.hidden)
    const stages=visits.map(v=>cohortGrowth(0,v.start,p.cohort))
    assert.ok(stages.some(n=>n===1)&&stages.some(n=>n<1))
    if(!school)assert.ok(visits.every(v=>v.count===1))
  }
})

import {aquaticSchool} from './underwater.mjs'
test('only the trailing juvenile gets calf strokes and glides, with adult fallback',()=>{
  const profile={...dolphin.alternates[0],openWater:null,behind:null}
  const adult={width:3584,height:176},calf={...adult}
  const visit=dolphin.life.plan(0,1192)[1]
  const render=(u,reverse=false,count=2,image=calf,start=visit.start)=>{
    const calls=[]
    const c=new Proxy({drawImage:(sheet,x)=>calls.push([sheet===calf,x/256])},{get:(o,k)=>o[k]??(()=>{})})
    const paint=aquaticSchool({dolphin:adult,dolphinCalf:image},profile)
    paint(c,{seed:0},0,{...visit,start,count,reverse,u,elapsed:u*(visit.end-visit.start)})
    return calls
  }
  assert.deepEqual(render(.35,false,1),[[false,12]])
  assert.deepEqual(render(.65,true,1),[[false,13]])
  assert.deepEqual(render(.35)[0],[true,12])
  assert.deepEqual(render(.65,true)[1],[true,13])
  assert.deepEqual(render(.5).map(x=>x[0]),[true,false])
  assert.deepEqual(render(.5,true).map(x=>x[0]),[false,true])
  assert.deepEqual(render(.5,false,1).map(x=>x[0]),[false])
  assert.deepEqual(render(.5,false,2,null).map(x=>x[0]),[false,false])
  assert.deepEqual(render(.5,false,2,calf,0).map(x=>x[0]),[false,false])
})
