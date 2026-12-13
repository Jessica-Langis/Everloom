import {wildlifeClip} from '../../engine/wildlife-clip.mjs'
import {yardDoe,yardCompanion} from './visit.mjs'
import {doeCells} from './cells.mjs'
import {doeLegPainter} from './legs.mjs'

export function doePainter(atlas,buck){
  const adult=deerPainter(atlas,null,'doe')
  let young,stag
  return (ctx,scene)=>{
    const doe=yardDoe.sample(scene.seed,scene.seconds)
    if(doe)adult(ctx,doe)
    if(!buck)return
    const other=yardCompanion.sample(scene.seed,scene.seconds)
    if(!other)return
    const paint=other.role==='buck'?(stag??=deerPainter(atlas,buck,'buck')):
      (young??=deerPainter(atlas,null,'fawn'))
    paint(ctx,other)
  }
}

const jointCoats=new WeakMap()
function jointCoat(atlas,poses){
  if(jointCoats.has(atlas))return jointCoats.get(atlas)
  // Soften the two cut ends over the far legs only. The rest of each
  // original pose, including the grazing muzzle, remains untouched.
  const coat=document.createElement('canvas')
  coat.width=atlas.width
  coat.height=atlas.height
  const g=coat.getContext('2d')
  g.drawImage(atlas,0,0)
  g.globalCompositeOperation='destination-out'
  for(const [,,,,u,v] of poses.slice(0,6)){
    for(const [x,y,r] of [[-17,-40,8],[18,-36,7]]){
      const blend=g.createRadialGradient(u+x,v+y,1,u+x,v+y,r)
      blend.addColorStop(0,'#000a')
      blend.addColorStop(1,'transparent')
      g.fillStyle=blend
      g.fillRect(u+x-r,v+y-r,2*r,2*r)
    }
  }
  jointCoats.set(atlas,coat)
  return coat
}

