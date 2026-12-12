"""Exercise the compact single-file gallery in isolated Chromium."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page()
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(path=str(Path(sys.argv[1]).resolve()),content_type='text/html')
               if r.request.resource_type=='document' else r.abort())
    page.add_init_script("""localStorage.setItem('everloom.study.v1','{"growth":true,"roof":true}')""")
    page.goto('http://127.0.0.1:3017/gallery/')
    page.wait_for_selector('[data-view="1"][aria-pressed=true]',timeout=8000)
    page.click('#pause')
    def frame():
        return page.locator('canvas').screenshot()
    middle=frame()
    page.keyboard.press('ArrowLeft')
    master=frame()
    page.click('[data-view="2"]')
    yard=frame()
    page.click('canvas')
    assert frame()==middle and len({master,middle,yard})==3
    page.click('#tour')
    page.wait_for_selector('[data-view="0"][aria-pressed=true]')
    page.wait_for_selector('[data-view="1"][aria-pressed=true]',timeout=18000)
    page.wait_for_selector('[data-view="2"][aria-pressed=true]',timeout=18000)
    page.wait_for_timeout(3000)
    assert frame()!=yard
    assert page.evaluate("JSON.parse(localStorage.getItem('everloom.study.v1'))")==dict(growth=True,roof=True)
    assert not errors,errors
    print('Three views, pause, navigation, tour and isolated saved state passed')
    browser.close()
