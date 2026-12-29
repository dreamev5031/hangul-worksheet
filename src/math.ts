import { box, draw, int, no, shuffle, type Body, type Rng } from './kit.ts'

const THINGS = ['🍎', '🍓', '⭐', '🐥', '🌸', '🎈', '🐟', '🍪', '🚗', '🍋']
const many = (e: string, n: number, off = 0) => `<span class="many">${Array.from({ length: n }, (_, i) => `<i class="${i >= n - off ? 'x' : ''}">${e}</i>`).join('')}</span>`

export function count(r: Rng): Body {
  const ns = [...shuffle(r, [1, 2, 3, 4]).slice(0, 2), ...shuffle(r, [5, 6, 7, 8, 9]), int(r, 6, 9)]
  const a = shuffle(r, ns), e = draw(r, THINGS, 8)
  return { html: `<div class="two">${a.map((n, i) => `<div class="card count">${no(i)}${many(e[i], n)}${box()}</div>`).join('')}</div>`, answers: a.map(String) }
}
function order(r: Rng, max: number): Body {
  const ans: string[] = []
  if (max === 50) {
    const hide = new Set([0, 1, 2, 3, 4].flatMap((row) => shuffle(r, [2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, row < 2 ? 4 : 5).map((c) => row * 10 + c)))
    const cells = Array.from({ length: 50 }, (_, i) => `<span class="${hide.has(i + 1) ? 'q' : ''}">${hide.has(i + 1) ? '' : i + 1}</span>`).join('')
    const rows = draw(r, [11, 14, 17, 21, 24, 27, 32, 35, 38, 41, 44], 4).map((s, i) => {
      const q = shuffle(r, [1, 2, 3, 4]).slice(0, 2).sort(); ans.push(q.map((k) => s + k).join(', '))
      return `<div class="line">${no(i)}${[0, 1, 2, 3, 4, 5].map((k) => box(q.includes(k) ? '' : s + k)).join('<u></u>')}</div>`
    }).join('')
    return { html: `<p class="say">1부터 50까지 빈칸에 알맞은 수를 써 보세요.</p><div class="fifty">${cells}</div><p class="say">순서에 맞게 빈칸을 채워 보세요.</p><div class="stack">${rows}</div>`, answers: ['표는 1~50 순서대로', ...ans.map((a, i) => `${i + 1}번 ${a}`)] }
  }
  const len = 6, starts = draw(r, Array.from({ length: max - len + 1 }, (_, i) => i + 1), 7)
  const html = starts.map((s, i) => {
    const down = i >= 5, seq = Array.from({ length: len }, (_, k) => (down ? s + len - 1 - k : s + k))
    const q = shuffle(r, [1, 2, 3, 4, 5]).slice(0, i < 2 ? 2 : 3).sort(); ans.push(q.map((k) => seq[k]).join(', '))
    return `${down && i === 5 ? '<p class="say">이번에는 거꾸로 세어 써 보세요.</p>' : ''}<div class="line">${no(i)}${seq.map((n, k) => box(q.includes(k) ? '' : n)).join('<u></u>')}</div>`
  }).join('')
  return { html: `<div class="stack">${html}</div>`, answers: ans }
}
export const order9 = (r: Rng) => order(r, 9)
export const order20 = (r: Rng) => order(r, 20)
export const order50 = (r: Rng) => order(r, 50)

function around(r: Rng, lo: number, hi: number): Body {
  const ns = draw(r, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), 8)
  return { html: `<div class="tags"><span>1만큼 더 작은 수</span><span>1만큼 더 큰 수</span></div><div class="stack">${ns.map((n, i) => `<div class="line near">${no(i)}${box()}<u></u><strong>${n}</strong><u></u>${box()}</div>`).join('')}</div>`, answers: ns.map((n) => `${n - 1}, ${n + 1}`) }
}
export const around9 = (r: Rng) => around(r, 1, 8)
export const around50 = (r: Rng) => around(r, 11, 49)

function bigger(r: Rng, lo: number, hi: number): Body {
  const seen = new Set<string>(), ps: number[][] = []
  while (ps.length < 10) { const a = int(r, lo, hi), b = int(r, lo, hi), k = [a, b].sort().join(); if (a !== b && !seen.has(k)) { seen.add(k); ps.push([a, b]) } }
  const pick = (i: number) => (i < 6 ? Math.max : Math.min)(...ps[i])
  const c = (i: number) => `<div class="card cmp">${no(i)}<b>${ps[i][0]}</b><b>${ps[i][1]}</b></div>`
  return { html: `<p class="say">더 <em>큰</em> 수에 ○표 하세요.</p><div class="two" style="flex:3">${[0, 1, 2, 3, 4, 5].map(c).join('')}</div><p class="say">더 <em>작은</em> 수에 ○표 하세요.</p><div class="two" style="flex:2">${[6, 7, 8, 9].map(c).join('')}</div>`, answers: ps.map((_, i) => String(pick(i))) }
}
export const bigger9 = (r: Rng) => bigger(r, 1, 9)
export const bigger50 = (r: Rng) => bigger(r, 10, 50)

