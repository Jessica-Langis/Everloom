import {paintGrass} from './grass.mjs'
import {poolLife} from '../art/grove/pool.mjs'
import {dragonflyPose,paintDragonfly} from '../art/animals/dragonfly.mjs'
import {views} from './destinations.mjs'
import {paintNight,moonlitHem} from './moonlight.mjs'
import {coastalWeather,cloudShadow} from '../study/weather.js'
import {precipitation} from './showers.mjs'
import {snowfall} from './canopy.mjs'

// The owner's RGB frame sheets have solid presentation mats. Remove only
// the connected centre, retaining dark embroidery and light thread outside.
function openMat(image,white){
  const canvas=document.createElement('canvas')
  const w=canvas.width=image.width,h=canvas.height=image.height
  const c=canvas.getContext('2d')
  c.drawImage(image,0,0)
  const pixels=c.getImageData(0,0,w,h),d=pixels.data
  const queue=new Int32Array(w*h)
  let tail=0
  function visit(i){
    const k=i*4
    if(!d[k+3])return
    const value=white?255-Math.min(d[k],d[k+1],d[k+2]):Math.max(d[k],d[k+1],d[k+2])
    if(value>26)return
    d[k+3]=0
    queue[tail++]=i
  }
  visit((h>>1)*w+(w>>1))
  for(let j=0;j<tail;j++){
    const i=queue[j]
    visit(i-1)
    visit(i+1)
    visit(i-w)
    visit(i+w)
  }
  c.putImageData(pixels,0,0)
  return canvas
}

export function framePainter(c,art){
  const frames={2:'garland',3:'groveFrame',6:'royalFrame'}
  const cache={}
  return (v,s,opacity=1)=>{
    const master=views[v]?.offset!=null
    const name=frames[v]
    if(!name&&!master&&v!==5)return
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    c.globalAlpha=opacity
    if(master || v===5){
      c.beginPath()
      c.rect(0,0,800,450)
      if(master)c.roundRect(34*2/3,44*2/3,1132*2/3,587*2/3,9)
      else c.roundRect(13,14,774,417,53)
      c.clip('evenodd')
      c.drawImage(master?art.coast:art.kingdom,0,0,800,450)
      if(master && s.sky?.shade)moonlitHem(c,s.sky,s.seconds,opacity)
      if(!master && s.sky?.shade){
        c.globalAlpha=opacity*s.sky.shade*.64
        c.fillStyle='#0b2043'
        c.fillRect(0,0,800,450)
      }
    }else{
      const clean=cache[name]??=openMat(art[name],v===3)
      const layer=cache[name+'Tint']??=clean.cloneNode(false)
      if(s.sky?.shade){
        // Tint only the supplied thread. Never darken the opening twice.
        const g=layer.getContext('2d')
        const key=Math.round(s.sky.shade*32)
        if(layer.tint!==key){
          g.globalCompositeOperation='copy'
          g.drawImage(clean,0,0)
          g.globalCompositeOperation='source-atop'
          g.fillStyle='rgba(11,32,67,'+key/50+')'
          g.fillRect(0,0,layer.width,layer.height)
          layer.tint=key
        }
      }
      c.drawImage(s.sky?.shade?layer:clean,0,0,800,450)
    }
    c.restore()
  }
}

// The printed flag guide includes labels and opaque charcoal between
// individual poses. Sample just the pennants and hanging standards once.
function flagStrip(sheet,x,y,step,w,h){
  const strip=document.createElement('canvas')
  strip.width=12*w
  strip.height=h
  const g=strip.getContext('2d')
  for(let i=0;i<12;i++)g.drawImage(sheet,Math.round(x+i*step),y,w,h,i*w,0,w,h)
  const pixels=g.getImageData(0,0,strip.width,h),d=pixels.data
  for(let i=0;i<d.length;i+=4){
    const brightness=Math.max(d[i],d[i+1],d[i+2])
    d[i+3]*=Math.max(0,Math.min(1,(brightness-32)/42))
  }
  g.putImageData(pixels,0,0)
  return strip
}

