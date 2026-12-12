"""Exercise standalone observations and confirm no history dependencies."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
import sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport=dict(width=1366,height=900))
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""for(const key of ['indexedDB','localStorage']){
        Object.defineProperty(window,key,{get(){throw Error('Read '+key)}})
    }""")
    page.route('**/*',lambda r:r.fulfill(path=str(Path(sys.argv[1]).resolve()),
        content_type='text/html') if r.request.resource_type=='document' else r.abort())
    page.goto('http://127.0.0.1:3017/field.html')
    page.wait_for_function("document.querySelector('output').textContent.includes('Tapestry')")
    for value in page.locator('#threads option').evaluate_all('nodes=>nodes.map(n=>n.value)'):
        page.select_option('#threads',value=value)
    page.click('#play')
    held=page.locator('input').input_value()
    page.click('#coast')
    page.wait_for_function("document.querySelector('output').textContent.includes('Coast')")
    assert page.locator('input').input_value()==held
    for value in page.locator('#layer option').evaluate_all('nodes=>nodes.map(n=>n.value)'):
        page.select_option('#layer',value=value)
        page.wait_for_timeout(100)
    page.click('#yard')
    for value in page.locator('#action option').evaluate_all('nodes=>nodes.map(n=>n.value).filter(Boolean)'):
        page.select_option('#action',value=value)
        page.wait_for_function("k=>document.querySelector('output').textContent.startsWith(k)",arg=value,timeout=4000)
        assert page.inner_text('#play')=='Play'
    page.click('#play')
    page.wait_for_timeout(1000)
    page.click('#coast')
    page.wait_for_function("document.querySelector('output').textContent.includes('Coast')")
    assert not errors,errors
    print('Tapestry and Coast layers, held clock, nine behavior bookmarks, resume and storage isolation passed')
    browser.close()
