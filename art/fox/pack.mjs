// Local outlines on the supplied sheet. Exclude the grassy ground strip.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const poses=[
 [107,170,'10 87 17 75 36 61 59 49 78 46 108 47 122 44 128 36 133 41 139 36 138 46 143 55 151 60 146 66 134 63 122 70 110 76 111 84 126 103 136 105 135 108 124 107 104 87 98 101 104 103 94 104 99 78 77 74 66 90 80 104 87 106 76 107 60 95 53 83 47 102 52 106 45 107 44 100 51 78 24 91 10 91'],
 [1188,54,'17 94 19 82 32 66 55 47 70 39 84 38 104 39 113 25 110 13 114 12 120 20 125 19 131 11 133 15 132 25 140 34 137 39 132 40 129 51 117 72 118 100 124 103 114 103 110 79 105 77 103 99 109 103 99 103 95 71 83 67 71 86 77 99 85 101 74 102 66 88 65 72 54 82 51 100 57 103 48 103 51 77 39 90 18 99'],
 [105,54,'9 94 12 82 26 65 49 47 69 39 97 39 105 30 101 11 106 12 114 19 120 19 128 11 130 18 128 25 131 34 128 49 115 72 116 99 123 102 112 103 110 78 106 78 103 100 109 103 99 103 94 71 79 67 68 85 76 99 83 102 73 102 64 86 63 71 49 82 46 100 54 103 43 103 47 77 30 90 9 96'],
 [840,54,'8 98 9 84 26 62 51 44 69 38 92 38 99 27 90 20 90 16 101 17 109 14 115 17 124 12 125 18 119 30 120 52 111 69 107 99 115 103 104 103 100 76 96 76 94 99 101 103 89 103 84 69 72 67 61 86 66 99 73 102 63 102 56 85 56 69 45 82 41 99 47 103 38 103 41 77 32 89 9 99']
]
const src=execFileSync('ffmpeg',['-v','error','-i','../Everloom Art Library/Shared/Wildlife/Animation sheets/Red Fox Animation Sheet.png','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{maxBuffer:7000000})
if(src.length!==1536*1024*4)throw Error('Unexpected fox sheet')
const width=155*poses.length,out=Buffer.alloc(width*110*4)
poses.forEach(([x,y,path],i)=>{
  const p=path.split(' ').map(Number)
  for(let v=0;v<110;v++)for(let u=0;u<155;u++){
    let n=0
    for(const dx of [.25,.75])for(const dy of [.25,.75]){
      let inside=false
      for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
        if((p[a+1]>v+dy)!==(p[b+1]>v+dy) && u+dx<p[a]+(v+dy-p[a+1])*(p[b]-p[a])/(p[b+1]-p[a+1]))inside=!inside
      }
      if(inside)n++
    }
    if(!n)continue
    const j=4*(v*width+i*155+u),k=4*((v+y)*1536+x+u)
    src.copy(out,j,k,k+3)
    out[j+3]=Math.round(n*255/4)
  }
})
writeFileSync('art/fox/fox.png',execFileSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','rgba','-s',width+'x110','-i','pipe:0','-c:v','png','-f','image2pipe','pipe:1'],{input:out}))
