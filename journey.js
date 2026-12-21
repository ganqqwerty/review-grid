const $ = selector => document.querySelector(selector)
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>'
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon))

const demoWords = deck.concat(moreWords)
let words = demoWords
const keys = 'QWEASDZXC'
const grades = ['Again','Hard','Good','Easy']
const heat = [
  [0,'Streak'],[3,'Heating up'],[5,'On fire'],[9,'Blazing'],[15,'Blue flame']
]
const grid = $('#grid')
const answer = $('#answer')
const player = new Audio()
const touch = matchMedia('(hover:none)')
const historyStack = []
let hoverTimer, dealTimer, audioTarget
let waitingHover = null
let state = initial()
let keyboardFocus = false

let ankiDeck = null
let focusVersion = 0
let paused = null
const includeNew = $('#includeNew')
let busy = false
let blocked = false
let audioRequest = 0
let promptId = null
const picker = $('#ankiPicker')
const deckSelect = $('#ankiDeck')
const keyInput = $('#ankiKey')
const startButton = $('#ankiStart')
const statusText = $('#ankiStatus')

function escapeText(value) {
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}

function boardComplete() {
  return state.order.length > 0 && state.done.length === state.order.length
}

function setBusy(value, {savingGrade = false} = {}) {
  busy = value
  // Keep tracking the mouse over this board while Anki saves one grade.
  $('main').inert = value && !savingGrade
  $('.bar').inert = $('.rail').inert = $('header').inert = $('footer').inert = value
  answer.setAttribute('aria-busy',value)
}

function sessionMessage(title, detail, offerPractice = false) {
  paused = {title,detail,offerPractice}
  blocked = true
  $('#shuffle').disabled = true
  grid.inert = true
  answer.innerHTML = '<div class="complete"><h2></h2><p></p><button data-reload>Reload due cards</button></div>'
  $('#answer h2').textContent = title
  $('#answer p').textContent = detail
  if (offerPractice) {
    $('.complete').insertAdjacentHTML('beforeend','<button data-practice></button>')
    $('[data-practice]').textContent = words.length ? 'Keep practicing' : 'Practice this deck'
  }
  $('#announce').textContent = title + '. ' + detail
}

function startSession(name, batch) {
  ankiDeck = name
  document.body.classList.toggle('live',!!name)
  const title = name || 'German Essentials'
  $('#deckTitle').textContent = title
  $('#deckTitle').title = title
  document.title = 'Review Grid · ' + title
  grid.setAttribute('aria-label',title)
  $('#anki span').textContent = name ? 'Anki decks' : 'Connect Anki'
  paused = null
  historyStack.length = 0
  state = initial()
  words = name ? batch.cards : demoWords
  if (name) {
    state.order = words.map((_,id) => id)
    state.includeNew = includeNew.checked
  }
  blocked = grid.inert = false
  picker.close()
  resetView()
  if (name && !words.length) showEmpty(batch.due)
}

function showEmpty(due) {
  if (state.order.length && !boardComplete()) {
    state.order = []
    state.done = []
    state.active = state.last = null
    resetView()
  }
  if (due) sessionMessage('Grid complete', 'Open Anki to review the remaining cards with custom media or templates.',true)
  else sessionMessage('All caught up', 'No cards are due in this deck right now.',true)
}

function practiceOrder() {
  const unique = new Map()
  words.forEach((card,id) => unique.set(card.cardId,id))
  return shuffle([...unique.values()])
}

async function practice(restart = false) {
  if (busy) return
  if (!words.length) {
    setBusy(true)
    try {
      words = await anki.practiceDeck(ankiDeck)
    } catch (error) {
      sessionMessage('Could not load cards',error.message,true)
      return
    } finally {
      setBusy(false)
    }
    if (!words.length) {
      sessionMessage('No cards to practice','Choose a different deck in Anki decks.')
      return
    }
  }
  remember()
  if (restart) state = {...initial(), includeNew:state.includeNew}
  const ids = practiceOrder()
  if (boardComplete()) advance(ids.slice(0,9))
  else state.order = ids.slice(0,9)
  state.queue = ids.slice(9)
  state.practice = true
  state.repeats = []
  resetView(true)
}

