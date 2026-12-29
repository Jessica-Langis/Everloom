import {shelterWeather} from './shelter.mjs'
import {cohortGrowth,marineMemberScale} from './marine-age.mjs'
import {reefCells} from './reef.mjs'
import {paintClouds} from './sky.mjs'
import {rampCoast} from './heron.mjs'
import {excursionEngine} from './behavior.mjs'
import {visibleNight,skyHash} from './night.mjs'
import {blendPoses} from './horses.mjs'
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

// Reuse one excursion slot for alternate visitors. Select once for the
// entire passage, even if the observer leaves and comes back later.
export function boardStrip(row,count,ms,width,height,base=false){
  const y=64*row+(base?62-height:Math.floor((64-height)/2))
  return {sheet:'visiting',frames:Array.from({length:count},(_,i)=>{
    const x=i*64+Math.floor((64-width)/2)
    return [x,y,width,height,x+width/2,y+height/2,ms]
  })}
}
export function aquaticSchool(art,profile){
  if(profile.alternates){
    const choices=profile.alternates.map(p=>aquaticSchool(art,{...p,life:profile.life}))
    return (c,s,current)=>{
      const a=profile.life.sample(s.seed,s.seconds)
      if(a)choices[Math.floor(a.phase/(Math.PI*2)*choices.length)](c,s,current,a)
    }
  }
  if(profile.shimmer)return (c,s,current,visit=profile.life.sample(s.seed,s.seconds))=>{
    if(!visit)return
    const [x,y,w,h]=profile.shimmer,swell=Math.sin(Math.PI*visit.u)**2
    c.save()
    c.globalCompositeOperation='screen'
    for(let i=0;i<3;i++){
      const phase=visit.elapsed*.7+i*2.1
      c.globalAlpha=swell*(.2+.1*Math.sin(phase*1.7))*(1-.6*s.sky.shade)
      c.drawImage(art.caustic,x-w*.7+5*Math.sin(phase),y-h*.7+i*h*.4,w*1.4,h*.6)
    }
    c.restore()
  }
  const {sheet,frames,size,lane:[x0,y0,x1,y1],life}=profile
  const arc=profile.arc
  const strips=image=>({
    clip:wildlifeClip(image,frames),
    poses:arc?[arc.rise,arc.dive].map(([x])=>wildlifeClip(image,[[x,0,256,176,x+128,88,1000]])):null
  })
  const normal=strips(art[sheet])
  const youngArt=sheet==='dolphin'&&profile.cohort?.pair?art.dolphinCalf:
    sheet==='turtle'&&profile.cohort?art.juvenileTurtle:null
  const young=youngArt?strips(youngArt):null
  const water=profile.openWater?new Path2D(profile.openWater):null
  const hidden=profile.behind?new Path2D('M-300 -50H1100V500H-300Z'+profile.behind):null
  return (c,s,current,visit=life.sample(s.seed,s.seconds))=>{
    if(!visit)return
    const {elapsed,phase,depth,u}=visit
    const reverse=profile.upstream?true:visit.reverse
    const count=Math.min(visit.count,profile.limit??12)
    const cohort=profile.cohort
    const growth=cohort&&(!cohort.pair||count===2)?cohortGrowth(s.seed,visit.start,cohort):1
    // Creep between two rests. Anchor both feet and the animation clock
    // through each pause, instead of sliding a cycling sprite along a rock.
    const progress=profile.bed?
      .32*rampCoast(u/.26)+.36*rampCoast((u-.36)/.29)+.32*rampCoast((u-.75)/.25):
      profile.glide?u:visit.progress
    const dir=reverse?-1:1,span=x1-x0
    const centre=reverse?x1-progress*span:x0+progress*span
    const wave=elapsed*(profile.glide?.15:.38)+phase
    const window=Math.sin(Math.PI*progress)
    c.save()
    if(water)c.clip(water)
    if(hidden)c.clip(hidden,'evenodd')
    for(let i=0;i<count;i++){
      const angle=i*2.4+phase
      const loose=.78+.36*Math.cos(wave*.58+angle)+.28*Math.sin(wave*.26)
      const relative=marineMemberScale(cohort,growth,i,count,reverse)
      const juvenile=young&&relative<1
      const {clip,poses}=juvenile?young:normal
      const spacing=profile.glide?1.12:loose
      let x=centre+(profile.bed?0:window*(size*spacing*(count===1?0:i%4-(Math.min(count,4)-1)/2)+current*3))
      if(cohort?.pair&&relative<1)x+=dir*window*size*.46*(1-relative)
      const z=profile.bed?depth:depth+.11*Math.sin(wave*.64+angle)+.07*Math.sin(angle+wave*1.3)
      const pulse=profile.sheet==='jelly'?5*Math.sin(elapsed*3+angle):0
      const forage=visit.linger && !profile.glide?size*.24*window**6:0
      let y=y0+(y1-y0)*z+forage+pulse
      // Rise and fall along one smooth hump; heading follows the path.
      let heading=0,gliding=0
      if(arc){
        const v=Math.max(0,Math.min(1,(progress-.2)/.6))
        y-=arc.height*Math.sin(Math.PI*v)**2
        heading=Math.atan(-arc.height*Math.PI*Math.sin(2*Math.PI*v)/(.6*span))
        // The Sanctuary arc peaks at .165 radians. Blend both ages near the peak.
        gliding=Math.max(0,Math.min(1,(Math.abs(heading)-.115)/.04))
      }
      // A flipper stroke changes pitch, not shell size or opacity.
      const distance=sheet==='turtle'?depth:z
      const scale=size/frames[0][2]*(.65+.32*distance+.08*Math.sin(angle))*relative
      if(profile.bed){
        const p=Math.max(0,Math.min(2.999,3*(x-x0)/span)),j=Math.floor(p)
        y=profile.bed[j]+(profile.bed[j+1]-profile.bed[j])*(p-j)-scale*(frames[0][3]/2-1)
      }
      if(x+size<50 || x-size>750)continue
      c.save()
      c.translate(x,y)
      c.scale(profile.sideways?1:dir,1)
      // Tip the painted reef fish toward the bottom only during an existing
      // forage dip. Local axes already mirror the pose on a return crossing.
      if(sheet==='reefFish'&&forage>0)c.rotate(forage/size*(.65+.25*Math.cos(wave+angle)))
      if(heading)c.rotate(heading)
      if(!profile.bed)c.rotate((profile.glide?.035:.11)*Math.cos(wave*.64+angle)+.055*Math.sin(wave*1.7))
      const conceal=sheet==='octopus'?.22*Math.max(0,Math.cos(u*17+1))**4:0
      // Give small cohort members a little contrast, tapering to the
      // unchanged adult rendering as they grow. Preserve haze and masks.
      const visitor=sheet==='turtle'||sheet==='octopus'||(sheet==='visiting'&&count===1)
      const opacity=.6+.36*distance
      const calf=sheet==='dolphin'&&juvenile?(1-relative)/(1-cohort.smallest):0
      const lift=calf ? .9*calf :
        sheet==='dace'||sheet==='shoreCrab'?.32:sheet==='octopus'?.42:visitor ? .24 : (sheet==='ray'||sheet==='reefFish') ? .52*(1-relative) : 0
      const haze=profile.haze??1
      c.globalAlpha=Math.min(1,(opacity+lift*(1-opacity)-conceal)*(haze+(1-haze)*calf))
      // Keep contact inside the existing shelter clip and fade with concealment.
      if(profile.bed&&(sheet==='octopus'||sheet==='shoreCrab')){
        c.save()
        c.translate(0,scale*(frames[0][3]/2-2))
        c.scale(scale*frames[0][2]*.46,scale*frames[0][3]*.14)
        const shade=c.createRadialGradient(0,0,0,0,0,1)
        shade.addColorStop(0,'rgba(2,16,21,.54)')
        shade.addColorStop(1,'rgba(2,16,21,0)')
        c.fillStyle=shade
        c.fillRect(-1,-1,2,2)
        c.restore()
      }
      const ms=elapsed*1000*(.78+.14*Math.sin(angle))+120*(1+Math.sin(wave))+i*157
      // Return through the intermediate flipper poses before the next stroke.
      const stroke=sheet==='turtle'?(ms/frames[0][6])%14:0
      // Bottom dwellers slow their limb cycle while resting on the shelf.
      const time=(profile.bed?progress*(visit.end-visit.start)*1000+(sheet==='octopus'?elapsed*110:0):sheet==='turtle'?(7-Math.abs(7-stroke))*frames[0][6]:ms)%clip.duration
      const step=frames[0][6],f=(time%step)/step
      // Premultiplied mixing keeps the silhouette opaque through a beat.
      // Small schooling fish use the native cells without a scratch pass.
      if(profile.glide && profile.sheet==='visiting'){
        // Keep the head on course and pass a shallow beat down the tail.
        const [sx,sy,w,h]=frames[Math.floor(time/step)]
        const length=w*scale,high=h*scale
        const beat=elapsed*(size>90?1.32:2.7)+phase+.28*Math.sin(wave)
        let last=0
        for(let part=0;part<5;part++){
          const v=(part+1)/5
          const dy=v*v*high*(size>90?.17:.065)*Math.sin(beat-v*2.5)
          c.save()
          c.translate(length*(.5-part/5),last)
          c.transform(1,(last-dy)*5/length,0,1,0,0)
          c.drawImage(art.visiting,sx+(4-part)*w/5,sy,w/5,h,-length/5,-high/2,length/5+.08,high)
          c.restore()
          last=dy
        }
      }else if(size>20 && !profile.crisp && (sheet==='turtle'||f>.5)){
        const unit=frames[0][2]*scale/40
        c.scale(unit,unit)
        c.translate(0,32)
        blendPoses(c,sheet==='turtle'?time/step:Math.floor(time/step)+2*f-1,frames.length,
          (g,j)=>clip.draw(g,j*step,0,-32,40/frames[0][2]))
      }else if(gliding){
        const up=heading<0,[,painted]=up?arc.rise:arc.dive,alpha=c.globalAlpha
        if(gliding<1){c.globalAlpha=alpha*(1-gliding);clip.draw(c,time,0,0,scale)}
        c.globalAlpha=alpha*gliding
        c.rotate(juvenile?(up?.53:-.34):-painted)
        poses[up?0:1].draw(c,0,0,0,scale)
      }else clip.draw(c,time,0,0,scale)
      if(profile.flash){
        // A flank turns to the light for a moment; each fish in its own time.
        const glint=.7*Math.max(0,Math.sin(elapsed*1.9+i*.83))**14*(1-s.sky.shade)
        if(glint>.02){
          c.globalCompositeOperation='screen'
          c.globalAlpha=glint
          c.fillStyle='#eef9ff'
          c.beginPath()
          c.ellipse(0,0,size*.2,size*.045,0,0,Math.PI*2)
          c.fill()
        }
      }
      c.restore()
    }
    c.restore()
  }
}

