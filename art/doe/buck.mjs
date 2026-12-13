// Run at repository root. Register the second walking buck on the leg rig.
// Only the upper body and rack survive. No type, grass or painted feet.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const source=execFileSync('ffmpeg',['-v','error','-i','art/grove/Everloom Buck Animation Sheet.png','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{maxBuffer:8000000})
if(source.length!==1774*887*4)throw Error('Unexpected buck reference size')
const pixels=Buffer.alloc(94*61*4)
for(let y=0;y<61;y++)for(let x=0;x<94;x++){
  if(y<30 && x<58)continue
  // Feather the cut into the upper legs. Preserve the short white tail.
  // The foreleg curve must stop at the chest, before the face and rack.
  const hem=x>=68?64:x<6?53:x<24?59-.078*(x-15)**2:
    x<45?59-.014*(x-38)**2:59-.047*(x-51)**2
  const contact=Math.min(1,Math.max(0,(hem-y)/3))
  if(!contact)continue
  const i=((y+104)*1774+x+178)*4,j=(94*y+x)*4
  const matte=Math.min(1,Math.max(0,(218-source[i+1])/60))
  if(!matte)continue
  for(let k=0;k<3;k++)pixels[j+k]=Math.round(source[i+k]*.86)
  pixels[j+3]=Math.round(255*matte*contact)
}
// Require the eye, cheek and tip of the muzzle, independent of the legs.
for(const [x,y] of [[79,26],[82,31],[88,32]]){
  if(pixels[(y*94+x)*4+3]<200)throw Error('Buck face clipped at '+[x,y])
}
writeFileSync('art/doe/buck.png',execFileSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','rgba','-s','94x61','-i','pipe:0','-c:v','png','-f','image2pipe','pipe:1'],{input:pixels}))
