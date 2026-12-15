// Local outlines on the owner's opaque sheet. Keep the bank, spray and water out.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const poses=[
 [103,89,'12 68 18 57 25 47 39 36 77 23 83 15 89 13 95 16 104 15 108 20 114 24 115 31 104 40 98 53 102 74 116 81 103 79 95 76 91 68 80 78 96 89 70 85 43 85 20 80'],
 [115,267,'16 68 23 54 33 43 49 34 84 32 91 28 98 29 105 30 109 35 117 41 118 48 97 62 99 72 108 78 96 76 90 70 84 75 96 82 73 81 49 81 24 77'],
 [285,267,'10 70 24 58 30 47 52 34 91 24 99 17 106 17 114 19 119 25 125 29 125 36 113 44 104 54 109 71 119 79 105 76 97 67 101 75 116 84 100 81 80 65 60 69 42 73 54 79 47 81 27 84'],
 [463,247,'4 101 19 71 38 60 42 47 64 33 102 20 109 12 117 12 124 16 132 22 133 28 114 43 126 59 120 56 125 65 114 55 99 51 93 57 73 63 60 64 47 71 24 74 9 100 13 88'],
 [635,240,'3 96 19 66 40 57 49 43 74 30 106 17 114 10 124 11 136 17 140 25 122 35 151 41 134 42 140 47 119 41 96 53 70 54 54 63 24 71 7 99 10 86'],
 [795,237,'8 96 29 65 52 56 65 42 96 31 125 19 132 11 144 11 157 19 159 26 142 36 168 46 156 45 162 50 136 41 112 52 84 55 63 63 34 68 14 96 17 84'],
 [78,440,'1 74 21 50 40 52 55 34 99 25 117 13 128 10 137 14 149 23 139 28 121 45 109 53 94 57 60 56 42 62 25 55 5 76 10 65'],
 [254,440,'6 77 35 57 51 59 39 40 12 57 33 37 41 36 60 49 82 36 110 24 121 13 132 10 141 14 153 23 124 43 114 51 82 59 59 66 39 59 13 81 18 71'],
 [437,440,'8 88 32 60 56 59 40 38 7 51 36 35 43 36 65 51 91 34 113 26 124 12 134 10 143 13 152 24 132 31 121 49 111 60 112 51 81 60 60 70 34 64 14 88 18 79'],
 [645,440,'0 94 22 67 43 60 52 42 99 27 104 15 111 11 121 13 134 23 113 40 106 49 85 55 68 55 44 68 24 70 4 99 8 86']
]
const src=execFileSync('ffmpeg',['-v','error','-i','../Everloom Art Library/Shared/Wildlife/Animation sheets/American Bullfrog Animation Sheet.png','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{maxBuffer:7000000})
if(src.length!==1536*1024*4)throw Error('Unexpected frog sheet')
const width=176*poses.length,out=Buffer.alloc(width*120*4)
poses.forEach(([x,y,path],i)=>{
  const p=path.split(' ').map(Number)
  for(let v=0;v<120;v++)for(let u=0;u<176;u++){
    let n=0
    for(const dx of [.25,.75])for(const dy of [.25,.75]){
      let inside=false
      for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
        if((p[a+1]>v+dy)!==(p[b+1]>v+dy) && u+dx<p[a]+(v+dy-p[a+1])*(p[b]-p[a])/(p[b+1]-p[a+1]))inside=!inside
      }
      if(inside)n++
    }
    if(!n)continue
    const j=4*(v*width+i*176+u),k=4*((v+y)*1536+x+u)
    src.copy(out,j,k,k+3)
    out[j+3]=Math.round(n*255/4)
  }
})
writeFileSync('art/animals/frog.png',execFileSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','rgba','-s',width+'x120','-i','pipe:0','-c:v','png','-f','image2pipe','pipe:1'],{input:out}))
