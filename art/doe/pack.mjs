// Run from the repository root with Node and FFmpeg.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {doeCells} from './cells.mjs'

const source=execFileSync('ffmpeg',['-v','error','-i','art/doe/source.png','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{maxBuffer:8000000})
if(source.length!==1774*887*4)throw Error('Unexpected sheet dimensions')
const width=120*doeCells.length
const atlas=Buffer.alloc(width*82*4)
doeCells.forEach(([x,y,r,u,back],n)=>{
  for(let row=y;row<back+38;row++)for(let col=x;col<r;col++){
    const i=(row*1774+col)*4,j=((row-y)*width+120*n+col-x)*4
    const alpha=Math.min(1,(216-source[i+1])/48)
    if(alpha<=0)continue
    atlas[j]=Math.round(source[i]*.84)
    atlas[j+1]=Math.round(source[i+1]*.86)
    atlas[j+2]=Math.round(source[i+2]*.83)
    atlas[j+3]=Math.round(source[i+3]*alpha)
  }
})
writeFileSync('art/doe/doe.png',execFileSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','rgba','-s',width+'x82','-i','pipe:0','-c:v','png','-f','image2pipe','pipe:1'],{input:atlas}))
