import dictionary from './assets/dictionary.js'
import { basicGlyph, glyphImage } from './assets/phrase-glyph.js'

const form = document.querySelector('#filters')
const list = document.querySelector('#words')
const count = document.querySelector('#match-count')
const sides = { outer: '外側', inner: '內側' }
const filters = ['dimension', 'side', 'terminal']
// 讀音（learn/speak.html）：方位→子音、筆勢→母音、內側字尾加 n；否定前加 ha
const consonants = 'ktsrvmdl'
const vowels = ['', 'a', 'o', 'e', 'i', 'u', 'ai', 'ei']
const sound = ({ dimension, side, terminal }) => consonants[dimension] + vowels[terminal] + (side === 'inner' ? 'n' : '')
// 讀的順序就是寫的順序：同一字內照方位順時針，同一角先內側再外側，同一側先壓痕（頓筆、連頓）再延伸
const writingOrder = parts => [...parts].sort((a, b) =>
  a.dimension - b.dimension || (a.side === b.side ? 0 : a.side === 'inner' ? -1 : 1) ||
  (a.terminal <= 2 ? 0 : 1) - (b.terminal <= 2 ? 0 : 1))

for (const [field, values] of [
  ['dimension', dictionary.dimensions],
  ['terminal', dictionary.gestures],
]) {
  values.forEach((label, value) => form.elements[field].add(new Option(label, String(value))))
}

const cards = dictionary.entries.map(entry => {
  const item = document.createElement('li')
  const image = new Image(176, 176)
  image.src = new URL('./assets/' + entry.image, import.meta.url)
  image.loading = 'lazy'
  image.decoding = 'async'
  image.alt = ''

  const name = document.createElement('strong')
  name.textContent = entry.term['zh-TW']
  const english = document.createElement('span')
  english.lang = 'en'
  english.textContent = entry.term.en
  const detail = document.createElement('p')
  detail.textContent = [
    dictionary.dimensions[entry.dimension], sides[entry.side], dictionary.gestures[entry.terminal],
  ].join('・')
  const say = document.createElement('p')
  say.className = 'word-sound'
  say.append('唸 ')
  const syllable = document.createElement('b')
  syllable.lang = 'x-octaink'
  syllable.textContent = sound(entry)
  say.append(syllable)

  item.append(image, name, english, detail, say)
  return { entry, item }
})
list.append(...cards.map(({ item }) => item))

function update() {
  const selection = new FormData(form)
  let matches = 0
  for (const { entry, item } of cards) {
    const visible = filters.every(field => {
      const value = selection.get(field)
      return value === '' || value === String(entry[field])
    })
    item.hidden = !visible
    if (visible) matches++
  }
  count.textContent = `顯示 ${matches}／${cards.length} 個詞條`
}

form.addEventListener('change', update)
form.addEventListener('reset', () => requestAnimationFrame(update))
window.addEventListener('pageshow', update)
update()

const lookup = document.querySelector('#phrase-filters')
const query = lookup.elements.q
const category = lookup.elements.category
const results = document.querySelector('#phrase-results')
const lookupStatus = document.querySelector('#phrase-status')
const basicWords = document.querySelector('#basic-words')
const normalize = value => value.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ')
const key = ({ dimension, side, terminal }) => `${dimension}/${side}/${terminal}`

function node(tag, copy, className) {
  const element = document.createElement(tag)
  if (copy) element.textContent = copy
  if (className) element.className = className
  return element
}

const pending = new WeakMap()
const glyphSize = 180
const drawings = new IntersectionObserver(entries => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue
    drawings.unobserve(target)
    glyphImage(pending.get(target), glyphSize).then(source => { target.src = source }).catch(() => {
      target.replaceWith(node('p', '暫時無法畫出這個字。'))
    })
  }
}, { rootMargin: '160px' })

// 查詞卡上顯示的讀音，也拿來比對搜尋框輸入的唸法（例如 san sa mo lai）
const orderedParts = entry => (entry.glyphPartIndices ?? [entry.parts.map((_, index) => index)])
  .flatMap(indices => writingOrder(indices.map(index => entry.parts[index])))
const pronounce = entry => orderedParts(entry).map(part => (part.negate ? 'ha ' : '') + sound(part)).join(' ')

