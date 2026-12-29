import assert from 'node:assert/strict'
import test from 'node:test'
import { BATCHIM, PLAIN, TALKS, THEMES } from '../src/data.ts'
import { join, split } from '../src/kit.ts'
import { customPages } from '../src/korean.ts'
import { DAYS, KINDS, PLAN, byId, daySheet, pickSheet } from '../src/sheets.ts'

const text = (h: string) => h.replace(/<[^>]+>/g, ' ')
test('30일 계획이 빠짐없이 만들어지고 다시 뽑아도 같다', () => {
  for (const s of ['국어', '수학'] as const) {
    assert.equal(PLAN[s].length, DAYS)
    PLAN[s].forEach((id) => assert.ok(byId(id), id))
    for (let d = 1; d <= DAYS; d++) assert.equal(daySheet(s, d, 1).body.html, daySheet(s, d, 1).body.html)
  }
})
test('모든 종류가 여러 번 뽑아도 깨진 값이 없다', () => {
  for (const k of KINDS) for (let i = 0; i < 60; i++) {
    const { html, answers = [] } = pickSheet(k.id, i % 10, i).body
    assert.doesNotMatch(html, /undefined|NaN/, k.id)
    answers.forEach((a) => assert.doesNotMatch(a, /undefined|NaN|^$/, k.id))
  }
})
const calc = (a: number, op: string, b: number) => (op === '+' ? a + b : a - b)
test('수학은 숫자 식만, 모든 수가 20 이하이고 정답이 맞고 한 장에 같은 문제가 없다', () => {
  for (const k of KINDS.filter((x) => x.subject === '수학')) for (let i = 0; i < 400; i++) {
    const { html, answers } = pickSheet(k.id, i % 10, i).body
    assert.doesNotMatch(html, /\p{Extended_Pictographic}|<svg/u)
    const qs = [...html.matchAll(/class="eq(?: gap)?">(.*?)<\/span><\/div>/g)].map((x, n) => x[1].replace(/<span class="box"><\/span>|<span class="box">$/, answers![n]))
    assert.equal(qs.length, answers!.length)
    assert.equal(new Set(qs).size, qs.length, k.id)
    const max = /5$/.test(k.id) ? 5 : /10$/.test(k.id) ? 10 : 20
    for (const q of qs) {
      const [a, op, b, x, c, , d] = q.split(' ')
      if (x !== '=') {
        const mid = calc(+a, op, +b)
        assert.equal(calc(mid, x, +c), +d, q)
        for (const n of [a, b, mid, c, d]) assert.ok(+n >= 1 && +n <= 20, q)
        continue
      }
      assert.equal(calc(+a, op, +b), +c, k.id + ' ' + q)
      for (const n of [a, b, c]) assert.ok(+n >= 0 && +n <= max, k.id + ' ' + q)
      const carry = op === '+' ? (+a % 10) + (+b % 10) > 9 : +a % 10 < +b % 10
      if (['ae', 'se', 'mixe'].includes(k.id)) assert.ok(!carry, q)
      if (['ac', 'sc', 'mixc'].includes(k.id)) assert.ok(carry, q)
    }
    assert.equal(qs.length, ['a5', 's5', 'gap10'].includes(k.id) ? 12 : ['mix5', 'a10', 's10', 'mix10'].includes(k.id) ? 14 : 20, k.id)
  }
})
test('낱말과 문장 자료', () => {
  PLAIN.forEach(([w]) => [...w].forEach((c) => assert.equal(split(c).jong, '', w)))
  BATCHIM.forEach(([w]) => assert.ok([...w].some((c) => split(c).jong), w))
  TALKS.forEach((t) => { assert.equal(t.list.length, 5); t.list.forEach((s) => assert.ok([...s].length <= 10, s)) })
  THEMES.forEach((t) => {
    assert.equal(new Set(t.words.map((w) => w[0])).size, 7, t.name)
    assert.ok([0, 7].includes(t.words.filter((w) => w[1]).length), t.name)
  })
  const pics = [...PLAIN, ...BATCHIM].map((w) => w[1]); assert.equal(new Set(pics).size, pics.length, '그림 겹침')
  for (const c of '한글뷁의') { const d = split(c); assert.equal(join(d.cho, d.jung, d.jong), c) }
})
test('직접 쓰기는 장을 나누고 태그를 막는다', () => {
  assert.equal(customPages('').length, 0)
  assert.equal(customPages('가\n나\n다\n라\n마\n바\n사\n아').length, 2)
  assert.doesNotMatch(customPages('<b>\n<img src=x>').map((p) => p.html).join(''), /<b>\n|<img/)
  assert.match(text(customPages('친구야, 안녕?')[0].html), /친구야, 안녕\?/)
})
