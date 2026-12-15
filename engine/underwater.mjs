import {excursionEngine} from './behavior.mjs'
import {visibleNight,skyHash} from './night.mjs'
import {wildlifeClip} from './wildlife-clip.mjs'
import {pondActors} from '../art/grove/pool.mjs'

// A lane ends outside the viewport or well behind a surveyed foreground
// mask. All members share an excursion, with their own spacing and tail beat.
export function aquaticVisit({salt,interval=140,chance=.8,group=1,night=.32,passage=interval}){
  return excursionEngine({
    salt,interval,
    plan(ctx){
      ctx.add({hidden:true},interval*(.02+.25*ctx.random()))
      if(ctx.random()>chance*(1-visibleNight(ctx.time)*(1-night)))return
      const count=1+Math.floor(ctx.random()*Math.min(12,group))
      ctx.add({count,reverse:ctx.random()<.5,depth:.22+.56*ctx.random(),
        phase:ctx.random()*Math.PI*2,linger:ctx.random()<.6 && passage===interval},passage*(.4+.29*ctx.random()))
    },
    pose(a,u){
      // A monotonic crossing with a slow forage or hover near mid-channel.
      const progress=u-(a.linger?.92:.31)*Math.sin(2*Math.PI*(u-.5))/(2*Math.PI)
      return {u,progress}
    }
  })
}

export function swimStrip(sheet,w,h,count,ms){
  const frames=Array.from({length:count},(_,i)=>[i*w,0,w,h,i*w+w/2,h/2,ms])
  return {sheet,frames}
}

export function aquaticSchool(art,profile){
  const {sheet,frames,size,lane:[x0,y0,x1,y1],life}=profile
  const clip=wildlifeClip(art[sheet],frames)
  const water=profile.openWater?new Path2D(profile.openWater):null
  return (c,s,current)=>{
    const visit=life.sample(s.seed,s.seconds)
    if(!visit)return
    const {reverse,progress,elapsed,phase,depth,count}=visit
    const dir=reverse?-1:1,span=x1-x0
    const centre=reverse?x1-progress*span:x0+progress*span
    const wave=elapsed*(profile.size>60?.15:.38)+phase
    const window=Math.sin(Math.PI*progress)
    c.save()
    if(water)c.clip(water)
    for(let i=0;i<count;i++){
      const angle=i*2.4+phase
      const loose=.67+.24*Math.cos(wave*.58+angle)
      const x=centre+window*(size*loose*(i%4-1.5)+current*3)
      const z=depth+.11*Math.sin(wave*.64+angle)+.07*Math.sin(angle+wave*1.3)
      const pulse=profile.sheet==='jelly'?5*Math.sin(elapsed*3+angle):0
      const forage=visit.linger?size*.24*window**6:0
      let y=y0+(y1-y0)*z+forage+pulse
      if(profile.bed){
        const p=Math.max(0,Math.min(2.999,3*(x-x0)/span)),j=Math.floor(p)
        y=profile.bed[j]+(profile.bed[j+1]-profile.bed[j])*(p-j)-size*.22
      }
      if(x+size<50 || x-size>750)continue
      const scale=size/frames[0][2]*(.65+.32*z+.08*Math.sin(angle))
      c.save()
      c.translate(x,y)
      c.scale(dir,1)
      if(!profile.bed)c.rotate(.11*Math.cos(wave*.64+angle)+.055*Math.sin(wave*1.7))
      c.globalAlpha=.6+.36*z
      const ms=elapsed*1000*(.78+.14*Math.sin(angle))+120*(1+Math.sin(wave))+i*157
      // Bottom dwellers slow their limb cycle while resting on the shelf.
      const time=(profile.bed?progress*(visit.end-visit.start)*1000:ms)%clip.duration
      const step=frames[0][6],f=(time%step)/step
      // Blend near the pose boundary without changing the excursion clock.
      const blend=Math.max(0,(f-.48)/.52)
      const opacity=c.globalAlpha
      c.globalAlpha=opacity*(1-blend*blend)
      clip.draw(c,time,0,0,scale)
      if(blend){
        c.globalAlpha=opacity*blend
        clip.draw(c,(time+step)%clip.duration,0,0,scale)
      }
      c.restore()
    }
    c.restore()
  }
}