async function loadBoard(restart = false) {
  if (busy) return
  stopHover()
  stopAudio()
  clearTimeout(dealTimer)
  stage.stop($('#backdrop'))
  setBusy(true)
  answer.innerHTML = '<div class="complete" role="status">Checking Anki…</div>'
  try {
    const nextBoard = !restart && boardComplete()
    const repeats = restart || state.practice ? [] : state.repeats.map(item => words[item.id])
    const batch = await anki.board(ankiDeck,state.includeNew,repeats)
    if (restart) {
      remember()
      state = {...initial(), includeNew:state.includeNew, order:[]}
    }
    state.practice = false
    state.repeats = state.repeats.slice(batch.repeated)
    if (!batch.cards.length) {
      if (restart) resetView()
      showEmpty(batch.due)
      return
    }
    const order = batch.cards.map(card => words.push(card) - 1)
    if (batch.repeated) shuffle(order)
    if (nextBoard) advance(order)
    else {
      state.order = order
      state.done = []
      state.active = state.last = null
    }
    resetView(nextBoard)
  } catch (error) {
    sessionMessage('Could not load cards',error.message)
  } finally {
    setBusy(false)
  }
}

let pickerRequest = 0
async function updatePicker() {
  const request = ++pickerRequest
  const name = deckSelect.value
  startButton.disabled = deckSelect.disabled = includeNew.disabled = true
  statusText.textContent = name ? 'Checking due cards…' : 'Connecting… Allow access in your browser and Anki if asked.'
  try {
    if (name) {
      const batch = await anki.board(name,includeNew.checked)
      if (request === pickerRequest && picker.open) startSession(name,batch)
      return
    }
    const names = await anki.connect(keyInput.value)
    if (!picker.open || request !== pickerRequest) return
    if (!names.length) throw new Error('Open an Anki profile with a deck.')
    deckSelect.replaceChildren(...names.map(name => new Option(name,name)))
    if (names.includes(ankiDeck)) deckSelect.value = ankiDeck
    deckSelect.parentElement.hidden = $('#newOption').hidden = false
    keyInput.parentElement.hidden = true
    includeNew.onchange()
  } catch (error) {
    if (request !== pickerRequest || !picker.open) return
    statusText.textContent = error.message
    startButton.textContent = 'Try again'
    if (/key|auth/i.test(error.message)) {
      keyInput.parentElement.hidden = false
      deckSelect.replaceChildren()
      deckSelect.parentElement.hidden = $('#newOption').hidden = true
      keyInput.focus()
    }
  } finally {
    if (request === pickerRequest) startButton.disabled = deckSelect.disabled = includeNew.disabled = false
  }
}

includeNew.onchange = () => {
  startButton.textContent = includeNew.checked ? 'Review due and new cards' : 'Review due cards'
  statusText.textContent = includeNew.checked
    ? 'Fill open spaces with new cards from this deck and its subdecks. This can exceed your daily limit.'
    : 'Review due cards from this deck and its subdecks. Each grade updates Anki immediately.'
}
$('#anki').onclick = () => {
  includeNew.checked = !!state.includeNew
  $('#newOption').hidden = true
  stopAudio()
  deckSelect.replaceChildren()
  deckSelect.parentElement.hidden = keyInput.parentElement.hidden = true
  $('#demo').hidden = !ankiDeck
  startButton.textContent = 'Connect'
  openDialog(picker)
  updatePicker()
}
$('#ankiForm').onsubmit = event => {
  event.preventDefault()
  if (!startButton.disabled) updatePicker()
}
$('#demo').onclick = () => {
  keyInput.value = ''
  anki.disconnect()
  startSession(null)
}

function initial() {
  const scenes = shuffle([...stage.scenes.keys()])
  return {
    scene:scenes.pop(), scenes, unlocked:[], previous:null,
    board:1, order:deck.map(c => c.id), active:null, last:null, done:[],
    streak:0, saved:[], repeats:[], queue:moreWords.map(c => c.id)
  }
}

function remember(review = null) {
  historyStack.push({state:structuredClone(state),review,promptId,paused})
  if (historyStack.length > 100) historyStack.shift()
}

function shuffle(items) {
  for (let i=items.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]] = [items[j],items[i]]
  }
  return items
}

