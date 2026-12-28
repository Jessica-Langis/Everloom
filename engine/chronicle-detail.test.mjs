import test from 'node:test'
import assert from 'node:assert/strict'
import {createSettlements,chronicle} from './settlements.mjs'

test('local history uses recorded dates only and leaves the save untouched',()=>{
  const state=createSettlements(4,0)
  const u=state.units.fold
  u.generation=2
  u.annals.push(['generation',5,2],['loss',7,2,'fold.cottage'])
  u.ruins=['fold.cottage','fold.garden']
  const before=JSON.stringify(state)
  assert.deepEqual(chronicle(state,'fold').notes,[
    'Generation 2 began on day 6.',
    'The cottage fell into ruin on day 8.',
    'The garden fell into ruin.'
  ])
  assert.deepEqual(chronicle(state,'keep').notes,[])
  assert.equal(JSON.stringify(state),before)
})
