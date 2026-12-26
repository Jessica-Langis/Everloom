// Ocean Shoreline and Spring Shoreline. The recovered approach paintings stay
// whole: water, kelp and foliage move by resampling their own pixels along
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

export function shorePainter(c,art,views){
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
      plates.set(view.art,p)
    }
    return p
  }
  // Copy a horizontal strip of the painting, displaced by (dx,dy).
  function strip(p,x,y,w,h,dx,dy){
    const sy=Math.max(0,Math.min(450-h,y+dy))
    const sx=Math.max(0,Math.min(800-w,x-dx))
    c.drawImage(p,sx*2,sy*2,w*2,h*2,x,y,w,h)
  }
  // Perspective swell: small and tight at the far edge, broad underfoot.
  function swell(p,t,region,top,gain,roll,speed){
    c.save()
    c.clip(path(region),'evenodd')
    for(let y=top;y<450;y+=3){
      const d=(y-top)/(450-top),amp=(.2+1.9*d)*gain
      const phase=38*Math.sqrt(d+.03)
      const dy=amp*roll*Math.sin(t*speed-phase)
      const dx=amp*(.8*Math.sin(t*speed*.62+phase*1.7)+.4*Math.sin(t*speed*1.9+y*.19))
      strip(p,0,y,800,Math.min(3.6,450-y),dx,dy)
    }
    c.restore()
  }
  // Weed under water: strongest mid-patch, still at its surveyed edges.
  function weed(p,t,[x,y,w,h],reach,seed){
    for(let row=0;row<h;row+=3){
      const free=Math.sin(Math.PI*(row+1.5)/h)
      for(let col=0;col<12;col++){
        const dx=reach*free*Math.sin(Math.PI*(col+.5)/12)**2*Math.sin(t*1.25+seed+row*.05+col*.12)
        if(Math.abs(dx)>.08)strip(p,x+col*w/12,y+row,w/12+.6,Math.min(3.6,h-row),dx,0)
      }
    }
  }
  // Blades and stems pivot about their base; roots never move.
  function sway(p,t,[x,y,w,h],reach,seed){
    for(let row=0;row<h;row+=3){
      const free=(1-row/h)**1.5
      const dx=reach*free*(Math.sin(t*1.25+seed+row*.035)+.45*Math.sin(t*2.7+seed*2+row*.09))
      if(Math.abs(dx)>.05)strip(p,x,y+row,w,Math.min(3.6,h-row),dx,0)
    }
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

  function surf(p,t,s,site,storm,tide){
    const k=s.sky,light=1-.72*(k.shade??0)
    const power=1+.9*storm+.5*site.wind+.25*tide
    // The painted breaker heaves and leans shoreward.
    const beat=t*.86,lift=Math.sin(beat),lean=Math.cos(beat)
    c.save()
    c.beginPath()
    c.ellipse(562,207,138,31,-.03,0,Math.PI*2)
    c.clip()
    for(let x=420;x<706;x+=8){
      const edge=Math.sin(Math.PI*shoreUnit((x-420)/286))
      strip(p,x,172,8.8,70,-2.2*power*edge*lean,2.6*power*edge*lift)
    }
    c.restore()
    // Spray off the crest, the arch, the stacks and the near boulders.
    for(const [x,y,w,reach,period,n] of [[470,204,210,19,7.3,70],[262,138,36,30,6.1,34],
      [656,126,32,24,8.9,26],[742,124,30,17,10.3,18],[240,208,40,19,5.4,24],[528,384,54,15,6.8,22]]){
      const u=(t/period+x*.013)%1,burst=Math.sin(Math.PI*shoreUnit(u/.42))
      for(let i=0;i<n;i++){
        const a=skyHash(x,i),b=skyHash(y+7,i),age=shoreUnit(u/.42+.35*b-.17)
        dot(x+w*(a-.5*(w<100))+(b-.5)*18*age,y-reach*power*(.35+.65*b)*Math.sin(Math.PI*age*.86),
          .35+.8*a*(1-age),'#f2fbff',.55*burst*(1-age*.7)*light)
      }
    }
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

  function falls(p,t,s,storm,tide){
    const light=1-.72*(s.sky.shade??0),flow=1+.5*storm+.4*tide
    // Rates stay fixed; a fuller fall is brighter and heavier, not faster.
    c.save()
    c.clip(path(shoreFalls))
    for(let y=36;y<142;y+=2)strip(p,540,y,170,2.6,.5*Math.sin(t*9-y*.55),2.2*Math.sin(t*7.3-y*.42))
    c.lineCap='round'
    c.strokeStyle='#f4fcff'
    for(let i=0;i<150;i++){
      const u=(t*(.9+.7*skyHash(61,i))+skyHash(63,i))%1
      const x=542+164*skyHash(67,i),y=34+108*u
      c.globalAlpha=Math.min(1,(.2+.38*skyHash(69,i))*light*flow)
      c.lineWidth=.6+1.1*skyHash(59,i)
      c.beginPath()
      c.moveTo(x-2.5*u,y)
      c.lineTo(x-2.5*u-1.2,y+4+6*u)
      c.stroke()
    }
    c.restore()
    // Churn and widening rings where each curtain meets the pool.
    for(const [x,y,w] of [[562,141,22],[636,141,34],[698,142,18]]){
      for(let i=0;i<16;i++){
        const u=(t*(.8+.5*skyHash(x,i))+skyHash(x+1,i))%1
        dot(x+w*(skyHash(x+2,i)-.5)*(1+u),y+3*u-4*Math.sin(Math.PI*u),.35+.65*(1-u),'#eefaff',.45*(1-u)*light)
      }
      c.strokeStyle='#dff6f0'
      c.lineWidth=.8
      for(let i=0;i<3;i++){
        const u=(t*.23+i/3+x*.01)%1
        c.globalAlpha=.4*(1-u)*light
        c.beginPath()
        c.ellipse(x,y+4,w*(.45+1.3*u),2+9*u,0,.12,Math.PI-.12)
        c.stroke()
      }
    }
  }
  // Blossom in spring, green leaves in high summer, gold and rust in autumn.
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

  function seasonal(t,s,season,site){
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
    }else if(season==='autumn'){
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
    const wind=site.wind??0,gust=1.1+3.2*wind
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    c.drawImage(p,0,0,800,450)
    if(view.shoreline==='ocean'){
      paintClouds(c,'shore',s)
      swell(p,t,shoreSea,127,.9+1.2*storm+.6*wind+.25*tide,1.25,1.7)
      // Submerged weed leans with each surge. The patches avoid the standing
      // rocks, so hundreds of small copies need no outline clip.
      weed(p,t*.85,[676,290,124,112],4.5+4*wind,1)
      weed(p,t*.85,[530,290,148,72],3.5+3*wind,2)
      weed(p,t*.85,[312,252,160,52],3+3*wind,4)
      surf(p,t,s,{wind},storm,tide)
      glints(t,s,shoreSea,[636,694],[134,330],150,.95)
      glints(t,s,shoreSea,[330,640],[300,440],60,.3)
      sway(p,t,[0,76,104,122],gust,0)
      sway(p,t,[0,246,66,52],gust*.8,2)
      sway(p,t,[0,322,46,90],gust,5)
      crab(t,s)
      heron(t,s)
    }else{
      // Sheltered water: slow, shallow ripples that carry the reflections.
      swell(p,t,shorePool,139,.55+.7*storm+.35*wind+.5*s.rain,.7,1.05)
      falls(p,t,s,storm,tide)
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
      const reach=gust*.8
      sway(p,t,[178,262,166,146],reach,1)
      sway(p,t,[712,276,88,128],reach,3)
      sway(p,t,[0,340,128,110],reach*.8,6)
      sway(p,t,[0,146,104,92],reach*.6,8)
      sway(p,t,[560,36,88,56],reach*.45,2)
      drift(t,s,season,wind)
      visitors(t,s,season)
    }
    c.save()
    if(view.shoreline==='ocean')c.clip(path(shoreSea),'evenodd')
    else c.clip(path(shorePool),'evenodd')
    waterWeather(c,s,view.id,site)
    c.restore()
    seasonal(t,s,season,site)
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