function bonds(r: Rng, ten: boolean): Body {
  const all: number[][] = []
  for (let n = ten ? 10 : 3; n <= (ten ? 10 : 9); n++) for (let a = 1; a < n; a++) all.push([n, a])
  const ps = draw(r, all, 8), ans: string[] = []
  const html = ps.map(([n, a], i) => {
    const up = i < 4, bubble = (x: number, y: number, t: string | number) => `<circle cx="${x}" cy="${y}" r="10.5" class="${t === '' ? 'q' : ''}"/>${t === '' ? '' : `<text x="${x}" y="${y + 4.2}">${t}</text>`}`
    ans.push(String(up && !ten ? n : n - a))
    const top = up ? [[20, a], [56, ten ? '' : n - a]] : [[38, n]], bot = up ? [[38, ten ? n : '']] : [[20, a], [56, '']]
    const T = 12, B = 42, lines = up ? `M20 ${T}L38 ${B}L56 ${T}` : `M20 ${B}L38 ${T}L56 ${B}`
    return `<div class="card bond">${no(i)}<svg viewBox="0 0 76 54"><path d="${lines}"/>${top.map(([x, t]) => bubble(x as number, T, t)).join('')}${bot.map(([x, t]) => bubble(x as number, B, t)).join('')}</svg></div>`
  })
  return { html: `<p class="say">${ten ? '모아서 <em>10</em>이 되려면 몇이 더 있어야 할까요?' : '두 수를 <em>모아서</em> 빈칸에 써 보세요.'}</p><div class="two">${html.slice(0, 4).join('')}</div><p class="say">수를 둘로 <em>갈라서</em> 빈칸에 써 보세요.</p><div class="two">${html.slice(4).join('')}</div>`, answers: ans }
}
export const bonds9 = (r: Rng) => bonds(r, false)
export const bonds10 = (r: Rng) => bonds(r, true)

export type Eq = { a: number; b: number; op: '+' | '−' }
export const solve = ({ a, b, op }: Eq) => (op === '+' ? a + b : a - b)
const ADD: Eq[] = [], SUB: Eq[] = []
for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) { if (a + b <= 9) ADD.push({ a, b, op: '+' }); if (a > b) SUB.push({ a, b, op: '−' }) }
const ADD0: Eq[] = [{ a: 0, b: 6, op: '+' }, { a: 4, b: 0, op: '+' }], SUB0: Eq[] = [{ a: 5, b: 5, op: '−' }, { a: 7, b: 0, op: '−' }]
const eq = (q: Eq) => `<span class="eq">${q.a} ${q.op} ${q.b} = ${box()}</span>`

