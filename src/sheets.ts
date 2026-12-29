import * as K from './korean.ts'
import * as M from './math.ts'
import { rng, type Body, type Rng } from './kit.ts'

export type Kind = { id: string; subject: '국어' | '수학'; name: string; how: string; make: (r: Rng, v: number) => Body; size: number }
const k = (id: string, name: string, how: string, make: Kind['make'], size = 0): Kind => ({ id, subject: '국어', name, how, make, size })
const m = (id: string, name: string, how: string, make: Kind['make'], size = 0): Kind => ({ id, subject: '수학', name, how, make, size })
/** size: 내용이 정해진 학습지의 총 장수 (0이면 문제를 무작위로 계속 만듦) */
export const KINDS: Kind[] = [
  k('ja', '자음 쓰기', '번호 순서대로, 화살표 방향으로 따라 써 보세요.', K.consonants, 4),
  k('mo', '모음 쓰기', '번호 순서대로, 화살표 방향으로 따라 써 보세요.', K.vowels, 3),
  k('first', '첫소리 찾기', '그림의 이름을 소리 내어 읽고, 첫소리 글자에 ○표 하세요.', K.firstSound),
  k('syl', '글자 만들기', '왼쪽 자음과 위쪽 모음을 합쳐 빈칸에 글자를 써 보세요.', K.syllables, 4),
  k('w1', '낱말 쓰기 (받침 없음)', '그림을 보고 낱말을 따라 쓴 다음, 빈칸에 혼자 써 보세요.', K.wordsPlain, 4),
  k('m1', '낱말 선 잇기 (받침 없음)', '그림과 어울리는 낱말을 찾아 선으로 이어 보세요.', K.matchPlain),
  k('w2', '낱말 쓰기 (받침 있음)', '그림을 보고 낱말을 따라 쓴 다음, 빈칸에 혼자 써 보세요.', K.wordsBatchim, 4),
  k('fill', '받침 넣기', '알맞은 받침을 골라 ○표 하고, 점선 칸에 써 보세요.', K.fillBatchim),
  k('m2', '낱말 선 잇기 (받침 있음)', '그림과 어울리는 낱말을 찾아 선으로 이어 보세요.', K.matchBatchim),
  k('sent', '문장 쓰기', '띄어 쓰는 칸은 비워 두고, 한 번 따라 쓰고 한 번 혼자 써 보세요.', K.sentences, 4),
  m('ap', '그림 덧셈', '그림을 모두 세어 덧셈을 해 보세요.', M.addPic),
  m('a5', '덧셈 (5까지)', '덧셈을 해 보세요. 손가락을 써도 좋아요.', M.add5),
  m('a', '덧셈 (9까지)', '덧셈을 해 보세요. 손가락을 써도 좋아요.', M.add),
  m('sp', '그림 뺄셈', '지워진 그림을 빼고, 남은 것을 세어 보세요.', M.subPic),
  m('s5', '뺄셈 (5까지)', '뺄셈을 해 보세요. 손가락을 써도 좋아요.', M.sub5),
  m('s', '뺄셈 (9까지)', '뺄셈을 해 보세요. 손가락을 써도 좋아요.', M.sub),
  m('mix5', '덧셈과 뺄셈 (5까지)', '＋인지 −인지 잘 보고 계산해 보세요.', M.mixed5),
  m('mix', '덧셈과 뺄셈 (9까지)', '＋인지 −인지 잘 보고 계산해 보세요.', M.mixed),
  m('gap', '빈칸 채우기', '식이 맞도록 빈칸에 알맞은 수를 써 보세요.', M.blanks),
  m('story', '이야기 문제', '이야기를 읽고 동그라미에 ＋나 −를 넣어 식을 써 보세요.', M.stories),
  m('b9', '모으기와 가르기 (9까지)', '모으고 갈라서 빈칸에 알맞은 수를 써 보세요.', M.bonds9),
  m('b10', '10 모으기와 가르기', '10이 되게 모으고, 10을 갈라 보세요.', M.bonds10),
  m('count', '세어서 쓰기', '하나씩 짚으며 세고, 네모 안에 수를 써 보세요.', M.count),
  m('o9', '수의 순서 (9까지)', '순서에 맞게 빈칸에 알맞은 수를 써 보세요.', M.order9),
  m('n9', '1 큰 수, 1 작은 수 (9까지)', '가운데 수보다 1만큼 더 작은 수와 더 큰 수를 써 보세요.', M.around9),
  m('c9', '크기 비교 (9까지)', '두 수를 비교해 보세요.', M.bigger9),
  m('solid', '여러 가지 모양', '물건과 비슷한 모양을 찾아 ○표 하세요.', M.solids),
  m('mea', '비교하기', '두 그림을 비교해 알맞은 것에 ○표 하세요.', M.measure),
  m('t20', '10개씩 묶어 세기 (20까지)', '10개 묶음과 낱개로 나누어 세어 보세요.', M.tens20),
  m('o20', '수의 순서 (20까지)', '순서에 맞게 빈칸에 알맞은 수를 써 보세요.', M.order20),
  m('t50', '10개씩 묶어 세기 (50까지)', '10개 묶음과 낱개로 나누어 세어 보세요.', M.tens50),
  m('o50', '수의 순서 (50까지)', '순서에 맞게 빈칸에 알맞은 수를 써 보세요.', M.order50),
  m('c50', '크기 비교 (50까지)', '두 수를 비교해 보세요.', M.bigger50),
  m('n50', '1 큰 수, 1 작은 수 (50까지)', '가운데 수보다 1만큼 더 작은 수와 더 큰 수를 써 보세요.', M.around50),
]
export const byId = (id: string) => KINDS.find((x) => x.id === id)!

export const DAYS = 30
export const PLAN = {
  국어: 'ja ja ja ja mo mo mo first syl syl syl m1 w1 w1 syl w1 first w1 w2 fill w2 m2 w2 fill w2 sent sent fill sent sent'.split(' '),
  수학: 'ap a5 ap a5 b9 sp s5 sp s5 mix5 b9 ap a a story sp s s mix story gap mix b10 story gap t20 mix story gap mix'.split(' '),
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
