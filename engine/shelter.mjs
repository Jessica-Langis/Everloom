// Weather where the wide sky is out of sight: the Grove and the springs. Dim
// cool light, falling drops, rings on the water and a low mist, in 800x450
// survey units.
export function shelterWeather(c,{seconds:t=0,rain=0,damp=0,wind=0},{floor=450,pools=[],submerged=false}={}){
  rain=Math.min(1,rain);damp=Math.min(1,damp)
  if(rain<.02&&damp<.08)return
  const part=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
  c.save()
  c.globalCompositeOperation='multiply'
  c.globalAlpha=Math.min(.62,.55*rain+.16*damp)
  c.fillStyle='#7f8fa4'
  c.fillRect(0,0,800,450)
  c.globalCompositeOperation='screen'
  const veil=c.createLinearGradient(0,floor*.25,0,Math.min(450,floor+90))
  veil.addColorStop(0,'#aebfc600')
  veil.addColorStop(.55,'#aebfc6')
  veil.addColorStop(1,'#aebfc600')
  c.globalAlpha=.24*Math.max(rain,damp*.6)
  c.fillStyle=veil
  c.fillRect(0,0,800,450)
  c.globalCompositeOperation='source-over'
  // Under leaves the drops are fewer and heavier; after rain the boughs drip.
  c.strokeStyle='#dcebf0'
  c.lineWidth=1.15
  const count=submerged?0:Math.round(rain>.02?30+130*rain:14*damp)
  for(let i=0;i<count;i++){
    const u=(t*(rain>.02?1.1+part(i+1)*.5:.35+part(i+1)*.25)+part(i+2))%1
    const x=part(i+3)*800+u*26*wind,y=u*floor,len=rain>.02?9+8*part(i+4):4
    c.globalAlpha=.3+.4*part(i+5)
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+len*.22*wind,y+len)
    c.stroke()
  }
  c.strokeStyle='#e3f3f4'
  c.lineWidth=.7
  for(const [p,[x,y,w,h]] of pools.entries())for(let i=0;i<24;i++){
    const tick=t*(.7+part(i+p)*.5)+part(i+31*p),age=tick%1,n=Math.floor(tick)*13+i
    const r=1+9*age
    c.globalAlpha=(1-age)*(.75*rain+.18*damp)
    c.beginPath()
    c.ellipse(x+part(n)*w,y+part(n+7)*h,r,r*.24,0,0,Math.PI*2)
    c.stroke()
  }
  c.restore()
}
