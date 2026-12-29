import { BATCHIM, JA, MO, PLAIN, TALKS, THEMES, type Word } from './data.ts'
import { draw, esc, grid, join, no, shuffle, split, strokes, type Body, type Cell, type Rng } from './kit.ts'

const times = (n: number, c: Cell): Cell[] => Array.from({ length: n }, () => c)

function jamo(list: Word[], groups: number[], v: number): Body {
  const g = v % groups.length, at = groups.slice(0, g).reduce((a, b) => a + b, 0)
  return {
    html: `<div class="stack">${list.slice(at, at + groups[g]).map(([ch, name]) =>
      `<div class="jamo"><div class="guide">${strokes(ch, 40)}<span>${name}</span></div>${grid([...times(8, { t: ch }), ...times(6, {})], 7, 19)}</div>`).join('')}</div>`,
  }
}
export const consonants = (_: Rng, v: number) => jamo(JA, [4, 4, 3, 3], v)
export const vowels = (_: Rng, v: number) => jamo(MO, [4, 3, 3], v)

export function firstSound(r: Rng): Body {
  const pool = [...PLAIN, ...BATCHIM].filter(([w]) => 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.includes(split(w[0]).cho))
  const items = draw(r, pool, 8), all = JA.map((j) => j[0])
  const answers: string[] = []
  const html = items.map(([w, e], i) => {
    const a = split(w[0]).cho; answers.push(a)
    const opts = shuffle(r, [a, ...shuffle(r, all.filter((x) => x !== a)).slice(0, 2)])
    return `<div class="card pick">${no(i)}<span class="emo">${e}</span><div><p class="word">${w}</p><p class="opts">${opts.map((o) => `<i>${o}</i>`).join('')}</p></div></div>`
  }).join('')
  return { html: `<div class="two">${html}</div>`, answers }
}

export function syllables(_: Rng, v: number): Body {
  const sets = [['ㄱㄴㄷㄹㅁ', 'ㅏㅓㅗㅜㅣ'], ['ㅂㅅㅇㅈㅊ', 'ㅏㅓㅗㅜㅣ'], ['ㅋㅌㅍㅎㄱ', 'ㅏㅓㅗㅜㅡ'], ['ㄴㄹㅂㅇㅎ', 'ㅑㅕㅛㅠㅣ']]
  const [cs, vs] = sets[v % sets.length].map((s) => [...s])
  const S = 27
  const cells: Cell[] = [{}, ...vs.map((t): Cell => ({ t, k: 'model' }))]
  cs.forEach((c, i) => cells.push({ t: c, k: 'model' }, ...vs.map((m, j): Cell => (i === 0 || j === 0 ? { t: join(c, m) } : {}))))
  return {
    html: `<div class="center">${grid(cells, 6, S, 'table')}</div><p class="say">다 쓴 글자를 손가락으로 짚으며 소리 내어 읽어 보세요. 읽은 줄에 색칠해요.</p><div class="reads">${cs.map((c) => `<span>${c} 줄 <em>☆</em></span>`).join('')}</div>`,
  }
}

const few = (n: number) => (n < 5 ? 'stack few' : 'stack')
export function wordRows(list: Word[]): string {
  return `<div class="${few(list.length)}">${list.map(([w, e]) => {
    const L = [...w].length, reps = Math.max(1, Math.floor(9 / L)), traced = reps === 2 ? 0 : Math.floor(reps / 2)
    const cells = Array.from({ length: reps }, (_, k) => [...w].map((t): Cell => (k === 0 && reps > 1 ? { t, k: 'model' } : k <= traced ? { t } : {}))).flat()
    return `<div class="wrow">${e ? `<span class="emo">${e}</span>` : ''}${grid(cells, 9, 17)}</div>`
  }).join('')}</div>`
}
export const theme = (id: string) => (): Body => ({ html: wordRows(THEMES.find((t) => t.id === id)!.words) })

function matching(r: Rng, pool: Word[]): Body {
  const items = draw(r, pool, 6)
  let right = shuffle(r, items)
  while (right.some((x, i) => x === items[i]) ) right = shuffle(r, items)
  return {
    html: `<div class="match"><div>${items.map(([, e], i) => `<p>${no(i)}<span class="emo">${e}</span><i class="dot"></i></p>`).join('')}</div><div>${right.map(([w]) => `<p><i class="dot"></i><span class="word">${w}</span></p>`).join('')}</div></div>`,
    answers: items.map((x) => x[0]),
  }
}
export const matchPlain = (r: Rng) => matching(r, PLAIN)
export const matchBatchim = (r: Rng) => matching(r, BATCHIM)

