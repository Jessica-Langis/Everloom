"""Isolate both Master tree passes from cloud shadows, water and grass."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

probe = """
loading.hidden=nav.hidden=true
const art=await loadPaintings()
const c=canvas.getContext('2d',{willReadFrequently:true})
const leaves=livingPainter(0,art.coast,art.botany)
const tips=wovenTips(art.coast)
const treeScene=observe(advance(createWorld(0,1),878960000))
const env=treeScene.environment
Object.assign(env,{bright:0,clearing:0,approach:0,history:{moss:0,storm:0,sapling:0,soil:0}})
Object.assign(env.sites[0],{mist:0,snow:0,frost:0})
treeScene.damp=0
const rect=(x,y,w,h)=>c.getImageData(x*3.2,y*3.2,w*3.2,h*3.2).data
window.oakCheck=()=>{
  let previous,drift=0,spill=0
  for(let k=0;k<40;k++){
    const t=878955+k*.25
    c.reset()
    c.scale(2.4,2.4)
    clothInterior(c)
    leaves(c,{...treeScene,seconds:t},800,450)
    c.scale(2/3,2/3)
    tips(c,t,coastalWeather(t),'tree')
    for(const box of [[235,124,100,42],[306,166,43,17],[327,183,19,21],[264,207,8,12]]){
      const data=rect(...box)
      for(let j=3;j<data.length;j+=4)if(data[j])spill++
    }
    const crown=rect(235,174,85,30)
    if(previous)for(let j=3;j<crown.length;j+=4)if(Math.abs(previous[j]-crown[j])>12)drift++
    previous=crown
  }
  return {spill,drift}
}
</script>"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport=dict(width=1920,height=1080))
    page.set_content(Path(sys.argv[1]).read_text().split('start().catch(')[0]+probe)
    page.wait_for_function('!!window.oakCheck')
    result=page.evaluate('oakCheck()')
    print(result)
    assert result['spill']==0 and result['drift']>500
    browser.close()
