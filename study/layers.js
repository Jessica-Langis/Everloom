// Source coordinates belong to the study plates. Scene units are 800 × 450.
export function plate(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d')
}

export async function load(name) {
  const image = new Image()
  image.src = new URL('./art/' + name + '.png', import.meta.url)
  await image.decode()
  return image
}

// Key once at load time. Retain source texels throughout playback.
export function sprite(image, x, y, w, h) {
  const ctx = plate(w,h)
  ctx.drawImage(image,-x,-y)
  const pixels = ctx.getImageData(0,0,w,h)
  const p = pixels.data
  for (let i=0; i<p.length; i+=4) {
    const spill = Math.min(p[i],p[i+2]) - p[i+1]
    if (spill <= 8) continue
    p[i+3] = Math.max(0,255-spill*1.25)
    p[i] = Math.max(0,p[i]-spill)
    p[i+2] = Math.max(0,p[i+2]-spill)
  }
  ctx.putImageData(pixels,0,0)
  return ctx.canvas
}

export function silhouette(image) {
  const ctx = plate(image.width,image.height)
  ctx.drawImage(image,0,0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#261e31'
  ctx.fillRect(0,0,image.width,image.height)
  return ctx.canvas
}

// A separate tile-loss overlay samples the exposed rafters in the same roof.
export function rafters(yard, offset=0) {
  const ctx = plate(240,180)
  ctx.scale(3,3)
  ctx.clip(new Path2D('M10 45 L25 25 32 24 44 8 65 5 52 22 57 22 42 41 32 42 27 49 8 51Z'))
  ctx.drawImage(yard,998+offset,210,118,101,0,0,76,56)
  return ctx.canvas
}

// Only these two masks from the aging study can reach the display.
// The base plate remains authoritative elsewhere.
export function patch(image,x,y,w,h,outline) {
  const ctx = plate(w*3,h*3)
  ctx.scale(3,3)
  ctx.translate(-x,-y)
  ctx.clip(new Path2D(outline))
  ctx.drawImage(image,0,0,800,450)
  return ctx.canvas
}
