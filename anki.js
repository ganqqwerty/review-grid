// AnkiConnect v6 runs on the computer where the browser is open.
const anki = (() => {
  const endpoint = 'http://127.0.0.1:8765'
  let apiKey = ''

  async function call(action, params = {}) {
    const request = {action, version:6, params}
    if (apiKey && action !== 'requestPermission') request.key = apiKey
    let reply
    try {
      const response = await fetch(endpoint, {
        method:'POST', body:JSON.stringify(request), redirect:'error', credentials:'omit',
        signal:AbortSignal.timeout(action === 'requestPermission' ? 60000 : 15000)
      })
      if (!response.ok) throw new Error()
      reply = await response.json()
    } catch {
      throw new Error('Open Anki with AnkiConnect on this computer. Allow local access in your browser and check webCorsOriginList for ' + location.origin + '.')
    }
    if (reply.error) throw new Error(reply.error)
    return reply.result
  }

  async function connect(key) {
    if (location.protocol === 'file:') {
      throw new Error('Open Review Grid over HTTPS or use the local server in the README.')
    }
    apiKey = key
    // Some versions grant access but send the old CORS header on this first response.
    const access = await call('requestPermission').catch(() => null)
    if (access?.permission === 'denied') throw new Error('Anki denied access to ' + location.origin + '.')
    if ((access?.requireApikey || access?.requireApiKey) && !key) throw new Error('Enter your AnkiConnect API key.')
    return call('deckNames')
  }

  // Keep note markup in an inert template. Only plain text goes to the grid.
  function parse(html) {
    const template = document.createElement('template')
    template.innerHTML = html || ''
    const root = template.content
    root.querySelectorAll('script,style,button,noscript,iframe,svg,[hidden],rt').forEach(el => el.remove())
    root.querySelectorAll('br,hr,p,div,li,tr').forEach(el => el.before('\n'))
    return root
  }

  function text(root) {
    return root.textContent.replace(/\[(?:sound|anki:play):[^\]]+\]/gi,'')
      .replace(/[^\S\n]+/g,' ').replace(/\s*\n\s*/g,'\n').trim()
  }

  function sounds(value) {
    return Array.from(value.matchAll(/\[sound:([^\]]+)\]/gi), match => match[1])
  }

  function readCard(card) {
    const fields = new Map(Object.entries(card.fields).map(([name,field]) => [name.toLowerCase(),field.value]))
    const raw = name => fields.get(name.toLowerCase()) || ''
    const field = name => text(parse(raw(name)))
    const front = parse(card.question)
    const back = parse(card.answer)
    let word = card.question == null ? field('Front') : text(front)
    let meaning = card.answer == null ? field('Back') : text(back)
    if (word && meaning.startsWith(word + '\n')) {
      meaning = meaning.slice(word.length).trim()
    }
    let example = '', translation = '', definition = '', ipa = ''
    const german = field('German Base Word') || field('German Word')
    if (german && field('English Translation') && card.ord <= 1) {
      const [english,...notes] = field('English Translation').split('\n')
      const forms = field('German Word with Forms') || german
      word = card.ord === 1 ? english : german
      meaning = card.ord === 1 ? forms : english
      ipa = field('German IPA')
      definition = [forms !== german && !card.ord ? forms : '',field('Additional English Translation'),...notes].filter(Boolean).join('\n')
      example = field('German Sentence 1')
      translation = field('English Sentence 1')
    } else if (!card.ord && field('Target Word') && field('Definitions')) {
      word = field('Target Word')
      meaning = field('Definitions')
      example = field('Sentence')
      translation = field('Translation')
      definition = field('Notes')
    } else if (!card.ord && field('Word') && (field('Meaning_RU') || field('Definition'))) {
      word = field('Word')
      meaning = field('Meaning_RU') || field('Definition')
      ipa = field('IPA') || field('Word With Reading')
      example = field('Example_DE') || field('Example Sentence')
      translation = field('Example_RU') || field('Sentence Translation')
    }
    const audio = sounds(raw('German Word Audio') || raw('Word Audio') || raw('Word_audio_DE') || raw('word_audio'))
    const sentences = sounds(raw('German Sentence Audio 1') || raw('German Audio 1') || raw('Sentence Audio') || raw('sentence_audio'))
    const allSounds = sounds([...fields.values()].join('\n'))
    const audioFront = !word && /\[(?:sound:|anki:play:q:)/i.test(card.question)
    const primaryAudio = audioFront ? sounds(card.question)[0] : audio[0]
    const wordAudio = primaryAudio || allSounds[0]
    if (audioFront && wordAudio) word = 'Listen'
    const sentenceAudio = sentences[0] || (example ? audio[1] : undefined)
    const frontImage = front.querySelector('img')?.getAttribute('src')
    const image = back.querySelector('img')?.getAttribute('src') || frontImage
    if (!word && frontImage) word = 'Picture'
    if (!meaning && image && image !== frontImage) meaning = 'Picture'
    return {cardId:card.cardId, reps:card.reps, word, meaning, definition, ipa, example, translation,
      wordAudio, sentenceAudio, audioFront, frontImage, image}
  }

  function queryFor(deckName, filter) {
    const escaped = deckName.replace(/[\\"*_]/g,'\\$&')
    return '"deck:' + escaped + '" ' + filter + ' -is:suspended -is:buried'
  }

  async function readCards(ids, limit) {
    const result = []
    for (let i = 0; i < ids.length && result.length < limit; i += 9) {
      const cards = await call('cardsInfo',{cards:ids.slice(i,i+9)})
      for (const card of cards) {
        if (!card?.fields || !Number.isSafeInteger(card.cardId) || card.queue < 0) continue
        const item = readCard(card)
        if (item.word && item.meaning) result.push(item)
        if (result.length === limit) break
      }
    }
    return result
  }

  async function practiceDeck(deckName) {
    const ids = await call('findCards',{query:queryFor(deckName,'')})
    return readCards(ids,45)
  }

  async function board(deckName, includeNew, repeats = []) {
    const ids = await call('findCards',{query:queryFor(deckName,'is:due')})
    const eligible = new Set(ids)
    const waiting = new Set(repeats.map(card => card.cardId))
    const fresh = await readCards(ids.filter(id => !waiting.has(id)),9)
    if (includeNew && fresh.length < 9) {
      const newIds = await call('findCards',{query:queryFor(deckName,'is:new')})
      const available = newIds.filter(id => !eligible.has(id) && !waiting.has(id))
      fresh.push(...await readCards(available,9-fresh.length))
      for (const id of newIds) eligible.add(id)
    }
    // Revisit misses on the next board, but only reschedule a repeat when it is due.
    const retry = repeats.slice(0,Math.max(3,9-fresh.length))
    const dueAgain = retry.filter(card => eligible.has(card.cardId)).map(card => card.cardId)
    const updated = dueAgain.length ? await call('cardsInfo',{cards:dueAgain}) : []
    const returning = retry.map(card => {
      const current = updated.find(item => item.cardId === card.cardId)
      return current?.fields ? readCard(current) : {...card, practice:true}
    })
    return {cards:[...returning,...fresh].slice(0,9), due:eligible.size, repeated:retry.length}
  }

  async function grade(deckName, card, ease, includeNew) {
    const {cardId,reps} = card
    const filter = includeNew ? '(is:due or is:new)' : 'is:due'
    const query = queryFor(deckName,filter) + ' cid:' + cardId
    const ids = await call('findCards',{query})
    const [current] = ids.includes(cardId) ? await call('cardsInfo',{cards:[cardId]}) : []
    const updated = current?.fields && readCard(current)
    if (updated?.cardId !== cardId || updated.reps !== reps ||
        updated.word !== card.word || updated.meaning !== card.meaning) {
      throw new Error('This card changed in Anki. Reload the due cards.')
    }
    const saved = await call('answerCards',{answers:[{cardId,ease}]}).catch(() => {
      throw new Error('Anki did not confirm this grade. Check the card in Anki before reloading.')
    })
    if (saved?.[0] !== true) throw new Error('Anki declined the grade. Return to the deck list in Anki and reload.')
    // A failed history lookup must never turn a confirmed grade into a retry.
    const review = await latestReview([cardId]).catch(() => null)
    return {cardId, reps, reviewId:review?.ease === ease ? review.id : null}
  }

  async function latestReview(cards) {
    const history = await call('getReviewsOfCards',{cards})
    let latest = null
    for (const [id,reviews] of Object.entries(history)) {
      for (const review of reviews) {
        if (!latest || review.id > latest.id) latest = {...review,cardId:Number(id)}
      }
    }
    return latest
  }

  async function undo({cardId,reps,reviewId}, canUndo) {
    const [current] = await call('cardsInfo',{cards:[cardId]})
    const latest = await latestReview([cardId])
    // The user may already have undone this answer in Anki.
    if (reviewId && current?.reps === reps && latest?.id !== reviewId) return
    if (!reviewId || current?.reps !== reps+1 || latest?.id !== reviewId) {
      throw new Error('The review history changed. Check this card in Anki and reload.')
    }
    // guiUndo acts on the whole collection. Check other decks too.
    const today = await call('findCards',{query:'rated:1'})
    const last = today.length ? await latestReview(today) : null
    if (last?.id !== reviewId || last.cardId !== cardId) {
      throw new Error('Another review is now the latest in Anki. Reload to continue.')
    }
    if (!canUndo()) throw new Error('You switched windows. Undo the grade in Anki, then press Undo here to restore the board.')
    const changed = await call('guiUndo')
    const [restored] = await call('cardsInfo',{cards:[cardId]})
    if (changed !== true || restored?.reps !== reps || (await latestReview([cardId]))?.id === reviewId) {
      throw new Error('Anki did not confirm the undo. Check the card in Anki and reload.')
    }
  }

  async function media(filename) {
    const types = {mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',m4a:'audio/mp4',opus:'audio/ogg',
      jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif'}
    const type = types[filename.split('.').pop().toLowerCase()]
    if (!type || /[\\/:]/.test(filename)) throw new Error('Unsupported media format.')
    const data = await call('retrieveMediaFile',{filename})
    if (!data) throw new Error('Media missing in Anki.')
    return 'data:' + type + ';base64,' + data
  }

  return {connect, board, practiceDeck, grade, undo, media, disconnect() { apiKey = '' }}
})()
