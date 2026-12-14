import test from 'node:test'
import assert from 'node:assert/strict'
import {performanceLog} from './diagnostics.mjs'

test('delivered FPS, nearest-rank percentiles, CPU costs and cross-phase stalls',()=>{
  const log=performanceLog(0)
  log.record(0,'coast',3)
  for(let i=1;i<=99;i++)log.record(i*20,'coast',4)
  log.record(2180,'coast → grove',33)
  const report=log.report(2180)
  const w=report.windows[0]
  assert.equal(w.fps,100000/2180)
  assert.deepEqual(w.intervalMs,{count:100,median:20,p95:20,p99:20,max:200})
  assert.equal(w.heapBytes,null)
  assert.equal(w.phases.coast.drawMs.median,4)
  assert.equal(w.phases['coast → grove'].drawMs.median,33)
  assert.equal(w.phases['coast → grove'].intervalMs,null)
  assert.equal(report.stalls[0].previousPhase,'coast')
  assert.equal(report.stallCount,1)
})

test('background gaps excluded and extended capture stays bounded',()=>{
  const log=performanceLog(0)
  log.record(0,'grove',4)
  log.pause()
  log.record(60001,'grove',4,1000)
  assert.equal(log.report(60001).stallCount,0)
  for(let i=2;i<=1501;i++)log.record(60001*i,'grove',4,i)
  const report=log.report(60001*1501)
  assert.equal(report.windows.length,1440)
  assert.equal(report.windows.at(-1).heapBytes,1501)
  assert.equal(report.stalls.length,500)
  assert.equal(report.stallCount,1500)
})
