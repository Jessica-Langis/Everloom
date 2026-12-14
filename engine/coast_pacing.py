"""Measure the packaged app's animation clock during manual Coast trips."""
import argparse
import json
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from endurance_test import Handler
from shutil import which
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--rounds', type=int, default=2)
parser.add_argument('--hold', type=float, default=10, help='seconds per hold (Coast only by default)')
parser.add_argument('--all-views', action='store_true', help='hold each destination and separate directed trips')
args = parser.parse_args()
if args.rounds < 1 or args.hold < 1:
    parser.error('Use at least one round and one second per hold')

root = Path(__file__).resolve().parents[1]
with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport=dict(width=1920, height=1080))
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.wait_for_selector('canvas[data-view=tapestry]')
    print(browser.version, flush=True)
    page.evaluate("""()=>{
      const canvas=document.querySelector('canvas')
      let last, prior, entered
      window.framesByPhase={}
      function record(now){
        const view=canvas.dataset.view
        if(view!==prior)entered=now
        if(last!==undefined){
          const phase=view!==prior ? 'boundary' :
            view==='transition' && window.trip ? window.trip :
            (window.trip || view==='coast') && now-entered<1000 ?
            view+'-first-second' : view
          ;(framesByPhase[phase]??=[]).push(now-last)
        }
        prior=view
        last=now
        requestAnimationFrame(record)
      }
      requestAnimationFrame(record)
    }""")
    route=[('2','coast'), ('3','homestead'), ('2','coast'), ('1','tapestry')]
    if args.all_views:
        route[2]=('4','grove')
    prior='tapestry'
    for n in range(args.rounds):
        for key, view in route:
            if args.all_views:
                page.evaluate('label=>window.trip=label', f'{prior}-{view}')
            prior=view
            page.keyboard.press(key)
            page.wait_for_selector('canvas[data-view=transition]')
            page.wait_for_selector(f'canvas[data-view={view}]')
            page.wait_for_timeout(args.hold*1000 if args.all_views or view=='coast' else 1000)
            assert not errors, errors
        samples = page.evaluate('()=>{const s=framesByPhase; window.framesByPhase={}; return s}')
        for phase, values in samples.items():
            values.sort()
            count = len(values)
            print(json.dumps(dict(round=n+1, phase=phase, frames=count,
                median_ms=round(values[(count-1)//2],1),
                p95_ms=round(values[(95*count-1)//100],1),
                max_ms=round(values[-1],1),
                over100=sum(v>100 for v in values))), flush=True)
    browser.close()
    server.shutdown()
