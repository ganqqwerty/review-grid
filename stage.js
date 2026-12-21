// An original polar bear, drawn in local joint coordinates on a 960 × 720 stage.
// Times are in seconds. Every pose, including the still at t=0, is deterministic.
const stage = (() => {
  const scenes = [
    {name:'The big flex', duration:3.6, description:'A polar bear flexes for photographers and splits his tank top.'},
    {name:'One more thing', duration:3.25, description:'A polar bear presents the bearPhone and calmly opens his arms as his keynote erupts behind him.'},
    {name:'Polar distortion', duration:4.1, description:'A polar bear plays his guitar with a drummer, then smashes it on stage.'},
    {name:'Big swell', duration:3.9, description:'A polar bear rides a giant wave, launches into the air and lands in the spray.'},
    {name:'Moonlit duel', duration:3.55, description:'Two swordsmen face off in the wind. The bear strikes in a flash and his rival falls.'},
    {name:'Awakening', duration:4.4, description:'A meditating polar bear rises above a Tibetan valley as a luminous bear spirit awakens.'}
  ]
  const backgrounds = ['stages','landscapes'].map(name=>{
    const img = new Image()
    img.src = 'media/'+name+'.png'
    return img
  })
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
    light.addColorStop(1,color.slice(0,7)+'00')
    oval(x,y,r,r,light)
  }
  function star(x,y,r,color,angle=0) {
    group(x,y,angle,r,r,()=>path('M0 -1 L.13 -.14 1 0 .13 .14 0 1 -.13 .14 -1 0 -.13 -.14 Z',color))
  }
  function bolt(x,y,size,col) {
    group(x,y,0,size,size,()=>path('M-2 -23H16L3 -4H16L-11 24L-5 4H-17Z',col))
  }

  // Rounded cheeks, a blue ear shadow and a little tuft recur in every role.
  function head(role, t, grin, tilt) {
    const gym=role===0, gig=role===2
    const blink = (role===5 && t<2.85) || (t>0 && abs(t-1.38)<.063) || (gym && t>2.12 && t<2.43)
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
        else if(role===5) {
          glow(s*45,0,33,'#fdb319')
          oval(s*45,0,10,14,'#fffedc','#ffc438',3)
        } else {
          oval(s*45,0,7.6,12,ink)
          oval(s*45-2,-5,2.7,3.5,'white')
        }
        const mood = gym ? 10*sin(t*4)+11 : gig || role===4 ? 15 : 5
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
      } else if(role===1) {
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
      if(role===0 || role===2) {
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
    group(191,226,0,1,1,()=>{
      glow(0,0,184,'#307effaa')
      // A pair of phones, front and back.
      for(const side of [-1,1])group(side*39,0,side*.13,1,1,()=>{
        box(-47,-93,94,186,18,'#23355c','#d4f5ff',4)
        if(side===1){
          const grad=c.createLinearGradient(0,-80,30,90)
          grad.addColorStop(0,'#142680')
          grad.addColorStop(.56,'#49dcff')
          grad.addColorStop(1,'#534ada')
          box(-42,-87,84,174,14,grad)
          box(-16,-82,32,8,4,'#060d28')
          group(0,27,0,.32,.32,()=>head(3,0,.9,-.05))
        }else{
          box(-43,-89,86,178,15,'#86c1f9')
          for(const y of [-68,-40])oval(-23,y,12,12,ink,snow,2)
          oval(3,-64,5,5,snow)
          oval(0,12,13,10,snow)
          for(let i=-1;i<=1;i++)oval(i*12,-2+abs(i)*3,4,6,snow)
        }
      })
      star(-83,-98,18,snow)
    })
    group(755,216,0,1,1,()=>{
      glow(0,0,145,'#4287ff66')
      c.fillStyle=snow
      c.font='bold 53px "DM Sans", sans-serif'
      c.textAlign='center'
      c.fillText('bearPhone',0,13)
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

  // The rider pumps down the face, carves up the lip and lands on bent knees.
  function surf(t) {
    const up=ease(t,1.1,2.05), down=ease(t,2.08,2.91)
    const air=up-down, land=ease(t,2.6,2.92)-ease(t,2.92,3.54)
    const crouch=ease(t,.23,.96)-ease(t,1.1,1.74)+land
    const x=490-154*sin(t*1.65)+49*sin(t*3.15)
    const y=544+40*sin(t*2.5)-83*air-12*land
    const bank=-.08-.37*sin(3.3*t-2.15)+.15*air
    for(let j=0;j<40;j++) {
      const phase=(t*.42+noise(j))%1
      const a=PI*(.09+phase*.8)
      const r=300+noise(j*47)*176
      const X=523-r*sin(a),Y=310-r*cos(a)*.75
      line(X,Y,X+cos(a)*87,Y-sin(a)*65,'#d5fffe66',2+j%4)
    }
    oval(x,603,224-air*110,22,'#063d6766')
    group(x,y,bank,.77,.77,()=>{
      // Thin ribbons of wake and droplets peel off the tail.
      if(air<.96)group(-130,0,0,1,1-air,()=>{
        for(let i=0;i<84;i++) {
          const u=(noise(i)+t*1.87)%1
          const X=-u*(225+noise(i+6)*390),Y=-4*u*(1-u)*(15+noise(i*7)*190)
          oval(X,Y,8+i%13,3+i%8,i%3?'#eefefde6':'#79eaff',null,0,.49-u*.45)
        }
        path('M30 5 Q-235 -37 -462 -164 Q-301 -4 -62 34Z','#edffff')
      })
      path('M-326 -18 Q-79 1 172 -26 Q260 -35 348 -73 Q304 58 -212 34Z','#ef563f',ink,7)
      path('M-326 -18 Q-90 -50 172 -45 Q256 -46 348 -73 Q230 43 -297 -1Z','#ffd548',ink,6)
      path('M-289 -17 L295 -52 Q-41 -1 -289 -17','#ff623e')
      group(0,-206+crouch*61,0,1,1,()=>{
        const feet=166-crouch*61
        for (const s of [-1,1])group(0,0,0,s,1,()=>{
          const knee=113+crouch*27, h=82-crouch*27
          segment(knee,h,120,feet,38,30,snow,ice)
          segment(45,32,knee,h,51,45,'#ff4e44','#c41f48')
          line(knee-33,h+28,knee+29,h-25,'#ffcb4a',9)
          oval(135,feet,55,23,snow,ink,6)
          for(let j=0;j<2;j++)line(161+j*13,feet-14,163+j*13,feet-5,blue,3)
        })
        group(-14,-48,-.11+.22*crouch-bank*.6,1,1,()=>{
          oval(0,-2,108,125,snow,ink,7)
          path('M-102 -9 Q-65 77 105 23 Q92 131 6 115Q-88 109 -102 -9Z',ice)
          path('M-106 52Q0 78 102 52L97 91Q0 111 -101 88Z','#ff5144',ink,5)
          path('M-90 65Q-8 86 95 66',null,'#ffdb4c',8)
          line(-14,94,0,76,ink,5)
          line(0,76,19,101,ink,5)
          arm(3,-1,[184,-20-49*air],[272,-12-96*air+36*sin(t*4)],0,true,-1.45)
          arm(3,1,[191,-72+68*crouch],[270-65*air,-116-48*air+143*crouch],0,true,1-air*.52)
          head(3,t,.68+.28*air,.09*sin(t*4))
          for(let i=-6;i<=6;i++) {
            oval(i*13,-31-abs(i)*7,11,11,i%2?'#ff4267':'#ffbc28',ink,2)
            oval(i*13,-31-abs(i)*7,4,4,'#fff5bb')
          }
        })
      })
    })
    for(let i=0;i<69;i++){
      const u=(noise(i)+t*1.3)%1,X=959-u*1100,Y=580+noise(i+16)*135
      line(X,Y,X+55+noise(i)*122,Y-18,'#d5ffff9c',2+i%7)
    }
    if(land>0)for(let i=0;i<105;i++) {
      const u=t-2.68-noise(i)*.27
      if(u<0)continue
      const X=x+(i%2?1:-1)*(129+u*noise(i+2)*605)
      const Y=624-u*(376+noise(i+7)*900)+1320*u*u
      oval(X,Y,4+i%11,7+i%17,i%3?'#fff':'#7ef6ff',null,0,i%2?.6:-.6)
    }
  }

  function katana(x,y,angle) {
    group(x,y,angle,1,1,()=>{
      path('M36 -8 Q249 -8 344 -39 Q319 -3 36 9Z','#fefeff',ink,4)
      path('M40 -1 Q242 -3 331 -32',null,'#aeb9cc',4)
      box(-65,-11,107,22,6,ink,snow,2)
      for(let i=-3;i<=1;i++)group(i*18,0,PI/4,1,1,()=>box(-5,-5,10,10,1,'#acb4c3'))
      oval(39,0,9,30,ink,'#a7b2c7',3)
    })
  }

  function swordsman(t,rival,rush,wind,fall) {
    const side=rival?-1:1
    const x=rival?746-467*rush-109*fall:221+427*rush
    const dip=wind*26+(rival?0:40*rush)
    oval(x,595,160,19,'#090b16ae')
    group(x,590-40*fall,0,side*.78,.78,()=>{
      group(0,0,-fall*PI*.485,1,1,()=>{
        const dark=rival?'#131521':'#343853'
        for(const s of [-1,1]){
          box(s*107-41,-32,100,37,14,ink,'#a9b5c2',4)
          line(s*107-29,-4,s*107+51,-4,snow,5)
        }
        path(`M-83 ${-197+dip} L-176 -36Q-114 -3 -12 -27L21 -93L48 -24L177 -33L94 ${-187+dip}Z`,dark,ink,7)
        for(let j=-2;j<=2;j++)line(j*26,-157+dip,j*56-17,-40,'#646988',4)
        group(8+wind*34,-251+dip,.13+wind*.21-rush*.19,1,1,()=>{
          const top=rival?'#343448':'#585e78'
          path('M-89 -86L-148 -52L-192 49L-94 85L-80 64L77 70L156 39L128 -61L76 -88Z',top,ink,7)
          path('M-74 -84L44 57L86 22L-34 -89Z','#c5cede',ink,5)
          path('M84 -90L-51 64L-88 43L45 -101Z',snow,ink,5)
          box(-104,38,210,43,4,ink,'#747b95',3)
          line(-99,58,87,58,'#aab3ce',5)
          if(rival){
            // The rival's straw hat blows loose before the fall.
            path('M-86 -183L-103 -256L-40 -207L49 -206L104 -254L83 -166Q90 -61 0 -69Q-90 -66 -86 -183Z',ink,'#858899',4)
            path('M-64 -157L-19 -146L-30 -136Z M61 -158L19 -146L26 -136Z',snow)
            path('M-48 -122L0 -109L44 -120L4 -85Z','#646982')
            const fly=ease(t,1.54,2.62)
            group(0,-179-fly*195,fly*3.8,1,1,()=>{
              path('M-143 16Q-38 -77 0 -85Q74 -50 147 18Q-10 27 -143 16Z','#999491',ink,6)
              for(let j=-4;j<5;j++)line(0,-78,j*30,12,'#565261',3)
              line(-139,12,140,15,'#f5eeda',6)
            })
          }else{
            head(4,t,0,-.05)
            path('M-95 -213Q-9 -237 97 -210L98 -184Q10 -203 -96 -187Z',ink)
            oval(0,-205,12,12,snow)
            path(`M-81 -207 Q-169 ${-194+sin(t*12)*38} -232 -236L-214 -211L-242 -191 Q-169 ${-160+sin(t*12)*31} -81 -195Z`,ink,'#83889a',3)
          }
          const draw=ease(t,1.16,1.48)
          const settle=ease(t,1.65,2.7)
          const handX=66+92*draw-29*settle,handY=14-87*draw+118*settle
          segment(-94,-31,-81,19,46,36,top,dark)
          segment(-81,19,handX-45,handY+11,34,28,top,dark)
          segment(104,-33,handX+6,handY,46,34,top,dark)
          if(!rival || t<1.56)katana(handX,handY,-.54-.79*wind+.4*draw+.51*settle)
          paw(handX-45,handY+11,0,false,.76)
          paw(handX,handY,0,false,.88)
        })
      })
    })
    if(rival && t>=1.56) {
      const f=ease(t,1.56,2.48)
      katana(163-69*f,326-159*sin(f*PI)+330*f,-1.54+7.92*f)
    }
  }

  function duel(t) {
    const wind=ease(t,.3,1.21)-ease(t,1.22,1.51)
    const rush=ease(t,1.19,1.61)
    const fall=ease(t,2.12,2.82)
    for(let i=0;i<58;i++) {
      const x=1080-((noise(i)+t*.53)%1)*1210,y=311+noise(i+61)*271
      line(x,y,x+73,y-10,'#ffffff54',2)
    }
    swordsman(t,true,rush,wind,fall)
    swordsman(t,false,rush,wind,0)
    for(let i=0;i<62;i++) {
      const x=(noise(i)+t*.46)%1*1100-70
      const y=720-noise(i+8)*356+23*sin(i*20+t*7)
      oval(x,y,10+i%10,2+i%4,i%3?'#0f1421':'#fff',null,0,sin(i+t*6))
    }
    // A single high-contrast slash conceals the crossing, followed by a long hold.
    const cut=ease(t,1.21,1.32)-ease(t,1.51,1.76)
    if(cut>0) {
      c.save()
      c.globalAlpha=cut
      box(0,0,960,720,0,'#040410')
      const blade=ease(t,1.23,1.49)
      group(-29,543,-.36,blade,1,()=>{
        path('M0 -6Q521 -49 1120 0 Q533 -8 0 11',snow)
        path('M70 43L1076 2L143 24Z','#bebed4')
        star(1030,0,180,snow)
      })
      c.restore()
    }
    if(t>2.61 && t<3.41) {
      const k=(t-2.61)/.8
      for(let i=0;i<39;i++)oval(430+cos(i)*k*300,611-92*sin(k*PI)*noise(i),37*(1-k),9,'#f4f3fc59')
    }
    box(0,0,960,34,0,'#070712')
    box(0,686,960,34,0,'#070712')
  }

  function aura(t,power) {
    c.save()
    c.globalAlpha=power
    glow(480,295,490,'#ffcd48')
    group(480,272,t*.26,1,1,()=>{
      for(let i=0;i<24;i++)group(0,0,i*PI/12,1,1,()=>{
        path('M0 -281Q-61 -204 0 -132Q61 -204 0 -281Z','#fffcd514','#ffe39c',2)
        line(0,-222,0,-263,snow,4)
        star(0,-292,10+4*sin(5*t+i),snow)
      })
      for(const r of [171,179,246,255])oval(0,0,r,r,null,'#fff9b7',3)
    })
    // A luminous second bear unfolds above the seated one.
    group(480,420-power*262,0,1.3+power*.14,1.3+power*.14,()=>{
      c.shadowBlur=25
      c.shadowColor='#ffda6f'
      for(const s of [-1,1])group(0,0,0,s,1,()=>{
        oval(78,-59,34,34,'#ffcf663d',snow,5)
        path('M49 87 Q129 82 121 133L200 77 Q224 68 215 39Q219 22 228 53 Q248 53 242 26 Q254 24 255 62 Q254 76 214 103Q173 201 97 184', '#fffbc02b',snow,4)
      })
      path('M-108 2 Q-90 -107 0 -89Q101 -96 108 10Q126 80 0 91Q-126 79 -108 2Z','#ffc26266',snow,5)
      for(const s of [-1,1]){
        path(`M${s*66} -18l${-s*28} 11`,null,snow,5)
        star(s*48,6,20,snow)
      }
      path('M-23 18 C-23 8 23 8 23 18Q0 48 -23 18 M-33 43Q-16 55 0 38Q16 55 33 43',null,snow,5)
    })
    c.restore()
  }

  function meditate(t) {
    const lift=ease(t,.44,2.19)
    const power=ease(t,1.87,2.95)
    const y=479-151*lift+sin(t*4)*10*lift+power*146
    oval(480,623,175-lift*69,26-lift*12,'#44264377')
    if(power) aura(t,power)
    for(let i=0;i<73;i++) {
      const u=(noise(i*13)+t*.32)%1
      const x=480+cos(i*18+u*1.8)*(178+noise(i)*217)
      const Y=655-u*(185+lift*460)
      star(x,Y,(1+lift*8)*sin(u*PI),'#fffaac',i+t)
    }
    const scale=1-.22*power
    group(480,y,0,scale,scale,()=>{
      const red='#a82c47',gold='#ffb327',shade='#76213e'
      oval(0,2,109,120,red,ink,6)
      path('M-110 -69Q-18 -107 97 -67Q33 -46 -90 76Z',gold,ink,5)
      path('M-92 49L56 -61',null,'#ffdb6a',8)
      for(const s of [-1,1])group(0,0,0,s,1,()=>{
        segment(87,-27,146,44,44,32,snow,ice)
        segment(146,44,207,28-lift*86,33,24,snow,ice)
        segment(22,84,139,75,56,48,red,shade)
        segment(149,76,-37,121,41,29,gold,'#e85624')
        oval(-52,124,41,25,snow,ink,5)
        paw(207,25-lift*86,.86,true,.85)
        if(lift) glow(210,5-lift*92,68*lift,'#fff292')
      })
      head(5,t,0,0)
      for(let i=-7;i<=7;i++)oval(i*12,-11-abs(i)*8,8,8,'#92472c',ink,3)
      oval(0,7,14,14,'#21cdba',ink,4)
      oval(0,7,4,4,snow)
    })
    const pulse=ease(t,2.8,2.93)-ease(t,2.93,3.39)
    if(pulse>0)glow(480,270,610*pulse,'#fffbe2')
  }

  const players = new WeakMap()
  function paintFrame(canvas,index,t=0) {
    canvas.style.filter=index===4?'grayscale(1)':'none'
    c=canvas.getContext('2d')
    c.setTransform(canvas.width/960,0,0,canvas.height/720,0,0)
    c.lineCap='round'
    c.lineJoin='round'
    const plates = backgrounds[Math.floor(index/3)]
    if (!plates.naturalWidth) return
    const panel=index%3
    const w=plates.naturalWidth/2, h=plates.naturalHeight/2
    c.drawImage(plates,(panel%2)*w+3,Math.floor(panel/2)*h+3,w-6,h-6,0,0,960,720)
    const ratio = canvas.clientWidth / (canvas.clientHeight || 1)
    // Compensate for tall tablets and wide phones without cutting off the paws.
    const stretch=Math.max(.84,Math.min(index===1 || index>=3 ? 1.06 : 1.32,(4/3)/ratio))
    group(480,0,0,stretch,1,()=>{
      c.translate(-480,0)
      ;[flex,keynote,rock,surf,duel,meditate][index](t)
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
      if(!backgrounds[Math.floor(index/3)].complete) {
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
