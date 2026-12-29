import '@fontsource/gowun-dodum/400.css'
import './style.css'
import { esc } from './kit.ts'
import { customPages } from './korean.ts'
import { DAYS, KINDS, byId, daySheet, pickSheet, type Kind, type Sheet } from './sheets.ts'

const defaults = { mode: 'plan' as 'plan' | 'pick', name: '', from: 1, days: 5, ko: true, ma: true, answers: true, seed: 1, picks: {} as Record<string, number>, custom: '' }
let st = { ...defaults }
try { st = { ...defaults, ...JSON.parse(localStorage.getItem('haksupji') ?? '{}') } } catch { /* 저장소를 못 쓰면 기본값 */ }
const save = () => { try { localStorage.setItem('haksupji', JSON.stringify(st)) } catch { /* 무시 */ } }
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!

function build(): Sheet[] {
  const out: Sheet[] = []
  if (st.mode === 'plan') {
    for (let d = st.from; d < st.from + st.days && d <= DAYS; d++) {
      if (st.ko) out.push(daySheet('국어', d, st.seed))
      if (st.ma) out.push(daySheet('수학', d, st.seed))
    }
  } else {
    for (const k of KINDS) for (let i = 0; i < (st.picks[k.id] ?? 0); i++) out.push(pickSheet(k.id, i, st.seed))
    const kind: Kind = { ...byId('w1'), name: '내가 고른 글자', how: '또박또박 따라 쓴 다음, 빈칸에 혼자 써 보세요.' }
    for (const body of customPages(st.custom)) out.push({ kind, label: '', body })
  }
  return out
}
function page(s: Sheet): string {
  return `<section class="page ${s.kind.subject === '국어' ? 'ko' : 'ma'}"><header><span class="sub">${s.kind.subject}</span><h2>${s.kind.name}</h2>${s.label ? `<span class="day">${s.label}</span>` : ''}</header>
  <div class="who"><span>이름 <b>${esc(st.name)}</b></span><span class="date"><i></i>월 <i></i>일</span></div><p class="how">${s.kind.how}</p><main>${s.body.html}</main>
  <footer>오늘 나는 <span>☆ ☆ ☆</span> 별을 색칠해요</footer></section>`
}
function answerPages(list: Sheet[]): string {
  const rows = list.filter((s) => s.body.answers).map((s) => `<div class="ans"><b>${[s.label, s.kind.subject, s.kind.name].filter(Boolean).join(' · ')}</b><p>${s.body.answers!.map((a, i) => `<span><i>${i + 1}</i>${a}</span>`).join('')}</p></div>`)
  let html = ''
  for (let i = 0; i < rows.length; i += 11) html += `<section class="page answer"><header><h2>정답 (어른용)</h2></header>${rows.slice(i, i + 11).join('')}</section>`
  return html
}
function render() {
  save()
  const list = build(), html = list.map(page).join('') + answerPages(st.answers ? list : list.filter((x) => x.kind.id === 'dict'))
  $('#pages').innerHTML = html || '<p class="empty">왼쪽에서 뽑을 학습지를 골라 주세요.</p>'
  const n = document.querySelectorAll('#pages .page').length
  $('#print').textContent = n ? `${n}장 인쇄하기` : '고른 학습지가 없어요'
  ;($('#print') as HTMLButtonElement).disabled = !n
  document.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)))
  $('#plan').hidden = st.mode !== 'plan'; $('#pick').hidden = st.mode !== 'pick'
  $('#range').textContent = `${st.from}일째 ~ ${Math.min(DAYS, st.from + st.days - 1)}일째`
  fit()
}
function fit() {
  const w = $('#stage').clientWidth
  $('#pages').style.setProperty('--z', String(Math.min(1, (w - 8) / 794)))
}
const row = (k: Kind) => `<div class="row"><span>${k.name}</span><button type="button" data-step="${k.id}" data-d="-1" aria-label="${k.name} 줄이기">−</button><output>${st.picks[k.id] ?? 0}</output><button type="button" data-step="${k.id}" data-d="1" aria-label="${k.name} 늘리기">＋</button></div>`

