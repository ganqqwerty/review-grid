const $ = selector => document.querySelector(selector)
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>'
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon))

const grid = $('#grid')
const answer = $('#answer')
const options = $('#options')
const guide = $('#guide')
const mobile = matchMedia('(max-width: 760px)')
const hints = {
  click: ['mouse-pointer-click', 'Click any card to reveal its answer'],
  hover: ['hand', 'Hover to reveal. Click left for Again or right for Good.'],
  swipe: ['move-horizontal', 'Press to reveal. Slide left for Again or right for Good.']
}
const player = new Audio()
let order = deck.map(c => c.id)
let grades = {}
let historyStack = []
let active = location.hash === '#click' && !mobile.matches ? 0 : null
let last = null
let mode = 'click'
let hoverTimer
let drag = null
let audioTarget = null

function say(text) {
  $('#announce').textContent = text
}

function stopAudio() {
  player.pause()
  audioTarget?.classList.remove('playing')
  audioTarget = null
}
player.onended = stopAudio
player.onerror = () => {
  stopAudio()
  say('Audio unavailable')
}

function play(sentence = false) {
  const id = active ?? last
  if (id === null) return
  stopAudio()
  audioTarget = $(sentence ? '#sentence' : '#word')
  audioTarget?.classList.add('playing')
  player.src = '../media/' + (id + (sentence ? deck.length : 0)) + '.mp3'
  player.play().catch(error => {
    if (error.name !== 'AbortError') {
      stopAudio()
      say('Could not play audio. Press R to try again.')
    }
  })
}

const cardKeys = 'QWEASDZXC'
const ratings = {
  again: {key:'1', label:'Again', icon:'x'},
  hard:  {key:'2', label:'Hard', icon:'layers'},
  good:  {key:'3', label:'Good', icon:'check'},
  easy:  {key:'4', label:'Easy', icon:'star'}
}
const gradeKeys = new Map(Object.entries(ratings).map(([grade, value]) => [value.key, grade]))
const passed = grade => Boolean(grade) && grade !== 'again'

const games = {
  stack: {
    title: 'Stack the cards',
    info: 'Point at a word and press Space to reveal it. Press Space again for Good, or choose a grade from 1 to 4.',
    touch: 'Tap a word to reveal all four grades. Hold until the check appears and release for Good.',
    hint: 'Point and press Space to reveal. Press again for Good.'
  },
  pop: {
    title: 'Pop the cards',
    info: 'Press a card’s letter to see its answer. Press the same letter again for Good, or pick another grade.',
    touch: 'Tap a word to reveal its answer. Tap it again for Good, or choose a grade below.',
    hint: 'Press a card’s letter twice to reveal it and give it Good.'
  },
  puzzle: {
    title: 'Uncover the town',
    info: 'Open several cards. Use 1, 2 or 4 for the current card. Press Space or 3 to give all open cards Good.',
    touch: 'Open several cards. Choose Again, Hard or Easy for the current card. Good collects all open cards.',
    hint: 'Good applies to all open cards. Other grades apply to the current card.'
  }
}

function gradeButtons() {
  return Object.entries(ratings).map(([grade, {key, label}]) => {
    const group = grade === 'good' && pile.size > 1
    const text = group ? label + ' ×' + pile.size : label
    const shortcut = grade === 'good' ? key + ' Space' : key
    return `<button data-grade="${grade}" aria-keyshortcuts="${shortcut}" title="${text} (${shortcut.replace(' ', ' or ')})">${text}</button>`
  }).join('')
}

let holding = null
let pile = new Set()
let carried = new Set()
const isGame = () => Boolean(games[mode])
const tileFor = id => grid.querySelector('[data-id="' + id + '"]')
const touchOnly = matchMedia('(hover:none)')

function switchMode(next) {
  clearTimeout(hoverTimer)
  cancelDrag()
  releaseHold()
  effects.clear()
  pile.clear()
  if (grades[active]) active = null
  if (next === 'puzzle' && active !== null) pile.add(active)
  mode = next
  document.body.dataset.mode = next
  document.body.classList.toggle('game', isGame())
  document.querySelectorAll('nav button').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.mode === next)
  })
  const [name, hint] = next === 'hover' && touchOnly.matches
    ? ['hand', 'Tap to reveal. Hover needs a mouse or trackpad.']
    : hints[next] || ['mouse-pointer-2', touchOnly.matches ? games[next].touch : games[next].hint]
  $('#hint').innerHTML = icon(name) + '<span>' + hint + '</span>'
  $('#advance').closest('label').hidden = isGame()
  $('#delay').closest('label').hidden = next !== 'hover'
  stopAudio()
  draw()
}

