"""Verify visible change in registered animation regions of the 1080p clip."""
from pathlib import Path
import subprocess,sys,json
import numpy as np

out=Path(sys.argv[1])
areas={'high clouds':(0,0,1920,183),'sea':(0,378,178,444),
       'coastal surf':(12,447,192,470),'estuary':(0,496,189,614),
       'mill water':(272,521,420,568),'stream':(465,396,660,487),
       'falls':(690,323,841,390),'lake reflections':(1411,554,1571,655),
       'whitewater':(1478,536,1572,605),'foreground vegetation':(125,818,1794,1074)}
def samples(name,w,h):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(out/name),'-vf','fps=1','-pix_fmt','gray','-f','rawvideo','-'])
    frames=np.frombuffer(raw,dtype='uint8').reshape((-1,h,w))
    assert len(frames)==6
    return np.ptp(frames,axis=0)
motion=samples('movement.mp4',1920,1080)
counts={name:int(np.count_nonzero(motion[y:b,x:r]>16)) for name,(x,y,r,b) in areas.items()}
counts['deer passage']=int(np.count_nonzero(samples('wildlife.mp4',768,432)>16))
print(counts)
(out/'motion.json').write_text(json.dumps(counts,indent=2))
assert min(counts.values())>0
