"""Verify the one-page bundle with all external requests blocked."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':1280,'height':720})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.route('**/*', lambda route: route.fulfill(path=str(Path(sys.argv[1]).resolve()),
               content_type='text/html') if route.request.resource_type=='document' else route.abort())
    page.goto('http://127.0.0.1:3017/Everloom.html')
    page.wait_for_selector('canvas[data-view=tapestry]')
    page.wait_for_selector('nav',state='hidden',timeout=12000)
    # Automatic dwell can extend indefinitely. Exercise manual motion here
    # and test autonomous scoring with a controlled clock in the Node suite.
    page.keyboard.press('End')
    page.wait_for_selector('canvas[data-view=transition]',timeout=3000)
    page.wait_for_selector('canvas[data-view=homestead]',timeout=12000)
    print('Direct manual departure, hidden controls and arrival verified')
    page.keyboard.press('Home')
    page.wait_for_selector('canvas[data-view=tapestry]')
    page.wait_for_timeout(21000)
    assert page.locator('canvas').get_attribute('data-view')=='tapestry'
    assert page.locator('#auto').get_attribute('aria-pressed')=='false'
    assert not errors,errors
    print('Manual override held for 21 seconds')
    browser.close()