function introduction() {
  const game = games[mode]
  const caption = touchOnly.matches ? game.touch : game.info
  answer.innerHTML = `<div class="intro">
    <div class="cover" aria-hidden="true">
      <div class="postcard"></div><div class="postcard"></div><div class="postcard"></div>
    </div>
    <div class="instructions"><h2>${game.title}</h2><p>${caption}</p></div>
    <div class="controls"><span><kbd>Esc</kbd> Hide</span><span><kbd>Backspace</kbd> Undo</span></div>
  </div>`
}

function choose(id) {
  if (id === undefined || carried.has(id) || (isGame() && grades[id])) return
  if (mode === 'pop' && active === id) return rate('good')
  if (mode === 'puzzle' && pile.has(id)) {
    pile.delete(id)
    const next = [...pile].at(-1)
    if (next === undefined) hide()
    else reveal(next, false)
    return
  }
  if (active === id) hide()
  else reveal(id)
}

// A quick tap exposes the answer safely. Holding arms release-to-collect.
function startHold(id, source) {
  if (holding || id == null || grades[id]) return
  if (active !== id) reveal(id)
  const tile = tileFor(id)
  holding = {id, source, tile, armed:false}
  tile.classList.add('holding')
  holding.timer = setTimeout(() => {
    holding.armed = true
    tile.classList.add('ready')
    tile.querySelector('.status').innerHTML = icon('check')
    $('.grading [data-grade=good]').textContent = 'Release ✓'
  }, 240)
}

function releaseHold(commit = false) {
  if (!holding) return
  const {tile, timer, armed, id} = holding
  holding = null
  clearTimeout(timer)
  tile.classList.remove('holding','ready')
  tile.querySelector('.status').innerHTML = icon('eye')
  $('.grading [data-grade=good]').textContent = 'Good'
  if (commit && armed && active === id) rate('good')
}

function stackPointerDown(e) {
  if (mode !== 'stack' || holding || e.button !== 0 || !e.isPrimary) return
  const tile = e.currentTarget
  if (grades[tile.dataset.id]) return
  tile.setPointerCapture(e.pointerId)
  startHold(+tile.dataset.id, e.pointerId)
}

function stackPointerUp(e) {
  if (holding?.source !== e.pointerId) return
  const {left, right, top, bottom} = holding.tile.getBoundingClientRect()
  const inside = e.clientX >= left && e.clientX <= right && e.clientY >= top && e.clientY <= bottom
  releaseHold(inside && e.type === 'pointerup')
}

function tileMarkup(id, index) {
  const {word, meaning} = deck[id]
  return `<div class="tile" data-id="${id}">
    <button class="face" aria-keyshortcuts="${cardKeys[index]}">
      <span class="number">${cardKeys[index]}</span>
      <span class="status"></span>
      <span class="term"><span lang="de">${word}</span><span class="gloss">${meaning}</span></span>
    </button>
    <button class="miss" data-grade="again" aria-label="Mark ${word} again">${icon('x')} Again</button>
    <div class="quick" aria-hidden="true">
      <button data-grade="again" tabindex="-1">${icon('x')} Again</button>
      <button data-grade="good" tabindex="-1">${icon('check')} Good</button>
    </div>
  </div>`
}