function pictureEq(r: Rng, qs: Eq[], add: boolean): Body {
  const e = draw(r, THINGS, qs.length)
  return { html: `<div class="stack">${qs.map((q, i) => `<div class="card pic">${no(i)}<div class="scene">${add ? `${many(e[i], q.a)}<b>＋</b>${many(e[i], q.b)}` : many(e[i], q.a, q.b)}</div>${eq(q)}</div>`).join('')}</div>`, answers: qs.map((q) => String(solve(q))) }
}
const ADD5 = ADD.filter((q) => solve(q) <= 5), SUB5 = SUB.filter((q) => q.a <= 5)
/** 처음 두 장은 5까지, 그다음부터 9까지 */
export const addPic = (r: Rng, v: number) => pictureEq(r, draw(r, v < 2 ? ADD5 : ADD, 6), true)
export const subPic = (r: Rng, v: number) => pictureEq(r, draw(r, v < 2 ? SUB5 : SUB, 6), false)
const plain = (qs: Eq[]): Body => ({ html: `<div class="two eqs">${qs.map((q, i) => `<div>${no(i)}${eq(q)}</div>`).join('')}</div>`, answers: qs.map((q) => String(solve(q))) })
export const add = (r: Rng) => plain(shuffle(r, [...draw(r, ADD, 13), draw(r, ADD0, 1)[0]]))
export const sub = (r: Rng) => plain(shuffle(r, [...draw(r, SUB, 13), draw(r, SUB0, 1)[0]]))
export const add5 = (r: Rng) => plain(shuffle(r, [...ADD5, { a: 0, b: int(r, 1, 5), op: '+' }, { a: int(r, 1, 5), b: 0, op: '+' }]))
export const sub5 = (r: Rng) => plain(shuffle(r, [...SUB5, { a: int(r, 1, 2), b: 0, op: '−' }, ((n) => ({ a: n, b: n, op: '−' as const }))(int(r, 3, 5))]))
export const mixed5 = (r: Rng) => plain(shuffle(r, [...draw(r, ADD5, 7), ...draw(r, SUB5, 7)]))
export function blanks(r: Rng): Body {
  const qs = shuffle(r, [...draw(r, ADD, 8).map((q, i) => ({ ...q, hide: i < 5 ? 'b' : 'a' })), ...draw(r, SUB, 4).map((q) => ({ ...q, hide: 'b' }))])
  return {
    html: `<div class="two eqs">${qs.map((q, i) => `<div>${no(i)}<span class="eq gap">${q.hide === 'a' ? box() : q.a} ${q.op} ${q.hide === 'b' ? box() : q.b} = ${solve(q)}</span></div>`).join('')}</div>`,
    answers: qs.map((q) => String(q.hide === 'a' ? q.a : q.b)),
  }
}
const PLUS: [string, (a: number, b: number) => string][] = [
  ['🍎', (a, b) => `사과가 ${a}개 있어요. ${b}개를 더 샀어요. 사과는 모두 몇 개일까요?`],
  ['🦋', (a, b) => `나비 ${a}마리가 있어요. ${b}마리가 더 날아왔어요. 나비는 모두 몇 마리일까요?`],
  ['🎈', (a, b) => `풍선을 ${a}개 불었어요. ${b}개를 더 불었어요. 풍선은 모두 몇 개일까요?`],
  ['🚌', (a, b) => `버스에 ${a}명이 타고 있어요. ${b}명이 더 탔어요. 모두 몇 명일까요?`],
  ['🍪', (a, b) => `과자를 어제 ${a}개, 오늘 ${b}개 먹었어요. 모두 몇 개를 먹었을까요?`],
  ['🐟', (a, b) => `빨간 물고기 ${a}마리와 파란 물고기 ${b}마리가 있어요. 모두 몇 마리일까요?`],
]
const MINUS: [string, (a: number, b: number) => string][] = [
  ['🍓', (a, b) => `딸기가 ${a}개 있어요. ${b}개를 먹었어요. 남은 딸기는 몇 개일까요?`],
  ['🐦', (a, b) => `새 ${a}마리가 앉아 있어요. ${b}마리가 날아갔어요. 남은 새는 몇 마리일까요?`],
  ['🍬', (a, b) => `사탕이 ${a}개 있어요. 친구에게 ${b}개를 주었어요. 남은 사탕은 몇 개일까요?`],
  ['🚌', (a, b) => `버스에 ${a}명이 타고 있어요. ${b}명이 내렸어요. 남은 사람은 몇 명일까요?`],
  ['🍞', (a, b) => `빵이 ${a}개, 우유가 ${b}개 있어요. 빵은 우유보다 몇 개 더 많을까요?`],
]
export function stories(r: Rng): Body {
  const plus = shuffle(r, PLUS).slice(0, 3), minus = shuffle(r, MINUS).slice(0, 2), qa = draw(r, ADD, 3), qs = draw(r, SUB, 2)
  const all = shuffle(r, [...plus.map(([e, t], i) => ({ e, t, q: qa[i] })), ...minus.map(([e, t], i) => ({ e, t, q: qs[i] }))])
  return {
    html: `<div class="stack">${all.map(({ e, t, q }, i) => `<div class="card story">${no(i)}<span class="emo">${e}</span><div><p>${t(q.a, q.b).replace(/([.]) /g, '$1<br>')}</p><p class="expr">식 ${box()}<i class="op"></i>${box()} = ${box()}</p></div></div>`).join('')}</div>`,
    answers: all.map(({ q }) => `${q.a} ${q.op} ${q.b} = ${solve(q)}`),
  }
}
export const mixed = (r: Rng) => plain(shuffle(r, [...draw(r, ADD, 7), ...draw(r, SUB, 7)]))

function tens(r: Rng, lo: number, hi: number): Body {
  const ns = draw(r, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), 6)
  const frame = (k: number) => `<svg viewBox="0 0 26 11" class="ten"><rect width="25" height="10" x=".5" y=".5" class="${k === 10 ? 'full' : 'loose'}"/>${Array.from({ length: k }, (_, i) => `<circle cx="${3 + (i % 5) * 5}" cy="${i < 5 ? 3.2 : 7.8}" r="1.8"/>`).join('')}</svg>`
  return {
    html: `<div class="stack">${ns.map((n, i) => `<div class="card tens">${no(i)}<div class="frames">${Array.from({ length: Math.floor(n / 10) }, () => frame(10)).join('')}${n % 10 ? frame(n % 10) : ''}</div><p>10개씩 묶음 ${box()}개<br>낱개 ${box()}개</p><p class="sum">모두 ${box()}</p></div>`).join('')}</div>`,
    answers: ns.map((n) => `묶음 ${Math.floor(n / 10)}, 낱개 ${n % 10}, 모두 ${n}`),
  }
}
export const tens20 = (r: Rng) => tens(r, 11, 20)
export const tens50 = (r: Rng) => tens(r, 21, 50)

