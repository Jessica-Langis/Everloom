// Ocean Shoreline and Spring Shoreline. The recovered approach paintings stay
// intact. The surf runs on separate paint layers, with plant motion in
// surveyed regions, and the shared sky, night and weather layers do the rest.
// Every coordinate is in the 800 x 450 view. No people live here.
import {paintClouds} from './sky.mjs'
import {paintNight,weatherSky} from './moonlight.mjs'
import {shelterWeather} from './shelter.mjs'
import {waterWeather} from './water.mjs'
import {precipitation} from './showers.mjs'
import {memoryFor} from './memory.mjs'
import {poolLife,butterfly} from '../art/grove/pool.mjs'
import {dragonflyPose,paintDragonfly} from '../art/animals/dragonfly.mjs'
import {skyHash} from './night.mjs'

export function shorelineViews(){
  return [
    {id:'oceanShoreline',label:'Ocean Shoreline',shoreline:'ocean',parent:'coast',territory:'coast',
      art:'shorelineApproach',border:'garland',level:3,climate:1,scale:2.41,anchor:[400,225],dwell:19,appeal:.5,
      activity:s=>.13*(s.wind??0)+.07*(s.rain??0)+.15*(s.sky?.amber??0)+.08*(s.sky?.moon??0)},
    {id:'springShoreline',label:'Spring Shoreline',shoreline:'spring',parent:'grove',territory:'coast',
      art:'pondApproach',border:'groveFrame',level:4,climate:3,scale:2.41,anchor:[400,225],dwell:20,appeal:.5,
      activity:s=>.07*(s.damp??0)+.09*(1-(s.rain??0))+.12*(s.sky?.amber??0)+.05*(s.wind??0)}
  ]
}

// Open sea, from the arch to the sand. Rocks standing in it are holes.
export const shoreSea='M230 134L420 131 800 126V450H505L425 430 335 394 262 352 200 300 108 272 100 260 172 250 252 236 236 190 246 150Z'+
  shoreRocks([[502,126,28,10],[600,124,26,8],[668,112,32,18],[735,121,38,11],[586,396,90,33],
    [752,438,56,20],[196,430,30,13],[246,321,34,17],[176,282,48,23],[196,219,62,23],[300,219,23,9]])
export const shorePool='M142 262L122 238 200 204 254 168 312 146 400 139 545 139 722 146 752 165 800 172V350L772 382 705 428 602 450H285L334 400 300 374 180 302Z'+
  shoreRocks([[488,424,78,30],[652,432,66,24]])
// Falls above the far bank, as three separate curtains.
export const shoreFalls='M668 37L690 40 676 70 663 104 640 104 652 66Z M548 112L574 110 572 138 546 138Z M608 114L668 108 664 139 606 140Z M690 72L702 74 696 112 686 110Z'
// Contour where the surf meets the sand, far to near.
const shoreStrand=[[258,152],[240,186],[256,232],[176,250],[104,263],[132,292],[182,300],[203,334],[258,350],[278,376],[336,390],[420,424],[500,452]]

function shoreRocks(list){
  return list.map(([x,y,w,h])=>'M'+(x-w)+' '+y+'a'+w+' '+h+' 0 1 0 '+2*w+' 0a'+w+' '+h+' 0 1 0 '+-2*w+' 0Z').join('')
}
// Foam runs round the rocks standing in the shallows, not over them.
const shoreDry='M0 0H800V450H0Z'+shoreRocks([[173,281,46,15],[246,325,34,15],[312,287,42,12],
  [130,240,28,10],[196,219,60,23],[297,409,27,12]])
const shoreUnit=x=>x<0?0:x>1?1:x
export function shoreSeason(phase=0){
  return phase<.2?'spring':phase<.52?'summer':phase<.78?'autumn':'winter'
}

