import {coastalWeather} from '../study/weather.js'
import {windDrive} from './weather.mjs'

// Root bands on a 600 x 337.5 survey grid. Endpoints, depth, culm
// length and cluster count. Leave gaps for rocks, flowers and paths.
const grassBands=[
  [[153,298,258,246,11,14,27],[212,294,383,238,11,15,40],
   [298,273,551,210,8,11,49],[370,247,562,216,6,10,32],
   [287,308,386,294,4,18,24],[418,298,515,260,8,15,26],
   [467,265,555,237,6,13,20],[315,190,473,146,5,7,29],
   [430,182,548,149,7,8,25],[463,139,557,116,4,6,17]],
  [[95,298,183,274,6,11,23],[179,297,279,263,8,16,28],
   [273,283,418,249,9,15,39],[253,294,351,266,6,18,25],
   [364,279,532,233,8,14,43],[424,253,568,218,5,11,34],
   [385,324,454,310,7,21,21],[521,255,587,225,7,16,20],
   [363,163,411,140,4,6,13],[525,143,588,115,6,7,16],
   [43,219,108,221,3,9,16]],
  [[95,267,159,264,2,6,14],[112,287,197,301,5,10,16],[297,313,413,308,6,13,23],
   [447,296,525,280,4,9,16],[531,285,589,280,3,10,13],
   [457,219,554,212,2,6,16]],
  [[539,309,558,303,2,14,7],[549,312,568,302,2,19,6],
   [561,197,591,193,2,14,10],[351,144,383,143,1,4,8]]
]

export function grassField(view,bands=grassBands[view]){
  const groups=[]
  let seed=117+view
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const [x,y,X,Y,depth,length,count] of bands){
    for(let i=0;i<count;i++){
      const u=(i+rand())/count
      const a=x+(X-x)*u,b=y+(Y-y)*u+(rand()*2-1)*depth
      const stems=[]
      const size=length*(.75+.5*rand())
      for(let j=0;j<4;j++){
        const h=size*(.53+.55*rand())
        stems.push({x:a+(rand()-.5)*size*.6,y:b+rand()*2,h,
          angle:(view<2?.5:.09)+(rand()-.5)*.76,
          tone:Math.floor(rand()*4),head:j===0&&h>8,flex:.7+.44*rand()})
      }
      groups.push({a,b,stems,phase:rand()*6.28,rate:1.4+rand()})
    }
  }
  return groups.sort((l,r)=>l.b-r.b)
}

// Continuous bend and recovery. The travelling envelope uses the same
// inland gust as the clouds and meadow, with a small delay across depth.
export function paintGrass(view,bands){
  const groups=grassField(view,bands)
  const exposure=[.84,1,.59,.32][view]
  const colors=view===3?['#38391c','#79713a','#a29248','#cdb771','#dac380']:
    ['#503a1b','#887033','#bb9047','#e0ba6d','#f4d499']
  return (c,t,width,height,scene,doe)=>{
    const clock=t-(scene?.inland?4:0)
    const weather=coastalWeather(clock)
    const env=scene?.environment
    const summer=env?.oak?.leaf??0
    const drive=windDrive(env?.weather)
    const paths=colors.map(()=>new Path2D())
    for(const {a,b,stems,phase,rate} of groups){
      const x=a*4/3+(b-260)*.46
      const local=clock-x/205
      const gust=weather.gust(x)*drive
      const wave=local*2.16+.46*Math.sin(local*.83)+.53*Math.sin(phase+t*.39)
      const depth=.72+.56*Math.min(1,Math.max(0,(b-125)/182))
      const pulse=1+.52*Math.max(0,Math.sin(local*.24+.5*Math.sin(local*.11)))**4
      const strength=depth*pulse*exposure*(.19+.33*gust)*(.91+.23*weather.strength)
        *(1+summer*(.28+.14*exposure)/(1+gust))
      const distance=doe?Math.hypot(a-doe.x*.75,b-doe.y*.75):Infinity
      const part=distance<19?.43*Math.tanh((a-doe.x*.75)/5)*(1-distance/19)**2:0
      const bend=strength*(.52+.67*Math.sin(wave)+.25*Math.sin(t*rate+phase))
      const lag=strength*(.52+.67*Math.sin(wave-.35)+.25*Math.sin((t-.16)*rate+phase))
      // A second, broader ripple across the exposed tapestry meadow.
      // Let the tallest stems recover farther, with less extra drive
      // when the gust has already laid the seed heads low.
      const roll=view===0 && b>194
        ?(.19+.16*gust)*Math.sin(wave+.26*Math.sin(phase+local*.62)):0
      for(const s of stems){
        const {x,y,h,angle,tone,head,flex}=s
        const worn=view===2 && b>250 && b<272 && a<166?(env?.track??0)*.27:0
        const sweep=roll*Math.min(1,Math.max(0,(h-7)/6))*flex
        const mid=worn+angle*.72+flex*bend*.62+part*.58+sweep*.74
        const tip=worn+angle*1.28+flex*(bend*.51+lag*.87)+part+weather.direction*strength+sweep*(1.25-.55*bend)
        const mx=x+h*.5*Math.sin(mid),my=y-h*.5*Math.cos(mid)
        const tx=mx+h*.5*Math.sin(tip),ty=my-h*.5*Math.cos(tip)
        const p=paths[tone]
        // A tapered blade is a small filled path with a fixed base.
        const w=.22+.14*flex
        p.moveTo(x-w,y)
        p.quadraticCurveTo(mx-w,my,tx,ty)
        p.quadraticCurveTo(mx+w,my,x+w,y)
        if(head){
          const q=paths[4],dir=tip+.14+flex*(lag-bend)
          const dx=h*.27*Math.sin(dir),dy=-h*.27*Math.cos(dir)
          q.moveTo(tx,ty)
          // Alternate grains along the rachis with a fine awn.
          q.lineTo(tx+dx*.26+dy*.14,ty+dy*.26-dx*.14)
          q.lineTo(tx+dx*.46,ty+dy*.46)
          q.lineTo(tx+dx*.68+dy*.1,ty+dy*.68-dx*.1)
          q.lineTo(tx+dx*1.16,ty+dy*1.16)
          q.lineTo(tx+dx*.48-dy*.14,ty+dy*.48+dx*.14)
        }
      }
    }
    c.save()
    c.scale(width/600,height/337.5)
    const habitat=env?.ecology?.habitats?.[scene?.inland?'valley':['tapestry','coast','homestead','grove'][view]]
    const flora=habitat?.expression
    c.globalAlpha*=[.51,.48,.55,.55][view]
    if(flora)c.globalAlpha*=.68+.18*flora.groundCover+.14*flora.growth
    paths.forEach((p,i)=>{
      if(i===4 && env)c.globalAlpha*=.58+.23*env.seedheads+.19*(habitat?.forage?.seeds??env.seedheads)
      c.fillStyle=colors[i]
      c.fill(p)
    })
    c.restore()
  }
}
