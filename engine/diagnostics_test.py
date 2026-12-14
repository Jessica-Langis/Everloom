"""Exercise real packaged keyboard controls and download in an isolated profile."""
from pathlib import Path
from shutil import which
import json
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width':1920, 'height':1080})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    source = Path(__file__).resolve().parents[1] / 'index.html'
    page.route('**/*', lambda r: r.fulfill(path=str(source), content_type='text/html')
               if r.request.resource_type == 'document' else r.abort())
    page.goto('http://127.0.0.1:3017/Everloom.html')
    page.wait_for_selector('canvas[data-view=tapestry]')
    assert not page.locator('pre').count()
    page.keyboard.press('d')
    page.wait_for_selector('pre')
    page.wait_for_timeout(2500)
    assert 'P99' in page.locator('pre').inner_text()
    page.keyboard.press('d')
    assert not page.locator('pre').count()
    page.keyboard.press('2')
    page.wait_for_selector('canvas[data-view=coast]')
    page.wait_for_timeout(2000)
    with page.expect_download() as download:
        page.keyboard.press('e')
    report=json.loads(download.value.path().read_text())
    assert report['resolution']==[1920,1080]
    assert report['totalFrames']>10
    phases={}
    for sample in report['windows']:
        phases.update(sample['phases'])
    for name in ['tapestry','tapestry → coast','coast']:
        assert phases[name]['drawMs']['count']>1
        assert phases[name]['intervalMs']['p99']>0
    assert report['windows'][0]['fps']>0
    assert 'seed' not in report and 'world' not in report
    page.keyboard.press('Shift+D')
    assert not page.locator('pre').count()
    assert not errors,errors
    print(report['totalFrames'], 'frames, phases', list(phases), 'export verified')
    browser.close()