// Each front approaches the viewer, steepens on the shoal and breaks in
// sections. Its spent foam moves slower than the incoming face.
export function breakerPhase(t,lane){
  const cycle=t/7.8+lane/3
  const u=cycle-Math.floor(cycle)
  const y=135+187*u**1.65
  const crest=Math.sin(Math.PI*shoreUnit((y-140)/116))
  const foam=Math.sin(Math.PI*shoreUnit((y-178)/128))
  return {y,crest,foam,number:Math.floor(cycle)*3+lane}
}

// Extract ridges and flecks from the owner's water library. Keep only light
// pigments in foam, and key the blue of the face to this cove's green water.
function surfMaterial(image,foam,curtain=false){
  const tile=document.createElement('canvas')
  tile.width=image.width;tile.height=image.height
  const g=tile.getContext('2d')
  g.drawImage(image,0,0)
  const frame=g.getImageData(0,0,tile.width,tile.height),a=frame.data
  for(let i=0;i<a.length;i+=4){
    const x=i/4%tile.width/tile.width,y=Math.floor(i/4/tile.width)/tile.height
    const r=a[i],v=(r+2*a[i+1]+a[i+2])/4
    const rim=shoreUnit(6*Math.min(x,1-x,y,1-y))
    if(foam){
      a[i+3]*=rim*shoreUnit((r-77)/105)
      a[i]=v*1.02;a[i+1]=v*1.01;a[i+2]=v*.98
    }else{
      a[i+3]*=rim*Math.sin(Math.PI*y)
      a[i]=v*.22;a[i+1]=v*.52+23;a[i+2]=v*.42+23
    }
  }
  g.putImageData(frame,0,0)
  if(curtain){
    // Feather the flow inside the painted waterfall, excluding its boulders.
    g.globalCompositeOperation='destination-in'
    const fade=g.createRadialGradient(312,113,12,312,113,78)
    fade.addColorStop(0,'white');fade.addColorStop(1,'#fff0')
    g.fillStyle=fade;g.fillRect(0,0,tile.width,tile.height)
  }
  // Pre-filter small impasto flecks once, avoiding high-frequency shimmer.
  const small=document.createElement('canvas')
  small.width=tile.width;small.height=tile.height
  const brush=small.getContext('2d')
  brush.filter='blur(1.2px)'
  brush.drawImage(tile,0,0)
  return small
}

// Remove the old stationary whitecap once. Sample adjacent unbroken water,
// preserving native brush size. No pixels of the landscape move with a wave.
function quietShoal(p){
  const g=p.getContext('2d'),frame=g.getImageData(0,0,1600,900),a=frame.data
  const before=a.slice()
  for(let y=350;y<480;y++)for(let x=824;x<1350;x++){
    const i=4*(y*1600+x)
    const edge=shoreUnit(Math.min(x-824,1350-x,y-350,480-y)/25)
    const mask=edge*shoreUnit((a[i]-53)/72)
    const j=4*((y+108)*1600+x-95)
    for(let k=0;k<3;k++)a[i+k]+=mask*(before[j+k]-a[i+k])
  }
  g.putImageData(frame,0,0)
}