function waterPlant(art,[sheet,x,y,w,h,flex],surface,marine){
  const image=art[sheet],bands=8
  const blade=sheet==='kelpTip'||sheet==='kelpLeaf'||sheet==='reefGrass'
  const reach=flex*(blade?1.4:1)*(1-.45*(y-surface)/(450-surface))
  return (c,t,current)=>{
    const phase=x*.14+y*.17
    const sway=reach*(marine?1.46:1.22)*(current+.38*Math.sin((marine?.72+.24*Math.sin(phase):.89)*t+phase))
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
        if(marine&&blade)c.globalAlpha*=.79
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

// Coordinates follow the Spring survey. The wake broadens and separates
// as it approaches the viewer. Reuse the original pigments at the meniscus.
function springCurrent(c,bed,surface){
  const tunnel=c.createRadialGradient(611,279,1,611,279,62)
  tunnel.addColorStop(0,'#e9fbc8b0')
  tunnel.addColorStop(.3,'#a6f8cd5c')
  tunnel.addColorStop(.65,'#8ff0c824')
  tunnel.addColorStop(1,'#74ecc200')
  const sx=bed.width/800,sy=bed.height/450
  return (t,light,phase)=>{
    c.save()
    c.lineCap='round'
    for(let i=0;i<6;i++){
      const u=(t/5.4+i/6)%1
      const y=145+49*u*(.48+.52*u)
      const w=32+208*u
      const alpha=Math.sin(Math.PI*u)*(.22+.46*light)
      for(let j=-4;j<=4;j++){
        const v=j/5,x=432+v*w
        const crest=y-v*v*(3+10*u)+.8*Math.sin(t*2+j)
        const r=w*(.052+.03*Math.sin(3*j+t))
        c.globalAlpha=alpha*(1-v*v)
        c.beginPath()
        c.moveTo(x-r,crest+v*1.2)
        c.quadraticCurveTo(x,crest+.72,x+r,crest-v*1.2)
        c.strokeStyle='#235951'
        c.lineWidth=1.3
        c.stroke()
        c.strokeStyle='#fff5bc'
        c.lineWidth=.48+.55*u
        c.stroke()
      }
    }
    // Feather at the roots and bend only a narrow strip of painted water.
    c.globalAlpha=1
    for(let x=64;x<736;x+=12){
      const dy=Math.sin(Math.PI*(x-64)/672)*(.99*Math.sin(phase+x*.034)+.43*Math.sin(t*2.35-x*.075))
      for(let j=-1;j<=0;j++){
        const y=surface+j*6
        c.drawImage(bed,x*sx,y*sy,12*sx,6*sy,x,y+(j?0:dy),12.08,6+(j?dy:-dy))
      }
    }
    if(light>.002){
      c.globalCompositeOperation='screen'
      c.globalAlpha=light*(.19+.074*Math.sin(t*1.31+.58*Math.sin(t*.74))+.033*Math.sin(t*2.19)+.019*Math.sin(t*3.86))
      c.translate(3*Math.sin(t*.63),2*Math.cos(t*.81))
      c.fillStyle=tunnel
      c.fillRect(549,217,124,124)
    }
    c.restore()
  }
}

// Sunlight through moving water: a few uneven filaments with no edge to find,
// painted once and then only placed. Cool and faint toward the floor.
function lightShaft(seed){
  const tile=document.createElement('canvas')
  tile.width=96
  tile.height=192
  const g=tile.getContext('2d'),pixels=g.createImageData(96,192)
  const strands=Array.from({length:4},(_,i)=>[1.2*skyHash(seed,i)-.6,.07+.2*skyHash(seed,i+9),.35+.65*skyHash(seed,i+19)])
  for(let x=0;x<96;x++){
    const u=x/47.5-1
    let body=0
    for(const [at,wide,power] of strands)body+=power*Math.exp(-(((u-at)/wide)**2))
    body=Math.min(1,.62*body+.16)*(1-u*u)**2
    for(let y=0;y<192;y++){
      const v=y/191,o=4*(y*96+x)
      const fade=Math.min(1,v/.12)*(1-v)**1.4*(.84+.16*Math.sin(v*13+x*.17+seed))
      pixels.data[o]=255-105*v
      pixels.data[o+1]=249-15*v
      pixels.data[o+2]=212+10*v
      pixels.data[o+3]=255*body*fade
    }
  }
  g.putImageData(pixels,0,0)
  return tile
}

function softSpot(color){
  const tile=document.createElement('canvas')
  tile.width=tile.height=64
  const g=tile.getContext('2d'),fill=g.createRadialGradient(32,32,0,32,32,32)
  fill.addColorStop(0,color)
  fill.addColorStop(.4,color+'66')
  fill.addColorStop(1,color+'00')
  g.fillStyle=fill
  g.fillRect(0,0,64,64)
  return tile
}

// Independent layers over the untouched Sanctuary painting. Every one follows
// the same current and keeps its own period.
function sanctuaryAir(c,art){
  const haze=softSpot('#3b91a6'),glow=[softSpot('#58f3dc'),softSpot('#a98bff')]
  const corals=[[34,412],[140,356],[196,388],[252,312],[300,350],[607,404],[662,322],[716,296],[742,196],[688,186]]
  // Rock heads and a fish-free nook that give off bubbles now and then.
  const vents=[[92,330],[284,372],[596,318],[730,372]]
  const bloom=(s,t,k,flow)=>{
    if(k.night<=.02)return
    c.save()
    c.globalCompositeOperation='screen'
    for(const [i,[x,y]] of corals.entries()){
      const breathe=Math.max(0,Math.sin(t*(.21+.03*(i%4))+i*1.7))
      c.globalAlpha=k.night*(.13+.42*breathe**2)
      const r=13+5*(i%3)
      c.drawImage(glow[i%2],x-r+flow*2,y-r*.7,2*r,1.4*r)
    }
    c.restore()
  }
  const day=(s,t,k,flow,light)=>{
    c.save()
    // Distance thickens and clears very slowly in front of the far columns.
    for(let i=0;i<3;i++){
      c.globalAlpha=.11+.04*Math.sin(t*.071+i*2.4)
      c.drawImage(haze,300+i*92+34*Math.sin(t*.043+i*2)+flow*5,128+i*11,190,104)
    }
    c.globalCompositeOperation='screen'
    if(light>.002){
      for(let i=0;i<22;i++){
        const p=skyHash(83,i),q=skyHash(97,i)
        const flash=Math.max(0,Math.sin(t*(.55+.6*q)+i*2.39))**5
        if(flash<.02)continue
        const x=40+720*p+9*Math.sin(t*.31+i)+flow*6,y=7+52*q+1.6*Math.sin(t*1.1+i)
        c.globalAlpha=light*.55*flash*(1-q*.6)
        c.strokeStyle=Math.abs(x-363)<110?'#ffe6a6':i%3?'#dff6ff':'#7fe8dc'
        c.lineWidth=1+.9*q
        c.beginPath()
        c.moveTo(x-4-6*p,y+.8)
        c.quadraticCurveTo(x,y-1.4,x+4+6*p,y+.6)
        c.stroke()
      }
      // Faint nets of light crossing the arch, the columns and the near rocks.
      for(const [i,[x,y,w,h]] of [[600,92,116,70],[484,150,64,96],[600,226,110,56],[36,262,130,60],[200,338,120,44]].entries()){
        const phase=t*.34+i*1.9
        c.globalAlpha=light*(.075+.045*Math.sin(phase*1.3))
        c.drawImage(art.caustic,x+9*Math.sin(phase)+flow*3,y+4*Math.cos(phase*.8),w,h)
      }
    }
    for(let i=0;i<34;i++){
      const p=skyHash(s.seed,i+811),q=skyHash(s.seed,i+977)
      const x=((p*800+t*(1.1+q)+flow*9)%800+800)%800
      const y=70+300*q+7*Math.sin(t*.23+i)
      c.globalAlpha=(.1+.22*light)*Math.max(0,Math.sin(t*(.19+.2*p)+i))**2
      c.fillStyle='#d9f4e4'
      c.fillRect(x,y,.6+p,.6+p)
    }
    // One short stream roughly every forty seconds, from one vent at a time.
    const turn=Math.floor(t/41),age=t-turn*41
    if(skyHash(s.seed,turn+1201)<.7 && age<11){
      const [vx,vy]=vents[Math.floor(vents.length*skyHash(s.seed,turn+1303))]
      const [bx,by,bw,bh]=reefCells.bubble
      for(let i=0;i<12;i++){
        const u=(age-i*.42)/5.2
        if(u<=0||u>=1)continue
        const r=1.1+1.6*skyHash(71,i)+u
        const x=vx+4*u*Math.sin(t*2.3+i*1.7)+flow*14*u,y=vy-190*u
        c.globalAlpha=.6*Math.sin(Math.PI*u)**.5
        c.drawImage(art.reefAtlas,bx,by,bw,bh,x-r,y-r,2*r,2*r)
      }
    }
    c.restore()
  }
  return {day,bloom}
}

export function reefOffset(u,t,phase,flow){
  return u*u*(flow+.27*Math.sin(t*.34+phase))+
    .13*u*Math.sin(t*.84+phase+u*9)
}

export function reefLayer(atlas,[layer,name,x,y,scale]){
  const [sx,sy,w,h,height,flex]=reefCells[name]
  const H=height*Math.abs(scale),W=H*w/h
  const travel=flex*Math.abs(scale)*layer/5
  const bands=flex?Math.ceil(H/7):1
  const phase=x*.073+y*.13
  return (c,t,flow)=>{
    c.save()
    c.globalAlpha=[0,0,.44,.72,.91,.98][layer]
    c.translate(x,y)
    const sign=Math.sign(scale)
    c.scale(sign,1)
    // Shear contiguous strips around the root. Reverse current in mirrored space.
    let lower=0
    for(let i=1;i<=bands;i++){
      const u=i/bands,upper=travel?travel*reefOffset(u,t,phase,sign*flow):0
      const shear=(lower-upper)*bands/H
      c.save()
      c.transform(1,0,shear,1,upper+shear*H*u,0)
      c.drawImage(atlas,sx,sy+h*(1-u),w,h/bands,-W/2,-H*u,W,H/bands)
      c.restore()
      lower=upper
    }
    c.restore()
  }
}

export function aquaticPainter(c,art,water,view){
  const {surface,marine,plants=[],schools=[],pads=[],waterMarks=[],shore,glints=[]}=view.water
  const bed=art[view.art]
  const layers=[[],[],[],[],[],[]]
  for(const patch of view.water.reef??[])layers[patch[0]].push(reefLayer(art.reefAtlas,patch))
  const current=view.id==='ancientSpring'?springCurrent(c,bed,surface):null
  const foliage=plants.map(p=>waterPlant(art,p,surface,marine))
  const shoals=schools.map(p=>aquaticSchool(art,p))
  const pool=new Path2D()
  pool.rect(0,surface,800,450-surface)
  const depths=c.createLinearGradient(0,surface,0,450)
  depths.addColorStop(0,'#06344100')
  depths.addColorStop(1,marine?'#03274355':'#06292288')
  const glowField=marine?c.createRadialGradient(363,8,0,363,8,285):null
  glowField?.addColorStop(0,'#fff4c4')
  glowField?.addColorStop(1,'#71e5ed00')
  // Survey x at the surface, width and reach of each shaft. They lean the way the
  // painted light already does: down and to the left, spreading from the sun.
  const sun=marine?363:455
  const shafts=(marine?[270,338,398,478]:[262,322,396,447,486,547,628]).map((x,i)=>({
    x,w:(marine?26:34)+56*skyHash(71,i),reach:(450-surface)*(.62+.34*skyHash(73,i)),
    slant:(x-sun)/(marine?330:720)-(marine?0:.3)}))
  let beams,air
  const caustics=glints.map(([path,x,y,w,h])=>[new Path2D(path),x,[[4,x,y,w,h]]])
  const shoreSlots=shore?.map(([id,x,y,scale,path])=>[id,x,y,scale,new Path2D(path)])
  let backdrop
  function composeBackdrop({width,height:high}){
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=high
    const c=canvas.getContext('2d')
    c.setTransform(width/800,0,0,high/450,0,0)
    // The sea painting is 9:5 and simply fills the frame: a 1% stretch cannot be
    // seen, while a mirrored band beyond its edges could.
    if(!marine){
      c.translate(400,225)
      c.scale(1.16,1.16)
      c.translate(-400,-225)
    }
    c.drawImage(bed,0,0,800,450)
    return canvas
  }
  return s=>{
    const t=s.seconds,k=s.sky,site=s.environment?.sites[view.climate]
    // Keep the painted banks and swim masks fixed. The wet edge and
    // refraction band respond to stored groundwater and meltwater.
    const edge=surface-(current?4*(s.environment?.memory?.water?.spring??0):0)
    const light=(1-k.shade)**2*(1-.48*(site?.rain??s.rain))
    const flow=.58*Math.sin(.22*t)+.29*Math.sin(.41*t+2)+.13*(site?.wind??s.wind)
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    // The still painting is composed once per canvas size and copied 1:1 afterwards,
    // so the full plate is not resampled on every frame.
    if(backdrop?.width!==c.canvas.width||backdrop.height!==c.canvas.height)backdrop=composeBackdrop(c.canvas)
    c.drawImage(backdrop,0,0,800,450)
    if(!marine){
      c.translate(400,225)
      c.scale(1.16,1.16)
      c.translate(-400,-225)
    }
    if(!marine){
      c.save()
      c.globalAlpha=.34
      c.drawImage(bed,0,(surface-6)*bed.height/450,bed.width,4*bed.height/450,0,edge-2,800,4)
      c.restore()
    }
    // 10F.3B.4. Seen from below, the water just under the surface refracts the bed:
    // thin horizontal slices of the same painting slide sideways by a pixel or two,
    // most near the waterline and fading with depth, so the undersurface breathes
    // without moving any painted object. Calm water ripples less than wind-ruffled.
    {
      const sx=bed.width/800,sy=bed.height/450,ripple=.55+.45*Math.min(1.2,site?.wind??s.wind??.3)
      const reach=44
      for(let y=edge;y<edge+reach;y+=2){
        const depth=(y-edge)/reach,fade=(1-depth)**1.6
        const dx=fade*ripple*(1.5*Math.sin(y*.19+t*1.7)+.9*Math.sin(y*.071-t*1.1+1.3)+.5*flow)
        c.drawImage(bed,0,y*sy,bed.width,2*sy,dx,y,800,2)
      }
    }
    c.save()
    c.globalAlpha=.4+.6*light
    water(c,t,'submerged',null,waterMarks)
    c.restore()
    const wavePhase=t*(2*Math.PI*2/5.4)
    if(current)current(t,light,wavePhase)
    if(marine && light>.002){
      // Light travels across fixed pigment. Each crest fades before it
      // wraps, with a separate glint carried along its curved path.
      c.save()
      c.globalCompositeOperation='screen'
      for(let i=0;i<17;i++){
        const u=(t*(.082+.018*Math.sin(i*7))+i*.618034)%1
        const phase=t*(.78+.23*Math.cos(i))+i*13
        const x=243+(i*137%314)+48*(u-.5)+flow*3
        const y=33+(i*19%36)+u*25+2*Math.sin(phase)
        const w=37+12*Math.sin(phase*.6)
        c.globalAlpha=light*(.18+.09*Math.cos(phase))*Math.sin(Math.PI*u)**2
        c.drawImage(art.caustic,x-w,y-5,w*2,9+3*Math.cos(phase))
        c.globalAlpha*=.82+.17*Math.sin(phase*2)
        c.drawImage(art.caustic,x-w*.43+14*Math.sin(phase),y+1,w*.86,4)
      }
      c.restore()
    }
    for(const [sheet,x,y,w,h] of pads){
      c.save()
      c.translate(x+w/2+flow*1.5,y+h/2+(edge-surface)*.5+1.13*Math.sin(t*.83+x))
      c.rotate(.019*Math.sin(t*1.07+x+flow))
      if(art.springCold&&sheet!=='springPads')c.globalAlpha*=1-.68*art.springCold
      c.drawImage(art[sheet],-w/2,-h/2,w,h)
      c.restore()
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
    if(marine){
      c.save()
      c.globalCompositeOperation='screen'
      c.globalAlpha=light*(.095+.026*Math.sin(.43*t)+.018*flow)
      c.fillStyle=glowField
      c.fillRect(78,0,570,293)  // transparent beyond its radius
      particles(s,t,k,flow,light,9,66)
      c.restore()
    }
    for(const draw of layers[2])draw(c,t,flow)
    for(let i=0;i<shoals.length;i++){
      if(i===3)for(const draw of layers[3])draw(c,t,flow)
      shoals[i](c,s,flow)
    }
    for(let j=4;j<=5;j++)for(const draw of layers[j])draw(c,t,flow)
    for(let i=0;i<foliage.length;i++)foliage[i](c,t,flow)

    c.fillStyle=depths
    c.fillRect(0,surface,800,450-surface)
    if(light>.002){
      c.globalCompositeOperation='screen'
      beams??=[lightShaft(3),lightShaft(11),lightShaft(29)]
      for(const [i,{x,w,reach,slant}] of shafts.entries()){
        c.save()
        const ripple=Math.sin(wavePhase+x*.034)
        c.globalAlpha=light*(marine?.15:.27)*(.72+.28*Math.sin(t*(.23+.05*(i%3))+i*2.3)+.07*ripple)
        c.translate(x+9*Math.sin(.13*t+i*1.9)+5*flow+2.4*ripple,surface)
        c.transform(1,0,slant+.035*Math.sin(t*.29+i),1,0,0)
        const wide=w*(1+.16*Math.sin(t*.19+i*4.1))
        c.drawImage(beams[i%3],-wide/2,0,wide,reach)
        c.restore()
      }
      if(!marine){
        // The underside of the surface: a thin bright band that undulates with the same
        // swell that moves the slices above, brightening where the surface crests.
        c.save()
        c.globalAlpha=light*.34
        c.strokeStyle='#effff0'
        c.lineWidth=1.6
        c.beginPath()
        for(let x=0;x<=800;x+=8){
          const y=edge+1.2+1.1*Math.sin(x*.027+t*1.3)+.6*Math.sin(x*.081-t*1.9)
          x?c.lineTo(x,y):c.moveTo(x,y)
        }
        c.stroke()
        c.restore()
      }
      for(const [mask,x,marks] of caustics){
        c.save()
        // In the Sanctuary the surveyed outline showed as a ghost shape on open sand.
        if(!marine){
          c.clip(mask)
          c.globalAlpha=.32*light
          marks[0][1]=x+flow*9
          water(c,t*.72,'submerged',null,marks)
        }
        const [[,cx,cy,w,h]]=marks
        for(let j=0;j<2;j++){
          const phase=t*.39+x+j*2.7
          c.globalAlpha=light*(.14+.079*Math.sin(phase))
          c.drawImage(art.caustic,cx+w*(j*.35-.56+.09*Math.sin(phase)),
            cy-h*(.76+.18*Math.cos(phase)),w*(.82+.09*Math.cos(phase)),h*(1.54+.15*Math.sin(phase)))
        }
        c.restore()
      }
    }
    c.restore()
    if(marine){
      air??=sanctuaryAir(c,art)
      air.day(s,t,k,flow,light*(1-.5*k.night))
      c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    }
    if(k.amber){
      c.globalAlpha=.105*k.amber
      c.fillStyle='#cf8547'
      c.fillRect(0,0,800,450)
    }
    c.fillStyle=marine?'#011329':'#071930'
    c.globalAlpha=k.shade*((marine?.60:.74)-.13*k.moon)
    c.fillRect(0,0,800,450)
    c.clip(pool)
    // Living light is added after the night wash, which would otherwise bury it.
    air?.bloom(s,t,k,flow)
    particles(s,t,k,flow,light,0,marine?9:66)
    c.restore()
    // Rain reaches the surface and dims the water below it.
    const line=marine?surface:225+(surface-225)*1.16
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    shelterWeather(c,{seconds:t,wind:site?.wind??s.wind,damp:site?.damp??s.damp,
      rain:Math.max(site?.rain??0,.75*(s.rain??0))},{submerged:marine,floor:Math.max(12,line),pools:[[40,line-3,720,7]]})
    c.restore()
  }
  function particles(s,t,k,flow,light,first,end){
    for(let i=first;i<end;i++){
      const p=skyHash(s.seed,i+301),q=skyHash(s.seed,i+590)
      const bubble=i<9
      const u=(t*(bubble?.052+.02*q:.003+.005*q)+p)%1
      if(bubble && u>.46)continue
      const x=q*800+flow*(7+9*p)+(bubble?6:3)*Math.sin(t*(.58+.4*p)+i)
      const y=450-(450-surface)*(bubble?u/.46:u)
      const glow=marine && i%9===0
      c.globalAlpha=(glow?.38*k.night:.16+.16*light)*Math.sin(Math.PI*(bubble?u/.46:u))**2
      if(bubble && marine){
        const [bx,by,bw,bh]=reefCells.bubble,r=1.5+p*2+u
        c.drawImage(art.reefAtlas,bx,by,bw,bh,x-r,y-r,2*r,2*r)
      }else if(bubble){
        c.beginPath()
        c.arc(x,y,.74+p*1.48+u*1.4,0,Math.PI*2)
        c.lineWidth=.52
        c.strokeStyle='#c9fff8'
        c.stroke()
      }else{
        c.fillStyle=glow?'#72ffe7':'#d6ecbf'
        c.fillRect(x,y,.42+p,.42+p)
      }
    }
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
  // The foaming shelf runs from the left-hand rocks to the open channel.
  const shallows=[[0,522,157,160,12],[0,679,170,160,13],[1,509,207,138,21],
    [1,631,214,145,18],[2,255,263,125,13],[2,298,324,124,18],[3,493,279,182,12]]
  function shoreline(t,u,k,site){
    const push=(u-.065)/.65,scale=1+.91*push
    c.save()
    c.translate(400,225)
    c.scale(scale,scale)
    c.translate(-400-38*push,-225-56*push)
    c.drawImage(art.shorelineApproach,0,0,800,450)
    paintClouds(c,'shore',{seconds:t,rain:site.rain,sky:k})
    c.globalAlpha=.84+.12*site.wind
    c.save()
    // Foreground foam passes faster than the rocky horizon.
    c.translate(-5*push,7*push)
    water(c,t,'submerged',null,shallows)
    c.restore()
    c.fillStyle='#546881'
    c.globalAlpha=.26*site.rain
    c.fillRect(0,0,800,450)
    c.fillStyle='#05152b'
    c.globalAlpha=k.shade*(.75-.13*k.moon)
    c.fillRect(0,0,800,450)
    c.restore()
  }

  function crossing(t,y){
    // Keep the horizon level. Only short wavelets move the edge of the lens.
    const rim=new Path2D()
    for(let x=0;x<=800;x+=8){
      const h=y+4*Math.sin(x*.021+t*2.5)+1.6*Math.sin(x*.054-t*3.2)+.8*Math.cos(x*.13+t)
      rim.lineTo(x,h)
    }
    const mask=new Path2D(rim)
    mask.lineTo(800,460)
    mask.lineTo(0,460)
    mask.closePath()
    c.clip(mask)
    return rim
  }

  function wash(t,y,rim,k,u){
    const light=1-.81*k.shade
    if(rim){
      c.lineWidth=9
      c.globalAlpha=.28*light
      c.strokeStyle='#0f5158'
      c.stroke(rim)
      c.strokeStyle='#fff5d6'
      c.lineWidth=3
      c.globalAlpha=.57*light
      c.stroke(rim)
      c.setLineDash([9,6,3,12,16,7])
      c.lineDashOffset=-t*23
      c.lineWidth=5
      c.globalAlpha=.32*light
      c.stroke(rim)
      c.setLineDash([])
    }
    c.strokeStyle='#d9ffef'
    c.lineWidth=.72
    for(let i=0;i<32;i++){
      const age=(t*(.46+.14*Math.sin(i))+i*.618)%1
      const x=(i*193)%798+6*Math.sin(5*age+i)
      const py=y+9+(1-age)*(55+i%7*21)
      if(py<0||py>452)continue
      c.globalAlpha=.54*light*Math.sin(Math.PI*age)*(1-rampCoast((u-.69)/.13))
      c.beginPath()
      c.arc(x,py,.75+(i%5)*.48+age,0,Math.PI*2)
      c.stroke()
    }
  }
  return (view,s,u)=>{
    const marine=view.water.marine,t=s.seconds,k=s.sky
    const site=s.environment.sites[view.climate]
    const progress=u
    const line=marine?470-510*rampCoast((u-.36)/.35):0
    if(marine)u=Math.max(0,(progress-.36)/.64)
    const zoom=marine?1.06+.67*u:1+.54*u
    c.save()
    c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0)
    let rim
    if(marine){
      if(line>-10)shoreline(t,progress,k,site)
      if(line>460){c.restore();return}
      if(line>-10)rim=crossing(t,line)
      c.save()
      // The moving mask alone crosses the lens. Aim into the arch
      // while keeping the submerged painting fixed in world space.
      c.translate(400,225)
      c.scale(zoom,zoom)
      c.translate(-400-93*u,-225-28*u)
    }else{
      c.translate(400,225)
      c.scale(zoom,zoom)
      c.translate(-400,-225-u*69)
    }
    c.drawImage(marine?art.surfApproach:art.pondApproach,0,0,800,450)
    if(rim){
      // Refract the same painted pixels in a shallow band under the crest.
      const image=art.surfApproach
      const y0=(line-225)/zoom+225+28*u
      for(let i=0;i<9;i++){
        const y=y0-6+i*4
        c.globalAlpha=.68*(1-i/9)
        c.drawImage(image,0,y*image.height/450,image.width,4*image.height/450,
          3*Math.sin(t*3.2+i*.87),y,800,4.1)
      }
    }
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
    if(marine){
      c.restore()
      wash(t,line,rim,k,progress)
    }
    c.restore()
  }
}
