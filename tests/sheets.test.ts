import assert from 'node:assert/strict'
import test from 'node:test'
import { BATCHIM, PLAIN, SENTENCES } from '../src/data.ts'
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
test('덧셈·뺄셈은 답이 맞고 0~9 안이며 한 장에 같은 문제가 없다', () => {
  for (const id of ['a5', 's5', 'mix5', 'a', 's', 'mix', 'ap', 'sp']) for (let i = 0; i < 300; i++) {
    const { html, answers } = pickSheet(id, i % 10, i).body
    const qs = [...html.matchAll(/class="eq">(\d+) ([+−]) (\d+)/g)]
    assert.equal(qs.length, answers!.length)
    assert.equal(new Set(qs.map((q) => q[0])).size, qs.length)
    qs.forEach((q, n) => { const v = q[2] === '+' ? +q[1] + +q[3] : +q[1] - +q[3]; assert.equal(String(v), answers![n]); assert.ok(v >= 0 && v <= 9) })
  }
})
test('세기 그림 개수와 정답이 같다', () => {
  for (let i = 0; i < 200; i++) {
    const { html, answers } = pickSheet('count', i % 10, i).body
    assert.deepEqual(html.split('class="card count"').slice(1).map((c) => String(c.match(/<i /g)!.length)), answers)
  }
})
test('묶어 세기 점 개수와 정답이 같다', () => {
  for (const id of ['t20', 't50']) for (let i = 0; i < 200; i++) {
    const { html, answers } = pickSheet(id, i % 10, i).body
    html.split('class="card tens"').slice(1).forEach((c, n) => assert.ok(answers![n].endsWith('모두 ' + c.match(/<circle/g)!.length)))
  }
})
test('크기 비교 정답이 맞다', () => {
  for (const id of ['c9', 'c50']) for (let i = 0; i < 200; i++) {
    const { html, answers } = pickSheet(id, i % 10, i).body
    html.split('class="card cmp"').slice(1).forEach((c, n) => {
      const [, a, b] = c.match(/<b>(\d+)<\/b><b>(\d+)/)!
      assert.equal(answers![n], String((n < 6 ? Math.max : Math.min)(+a, +b)))
    })
  }
})
test('모으기·가르기 합이 맞다', () => {
  for (const id of ['b9', 'b10']) for (let i = 0; i < 200; i++) {
    const { html, answers } = pickSheet(id, i % 10, i).body
    html.split('class="card bond"').slice(1).forEach((c, n) => {
      const v = [...c.matchAll(/<text[^>]*>(\d+)</g)].map((x) => +x[1])
      assert.equal(+answers![n], n < 4 && id === 'b9' ? v[0] + v[1] : Math.abs(v[0] - v[1]))
    })
  }
})
test('낱말과 문장 자료', () => {
  PLAIN.forEach(([w]) => [...w].forEach((c) => assert.equal(split(c).jong, '', w)))
  BATCHIM.forEach(([w]) => assert.ok([...w].some((c) => split(c).jong), w))
  SENTENCES.forEach((s) => assert.ok([...s].length <= 10, s))
  for (const c of '한글뷁의') { const d = split(c); assert.equal(join(d.cho, d.jung, d.jong), c) }
})
test('직접 쓰기는 장을 나누고 태그를 막는다', () => {
  assert.equal(customPages('').length, 0)
  assert.equal(customPages('가\n나\n다\n라\n마\n바\n사\n아').length, 2)
  assert.doesNotMatch(customPages('<b>\n<img src=x>').map((p) => p.html).join(''), /<b>\n|<img/)
  assert.match(text(customPages('친구야, 안녕?')[0].html), /친구야, 안녕\?/)
})
test('빈칸 채우기와 이야기 문제 정답이 맞다', () => {
  const ok = (a: number, op: string, b: number, c: number) => assert.equal(op === '+' ? a + b : a - b, c)
  for (let i = 0; i < 300; i++) {
    const g = pickSheet('gap', i % 10, i).body
    const qs = [...g.html.matchAll(/class="eq gap">(.*?)<\/span><\/div>/g)].map((x, n) => x[1].replace(/<span class="box"><\/span>/, g.answers![n]))
    assert.equal(qs.length, 12)
    qs.forEach((q) => { const [a, op, b, , c] = q.split(' '); ok(+a, op, +b, +c) })
    const s = pickSheet('story', i % 10, i).body
    s.html.split('class="card story"').slice(1).forEach((c, n) => {
      const nums = [...text(c.split('<div>')[1]).matchAll(/\d+/g)].map((x) => +x[0]), [a, op, b, , v] = s.answers![n].split(' ')
      assert.deepEqual(nums, [+a, +b]); ok(+a, op, +b, +v)
      assert.equal(op, /더 (샀|날|불|탔)|어제|빨간/.test(c) ? '+' : '−')
    })
  }
})
