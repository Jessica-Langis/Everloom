// Wrap the last interval through New Year so leaf return has no seam.
export function coastalSeason(day){
  const keys=[[4,'spring'],[8,'fold'],[17,'autumn'],[24,'winter'],[32,'spring']]
  if(day<4) day+=28
  const i=keys.findIndex(([start],i)=>i<4 && day>=start && day<keys[i+1][0])
  const [start,from]=keys[i], [end,to]=keys[i+1]
  const u=(day-start)/(end-start)
  return {from,to,mix:u*u*(3-2*u)}
}

export function woodlandPainter(art){
  let cached,blend,mask,result
  function surface(){
    const c=document.createElement('canvas')
    c.width=art.fold.naturalWidth
    c.height=art.fold.naturalHeight
    const g=c.getContext('2d')
    g.scale(c.width/800,c.height/450)
    return g
  }
  function prepare(){
    blend=surface()
    result=surface()
    mask=surface()
    mask.filter='blur(10px)'
    mask.fill(new Path2D(`
      M390 92 Q450 44 516 18 L583 -20 H820 V91 L604 116 L489 162 L415 145 Z
      M247 184 L332 107 L410 119 L522 213 L516 236 L446 255 L369 280 L254 273 Z
      M557 195 L611 163 L702 134 L821 184 V261 L641 277 L602 240 L601 210 L554 209 Z
      M-20 411 L288 349 L461 334 L639 313 L820 271 V470 H-20 Z`))
    mask.clearRect(598,135,51,21)
  }
  return phase=>{
    const day=Math.round(phase*2800)/100
    if(day===8) return art.fold
    if(day===cached) return result.canvas
    if(!mask) prepare()
    const {from,to,mix}=coastalSeason(day)
    blend.globalAlpha=1
    blend.globalCompositeOperation='source-over'
    blend.drawImage(art[from],0,0,800,450)
    blend.globalAlpha=mix
    blend.drawImage(art[to],0,0,800,450)
    blend.globalAlpha=1
    blend.globalCompositeOperation='destination-in'
    blend.drawImage(mask.canvas,0,0,800,450)
    result.drawImage(art.fold,0,0,800,450)
    result.drawImage(blend.canvas,0,0,800,450)
    cached=day
    return result.canvas
  }
}