function phraseCard(entry) {
  const item = node('li', '', 'phrase-card')
  const heading = node('h3', entry.word)
  const english = node('p', entry.en, 'phrase-english')
  english.lang = 'en'
  const ordered = orderedParts(entry)
  const reading = node('p', `照寫的順序讀作「${ordered.map(part => (part.negate ? '不' : '') + part.term).join('、')}」，唸 `, 'phrase-reading')
  const syllables = node('b', pronounce(entry))
  syllables.lang = 'x-octaink'
  reading.append(syllables, '。')
  if (entry.glyphs?.some(glyph => glyph.core === 'dot')) reading.append('環中央有墨點：這是寫字的人最確定要說的話，墨點不發音，最後一個音唸穩。')
  // 作品裡實際唱／唸的音節順序與寫的順序不同時，多一行
  if (entry.sung && normalize(entry.sung) !== normalize(pronounce(entry))) {
    const sung = node('p', '', 'phrase-reading')
    const said = node('b', entry.sung)
    said.lang = 'x-octaink'
    sung.append(entry.source?.title === '《墨律 RaRein》' ? '作品裡唸作 ' : '歌裡唱作 ', said, '。')
    item.append(heading, english, reading, sung)
  } else item.append(heading, english, reading)
  const groups = node('ol', '', 'phrase-groups')
  groups.setAttribute('aria-label', '字形及基本詞')
  const glyphs = entry.glyphs ?? [basicGlyph(entry.parts[0])]

  glyphs.forEach((glyph, index) => {
    const group = node('li', '', 'phrase-group')
    const parts = entry.glyphPartIndices?.[index].map(part => entry.parts[part]) ?? entry.parts
    const detail = node('ul', '', 'phrase-parts')
    for (const part of parts) {
      const label = [dictionary.dimensions[part.dimension], sides[part.side], dictionary.gestures[part.terminal]]
      if (part.negate) label.push('整角否定')
      const row = node('li')
      row.append(node('strong', part.term), node('span', label.join('、')))
      detail.append(row)
    }
    const image = new Image(glyphSize, glyphSize)
    image.alt = `第 ${index + 1} 字，${parts.map(part => (part.negate ? '不' : '') + part.term).join('、')}`
    image.decoding = 'async'
    pending.set(image, glyph)
    drawings.observe(image)
    group.append(image, detail)
    groups.append(group)
  })

  item.append(groups, node('p', entry.note, 'phrase-note'))
  if (entry.source) {
    const source = node('p', `出處：${entry.source.author}`, 'phrase-source')
    const link = node('a', entry.source.title)
    link.href = entry.source.url
    link.target = '_blank'
    link.rel = 'noopener'
    source.append(' ', link, entry.source.suffix ?? '（Larch 上可以玩）')
    item.append(source)
  }
  return item
}

async function setupLookup() {
  const response = await fetch(new URL('./data/phrasebook.json', import.meta.url))
  if (!response.ok) throw new Error('Phrasebook unavailable')
  const phrasebook = await response.json()
  const direct = new Map(phrasebook.entries.filter(entry => entry.type === 'direct')
    .map(entry => [key(entry.parts[0]), entry]))
  const basics = dictionary.entries.map(entry => direct.get(key(entry)) ?? {
    word: entry.term['zh-TW'],
    en: entry.term.en,
    reading: entry.term['zh-TW'],
    parts: [{ ...entry, term: entry.term['zh-TW'] }],
    note: '這個位置留白，讀字時略過。',
  })
  const searchable = [...basics, ...phrasebook.entries.filter(entry => ['compose', 'work'].includes(entry.type))]
    .map(entry => {
      const said = normalize(pronounce(entry))
      const sung = normalize(entry.sung ?? '')
      return { entry, names: [normalize(entry.word), normalize(entry.en), said, said.replace(/ /g, ''), ...(sung ? [sung, sung.replace(/ /g, '')] : [])] }
    })
  const rejected = new Map(phrasebook.rejected.map(({ word, reason }) => [normalize(word), reason]))
  for (const name of phrasebook.categories) category.add(new Option(name, name))

  let previousTerm
  let previousCategory
  const search = () => {
    const term = normalize(query.value)
    const selectedCategory = category.value
    if (term === previousTerm && selectedCategory === previousCategory) return
    previousTerm = term
    previousCategory = selectedCategory
    const active = term !== '' || selectedCategory !== ''
    basicWords.hidden = active
    drawings.disconnect()
    results.replaceChildren()
    lookupStatus.textContent = ''
    if (!active) return

    const choices = searchable.filter(({ entry }) => !selectedCategory || entry.category === selectedCategory)
    const exact = term ? choices.filter(({ names }) => names.includes(term)) : choices
    const reason = !exact.length && rejected.get(term)
    const matches = exact.length || reason ? exact : choices.filter(({ names }) =>
      names.some(name => name.includes(term)))
    if (matches.length) {
      lookupStatus.textContent = `找到 ${matches.length} 筆詞條。`
      results.append(...matches.map(({ entry }) => phraseCard(entry)))
    } else {
      lookupStatus.textContent = reason
        ? `八相墨文沒有這個詞。退收原因：${reason}`
        : '八相墨文沒有這個詞。'
    }
  }
  lookup.onsubmit = event => { event.preventDefault(); search() }
  category.addEventListener('change', search)
  query.addEventListener('input', event => { if (!event.isComposing) search() })
  query.addEventListener('compositionend', search)
  window.addEventListener('pageshow', search)
  search()
}

lookup.onsubmit = event => event.preventDefault()
setupLookup().catch(() => { lookupStatus.textContent = '暫時無法載入常用詞，請重新整理。' })
