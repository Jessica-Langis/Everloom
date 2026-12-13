// Sheet coordinates follow the Grove stamp convention. A scene supplies the
// ground point and scale. Excursion actions supply elapsed world time in ms.
export function wildlifeClip(image,frames){
  const width=image.naturalWidth??image.width
  const height=image.naturalHeight??image.height
  let duration=0
  if(!frames.length)throw RangeError('Empty wildlife clip')
  const poses=frames.map(([x,y,w,h,u,v,ms])=>{
    if(![x,y,w,h,u,v,ms,width,height].every(Number.isFinite) ||
       x<0 || y<0 || w<=0 || h<=0 || x+w>width || y+h>height || ms<=0)
      throw RangeError('Invalid wildlife crop or duration')
    duration+=ms
    return {x,y,w,h,dx:x-u,dy:y-v,end:duration}
  })
  return {duration,draw(ctx,elapsed,left,ground,scale){
    if(!Number.isFinite(elapsed) || elapsed<0 || elapsed>=duration)return false
    const {x,y,w,h,dx,dy}=poses.find(p=>elapsed<p.end)
    ctx.drawImage(image,x,y,w,h,left+dx*scale,ground+dy*scale,w*scale,h*scale)
    return true
  }}
}