// Render from a transparent cutout. Base paintings must contain a clean
// plate behind each moving plant. Origins are the lower stem attachments.
function waterPlant(art,[sheet,x,y,w,h,flex],surface){
  const image=art[sheet],bands=8
  const reach=flex*(1-.45*(y-surface)/(450-surface))
  return (c,t,current)=>{
    const phase=x*.14+y*.17
    const sway=reach*(current+.28*Math.sin(.89*t+phase))
    // Left and right leaf tips move independently, sharing one rooted base.
    const split=sheet==='springReeds'||sheet==='springRushes'||sheet==='reefGrass'
    const sections=split?2:1
    for(let part=0;part<sections;part++){
      const leaf=split?.21*reach*Math.sin(1.1*t+phase+part*2):0
      let last=0
      for(let i=1;i<=bands;i++){
        const u=i/bands,dy=h/bands
        const next=u*u*(sway+leaf+.2*reach*Math.sin(1.23*t+phase-3*u))
        c.save()
        c.translate(x+next,y-u*h)
        c.transform(1,0,(last-next)/dy,1,0,0)
        c.drawImage(image,part*image.width/sections,(1-u)*image.height,image.width/sections,image.height/bands,
          -w/2+part*w/sections,0,w/sections,dy+.15)
        c.restore()
        last=next
      }
    }
  }
}

export function aquaticPainter(c,art,water,view){
  const {surface,marine,plants=[],schools=[],pads=[],waterMarks=[],shore,glints=[]}=view.water
  const bed=art[view.art]
  const foliage=plants.map(p=>waterPlant(art,p,surface))
  const shoals=schools.map(p=>aquaticSchool(art,p))
  const pool=new Path2D()
  pool.rect(0,surface,800,450-surface)
  const rays=c.createLinearGradient(0,surface,0,450)
  rays.addColorStop(0,'#fffad2')
  rays.addColorStop(1,'#91e9db00')
  const depths=c.createLinearGradient(0,surface,0,450)
  depths.addColorStop(0,'#06344100')
  depths.addColorStop(1,marine?'#031b36a0':'#06292288')
  const shafts=Array.from({length:6},(_,i)=>{
    const path=new Path2D(),w=6+13*skyHash(71,i)
    path.moveTo(-w,surface)
    path.lineTo(w,surface)
    path.lineTo(112+w*4,450)
    path.lineTo(82-w*4,450)
    path.closePath()
    return path
  })
  const caustics=glints.map(([path,x,y,w,h])=>[new Path2D(path),x,[[4,x,y,w,h]]])
  const shoreSlots=shore?.map(([id,x,y,scale,path])=>[id,x,y,scale,new Path2D(path)])
  return s=>{
    const t=s.seconds,k=s.sky,site=s.environment?.sites[view.climate]
    const light=(1-k.shade)**2*(1-.48*(site?.rain??s.rain))
    const flow=.58*Math.sin(.22*t)+.29*Math.sin(.41*t+2)+.13*(site?.wind??s.wind)
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    // Keep masks, wildlife and movement in native survey space. Crop the
    // sewn outer rails evenly and paint them separately in viewport space.
    c.translate(400,225)
    c.scale(1.16,1.16)
    c.translate(-400,-225)
    c.drawImage(bed,0,0,800,450)
    c.save()
    c.globalAlpha=.4+.6*light
    water(c,t,'submerged',null,waterMarks)
    c.restore()
    for(const [sheet,x,y,w,h] of pads){
      c.drawImage(art[sheet],x+flow,y+.72*Math.sin(t*.83+x),w,h)
    }
    if(shore){
      const actors=pondActors(art.pool,s.seed,t,art.frog,art.dragonfly)
      for(const [id,x,y,scale,mask] of shoreSlots){
        if(!actors[id] || (id!=='frog' && k.night>.98))continue
        c.save()
        c.clip(mask)
        c.translate(x,y)
        c.scale(scale,scale)
        actors[id](c)
        c.restore()
      }
    }
    c.save()
    c.clip(pool)
    for(const paint of shoals)paint(c,s,flow)
    for(const paint of foliage)paint(c,t,flow)
    c.fillStyle=depths
    c.fillRect(0,surface,800,450-surface)
    if(light>.002){
      c.globalCompositeOperation='screen'
      c.fillStyle=rays
      for(let i=0;i<shafts.length;i++){
        c.save()
        c.globalAlpha=light*(.083+.027*Math.sin(t*.38+i))
        c.translate(130*i+38+13*Math.sin(.17*t+i)+7*flow,0)
        c.fill(shafts[i])
        c.restore()
      }
      for(const [mask,x,marks] of caustics){
        c.save()
        c.clip(mask)
        c.globalAlpha=.23*light
        marks[0][1]=x+flow*6
        water(c,t*.72,'submerged',null,marks)
        const [[,cx,cy,w,h]]=marks
        for(let j=0;j<2;j++){
          const phase=t*.39+x+j*2.7
          c.globalAlpha=light*(.10+.06*Math.sin(phase))
          c.drawImage(art.caustic,cx+w*(j*.35-.56+.09*Math.sin(phase)),
            cy-h*(.76+.18*Math.cos(phase)),w*.8,h*1.55)
        }
        c.restore()
      }
    }
    c.restore()
    if(k.amber){
      c.globalAlpha=.105*k.amber
      c.fillStyle='#cf8547'
      c.fillRect(0,0,800,450)
    }
    c.fillStyle=marine?'#011329':'#071930'
    c.globalAlpha=k.shade*(.74-.13*k.moon)
    c.fillRect(0,0,800,450)
    c.clip(pool)
    for(let i=0;i<66;i++){
      const p=skyHash(s.seed,i+301),q=skyHash(s.seed,i+590)
      const bubble=i<5
      const u=(t*(bubble?.052+.02*q:.003+.005*q)+p)%1
      if(bubble && u>.46)continue
      const x=q*800+flow*11+4*Math.sin(t*.58+i)
      const y=450-(450-surface)*(bubble?u/.46:u)
      const glow=marine && i%9===0
      c.globalAlpha=(glow?.38*k.night:.16+.16*light)*Math.sin(Math.PI*(bubble?u/.46:u))**2
      if(bubble){
        c.beginPath()
        c.arc(x,y,1+p*1.7,0,Math.PI*2)
        c.lineWidth=.52
        c.strokeStyle='#c9fff8'
        c.stroke()
      }else{
        c.fillStyle=glow?'#72ffe7':'#d6ecbf'
        c.fillRect(x,y,.42+p,.42+p)
      }
    }
    c.restore()
  }
}

