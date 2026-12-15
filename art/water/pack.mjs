// Extract tapered pigment strokes from the interiors of the opaque panels.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const raw=['Coastal Ocean','Grove Water'].map(name=>execFileSync('ffmpeg',
  ['-loglevel','error','-i','../../../Everloom Art Library/Shared/Water/Animation sheets/Everloom '+name+' Animation Sheet.png','-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:8000000}))
// source, left/right panel boundaries, count, vertical crop, horizontal inset
const rows=[
 [0,31,1746,16,165,222,7], // rolling ridges
 [0,31,1746,16,306,382,7], // breakers
 [0,31,887,12,473,525,6], // wash
 [1,34,1742,16,151,228,7], // sun columns
 [1,34,903,11,305,371,6], // eleven actual calm panels
 [1,34,1743,12,465,518,39], // creek steps
 [1,34,1743,12,592,638,44] // pour
]
const atlas=Buffer.alloc(16*96*rows.length*64*4)
rows.forEach(([sheet,left,right,count,top,bottom,inset],row)=>{
 const pixels=raw[sheet],stride=(right-left)/count
 for(let i=0;i<count;i++)for(let y=0;y<64;y++)for(let x=0;x<96;x++){
   const u=(x+.5)/96,v=(y+.5)/64
   const X=Math.floor(left+i*stride+inset+u*(stride-2*inset))
   const Y=Math.floor(top+v*(bottom-top))
   const p=(1774*Y+X)*4,q=((row*64+y)*1536+i*96+x)*4
   const r=pixels[p],g=pixels[p+1],b=pixels[p+2]
   const light=(r+2*g+b)/4
   const edge=Math.max(0,1-(2*u-1)**2-(2*v-1)**2)
   const contrast=light-[103,125,145,92,85,114,128][row]
   // Reject warm stones. Retain gold in pool reflections.
   const mask=row>=5 && r-b>24 ? 0 : Math.min(1,edge*2)
   atlas[q]=r; atlas[q+1]=g; atlas[q+2]=b
   atlas[q+3]=Math.min(245,Math.abs(contrast)*(contrast>0?2.9:1.45))*mask
 }
})
execFileSync('ffmpeg',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1536x448','-i','-','-frames:v','1','water.png'],{input:atlas})