function makeGrid() {
  grid.innerHTML = order.map(tileMarkup).join('')
  grid.querySelectorAll('.tile').forEach(tile => {
    const id = +tile.dataset.id
    tile.addEventListener('pointerenter', e => {
      if (mode !== 'hover' || e.pointerType !== 'mouse' || drag || active === id || grades[id] || e.buttons) return
      clearTimeout(hoverTimer)
      hoverTimer = setTimeout(() => reveal(id), Number($('#delay').value))
    })
    tile.addEventListener('pointerleave', () => clearTimeout(hoverTimer))
    tile.addEventListener('pointerdown', stackPointerDown)
    for (const event of ['pointerup','pointercancel','lostpointercapture']) tile.addEventListener(event, stackPointerUp)
    tile.addEventListener('pointerdown', beginDrag)
    tile.addEventListener('pointermove', moveDrag)
    tile.addEventListener('pointerup', finishDrag)
    tile.addEventListener('lostpointercapture', cancelDrag)
    tile.addEventListener('pointercancel', cancelDrag)
    tile.addEventListener('click', e => {
      if ((mode === 'swipe' || mode === 'stack') && e.detail) return
      const grade = e.target.closest('[data-grade]')?.dataset.grade
      if (grade && (active === id || pile.has(id))) {
        active = id
        rate(grade)
      } else choose(id)
    })
  })
}

function draw() {
  const round = order.filter(id => !carried.has(id))
  const done = round.filter(id => grades[id]).length
  const collected = order.filter(id => passed(grades[id])).length
  $('#caught').textContent = collected
  $('#collector').setAttribute('aria-label', collected + ' cards collected')
  grid.classList.toggle('solved', collected === order.length)
  $('#count').innerHTML = `<strong>${done}</strong> / ${round.length} ${carried.size ? 'retried' : 'reviewed'}`
  $('#meter').innerHTML = round.map((id,i) => `<span class="${i < done ? 'filled' : ''}"></span>`).join('')
  $('#undo').disabled = !historyStack.length
  $('#shuffle').disabled = order.length < 2
  for (const tile of grid.children) {
    const id = +tile.dataset.id
    const selected = id === active || pile.has(id)
    const grade = grades[id]
    tile.className = 'tile' + (selected ? ' selected' : '') + (grade ? ' ' + grade : '')
    tile.classList.toggle('passed', passed(grade))
    tile.classList.toggle('current', id === active)
    const face = tile.querySelector('.face')
    face.disabled = carried.has(id) || (isGame() && Boolean(grade))
    face.setAttribute('aria-expanded', selected)
    face.setAttribute('aria-label', deck[id].word + (grade ? ', ' + ratings[grade].label : ''))
    tile.querySelector('.status').innerHTML = grade ? icon(ratings[grade].icon) : selected ? icon('eye') : ''
  }
  if (done === round.length && active === null) return results()
  const id = active ?? last
  if (id === null) {
    if (isGame()) return introduction()
    answer.innerHTML = `<div class="empty">
      <div class="stack">${icon('layers-2')}</div>
      <h2>Pick a card</h2>
      <p>Choose any word to see its meaning and hear it in German.</p>
      <button class="primary" data-action="next">Reveal next card ${icon('arrow-right')}</button></div>`
    return
  }
  const {word, ipa, meaning, definition, example, translation} = deck[id]
  const x = (id % 3) * 50, y = Math.floor(id / 3) * 50
  answer.innerHTML = `
    <div class="scene" role="img" aria-label="${meaning}" style="--x:${x}%;--y:${y}%"></div>
    <div class="details">
      <div class="headline">
        <div><h2 lang="de">${word}</h2><span class="ipa">/${ipa}/</span></div>
        <button id="word" aria-label="Play word" title="Play word (R)">${icon('volume-2')}</button>
      </div>
      <div class="meaning"><h3>${meaning}</h3><p>${definition}</p></div>
      <div class="example">
        <div lang="de">${example} <button id="sentence" title="Play sentence (T)" aria-label="Play sentence">${icon('volume-2')}</button></div>
        <p>${translation}</p>
      </div>
    </div>
    <div class="grading${active !== null ? ' ratings' : ''}">
      ${active !== null ? gradeButtons() : `
        <span class="receipt ${grades[id]}">${icon(ratings[grades[id]].icon)} ${ratings[grades[id]].label}</span>
        <button class="primary" data-action="next">Next card ${icon('arrow-right')}</button>`}
    </div>`
}