// A registered site supplies its measured waterline and native masks.
// Keep unregistered art out of navigation, director scores and asset loads.
export function springDestination(survey){
  const {surface,schools=[]}=survey
  return {
    id:'ancientSpring',label:'Ancient Spring',art:'ancientSpring',parent:'grove',
    territory:'coast',level:4,climate:3,scale:4.6,anchor:[400,225+(surface-225)*1.16],
    border:'springTrim',water:{entry:[580,306],...survey},dwell:33,appeal:.39,
    activity:waterInterest(schools)
  }
}

export function waterInterest(schools){
  return (s,lead=0)=>{
    const t=s.seconds+lead
    const passing=schools.some(p=>{
      const visit=p.life.sample(s.seed,t)
      return visit && visit.end>t+4 && visit.progress>.12 && visit.progress<.85
    })
    // A visitor just outside cover can emerge after the camera settles.
    const arriving=!passing && schools.some(p=>{
      const next=p.life.sample(s.seed,t+7)
      return next && next.end>t+10 && next.progress>.12 && next.progress<.65
    })
    return .08*(1-s.sky.shade)*(1-s.rain)+.045*s.damp+(passing?.22:arriving?.14:0)
  }
}

// Transient surfaces use the parent's weather and the submerged palette.
// The pond opens upward into the split view, the coast slips below the surf.
export function surfacePassage(c,art,water){
  const pond=[[5,600,115,26,32],[5,652,109,45,49],[6,625,134,91,9],
    [4,374,174,192,12],[3,551,192,157,14],[4,401,246,218,10],[3,507,307,184,13]]
  const surf=[[0,210,69,138,26],[0,407,55,214,33],[1,623,68,139,17],
    [3,344,104,245,12],[4,458,138,163,15]]
  return (view,s,u)=>{
    const marine=view.water.marine,t=s.seconds,k=s.sky
    const site=s.environment.sites[view.climate]
    const zoom=1+.31*u
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    c.translate(400,225)
    c.scale(zoom,zoom)
    c.translate(-400,-225-u*(marine?48:31))
    c.drawImage(marine?art.surfApproach:art.pondApproach,0,0,800,450)
    c.globalAlpha=(.9-.52*k.shade)*(1+.08*site.wind)
    water(c,t,'submerged',null,marine?surf:pond)
    c.globalCompositeOperation='screen'
    for(let i=0;i<6;i++){
      const phase=t*.46+i*2.87
      c.globalAlpha=(1-k.shade)**2*(.06+.16*u)*(1-site.rain*.6)
      c.drawImage(art.caustic,104+i*87+13*Math.sin(phase),158+i*24+6*Math.cos(phase),170,72)
    }
    c.globalCompositeOperation='source-over'
    c.fillStyle=marine?'#03374c':'#123f3c'
    c.globalAlpha=.23*u+.15*site.rain
    c.fillRect(0,0,800,450)
    c.fillStyle='#e29a56'
    c.globalAlpha=.12*k.amber
    c.fillRect(0,0,800,450)
    c.fillStyle='#05152b'
    c.globalAlpha=k.shade*(.75-.13*k.moon)
    c.fillRect(0,0,800,450)
    c.restore()
  }
}