export function deerPainter(atlas,buck,role){
  const young=role==='fawn'
  function dapples(c,back){
    c.save()
    c.fillStyle='#fff1c1'
    for(let i=0;i<(back?10:29);i++){
      if(i%7===3)continue
      const x=(back?(i%5)*4-8:i%10*5-26)+1.5*Math.sin(i*13.5)
      const y=(back?-60:-59)+Math.floor(i/(back?5:10))*4+1.52*Math.sin(i*2.6)
      c.globalAlpha=.42+.22*Math.cos(i*7)
      c.beginPath()
      c.ellipse(x,y,1.19+.34*Math.cos(i*4),.79,.36*Math.sin(i),0,Math.PI*2)
      c.fill()
    }
    c.restore()
  }
  const doeLeg=doeLegPainter(atlas,buck)
  const poses=doeCells.map(([x,y,r,b,u,v],i)=>
    [i*120,0,r-x,b-y,i*120+u-x,v-y])
  const coat=buck?atlas:jointCoat(atlas,poses)
  const clip=(ids,ms)=>wildlifeClip(coat,ids.map((id,i)=>[...poses[id],ms[i]??ms[0]]))
  // Round off only the two clipped leg ends. Keep the muzzle clear when
  // browsing, and keep the original plate and the belly between them intact.
  const joins=new Path2D('M-60 -110H65V12H34L32 -47 Q30 -44 27 -42 Q21 -36 10 -37 C-4 -36 -9 -40 -15 -42 Q-22 -38 -29 -42 H-60Z')
  const grazingJoins=new Path2D('M-60 -110H65V12H26V-38 Q20 -36 10 -37 C-4 -36 -9 -40 -15 -42 Q-22 -38 -29 -42 H-60Z')
  const stand=clip([0],[1])
  // The sheet has side views only. Draw two flat back-view cels once,
  // borrowing coat colour from the flank. No face, skew or rotating layers.
  function backCel(quarter){
    const canvas=document.createElement('canvas')
    canvas.width=240
    canvas.height=208
    const c=canvas.getContext('2d')
    c.setTransform(2,0,0,2,120,200)
    function patch(path,colour,texture=false){
      const shape=new Path2D(path)
      c.save()
      c.fillStyle=colour
      c.fill(shape)
      if(texture){
        c.clip(shape)
        c.globalAlpha=.64
        for(let y=-98;y<-30;y+=16){
          for(let x=-36;x<36;x+=24)c.drawImage(atlas,17,29,24,16,x,y,24,16)
        }
        c.globalAlpha=.27
        for(let i=0;i<290;i++){
          const x=Math.sin(i*9.85)*24,y=-96+(i*13.76)%65
          c.strokeStyle=i%3?'#edc382':'#392313'
          c.lineWidth=.55
          c.beginPath()
          c.moveTo(x,y)
          c.lineTo(x*.94,y+1.6)
          c.stroke()
        }
        c.globalAlpha=1
      }
      c.strokeStyle=texture?'#58361f55':'#58361f99'
      c.lineWidth=.7
      c.stroke(shape)
      c.restore()
    }
    const rump=quarter?-13:0
    const shoulder=quarter?12:0
    const head=quarter?22:0
    for(const far of [true,false]){
      c.save()
      c.translate(shoulder,-5)
      doeLeg(c,false,far,0,0,0,5)
      c.restore()
    }
    if(quarter)patch('M-14 -60 Q21 -70 22 -52 Q22 -32 6 -36 L-15 -42Z','#936037',true)
    c.save()
    c.translate(head,0)
    patch(quarter?'M-21 -57 Q-5 -66 -6 -78 L4 -78 Q1 -58 -2 -49 Q-10 -42 -21 -57Z':
      'M-10 -52 Q-4 -70 -5 -78 L5 -78 Q4 -70 10 -52Z','#91562e',true)
    for(const side of [-1,1]){
      c.save()
      c.scale(side,1)
      patch('M3 -81 Q7 -94 16 -94 Q16 -84 5 -80Z','#aa7747')
      patch('M6 -83 Q11 -91 14 -92 Q12 -86 6 -83Z','#d3aa70')
      c.restore()
    }
    patch('M-6 -80 Q-7 -87 0 -87 Q7 -87 6 -80 L4 -73 Q0 -70 -4 -73Z','#80502a',true)
    c.restore()
    c.save()
    c.translate(rump,0)
    const coat=c.createLinearGradient(-16,0,16,0)
    coat.addColorStop(0,'#694125')
    coat.addColorStop(.5,'#c18a50')
    coat.addColorStop(1,'#80512a')
    patch('M-13 -37 C-19 -57 -12 -65 0 -64 C13 -65 18 -54 13 -37 Q0 -31 -13 -37Z',coat,true)
    for(const far of [true,false])doeLeg(c,true,far,0,0,0,8)
    if(young)dapples(c,true)
    c.translate(quarter?-7:0,0)
    patch('M-7 -54 Q-8 -46 -5 -40 L0 -36 5 -41 Q8 -47 7 -54 Q0 -61 -7 -54Z','#c3a579')
    patch('M-4 -59 Q0 -63 4 -59 Q4 -49 0 -44 Q-4 -49 -4 -59Z','#956439',true)
    c.restore()
    return canvas
  }
  let away,diagonal
  function pivot(ctx,u){
    // One brief step away between intact side profiles.
    const edge=Math.min(u,1-u)
    ctx.save()
    if(edge<.12){
      if(u>.5)ctx.scale(-1,1)
      profile(ctx,stand,0,0,0,0)
    }else{
      const middle=edge>=.34
      if(!middle && u>.5)ctx.scale(-1,1)
      const cel=middle?(away??=backCel(false)):(diagonal??=backCel(true))
      ctx.drawImage(cel,-60,-100,120,104)
      if(buck){
        // Keep the two beams attached at the crown through both cels.
        const w=middle?42:36
        ctx.drawImage(buck,60,0,34,21,(middle?0:22)-w*.46,-107,w,24)
      }
    }
    ctx.restore()
  }
  function profile(ctx,motion,time,distance,stride,bob,listen=0){
    for(const rear of [true,false])doeLeg(ctx,rear,true,distance,stride)
    ctx.save()
    ctx.translate(0,bob)
    if(listen){
      ctx.translate(-15,-46)
      ctx.rotate(listen)
      ctx.translate(15,46)
    }
    if(buck){
      ctx.drawImage(buck,-39,-105,102,69)
    }else{
      ctx.clip(motion===stand?joins:grazingJoins)
      motion.draw(ctx,time,0,0,1)
      if(young){
        // Extend the head about the nape without moving the shoulder.
        ctx.drawImage(atlas,63,0,33,25,28,-92,38,28)
        dapples(ctx,false)
      }
    }
    ctx.restore()
    for(const rear of [true,false])doeLeg(ctx,rear,false,distance,stride)
  }
  const graze=clip([0,1,2,3,4,5,4,5,3,2,1,0],[80,55,60,90,200,140,100,90,55,45,35,50])
  const settle=clip([8,9,10,11,12],[210,150,160,190,290])
  const rise=clip([12,11,10,9,8],[180,180,190,200,250])
  const rest=clip([12,13,12],[420,160,420])
  const oak=new Path2D('M70 160L71 196 80 228 92 245 104 264 115 275 129 294 151 305 165 320H800V160Z')
  return (ctx,a)=>{
    const angle=(a.kind==='turn'?a.u:a.phase)*Math.PI
    const scale=(.96-.20*a.phase)*(young?.62:buck?1.075:1)
    const length=scale*(young?.89:buck?1.04:1)
    const folding={settle,rise,rest}[a.kind]
    const turning=a.kind==='turn'
    const stride=a.kind==='walk'?Math.min(1,(a.end-a.start)*Math.min(a.u,1-a.u)*4):0
    const travel=Math.abs(a.x-a.from)
    ctx.save()
    if(a.returning)ctx.clip(oak)
    ctx.translate(a.x+11*Math.sin(angle),a.y)
    ctx.scale((a.returning?-1:1)*length,scale)
    const width=1-.32*Math.sin(angle)**2
    const shadow=ctx.createRadialGradient(0,0,0,0,0,38)
    shadow.addColorStop(0,'#28170699')
    shadow.addColorStop(1,'#28170600')
    ctx.save()
    ctx.scale(width,folding?.23:.16)
    ctx.fillStyle=shadow
    ctx.fillRect(-38,-38,76,76)
    ctx.restore()
    if(turning){
      pivot(ctx,a.u)
    }else if(folding){
      folding.draw(ctx,a.u*folding.duration,0,0,1)
    }else{
      const motion=a.kind==='graze'?graze:stand
      const attention=a.kind==='listen'?Math.sin(Math.PI*a.u)**2:0
      const listen=-attention*(.023+.011*Math.sin(a.u*9))
      profile(ctx,motion,a.u*motion.duration,travel/length,stride,stride*1.1*Math.sin(travel*Math.PI/12),listen)
    }
    ctx.restore()
  }
}
