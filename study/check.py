"""Run against the local study server with Playwright and Chromium installed."""
from playwright.sync_api import sync_playwright
from shutil import which
import os
import sys

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3017/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width':1280,'height':900})
    errors = []
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(url+'?review')
    page.wait_for_function('window.review !== undefined')
    page.locator('canvas').screenshot(path='/tmp/homestead.png')
    page.evaluate("""() => {
      const {paint,state}=review
      const ctx=document.querySelector('canvas').getContext('2d')
      window.capture=(t=0,d=0,s=0)=>{
        paint(t,d,s)
        return new Uint32Array(ctx.getImageData(0,0,1920,1080).data.buffer)
      }
      window.delta=(a,b,[x,y,w,h])=>{
        let inside=0, outside=0
        for(let i=0;i<a.length;i++){
          if(a[i]===b[i])continue
          const X=i%1920,Y=Math.floor(i/1920)
          if(X>=x && Y>=y && X<x+w && Y<y+h)inside++
          else outside++
        }
        return [inside,outside]
      }
    }""")
    for name,box in [('roof',[890,245,204,156]),('growth',[626,396,340,320]),('rig',[1060,730,145,124])]:
        change,leak,rollback=page.evaluate("""([name,box])=>{
          const a=capture(1.3)
          review.state[name]=!review.state[name]
          const b=capture(1.3)
          review.state[name]=!review.state[name]
          return [...delta(a,b,box),delta(a,capture(1.3),box)]
        }""",[name,box])
        print(name,change,leak,rollback)
        assert change>0 and leak==0 and rollback==[0,0]
    replacement = page.evaluate("""()=>{
      const {assets,state,alternate}=review
      state.roof=true
      const original=assets.damage
      const before=capture()
      assets.damage=alternate
      const after=capture()
      assets.damage=original
      const bounds=[890,245,204,156]
      const restored=delta(before,capture(),bounds)
      state.roof=false
      return [...delta(before,after,bounds),...restored]
    }""")
    print('asset swap',replacement)
    assert replacement[0]>0 and replacement[1:]==[0,0,0]
    assert page.evaluate("""()=>{
      const a=capture()
      for(let i=1;i<=20;i++)capture(i/10,i/20,i/20)
      return delta(a,capture(),[0,0,1920,1080])
    }""")==[0,0]
    page.goto(url)
    page.wait_for_function("document.querySelector('output').textContent.includes('live')")
    for id in ['roof','growth','cloud','depth']:
        page.click('#'+id)
    page.wait_for_timeout(2200)
    page.locator('canvas').screenshot(path='/tmp/coast.png')
    page.reload()
    for id in ['roof','growth']:
        page.wait_for_selector('#'+id+'[aria-pressed=true]')
    if os.getenv('STUDY_QUICK'):
        assert not errors,errors
        browser.close()
        sys.exit(0)
    page.click('#test')
    page.set_default_timeout(720000)
    print(browser.version,page.evaluate("""async()=>{
      const {summarize}=await import('./pacing.js')
      const samples=[]
      let start,prev
      for(;;){
        const now=await new Promise(requestAnimationFrame)
        start??=now
        if(prev)samples.push(now-prev)
        if(now-start>600000)break
        prev=now
      }
      return {...summarize(samples),max:Math.max(...samples),duration:samples.reduce((a,b)=>a+b,0)}
    }"""))
    assert not errors,errors
    browser.close()