function movingSurf(art){
  const faces=[art.shoreCrest,art.shoreFoam,art.longSwell].map(im=>surfMaterial(im,false))
  const lace=[art.foamLine,art.foamBrush,art.shoreFoam,art.shoreCrest].map(im=>surfMaterial(im,true))
  return (c,t,power,light)=>{
    for(let lane=0;lane<3;lane++){
      const {y,number,crest,foam}=breakerPhase(t,lane)
      const seed=number+147
      const centre=530+65*(skyHash(seed,17)-.5)
      for(let i=0;i<19;i++){
        const x=245+32*i-.28*(y-172)+11*Math.sin(i*4.19+seed)
        const v=skyHash(seed,i)
        const bend=9*Math.sin(x*.017+seed)+4*Math.sin(x*.042-seed)+.037*(x-470)
        const h=(12+18*v)*crest*Math.min(1.45,power)
        const lip=y+bend-.48*h
        const shoal=shoreUnit(1.4-Math.abs(x-centre)/165)
        const bank=shoreUnit((x-274)/92)
        if(crest>.001 && i%2===0){
          c.globalAlpha=bank*.49*crest
          c.drawImage(faces[i%3],x-96,lip,204+24*v,18+h)
        }
        // A curling edge forms first. Staggered tufts spill forward into
        // short wakes, then dissolve with the undertow.
        for(let j=0;j<3;j++){
          const a=skyHash(seed+11,i*3+j)
          const age=shoreUnit((y-166-23*a-12*Math.sin(x*.033+seed))/80)
          const impact=Math.sin(Math.PI*age)
          const strength=bank*(.12+.88*shoal)*(.55+.45*v)
          const w=54+55*a
          const front=lip+age*(12+16*a)+j*3
          if(impact>.01){
            c.globalAlpha=light*impact*strength*.98
            c.drawImage(lace[(i+j)%4],x-w*.56+j*9,front-6-a*8,w,14+impact*(14+16*a))
          }
          if(foam>.01){
            c.globalAlpha=light*foam*strength*.47
            c.drawImage(lace[(i+j+2)%4],x-42+j*8,y+bend+8*a+j*4,w,5+7*a)
          }
          if(impact>.4 && shoal>.25){
            const f=age*3+a-Math.floor(age*3+a)
            c.globalAlpha=impact*light*shoal*Math.sin(Math.PI*f)*.48
            c.drawImage(lace[1],x-17+j*11+f*6,front-5-4*f*(1-f)*(10+10*v),14+11*v,5+3*a)
          }
        }
      }
    }
  }
}


