// 10G.4A clean-scene export. Usage: node render.mjs PACKAGED_INDEX.html OUT_DIR
// Builds a throwaway review page from a packaged build (never the committed index.html),
// renders each registered view unframed at the production 1920x1080 canvas, and
// writes PNG. No saved history, IndexedDB or clock is touched.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {join,resolve} from 'node:path'
const require=createRequire(import.meta.url)
const {chromium}=require('playwright')
const [packaged,out]=process.argv.slice(2).map(p=>resolve(p))
mkdirSync(out,{recursive:true})
const html=readFileSync(packaged,'utf8')
const cut=html.indexOf('start().catch(')
if(cut<0)throw new Error('Supply the packaged main application')
const harness=`
{
  const draw=renderer(canvas,await loadPaintings())
  window.registry=views.map((v,i)=>({i,id:v.id,art:v.art}))
  // Seed 0 world, world second 43200 + offset: midday, dry. Isolated and never persisted.
  window.shoot=(index,seconds,isolate)=>{
    canvas.width=1920;canvas.height=1080
    const scene=observe(advance(createWorld(0,45),seconds*1000))
    if(isolate)scene.isolate=true
    scene.borders=false
    draw(index,scene,true)
    return {url:canvas.toDataURL('image/png'),sky:scene.sky&&{night:scene.sky.night,amber:scene.sky.amber},rain:scene.rain,seconds:scene.seconds}
  }
  window.ready=true
}
</script></html>`
const page_html=html.slice(0,cut)+harness
const file=join(out,'.review.html')
writeFileSync(file,page_html)
const browser=await chromium.launch()
const page=await browser.newPage()
page.on('pageerror',e=>console.log('ERROR',e.message))
await page.goto(pathToFileURL(file).href,{timeout:120000})
await page.waitForFunction('window.ready===true',null,{timeout:60000})
const registry=await page.evaluate('window.registry')
const report={}
for(const {i,id} of registry){
  const r=await page.evaluate(([i])=>window.shoot(i,43200,false),[i])
  writeFileSync(join(out,id+'.png'),Buffer.from(r.url.split(',')[1],'base64'))
  report[id]={sky:r.sky,rain:r.rain,seconds:r.seconds}
}
writeFileSync(join(out,'render.json'),JSON.stringify(report,null,1))
await browser.close()
import('node:fs').then(fs=>fs.unlinkSync(file))
console.log(Object.keys(report).join(' '))
