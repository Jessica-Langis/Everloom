"""CPU profile of one packaged scenario: inclusive and self time by function.

    python3 perf_profile.py PACKAGE/index.html SCENARIO_INDEX [frames]

SCENARIO_INDEX is the position in perf_probe.py's list. Software canvas, headless:
use it to rank where JavaScript spends time, not as device performance."""
import json,sys
from collections import defaultdict
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
src=Path(__file__).with_name('perf_probe.py').read_text()
probe=src.split('probe="""')[1].split('</script>"""')[0]+'</script>'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-precise-memory-info'])
    page=b.new_page(viewport=dict(width=1920,height=1080))
    page.set_content(Path(sys.argv[1]).read_text().split('start().catch(')[0]+probe)
    page.wait_for_function('!!window.run',timeout=60000)
    i=int(sys.argv[2]);n=int(sys.argv[3]) if len(sys.argv)>3 else 60
    cdp=page.context.new_cdp_session(page)
    cdp.send('Profiler.enable');cdp.send('Profiler.setSamplingInterval',{'interval':200})
    page.evaluate('([i])=>{const [name,view,ms,o]=scenarios()[i];run(name,view,ms,{...(o||{}),frames:10})}',[i])  # warm
    cdp.send('Profiler.start')
    r=page.evaluate('([i,n])=>{const [name,view,ms,o]=scenarios()[i];return run(name,view,ms,{...(o||{}),frames:n})}',[i,n])
    prof=cdp.send('Profiler.stop')['profile']
    nodes={x['id']:x for x in prof['nodes']}
    dt=prof['timeDeltas'];self_=defaultdict(float)
    for sid,d in zip(prof['samples'],dt):self_[sid]+=d/1000
    parent={}
    for x in prof['nodes']:
        for c in x.get('children',[]):parent[c]=x['id']
    inc=defaultdict(float);own=defaultdict(float)
    for nid,t in self_.items():
        cf=nodes[nid]['callFrame'];own[cf['functionName'] or '(anon)@%s:%s'%(cf['lineNumber'],cf['columnNumber'])]+=t
        seen=set();k=nid
        while k:
            cf=nodes[k]['callFrame'];name=cf['functionName'] or '(anon)@%s:%s'%(cf['lineNumber'],cf['columnNumber'])
            if name not in seen:inc[name]+=t;seen.add(name)
            k=parent.get(k)
    print(json.dumps(r))
    print('--- inclusive ms (top 16)')
    for k,v in sorted(inc.items(),key=lambda a:-a[1])[:16]:print('%8.0f  %s'%(v,k))
    print('--- self ms (top 10)')
    for k,v in sorted(own.items(),key=lambda a:-a[1])[:10]:print('%8.0f  %s'%(v,k))
    b.close()