// Normally mix up to three repeats into the next deal. If most words are
// waiting for another try, draw more due words to fill all nine positions.
function cycleOrder() {
  const {board, order, queue, repeats} = state
  const waiting = new Set(repeats.map(r => r.id))
  const size = order.length
  const slots = Math.max(3, size-queue.length)
  const due = repeats.filter(r => r.board <= board+1).slice(0,slots)
  const next = due.map(r => r.id)
  state.repeats = repeats.filter(r => !due.includes(r))
  queue.push(...shuffle([...order]).filter(id => !waiting.has(id)))
  while (next.length < size) next.push(queue.shift())
  if (due.length) shuffle(next)
  return next
}

function advance(next) {
  // Deal one of each scene per cycle, without back-to-back repeats.
  state.previous = state.scene
  if (!state.scenes.length) {
    state.scenes = shuffle([...stage.scenes.keys()])
    if (state.scenes.at(-1) === state.previous) state.scenes.unshift(state.scenes.pop())
  }
  state.scene = state.scenes.pop()
  state.board++
  state.order = next
  state.done = []
  state.active = state.last = null
}

function stopAudio() {
  audioRequest++
  player.pause()
  audioTarget?.classList.remove('playing')
  audioTarget = null
}
async function play(id, sentence = false, button = null) {
  if (id == null) return
  stopAudio()
  const request = audioRequest
  const file = sentence ? words[id].sentenceAudio : words[id].wordAudio
  if (ankiDeck && !file) return
  audioTarget = button || $(sentence ? '#sentence' : '#word')
  audioTarget?.classList.add('playing')
  try {
    if (ankiDeck) {
      const src = await anki.media(file)
      if (request !== audioRequest) return
      player.src = src
    } else {
      player.src = id < 9 ? 'media/'+(id+(sentence ? 9:0))+'.mp3'
        : 'media/words/'+id+(sentence?'s':'')+'.mp3'
    }
    await player.play()
  } catch {
    if (request === audioRequest) {
      stopAudio()
      $('#announce').textContent = 'Could not play audio.'
      if (promptId === id) $('#answer h2').textContent = 'Could not play audio'
    }
  }
}
player.onended = stopAudio

// Store only a small still for the fan, including when the original is a GIF.
function saveThumbnail(card, image) {
  if (card.thumbnail) return
  const canvas = document.createElement('canvas')
  canvas.width = 144
  canvas.height = 108
  const scale = Math.max(canvas.width/image.naturalWidth, canvas.height/image.naturalHeight)
  const w = image.naturalWidth*scale, h = image.naturalHeight*scale
  canvas.getContext('2d').drawImage(image,(canvas.width-w)/2,(canvas.height-h)/2,w,h)
  card.thumbnail = canvas.toDataURL('image/webp',.85)
}

function picture(id) {
  const {thumbnail, picture:n} = words[id]
  if (thumbnail) return `--image:url(${thumbnail});--x:50%;--y:50%;--size:100%`
  if (n == null) return ''
  if (n>=9) return landscape(n-8)
  return `--image:url(media/travel.png);--x:${n%3*50}%;--y:${Math.floor(n/3)*50}%;--size:300%`
}

// Give unillustrated cards a quiet paper back, keyed to their first letter.
function cardBack(id, kind, position='') {
  const card = words[id]
  const art = picture(id)
  const initial = card.word.trim().match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() || '·'
  const hue = [162,204,253,31,345][initial.codePointAt(0)%5]
  const paper = art ? '' : ' paper'
  const mark = card.audioFront ? icon('volume-2') : escapeText(initial)
  return `<span aria-hidden="true" class="${kind}${paper}" style="${art || '--hue:'+hue};${position}">${art || kind==='flight' ? '' : mark}</span>`
}

function landscape(index) {
  if (!index) return '--image:url(media/town.png);--x:50%;--y:50%;--size:100%'
  return `--image:url(media/journeys.png);--x:${(index-1)%2*100}%;--y:${Math.floor((index-1)/2)*100}%;--size:200%`
}

