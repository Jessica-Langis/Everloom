"""Create a repeatable, silent 1080p review reel with Chromium and ffmpeg."""
from playwright.sync_api import sync_playwright
from shutil import which
from subprocess import Popen, PIPE
import base64
import sys

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page()
    page.goto('http://127.0.0.1:3017/?review')
    page.wait_for_function('window.review !== undefined')
    encoder = Popen(['ffmpeg','-loglevel','error','-n','-f','image2pipe','-framerate','30',
                     '-i','-','-c:v','libx264','-threads','2','-crf','17','-pix_fmt','yuv420p',
                     '-movflags','+faststart',sys.argv[1]],stdin=PIPE)
    try:
        for frame in range(30*22):
            data = page.evaluate("""t=>{
              const {paint,state}=review
              const clamp=x=>Math.max(0,Math.min(1,x))
              const depth=clamp((4-t)/2)+clamp((t-18)/2)
              state.roof=t>=11
              state.growth=t>=13
              paint(t-4,depth,clamp((t-14)/2)*clamp((19-t)/2))
              return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]
            }""",frame/30)
            encoder.stdin.write(base64.b64decode(data))
    finally:
        encoder.stdin.close()
        browser.close()
    if encoder.wait():
        raise RuntimeError('video encoding failed')
