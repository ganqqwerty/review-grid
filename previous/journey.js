const $ = selector => document.querySelector(selector)
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>'
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon))

const words = deck.concat(moreWords)
const keys = 'QWEASDZXC'
const grades = ['Again','Hard','Good','Easy']
const boards = ['Riverside town','Alpine railway','North Sea coast','Winter market','Autumn castle']
const heat = [
  [0,'Streak'],[1,'Spark'],[3,'Heating up'],[5,'On fire'],[9,'Blazing'],[15,'Blue flame']
]
const choices = {
  fade: 'Fade clears the tile. The word returns in two boards.',
  drift: 'Drift floats the word away. It returns on the next board.',
  echo: 'Echo leaves a brief hint. The word returns in two boards.'
}
const grid = $('#grid')
const answer = $('#answer')
const player = new Audio()
const touch = matchMedia('(hover:none)')
const historyStack = []
let variant = Object.hasOwn(choices, location.hash.slice(1)) ? location.hash.slice(1) : 'fade'
let hoverTimer, dealTimer, hintTimer, audioTarget
let state = initial()
let keyboardFocus = false

function initial() {
  return {
    board:1, order:deck.map(c => c.id), active:null, last:null, done:[],
    streak:0, saved:[], repeats:[], queue:moreWords.map(c => c.id)
  }
}