function makeGrid(deal = false) {
  stage.stop($('#backdrop'))
  grid.innerHTML = state.order.map((id,i)=>{
    const card = words[id]
    return `<div class="tile" data-id="${id}">
      <button class="face" aria-keyshortcuts="${keys[i]}" aria-label="${escapeText(card.word)}">
        <span class="number">${keys[i]}</span>
        ${state.practice || card.practice ? '<span class="practice">Practice</span>' : ''}
        <span class="term"><span lang="de">${escapeText(card.word)}</span><span class="gloss">${escapeText(card.meaning)}</span></span>
      </button>
      <div class="quick" aria-hidden="true">
        <button tabindex="-1" data-grade="again">${icon('rotate-ccw')} Again</button>
        <button tabindex="-1" data-grade="good">${icon('check')} Good</button>
      </div>
    </div>`
  }).join('')
  grid.insertAdjacentHTML('afterbegin','<canvas id="backdrop" role="img"></canvas>')
  stage.show($('#backdrop'),state.scene)
  for (const tile of grid.querySelectorAll('.tile')) {
    const id = +tile.dataset.id
    const i = state.order.indexOf(id)
    // A fresh deal under a resting mouse must not reveal the next answer.
    tile.addEventListener('pointermove', e => {
      if (blocked || e.pointerType !== 'mouse' || e.buttons || state.active === id ||
          state.done.includes(id) || hoverTimer || waitingHover === id || $('dialog[open]')) return
      const delay = $('#delay').valueAsNumber
      if (delay === 0) hoverAnswer(id)
      else hoverTimer = setTimeout(()=>hoverAnswer(id), delay)
    })
    tile.addEventListener('pointerleave', stopHover)
    tile.onclick = e => {
      if (busy || blocked || state.done.includes(id)) return
      const grade = e.target.closest('[data-grade]')?.dataset.grade
      if (grade && state.active === id) rate(grade)
      else reveal(id === state.active ? null : id, {fromMouse:e.pointerType === 'mouse'})
    }
    if (deal && !effects.calm()) {
      effects.animate(tile,[
        {transform:'translate(16%,38%) rotate(7deg) scale(.72)',opacity:0},
        {transform:'translateY(-3%) scale(1.015)',opacity:1,offset:.72},
        {transform:'none',opacity:1}
      ],245,i*27,false)
    }
  }
}

function hoverAnswer(id) {
  hoverTimer = null
  if (busy) waitingHover = id
  else reveal(id, {fromMouse:true})
}

function stopHover() {
  clearTimeout(hoverTimer)
  hoverTimer = null
  waitingHover = null
}

function reveal(id, {fromMouse = false} = {}) {
  stopHover()
  if (busy || blocked || id === undefined || boardComplete() || state.done.includes(id)) return
  stopAudio()
  state.last = null
  const showFront = !fromMouse && ankiDeck && id != null && promptId !== id && needsPrompt(id)
  promptId = showFront ? id : null
  state.active = showFront ? null : id
  renderCards()
  if (showFront) {
    $('#announce').textContent = words[id].word
    if (words[id].audioFront) play(id)
    return
  }
  if (id != null) {
    $('#announce').textContent = words[id].word + ', ' + words[id].meaning
    if ($('#autoplay').checked || (fromMouse && words[id].audioFront)) play(id)
  }
}

function needsPrompt(id) {
  const front = grid.querySelector('[data-id="'+id+'"] .term > span:first-child')
  return words[id].audioFront || words[id].frontImage || front.scrollHeight > front.clientHeight + 1
}

function loadImage(card,filename) {
  if (!filename) return
  const image = $('.ankiImage')
  image.onerror = () => {
    image.alt = 'Could not load this image from Anki.'
    image.hidden = false
  }
  image.onload = () => {
    image.hidden = false
    if (filename === card.image) saveThumbnail(card,image)
  }
  anki.media(filename).then(src => { image.src = src }).catch(image.onerror)
}

