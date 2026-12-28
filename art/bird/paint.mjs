import {yardBird,oakNest} from './visit.mjs'

// Body registration, belly contact and beak tip in each isolated cell.
// The flight poses pivot about the breast, independently of wing extension.
const birdCells=[
  [84,98,84,129,24],[86,99,86,116,28],[75,107,96,128,66],
  [79,87,63,132,33],[78,84,61,132,50],[68,91,67,116,50],
  [80,92,68,132,43],[78,100,80,131,43],[89,97,82,137,36],
  [79,96,81,112,96],[46,104,93,80,56],[62,96,81,106,34],[88,108,93,133,58]
]
// Grove survey coordinates. Broad light wells above the stream and pond
// interrupt the dark oak canopy. The scene's night wash still follows.
export function groveBirdLight(c,scene,x,y){
  if(!scene?.environment)return
  const env=scene.environment,site=env.sites[3]
  const day=1-(scene.sky?.shade??0)
  const clearing=Math.exp(-(((x-488)/106)**2+((y-159)/127)**2))
  const pond=Math.exp(-(((x-592)/172)**2+((y-280)/67)**2))
  const sun=Math.min(1,clearing+.7*pond)*env.bright*day*(1-.5*site.cover)
  const brightness=.58+.15*day+.17*sun-.07*site.rain
  const warmth=.06+.09*day+.08*sun
  c.filter='saturate('+(.69+.14*day+.09*sun)+') sepia('+warmth+') contrast('+(.88+.08*site.visibility)+') brightness('+brightness+')'
}
// Existing wing phases mapped to the packed sheet. The first flight ends
// on the rail; the second exits the scene and never brakes for a perch.
const juvenileCells=[0,1,2,7,10,9,8,6,4,null,null,3,5]
export function songbirdPainter(sheet,visitor=yardBird,lighting,juvenile){
  function drawLining(c,lining){
      for(let i=0;i<19;i++){
        c.globalAlpha=Math.max(0,Math.min(1,lining*19-i))*.93
        if(!c.globalAlpha)break
        const x=37+8*Math.sin(i*14)**2,y=132-i*.21
        c.strokeStyle=['#987344','#59442b','#ac9158','#736128'][i%4]
        c.lineWidth=.56
        c.beginPath()
        c.moveTo(x,y)
        c.quadraticCurveTo(x+3,y+1,x+5,y+Math.sin(i*7)*2)
        c.stroke()
      }
  }
  return (c,scene)=>{
    const a=visitor.sample(scene.seed,scene.seconds)
    const nest=visitor===yardBird?scene.environment?.ecology?.nesting?.homestead:null
    // Retain some old lining in reused hollows even between broods.
    const nestLining=()=>Math.min(1,Math.max(nest?.reuse?.28:0,
      nest?.lining??oakNest(scene.seed,scene.seconds).lining)+(nest?.stage==='fledged'?.09:0))
    if(visitor===yardBird){
      const lining=nestLining()
      c.save()
      const shade=c.createRadialGradient(43,122,2,43,122,9)
      shade.addColorStop(0,'#120e09e8')
      shade.addColorStop(1,'#29190c00')
      c.fillStyle=shade
      c.fillRect(33,112,20,20)
      if(a?.kind!=='enter' && a?.kind!=='emerge')drawLining(c,lining)
      c.restore()
    }
    if(!a)return
    // A compact resting pose for the young bird after its first flight.
    // Keep the surveyed toes, beak and silhouette from the same cell.
    const frame=a.young&&a.kind==='perch'?11:a.frame
    const [x,y,belly,beak,height]=birdCells[frame]
    const youngPose=a.young&&juvenile?juvenileCells[frame]:null
    c.save()
    if(a.kind==='enter'||a.kind==='emerge'){
      // Occlusion stays registered to the same bark during the whole hop.
      c.beginPath()
      c.moveTo(24,100)
      c.lineTo(66,100)
      c.lineTo(66,132)
      c.quadraticCurveTo(47,132,36,129)
      c.lineTo(24,128)
      c.closePath()
      c.clip()
    }
    lighting?.(c,scene,a.x,a.y)
    c.translate(a.x,a.y)
    if(a.left)c.scale(-1,1)
    const scale=.157*a.scale
    c.scale(scale,scale)
    if(!a.airborne){
      c.fillStyle='#34230e77'
      c.beginPath()
      c.ellipse(0,1,33,4,0,0,Math.PI*2)
      c.fill()
      c.strokeStyle='#392a20'
      c.lineCap='round'
      c.lineWidth=3
      if(youngPose==null)for(const d of [-11,9]){
        c.beginPath()
        c.moveTo(d-6,belly-y-6)
        c.lineTo(d,0)
        c.lineTo(d+8,2)
        c.moveTo(d,0)
        c.lineTo(d-6,2)
        c.stroke()
      }
    }
    const t=scene.seconds
    if(a.kind==='fly'){
      const angle=a.arrival?.15:-.19
      c.rotate(angle*Math.sin(Math.PI*a.u))
      c.translate(0,3*Math.sin(a.elapsed*59))
    }else if(!a.airborne){
      const nod=a.kind==='preen'?.09*Math.sin(16*t):.024*Math.sin(t*4)
      c.rotate(nod*Math.sin(Math.PI*a.u))
    }
    // Keep the existing launch and feeding schedule. Fledglings carry
    // softer plumage through the same lighting applied to their parents.
    c.save()
    if(youngPose!=null){
      const flight=a.kind==='fly'
      const remaining=a.end-t
      const landing=flight&&a.to[0]<800&&remaining<.16
      const crouch=(a.kind==='look'||a.kind==='perch')&&remaining<.12
      const cell=landing?11:crouch?2:youngPose
      // Shift from the feet to the breast over lift-off and back on contact.
      const rise=flight?Math.max(0,1-a.elapsed/.18)*28:0
      const settle=landing?Math.max(0,1-remaining/.16)*34:0
      c.drawImage(juvenile,cell%4*160,Math.floor(cell/4)*160,160,160,-92,-98-rise-settle,160,160)
    }else{
      if(a.young)c.filter=(c.filter==='none'?'':c.filter+' ')+'saturate(.64) brightness(1.12)'
      c.drawImage(sheet,144*frame,0,144,110,-x,-y,144,110)
    }
    c.restore()
    if(a.load){
      c.translate(beak-x-2,height-y)
      if(a.food){
        c.beginPath()
        c.strokeStyle='#afac54'
        c.lineWidth=6
        c.moveTo(-2,0)
        c.quadraticCurveTo(10,2,7,15+2*Math.sin(12*t))
        c.stroke()
      }else for(let i=0;i<5;i++){
        c.beginPath()
        c.strokeStyle=['#695232','#ceb679','#7b702f','#9d853c','#594927'][i]
        c.lineWidth=2.5
        c.moveTo(-4,-3+i)
        c.quadraticCurveTo(12,6+i,13+7*Math.sin(i*8)-(a.airborne?26:0),17+i*3+2*Math.sin(t*13+i))
        c.stroke()
      }
    }
    c.restore()
    if(visitor===yardBird && (a.kind==='enter'||a.kind==='emerge')){
      c.save()
      drawLining(c,nestLining())
      c.restore()
    }
  }
}