function results() {
  const total = order.length - carried.size
  const missed = order.filter(id => !carried.has(id) && grades[id] === 'again').length
  const breakdown = Object.entries(ratings).map(([grade, {label}]) => {
    const count = order.filter(id => !carried.has(id) && grades[id] === grade).length
    return `<span class="${grade}">${label}<strong>${count}</strong></span>`
  }).join('')
  const message = missed === 0
    ? (mode === 'puzzle' ? 'You uncovered the whole town!' : 'You collected every card!')
    : total === 1 ? 'Try this card once more.' : `You knew ${total - missed} of ${total} cards.`
  answer.innerHTML = `<div class="empty">
    <div class="stack">${icon('circle-check')}</div>
    <h2>${mode === 'puzzle' && missed === 0 ? 'Picture complete' : 'Round complete'}</h2>
    <p>${message}</p>
    <div class="breakdown">${breakdown}</div>
    ${missed ? `<button class="primary" data-action="retry">${icon('rotate-ccw')} Review ${missed} again</button>` : ''}
    <button class="${missed ? 'secondary' : 'primary'}" data-action="restart">Restart all cards</button>
  </div>`
  say('Round complete. ' + message)
}

function reveal(id, pronounce = true) {
  clearTimeout(hoverTimer)
  stopAudio()
  active = id
  if (mode === 'puzzle') pile.add(id)
  last = null
  draw()
  say(deck[id].word + ', ' + deck[id].meaning)
  if (pronounce && $('#autoplay').checked) play()
}

function hide() {
  releaseHold()
  pile.clear()
  clearTimeout(hoverTimer)
  stopAudio()
  active = last = null
  draw()
}

function nextCard(from = active) {
  const start = order.indexOf(from)
  for (let n = 1; n <= order.length; ++n) {
    const id = order[(start + n) % order.length]
    if (!grades[id]) return reveal(id)
  }
  hide()
}

function remember() {
  historyStack.push({order: [...order], grades: {...grades}, active, last, pile:new Set(pile), carried:new Set(carried)})
}

function rate(grade) {
  if (active === null) return
  cancelDrag()
  releaseHold()
  clearTimeout(hoverTimer)
  stopAudio()
  remember()
  const ids = mode === 'puzzle' && grade === 'good' ? [...pile] : [active]
  const id = active
  const perfect = order.every(item => ids.includes(item) || passed(grades[item]))
  for (const [index, item] of ids.entries()) {
    if (passed(grade) && !passed(grades[item])) {
      effects.reward(tileFor(item), mode, index, perfect ? ids.length : 0)
    }
    grades[item] = grade
    pile.delete(item)
  }
  last = id
  active = null
  say(ids.length > 1 ? ids.length + ' cards collected' : deck[id].word + ', ' + ratings[grade].label)
  if (pile.size) reveal([...pile].at(-1), false)
  else if (!isGame() && $('#advance').checked) nextCard(id)
  else draw()
}

function cancelInput() {
  cancelDrag()
  releaseHold()
  clearTimeout(hoverTimer)
  stopAudio()
  effects.clear()
}

function undo() {
  if (!historyStack.length) return
  cancelInput()
  ;({order, grades, active, last, pile, carried} = historyStack.pop())
  if (mode !== 'puzzle') pile.clear()
  if (isGame() && grades[active]) active = null
  if (mode === 'puzzle' && active !== null) pile.add(active)
  makeGrid()
  draw()
  say('Undone')
}

function startRound(retry = false) {
  cancelInput()
  remember()
  if (retry && isGame()) {
    // Protect every solved position while the learner retries the other cards.
    carried = new Set(order.filter(id => passed(grades[id])))
    grades = Object.fromEntries([...carried].map(id => [id, grades[id]]))
  } else {
    carried.clear()
    order = retry ? order.filter(id => grades[id] === 'again') : deck.map(c => c.id)
    grades = {}
  }
  makeGrid()
  hide()
}

