"""Exercise the packaged UI with simulated callback timestamps, not a benchmark."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from shutil import which
import sys
import json

bundle = Path(sys.argv[1]).resolve()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page()
    page.route('**/*', lambda route: route.fulfill(path=str(bundle), content_type='text/html')
               if route.request.resource_type == 'document' else route.abort())
    page.add_init_script("""const original = window.requestAnimationFrame.bind(window)
        window.requestAnimationFrame = fn => original(time=>fn(time+(window.timeShift||0)))""")
    page.goto('http://127.0.0.1:3017/check.html')
    start = page.get_by_text('Start 10-minute PC check')
    start.click()
    page.wait_for_function('!!document.fullscreenElement')
    page.evaluate('document.exitFullscreen()')
    page.click('#test')
    assert page.locator('textarea').is_hidden()
    assert page.locator('#report').is_hidden()
    start.click()
    page.wait_for_function("document.querySelector('output').textContent.includes('/ 600')")
    page.evaluate('window.timeShift=600000')
    page.wait_for_function('!document.fullscreenElement')
    result = page.locator('textarea').input_value()
    assert 'full screen' in result and 'fps' in result and 'p95' in result, result
    with page.expect_download() as download:
        page.click('#report')
    assert json.loads(download.value.path().read_text())['elapsedMs'] >= 600000
    print('Start, stop, retry, automatic fullscreen exit, summary and JSON download passed')
    browser.close()
