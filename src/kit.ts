import { DIGITS, STROKES, type P } from './data.ts'

export type Rng = () => number
export function rng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1))
export function shuffle<T>(r: Rng, list: readonly T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
/** 모든 후보에서 겹치지 않게 뽑고, 모자라면 다시 섞어 채운다. */
export function draw<T>(r: Rng, all: readonly T[], n: number): T[] {
  const out: T[] = []
  while (out.length < n) out.push(...shuffle(r, all))
  return out.slice(0, n)
}
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ']
const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ']
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']
export function split(ch: string) {
  const c = ch.charCodeAt(0) - 0xac00
  return { cho: CHO[Math.floor(c / 588)], jung: JUNG[Math.floor((c % 588) / 28)], jong: JONG[c % 28] }
}
export const join = (cho: string, jung: string, jong = '') =>
  String.fromCharCode(0xac00 + CHO.indexOf(cho) * 588 + JUNG.indexOf(jung) * 28 + JONG.indexOf(jong))

export type Cell = { t?: string; k?: 'model' | 'trace' }
/** 십자 점선이 있는 네모칸. size는 mm. */
export function grid(cells: Cell[], cols: number, size: number, cls = ''): string {
  const rows = Math.ceil(cells.length / cols), w = Math.min(cols, cells.length) * size, h = rows * size, m = .4
  let s = `<svg class="grid ${cls}" style="width:${w + m * 2}mm;height:${h + m * 2}mm" viewBox="${-m} ${-m} ${w + m * 2} ${h + m * 2}">`
  cells.forEach((c, i) => {
    const x = (i % cols) * size, y = Math.floor(i / cols) * size, f = size * .78 * (/[ㄱ-ㅣ]/.test(c.t ?? '') ? 1.25 : 1)
    s += `<path class="cross" d="M${x + size / 2} ${y}v${size}M${x} ${y + size / 2}h${size}"/><rect x="${x}" y="${y}" width="${size}" height="${size}"/>`
    if (c.t && c.t !== ' ') s += `<text class="${c.k ?? 'trace'}" x="${x + size / 2}" y="${y + size * .5 + f * (/[0-9]/.test(c.t) ? .37 : .4)}" font-size="${f}">${esc(c.t)}</text>`
  })
  return s + '</svg>'
}
/** 획 번호와 방향 화살표 */
export function strokes(ch: string, size: number): string {
  const list = STROKES[ch] ?? DIGITS[ch]
  let base = '', arrows = '', nums = ''
  list.forEach((st, i) => {
    const pts: P[] = 'p' in st ? st.p : Array.from({ length: 41 }, (_, k) => {
      const t = -Math.PI / 2 - (k / 40) * Math.PI * 2; return [st.c[0] + st.c[2] * Math.cos(t), st.c[1] + st.c[2] * Math.sin(t)]
    })
    const v = pts.map(([x, y]) => [x * 100, y * 100])
    const line = v.map((q) => q.map((n) => n.toFixed(1)).join(',')).join(' ')
    base += `<polyline class="ink" points="${line}"/>`
    const e = v[v.length - 1]
    let b = v.length - 2
    while (b > 0 && Math.hypot(e[0] - v[b][0], e[1] - v[b][1]) < 7) b--
    const a = Math.atan2(e[1] - v[b][1], e[0] - v[b][0]), A = (d: number) => `${(e[0] - 9 * Math.cos(a + d)).toFixed(1)},${(e[1] - 9 * Math.sin(a + d)).toFixed(1)}`
    arrows += `<polyline class="way" points="${line}"/><polyline class="way" points="${A(.55)} ${e.join(',')} ${A(-.55)}"/>`
    const n = st.n ?? [pts[0][0] - .13, pts[0][1] - .1]
    nums += `<circle cx="${n[0] * 100}" cy="${n[1] * 100}" r="7.5"/><text x="${n[0] * 100}" y="${n[1] * 100 + 3.7}">${i + 1}</text>`
  })
  return `<svg class="strokes" style="width:${size}mm;height:${size}mm" viewBox="-6 -8 112 116">${base}${arrows}${nums}</svg>`
}
export type Body = { html: string; answers?: string[] }
export const no = (i: number) => `<b class="no">${i + 1}</b>`
export const box = (v?: number | string) => `<span class="box">${v ?? ''}</span>`