function renderCards() {
  for (const tile of grid.querySelectorAll('.tile')) {
    const id = +tile.dataset.id
    tile.classList.toggle('cleared',state.done.includes(id))
    tile.classList.toggle('selected',state.active === id)
    tile.classList.toggle('prompt',promptId === id)
    tile.querySelector('.face').setAttribute('aria-expanded',state.active === id)
  }
  if (promptId != null) {
    const card = words[promptId]
    answer.innerHTML = `<div class="ankiDetails">
      ${card.frontImage ? '<img class="ankiImage" hidden alt="Question">' : ''}
      <div class="headline"><h2>${escapeText(card.word)}</h2>
      ${card.audioFront ? '<button id="word" aria-label="Replay (R)">'+icon('volume-2')+'</button>' : ''}</div>
      </div><div class="grading ratings"><button class="continue" data-reveal>Show answer (Space)</button></div>`
    loadImage(card,card.frontImage)
    return
  }
  const id = state.active ?? state.last
  if (id == null) {
    let intro = touch.matches ? 'Tap a word to see its meaning. Choose a grade to uncover part of the picture.'
      : 'Hover over any word to reveal it. Click the left half for Again or the right half for Good.'
    if (state.practice) intro = 'These grades count toward your streak and collection. Reload to check Anki for due cards.'
    else if (ankiDeck) intro = 'Choose a card to review. Anki saves each scheduled grade.'
    let cover = ''
    if (state.previous != null) cover = '<div class="scene"><canvas id="previous" role="img"></canvas></div>'
    else if (!ankiDeck) cover = `<div class="scene" style="${picture(0)}"></div>`
    answer.innerHTML = `${cover}
      <div class="welcome"><h2>${state.practice ? 'Practice' : 'Start with an easy word'}</h2><p>${intro}</p>
      <div class="keymap"><span>${icon('keyboard')} Pick a card</span><span>${[...keys.slice(0,state.order.length)].map(k=>'<kbd>'+k+'</kbd>').join('')}</span></div></div>`
    if (state.previous != null) stage.show($('#previous'),state.previous)
    return
  }
  const card = words[id]
  const {word,ipa,meaning,definition,example,translation} = card
  const buttons = grades.map((grade,i)=>
    `<button data-grade="${grade.toLowerCase()}" aria-keyshortcuts="${i===2?'3 Space':i+1}">${grade}</button>`).join('')
  const controls = state.active !== null ? buttons :
    '<button class="continue" data-next>Reveal next card '+icon('arrow-right')+'</button>'
  if (ankiDeck) {
    answer.innerHTML = `
      <div class="ankiDetails">
        ${card.image ? '<img class="ankiImage" hidden alt="">' : ''}
        <div class="headline">
          <div><h2>${escapeText(word)}</h2><span class="ipa">${escapeText(ipa)}</span></div>
          ${card.wordAudio ? '<button id="word" aria-label="Play word (R)">'+icon('volume-2')+'</button>' : ''}
        </div>
        ${state.practice || card.practice ? '<p class="practiceNote">Practice · Grades stay in this session</p>' : ''}
        <h3>${escapeText(meaning)}</h3>
        <div class="example" ${example || card.sentenceAudio ? '' : 'hidden'}>
          ${escapeText(example)} ${card.sentenceAudio ? '<button id="sentence" aria-label="Play sentence (T)">'+icon('volume-2')+'</button>' : ''}
          <p>${escapeText(translation)}</p>
        </div>
        <p>${escapeText(definition)}</p>
      </div>
      <div class="grading ratings">${controls}</div>`
    loadImage(card,card.image)
    return
  }
  answer.innerHTML = `
    ${card.picture == null ? '' : `<div class="scene" role="img" aria-label="${meaning}" style="${picture(id)}"></div>`}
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
    <div class="grading ratings">${controls}</div>`
}

function scoreboard() {
  const {board,streak,saved,done} = state
  $('#round').textContent = 'Board '+board
  $('#count').textContent = done.length+' / '+state.order.length
  $('#meter').setAttribute('aria-valuemax',state.order.length)
  $('#meter').setAttribute('aria-valuenow',done.length)
  $('#meter').innerHTML = state.order.map((_,i)=>'<span class="'+(i<done.length?'filled':'')+'"></span>').join('')
  $('#undo').disabled = !historyStack.length
  $('#shuffle').disabled = state.order.length - done.length < 2
  const level = heat.findLastIndex(([n])=>streak>=n)
  fire.set(level)
  $('#streak').dataset.level = level
  $('#combo').textContent = streak || ''
  $('#heatName').textContent = heat[level][1]
  $('#streak').title = streak ? streak+' correct in a row' : 'Get three words right in a row to light the flame'
  $('#streak').setAttribute('aria-label',$('#streak').title)
  $('#total').textContent = saved.length
  $('#album').setAttribute('aria-label', 'Open collection, '+saved.length+' cards')
  const fan = $('#fan')
  // A new layer for each card. Compress older layers to keep the rail fixed.
  const shown = saved.slice(-45)
  const spread = Math.log(Math.max(shown.length,1)) / Math.log(45)
  fan.innerHTML = shown.map(({id},i) => {
    const offset = i / Math.max(shown.length-1, 1) * spread
    return cardBack(id,'mini',`--pos:${offset};--tilt:${(offset-.45)*16}deg`)
  }).join('')
  $('.slot').hidden = !!saved.length
}

