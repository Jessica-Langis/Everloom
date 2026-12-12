"""Check local motion and actual coverage at paint time, independent of frame rate."""
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page()
    page.goto("http://127.0.0.1:3017/?review")
    page.wait_for_function("window.review !== undefined")
    result = page.evaluate("""()=>{
      const {paint,state} = review
      const ctx = document.querySelector('canvas').getContext('2d')
      const snap = (x,y,w,h)=>new Uint32Array(ctx.getImageData(x,y,w,h).data.buffer)
      const changed = (a,b)=>a.reduce((sum,v,i)=>sum+Number(v!==b[i]),0)
      // Sample the same listening pose before either ear movement.
      state.rig = false
      const samples = t=>{
        paint(t,0,0)
        return [snap(0,0,1920,670),snap(1770,967,120,62),snap(0,880,470,200)]
      }
      const a=samples(0), b=samples(.7)
      const counts=a.map((pixels,i)=>changed(pixels,b[i]))

      // Inspect the actual draw order. Compare the painted hare with the
      // background, then count covered hare pixels after the foreground pass.
      const draw = ctx.drawImage
      let before, animal, covered=0, animalPixels=0
      const region=()=>snap(1200,680,300,180)
      ctx.drawImage=function(image,...args){
        const isPose=image instanceof HTMLCanvasElement && ctx.getTransform().d>0
        if(isPose)before=region()
        draw.call(this,image,...args)
        if(isPose)animal=region()
        if(image.src?.endsWith('/verge.png') && animal){
          const after=region()
          for(let i=0;i<after.length;i++){
            if(before[i]===animal[i])continue
            animalPixels++
            if(after[i]!==animal[i])covered++
          }
        }
      }
      for(let i=0;i<18;i++)paint(6.6+i/30,0,0)
      ctx.drawImage=draw
      return {counts,covered,animalPixels}
    }""")
    print(result)
    still, water, plants = result["counts"]
    assert still == 0 and water > 0 and plants == 0  # the soil-bearing verge is fixed
    assert 0 < result["covered"] < result["animalPixels"]
    browser.close()
