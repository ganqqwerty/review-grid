// The review state updates immediately. Only temporary, inert copies move.
const effects = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const running = new Set()
  const calm = () => reduce.matches || document.querySelector('#calm').checked

  function animate(node, frames, duration, delay = 0, temporary = true) {
    const animation = node.animate(frames, {duration, delay, fill:'backwards', easing:'linear'})
    running.add(animation)
    const clear = () => {
      running.delete(animation)
      if (temporary) node.remove()
    }
    animation.onfinish = animation.oncancel = clear
  }

  function element(kind, x, y) {
    const el = document.createElement('div')
    el.className = 'fx ' + kind
    el.style.left = x + 'px'
    el.style.top = y + 'px'
    el.setAttribute('aria-hidden', 'true')
    document.body.append(el)
    return el
  }

  function burst(x, y, radius, count, delay) {
    const colors = ['#8c6bff','#ffb536','#31c59c','#f079aa','#4ab6fb']
    for (let i=0; i<count; i++) {
      const a = (i + Math.random() * .42) * 2 * Math.PI / count
      const range = radius * (.65 + Math.random() * .45)
      const bit = element('spark', x, y)
      bit.style.color = colors[i%colors.length]
      bit.classList.add(['glint','dot','dash'][i%3])
      const frames = Array.from({length:16}, (_,n) => {
        const t = n / 15
        const r = range * (1 - (1 - t) ** 2.6)
        const dx = Math.cos(a) * r
        const dy = Math.sin(a) * r + radius * .55 * t * t
        const scale = Math.min(1, t * 9, 2.2 * (1-t))
        return {transform:`translate(${dx}px,${dy}px) rotate(${a+t*3}rad) scale(${scale})`}
      })
      animate(bit, frames, 390 + Math.random() * 170, delay)
    }
  }

  function fly(card, x, y, width) {
    const pack = document.querySelector('.pack')
    const rect = pack.getBoundingClientRect()
    const dx = rect.left + rect.width/2 - x
    const dy = rect.top + rect.height/2 - y
    const tilt = dx > 0 ? 1 : -1
    const frames = Array.from({length:26}, (_,i) => {
      const t = i / 25
      const u = t*t*(3-2*t)
      const tx = dx*u + 4*t*(1-t)*tilt*42
      const ty = dy*u - 4*t*(1-t)*Math.min(95, y/4)
      const scale = 1 - (1-rect.width/width) * (1 - (1-t)**2)
      const rotation = tilt * (19*Math.sin(t*Math.PI) - 5*t)
      return {transform:`translate(${tx}px,${ty}px) rotate(${rotation}deg) scale(${scale})`}
    })
    animate(card, frames, 470)
    animate(pack, [{transform:'scale(1)'},{transform:'scale(.8,1.1)'},{transform:'scale(1.3,.85)'},{transform:'scale(.96,1.08)'},{transform:'scale(1)'}], 290, 400, false)
    burst(x+dx,y+dy,42,10,420)
  }

  function reward(tile, mode, index, total) {
    if (calm() || !tile || !tile.animate) return
    const {left, top, width, height} = tile.getBoundingClientRect()
    const x = left + width/2, y = top + height/2
    const delay = index * 62
    const card = element('prize ' + mode, left, top)
    card.style.width = width+'px'
    card.style.height = height+'px'
    card.innerHTML = '<span>' + tile.querySelector('.term [lang]').textContent + '</span>' + icon('check')
    if (mode === 'stack') {
      fly(card, x, y, width)
    } else if (mode === 'pop') {
      animate(card, [
        {transform:'scale(1)', offset:0},
        {transform:'scale(.92,1.04)', offset:.2},
        {transform:'scale(1.07,1.06)', offset:.45},
        {transform:'scale(.08) rotate(7deg)', opacity:1, offset:.86},
        {transform:'scale(0)',opacity:0}
      ], 275)
      const ring = element('ring',x,y)
      ring.style.width = height + 'px'
      animate(ring,[{transform:'scale(.04)',opacity:1},{transform:'scale(1.4)',opacity:0}],340,185)
      burst(x,y,Math.min(width*.59,135),18,175)
    } else if (mode === 'puzzle') {
      animate(card, [
        {transform:'perspective(650px) rotateY(0deg)', background:'#efecff',color:'#563bd2'},
        {transform:'perspective(650px) rotateY(-12deg) scale(1.02)', offset:.25},
        {transform:'perspective(650px) rotateY(88deg) scale(.75)',opacity:1,offset:.85},
        {transform:'perspective(650px) rotateY(92deg) scale(.72)',opacity:0}
      ], 360, delay)
      burst(x,y,Math.min(93,height*.55),8,225+delay)
    } else {
      card.remove()
      burst(x,y,Math.min(width*.45,85),9,0)
    }
    if (total && index === total-1) {
      const board = document.querySelector('#grid').getBoundingClientRect()
      for (const pos of [.18,.5,.82]) {
        burst(board.left + board.width*pos,board.top+board.height*.42,Math.min(178,board.width*.24),18,delay+475+pos*180)
      }
    }
  }
  function clear() {
    for (const animation of running) animation.cancel()
    document.querySelectorAll('.fx').forEach(el=>el.remove())
  }
  reduce.addEventListener('change',clear)
  document.querySelector('#calm').addEventListener('change',clear)
  return {reward,clear,calm,animate,element,burst}
})()
