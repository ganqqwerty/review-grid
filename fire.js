// Shared flame shapes for the live streak and the flare around a graded card.
const fire = (() => {
  const palettes = [
    ['#aba5c9','#d1cfea','#fff'],
    ['#ff6c35','#ffb82b','#fff4a4'],
    ['#ff492e','#ffa620','#fff597'],
    ['#fa2933','#ff8024','#ffed6a'],
    ['#e40969','#ff4133','#ffcd4b'],
    ['#443ce7','#13b6ff','#70ffff']
  ]
  const flame = document.getElementById('fire')
  const ctx = flame.getContext('2d')
  let level = 0, frame, previous=0
  const {sin,cos,PI} = Math
  function tongue(c,x,y,w,h,sway,color) {
    c.beginPath()
    c.moveTo(x-w,y)
    c.bezierCurveTo(x-w*1.65,y-h*.55,x+sway*1.8-w*.35,y-h*.45,x+sway,y-h)
    c.bezierCurveTo(x+w+sway,y-h*.7,x+w*.93,y-h*.28,x+w,y)
    c.bezierCurveTo(x+w*.92,y+h*.26,x-w*.8,y+h*.3,x-w,y)
    c.fillStyle=color
    c.fill()
  }
  function halo(c,x,y,r,col) {
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,col+'9c')
    g.addColorStop(1,col+'00')
    c.fillStyle=g
    c.fillRect(x-r,y-r,r*2,r*2)
  }
  function embers(c,x,y,width,height,colors,count,phase,fade) {
    c.save()
    for(let i=0;i<count;i++) {
      const age=(i*.618+phase*(1+(i%5)*.1))%1
      const a=i*137.5
      const X=x+cos(a)*width*.5+sin(8*age+a)*age*width*.29
      const Y=y-age*height*(.75+.27*cos(i))
      c.globalAlpha=sin(PI*age)*fade
      c.fillStyle=colors[i%3]
      c.beginPath()
      c.ellipse(X,Y,.9+(i%3)*.42,1.5+i%4,.45*sin(i+age*8),0,2*PI)
      c.fill()
    }
    c.restore()
  }
  function flicker(now) {
    const calm = effects.calm()
    if(level && !calm)frame=requestAnimationFrame(flicker)
    if(now-previous<32 && !calm && level) return
    previous=now
    const c=ctx, colors=palettes[level]
    c.setTransform(3,0,0,3,0,0)
    c.clearRect(0,0,100,100)
    const k=level/5
    const phase=calm || !level ? 0 : now*.001*(3+level*2.3)
    const x=50, y=77, w=9+6*k, h=(20+k*18)*(1+k*.16*sin(phase*1.6))
    if(level>0)halo(c,x,y-9,17+k*16,colors[1])
    if(!calm && level>1)embers(c,x,y-6,w*2,37+level*8,colors,level*4,phase*.14,1)
    const lean=sin(phase)*(.8+level)*.75
    for(const side of [-1,1]) {
      tongue(c,x+side*w*.6,y-2,w*.52,h*(.55+side*.14*sin(phase+1)),side*w*.42+lean,colors[0])
      if(level>=3)tongue(c,x+side*w*.72,y-5,w*.42,h*(.65+.22*cos(phase*1.7+side*2)),lean+side*5,colors[1])
    }
    tongue(c,x,y-3,w*.72,h,lean+2,colors[0])
    tongue(c,x-1,y,w*.78,h*.7,-lean,colors[1])
    tongue(c,x,y+1,w*.48,h*.47,lean*.8,colors[2])
    if(level>2)tongue(c,x+1,y+2,w*.27,h*.33,-lean*.54,'#fff')
  }
  function set(value) {
    cancelAnimationFrame(frame)
    level=value
    previous=-100
    flicker(performance.now())
  }
  function ignite(rect) {
    if (effects.calm()) return
    const power=level
    const colors=palettes[power]
    const w=rect.width, h=rect.height
    const canvas=document.createElement('canvas')
    canvas.setAttribute('aria-hidden','true')
    canvas.className='fx ignition'
    const W=w+112,H=h+174
    canvas.width=W*2
    canvas.height=H*2
    Object.assign(canvas.style,{left:rect.x-56+'px',top:rect.y-130+'px',width:W+'px',height:H+'px'})
    document.body.append(canvas)
    const c=canvas.getContext('2d')
    c.scale(2,2)
    c.translate(56,130)
    const start=performance.now()
    function draw(now) {
      const t=(now-start)/840
      if(!canvas.isConnected || t>=1 || effects.calm())return canvas.remove()
      c.clearRect(-56,-130,W,H)
      const strength=Math.max(0,Math.min(1,t*7,(.82-t)*2))
      const rise=h*Math.pow(Math.min(1,t*1.83),1.32)
      const height=Math.min(h*.54,32+power*10)*strength
      if(strength>.01){
        c.globalAlpha=strength
        c.shadowColor=colors[1]
        c.shadowBlur=18
        c.beginPath()
        c.roundRect(1,1,w-2,h-2,14)
        c.lineWidth=4
        c.strokeStyle=colors[2]
        c.stroke()
        c.shadowBlur=0
        const count=Math.max(10,Math.floor(w/10))
        // A moving front climbs from the bottom of the card to the top.
        for(let i=0;i<=count;i++){
          const a=i*13.81
          const x=9+(w-18)*i/count,y=h-rise+height*.13*cos(19*t+a)
          const size=height*(.72+.22*sin(a+22*t)+.22*cos(i+9*t))
          const bend=10*sin(17*t+i)*strength
          tongue(c,x,y,13*strength,size,bend,colors[0])
          tongue(c,x,y+2,10*strength,size*.72,-bend*.7,colors[1])
          tongue(c,x,y+2,6*strength,size*.45,bend*.5,colors[2])
        }
        for(const side of [0,w])for(let j=0;j<7;j++){
          const y=h-10-j*(h-20)/7
          tongue(c,side,y,8*strength,height*(.45+.17*sin(j+19*t)),8*sin(j+22*t),colors[1])
        }
      }
      embers(c,w/2,h-rise+14,w,116,colors,22+power*5,t,Math.min(1,(1-t)*4))
      requestAnimationFrame(draw)
    }
    draw(start)
  }
  document.getElementById('calm').addEventListener('change',()=>set(level))
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>set(level))
  return {set,ignite}
})()
