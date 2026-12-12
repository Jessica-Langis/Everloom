"""Silent, real-time sample of world zero at seconds 99–125. Never opens storage."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from functools import partial
from playwright.sync_api import sync_playwright
from shutil import which
import base64
import subprocess
import sys

root=Path(__file__).resolve().parents[1]
with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page()
    page.route('**/preview.html',lambda route:route.fulfill(content_type='text/html',
               body='<canvas width="1920" height="1080"></canvas>'))
    page.goto(f'http://127.0.0.1:{server.server_port}/preview.html')
    page.evaluate("""async()=>{
      const {renderer,loadPaintings}=await import('./engine/renderer.mjs')
      const {observe,advance,createWorld}=await import('./engine/world.mjs')
      const canvas=document.querySelector('canvas')
      const draw=renderer(canvas,await loadPaintings())
      const start=createWorld(0,0)
      const small=document.createElement('canvas')
      small.width=960
      small.height=540
      const ctx=small.getContext('2d')
      window.capture=t=>{
        const scene=observe(advance(start,99000+Math.round(t*1000)))
        draw(1+Math.min(1,Math.max(0,(t-2.5)/2.4)),scene)
        ctx.drawImage(canvas,0,0,960,540)
        return small.toDataURL('image/jpeg',.94).split(',')[1]
      }
    }""")
    with subprocess.Popen(['ffmpeg','-v','error','-n','-f','image2pipe','-framerate','24',
                           '-i','-','-c:v','libx264','-threads','2','-crf','21','-pix_fmt','yuv420p',
                           '-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE) as encoder:
        for i in range(26*24):
            encoder.stdin.write(base64.b64decode(page.evaluate('capture',i/24)))
    if encoder.returncode:
        raise RuntimeError('Encoding failed')
    browser.close()
    server.shutdown()
