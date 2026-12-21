// An original polar bear, drawn in local joint coordinates on a 960 × 720 stage.
// Times are in seconds. Every pose, including the still at t=0, is deterministic.
const stage = (() => {
  const scenes = [
    {name:'The big flex', duration:3.6, description:'A polar bear flexes for photographers and splits his tank top.'},
    {name:'One more thing', duration:3.25, description:'A polar bear calmly opens his arms as his keynote erupts behind him.'},
    {name:'Polar distortion', duration:4.1, description:'A polar bear plays his guitar with a drummer, then smashes it on stage.'}
  ]
  const plates = new Image()
  plates.src = 'media/stages.png'
  const ink='#191d39', snow='#fffdf0', ice='#bfdef3', blue='#7998ce', pink='#ff788c'
  const {PI, sin, cos, abs} = Math
  const clamp = x=>Math.max(0,Math.min(1,x))
  const mix = (a,b,k)=>a+(b-a)*k
  function ease(t,a,b) {
    const u=clamp((t-a)/(b-a))
    return u*u*(3-2*u)
  }
  const noise = i => (sin(i*153.41+38.4)*46215.39 % 1 + 1)%1
  let c
  function group(x,y,angle,sx,sy,draw) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(sx,sy)
    draw()
    c.restore()
  }
  function paint(fill,stroke,w) {
    if (fill) { c.fillStyle=fill; c.fill() }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=w; c.stroke() }
  }
  function oval(x,y,rx,ry,fill,stroke=null,w=5,angle=0) {
    c.beginPath()
    c.ellipse(x,y,rx,ry,angle,0,2*PI)
    paint(fill,stroke,w)
  }
  function box(x,y,w,h,r,fill,stroke=null,line=5) {
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    paint(fill,stroke,line)
  }
  function path(d,fill,stroke=null,w=5) {
    const p = new Path2D(d)
    if (fill) {c.fillStyle=fill;c.fill(p)}
    if (stroke) {c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function line(x1,y1,x2,y2,color,width) {
    c.beginPath()
    c.moveTo(x1,y1)
    c.lineTo(x2,y2)
    paint(null,color,width)
  }
  function glow(x,y,r,color) {
    const light=c.createRadialGradient(x,y,0,x,y,r)
    light.addColorStop(0,color)
    light.addColorStop(1,'transparent')
    oval(x,y,r,r,light)
  }
  function star(x,y,r,color,angle=0) {
    group(x,y,angle,r,r,()=>path('M0 -1 L.13 -.14 1 0 .13 .14 0 1 -.13 .14 -1 0 -.13 -.14 Z',color))
  }
  function bolt(x,y,size,col) {
    group(x,y,0,size,size,()=>path('M-2 -23H16L3 -4H16L-11 24L-5 4H-17Z',col))
  }

  // Rounded cheeks, a blue ear shadow and a little tuft recur in all three roles.
  function head(role, t, grin, tilt) {
    const gym=role===0, gig=role===2
    const blink = (t>0 && abs(t-1.38)<.063) || (gym && t>2.12 && t<2.43)
    group(0,-158,tilt,1,1,()=>{
      for (const s of [-1,1]) {
        oval(s*78,-61,31,33,ice,ink,6)
        oval(s*79,-61,18,19,'#7977a0',ink,4)
        oval(s*81,-56,13,13,'#ed9a9c')
      }
      path('M-94 -3 Q-93 -80 -30 -91 L-39 -99 Q-16 -99 -4 -93 L5 -105 16 -93 Q87 -90 95 -13 L104 6 98 8 Q113 32 94 53 Q67 84 0 84 Q-59 84 -92 57 Q-110 41 -103 9 L-110 7Z',snow,ink,6)
      path('M-102 6 Q-92 50 -44 54 Q50 76 100 22 Q99 73 15 80 Q-99 85 -102 23Z',ice)
      for(const s of [-1,1]) {
        oval(s*67,20,17,8,'#ffc8b0')
        if (blink) path(`M${s*56} 6 l${-s*20} -3`,null,ink,6)
        else {
          oval(s*45,0,7.6,12,ink)
          oval(s*45-2,-5,2.7,3.5,'white')
        }
        const mood = gym ? 10*sin(t*4)+11 : gig?15:5
        line(s*59,-26,s*34,-26+mood,ink,7)
      }
      oval(0,32,52,38,'#eef1eb')
      if (grin>.15) {
        group(0,30,0,1,grin,()=>{
          path('M-29 0Q0 8 29 0Q23 38 0 37Q-24 35 -29 0Z','#482341',ink,4)
          path('M-16 25Q-7 13 16 23Q3 42 -16 25Z',pink)
          path('M-23 3 Q0 8 24 3 L18 12 Q0 17 -19 11Z',snow)
        })
      } else path('M-25 34 Q-7 45 0 33 Q16 44 32 28',null,ink,4.5)
      line(0,21,0,32,ink,4)
      path('M-28 8 C-29 -8 31 -10 28 8 C24 30 -20 34 -28 8Z',ink)
      oval(-8,4,10,3.7,'#5c6f89',null,0,-.12)
      if (gym || gig) {
        const red=gym?'#ec3733':'#fd334f'
        path('M-95 -53Q-3 -77 94 -53L98 -33Q2 -53 -97 -32Z',red,ink,4)
        path('M-94 -46Q0 -68 94 -46',null,gym?'#ffd755':'#ff9393',5)
        if (gig) {
          path('M-86 -43Q-129 -76 -161 -55L-130 -46L-160 -23Q-118 -24 -86 -43Z',red,ink,4)
          bolt(4,-52,.55,'#fff2bc')
        }
      } else {
        // Headset, round glasses and blue reflections.
        for (const s of [-1,1]) {
          oval(47*s,0,32,29,'#63bdff21',ink,4)
          line(47*s-20,-11,47*s-11,-19,'white',3)
          line(80*s,-8,96*s,-16,ink,4)
        }
        line(-14,-3,14,-3,ink,4)
        path('M98 -6 Q125 43 59 44',null,ink,5)
        oval(59,44,12,7,ink)
      }
    })
  }

  function leg(side,role) {
    group(0,0,0,side,1,()=>{
      const cloth=role===1?'#3864a9':role===0?ice:'#313053'
      path('M9 93L77 92L104 205L31 205L10 151Z',cloth,ink,6)
      path('M75 118L98 202L78 202L56 120Z',role===0?blue:'#191e405e')
      if (role===0) {
        path('M0 67 L92 62 L110 151 L17 158 L0 126Z','#243974',ink,6)
        line(84,93,97,148,'#f94838',10)
        line(19,148,102,141,'#f7bd47',5)
      } else {
        line(76,114,93,190,'#ffffff40',3)
        box(28,181,77,23,4,role===1?'#7599d0':'#474660',ink,4)
      }
      path('M31 201L99 197Q147 199 141 232L26 235Z',role===1?snow:'#ec384e',ink,6)
      box(24,224,119,15,7,snow,ink,5)
      line(87,205,99,217,snow,5)
      line(74,205,85,217,snow,5)
    })
  }

  function torso(role,tear) {
    if(role===0) {
      const body='M-94 -76Q-143 -62 -127 -1L-90 90Q0 114 90 90L127 -1Q143 -62 94 -76L0 -106Z'
      path(body,snow,ink,6)
      path('M-123 -32 Q-120 8 -65 10 L-51 93L-86 87Z M124 -32 Q120 8 65 10L51 93L86 87Z',ice)
      path('M-109 -14 Q-67 17 0 -7 Q76 18 110 -14 M0 -46V-9 M0 22V81 M-40 36 Q-28 41 -15 38 M40 36 Q28 41 15 38 M-40 62 Q-28 67 -15 64 M40 62 Q28 67 15 64',null,'#8ba5c9',4)
      for (const s of [-1,1]) group(0,0,0,s,1,()=>{
        // Split along a jagged center seam and pull both halves away.
        const a=tear*83, b=tear*116
        path(`M${b} -39 L84 -92 L113 -68 Q88 -11 110 38 L94 91 L${a} 91 L${a-3} 57 L${a+11*tear} 47 L${a-5} 23 L${b} 3 L${b-8} -14 Z`,'#e13136',null)
        path(`M${b} -39L84 -92 L113 -68 Q88 -11 110 38L94 91`,null,ink,5)
        if(tear>0) path(`M${b} -39L${b-8} -14L${b} 3L${a-5} 23L${a+11*tear} 47L${a-3} 57L${a} 91`,null,ink,3)
        line(104,-64,98,-30,'#fb7a49',4)
      })
      if(tear<.1) {
        oval(0,14,37,37,'#ffc541',ink,5)
        bolt(0,14,1.25,ink)
      }
      box(-91,76,182,30,8,'#312641',ink,5)
      box(-28,71,56,40,7,'#ffc449',ink,5)
      star(0,91,17,snow)
    } else {
      path('M-88 -87 Q-130 -77 -122 -21 L-95 89 Q0 107 95 89 L122 -21 Q130 -77 88 -87 Q0 -110 -88 -87Z',role===1?'#191d30':'#302447',ink,7)
      path('M-111 -43Q-68 -13 -84 70L-46 87L-91 84Z',role===1?'#293354':'#633764')
      if(role===1) {
        path('M-55 56Q-4 75 63 48M-59 71Q-9 83 15 76',null,'#323857',4)
        path('M-98 -63 Q-114 -58 -116 -31',null,'#5b78af',5)
      } else {
        path('M-64 -80L0 -10L61 -80L87 -61L50 -41L67 -22L0 41L-68 -22L-52 -41L-87 -61Z','#503762',ink,5)
        for(const s of [-1,1]) for(let j=0;j<5;j++)oval(s*(70-j*8),-56+j*13,4,4,'#fcd266')
        path('M-79 -83L95 46',null,'#110f28',22)
        path('M-79 -83L95 46',null,'#d59549',4)
      }
      box(-63,-111,126,43,15,role===1?'#22263d':'#bc2247',ink,5)
    }
  }

  // Draw each arm along the shoulder-elbow and elbow-wrist axes.
  function segment(x,y,X,Y,r1,r2,fill,shade,flex=0) {
    const length=Math.hypot(X-x,Y-y)
    group(x,y,Math.atan2(Y-y,X-x),1,1,()=>{
      const shape=`M0 ${-r1} Q${length*.47} ${-r1-flex} ${length} ${-r2} C${length+1.27*r2} ${-r2} ${length+1.27*r2} ${r2} ${length} ${r2} Q${length*.55} ${r2+flex*.44} 0 ${r1} C${-r1*1.25} ${r1} ${-r1*1.25} ${-r1} 0 ${-r1}Z`
      path(shape,fill,ink,6)
      path(`M${-r1*.82} 3 Q${length*.27} ${r1*.65} ${length+r2*.78} 1 Q${length+1.03*r2} ${r2*1.02} ${length} ${r2-3} Q${length*.55} ${r2+flex*.43-4} 0 ${r1-3} Q${-r1*.85} ${r1-3} ${-r1*.82} 3Z`,shade)
    })
  }
  function paw(x,y,angle,open,scale=1) {
    group(x,y,angle,scale,scale,()=>{
      oval(0,0,34,open?42:34,snow,ink,5)
      if(open) {
        oval(0,8,19,16,'#536189')
        for(let i=-1;i<=1;i++) oval(16*i,-22+5*abs(i),6,8,'#536189')
      } else {
        path('M-30 12Q-8 27 29 11Q21 32 0 31Q-19 31 -30 12Z',ice)
        for(let i=-1;i<=1;i++)line(13*i,-29,13*i,-19,'#7288ae',3)
      }
      oval(-25,7,13,18,snow,ink,4,-.6)
    })
  }
  function arm(role,side,elbow,wrist,flex=0,open=false,angle=0) {
    const shirt=role===1
    const size=role===0?1.2:.91
    const fill=shirt?'#2c3151':snow,shade=shirt?'#171b34':ice
    group(0,0,0,side,1,()=>{
      const [x,y]=elbow, [u,v]=wrist
      segment(99,-48,x,y,39*size,29*size,fill,shade,flex)
      if(role===0) {
        oval(103,-52,43,42,snow)
        path('M79 -78Q129 -115 153 -59',null,ink,5)
        path('M109 -33Q131 -36 134 -51',null,'#8daac6',4)
      }
      segment(x,y,u,v,31*size,22*size,fill,shade,9)
      if(role!==1) {
        group(u,v,Math.atan2(v-y,u-x),1,1,()=>{
          box(-45,-28*size,26,56*size,6,role===0?'#e43b37':'#292441',ink,4)
          if(role===0)line(-32,-28,-32,28,'#ffca57',6)
          else for(let i=-1;i<=1;i++)oval(-33,i*16,4,4,'#f3cc64')
        })
      }
      paw(u,v,angle,open,size)
    })
  }

  function fragments(t,x,y,color,n,force) {
    if(t<=0||t>1.45)return
    for(let i=0;i<n;i++){
      const side=i%2?1:-1
      const dx=side*(35+force*noise(i+3)*t),dy=-force*(.36+noise(i+17)*.8)*t+530*t*t
      group(x+dx,y+dy,i+t*10*side,1,1,()=>{
        path('M-26 5L-5 -6L14 -5L28 -14L18 6L5 3L-4 10Z',color,ink,2)
      })
    }
  }

  function photographers(t) {
    for(const side of [-1,1]) for(let i=0;i<3;i++){
      const x=480+side*(421-i*123), y=537+i*65+sin(t*4+i*5)*6
      group(x,y,-side*.12,side,1,()=>{
        oval(0,99,95,94,'#272345',ink,6)
        oval(7,5,55,57,'#422d49',ink,5)
        path('M-49 -25 Q-30 -78 32 -43L18 -34L42 -29L-5 -4Z','#72506b')
        oval(57,10,12,18,'#df8263',ink,4)
        group(-38,-25,-.15,1,1,()=>{
          for(const s of [-1,1]) {
            segment(8*s,85,43*s,7,16,12,'#e99b70','#bf6356')
            oval(40*s,6,17,19,'#ffc48e',ink,4)
          }
          box(-38,-22,76,50,7,'#363552',ink,5)
          box(-20,-36,40,16,4,'#514863',ink,4)
          box(-22,-59,44,27,4,'#ffeed0',ink,5)
          oval(0,1,21,21,'#1f2346','#807890',4)
          oval(0,1,13,13,'#4d77b0',ink,3)
          oval(-5,-4,5,5,snow)
          const pulse = Math.max(0,...[.28,1.37,2.57].map(time=>1-abs(t-time-i*.23-(side===1?.11:0))/.15))
          if(pulse>0){
            glow(0,-49,130*pulse,'#ffefbc')
            star(0,-49,83*pulse,'#fffefc')
            star(0,-49,53*pulse,'#fff9e8',.8)
          }
        })
      })
    }
  }

  function flex(t) {
    const dip = ease(t,1.46,1.9)-ease(t,2.02,2.39)
    const lift = ease(t,2.01,2.45)
    const tear = ease(t,2.33,2.56)
    const left = ease(t,.08,.47)-ease(t,1.3,1.82)
    const right = ease(t,.75,1.17)-ease(t,1.34,1.84)
    const bounce = Math.sin((t-2.33)*21)*Math.exp(-6*Math.max(t-2.33,0))*tear
    group(480,375,0,1,1,()=>{
      oval(0,235,208,28,'#34204873')
      leg(-1,0);leg(1,0)
      group(0,dip*19-5*lift,-.075*(left-right),1+.06*lift+bounce*.04,1,()=>{
        torso(0,tear)
        for(const side of [-1,1]) {
          const amount = (side===-1?left:right)+lift
          arm(0,side,[192+42*amount,39-98*amount+22*dip],
            [127+75*amount-80*dip,73-256*amount+12*dip+9*bounce],26+44*amount,false,-.25+amount*.67)
        }
        head(0,t,.95*(Math.max(left,right)*.85+tear),.14*(left-right)+.04*bounce)
        fragments(t-2.36,0,-16,'#f4413e',12,420)
      })
    })
    photographers(t)
  }

  function explosion(x,y,t,size) {
    if(t<=0)return
    const growth = (1-Math.exp(-t*6))*size
    group(x,y-55*t,0,growth,growth,()=>{
      glow(0,0,490,'#ff9639')
      for(let i=0;i<34;i++){
        const a=i*2.4,r=100+noise(i)*220
        group(0,0,a,1,1,()=>path(`M80 -12L${r} 0L80 12Z`,i%2?'#ffb342':'#ff692b'))
      }
      for(let layer=0;layer<5;layer++){
        const color=['#442b51','#932f38','#f75b21','#ffad2e','#fff4a7'][layer]
        const rBase=175-layer*32
        oval(0,0,rBase,rBase,color)
        for(let j=0;j<17;j++){
          const a=j*2*PI/17+layer*.25+.13*t
          const d=(rBase+26*noise(j))* (.92+.06*sin(7*t+j))
          const r=(.38+.26*noise(j+layer*3))*rBase
          oval(cos(a)*d,sin(a)*d,r,r,color)
        }
      }
    })
    for(let i=0;i<60;i++) {
      const a=noise(i)*PI*2, v=140+noise(i*3)*420
      const X=x+cos(a)*v*t,Y=y+(sin(a)-.7)*v*t+280*t*t
      line(X,Y,X-12*cos(a),Y-12*sin(a),'#ffe382',2+noise(i)*5)
    }
  }

  function keynote(t) {
    const lift=ease(t,.6,1.54)
    const nod=ease(t,.05,.35)-ease(t,.36,.65)
    // A suspended crystalline cube on the product screen.
    for (const side of [-1,1])group(480+side*288,238,0,1,1,()=>{
      glow(0,0,124,'#538dff99')
      path('M0 -55L51 -27L51 29L0 57L-51 29L-51 -27Z','#2d93df','#b6f6ff',4)
      path('M0 -55L51 -27L0 2L-51 -27Z','#a9fcff')
      path('M0 2L51 -27V29L0 57Z','#2442a2')
      path('M-51 -27L0 2L51 -27M0 2V57',null,'#e5ffff',3)
      star(-32,-37,18,snow)
    })
    explosion(254,365,t-1.13,.91)
    explosion(726,389,t-1.28,.96)
    explosion(465,323,t-1.53,.82)
    group(480,384,0,1,1,()=>{
      oval(0,232,190,24,'#0c103398')
      leg(-1,1);leg(1,1)
      torso(1,0)
      for(const s of [-1,1]){
        const presenter=s===-1?1:0
        arm(1,s,[147+lift*57,43-61*lift],[mix(125,292,lift),mix(123-presenter*125,-113,lift)-6*sin(3*t)],0,lift>.43,1.21*lift)
      }
      head(1,t,0,nod*.12-lift*.06)
    })
    for(let i=0;i<14;i++){
      const x=i*76-10,y=669+32*noise(i+34)
      oval(x,y+69,80,70,'#090f27')
      oval(x,y,41,52,'#090f27','#293254',3)
    }
  }

  function drums(t) {
    const play=sin(t*22)
    group(691,346,0,.84,.84,()=>{
      oval(0,54,104,121,'#252550',ink,6)
      group(0,abs(play)*11,.1*play,1,1,()=>{
        // A round-eared brown bear on drums.
        for(const side of [-1,1])oval(side*67,-88,31,31,'#985276',ink,6)
        oval(0,-36,90,83,'#be704d',ink,6)
        oval(0,-2,43,34,'#ffd496')
        oval(0,-17,18,12,ink)
        path('M-15 4Q0 19 16 4',null,ink,5)
        line(-83,-56,83,-56,ink,9)
        for(const s of [-1,1]) {
          box(s*42-33,-64,66,40,16,ink)
          line(s*42-15,-41,s*42,-56,'#58bee1',5)
          box(s*90-11,-64,24,57,10,'#e8425b',ink,5)
        }
      })
      for (const s of [-1,1]) {
        const y=8+play*s*40
        line(s*63,24,s*119,y,'#29254b',35)
        line(s*119,y,s*(153+play*s*40),y-76+play*s*45,ink,12)
        line(s*119,y,s*(153+play*s*40),y-76+play*s*45,'#ffd789',6)
        oval(s*119,y,24,23,'#c87d52',ink,5)
        const cy= s===1 ? -3:-70
        line(s*177,cy,s*177,286,'#aeb8d9',8)
        oval(s*177,cy,86,11,'#ffc342',ink,4,s*.15+play*.13)
        box(s*92-48,71,96,75,8,'#d52853',ink,5)
        oval(s*92,71,49,14,'#fff1bd',ink,4)
        line(s*92-36,81,s*92-36,140,'#ffce77',4)
      }
      oval(0,185,111,111,'#53679a',ink,8)
      oval(0,185,97,97,'#191833','#ffcc54',6)
      bolt(0,185,2.95,'#ffbf42')
    })
  }

  function guitarBody() {
    path('M-85 -52Q-60 -92 -10 -65Q44 -38 76 -78Q106 -86 89 -58Q53 -25 103 -17L103 19Q59 17 74 52Q92 76 62 64Q38 35 -15 69Q-84 106 -106 42Q-116 12 -86 -6Q-119 -33 -85 -52Z','#f53142',ink,7)
    path('M-102 21 Q-63 79 0 46L51 29Q32 30 -11 61Q-89 105 -102 21Z','#972049')
    path('M-72 -49Q-56 -66 -22 -52L25 -34L6 -3L34 40L-64 23Z','#fff4cb',ink,4)
    for (const x of [-48,-12,24])box(x,-20,15,40,3,ink)
    for (const x of [-65,-41])oval(x,42,7,7,'#ffc748',ink,3)
    line(-87,-33,-67,-56,'#ff9c75',6)
  }
  function guitarNeck(broken) {
    box(61,-17,221,34,4,'#603853',ink,5)
    for(let x=76;x<270;x+=16)line(x,-16,x,16,'#cbaba5',2)
    for(let x=100;x<270;x+=48)oval(x,0,4,4,'#fff9bd')
    path('M267 -17L339 -28L348 -5L280 20L267 17Z','#ff3546',ink,5)
    for(let j=0;j<6;j++){
      const x=278+j*11
      line(x,-21-j*1.5,x,-34-j*1.5,ink,4)
      oval(x,-34-j*1.5,5,6,'#ffcc63',ink,2)
      line(broken?65:-52,-8+3*j,274,-8+3*j,'#fee8c9',1.4)
    }
    if (broken)path('M70 -14L44 -16L58 -3L31 0L57 6L46 17L70 14Z','#f7b267',ink,3)
  }

  function fans(t) {
    for(let i=0;i<10;i++) {
      const x=i*108-9,y=648+sin(t*8+i*2)*12+noise(i)*45
      group(x,y,.09*sin(t*7+i),1,1,()=>{
        const hair=['#572353','#232249','#903252','#402752'][i%4]
        oval(0,46,58,87,hair,ink,6)
        oval(0,0,42,50,'#fc9787',ink,5)
        for (const side of [-1,1]) {
          const X=side*(61+19*sin(t*6+i)), Y=-45-32*cos(t*8+i)
          line(side*40,80,X,Y,ink,29)
          line(side*40,80,X,Y,'#ffac8e',19)
          oval(X,Y,15,20,'#ffac8e',ink,4)
          for(const j of [-1,1])line(X+j*8,Y,X+j*14,Y-27,'#ffac8e',7)
          line(X-10,Y+18,X+10,Y+18,i%2?'#24e8f0':'#f32b92',8)
        }
        path('M-54 68 Q-41 24 -47 0Q-49 -59 0 -56Q52 -52 48 7L58 75L18 63L5 78L-30 64Z',hair,ink,5)
        path('M-39 -7Q-28 -57 15 -46',null,'#ff82af',5)
      })
    }
    for(let i=0;i<5;i++){
      const u=t-(.69+i*.51)
      if(u<=0 || u>1.56)continue
      const side=i%2?1:-1
      const x=480+side*(392-(210+i*25)*u)
      const y=661-(1140+i*57)*u+899*u*u
      group(x,y,side*(u*6+i),.87+.1*sin(u*5),.87,()=>{
        path('M-51 -22Q0 -9 51 -22L47 -2Q20 -2 12 28H-12Q-20 -1 -47 -2Z',i%2?'#ff569d':'#ffd8ef',ink,4)
        path('M-46 -14Q0 -2 46 -14',null,'#fff8ef',4)
        path('M-2 -7L-12 -12L-10 -2L0 -7L10 -13L12 -2Z','#d11e69')
      })
    }
  }

  function rock(t) {
    const lift=ease(t,1.28,2.15), swing=ease(t,2.15,2.69), after=Math.max(0,t-2.69)
    const hit=ease(t,2.57,2.69)-ease(t,2.69,3.16)
    const play=sin(t*17)*(1-lift)
    drums(t)
    group(367,390+25*hit+play*5,0,1,1,()=>{
      oval(0,231,193,35,'#291b4ca0')
      leg(-1,2);leg(1,2)
      torso(2,0)
      head(2,t,.7+.24*sin(t*6),.14*play-.2*lift+.4*swing)
      // Pivot about the fretting paw. The neck stays in the paw after impact.
      const angle=-.34+.04*play+1.02*lift-2.22*swing+.5*ease(t,2.7,3.55)
      const gripX=122-167*lift+180*swing, gripY=-6-162*lift+145*swing-67*ease(t,2.7,3.4)
      const coord = (d,h=0)=>[gripX+d*cos(angle)-h*sin(angle),gripY+d*sin(angle)+h*cos(angle)]
      const [x,y]=coord(-178)
      if(!after)group(x,y,angle,1,1,guitarBody)
      else {
        const dt=Math.min(after,.84)
        group(130+dt*310,160-280*dt+412*dt*dt,-1.54+dt*5,1,1,guitarBody)
        group(132,191,0,1,1,()=>fragments(after,0,0,'#ff3546',14,495))
        if(after<.35) {
          const r=1-after/.35
          glow(143,196,280*r,'#ffdc44')
          star(143,196,182*r,'#fff997',.4)
          star(143,196,165*r,snow,-.4)
        }
      }
      group(x,y,angle,1,1,()=>guitarNeck(!!after))
      const [pickX,pickY] = coord(-185+118*lift,26*play)
      const end=ease(t,2.63,3.28)
      arm(2,-1,[171+lift*14,-8-73*lift+77*swing],
        [mix(-pickX,206,end),mix(pickY,-188,end)],0,false,.2)
      arm(2,1,[194-60*lift+64*swing,39-122*lift+94*swing],[gripX,gripY],0,false,angle+.75)
    })
    fans(t)
  }

  const players = new WeakMap()
  function paintFrame(canvas,index,t=0) {
    c=canvas.getContext('2d')
    c.setTransform(canvas.width/960,0,0,canvas.height/720,0,0)
    c.lineCap='round'
    c.lineJoin='round'
    if (!plates.naturalWidth) return
    const w=plates.naturalWidth/2, h=plates.naturalHeight/2
    c.drawImage(plates,(index%2)*w+3,Math.floor(index/2)*h+3,w-6,h-6,0,0,960,720)
    const ratio = canvas.clientWidth / (canvas.clientHeight || 1)
    // Compensate for tall tablets and wide phones without cutting off the paws.
    const stretch=Math.max(.84,Math.min(1.32,(4/3)/ratio))
    group(480,0,0,stretch,1,()=>{
      c.translate(-480,0)
      ;[flex,keynote,rock][index](t)
    })
  }
  function stop(canvas) {
    if(!canvas)return
    cancelAnimationFrame(players.get(canvas))
    players.delete(canvas)
  }
  function show(canvas,index,play=false,done) {
    stop(canvas)
    canvas.width=1440
    canvas.height=1080
    canvas.setAttribute('aria-label',scenes[index].description)
    let start
    const tick=now=>{
      if(!canvas.isConnected) return stop(canvas)
      if(!plates.complete) {
        players.set(canvas,requestAnimationFrame(tick))
        return
      }
      start ??= now
      const t=play && !effects.calm() ? Math.min(scenes[index].duration,(now-start)/1000) : 0
      paintFrame(canvas,index,t)
      if(play && !effects.calm() && t<scenes[index].duration) players.set(canvas,requestAnimationFrame(tick))
      else {
        players.delete(canvas)
        if(done)done()
      }
    }
    tick(performance.now())
  }
  return {scenes,show,stop,paintFrame}
})()