function shuffle() {
  cancelInput()
  remember()
  for (let i = order.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (order.every((id, i) => historyStack.at(-1).order[i] === id)) order.push(order.shift())
  makeGrid()
  hide()
  say('Cards shuffled')
}

// A stationary press reveals only. The user can return to neutral before releasing.
function beginDrag(e) {
  if (mode !== 'swipe' || carried.has(+e.currentTarget.dataset.id) || drag || e.button !== 0 || !e.isPrimary) return
  const tile = e.currentTarget
  const id = +tile.dataset.id
  if (active !== id) reveal(id)
  drag = {tile, pointer: e.pointerId, x: e.clientX, threshold: Math.min(50, tile.offsetWidth * .24)}
  tile.setPointerCapture(e.pointerId)
  tile.classList.add('dragging')
}

function moveDrag(e) {
  if (e.pointerId !== drag?.pointer) return
  const dx = e.clientX - drag.x
  const grade = Math.abs(dx) < drag.threshold ? '' : dx < 0 ? 'again' : 'good'
  drag.tile.style.setProperty('--dx', Math.min(30, Math.max(-30, dx * .4)) + 'px')
  document.body.dataset.pending = grade
  drag.grade = grade
}

function cancelDrag(e) {
  if (!drag || (e?.pointerId != null && e.pointerId !== drag.pointer)) return
  const {tile, pointer} = drag
  drag = null
  tile.classList.remove('dragging')
  tile.style.removeProperty('--dx')
  delete document.body.dataset.pending
  if (tile.hasPointerCapture(pointer)) tile.releasePointerCapture(pointer)
}

function finishDrag(e) {
  if (e.pointerId !== drag?.pointer) return
  moveDrag(e)
  const grade = drag.grade
  cancelDrag()
  if (grade) rate(grade)
}

answer.addEventListener('click', e => {
  const button = e.target.closest('button')
  if (!button) return
  if (button.id === 'word' || button.id === 'sentence') play(button.id === 'sentence')
  if (button.dataset.grade) rate(button.dataset.grade)
  if (button.dataset.action === 'next') nextCard(last)
  if (button.dataset.action === 'restart') startRound()
  if (button.dataset.action === 'retry') startRound(true)
})

function openDialog(dialog) {
  clearTimeout(hoverTimer)
  cancelDrag()
  releaseHold()
  dialog.showModal()
}
for (const dialog of [guide, options]) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.onclick = e => {
    const {left, right, top, bottom} = dialog.getBoundingClientRect()
    if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) dialog.close()
  }
}
$('nav').onclick = e => {
  const button = e.target.closest('button')
  if (button) {
    switchMode(button.dataset.mode)
    history.replaceState(null, '', '#' + mode)
  }
}
$('#undo').onclick = undo
$('#restart').onclick = () => startRound()
$('#shuffle').onclick = shuffle
$('#settings').onclick = () => openDialog(options)
$('#help').onclick = () => openDialog(guide)
window.addEventListener('blur', () => {
  releaseHold()
  clearTimeout(hoverTimer)
  cancelDrag()
})

// Keep native Space activation when the user tabs between controls.
let keyboardFocus = false
document.addEventListener('pointerdown', () => { keyboardFocus = false })
document.addEventListener('keydown', e => {
  if (e.key === 'Tab') keyboardFocus = true
  if (options.open || guide.open || e.altKey || e.metaKey || e.ctrlKey) return
  const key = e.key.toLowerCase()
  if (key === ' ' && keyboardFocus && e.target.matches('button')) return
  if (e.repeat) {
    if (key === ' ' || key.startsWith('arrow')) e.preventDefault()
    return
  }
  const letter = key === 'y' && e.code === 'KeyZ' ? 'Z' : key.toUpperCase()
  if (gradeKeys.has(key)) rate(gradeKeys.get(key))
  else if (key === ' ') {
    if (active !== null) rate('good')
    else {
      const pointed = grid.querySelector('.tile:hover:not(.passed,.again)')
      if (pointed) reveal(+pointed.dataset.id)
      else nextCard(last)
    }
  } else if (key === 'escape') {
    cancelDrag()
    hide()
  } else if (key === 'backspace') undo()
  else if (key === 'r' || key === 't') play(key === 't')
  else if (holding || drag) return
  else if (key.length === 1 && cardKeys.includes(letter)) choose(order[cardKeys.indexOf(letter)])
  else if (key === '?') openDialog(guide)
  else return
  keyboardFocus = false
  e.preventDefault()
})

function linkedMode() {
  const name = location.hash.slice(1)
  return [...document.querySelectorAll('nav button')].some(b => b.dataset.mode === name) ? name : 'stack'
}
window.addEventListener('hashchange', () => switchMode(linkedMode()))
makeGrid()
switchMode(linkedMode())