function lightFlame() {
  if (effects.calm()) return
  effects.animate($('.flame'),[
    {transform:'scale(.75,1.1)'},{transform:'scale(1.4,1.27) rotate(-8deg)'},{transform:'scale(.96,1.08)'},{transform:'none'}
  ],360,0,false)
  if (heat.some(([n])=>state.streak===n)) {
    const rect = $('.flame').getBoundingClientRect()
    effects.burst(rect.left+rect.width/2,rect.top+rect.height/2,58,12,30)
  }
}

function collect(rect,id,delay) {
  if (effects.calm()) return
  const target = $('#fan').lastElementChild
  const dest = target.getBoundingClientRect()
  const card = effects.element('flying',rect.left,rect.top)
  card.style.width = rect.width+'px'
  card.style.height = rect.height+'px'
  card.innerHTML = `${cardBack(id,'flight')}<b>${icon('check')}</b>`
  const dx = dest.left+dest.width/2-rect.left-rect.width/2
  const dy = dest.top+dest.height/2-rect.top-rect.height/2
  const frames = Array.from({length:25},(_,i)=>{
    const t = i/24, u = t*t*(3-2*t), curve = 4*t*(1-t)
    const s = 1-(1-dest.width/rect.width)*(1-(1-t)**2)
    const y = dy*u-curve*Math.min(86,rect.top*.42)
    return {transform:`translate(${u*dx}px,${y}px) rotate(${7*t-13*curve}deg) scale(${s})`}
  })
  effects.animate(card,frames,445,delay)
  effects.animate(target,[{opacity:0},{opacity:1,transform:'scale(1.2)'},{opacity:1}],205,385+delay,false)
  effects.burst(dest.left+dest.width/2,dest.top+dest.height/2,40,8,398+delay)
}

function again(rect,id) {
  if (effects.calm()) return
  const ghost = effects.element('return drift',rect.left,rect.top)
  ghost.style.width = rect.width+'px'
  ghost.style.height = rect.height+'px'
  ghost.innerHTML = `<b lang="de">${escapeText(words[id].word)}</b><span>${escapeText(words[id].meaning)}</span>`
  effects.animate(ghost,[
    {opacity:1,transform:'none'},
    {opacity:.9,transform:'translate(6%, -15%) scale(.88) rotate(4deg)'},
    {opacity:0,transform:'translate(-10%, -80%) scale(.5) rotate(-12deg)'}
  ],485)
}

async function rate(grade) {
  const id = state.active
  if (busy || blocked || id == null || state.done.includes(id)) return
  stopHover()
  stopAudio()
  let review = null
  if (ankiDeck && !state.practice && !words[id].practice) {
    const ease = grades.findIndex(name => name.toLowerCase() === grade) + 1
    setBusy(true, {savingGrade:true})
    $('#announce').textContent = 'Saving grade in Anki…'
    try {
      const version = focusVersion
      const receipt = await anki.grade(ankiDeck,words[id],ease,state.includeNew)
      review = {...receipt,version}
    } catch (error) {
      stopHover()
      sessionMessage('Review paused',error.message)
      return
    } finally {
      setBusy(false)
    }
  }
  remember(review)
  const rect = grid.querySelector('[data-id="'+id+'"]').getBoundingClientRect()
  const correct = grade !== 'again'
  if (correct) {
    state.streak++
    state.saved.push({id,grade})
  } else {
    state.streak = 0
    state.repeats.push({id,board:state.board+1})
  }
  state.done.push(id)
  state.active = null
  state.last = id
  scoreboard()
  renderCards()
  if (correct) {
    const levelUp = heat.some(([n])=>state.streak===n)
    collect(rect,id,levelUp?255:0)
    if(levelUp)fire.ignite(rect)
    if (state.streak >= heat[1][0]) lightFlame()
  } else again(rect,id)
  $('#announce').textContent = words[id].word+', '+grade
  if (boardComplete()) finishBoard()
  else if (waitingHover != null) hoverAnswer(waitingHover)
}

