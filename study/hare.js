import {sprite,silhouette} from './layers.js'

// x, y, width, height, horizontal registration relative to takeoff.
// Rear paws hold through compression, then forepaws hold through landing.
const poses = [
  [80,28,235,332,0], [472,61,298,296,-3], [882,68,332,290,0],
  [30,450,336,290,3], [399,470,439,226,14], [850,480,374,254,40],
  [53,890,320,282,51], [473,890,300,279,55], [915,855,244,320,62]
]
const stride = 62
const duration = .58


export function createHare(sheet,field) {
  const frames = poses.map(([x,y,w,h])=>{
    const image = sprite(sheet,x,y,w,h)
    return {image, shadow:silhouette(image)}
  })
  const ears = sprite(sheet,186,28,74,96)
  return function draw(ctx,time,rig,shadowAt,visit) {
    if(visit?.kind && field)return field(ctx,visit,shadowAt,frames,ears)
    // Preserve the original study clock when no live visit is supplied.
    const stop=visit?.stop ?? 9
    const pace=visit?.pace ?? duration
    const pause=visit?.pause ?? 7
    const cycle=visit?.elapsed ?? (time+9*duration+1)%(17*duration+7)
    const rest=cycle-stop*pace
    const resting=rest>=0 && rest<pause
    const step=resting ? stop : (cycle-(rest>=pause ? pause : 0))/pace
    const phase = step%1
    // Stay low between successive bounds. Only sit up at the rest point.
    const pose = phase*7+1
    const index = resting ? 0 : pause>0 && step>=stop-.14 && step<stop ? 8 : Math.floor(pose)
    const [,,w,h,dx] = poses[index]
    // Track the airborne centre of mass continuously between paintings.
    const flight = Math.max(0,Math.min(1,(pose-3)/3))
    const airborne = index>=3 && index<=5
    const lift = 40*flight*(1-flight)
    const offset = airborne ? 32+31*flight-w*.071 : dx
    const x = -109+stride*Math.floor(step)+offset
    const y = 353+((visit?.lane ?? 1)-1)*6
    const direction=visit?.reverse ? -1 : 1
    const {image,shadow} = frames[index]
    const width = w*.142, height = h*.142
    ctx.save()
    const origin=direction===1 ? x : 800-x
    ctx.translate(origin,y)
    ctx.scale(direction,1)
    ctx.save()
    ctx.globalAlpha = (.49-shadowAt(origin+direction*width/2,y)*.21)*(1-lift/18)
    ctx.transform(1,0,-.69*direction,-.21,lift*.55*direction,0)
    ctx.drawImage(shadow,0,-height,width,height)
    ctx.restore()
    ctx.translate(0,-height-lift)
    if (resting && rig) {
      // Rotate about the ear roots. Keep the head, feet and torso fixed.
      ctx.drawImage(image,0,92,w,h-92,0,92*.142,width,(h-92)*.142)
      ctx.translate(22,13.4)
      const listen=visit?.listen ?? 2.3
      const twitch = Math.exp(-((rest-listen)**2)/.04)+.6*Math.exp(-((rest-listen-2.8)**2)/.16)
      ctx.rotate(-.36*twitch)
      ctx.drawImage(ears,-6.95,-13.4,74*.142,96*.142)
    } else {
      ctx.drawImage(image,0,0,width,height)
    }
    ctx.restore()
  }
}