const CUBE = '<svg viewBox="0 0 30 26"><path d="M4 9l6-6h16v13l-6 6H4z"/><path d="M4 9h16v13M20 9l6-6"/></svg>'
const CAN = '<svg viewBox="0 0 30 26"><path d="M6 6v14c0 2 4 4 9 4s9-2 9-4V6"/><ellipse cx="15" cy="6" rx="9" ry="3.6"/></svg>'
const BALL = '<svg viewBox="0 0 30 26"><circle cx="15" cy="13" r="10.5"/><path d="M4.5 13c3 4 18 4 21 0" stroke-dasharray="1.5 1.5"/></svg>'
export function solids(r: Rng): Body {
  const S: [string, number][] = [['📦', 0], ['🎁', 0], ['📺', 0], ['🥫', 1], ['🥁', 1], ['🔋', 1], ['🛢️', 1], ['⚽', 2], ['🏀', 2], ['⚾', 2], ['🔮', 2]]
  const by = [0, 1, 2].flatMap((k) => shuffle(r, S.filter((s) => s[1] === k)).slice(0, 3)).slice(0, 9), items = shuffle(r, by).slice(0, 8)
  return { html: `<div class="stack tight">${items.map(([e], i) => `<div class="card solid">${no(i)}<span class="emo">${e}</span><u></u>${CUBE}${CAN}${BALL}</div>`).join('')}</div>`, answers: items.map(([, k]) => ['상자', '둥근기둥', '공'][k]) }
}
export function measure(r: Rng): Body {
  const bar = (w: number, c: string) => `<svg viewBox="0 0 80 14"><rect x="1" y="4" width="${w}" height="6" rx="3" fill="${c}"/></svg>`
  const rectS = (w: number) => `<svg viewBox="0 0 80 40"><rect x="${40 - w / 2}" y="${20 - w * .3}" width="${w}" height="${w * .6}" rx="1" fill="#cfe3f5" stroke="#4c7ea8"/></svg>`
  const cup = (h: number) => `<svg viewBox="0 0 80 40"><rect x="30" y="${38 - h}" width="20" height="${h}" fill="#bfe0f2"/><path d="M29 3v35h22V3" fill="none" stroke="#555"/></svg>`
  const tree = (h: number) => `<svg viewBox="0 0 80 40"><rect x="38" y="${38 - h * .4}" width="4" height="${h * .4}" fill="#a87b52"/><path d="M40 ${38 - h}l${h * .28} ${h * .7}h${-h * .56}z" fill="#8cc196"/><path d="M15 38h50" stroke="#999"/></svg>`
  const e = (s: string) => `<span class="emo">${s}</span>`
  const Q: [string, string, string, string][] = [
    ['더 <em>긴</em> 것에 ○표 하세요.', bar(72, '#f2a65a'), bar(48, '#7fb3d5'), '긴'],
    ['더 <em>짧은</em> 것에 ○표 하세요.', bar(34, '#8cc196'), bar(64, '#e58fa0'), '짧은'],
    ['더 <em>높은</em> 나무에 ○표 하세요.', tree(35), tree(22), '높은'],
    ['더 <em>무거운</em> 것에 ○표 하세요.', e('🐘'), e('🐭'), '무거운'],
    ['더 <em>가벼운</em> 것에 ○표 하세요.', e('🎈'), e('🚗'), '가벼운'],
    ['더 <em>넓은</em> 것에 ○표 하세요.', rectS(60), rectS(32), '넓은'],
    ['물이 더 <em>많은</em> 컵에 ○표 하세요.', cup(28), cup(12), '많은'],
    ['물이 더 <em>적은</em> 컵에 ○표 하세요.', cup(9), cup(24), '적은'],
  ]
  const ans: string[] = []
  const html = shuffle(r, Q).slice(0, 6).map(([t, good, bad], i) => {
    const left = r() < .5; ans.push(left ? '왼쪽' : '오른쪽')
    return `<div class="card mea"><p>${no(i)}${t}</p><div><span>${left ? good : bad}</span><span>${left ? bad : good}</span></div></div>`
  }).join('')
  return { html: `<div class="stack">${html}</div>`, answers: ans }
}