export function kingdomPainter(c,art,props,water,herd){
  const meadow=paintGrass(0,[
    [124,301,226,262,9,14,36],[201,299,435,248,14,15,49],
    [334,302,541,265,11,16,42],[472,252,663,270,9,13,45],
    [575,287,783,302,12,16,40],[311,185,485,141,6,7,34]
  ])
  const bank=paintGrass(1,[[242,284,295,301,4,11,18],[190,237,226,249,4,7,14]])
  const verge=paintGrass(2,[[181,305,303,316,8,10,22],[302,293,358,306,5,8,12]])
  const red=flagStrip(art.standards,223,759,51.4,50,70)
  const blue=flagStrip(art.standards,1103,262,53.4,52,63)
  const lion=flagStrip(art.standards,218,381,53.5,52,76)
  function flag(strip,x,y,height,t,wind){
    const w=strip.width/12,h=strip.height
    const i=Math.floor((t*6+x+.7*wind.gust(x)*Math.sin(t*2))%12)
    c.drawImage(strip,i*w,0,w,h,x,y,w*height/h,height)
  }
  function flowers(image,x,y,width,t,front,alpha){
    const cols=image===art.pink?4:6,w=image.width/cols,h=image.height/(12/cols)
    const f=Math.floor((t*3+x+1.3*front.gust(x))%12)
    const height=h*width/w
    c.save()
    c.globalAlpha=alpha
    c.translate(x,y)
    c.transform(1,0,-.05*front.gust(x),1,0,0)
    c.drawImage(image,f%cols*w,Math.floor(f/cols)*h,w,h,-width/2,-height,width,height)
    c.restore()
  }
  function procession(s,near){
    const period=near?132:164
    const time=s.seconds+s.seed%period
    const pass=Math.floor(time/period)
    const u=time%period/(near?13:22)
    if(u>=1||s.rain>.65||s.sky?.night>.94)return
    const horse=[art.bay,art.chestnut,art.palomino][pass%3]
    const small=horse===art.palomino
    const stride=small?190:270
    const bottom=small?141:horse===art.bay?300:291
    const width=near?56:15,height=width*.69
    const x=near?79+217*u:343+194*u,y=near?330+5*u:228-4*u
    const frame=Math.floor(8*x/(width*.86))%8
    c.save()
    c.globalAlpha=Math.min(1,u*10,(1-u)*10)*(1-(s.sky?.night??0))*.94
    c.fillStyle='#3f260a66'
    c.beginPath()
    c.ellipse(x-width*.09,y,width*.44,width*.06,-.05,0,Math.PI*2)
    c.fill()
    c.drawImage(horse,frame*stride+(small?14:2),small?2:bottom-194,stride,small?140:196,
      x-width/2,y-height,width,height)
    c.restore()
    // Restore foreground fence posts and rail from the same painting.
    c.save()
    c.clip(new Path2D(near?'M42 287L86 314L93 311L94 326L177 341L184 330L188 345L269 355L269 342L281 340V390H41Z':
      'M313 231L555 226V239H313Z'))
    c.drawImage(near?art.tournament:art.kingdom,0,0,800,450)
    c.restore()
  }

  return (v,s,offset=0)=>{
    const master=views[v].offset!=null,near=v===6
    const place=master?'panorama':views[v].id
    const image=art[place],width=master?450*image.width/image.height:800
    const t=s.seconds,front=coastalWeather(t),siteIndex=views[v].climate??0
    const env=s.environment,site=env?.sites[siteIndex]
    const bloom=env?(.27+.73*env.thorn.flower)*(1-env.oak.bare):.65
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    c.save()
    c.translate(-offset,0)
    c.drawImage(image,0,0,width,450)
    water(c,t,place)
    if(master){
      c.save()
      c.translate(-15,39)
      c.scale(.85,.85)
      herd(c,s)
      c.restore()
      meadow(c,t,800,450,s)
      if(s.roof)c.drawImage(props.damage,419,298,18,13)
      if(s.growth)c.drawImage(props.growth,398,315,16,11)
      flag(red,1070,96,9,t,front)
      flowers(art.buttercup,631,411,36,t,front,bloom)
      flowers(art.pink,949,404,42,t,front,bloom)
    }else{
      procession(s,near)
      if(near){
        verge(c,t,800,450,s)
        flag(blue,351,217,21,t,front)
        flag(lion,368,288,29,t,front)
        flowers(art.pink,310,386,54,t,front,bloom)
        flowers(art.buttercup,416,412,48,t,front,bloom)
      }else{
        // Map contact and perch to open water and the right bank.
        const flight=poolLife.dragonfly.sample((s.seed^781)>>>0,t)
        if(flight){
          c.save()
          c.clip(new Path2D('M307 268H657V380H307Z'))
          c.translate(37,100)
          c.scale(.37,.37)
          paintDragonfly(c,art.dragonfly,dragonflyPose(flight))
          c.restore()
        }
        bank(c,t,800,450,s)
        flag(red,421,188,12,t,front)
        flag(blue,534,184,11,t,front)
        flowers(art.pink,254,403,47,t,front,bloom)
        flowers(art.buttercup,672,333,25,t,front,bloom)
      }
    }
    if(env){
      const pigment=c.createLinearGradient(0,100,0,410)
      pigment.addColorStop(0,'#00000000')
      pigment.addColorStop(1,env.oak.bare>env.oak.gold?'#d9e4eb':'#c67a24')
      c.globalAlpha=.3*env.oak.bare+.23*env.oak.gold
      c.fillStyle=pigment
      c.fillRect(0,0,width,450)
    }
    c.restore()
    c.save()
    c.globalAlpha=.48
    cloudShadow(c,front.centre-offset)
    c.restore()
    if(site){
      c.save()
      c.scale(4/3,4/3)
      snowfall(c,site,t,siteIndex)
      c.restore()
    }
    precipitation(c,views[v].level-1,{...s,rain:site?.rain??s.rain})
    paintNight(c,master?0:v,s,place,offset)
    c.restore()
  }
}
