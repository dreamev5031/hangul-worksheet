import * as K from './korean.ts'
import * as M from './math.ts'
import { TALKS, THEMES } from './data.ts'
import { rng, type Body, type Rng } from './kit.ts'

export type Kind = { id: string; subject: '국어' | '수학'; name: string; how: string; make: (r: Rng, v: number) => Body; size: number }
const k = (id: string, name: string, how: string, make: Kind['make'], size = 0): Kind => ({ id, subject: '국어', name, how, make, size })
const m = (id: string, name: string, how: string, make: Kind['make'], size = 0): Kind => ({ id, subject: '수학', name, how, make, size })
/** size: 내용이 정해진 학습지의 총 장수 (0이면 문제를 무작위로 계속 만듦) */
export const KINDS: Kind[] = [
  ...THEMES.map((t) => k(t.id, `낱말 쓰기 · ${t.name}`, '소리 내어 읽고 따라 쓴 다음, 빈칸에 혼자 써 보세요.', K.theme(t.id), 1)),
  k('m1', '낱말 선 잇기 (받침 없음)', '그림과 어울리는 낱말을 찾아 선으로 이어 보세요.', K.matchPlain),
  k('m2', '낱말 선 잇기 (받침 있음)', '그림과 어울리는 낱말을 찾아 선으로 이어 보세요.', K.matchBatchim),
  k('first', '첫소리 찾기', '그림의 이름을 소리 내어 읽고, 첫소리 글자에 ○표 하세요.', K.firstSound),
  k('fill', '받침 넣기', '알맞은 받침을 골라 ○표 하고, 점선 칸에 써 보세요.', K.fillBatchim),
  ...TALKS.map((t) => k(t.id, t.name, '띄어 쓰는 칸은 비워 두고, 한 번 따라 쓰고 한 번 혼자 써 보세요.', K.talk(t.id), 1)),
  k('dict', '받아쓰기', '잘 듣고 써 보세요. (어른이 정답지를 보고 불러 주세요.)', K.dictation),
  k('ja', '자음 쓰기', '번호 순서대로, 화살표 방향으로 따라 써 보세요.', K.consonants, 4),
  k('mo', '모음 쓰기', '번호 순서대로, 화살표 방향으로 따라 써 보세요.', K.vowels, 3),
  k('syl', '글자 만들기', '왼쪽 자음과 위쪽 모음을 합쳐 빈칸에 글자를 써 보세요.', K.syllables, 4),
  m('a5', '덧셈 (5까지)', '덧셈을 해 보세요. 손가락을 써도 좋아요.', M.add5),
  m('s5', '뺄셈 (5까지)', '뺄셈을 해 보세요. 손가락을 써도 좋아요.', M.sub5),
  m('mix5', '덧셈과 뺄셈 (5까지)', '＋인지 −인지 잘 보고 계산해 보세요.', M.mixed5),
  m('a10', '덧셈 (10까지)', '덧셈을 해 보세요. 손가락을 써도 좋아요.', M.add10),
  m('s10', '뺄셈 (10까지)', '뺄셈을 해 보세요. 손가락을 써도 좋아요.', M.sub10),
  m('mix10', '덧셈과 뺄셈 (10까지)', '＋인지 −인지 잘 보고 계산해 보세요.', M.mixed10),
  m('gap10', '빈칸 채우기 (10까지)', '식이 맞도록 빈칸에 알맞은 수를 써 보세요.', M.gap10),
  m('ae', '십몇 더하기 몇', '10은 그대로 두고, 낱개끼리 더해 보세요.', M.addEasy),
  m('se', '십몇 빼기 몇', '십몇을 10과 낱개로 나누어 생각하며 빼 보세요.', M.subEasy),
  m('mixe', '십몇 덧셈과 뺄셈', '＋인지 −인지 잘 보고 계산해 보세요.', M.mixedEasy),
  m('ac', '10이 넘는 덧셈', '먼저 10을 만들고, 남은 수를 더해 보세요.', M.addCarry),
  m('sc', '10이 넘는 수의 뺄셈', '먼저 10을 만들고, 남은 수를 빼 보세요.', M.subCarry),
  m('mixc', '10이 넘는 덧셈과 뺄셈', '＋인지 −인지 잘 보고 계산해 보세요.', M.mixedCarry),
  m('mix20', '덧셈과 뺄셈 (20까지)', '＋인지 −인지 잘 보고 계산해 보세요.', M.mixed20),
  m('gap20', '빈칸 채우기 (20까지)', '식이 맞도록 빈칸에 알맞은 수를 써 보세요.', M.gap20),
  m('a3', '세 수 덧셈 (20까지)', '앞에서부터 차례로 더해 보세요.', M.add3),
  m('s3', '세 수 뺄셈 (20까지)', '앞에서부터 차례로 빼 보세요.', M.sub3),
  m('mix3', '세 수 덧셈과 뺄셈 (20까지)', '＋인지 −인지 잘 보고, 앞에서부터 차례로 계산해 보세요.', M.mixed3),
]
export const byId = (id: string) => KINDS.find((x) => x.id === id)!

export const DAYS = 30
export const PLAN = {
  국어: 'w1 m1 w1b first w1c fruit animal fill m2 body family hello school class fill sSchool town food double m2 sFamily sound week fill sDay first sNature dict m2 dict'.split(' '),
  수학: 'ae se ae se mixe ac ac sc sc mixc ac sc ac sc mixc mix20 gap20 mix20 gap20 mix20 gap20 mix20 a3 a3 s3 s3 mix3 a3 s3 mix3'.split(' '),
}
export type Sheet = { kind: Kind; label: string; body: Body }
/** 같은 날짜·같은 문제 번호면 언제 뽑아도 같은 문제가 나온다. */
export function daySheet(subject: '국어' | '수학', day: number, base: number): Sheet {
  const list = PLAN[subject], id = list[day - 1], v = list.slice(0, day - 1).filter((x) => x === id).length, kind = byId(id)
  return { kind, label: `${day}일째`, body: kind.make(rng(base * 1000 + day * 10 + (subject === '국어' ? 1 : 2)), v) }
}
export function pickSheet(id: string, i: number, base: number): Sheet {
  const kind = byId(id)
  return { kind, label: '', body: kind.make(rng(base * 1000 + 500 + i * 37 + KINDS.indexOf(kind) * 7919), i) }
}
