const $ = selector => document.querySelector(selector)
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>'
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon))

const words = deck.concat(moreWords)
const keys = 'QWEASDZXC'
const grades = ['Again','Hard','Good','Easy']
const heat = [
  [0,'Streak'],[1,'Spark'],[3,'Heating up'],[5,'On fire'],[9,'Blazing'],[15,'Blue flame']
]
const grid = $('#grid')
const answer = $('#answer')
const player = new Audio()
const touch = matchMedia('(hover:none)')
const historyStack = []
let hoverTimer, dealTimer, audioTarget
let state = initial()
let keyboardFocus = false

function initial() {
  const scenes = shuffle([0,1,2])
  return {
    scene:scenes.pop(), scenes, unlocked:[], previous:null,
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
  // Deal one of each scene per cycle, without back-to-back repeats.
  state.previous = state.scene
  if (!state.scenes.length) {
    state.scenes = shuffle([0,1,2])
    if (state.scenes.at(-1) === state.previous) state.scenes.unshift(state.scenes.pop())
  }
  state.scene = state.scenes.pop()
  state.board++
  state.order = next
  state.done = []
  state.active = state.last = null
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
  player.src = id < 9 ? 'media/'+(id+(sentence ? 9:0))+'.mp3'
    : 'media/words/'+id+(sentence?'s':'')+'.mp3'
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
  return `--image:url(media/travel.png);--x:${n%3*50}%;--y:${Math.floor(n/3)*50}%;--size:300%`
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
  grid.insertAdjacentHTML('afterbegin','<canvas id="backdrop" role="img"></canvas>')
  stage.show($('#backdrop'),state.scene)
  for (const tile of grid.querySelectorAll('.tile')) {
    const id = +tile.dataset.id
    const i = state.order.indexOf(id)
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
  for (const tile of grid.querySelectorAll('.tile')) {
    const id = +tile.dataset.id
    tile.classList.toggle('cleared',state.done.includes(id))
    tile.classList.toggle('selected',state.active === id)
    tile.querySelector('.face').setAttribute('aria-expanded',state.active === id)
  }
  const id = state.active ?? state.last
  if (id == null) {
    const intro = touch.matches ? 'Tap a word to see its meaning. Choose a grade to uncover part of the picture.'
      : 'Hover over any word to reveal it. Click the left half for Again or the right half for Good.'
    const cover = state.previous == null ? `<div class="scene" style="${picture(0)}"></div>` :
      '<div class="scene"><canvas id="previous" role="img"></canvas></div>'
    answer.innerHTML = `${cover}
      <div class="welcome"><h2>Start with an easy word</h2><p>${intro}</p>
      <div class="keymap"><span>${icon('keyboard')} Pick a card</span><span>${[...keys].map(k=>'<kbd>'+k+'</kbd>').join('')}</span></div></div>`
    if (state.previous != null) stage.show($('#previous'),state.previous)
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
  fire.set(level)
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

function collect(rect,id,delay) {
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
  effects.animate(card,frames,445,delay)
  effects.animate(target,[{opacity:0},{opacity:1,transform:'scale(1.2)'},{opacity:1}],205,385+delay,false)
  effects.burst(dest.left+dest.width/2,dest.top+dest.height/2,40,8,398+delay)
}

function again(rect,id) {
  if (effects.calm()) return
  const ghost = effects.element('return drift',rect.left,rect.top)
  ghost.style.width = rect.width+'px'
  ghost.style.height = rect.height+'px'
  ghost.innerHTML = `<b lang="de">${words[id].word}</b><span>${words[id].meaning}</span>`
  effects.animate(ghost,[
    {opacity:1,transform:'none'},
    {opacity:.9,transform:'translate(6%, -15%) scale(.88) rotate(4deg)'},
    {opacity:0,transform:'translate(-10%, -80%) scale(.5) rotate(-12deg)'}
  ],485)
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
    lightFlame()
  } else again(rect,id)
  $('#announce').textContent = words[id].word+', '+grade
  if (state.done.length === 9) finishBoard()
}

function deal() {
  if (state.done.length!==9 || $('dialog[open]')) return
  clearTimeout(dealTimer)
  effects.clear()
  advance()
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
  if (button.hasAttribute('data-skip')) deal()
  if (['word','sentence'].includes(button.id)) play(state.active ?? state.last,button.id==='sentence')
}

function showCollection(pictures) {
  stopAudio()
  $('#cardsTab').setAttribute('aria-pressed',!pictures)
  $('#picturesTab').setAttribute('aria-pressed',pictures)
  const items = pictures ? state.unlocked.map(index=>
    `<button class="reel" data-index="${index}"><canvas role="img"></canvas><span>${stage.scenes[index].name} ${icon('play')}</span></button>`)
    : [...state.saved].reverse().map(({id})=>{
      const card = words[id]
      return `<button class="entry" data-audio="${id}"><span class="thumb" style="${picture(id)}"></span><span><strong lang="de">${card.word}</strong><small>${card.meaning}</small></span>${icon('volume-2')}</button>`
    })
  $('#contents').innerHTML = items.join('') || '<p>'+(pictures?'Finish a board to save its picture.':'Your first correct answer will start the deck.')+'</p>'
  for (const reel of document.querySelectorAll('.reel')) stage.show(reel.querySelector('canvas'),+reel.dataset.index)
  $('#contents').scrollTop = 0
}

function openDialog(dialog) {
  stopHover()
  clearTimeout(dealTimer)
  if (state.done.length===9) stage.stop($('#backdrop'))
  dialog.showModal()
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = ()=>dialog.close()
  dialog.onclose = ()=>{
    stopAudio()
    if (dialog.id==='theater') stage.stop($('#screen'))
    if (state.done.length===9 && !$('dialog[open]')) finishBoard()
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
  const choices = $('#collection').open ? state.unlocked : [0,1,2]
  $('#sceneList').innerHTML=choices.map(i=>
    `<button data-index="${i}" aria-pressed="${index===i}">${stage.scenes[i].name}</button>`).join('')
  stage.show($('#screen'),index,true)
  $('#replay').disabled=effects.calm()
  $('#replay').title=effects.calm()?'Reduced motion is on':'Play this scene again'
}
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
  else if (key===' ' && state.done.length===9) deal()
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
$('#hintText').textContent = touch.matches ? 'Tap a card to reveal its answer.' : 'Hover to reveal. Click left for Again or right for Good.'
resetView()