function remember() {
  historyStack.push(structuredClone(state))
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
function advance() {
  const {board, order, queue, repeats} = state
  const waiting = new Set(repeats.map(r => r.id))
  const slots = Math.max(3, 9-queue.length)
  const due = repeats.filter(r => r.board <= board+1).slice(0,slots)
  const next = due.map(r => r.id)
  state.repeats = repeats.filter(r => !due.includes(r))
  queue.push(...shuffle([...order]).filter(id => !waiting.has(id)))
  while (next.length < 9) next.push(queue.shift())
  if (due.length) shuffle(next)
  state.board++
  state.order = next
  state.done = []
  state.active = state.last = null
}

function chooseVariant(name, explain = true) {
  variant = name
  for (const btn of document.querySelectorAll('nav button')) {
    btn.setAttribute('aria-pressed', btn.dataset.option === name)
  }
  clearTimeout(hintTimer)
  const hint = $('#hintText')
  const standard = touch.matches ? 'Tap a card to reveal its answer.' : 'Hover to reveal. Click left for Again or right for Good.'
  hint.textContent = explain ? choices[name] : standard
  if (explain) {
    hintTimer = setTimeout(() => {hint.textContent = standard}, 4200)
    history.replaceState(null,'','#'+name)
  }
}

function stopAudio() {
  player.pause()
  audioTarget?.classList.remove('playing')
  audioTarget = null
}
function play(id, sentence = false, button = null) {
  if (id == null) return
  stopAudio()
  audioTarget = button || $(sentence ? '#sentence' : '#word')
  audioTarget?.classList.add('playing')
  player.src = id < 9 ? '../media/'+(id+(sentence ? 9:0))+'.mp3'
    : '../media/words/'+id+(sentence?'s':'')+'.mp3'
  player.play().catch(e => {
    if (e.name !== 'AbortError') {
      stopAudio()
      $('#announce').textContent = 'Could not play audio.'
    }
  })
}
player.onended = stopAudio

function picture(id) {
  const n = words[id].picture ?? id
  if (n>=9) return landscape(n-8)
  return `--image:url(../media/travel.png);--x:${n%3*50}%;--y:${Math.floor(n/3)*50}%;--size:300%`
}

function landscape(index) {
  if (!index) return '--image:url(../media/town.png);--x:50%;--y:50%;--size:100%'
  return `--image:url(../media/journeys.png);--x:${(index-1)%2*100}%;--y:${Math.floor((index-1)/2)*100}%;--size:200%`
}

function makeGrid(deal = false) {
  const scene = (state.board-1)%boards.length
  grid.style.cssText = landscape(scene)
  grid.innerHTML = state.order.map((id,i)=>{
    const card = words[id]
    return `<div class="tile" data-id="${id}">
      <button class="face" aria-keyshortcuts="${keys[i]}" aria-label="${card.word}">
        <span class="number">${keys[i]}</span>
        <span class="term"><span lang="de">${card.word}</span><span class="gloss">${card.meaning}</span></span>
      </button>
      <div class="quick" aria-hidden="true">
        <button tabindex="-1" data-grade="again">${icon('rotate-ccw')} Again</button>
        <button tabindex="-1" data-grade="good">${icon('check')} Good</button>
      </div>
    </div>`
  }).join('')
  for (const [i,tile] of [...grid.children].entries()) {
    const id = state.order[i]
    // A fresh deal under a resting mouse must not reveal the next answer.
    tile.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || e.buttons || state.active === id ||
          state.done.includes(id) || hoverTimer || $('dialog[open]')) return
      hoverTimer = setTimeout(()=>reveal(id), Number($('#delay').value))
    })
    tile.addEventListener('pointerleave', stopHover)
    tile.onclick = e => {
      if (state.done.includes(id)) return
      const grade = e.target.closest('[data-grade]')?.dataset.grade
      if (grade && state.active === id) rate(grade)
      else reveal(id === state.active ? null : id)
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

function stopHover() {
  clearTimeout(hoverTimer)
  hoverTimer = null
}

function reveal(id) {
  stopHover()
  if (state.done.length===9 || state.done.includes(id)) return
  stopAudio()
  state.last = null
  state.active = id
  renderCards()
  if (id != null) {
    $('#announce').textContent = words[id].word + ', ' + words[id].meaning
    if ($('#autoplay').checked) play(id)
  }
}

function renderCards() {
  for (const tile of grid.children) {
    const id = +tile.dataset.id
    tile.classList.toggle('cleared',state.done.includes(id))
    tile.classList.toggle('selected',state.active === id)
    tile.querySelector('.face').setAttribute('aria-expanded',state.active === id)
  }
  const id = state.active ?? state.last
  if (id == null) {
    const intro = touch.matches ? 'Tap a word to see its meaning. Choose a grade to uncover part of the picture.'
      : 'Hover over any word to reveal it. Click the left half for Again or the right half for Good.'
    answer.innerHTML = `<div class="scene" style="${state.board===1 ? picture(0) : landscape((state.board-2)%boards.length)}"></div>
      <div class="welcome"><h2>Start with an easy word</h2><p>${intro}</p>
      <div class="keymap"><span>${icon('keyboard')} Pick a card</span><span>${[...keys].map(k=>'<kbd>'+k+'</kbd>').join('')}</span></div></div>`
    return
  }
  const {word,ipa,meaning,definition,example,translation} = words[id]
  const buttons = grades.map((grade,i)=>
    `<button data-grade="${grade.toLowerCase()}" aria-keyshortcuts="${i===2?'3 Space':i+1}">${grade}</button>`).join('')
  answer.innerHTML = `
    <div class="scene" role="img" aria-label="${meaning}" style="${picture(id)}"></div>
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
    <div class="grading ratings">${state.active !== null ? buttons :
      '<button class="continue" data-next>Reveal next card '+icon('arrow-right')+'</button>'}</div>`
}

function scoreboard() {
  const {board,streak,saved,done} = state
  $('#round').textContent = 'Board '+board
  $('#count').textContent = done.length+' / 9'
  $('#meter').setAttribute('aria-valuenow',done.length)
  $('#meter').innerHTML = keys.split('').map((_,i)=>'<span class="'+(i<done.length?'filled':'')+'"></span>').join('')
  $('#undo').disabled = !historyStack.length
  $('#shuffle').disabled = done.length >= 8
  const level = heat.findLastIndex(([n])=>streak>=n)
  $('#streak').dataset.level = level
  $('#combo').textContent = streak || ''
  $('#heatName').textContent = heat[level][1]
  $('#streak').title = streak ? streak+' correct in a row' : 'Get a word right to light the flame'
  $('#streak').setAttribute('aria-label',$('#streak').title)
  $('#total').textContent = saved.length
  $('#album').setAttribute('aria-label', 'Open collection, '+saved.length+' cards')
  const fan = $('#fan')
  // A new layer for each card. Compress older layers to keep the rail fixed.
  const shown = saved.slice(-45)
  const spread = Math.log(Math.max(shown.length,1)) / Math.log(45)
  fan.innerHTML = shown.map(({id},i) => {
    const offset = i / Math.max(shown.length-1, 1) * spread
    return `<span class="mini" style="${picture(id)};--pos:${offset};--tilt:${(offset-.45)*16}deg"></span>`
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

function collect(rect,id) {
  if (effects.calm()) return
  const target = $('#fan').lastElementChild
  const dest = target.getBoundingClientRect()
  const card = effects.element('flying',rect.left,rect.top)
  card.style.width = rect.width+'px'
  card.style.height = rect.height+'px'
  card.innerHTML = `<span style="${picture(id)}"></span><b>${icon('check')}</b>`
  const dx = dest.left+dest.width/2-rect.left-rect.width/2
  const dy = dest.top+dest.height/2-rect.top-rect.height/2
  const frames = Array.from({length:25},(_,i)=>{
    const t = i/24, u = t*t*(3-2*t), curve = 4*t*(1-t)
    const s = 1-(1-dest.width/rect.width)*(1-(1-t)**2)
    const y = dy*u-curve*Math.min(86,rect.top*.42)
    return {transform:`translate(${u*dx}px,${y}px) rotate(${7*t-13*curve}deg) scale(${s})`}
  })
  effects.animate(card,frames,445)
  effects.animate(target,[{opacity:0},{opacity:1,transform:'scale(1.2)'},{opacity:1}],205,385,false)
  effects.burst(dest.left+dest.width/2,dest.top+dest.height/2,40,8,398)
}

function again(rect,id) {
  if (effects.calm()) return
  const ghost = effects.element('return '+variant,rect.left,rect.top)
  ghost.style.width = rect.width+'px'
  ghost.style.height = rect.height+'px'
  ghost.innerHTML = `<b lang="de">${words[id].word}</b><span>${words[id].meaning}</span>`
  if (variant==='echo') {
    effects.animate(ghost,[{opacity:1},{opacity:.91,offset:.78},{opacity:0}],1650)
  } else if (variant==='drift') {
    effects.animate(ghost,[{opacity:1,transform:'none'},{opacity:.9,transform:'translate(6%, -15%) scale(.88) rotate(4deg)'},{opacity:0,transform:'translate(-10%, -80%) scale(.5) rotate(-12deg)'}],485)
  } else {
    effects.animate(ghost,[{opacity:1},{opacity:0}],195)
  }
}

function rate(grade) {
  const id = state.active
  if (id == null || state.done.includes(id)) return
  remember()
  stopHover()
  stopAudio()
  const rect = grid.querySelector('[data-id="'+id+'"]').getBoundingClientRect()
  const correct = grade !== 'again'
  if (correct) {
    state.streak++
    state.saved.push({id,grade})
  } else {
    state.streak = 0
    state.repeats.push({id,board:state.board+(variant==='drift'?1:2)})
  }
  state.done.push(id)
  state.active = null
  state.last = id
  scoreboard()
  renderCards()
  if (correct) {
    collect(rect,id)
    lightFlame()
  } else again(rect,id)
  $('#announce').textContent = words[id].word+', '+grade
  if (state.done.length === 9) finishBoard()
}

function finishBoard() {
  clearTimeout(dealTimer)
  const title = boards[(state.board-1)%boards.length]
  answer.innerHTML = `<div class="complete">${icon('sparkles')}<h2>${title}</h2><p>Picture complete</p></div>`
  $('#announce').textContent = 'Picture complete. '+title
  dealTimer = setTimeout(()=>{
    dealTimer = null
    if ($('dialog[open]')) return
    effects.clear()
    advance()
    makeGrid(true)
    scoreboard()
    renderCards()
    $('#announce').textContent = 'Board '+state.board
  }, effects.calm()?600:1050)
}

function resetView() {
  stopHover()
  stopAudio()
  clearTimeout(dealTimer)
  effects.clear()
  makeGrid()
  scoreboard()
  renderCards()
  if (state.done.length===9) finishBoard()
}

function undo() {
  if (!historyStack.length) return
  state = historyStack.pop()
  resetView()
}

function next() {
  if (state.done.length===9) return
  const pointed = grid.querySelector('.tile:hover:not(.cleared)')
  reveal(pointed ? +pointed.dataset.id : state.order.find(id=>!state.done.includes(id)))
}

$('#restart').onclick = () => {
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
  if (button.hasAttribute('data-next')) next()
  if (['word','sentence'].includes(button.id)) play(state.active ?? state.last,button.id==='sentence')
}

function showCollection(pictures) {
  stopAudio()
  $('#cardsTab').setAttribute('aria-pressed',!pictures)
  $('#picturesTab').setAttribute('aria-pressed',pictures)
  const completed = Math.min(boards.length,state.board-1+Number(state.done.length===9))
  const items = pictures ? boards.slice(0,completed).map((name,i)=>
    `<figure><div style="${landscape(i)}" role="img" aria-label="${name}"></div><figcaption>${name}</figcaption></figure>`)
    : [...state.saved].reverse().map(({id})=>{
      const card = words[id]
      return `<button class="entry" data-audio="${id}"><span class="thumb" style="${picture(id)}"></span><span><strong lang="de">${card.word}</strong><small>${card.meaning}</small></span>${icon('volume-2')}</button>`
    })
  $('#contents').innerHTML = items.join('') || '<p>'+(pictures?'Finish a board to save its picture.':'Your first correct answer will start the deck.')+'</p>'
  $('#contents').scrollTop = 0
}

function openDialog(dialog) {
  stopHover()
  clearTimeout(dealTimer)
  dialog.showModal()
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = ()=>dialog.close()
  dialog.onclose = ()=>{
    stopAudio()
    if (state.done.length===9) finishBoard()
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
  if (button) play(+button.dataset.audio,false,button)
}
$('#help').onclick = ()=>openDialog($('#guide'))
$('#settings').onclick = ()=>openDialog($('#options'))
$('nav').onclick = e=>{
  const option = e.target.closest('button')?.dataset.option
  if (option) chooseVariant(option)
}

document.addEventListener('pointerdown', ()=>{keyboardFocus=false})
document.addEventListener('keydown',e=>{
  if (e.key==='Tab') keyboardFocus = true
  if ($('dialog[open]') || e.metaKey || e.altKey || e.ctrlKey) return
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
  else if (key===' ') state.active==null ? next() : rate('good')
  else if (key==='ESCAPE') reveal(null)
  else if (key==='BACKSPACE') undo()
  else if (key==='R' || key==='T') play(state.active ?? state.last,key==='T')
  else if (key==='?') openDialog($('#guide'))
  else return
  keyboardFocus = false
  e.preventDefault()
})
window.addEventListener('blur',stopHover)
window.addEventListener('hashchange',()=>{
  if (Object.hasOwn(choices,location.hash.slice(1))) chooseVariant(location.hash.slice(1))
})
chooseVariant(variant,false)
resetView()
