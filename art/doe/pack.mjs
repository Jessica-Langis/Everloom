import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {doeCells} from './cells.mjs'

const source=execFileSync('ffmpeg',['-v','error','-i','../Everloom Art Library/Shared/Wildlife/Deer originals/source.png','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{maxBuffer:8000000})
if(source.length!==1774*887*4)throw Error('Unexpected sheet dimensions')
const width=120*doeCells.length
const atlas=Buffer.alloc(width*100*4)
doeCells.forEach(([x,y,r,bottom,u,ground],n)=>{
  for(let row=y;row<bottom;row++)for(let col=x;col<r;col++){
    const i=(row*1774+col)*4,j=((row-y)*width+120*n+col-x)*4
    // Leave the muzzle below the belly line. Exclude printed grass at the feet.
    if(n<6 && row>ground-34 && col<u+28)continue
    if(n===2 && row>495)continue
    if(n===8 && col>956 && row>607)continue
    if(n>=11 && row>ground-7 && source[i]-source[i+1]<26)continue
    if(n>=8 && row>638 && col>[949,1064,1166,1273,1375,1475][n-8])continue
    if(n===8 && row>632 && col>916 && col<929)continue
    if(n===9 && row>637 && col>1024 && col<1039)continue
    const foot=row>ground-14 && n<11
    const alpha=Math.min(1,((foot?152:212)-source[i+1])/45)
    if(alpha<=0 || (foot && source[i]-source[i+1]<19))continue
    atlas[j]=Math.round(source[i]*.83)
    atlas[j+1]=Math.round(source[i+1]*.81)
    atlas[j+2]=Math.round(source[i+2]*.76)
    atlas[j+3]=Math.round(source[i+3]*alpha)
  }
})
writeFileSync('art/doe/doe.png',execFileSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','rgba','-s',width+'x100','-i','pipe:0','-c:v','png','-f','image2pipe','pipe:1'],{input:atlas}))