export function shorePainter(c,art,views){
  let fronts
  const plates=new Map(),paths=new Map()
  const path=d=>paths.get(d)??paths.set(d,new Path2D(d)).get(d)
  // A device-resident copy, made on first visit only.
  function plate(view){
    let p=plates.get(view.art)
    if(!p){
      p=document.createElement('canvas')
      p.width=1600
      p.height=900
      p.getContext('2d').drawImage(art[view.art],0,0,1600,900)
      if(view.shoreline==='ocean'){
        quietShoal(p)
        fronts=movingSurf(art)
        fronts.wash=surfMaterial(art.foamLine,true)
      }
      plates.set(view.art,p)
    }
    return p
  }
  function dot(x,y,r,color,a){
    if(a<.01)return
    c.globalAlpha=Math.min(1,a)
    c.fillStyle=color
    c.beginPath()
    c.arc(x,y,r,0,Math.PI*2)
    c.fill()
  }
  function glints(t,s,region,[x0,x1],[y0,y1],count,gain){
    const k=s.sky,light=gain*(1-.85*(k.shade??0))*(1-.7*(s.rain??0))
    if(light<.02)return
    c.save()
    c.clip(path(region),'evenodd')
    c.globalCompositeOperation='screen'
    c.fillStyle=k.amber>.35?'#ffcf7a':'#fff6d8'
    for(let i=0;i<count;i++){
      const u=skyHash(41,i),v=skyHash(43,i),d=v*v
      const a=Math.max(0,Math.sin(t*(1.4+2.2*skyHash(47,i))+i*2.4))**8
      if(a<.05)continue
      c.globalAlpha=.8*a*light
      const w=1+3*d
      c.beginPath()
      c.ellipse(x0+(x1-x0)*u+(u-.5)*30*d,y0+(y1-y0)*v,w,.45+.5*d,0,0,Math.PI*2)
      c.fill()
    }
    c.restore()
  }

  function surf(t,s,site,storm,tide){
    const k=s.sky,light=1-.72*(k.shade??0)
    const power=1+.9*storm+.5*site.wind+.25*tide
    c.save()
    c.clip(path(shoreSea),'evenodd')
    c.clip(path('M260 128H800V363H248L328 236 333 199 263 177Z'))
    c.imageSmoothingQuality='high'
    fronts(c,t,power,light)
    c.restore()
    // Rock impacts have their own timing.
    for(const [x,y,w,reach,period,n] of [[262,138,36,30,6.1,34],
      [656,126,32,24,8.9,26],[742,124,30,17,10.3,18],[240,208,40,19,5.4,24],[528,384,54,15,6.8,22]]){
      const u=(t/period+x*.013)%1,burst=Math.sin(Math.PI*shoreUnit(u/.42))
      for(let i=0;i<n;i++){
        const a=skyHash(x,i),b=skyHash(y+7,i),age=shoreUnit(u/.42+.35*b-.17)
        dot(x+w*(a-.5*(w<100))+(b-.5)*18*age,y-reach*power*(.35+.65*b)*Math.sin(Math.PI*age*.86),
          .35+.8*a*(1-age),'#f2fbff',.55*burst*(1-age*.7)*light)
      }
    }
    // Wet lace follows the strand. Independent contact patches alternate
    // between fast run-up and slower backwash, avoiding the dry rocks.
    c.save()
    c.clip(path(shoreDry),'evenodd')
    for(let i=4;i<shoreStrand.length-1;i++){
      const [x,y]=shoreStrand[i],[end,bottom]=shoreStrand[i+1]
      const u=(t/5.2+i*.057)%1
      const run=Math.sin(Math.PI*u**.76)
      c.save()
      c.translate(x+34-26*run,y-16+18*run)
      c.rotate(Math.atan2(bottom-y,end-x))
      c.globalAlpha=.46*light*run
      c.drawImage(fronts.wash,-9,-8,Math.hypot(bottom-y,end-x)+21,14+7*run)
      c.restore()
    }
    c.restore()
    // Foam runs up the sand, stalls, then thins as it drains back. Loose
    // flecks in irregular clumps, so no drawn edge ever shows.
    for(let j=0;j<3;j++){
      const u=(t/7.9+j/3)%1
      const run=u<.45?Math.sin(u/.45*Math.PI/2):1-(u-.45)/.55*.85
      const reach=(9+9*storm+7*tide)*run,fade=u<.45?shoreUnit(u/.2):1-shoreUnit((u-.45)/.55)
      if(fade<.03)continue
      const shades=[new Path2D(),new Path2D(),new Path2D(),new Path2D()]
      for(let i=0;i<shoreStrand.length-1;i++){
        const [ax,ay]=shoreStrand[i],[bx,by]=shoreStrand[i+1]
        for(let n=0;n<22;n++){
          const id=j*997+i*31+n,v=(n+skyHash(11,id))/22
          const x=ax+(bx-ax)*v,y=ay+(by-ay)*v,near=.35+.65*y/450
          const clump=shoreUnit(1.6*Math.sin((i+v)*4.7+j*2.1)+.7)
          const ripple=3.4*Math.sin((i+v)*2.3+j*4+t*.7)*near
          const lag=(skyHash(13,id)**2)*12
          const a=.55*fade*light*clump*(1-lag/15)
          if(a<.02)continue
          const px=x+(22-reach+lag)*near+ripple,py=y-(6-reach*.45+lag*.4)*near+ripple*.6
          const r=(.5+1.5*skyHash(17,id))*near,shade=shades[Math.min(3,Math.floor(a/.14))]
          shade.moveTo(px+r*1.8,py)
          shade.ellipse(px,py,r*1.8,r*.55,0,0,Math.PI*2)
        }
      }
      c.save()
      c.clip(path(shoreDry),'evenodd')
      c.fillStyle='#eef8f4'
      shades.forEach((shade,i)=>{
        c.globalAlpha=.07+.14*i
        c.fill(shade)
      })
      c.restore()
    }
  }

  // One heron crosses the bay now and then, far out and small.
  function heron(t,s){
    if((s.sky.shade??0)>.45||s.rain>.55)return
    const slot=Math.floor(t/53),u=(t-slot*53)/21
    if(u>1||skyHash(s.seed,slot)<.25)return
    const back=skyHash(s.seed+1,slot)<.5
    const frame=[7,8,9,10,9,8][Math.floor(t*6.5)%6]
    c.save()
    c.translate(back?840-880*u:-40+880*u,64+34*skyHash(s.seed+2,slot)+5*Math.sin(u*9))
    c.scale(back?-1:1,1)
    c.globalAlpha=.9*(1-.5*(s.sky.shade??0))
    c.drawImage(art.wader,frame*150,0,150,160,-17,-18,34,36)
    c.restore()
  }
  function crab(t,s){
    const slot=Math.floor(t/47),u=(t-slot*47)/17
    if(u>1||skyHash(s.seed+5,slot)<.35||(s.environment?.sites[1].snow??0)>.1)return
    // Scuttle, stop to feed, scuttle on.
    const d=u<.4?u/.4*.55:u<.65?.55:.55+(u-.65)/.35*.45
    c.save()
    c.translate(196+74*d,437-22*d)
    c.globalAlpha=shoreUnit(Math.min(u,1-u)*12)*(1-.6*(s.sky.shade??0))
    c.drawImage(art.shoreCrab,78*(u>.4&&u<.65?0:Math.floor(d*40)%5),0,78,51,-9,-10,18,11.8)
    c.restore()
  }

  // Detached paint from the registered cascade, reflection and lily sheets.
  // The landscape, riverbed and reflected trunks stay fixed in world space.
  let springInk
  function falls(t,s,storm,tide,season){
    springInk??={
      torrent:surfMaterial(art.fallCurtain,true,true),
      spray:surfMaterial(art.splash,true),
      ripple:surfMaterial(art.ripplePaint,true),
      glimmer:surfMaterial(art.reflectedLight,true)
    }
    const {torrent,spray,ripple,glimmer}=springInk
    const light=1-.63*(s.sky.shade??0),flow=1+.42*storm+.3*tide
    c.save()
    c.clip(path(shoreFalls))
    for(const [x,y,w,h,dx] of [[666,36,26,67,-21],[687,63,12,47,4],
      [552,112,18,26,-6],[616,112,41,27,-6],[694,125,12,16,-3]]){
      for(let i=0;i<10;i++){
        const v=skyHash(x,i),u=(t*(.76+.26*v)+skyHash(y,i))%1
        const drop=u*(.42+.58*u)
        c.globalAlpha=Math.min(.56,.37*flow*light*Math.sin(Math.PI*u)**2)
        c.drawImage(torrent,225,30,168,160,x+dx*drop+v*w-9,y+drop*h-12,16+7*v,20+12*drop)
      }
    }
    c.restore()
    c.save()
    c.clip(path(shorePool),'evenodd')
    for(const [x,y,w] of [[558,141,22],[633,143,44],[696,143,17]]){
      for(let i=0;i<4;i++){
        const u=(t*.28+i/4+x*.01)%1
        const a=w*(.85+2.8*u)
        c.globalAlpha=.42*(1-u)*light
        c.drawImage(ripple,x-a,y+13*u-5,a*2,9+18*u)
      }
    }
    // Bright flecks move with the current. Gaps let deep reflections show.
    for(let i=0;i<58;i++){
      const u=(.12*t+skyHash(47,i))%1
      const x=180+630*skyHash(11,i)-u*38,y=141+skyHash(53,i)**2*206+u*16
      const w=25+skyHash(19,i)*93
      c.globalAlpha=.42*light*Math.sin(u*Math.PI)**2*(.76+.24*Math.sin(t*2+i))
      c.drawImage(glimmer,x-w/2,y,w,4+8*skyHash(32,i))
    }
    if(season!=='winter'){
      for(const [x,y,w] of [[316,207,38],[717,246,27],[757,198,34]]){
        const a=x+t*.83,dx=2*Math.sin(a*.53),dy=.84*Math.sin(a)
        c.globalAlpha=.23*light
        c.drawImage(ripple,x-9+dx,y+2+dy,w+18,7)
        c.globalAlpha=.8*light
        c.drawImage(art.springLily,x+dx,y-w*.19+dy,w,w*.245)
      }
    }
    c.restore()
    c.save()
    for(const [x,y,w] of [[559,138,20],[631,140,37],[696,142,13],[657,104,20]]){
      for(let i=0;i<6;i++){
        const u=(t*(.95+.26*skyHash(49,i))+i/6)%1
        c.globalAlpha=.6*light*Math.sin(Math.PI*u)
        c.drawImage(spray,x+(skyHash(x,i)-.5)*w-10,y-3-5*flow*4*u*(1-u),18+9*u,7+4*u)
      }
    }
    c.restore()
  }

  function drift(t,s,season,wind){
    if(season==='winter')return
    const [colors,count]={spring:[['#f6b6c8','#ffd5de','#f09ab4'],24],
      summer:[['#a9c247','#d5d86a'],9],autumn:[['#d98a26','#b8531d','#e5b23a'],40]}[season]
    const light=1-.7*(s.sky.shade??0)
    for(let i=0;i<count;i++){
      const u=(t*(.034+.026*skyHash(81,i))+skyHash(83,i))%1
      const from=season==='spring'?[566+104*skyHash(85,i),52]:[150+330*skyHash(85,i),40+40*skyHash(87,i)]
      const fall=shoreUnit(u/.62),land=150+230*skyHash(89,i)
      // Airborne first, then afloat and carried by the slow current.
      const x=from[0]-70*fall*(.4+wind)+16*Math.sin(u*19+i)*(1-fall*.7)-26*shoreUnit(u-.62)*(1+wind)
      const y=from[1]+(land-from[1])*fall+(u>.62?.8*Math.sin(t*1.3+i):4*Math.sin(u*31+i))
      const size=.8+.9*skyHash(91,i)
      c.save()
      c.translate(x,y)
      c.rotate(u>.62?i:u*23+i)
      c.scale(1,u>.62?.42:.4+.6*Math.abs(Math.sin(t*2+i)))
      c.globalAlpha=Math.min(1,(1-u)*5,u*14)*.72*light
      c.fillStyle=colors[i%colors.length]
      // Pointed at the stem and full at the tip: a petal or leaf, not a dot.
      c.beginPath()
      c.moveTo(-size*1.7,0)
      c.quadraticCurveTo(size*.3,-size*1.3,size*1.4,-size*.2)
      c.quadraticCurveTo(size*.9,size*1.1,-size*1.7,0)
      c.fill()
      c.restore()
    }
  }
  function visitors(t,s,season){
    if(season==='winter'||(s.sky.shade??0)>.35||s.rain>.25)return
    const dragon=poolLife.dragonfly.sample((s.seed^901)>>>0,t)
    if(dragon){
      c.save()
      c.translate(-96,-92)
      c.scale(.54,.54)
      // Larger than the Grove's, so it still reads after the reduction.
      const pose=dragonflyPose(dragon)
      c.translate(pose.x,pose.y)
      c.scale(1.5,1.5)
      c.translate(-pose.x,-pose.y)
      paintDragonfly(c,art.dragonfly,{...pose,ring:0})
      c.restore()
    }
    if(season==='autumn')return
    const slot=Math.floor(t/31),u=(t-slot*31)/19
    if(u>1)return
    c.save()
    c.globalAlpha=shoreUnit(Math.min(u,1-u)*9)
    butterfly(c,art.pool,30+230*u+22*Math.sin(t*1.7),212-44*Math.sin(Math.PI*u)+13*Math.sin(t*2.9),
      15,.4*Math.sin(t*1.1),.2+.8*Math.abs(Math.sin(t*9)))
    c.restore()
  }

  function seasonal(t,s,season,site,ocean){
    c.save()
    if(season==='winter'){
      c.globalCompositeOperation='saturation'
      c.globalAlpha=.34
      c.fillStyle='#808080'
      c.fillRect(0,0,800,450)
      c.globalCompositeOperation='soft-light'
      c.globalAlpha=.5
      c.fillStyle='#a9c2e6'
      c.fillRect(0,0,800,450)
    }else if(season==='autumn'&&!ocean){
      c.globalCompositeOperation='soft-light'
      c.globalAlpha=.34
      c.fillStyle='#d0791f'
      c.fillRect(0,0,800,450)
    }
    c.globalCompositeOperation='source-over'
    const snow=site.snow??0
    if(snow>.02){
      for(let i=0;i<170;i++){
        const u=(t*(.055+.05*skyHash(93,i))+skyHash(95,i))%1
        dot((skyHash(97,i)*880-40*u*(1+3*site.wind)+9*Math.sin(t+i))%800,460*u-5,.6+1.3*skyHash(99,i),
          '#f4f8ff',Math.min(1,snow*1.8)*.85)
      }
    }
    c.restore()
  }

  return (index,scene)=>{
    const view=views[index],p=plate(view),t=scene.seconds
    const site=scene.environment?.sites[view.climate]??{wind:scene.wind??0,rain:scene.rain??0,damp:scene.damp??0,snow:0}
    const sky=scene.sky??{shade:0,amber:0,moon:0}
    const s={...scene,sky,rain:site.rain??0}
    const storm=scene.environment?.weather?.storm??0
    // Remembered water: a wet season raises the margin and quickens the falls.
    const tide=shoreUnit(memoryFor(scene.environment?.memory,view)?.water??0)
    const season=shoreSeason(scene.plants?.[0]?.phase)
    const wind=site.wind??0
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    c.drawImage(p,0,0,800,450)
    if(view.shoreline==='ocean'){
      paintClouds(c,'shore',s)
      surf(t,s,{wind},storm,tide)
      glints(t,s,shoreSea,[636+9*(sky.arc??0),694+9*(sky.arc??0)],[134,330],150,.95)
      glints(t,s,shoreSea,[330,640],[300,440],60,.3)
      crab(t,s)
      heron(t,s)
    }else{
      falls(t,s,storm,tide,season)
      glints(t,s,shorePool,[170,330],[190,330],55,.75)
      glints(t,s,shorePool,[260,760],[250,440],80,.5)
      if(art.caustic){
        c.save()
        c.clip(path(shorePool),'evenodd')
        c.globalCompositeOperation='screen'
        for(let i=0;i<7;i++){
          const phase=t*.38+i*2.1
          c.globalAlpha=(1-(sky.shade??0))**2*(1-.8*s.rain)*(.12+.08*Math.sin(phase*1.7))
          c.drawImage(art.caustic,250+i*71+15*Math.sin(phase),292+(i%3)*42+7*Math.cos(phase),150,62)
        }
        c.restore()
      }
      drift(t,s,season,wind)
      visitors(t,s,season)
    }
    c.save()
    if(view.shoreline==='ocean')c.clip(path(shoreSea),'evenodd')
    else c.clip(path(shorePool),'evenodd')
    waterWeather(c,s,view.id,site)
    c.restore()
    seasonal(t,s,season,site,view.shoreline==='ocean')
    weatherSky(c,index,s,view.id)
    c.restore()
    precipitation(c,2,{...s,damp:.75*(site.damp??0)})
    if(view.shoreline!=='ocean'){
      c.save()
      c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
      shelterWeather(c,{seconds:t,wind,damp:site.damp,rain:Math.max(s.rain,.75*(scene.rain??0))},
        {floor:400,pools:[[260,250,460,130]]})
      c.restore()
    }
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    paintNight(c,index,s,view.id)
    c.restore()
  }
}
