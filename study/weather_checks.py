"""Check moving light, rollback and report export using synthetic timestamps."""
from playwright.sync_api import sync_playwright
from shutil import which
import json

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page()
    page.goto('http://127.0.0.1:3017/?review')
    page.wait_for_function('window.review !== undefined')
    levels = page.evaluate("""()=>{
      const ctx=document.querySelector('canvas').getContext('2d')
      function sample(t,active){
        review.state.weather=active
        review.paint(t,0,0)
        return [110,710].map(x=>ctx.getImageData(x*2.4,360,1,1).data[0])
      }
      return [sample(9,false),sample(9,true),sample(19,true),sample(19,false)]
    }""")
    base,left,right,reset=levels
    assert base==reset and left[0]<base[0] and right[1]<base[1]
    assert left[1]==base[1] and right[0]==base[0]
    page.evaluate("""async()=>{
      const {monitor}=await import('./pacing.js')
      const button=document.querySelector('#test')
      const tick=monitor(button,document.querySelector('output'),()=>{})
      button.click()
      for(let i=0;i<=30000;i++)tick(i*20,false)
    }""")
    with page.expect_download() as download:
        page.click('#report')
    result=json.loads(download.value.path().read_text())
    assert result['frames']==30000 and result['fps']==50 and result['p95']==20
    print('Light progression, reset and simulated report passed', levels)
    browser.close()
