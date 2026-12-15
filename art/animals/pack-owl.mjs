// Local contours on the supplied opaque sheet. The body and head have
// separate registration points so looking around never moves the talons.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const poses=[
 [140,55,'11 118 18 92 26 69 33 58 50 43 89 45 94 57 90 74 80 95 76 106 86 113 76 114 68 111 73 118 61 116 56 113 42 114'],
 [184,213,'24 83 32 64 38 40 48 26 37 14 39 7 51 9 65 18 76 16 95 20 103 8 110 8 113 14 107 27 113 37 112 53 109 60 114 78 105 88 84 93 55 87 40 80'],
 [470,213,'75 80 86 66 94 41 106 27 97 14 100 7 111 8 130 18 149 19 152 13 160 15 166 25 162 30 169 43 168 55 166 59 172 80 158 90 137 90 113 84 92 82'],
 [685,213,'33 80 45 62 50 41 65 24 59 14 63 7 78 10 90 17 98 15 114 24 121 33 127 51 123 60 129 79 117 88 89 90 62 85'],
 // Crouch, unfold, full extension and push-off.
 [114,475,'19 115 31 96 50 75 68 63 93 54 105 53 102 46 109 46 120 54 128 53 131 66 127 80 114 91 97 106 98 111 109 118 99 118 87 114 95 120 82 119 76 111 63 106 56 102 39 110'],
 [465,475,'27 88 32 76 44 62 60 51 83 40 95 38 104 45 111 65 126 53 138 46 148 50 161 66 166 86 160 77 158 92 151 84 148 96 139 88 135 82 123 96 110 105 109 113 120 120 112 120 101 115 107 121 96 120 90 111 73 113 60 108 79 88 65 78 44 90 31 94 40 83'],
 [650,475,'38 61 44 58 35 53 44 50 35 43 46 42 37 36 49 35 39 31 48 26 45 22 60 24 56 14 69 20 69 11 96 29 106 40 112 63 127 48 147 36 158 41 176 63 180 72 172 68 171 80 166 75 159 86 143 81 137 85 120 94 106 104 107 113 117 122 107 122 99 116 102 124 93 122 89 112 73 115 57 111 84 85 68 86 53 70 45 66'],
 [837,475,'34 43 42 40 30 32 39 31 31 24 42 25 33 16 49 19 39 8 57 14 52 4 71 14 64 5 88 21 101 39 108 57 129 24 145 10 143 19 154 4 154 13 163 2 161 18 166 14 156 33 139 50 133 63 140 69 137 82 115 96 105 108 109 119 99 116 93 108 96 121 91 117 87 123 86 111 67 111 56 103 84 82 72 83 54 63 42 51'],
 // Flight 4. Body, near wing and far wing, each in its original coordinates.
 [651,645,'45 86 67 82 80 77 92 71 99 67 106 71 116 70 119 80 114 90 95 97 92 105 87 99 78 108 75 102 59 100 48 94'],
 [651,645,'92 73 78 53 63 38 36 16 41 24 24 15 30 22 17 18 22 25 13 23 22 31 14 29 24 38 20 37 31 46 27 45 47 65 63 76 78 81 90 80'],
 [651,645,'100 73 127 59 154 36 152 43 163 32 161 40 169 34 166 46 172 40 166 54 151 65 116 79 101 82'],
 // Feet extended, then wings braking over the root.
 [142,830,'5 50 12 48 4 41 13 40 6 31 16 30 7 22 26 27 15 14 31 21 31 14 53 31 64 44 70 63 84 36 109 14 122 9 114 18 134 11 125 23 136 20 122 33 126 32 99 49 93 62 96 76 85 96 90 107 101 110 89 113 80 109 84 119 76 119 71 113 50 116 40 112 56 91 38 90 22 75'],
 [260,830,'13 65 27 50 23 51 38 44 34 43 54 38 53 35 57 37 52 32 75 39 88 59 95 55 110 56 116 65 114 75 102 87 97 102 102 108 111 109 108 113 90 110 94 119 86 115 82 109 71 117 54 116 66 91 49 87 38 77 24 81 29 72 13 80 19 69'],
 [662,345,'52 44 69 43 85 55 99 49 124 42 133 51 121 68 105 72 89 64 81 65 66 70 52 60']
]
const src=execFileSync('ffmpeg',['-v','error','-i','../Everloom Art Library/Shared/Wildlife/Animation sheets/Great Horned Owl Animation Sheet.png','-f','rawvideo','-pix_fmt','rgba','pipe:1'],{maxBuffer:7000000})
if(src.length!==1536*1024*4)throw Error('Unexpected owl sheet')
const width=200*poses.length,out=Buffer.alloc(width*128*4)
poses.forEach(([x,y,path],i)=>{
  const p=path.split(' ').map(Number)
  for(let v=0;v<128;v++)for(let u=0;u<200;u++){
    let n=0
    for(const dx of [.25,.75])for(const dy of [.25,.75]){
      let inside=false
      for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
        if((p[a+1]>v+dy)!==(p[b+1]>v+dy) && u+dx<p[a]+(v+dy-p[a+1])*(p[b]-p[a])/(p[b+1]-p[a+1]))inside=!inside
      }
      if(inside)n++
    }
    if(!n)continue
    const j=4*(v*width+i*200+u),k=4*((v+y)*1536+x+u)
    src.copy(out,j,k,k+3)
    // Soften the neck seam and retain the narrow gaps between primaries.
    const neck=i>=1&&i<=3?Math.max(0,Math.min(1,(89-v)/14)):1
    const feather=i>=5&&i<=12?Math.max(0,Math.min(1,(src[k]-src[k+1]+2)/12)):1
    out[j+3]=Math.round(n*255/4*neck*feather)
  }
})
writeFileSync('art/animals/owl.png',execFileSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','rgba','-s',width+'x128','-i','pipe:0','-c:v','png','-f','image2pipe','pipe:1'],{input:out}))