$('#app').innerHTML = `<aside><h1>초1 준비 학습지</h1><p class="lead">초1 국어와 덧셈·뺄셈을 집에서 뽑아 써요.</p>
<div class="seg"><button type="button" data-mode="plan">날짜별 묶음</button><button type="button" data-mode="pick">골라 뽑기</button></div>
<label class="f">아이 이름<input id="name" maxlength="10" placeholder="종이에 미리 찍혀요" autocomplete="off"></label>
<div id="plan"><label class="f">어디서부터<select id="from">${Array.from({ length: DAYS }, (_, i) => `<option value="${i + 1}">${i + 1}일째 · ${byId(daySheet('국어', i + 1, 1).kind.id).name} / ${daySheet('수학', i + 1, 1).kind.name}</option>`).join('')}</select></label>
<label class="f">며칠치<select id="days"><option value="1">1일</option><option value="3">3일</option><option value="5">5일 (일주일)</option><option value="10">10일 (2주)</option><option value="30">전부 (30일)</option></select></label>
<p class="checks"><label><input type="checkbox" id="ko"> 국어</label><label><input type="checkbox" id="ma"> 수학</label></p><p class="note" id="range"></p></div>
<div id="pick"><h3>국어</h3>${KINDS.filter((k) => k.subject === '국어').map(row).join('')}<label class="f">직접 쓰기 (한 줄에 하나씩)<textarea id="custom" rows="4" placeholder="아이 이름&#10;좋아하는 낱말&#10;짧은 문장도 돼요."></textarea></label><h3>수학</h3>${KINDS.filter((k) => k.subject === '수학').map(row).join('')}<button type="button" class="sub2" id="clear">모두 0으로</button></div>
<p class="checks"><label><input type="checkbox" id="answers"> 정답지도 뽑기</label></p>
<div class="act"><button type="button" id="print"></button><button type="button" class="sub2" id="again">문제 새로 만들기</button></div>
<p class="note">PDF로 두려면 인쇄 창에서 프린터를 'PDF로 저장'으로 고르세요. 입력한 내용은 이 기기에만 남아요.</p></aside><div id="stage"><div id="pages"></div></div>`

const input = (id: string) => $<HTMLInputElement>(id)
input('#name').value = st.name; input('#custom').value = st.custom
input('#from').value = String(st.from); input('#days').value = String(st.days)
input('#ko').checked = st.ko; input('#ma').checked = st.ma; input('#answers').checked = st.answers
input('#name').oninput = (e) => { st.name = (e.target as HTMLInputElement).value; render() }
input('#custom').oninput = (e) => { st.custom = (e.target as HTMLInputElement).value; render() }
input('#from').onchange = (e) => { st.from = +(e.target as HTMLInputElement).value; render() }
input('#days').onchange = (e) => { st.days = +(e.target as HTMLInputElement).value; render() }
for (const id of ['ko', 'ma', 'answers'] as const) input('#' + id).onchange = (e) => { st[id] = (e.target as HTMLInputElement).checked; render() }
document.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => { b.onclick = () => { st.mode = b.dataset.mode as 'plan' | 'pick'; render() } })
document.querySelectorAll<HTMLElement>('[data-step]').forEach((b) => {
  b.onclick = () => { const id = b.dataset.step!, n = Math.max(0, Math.min(10, (st.picks[id] ?? 0) + +b.dataset.d!)); st.picks = { ...st.picks, [id]: n }; b.parentElement!.querySelector('output')!.textContent = String(n); render() }
})
$('#clear').onclick = () => { st.picks = {}; document.querySelectorAll('#pick output').forEach((o) => { o.textContent = '0' }); render() }
$('#again').onclick = () => { st.seed = st.seed % 9999 + 1; render() }
$('#print').onclick = async () => { await document.fonts.ready; window.print() }
window.addEventListener('resize', fit)
render()