function deal() {
  if (busy || blocked || !boardComplete() || $('dialog[open]')) return
  if (ankiDeck && !state.practice) return loadBoard()
  clearTimeout(dealTimer)
  effects.clear()
  advance(cycleOrder())
  makeGrid(true)
  scoreboard()
  renderCards()
  $('#announce').textContent = 'Board '+state.board
}

function finishBoard() {
  clearTimeout(dealTimer)
  if (!state.unlocked.includes(state.scene)) state.unlocked.push(state.scene)
  const title = stage.scenes[state.scene].name
  answer.innerHTML = `<div class="complete">${icon('sparkles')}<h2>${title}</h2>
    <button data-skip>Next board ${icon('arrow-right')}</button></div>`
  $('#announce').textContent = 'Scene unlocked. '+title
  // Let the last card leave before starting the performance.
  dealTimer = setTimeout(()=>{
    stage.show($('#backdrop'),state.scene,true,()=>{
      dealTimer = setTimeout(deal,effects.calm()?550:320)
    })
  }, effects.calm()?0:390)
}

function resetView(deal = false, prompt = null) {
  promptId = prompt
  paused = null
  blocked = grid.inert = false
  stopHover()
  stopAudio()
  clearTimeout(dealTimer)
  effects.clear()
  makeGrid(deal)
  scoreboard()
  renderCards()
  if (boardComplete()) finishBoard()
}

async function undo() {
  if (busy || !historyStack.length) return
  const entry = historyStack.at(-1)
  stopHover()
  stopAudio()
  clearTimeout(dealTimer)
  stage.stop($('#backdrop'))
  if (entry.review) {
    setBusy(true)
    try {
      await anki.undo(entry.review,() => entry.review.version === focusVersion)
    } catch (error) {
      sessionMessage('Undo paused',error.message)
      return
    } finally {
      setBusy(false)
    }
  }
  historyStack.pop()
  state = entry.state
  resetView(false,entry.promptId)
  if (entry.paused) {
    clearTimeout(dealTimer)
    sessionMessage(entry.paused.title,entry.paused.detail,entry.paused.offerPractice)
  }
}

function next() {
  if (boardComplete()) return
  if (promptId != null) return reveal(promptId)
  const pointed = grid.querySelector('.tile:hover:not(.cleared)')
  reveal(pointed ? +pointed.dataset.id : state.order.find(id=>!state.done.includes(id)))
}

$('#reload').onclick = () => loadBoard()
$('#restart').onclick = () => {
  if (state.practice) return practice(true)
  if (ankiDeck) return loadBoard(true)
  remember()
  state = initial()
  resetView()
}
$('#undo').onclick = undo
$('#shuffle').onclick = () => {
  remember()
  const remaining = state.order.filter(id=>!state.done.includes(id))
  const open = shuffle([...remaining])
  if (open.every((id,i)=>id===remaining[i])) open.push(open.shift())
  state.order = state.order.map(id=>state.done.includes(id)?id:open.shift())
  state.last = state.active = null
  resetView()
}

answer.onclick = e => {
  const button = e.target.closest('button')
  if (!button) return
  if (button.dataset.grade) rate(button.dataset.grade)
  if (button.hasAttribute('data-reload')) loadBoard()
  if (button.hasAttribute('data-practice')) practice()
  if (button.hasAttribute('data-reveal')) reveal(promptId)
  if (button.hasAttribute('data-next')) next()
  if (button.hasAttribute('data-skip')) deal()
  if (['word','sentence'].includes(button.id)) play(promptId ?? state.active ?? state.last,button.id==='sentence')
}

function showCollection(pictures) {
  stopAudio()
  $('#cardsTab').setAttribute('aria-pressed',!pictures)
  $('#picturesTab').setAttribute('aria-pressed',pictures)
  const items = pictures ? state.unlocked.map(index=>
    `<button class="reel" data-index="${index}"><canvas role="img"></canvas><span>${stage.scenes[index].name} ${icon('play')}</span></button>`)
    : [...state.saved].reverse().map(({id})=>{
      const card = words[id]
      const playable = !ankiDeck || card.wordAudio
      return `<button class="entry" data-audio="${id}" ${playable ? '' : 'disabled'}>
        ${cardBack(id,'thumb')}
        <span><strong>${escapeText(card.word)}</strong><small>${escapeText(card.meaning)}</small></span>
        ${playable ? icon('volume-2') : ''}</button>`
    })
  $('#contents').innerHTML = items.join('') || '<p>'+(pictures?'Finish a board to save its picture.':'Your first correct answer will start the deck.')+'</p>'
  for (const reel of document.querySelectorAll('.reel')) stage.show(reel.querySelector('canvas'),+reel.dataset.index)
  $('#contents').scrollTop = 0
}

