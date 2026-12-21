// Render review frames from a packaged build through engine/homestead_review.py.
// node render.js REVIEW.html OUT_DIR name=<json spec> ...   (spec.view defaults to homestead)
// Each case gets a fresh page: the traces survey is built asynchronously, so frames would
// otherwise depend on which cases were drawn before.
const {chromium}=require('playwright')
const fs=require('fs'),path=require('path')
;(async()=>{
  const [html,out,...cases]=process.argv.slice(2)
  fs.mkdirSync(out,{recursive:true})
  const b=await chromium.launch()
  for(const c of cases){
    const i=c.indexOf('='),name=c.slice(0,i),spec=JSON.parse(c.slice(i+1))
    spec.view??='homestead'
    const p=await b.newPage({viewport:{width:1920,height:1080}})
    p.on('pageerror',e=>{console.error('PAGEERROR',e.message);process.exitCode=1})
    await p.goto('file://'+path.resolve(html))
    await p.waitForFunction('window.previewReady===true',{timeout:120000})
    const r=await p.evaluate(s=>window.preview(s),spec)
    await p.waitForTimeout(1500)   // let the survey and trace layers settle
    for(let k=0;k<(spec.redraws??1);k++){await p.evaluate(s=>window.preview(s),spec);await p.waitForTimeout(100)}
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const data=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'))
    fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'))
    fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(r))
    console.log(name,JSON.stringify({people:r.people}))
    await p.close()
  }
  await b.close()
})()
