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

  function clear() {
    for (const animation of running) animation.cancel()
    document.querySelectorAll('.fx').forEach(el=>el.remove())
  }
  reduce.addEventListener('change',clear)
  document.querySelector('#calm').addEventListener('change',clear)
  return {clear,calm,animate,element,burst}
})()