function openDialog(dialog) {
  stopHover()
  clearTimeout(dealTimer)
  if (boardComplete()) stage.stop($('#backdrop'))
  dialog.showModal()
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = ()=>dialog.close()
  dialog.onclose = ()=>{
    stopAudio()
    if (dialog.id==='theater') stage.stop($('#screen'))
    if (!blocked && boardComplete() && !$('dialog[open]')) finishBoard()
  }
  dialog.onclick = e => {
    const r=dialog.getBoundingClientRect()
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close()
  }
}
$('#album').onclick = ()=>{showCollection(false);openDialog($('#collection'))}
$('#cardsTab').onclick = ()=>showCollection(false)
$('#picturesTab').onclick = ()=>showCollection(true)
$('#contents').onclick = e=>{
  const button = e.target.closest('button')
  if (button?.classList.contains('reel')) theater(+button.dataset.index)
  else if (button) play(+button.dataset.audio,false,button)
}
let previewIndex=0
function theater(index) {
  stopAudio()
  const dialog=$('#theater')
  if (!dialog.open) openDialog(dialog)
  previewIndex=index
  const choices = $('#collection').open ? state.unlocked : [...stage.scenes.keys()]
  $('#sceneList').innerHTML=choices.map(i=>
    `<button data-index="${i}" aria-pressed="${index===i}">${stage.scenes[i].name}</button>`).join('')
  stage.show($('#screen'),index,true)
  $('#replay').disabled=effects.calm()
  $('#replay').title=effects.calm()?'Reduced motion is on':'Play this scene again'
}
$('#previousDemos').onclick=()=>openDialog($('#demos'))
$('#previews').onclick=()=>theater(0)
$('#sceneList').onclick=e=>{
  const b=e.target.closest('button')
  if (b) theater(+b.dataset.index)
}
$('#replay').onclick=()=>theater(previewIndex)
$('#help').onclick = ()=>openDialog($('#guide'))
$('#settings').onclick = ()=>openDialog($('#options'))
document.addEventListener('pointerdown', ()=>{keyboardFocus=false})
document.addEventListener('keydown',e=>{
  if (e.key==='Tab') keyboardFocus = true
  if (busy || (blocked && e.key !== 'Backspace' && e.key !== '?') || $('dialog[open]') || e.metaKey || e.altKey || e.ctrlKey) return
  if (e.key===' ' && keyboardFocus && e.target.matches('button')) return
  if (e.repeat) {
    if (e.key===' ') e.preventDefault()
    return
  }
  const key = e.key.toUpperCase()
  const letter = key==='Y' && e.code==='KeyZ'?'Z':key
  if (key.length===1 && keys.includes(letter)) {
    const id = state.order[keys.indexOf(letter)]
    reveal(id===state.active?null:id)
  } else if (/^[1-4]$/.test(key)) rate(grades[Number(key)-1].toLowerCase())
  else if (key===' ' && boardComplete()) deal()
  else if (key===' ') state.active==null ? next() : rate('good')
  else if (key==='ESCAPE') reveal(null)
  else if (key==='BACKSPACE') undo()
  else if (key==='R' || key==='T') play(promptId ?? state.active ?? state.last,key==='T')
  else if (key==='?') openDialog($('#guide'))
  else return
  keyboardFocus = false
  e.preventDefault()
})
window.addEventListener('blur',() => {
  focusVersion++
  stopHover()
})
const delay = $('#delay'), delayMs = $('#delayMs')
delay.oninput = () => { delayMs.value = delay.value }
delayMs.oninput = () => {
  if (delayMs.value !== '') delay.value = delayMs.value
}
delayMs.onchange = () => { delayMs.value = delay.value }

$('#hintText').textContent = touch.matches ? 'Tap a card to reveal its answer.' : 'Hover to reveal. Click left for Again or right for Good.'
resetView()
