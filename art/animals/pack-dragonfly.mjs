// Profile from Rest 1 and two membranes from Detail 1. The supplied
// nature sheet is opaque. Keep the perch and painted backdrop out.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const source=execFileSync('ffmpeg',['-v','error','-i','../Everloom Art Library/Shared/Wildlife/Animation sheets/Dragonfly Animation Sheet in Nature.png',
  '-f','rawvideo','-pix_fmt','rgba','pipe:1'],{maxBuffer:7000000})
if(source.length!==1536*1024*4)throw Error('Unexpected dragonfly sheet')
const width=120,height=144,atlas=Buffer.alloc(width*height*4)
function isolate(x,y,top,rows,path){
  const outline=path.split(' ').map(Number)
  for(let v=0;v<rows;v++)for(let u=0;u<width;u++){
    let coverage=0
    for(const dx of [.25,.75])for(const dy of [.25,.75]){
      let inside=false
      for(let a=0,b=outline.length-2;a<outline.length;b=a,a+=2){
        const ya=outline[a+1],yb=outline[b+1]
        if((ya>v+dy)!==(yb>v+dy) && u+dx<outline[a]+(v+dy-ya)*(outline[b]-outline[a])/(yb-ya))inside=!inside
      }
      if(inside)coverage+=.25
    }
    if(!coverage)continue
    const src=4*((y+v)*1536+x+u),dest=4*((top+v)*width+u)
    if(!top){
      source.copy(atlas,dest,src,src+3)
      atlas[dest+3]=Math.round(255*coverage)
    }else{
      // Unmix the dark olive underpaint. Retain lighter veins at higher opacity.
      const alpha=Math.min(.88,.34+source[src+2]/500)
      for(const [k,bg] of [39,39,17].entries()){
        const value=(source[src+k]-bg*(1-alpha))/alpha
        atlas[dest+k]=Math.round(Math.max(0,Math.min(255,value)))
      }
      atlas[dest+3]=Math.round(255*coverage*alpha)
    }
  }
}
isolate(117,90,0,80,'8 71 18 64 43 53 65 44 71 39 77 36 81 32 88 32 94 36 99 32 105 33 109 36 110 44 106 49 98 47 93 43 87 48 80 49 73 47 49 56 21 68 9 72')
isolate(905,884,80,32,'72 14 54 12 29 7 15 5 7 8 5 13 8 17 18 23 32 27 47 27 70 20')
isolate(905,907,112,32,'72 0 54 5 25 8 12 11 8 17 11 21 26 25 46 26 60 23 70 17')
writeFileSync('art/animals/dragonfly.png',execFileSync('ffmpeg',['-v','error','-f','rawvideo',
  '-pix_fmt','rgba','-s',width+'x'+height,'-i','pipe:0','-c:v','png','-f','image2pipe','pipe:1'],{input:atlas}))