export function fillBatchim(r: Rng): Body {
  const F = 'ㄱㄴㄹㅁㅂㅇ'
  const pool = BATCHIM.filter(([w]) => [...w].some((c) => F.includes(split(c).jong || '-')))
  const answers: string[] = []
  const S = 25
  const html = draw(r, pool, 8).map(([w, e], i) => {
    const chars = [...w]
    const at = shuffle(r, chars.map((_, k) => k).filter((k) => F.includes(split(chars[k]).jong || '-')))[0]
    const a = split(chars[at]).jong; answers.push(`${a} (${w})`)
    // 다른 받침을 넣어도 그림과 헷갈리지 않도록 보기는 두 개만
    const opts = shuffle(r, [a, shuffle(r, [...F].filter((x) => x !== a))[0]])
    let svg = ''
    chars.forEach((c, k) => {
      const x = k * S, f = S * .8, d = split(c)
      svg += `<rect x="${x}" y="0" width="${S}" height="${S}"/>`
      if (k !== at) svg += `<text class="model" x="${x + S / 2}" y="${S * .5 + f * .4}" font-size="${f}">${c}</text>`
      else svg += `<g transform="translate(${x + S / 2} 0) scale(1 .66)"><text class="model" x="0" y="${S * .5 + f * .36}" font-size="${f}">${join(d.cho, d.jung)}</text></g><rect class="hole" x="${x + S * .27}" y="${S * .6}" width="${S * .46}" height="${S * .35}"/>`
    })
    const W = chars.length * S
    return `<div class="card fill">${no(i)}<div class="top"><span class="emo">${e}</span><p class="opts">${opts.map((o) => `<i>${o}</i>`).join('')}</p></div><svg class="grid" style="width:${W * .88}mm;height:${S * .88}mm" viewBox="-.4 -.4 ${W + .8} ${S + .8}">${svg}</svg></div>`
  }).join('')
  return { html: `<div class="two">${html}</div>`, answers }
}

export function sentenceRows(list: string[]): string {
  return `<div class="${few(list.length)}">${list.map((s, i) => {
    const cells = [...s].map((t): Cell => ({ t }))
    while (cells.length % 10) cells.push({})
    return `<div class="sent"><p>${no(i)}${esc(s)}</p>${grid([...cells, ...cells.map(() => ({}))], 10, 16.6)}</div>`
  }).join('')}</div>`
}
export const talk = (id: string) => (): Body => ({ html: sentenceRows(TALKS.find((t) => t.id === id)!.list) })

/** 받아쓰기: 문제는 정답지에만 나온다 */
export function dictation(r: Rng): Body {
  const list = [...draw(r, [...PLAIN, ...BATCHIM].filter(([w]) => w.length > 1), 6).map((x) => x[0]), ...draw(r, TALKS.flatMap((t) => t.list), 2)]
  return { html: `<div class="stack">${list.map((_, i) => `<div class="dict">${no(i)}${grid(times(10, {}), 10, 16.6)}</div>`).join('')}</div>`, answers: list }
}

/** 직접 입력한 글: 띄어쓰기가 있거나 5글자가 넘으면 문장, 아니면 낱말로 배치하고 장을 나눈다. */
export function customPages(raw: string): Body[] {
  const items = [...new Set(raw.split(/\n|,(?!\s*[^,\n]*[?!.])/).map((s) => s.trim()).filter(Boolean))]
  const isSent = (s: string) => /\s/.test(s) || [...s].length > 5
  const words = items.filter((s) => !isSent(s)), sents = items.filter(isSent), out: Body[] = []
  for (let i = 0; i < words.length; i += 7) out.push({ html: wordRows(words.slice(i, i + 7).map((w): Word => [esc(w), '✏️'])).replaceAll('✏️', '') })
  let page: string[] = [], rows = 0
  for (const s of sents.map((x) => [...x].slice(0, 50).join(''))) {
    const need = Math.ceil([...s].length / 10) * 2
    if (rows + need > 10 && page.length) { out.push({ html: sentenceRows(page) }); page = []; rows = 0 }
    page.push(s); rows += need
  }
  if (page.length) out.push({ html: sentenceRows(page) })
  return out
}
