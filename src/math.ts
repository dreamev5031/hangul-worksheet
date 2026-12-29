import { box, draw, int, no, shuffle, type Body, type Rng } from './kit.ts'

export type Eq = { a: number; b: number; op: '+' | '−' }
export const solve = ({ a, b, op }: Eq) => (op === '+' ? a + b : a - b)

const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
const ALL: Eq[] = range(1, 20).flatMap((a) => range(1, 20).flatMap((b): Eq[] => [{ a, b, op: '+' }, { a, b, op: '−' }])).filter((q) => (q.op === '+' ? solve(q) <= 20 : solve(q) >= 1))
const plus = (f: (q: Eq) => boolean) => ALL.filter((q) => q.op === '+' && f(q))
const minus = (f: (q: Eq) => boolean) => ALL.filter((q) => q.op === '−' && f(q))

const ADD5 = plus((q) => solve(q) <= 5), SUB5 = minus((q) => q.a <= 5)
const ADD10 = plus((q) => solve(q) <= 10), SUB10 = minus((q) => q.a <= 10)
/** 십몇 ± 몇: 받아올림·받아내림 없음 (13 + 4, 4 + 13, 17 − 4, 17 − 10) */
const ADD_EASY = plus((q) => solve(q) > 10 && solve(q) < 20 && (q.a >= 10) !== (q.b >= 10) && (q.a % 10) + (q.b % 10) <= 9)
const SUB_EASY = minus((q) => q.a > 10 && q.a < 20 && q.b <= 10 && q.b % 10 <= q.a % 10)
/** 받아올림·받아내림 있음 (8 + 5, 13 − 5) */
const ADD_CARRY = plus((q) => q.a < 10 && q.b < 10 && solve(q) > 10)
const SUB_CARRY = minus((q) => q.a > 10 && q.a < 20 && q.b < 10 && q.b > q.a % 10)

const eq = (q: Eq) => `<span class="eq">${q.a} ${q.op} ${q.b} = ${box()}</span>`
const plain = (qs: Eq[]): Body => ({ html: `<div class="two eqs">${qs.map((q, i) => `<div>${no(i)}${eq(q)}</div>`).join('')}</div>`, answers: qs.map((q) => String(solve(q))) })
const some = (pool: Eq[], n = 14) => (r: Rng) => plain(draw(r, pool, n))
const both = (a: Eq[], s: Eq[]) => (r: Rng) => plain(shuffle(r, [...draw(r, a, 7), ...draw(r, s, 7)]))

export const add5 = (r: Rng) => plain(shuffle(r, [...ADD5, { a: 0, b: int(r, 1, 5), op: '+' }, { a: int(r, 1, 5), b: 0, op: '+' }]))
export const sub5 = (r: Rng) => plain(shuffle(r, [...SUB5, { a: int(r, 1, 2), b: 0, op: '−' }, ((n) => ({ a: n, b: n, op: '−' as const }))(int(r, 3, 5))]))
export const mixed5 = both(ADD5, SUB5)
export const add10 = some(ADD10), sub10 = some(SUB10), mixed10 = both(ADD10, SUB10)
export const addEasy = some(ADD_EASY), subEasy = some(SUB_EASY), mixedEasy = both(ADD_EASY, SUB_EASY)
export const addCarry = some(ADD_CARRY), subCarry = some(SUB_CARRY), mixedCarry = both(ADD_CARRY, SUB_CARRY)
/** 20까지 모두 섞기: 쉬운 것과 받아올림·받아내림을 고르게 */
export const mixed20 = (r: Rng) => plain(shuffle(r, [...draw(r, ADD_EASY, 3), ...draw(r, ADD_CARRY, 4), ...draw(r, SUB_EASY, 3), ...draw(r, SUB_CARRY, 4)]))

const gaps = (add: Eq[], sub: Eq[]) => (r: Rng): Body => {
  const qs = shuffle(r, [...draw(r, add, 8).map((q, i) => ({ ...q, hide: i < 5 ? 'b' : 'a' })), ...draw(r, sub, 4).map((q) => ({ ...q, hide: 'b' }))])
  return {
    html: `<div class="two eqs">${qs.map((q, i) => `<div>${no(i)}<span class="eq gap">${q.hide === 'a' ? box() : q.a} ${q.op} ${q.hide === 'b' ? box() : q.b} = ${solve(q)}</span></div>`).join('')}</div>`,
    answers: qs.map((q) => String(q.hide === 'a' ? q.a : q.b)),
  }
}
export const gap10 = gaps(ADD10, SUB10)
export const gap20 = gaps([...ADD_EASY, ...ADD_CARRY], [...SUB_EASY, ...SUB_CARRY])
