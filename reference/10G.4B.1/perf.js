// Load time and JS heap of a review build: node perf.js REVIEW.html [runs]
const {chromium}=require('playwright'),path=require('path')
;(async()=>{
  const [html,runs='3']=process.argv.slice(2),b=await chromium.launch(),out=[]
  for(let i=0;i<+runs;i++){
    const p=await b.newPage({viewport:{width:1920,height:1080}}),t0=Date.now()
    await p.goto('file://'+path.resolve(html)); await p.waitForFunction('window.previewReady===true',{timeout:120000})
    const load=Date.now()-t0
    const t1=Date.now(); await p.evaluate(()=>window.preview({view:'homestead'})); const first=Date.now()-t1
    const heap=await p.evaluate(()=>performance.memory?.usedJSHeapSize??null)
    out.push({load_ms:load,first_preview_ms:first,js_heap_mb:heap&&Math.round(heap/1e6)}); await p.close()
  }
  console.log(JSON.stringify(out)); await b.close()
})()
