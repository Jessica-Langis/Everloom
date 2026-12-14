"""Measure the actual output of the offline bundle, without microphone access."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*', lambda r:r.fulfill(path=str(Path(sys.argv[1]).resolve()),
               content_type='text/html') if r.request.resource_type=='document' else r.abort())
    page.add_init_script("""window.AudioContext=class extends AudioContext{
      constructor(){
        super()
        window.audio=this
        window.meter=this.createAnalyser()
        meter.connect(this.destination)
      }
      createGain(){
        const node=super.createGain()
        const connect=node.connect.bind(node)
        node.connect=to=>connect(to===this.destination?meter:to)
        return node
      }
    }""")
    def toggle_sound():
        # Controls auto-hide while the analyser and browser are busy.
        page.keyboard.press('m')
        page.click('#sound')

    page.goto('http://127.0.0.1:3017/Everloom.html')
    page.wait_for_selector('canvas[data-view=tapestry]')
    assert page.evaluate('!window.audio')
    toggle_sound()
    page.wait_for_function("""()=>{
      if(!window.meter)return false
      const values=new Float32Array(meter.fftSize)
      meter.getFloatTimeDomainData(values)
      return Math.max(...values)>.001
    }""",timeout=5000)
    toggle_sound()
    page.wait_for_function("audio.state==='suspended'",timeout=4000)
    toggle_sound()
    page.wait_for_function("audio.state==='running'",timeout=4000)
    page.reload()
    page.wait_for_selector('canvas[data-view=tapestry]')
    assert page.evaluate('!window.audio')
    assert not errors,errors
    print('Silent startup, nonzero sound, suspend, resume and silent reload passed')
    browser.close()
