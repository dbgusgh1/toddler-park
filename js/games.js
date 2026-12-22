/* 29가지 놀이 — 모두 st(무대)와 d(난이도 0~3)를 받아요 */
const K = d => [2, 3, 3, 4][d];
const mk = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
const wordsWith = f => Object.keys(W).filter(k => f(W[k]));

/* ================= 한글 ================= */
GAMES.wordfind = (st, d) => {
  const pool = d === 0 ? EASY_WORDS : Object.keys(W); const opts = sample(pool, K(d)); const ans = pick(opts); const w = W[ans];
  if (d === 3) { st.append(mk('word-card', `<b>${w.ko}</b>`)); setPrompt('글자를 읽고 찾아요!', [['글자를 읽어 볼까? 무엇일까?', 'ko']]); }
  else setPrompt(`${w.ko} 어디 있을까?`, [[w.ko + '!', 'ko'], [`${w.ko} 어디 있을까?`, 'ko']]);
  st.append(picChoices(opts, (k, b) => {
    if (k === ans) { b.classList.add('right'); win(both(k)); }
    else { b.disabled = true; oops(b, [[`그건 ${ya(W[k].ko)}`, 'ko']]); }
  }, { label: d >= 2 ? k => W[k].ko : null }));
};
GAMES.balloon = (st, d) => {
  const pool = d <= 1 ? JAMO.slice(0, 8) : JAMO; const opts = sample(pool, [3, 3, 4, 5][d]); const ans = pick(opts);
  setPrompt(`${ans[0]} 풍선을 찾아요!`, [[`${ans[1]} 풍선을 찾아 볼까?`, 'ko']]);
  const card = mk('letter-card', `<b>${ans[0]}</b>`); const row = mk('balloons'); const cols = shuffle(Object.keys(COLORS));
  opts.forEach((j, i) => { const b = document.createElement('button'); b.className = 'balloon-b'; b.style.animationDelay = (-i * 0.6) + 's';
    b.innerHTML = pic('balloon_' + cols[i % cols.length]) + `<b>${j[0]}</b>`; b.setAttribute('aria-label', j[1]);
    b.addEventListener('click', () => { if (locked()) return;
      if (j === ans) { b.classList.add('popped'); sfx.pop(); card.innerHTML = `<b>${ans[0]}</b>${pic(ans[2])}<em>${W[ans[2]].ko}</em>`; win([[`${ans[1]}!`, 'ko'], [`${W[ans[2]].ko}의 ${ans[1]}!`, 'ko'], en(ans[2])]); }
      else oops(b, [[`그건 ${ya(j[1])}. ${eul(ans[1])} 찾아 봐!`, 'ko']]); });
    row.appendChild(b); });
  st.append(card, row);
};
const circleP = (cx, cy, r) => { const p = []; for (let i = 0; i <= 28; i++) { const a = -Math.PI / 2 + i / 28 * Math.PI * 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };
const STROKES = {
  'ㄱ': [[[.24, .26], [.74, .26], [.74, .8]]], 'ㄴ': [[[.28, .2], [.28, .74], [.78, .74]]], 'ㄷ': [[[.76, .24], [.28, .24], [.28, .76], [.78, .76]]],
  'ㅇ': [circleP(.5, .5, .28)], 'ㅅ': [[[.5, .2], [.22, .8]], [[.5, .44], [.78, .8]]], 'ㄹ': [[[.26, .2], [.74, .2], [.74, .46], [.26, .46], [.26, .78], [.78, .78]]],
  'ㅁ': [[[.26, .22], [.26, .78]], [[.26, .22], [.74, .22], [.74, .78]], [[.26, .78], [.74, .78]]], 'ㅂ': [[[.28, .2], [.28, .8]], [[.72, .2], [.72, .8]], [[.28, .48], [.72, .48]], [[.28, .8], [.72, .8]]],
  'ㅈ': [[[.24, .24], [.76, .24]], [[.5, .26], [.22, .8]], [[.5, .42], [.78, .8]]], 'ㅋ': [[[.24, .24], [.74, .24], [.74, .8]], [[.26, .52], [.72, .52]]]
};
GAMES.trace = (st, d) => {
  const keys = d <= 1 ? ['ㄱ', 'ㄴ', 'ㄷ', 'ㅇ', 'ㅅ'] : Object.keys(STROKES); const L = pick(keys); const j = JAMO.find(x => x[0] === L);
  setPrompt(`${L} 따라 그려 볼까?`, [[`${eul(j[1])} 따라 그려 볼까? 초록 점에서 시작해!`, 'ko']]);
  const card = mk('letter-card small', `${pic(j[2])}<em>${W[j[2]].ko}</em>`);
  const box = mk('trace-box'); const cv = document.createElement('canvas'); box.appendChild(cv);
  const reset = document.createElement('button'); reset.className = 'small-btn'; reset.textContent = '🔄 다시';
  st.append(card, box, reset);
  const ctx = cv.getContext('2d'); const strokes = STROKES[L]; let Wd = 0, ink = [], done = false, drawing = false, last = null;
  const pts = []; strokes.forEach(s => { for (let i = 0; i < s.length - 1; i++) { const [x1, y1] = s[i], [x2, y2] = s[i + 1]; const m = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.035)); for (let t = 0; t <= m; t++) pts.push({ x: x1 + (x2 - x1) * t / m, y: y1 + (y2 - y1) * t / m, hit: false }); } });
  const path = s => { ctx.beginPath(); s.forEach(([x, y], i) => i ? ctx.lineTo(x * Wd, y * Wd) : ctx.moveTo(x * Wd, y * Wd)); };
  function draw() { if (!Wd) return; ctx.clearRect(0, 0, Wd, Wd); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    strokes.forEach(s => { path(s); ctx.strokeStyle = done ? '#FF8A1F' : '#EDE5DC'; ctx.lineWidth = Wd * 0.13; ctx.stroke();
      if (!done) { path(s); ctx.setLineDash([Wd * 0.02, Wd * 0.03]); ctx.strokeStyle = '#C9B8A8'; ctx.lineWidth = Wd * 0.012; ctx.stroke(); ctx.setLineDash([]); } });
    if (!done) strokes.forEach(s => { ctx.beginPath(); ctx.arc(s[0][0] * Wd, s[0][1] * Wd, Wd * 0.045, 0, Math.PI * 2); ctx.fillStyle = '#38B257'; ctx.fill(); });
    ink.forEach(line => { ctx.beginPath(); line.forEach((p, i) => i ? ctx.lineTo(p.x * Wd, p.y * Wd) : ctx.moveTo(p.x * Wd, p.y * Wd)); if (line.length === 1) ctx.lineTo(line[0].x * Wd + 0.5, line[0].y * Wd); ctx.strokeStyle = '#FF6A3D'; ctx.lineWidth = Wd * 0.075; ctx.stroke(); }); }
  let ro = null;
  function size() { if (!box.isConnected) { if (ro) ro.disconnect(); return; } const r = cv.getBoundingClientRect(); Wd = r.width; if (!Wd) return; const dp = window.devicePixelRatio || 1; cv.width = Math.round(Wd * dp); cv.height = Math.round(Wd * dp); ctx.setTransform(dp, 0, 0, dp, 0, 0); draw(); }
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  const tol = [0.11, 0.095, 0.085, 0.075][d];
  function mark(a, b) { const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.02));
    for (let s = 0; s <= steps; s++) { const x = a.x + (b.x - a.x) * s / steps, y = a.y + (b.y - a.y) * s / steps; pts.forEach(q => { if (!q.hit && Math.hypot(q.x - x, q.y - y) < tol) q.hit = true; }); }
    return pts.filter(q => q.hit).length / pts.length; }
  cv.addEventListener('pointerdown', e => { if (done || locked()) return; drawing = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { } const p = pos(e); ink.push([p]); last = p; mark(p, p); draw(); e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); ink[ink.length - 1].push(p); const cov = mark(last, p); last = p; draw(); if (cov >= 0.85) finish(); });
  const up = () => { drawing = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  function finish() { if (done) return; done = true; drawing = false; ink = []; draw(); sfx.pop(); win([[`${j[1]}!`, 'ko'], [`${W[j[2]].ko}의 ${j[1]}!`, 'ko']]); }
  reset.addEventListener('click', () => { if (done) return; ink = []; pts.forEach(q => q.hit = false); draw(); sfx.pop(); });
  ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(box); requestAnimationFrame(size);
};
GAMES.firstsound = (st, d) => {
  const names = JAMO.map(j => j[0]); const pool = wordsWith(w => names.includes(choOf(w.ko))); const k = pick(pool); const w = W[k]; const c = choOf(w.ko);
  const nm = JAMO.find(j => j[0] === c)[1]; const opts = shuffle([c, ...sample(names.filter(x => x !== c), d === 3 ? 3 : 2)]);
  const first = w.ko[0];
  setPrompt(`${w.ko}, 무슨 소리로 시작할까?`, [[`${w.ko}!`, 'ko'], [`${first}, ${first}, ${w.ko}. 무슨 글자로 시작할까?`, 'ko']]);
  st.append(mk('word-pic', pic(k) + `<em>${d === 3 ? w.ko : '?' + w.ko.slice(1)}</em>`));
  const row = mk('choices');
  opts.forEach(x => { const b = document.createElement('button'); b.className = 'choice letter'; b.innerHTML = `<b>${x}</b>`;
    b.addEventListener('click', () => { if (locked()) return;
      if (x === c) { b.classList.add('right'); st.querySelector('.word-pic em').textContent = w.ko; win([[`${nm}!`, 'ko'], [`${w.ko}는 ${nm}로 시작해!`, 'ko']]); }
      else { b.disabled = true; oops(b, [[`${first}, ${first}. 다시 들어 봐!`, 'ko']]); } });
    row.appendChild(b); });
  st.append(row);
};
GAMES.hanbuild = (st, d) => {
  const vow = d >= 3 ? pick(['ㅏ', 'ㅗ', 'ㅣ', 'ㅜ']) : 'ㅏ'; const cons = ['ㄱ', 'ㄴ', 'ㄷ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅎ'];
  const c = pick(cons); const target = syl(c, vow); const opts = shuffle([c, ...sample(cons.filter(x => x !== c), 2)]);
  const nm = x => JAMO.find(j => j[0] === x)[1];
  setPrompt(`${target}를 만들어 볼까?`, [[`${target}! ${target}를 만들어 볼까?`, 'ko']]);
  const eq = mk('build-eq', `<span class="slot">?</span><i>+</i><span class="tile v">${vow}</span><i>=</i><span class="slot res ghost">${target}</span>`);
  const row = mk('choices');
  opts.forEach(x => { const b = document.createElement('button'); b.className = 'choice letter'; b.innerHTML = `<b>${x}</b>`;
    b.addEventListener('click', () => { if (locked() || row.classList.contains('wait')) return; const s1 = eq.querySelector('.slot'), r = eq.querySelector('.res');
      s1.textContent = x; s1.classList.add('filled'); r.textContent = syl(x, vow); r.classList.remove('ghost'); sfx.pop();
      if (x === c) { b.classList.add('right'); win([[`${nm(x)}에 ${VOWEL_NAME[vow]}를 더하면`, 'ko'], [target + '!', 'ko']]); }
      else { b.disabled = true; row.classList.add('wait'); oops(r, [[`${syl(x, vow)}! 이건 ${syl(x, vow)}야. ${target}를 만들어 봐!`, 'ko']]);
        later(() => { s1.textContent = '?'; s1.classList.remove('filled'); r.textContent = target; r.classList.add('ghost'); row.classList.remove('wait'); }, 2200); } });
    row.appendChild(b); });
  st.append(eq, row);
};

/* ================= 영어 ================= */
GAMES.engword = (st, d) => {
  const pool = d <= 1 ? EASY_WORDS : Object.keys(W); const opts = sample(pool, K(d)); const ans = pick(opts); const w = W[ans];
  setPrompt(`${w.en}!`, [[w.en + '!', 'en'], [`Where is the ${w.en}?`, 'en']]);
  if (d === 3) st.append(mk('word-card en', `<b>${w.en}</b>`));
  st.append(picChoices(opts, (k, b) => {
    if (k === ans) { b.classList.add('right'); win([en(k), ko(k)]); }
    else { b.disabled = true; oops(b, [[`That's a ${W[k].en}.`, 'en'], [W[k].ko, 'ko']]); }
  }, { label: d >= 2 ? k => W[k].en : null }));
  if (d === 3) st.querySelector('.word-card').after(st.querySelector('.pic-row'));
};
GAMES.colorpop = (st, d) => {
  const cols = sample(['red', 'yellow', 'green', 'blue', 'purple', 'orange', 'pink'], [2, 3, 4, 5][d]); const ans = cols[0]; const C = COLORS[ans];
  const need = d === 0 ? 1 : rand(2, 3); const list = shuffle([...Array(need).fill(ans), ...Array([2, 4, 5, 6][d]).fill(0).map(() => pick(cols.slice(1)))]);
  setPrompt(`${C.en[0].toUpperCase() + C.en.slice(1)}!`, [[C.en + '!', 'en'], [`Pop the ${C.en} balloon${need > 1 ? 's' : ''}!`, 'en'], [C.ko + ' 풍선!', 'ko']]);
  const sw = mk('color-chip'); sw.style.background = C.hex; sw.innerHTML = `<b>${C.en}</b>`; let left = need;
  const row = mk('balloons wide');
  list.forEach((c, i) => { const b = document.createElement('button'); b.className = 'balloon-b'; b.style.animationDelay = (-i * 0.5) + 's'; b.innerHTML = pic('balloon_' + c); b.setAttribute('aria-label', COLORS[c].en);
    b.addEventListener('click', () => { if (locked() || b.classList.contains('popped')) return;
      if (c === ans) { b.classList.add('popped'); sfx.pop(); left--; if (left === 0) win([[C.en + '!', 'en'], [C.ko + '!', 'ko']]); else say([[C.en + '!', 'en']]); }
      else oops(b, [[`That's ${COLORS[c].en}.`, 'en'], [COLORS[c].ko, 'ko']]); });
    row.appendChild(b); });
  st.append(sw, row);
};
GAMES.abc = (st, d) => {
  const letters = d <= 1 ? 'ABCDEF'.split('') : Object.keys(ABC); const opts = sample(letters, [3, 3, 4, 4][d]); const ans = pick(opts); const wk = ABC[ans] || null;
  if (d >= 2 && wk) setPrompt(`${ans} is for ${W[wk].en}!`, [[`${ans} is for ${W[wk].en}!`, 'en'], [`Find ${ans}!`, 'en']]);
  else setPrompt(`Find ${ans}!`, [[`${ans}!`, 'en'], [`Find the letter ${ans}!`, 'en']]);
  st.append(mk('letter-card en', `<b>${ans}${ans.toLowerCase()}</b>` + (d >= 2 && wk ? pic(wk) : '')));
  const row = mk('balloons'); const cols = shuffle(Object.keys(COLORS));
  opts.forEach((L, i) => { const b = document.createElement('button'); b.className = 'balloon-b'; b.style.animationDelay = (-i * 0.6) + 's'; b.innerHTML = pic('balloon_' + cols[i % cols.length]) + `<b>${L}</b>`;
    b.addEventListener('click', () => { if (locked()) return;
      if (L === ans) { b.classList.add('popped'); sfx.pop(); const w2 = ABC[L]; win(w2 ? [[`${L}!`, 'en'], [`${L} is for ${W[w2].en}!`, 'en'], ko(w2)] : [[`${L}!`, 'en']]); }
      else oops(b, [[`That's ${L}.`, 'en']]); });
    row.appendChild(b); });
  st.append(row);
};
GAMES.engcount = (st, d) => {
  const max = [3, 5, 8, 10][d]; const n = rand(Math.min(2, max), max); const k = pick(['apple', 'strawberry', 'cherry', 'duck', 'star', 'ball', 'fish', 'chick']); let c = 0;
  setPrompt(`Let's count in English!`, [[`Let's count the ${W[k].en}s!`, 'en'], ['하나씩 눌러 영어로 세어 볼까?', 'ko']]);
  const g = mk('count-grid');
  for (let i = 0; i < n; i++) { const b = document.createElement('button'); b.className = 'count-item'; b.innerHTML = pic(k);
    b.addEventListener('click', () => { if (b.classList.contains('done') || locked()) return; c++; b.classList.add('done'); badge(b, c); sfx.pop(); say([[NUM_EN[c], 'en']]);
      if (c === n) later(() => win([[`${NUM_EN[n]}!`, 'en'], [`${CNT_KO[n]} 개!`, 'ko']]), 600); });
    g.appendChild(b); }
  st.append(g);
};

/* ================= 숫자 ================= */
const NR = [[1, 3], [2, 5], [3, 8], [5, 10]];
const countEnd = n => [[`${CNT_KO[n]} 개!`, 'ko'], [NUM_EN[n] + '!', 'en']];
GAMES.egg = (st, d) => {
  const n = rand(...NR[d]); const baby = pick(['dino', 'chick', 'trex', 'turtle', 'duck']); let c = 0;
  setPrompt(`공룡알 ${n}개! 톡톡 깨 볼까?`, [[`알이 ${CNT_KO[n]} 개! 톡톡 깨 볼까?`, 'ko']]);
  const tgt = mk('target', `<b>${n}</b>${dotsHTML(n)}`); const g = mk('eggs');
  for (let i = 0; i < n; i++) { const b = document.createElement('button'); b.className = 'egg-b'; b.innerHTML = pic('egg'); b.setAttribute('aria-label', '알');
    b.addEventListener('click', () => { if (b.classList.contains('cracked') || locked()) return; c++; b.classList.add('cracked'); b.innerHTML = pic(baby); badge(b, c); sfx.pop(); say([[NUM_KO[c], 'ko']]);
      if (c === n) later(() => win(countEnd(n)), 700); });
    g.appendChild(b); }
  st.append(tgt, g);
};
GAMES.apple = (st, d) => {
  const n = rand(...NR[d]); const total = Math.min(n + rand(1, 3), 12); let c = 0, done = false; const fruit = pick(['apple', 'strawberry', 'tangerine', 'cherry']);
  setPrompt(`${W[fruit].ko} ${n}개를 바구니에!`, [[`${W[fruit].ko} ${CNT_KO[n]} 개를 바구니에 담아 줘`, 'ko']]);
  const pile = mk('pile'); const basket = mk('basket', `<div class="basket-in"></div>${pic('basket', 'basket-pic')}<span class="target sm"><b>${n}</b>${dotsHTML(n)}</span>`);
  const inner = basket.querySelector('.basket-in');
  for (let i = 0; i < total; i++) { const a = draggable(fruit); pile.appendChild(a);
    const put = () => { if (done || locked()) return false; a.classList.add('gone'); c++; inner.insertAdjacentHTML('beforeend', `<span>${pic(fruit)}</span>`); sfx.pop(); say([[NUM_KO[c], 'ko']]);
      basket.classList.remove('bump'); void basket.offsetWidth; basket.classList.add('bump'); if (c === n) { done = true; later(() => win(countEnd(n)), 700); } return true; };
    dragTo(a, [basket], put, put); }
  st.append(pile, basket);
};
GAMES.fish = (st, d) => {
  const max = [3, 5, 7, 10][d]; const n = rand(1, max); const kind = pick(['fish', 'whale', 'octopus', 'turtle']);
  setPrompt(`${W[kind].ko} 몇 마리일까?`, [[`${W[kind].ko}가 몇 마리일까? 하나씩 세어 봐`, 'ko']]);
  const pond = mk('pond'); const els = [];
  sample([...Array(12).keys()], n).sort((a, b) => a - b).forEach(cell => { const c = cell % 4, r = Math.floor(cell / 4); const f = mk('swimmer', pic(kind));
    f.style.left = ((c + 0.5) / 4 * 100 + rand(-5, 5)) + '%'; f.style.top = ((r + 0.5) / 3 * 100 + rand(-6, 6)) + '%'; f.style.animationDelay = (-Math.random() * 2.6).toFixed(2) + 's'; pond.appendChild(f); els.push(f); });
  const ch = numChoices(n, max, K(d), () => win([[`${CNT_KO[n]} 마리!`, 'ko'], [NUM_EN[n] + '!', 'en']]), () => { ch.classList.add('wait'); countAloud(els, 700, () => ch.classList.remove('wait')); });
  st.append(pond, ch);
};
GAMES.drum = (st, d) => {
  const max = [2, 3, 5, 6][d]; const n = rand(1, max); let playing = false;
  setPrompt('둥둥! 몇 번 울릴까?', [['잘 들어 봐! 북이 몇 번 울릴까?', 'ko']]);
  const dr = document.createElement('button'); dr.className = 'drum-btn'; dr.innerHTML = pic('drum'); dr.setAttribute('aria-label', '다시 듣기');
  const marks = mk('beats');
  const ch = numChoices(n, max, K(d), () => win([[`${CNT_KO[n]} 번!`, 'ko'], [NUM_EN[n] + '!', 'en']]), () => play(true)); ch.classList.add('wait');
  function play(withCount) { if (playing) return; playing = true; ch.classList.add('wait'); marks.innerHTML = '';
    for (let i = 0; i < n; i++) later(() => { sfx.drum(); dr.classList.remove('hit'); void dr.offsetWidth; dr.classList.add('hit');
      const m = document.createElement('span'); m.className = 'beat' + (withCount ? ' stay' : ''); m.textContent = withCount ? NUM_KO[i + 1] : '둥!'; marks.appendChild(m); if (withCount) say([[NUM_KO[i + 1], 'ko']]); }, 400 + i * 850);
    later(() => { playing = false; ch.classList.remove('wait'); }, 400 + n * 850); }
  dr.addEventListener('click', () => { if (locked()) return; initAudio(); play(false); });
  st.append(dr, marks, ch); later(() => play(false), 2400);
};
GAMES.cake = (st, d) => {
  const n = rand(...NR[d]); let c = 0, done = false;
  setPrompt(`${n}살 케이크! 초를 꽂아요`, [[`${CNT_KO[n]} 살 생일 케이크야! 초를 ${CNT_KO[n]} 개 꽂아 줘`, 'ko']]);
  const wrap = mk('cake-wrap', `<div class="candles"></div><div class="cake-pic">${pic('cake')}<span class="age"><b>${n}</b>살</span></div>`);
  const candles = wrap.querySelector('.candles'); const CC = ['#FF6A3D', '#3DA5FF', '#2FB36B', '#B57BFF', '#FFB400'];
  const add = document.createElement('button'); add.className = 'big-btn'; add.textContent = '🕯️ 꽂기';
  const blow = document.createElement('button'); blow.className = 'big-btn'; blow.textContent = '🌬️ 후~'; blow.hidden = true;
  add.addEventListener('click', () => { if (done || locked()) return; c++; const k = document.createElement('span'); k.className = 'candle'; k.style.setProperty('--c1', CC[(c - 1) % CC.length]); k.innerHTML = '<i class="flame"></i>'; candles.appendChild(k); sfx.pop(); say([[NUM_KO[c], 'ko']]);
    if (c === n) { done = true; add.hidden = true; later(() => { blow.hidden = false; say([[`${CNT_KO[n]} 살! 후~ 불어 볼까?`, 'ko']]); }, 700); } });
  blow.addEventListener('click', () => { if (locked()) return; blow.hidden = true; sfx.whoosh(); candles.querySelectorAll('.candle').forEach(k => k.classList.add('out')); later(() => win([['생일 축하해!', 'ko'], ['Happy birthday!', 'en']]), 500); });
  st.append(wrap, add, blow);
};
GAMES.frog = (st, d) => {
  const n = [3, rand(3, 5), rand(5, 7), rand(7, 10)][d]; let next = 1, misses = 0;
  setPrompt('1부터 차례로 콩콩!', [['개구리가 하나부터 차례로 뛰어요. 하나는 어디 있을까?', 'ko']]);
  const pond = mk('pond frog-pond', '<div class="bank"></div>'); const pads = [];
  sample([...Array(12).keys()], n).forEach((cell, i) => { const c = cell % 3, r = Math.floor(cell / 3);
    const p = document.createElement('button'); p.className = 'pad'; p.textContent = i + 1; p.style.left = ((c + 0.5) / 3 * 100 + rand(-7, 7)) + '%'; p.style.top = ((r + 0.5) * 20 + rand(-2, 2)) + '%';
    p.addEventListener('click', () => tap(i + 1, p)); pond.appendChild(p); pads[i + 1] = p; });
  const fr = mk('frog', pic('frog')); fr.style.left = '50%'; fr.style.top = '92%'; pond.appendChild(fr);
  function tap(k, p) { if (locked() || p.classList.contains('done')) return;
    if (k === next) { misses = 0; p.classList.add('done'); pads.forEach(x => x && x.classList.remove('hint')); fr.style.left = p.style.left; fr.style.top = p.style.top; fr.classList.remove('jump'); void fr.offsetWidth; fr.classList.add('jump'); sfx.pop();
      if (next === n) later(() => win([[`${NUM_KO[n]}까지 왔어!`, 'ko'], [NUM_EN[n] + '!', 'en']]), 600); else say([[NUM_KO[k] + '!', 'ko']]); next++; }
    else { oops(p, [[`다음은 ${NUM_KO[next]}!`, 'ko']]); misses++; if (misses >= 2) pads[next].classList.add('hint'); } }
  st.append(pond);
};
function bugSVG(n) {
  const L = [[46, 54], [32, 82], [56, 78], [40, 110], [60, 122]]; const pos = []; L.forEach(([x, y]) => { pos.push([x, y]); pos.push([140 - x, y]); });
  return `<svg viewBox="0 0 140 146" aria-hidden="true"><defs><radialGradient id="lbg" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FF7A6E"/><stop offset="1" stop-color="#C9221A"/></radialGradient></defs>
  <circle cx="70" cy="32" r="22" fill="#2B2B2B"/><circle cx="62" cy="26" r="4" fill="#fff"/><circle cx="78" cy="26" r="4" fill="#fff"/>
  <circle cx="70" cy="84" r="56" fill="url(#lbg)"/><line x1="70" y1="30" x2="70" y2="140" stroke="#2B2B2B" stroke-width="4"/>
  ${pos.slice(0, n).map(([x, y]) => `<circle class="bd" cx="${x}" cy="${y}" r="9" fill="#2B2B2B"/>`).join('')}<ellipse cx="48" cy="52" rx="14" ry="8" fill="#fff" opacity=".35"/></svg>`;
}
GAMES.bug = (st, d) => {
  const max = [4, 5, 8, 10][d]; let a, b; do { a = rand(1, max); b = rand(1, max); } while (Math.abs(a - b) < (d === 0 ? 2 : 1));
  const more = d < 2 || Math.random() < 0.65; const ans = more ? (a > b ? 0 : 1) : (a < b ? 0 : 1);
  setPrompt(more ? '점이 더 많은 무당벌레는?' : '점이 더 적은 무당벌레는?', [[more ? '점이 더 많은 무당벌레는 누구일까?' : '점이 더 적은 무당벌레는 누구일까?', 'ko']]);
  const row = mk('bugs');
  [a, b].forEach((cnt, i) => { const btn = document.createElement('button'); btn.className = 'bug-btn'; btn.innerHTML = bugSVG(cnt);
    btn.addEventListener('click', () => { if (locked() || row.classList.contains('wait')) return;
      if (i === ans) { btn.classList.add('right'); win([[`점이 ${CNT_KO[cnt]} 개!`, 'ko'], [more ? 'More!' : 'Fewer!', 'en']]); }
      else { oops(btn); row.classList.add('wait'); const dA = [...row.children[0].querySelectorAll('.bd')], dB = [...row.children[1].querySelectorAll('.bd')]; countAloud(dA, 600, () => countAloud(dB, 600, () => row.classList.remove('wait'))); } });
    row.appendChild(btn); });
  st.append(row);
};

/* ================= 동물 ================= */
GAMES.sound = (st, d) => {
  const opts = sample(ANIMAL_SOUNDS, K(d)); const ans = pick(opts);
  setPrompt('누구 소리일까?', [['잘 들어 봐! 누구 소리일까?', 'ko']]);
  const sb = document.createElement('button'); sb.className = 'sound-btn'; sb.textContent = '🔊'; sb.setAttribute('aria-label', '소리 다시 듣기');
  const play = async () => { sb.classList.remove('ping'); void sb.offsetWidth; sb.classList.add('ping'); hush(); const ok = await playClip('snd/' + ans[0] + '.mp3'); if (!ok) say([[ans[1] + '! ' + ans[1] + '!', 'ko']]); };
  sb.addEventListener('click', () => { initAudio(); play(); }); later(play, 1700);
  st.append(sb, picChoices(opts.map(o => o[0]), (k, b) => { const o = opts.find(x => x[0] === k);
    if (o === ans) { b.classList.add('right'); win([[`맞아, ${ya(W[k].ko)}!`, 'ko'], [`${eun(W[k].ko)} ${o[1]}!`, 'ko'], [`The ${W[k].en} says ${o[2]}!`, 'en']]); }
    else { b.disabled = true; oops(b, [[`${eun(W[k].ko)} ${o[1]}! 다시 들어 봐.`, 'ko']]); later(play, 2300); } }));
};
GAMES.shadow = (st, d) => {
  const pool = d === 0 ? ['bear', 'rabbit', 'elephant', 'giraffe', 'fish', 'car', 'sun', 'tree', 'dino', 'butterfly'] : Object.keys(W); const opts = sample(pool, K(d)); const ans = pick(opts);
  setPrompt('이 그림자는 누구일까?', [['까만 그림자가 있네! 누구일까?', 'ko']]);
  const box = mk('shadow-box', pic(ans, 'sil')); const sil = box.querySelector('img');
  st.append(box, picChoices(shuffle([...opts]), (k, b) => {
    if (k === ans) { b.classList.add('right'); sil.classList.add('revealed'); win(both(k)); }
    else { b.disabled = true; oops(b, [[`${eun(W[k].ko)} 모양이 달라. 다시 찾아 볼까?`, 'ko']]); } }));
};
GAMES.size = (st, d) => {
  const k = pick(['elephant', 'dino', 'bear', 'cat', 'fish', 'penguin', 'duck', 'giraffe', 'car', 'ball']); const three = d >= 2; const askBig = d === 0 || Math.random() < 0.55;
  const scales = three ? [0.45, 0.72, 1] : [0.5, 1]; const target = askBig ? 1 : Math.min(...scales);
  const w = three ? '제일' : '더'; const adj = askBig ? '큰' : '작은'; const enW = three ? (askBig ? 'biggest' : 'smallest') : (askBig ? 'big' : 'small');
  setPrompt(`${w} ${adj} ${eun(W[k].ko)}?`, [[`${w} ${adj} ${eun(W[k].ko)} 누구일까?`, 'ko']]);
  const row = mk('size-row');
  shuffle([...scales]).forEach(s => { const b = document.createElement('button'); b.className = 'size-btn'; b.innerHTML = pic(k); b.querySelector('img').style.width = (s * 100) + '%';
    b.addEventListener('click', () => { if (locked()) return; if (s === target) { b.classList.add('right'); win([[`${w} ${adj} ${ya(W[k].ko)}!`, 'ko'], [`The ${enW} ${W[k].en}!`, 'en']]); } else oops(b, [[`음, 다시 봐 볼까?`, 'ko']]); });
    row.appendChild(b); });
  st.append(row);
};
GAMES.feed = (st, d) => {
  const opts = sample(FOODS, K(d)); const ans = pick(opts); const [an, food] = ans; let done = false;
  const fname = f => FOOD_NAME[f] || [W[f].ko, W[f].en];
  setPrompt(`${iga(W[an].ko)} 배고파요!`, [[`${iga(W[an].ko)} 배고프대! 맛있는 걸 줘 볼까?`, 'ko']]);
  const pet = mk('pet', pic(an, 'pet-pic') + '<span class="bubble">🍽️</span>'); const face = pet.querySelector('img'), bub = pet.querySelector('.bubble');
  const tray = mk('pile');
  shuffle([...opts]).forEach(([a2, f]) => { const el = draggable(f); tray.appendChild(el);
    const give = () => { if (done || locked()) return false;
      if (f === food) { done = true; el.classList.add('gone'); bub.textContent = '😋'; face.classList.remove('yum'); void face.offsetWidth; face.classList.add('yum'); sfx.pop(); const [fk, fe] = fname(f);
        later(() => win([[`냠냠! ${eun(W[an].ko)} ${eul(fk)} 좋아해!`, 'ko'], [`Yummy ${fe}!`, 'en']]), 400); return true; }
      pet.classList.remove('shake'); void pet.offsetWidth; pet.classList.add('shake'); say([[`${eun(W[an].ko)} ${eul(fname(f)[0])} 안 먹는대. 다른 걸 줘 볼까?`, 'ko']]); return false; };
    dragTo(el, [pet], give, d === 0 ? give : () => say([[fname(f)[0], 'ko'], [fname(f)[1], 'en']])); });
  st.append(pet, tray);
};

/* ================= 색·모양 ================= */
GAMES.sort = (st, d) => {
  const cols = sample(Object.keys(FRUIT_COLOR), [2, 2, 3, 3][d]); const per = [1, 2, 2, 2][d];
  const items = []; cols.forEach(c => sample(FRUIT_COLOR[c], per).forEach(f => items.push([f, c]))); shuffle(items); let left = items.length;
  setPrompt('같은 색 바구니에 넣어요!', [['과일을 같은 색 바구니에 넣어 줘!', 'ko']]);
  const pile = mk('pile'); const row = mk('cbaskets');
  const bs = cols.map(c => { const b = mk('cbasket', `<div class="cb-in"></div><div class="cb-body"><span>${COLORS[c].ko}</span></div>`); b.dataset.c = c; b.style.setProperty('--bc', COLORS[c].hex); row.appendChild(b); return b; });
  const nm = f => f === 'greenapple' ? ['청사과', 'green apple'] : [W[f].ko, W[f].en];
  items.forEach(([f, c]) => { const el = draggable(f); pile.appendChild(el); const C = COLORS[c];
    const put = t => { if (locked()) return false;
      if (t.dataset.c === c) { el.classList.add('gone'); t.querySelector('.cb-in').insertAdjacentHTML('beforeend', `<span>${pic(f)}</span>`); sfx.pop(); left--;
        if (left === 0) later(() => win([['모두 정리했어!', 'ko'], ['All done!', 'en']]), 500); else say([[C.ko + '!', 'ko'], [C.en + '!', 'en']]); return true; }
      say([[`${eun(nm(f)[0])} ${ya(C.ko)}!`, 'ko']]); return false; };
    dragTo(el, bs, put, d === 0 ? () => { const t = bs.find(b => b.dataset.c === c); if (!put(t)) sfx.boop(); } : () => say([[`${eun(nm(f)[0])} ${ya(C.ko)}!`, 'ko'], [C.en, 'en']])); });
  st.append(pile, row);
};
function chamSVG() { return `<svg viewBox="0 0 230 160" aria-hidden="true"><defs><radialGradient id="chg" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></radialGradient></defs>
  <circle cx="44" cy="104" r="22" fill="none" stroke="currentColor" stroke-width="13"/><rect x="78" y="100" width="14" height="40" rx="7" fill="currentColor"/><rect x="134" y="100" width="14" height="40" rx="7" fill="currentColor"/>
  <ellipse cx="112" cy="84" rx="62" ry="40" fill="currentColor"/><ellipse cx="112" cy="84" rx="62" ry="40" fill="url(#chg)"/><ellipse cx="172" cy="70" rx="38" ry="31" fill="currentColor"/><ellipse cx="172" cy="70" rx="38" ry="31" fill="url(#chg)"/>
  <path d="M86 62 q14 -14 28 0 q14 -14 28 0" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="6" stroke-linecap="round"/><circle cx="180" cy="58" r="15" fill="#fff"/><circle cx="183" cy="59" r="7" fill="#2B2B2B"/><circle cx="180" cy="55" r="2.5" fill="#fff"/>
  <ellipse cx="190" cy="80" rx="7" ry="4" fill="#ff9aac" opacity=".8"/><path d="M176 86 q14 10 28 -2" fill="none" stroke="#2B2B2B" stroke-width="4" stroke-linecap="round"/></svg>`; }
GAMES.cham = (st, d) => {
  const pool = d <= 1 ? ['red', 'yellow', 'blue', 'green'] : Object.keys(COLORS); const opts = sample(pool, [2, 3, 4, 5][d]); const ans = pick(opts); const C = COLORS[ans]; const GREY = '#B9C4BE';
  setPrompt(`카멜레온을 ${C.ko}으로!`, [[`카멜레온을 ${C.ko}으로 바꿔 볼까?`, 'ko'], [C.en + '!', 'en']]);
  const wrap = mk('cham-wrap', chamSVG()); wrap.style.setProperty('--cc', GREY); const row = mk('crayons');
  opts.forEach(c => { const b = document.createElement('button'); b.className = 'crayon'; b.style.setProperty('--cr', COLORS[c].hex); b.setAttribute('aria-label', COLORS[c].ko);
    b.addEventListener('click', () => { if (locked()) return; wrap.style.setProperty('--cc', COLORS[c].hex);
      if (c === ans) { sfx.pop(); win([[`${iga(C.ko)} 됐어!`, 'ko'], [C.en + '!', 'en']]); }
      else { b.disabled = true; oops(b, [[`그건 ${ya(COLORS[c].ko)}.`, 'ko'], [COLORS[c].en, 'en']]); later(() => wrap.style.setProperty('--cc', GREY), 1300); } });
    row.appendChild(b); });
  st.append(wrap, row);
};
GAMES.shape = (st, d) => {
  const keys = sample(d <= 1 ? ['circle', 'triangle', 'square'] : Object.keys(SHAPES), [2, 3, 4, 5][d]); let left = keys.length; const cols = shuffle(['red', 'yellow', 'blue', 'green', 'purple']);
  setPrompt('모양 구멍에 쏙!', [['같은 모양 구멍에 쏙 넣어 줘!', 'ko']]);
  const board = mk('shape-board'); const holes = shuffle([...keys]).map(k => { const h = mk('hole', pic(k + '_blue', 'sil soft')); h.dataset.k = k; board.appendChild(h); return h; });
  const tray = mk('pile');
  shuffle([...keys]).forEach((k, i) => { const img = k + '_' + cols[i % cols.length]; const b = draggable(img); tray.appendChild(b);
    const put = h => { if (locked()) return false; if (h.dataset.k === k && !h.dataset.full) { h.dataset.full = '1'; h.innerHTML = pic(img); h.classList.add('filled'); b.classList.add('gone'); sfx.pop(); left--;
        if (left === 0) later(() => win([['모두 쏙쏙!', 'ko'], ['Perfect!', 'en']]), 500); else say([[SHAPES[k].ko + '!', 'ko'], [SHAPES[k].en + '!', 'en']]); return true; }
      say([[`그건 ${ya(SHAPES[h.dataset.k].ko)}.`, 'ko']]); return false; };
    dragTo(b, holes, put, d === 0 ? () => { const h = holes.find(x => x.dataset.k === k); if (!put(h)) sfx.boop(); } : () => say([[ya(SHAPES[k].ko) + '!', 'ko'], [SHAPES[k].en, 'en']])); });
  st.append(board, tray);
};

/* ================= 생각 ================= */
GAMES.memory = (st, d) => {
  const pairs = [2, 2, 3, 4][d]; const ks = sample(CAT_KEYS, pairs); const deck = shuffle([...ks, ...ks]); let first = null, busy = false, found = 0;
  setPrompt('똑같은 친구를 찾아요!', [['카드를 뒤집어서 똑같은 친구를 찾아 볼까?', 'ko']]);
  const g = mk('cards'); g.style.gridTemplateColumns = `repeat(${pairs >= 3 ? (pairs === 4 ? 4 : 3) : 2},minmax(0,1fr))`; g.style.width = pairs === 4 ? 'min(94vw,440px,62vh)' : pairs === 3 ? 'min(92vw,400px,58vh)' : 'min(66vw,290px,42vh)';
  deck.forEach(k => { const c = document.createElement('button'); c.className = 'mcard'; c.dataset.k = k; c.innerHTML = `<div class="in"><div class="face back">?</div><div class="face front">${pic(k)}</div></div>`;
    c.addEventListener('click', () => { if (locked() || busy || c.classList.contains('open')) return; c.classList.add('open'); sfx.pop(); say([ko(k)]);
      if (!first) { first = c; return; } const a = first; first = null;
      if (a.dataset.k === k) { a.classList.add('matched'); c.classList.add('matched'); found++; if (found === pairs) later(() => win([['짝꿍을 모두 찾았어!', 'ko'], ['You found them all!', 'en']]), 600); else { sfx.ding(); say([['짝꿍 찾았다!', 'ko'], en(k)]); } }
      else { busy = true; later(() => { a.classList.remove('open'); c.classList.remove('open'); busy = false; }, 1100); } });
    g.appendChild(c); });
  st.append(g);
};
GAMES.puzzle = (st, d) => {
  const [cols, rows] = [[2, 1], [2, 2], [3, 2], [3, 3]][d]; const k = pick(['lion', 'panda', 'dino', 'cat', 'car', 'elephant', 'rabbit', 'whale', 'sun', 'giraffe']); const bgc = pick(['#FFE08A', '#C8F0D8', '#D6E8FF', '#FFD6E0', '#E4DAFF', '#FFE3C8']);
  setPrompt(`${W[k].ko} 퍼즐을 맞춰요!`, [[`조각을 옮겨서 ${W[k].ko} 그림을 완성해 볼까?`, 'ko']]);
  const S0 = 200, cv = document.createElement('canvas'); cv.width = cols * S0; cv.height = rows * S0; const x = cv.getContext('2d');
  const board = mk('pz-board'); const tray = mk('pile'); st.append(board, tray);
  const img = new Image(); img.onload = () => {
    x.fillStyle = bgc; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(Math.random() * cv.width, Math.random() * cv.height, 14 + Math.random() * 26, 0, Math.PI * 2); x.fill(); }
    const m = Math.min(cv.width, cv.height) * 0.92; x.drawImage(img, (cv.width - m) / 2, (cv.height - m) / 2, m, m);
    let url = ''; try { url = cv.toDataURL('image/png'); } catch (e) { }
    board.style.width = `min(${cols === 2 && rows === 1 ? 80 : 84}vw, ${cols * 120}px, ${36 * cols / rows}vh)`; board.style.aspectRatio = cols + '/' + rows; board.style.gridTemplateColumns = `repeat(${cols},1fr)`;
    board.style.backgroundImage = `linear-gradient(rgba(255,255,255,.72),rgba(255,255,255,.72)),url(${url})`;
    const N = cols * rows; const paint = (el, i) => { const c = i % cols, r = Math.floor(i / cols); el.style.backgroundImage = `url(${url})`; el.style.backgroundSize = `${cols * 100}% ${rows * 100}%`; el.style.backgroundPosition = `${cols > 1 ? c / (cols - 1) * 100 : 0}% ${rows > 1 ? r / (rows - 1) * 100 : 0}%`; };
    const slots = []; for (let i = 0; i < N; i++) { const s = mk('pz-slot'); s.dataset.i = i; board.appendChild(s); slots.push(s); }
    let left = N; const order = [...Array(N).keys()]; do { shuffle(order); } while (order.every((v, i) => v === i));
    order.forEach(i => { const p = document.createElement('span'); p.className = 'drag-item pz-piece'; paint(p, i); tray.appendChild(p);
      const put = s => { if (locked()) return false; if (+s.dataset.i === i && !s.firstChild) { const dd = mk('pz-in'); paint(dd, i); s.appendChild(dd); s.classList.add('filled'); p.classList.add('gone'); sfx.pop(); left--;
          if (left === 0) { board.style.backgroundImage = `url(${url})`; later(() => win([[`${W[k].ko} 완성!`, 'ko'], [W[k].en + '!', 'en']]), 400); } return true; } return false; };
      dragTo(p, slots, put, d === 0 ? () => { if (!put(slots[i])) sfx.boop(); } : () => say([['어디에 들어갈까? 끌어다 놓아 봐!', 'ko']])); });
  }; img.src = `img/${k}.webp`;
};
GAMES.hide = (st, d) => {
  const target = pick(d <= 1 ? ['up', 'down'] : ['up', 'down', 'in']); const k = pick(['bear', 'rabbit', 'cat', 'dog', 'ball', 'duck']);
  const ZN = { up: ['탁자 위', 'on the table'], down: ['탁자 아래', 'under the table'], in: ['바구니 안', 'in the basket'] };
  setPrompt(`${eul(W[k].ko)} ${ZN[target][0]}에!`, [[`${eul(W[k].ko)} ${ZN[target][0]}에 놓아 줘!`, 'ko']]);
  const sc = mk('scene', '<div class="tbl-top"></div><div class="tbl-leg" style="left:45%"></div><div class="tbl-leg" style="left:85%"></div>');
  const spots = {}; const mkS = (z, css) => { const s = mk('spot'); s.dataset.k = z; s.style.cssText = css; sc.appendChild(s); spots[z] = s; return s; };
  mkS('up', 'left:42%;top:6%;width:50%;height:40%'); mkS('down', 'left:49%;top:53%;width:36%;height:22%;justify-content:center');
  mkS('in', 'left:3%;top:34%;width:34%;height:42%').innerHTML = pic('basket', 'bsk');
  const tray = mk('pile'); const ch = draggable(k); tray.appendChild(ch);
  const put = s => { if (locked()) return false; const z = s.dataset.k;
    if (z === target) { ch.classList.add('gone'); s.insertAdjacentHTML(z === 'in' ? 'afterbegin' : 'beforeend', `<span class="placed ${z}">${pic(k)}</span>`); sfx.pop(); later(() => win([[`${iga(W[k].ko)} ${ZN[z][0]}에 있어!`, 'ko'], [`${W[k].en[0].toUpperCase() + W[k].en.slice(1)} is ${ZN[z][1]}!`, 'en']]), 400); return true; }
    say([[`거기는 ${ya(ZN[z][0])}. ${ZN[target][0]}에 놓아 줘!`, 'ko']]); return false; };
  dragTo(ch, Object.values(spots), put, () => say(promptParts));
  st.append(sc, tray);
};

/* ================= 마음·생활 ================= */
const FEELS = { joy: ['기뻐요', 'happy', '기쁠 땐 활짝 웃어요!'], sad: ['슬퍼요', 'sad', '슬플 땐 꼭 안아 줘요.'], angry: ['화나요', 'angry', '화날 땐 후~ 숨을 쉬어요.'], scared: ['무서워요', 'scared', '무서울 땐 엄마 아빠를 불러요.'] };
const SITUS = [[['bear', 'gift'], '곰돌이가 선물을 받았어요', 'joy'], [['rabbit', 'cake'], '토끼 생일 파티를 해요', 'joy'], [['dog', 'ball'], '강아지가 공놀이를 해요', 'joy'],
  [['cat', 'balloon_red'], '풍선이 날아가 버렸어요', 'sad', 'fly'], [['chick', 'egg'], '친구가 집에 가요', 'sad'], [['panda', 'house'], '비가 와서 못 나가요', 'sad', 'rain'],
  [['tiger', 'ball'], '친구가 공을 뺏어 갔어요', 'angry'], [['pig', 'cake'], '케이크를 다 먹어 버렸어요', 'angry'],
  [['bear', 'moon'], '깜깜한 밤에 혼자 있어요', 'scared', 'night'], [['rabbit', 'trex'], '커다란 공룡이 나타났어요', 'scared']];
GAMES.feel = (st, d) => {
  const keys = d <= 2 ? ['joy', 'sad', 'angry'] : ['joy', 'sad', 'angry', 'scared']; const s = pick(SITUS.filter(x => keys.includes(x[2])));
  setPrompt('어떤 기분일까?', [[s[1] + '. 어떤 기분일까?', 'ko']]);
  const card = mk('feel-card ' + (s[3] || ''), `<div class="feel-pics">${pic(s[0][0])}${pic(s[0][1], 'obj')}</div><p>${s[1]}</p>`);
  const row = mk('choices');
  keys.forEach(k => { const [n, e, tip] = FEELS[k]; const b = document.createElement('button'); b.className = 'face-btn'; b.innerHTML = `${pic('face_' + k)}<small>${n}</small>`;
    b.addEventListener('click', () => { if (locked()) return;
      if (k === s[2]) { b.classList.add('right'); win([[`맞아, ${n}!`, 'ko'], [e + '!', 'en'], [tip, 'ko']]); }
      else { b.disabled = true; oops(b, [['그럴 수도 있어! 그런데 다른 기분은 어떨까?', 'ko']]); } });
    row.appendChild(b); });
  st.append(card, row);
};
GAMES.brush = (st, d) => {
  const gN = [2, 4, 6, 8][d]; const HP = [8, 12, 14, 16][d]; let left = gN, lastFx = 0, down = false;
  setPrompt('치카치카! 세균을 닦아요', [['치카치카! 이에 붙은 세균을 싹싹 닦아 줘!', 'ko']]);
  const m = mk('mouth', `<div class="mouth-in"><div class="teeth up">${'<div class="tooth"></div>'.repeat(4)}</div><div class="teeth low">${'<div class="tooth"></div>'.repeat(4)}</div></div><span class="brush-cur">${pic('toothbrush')}</span>`);
  const br = m.querySelector('.brush-cur'); br.style.left = '78%'; br.style.top = '94%';
  const germs = sample([...m.querySelectorAll('.tooth')], gN).map(t => { const g = mk('germ', pic('germ')); t.appendChild(g); return { el: g, hp: HP }; });
  const mv = e => { const r = m.getBoundingClientRect(); br.style.left = (e.clientX - r.left) + 'px'; br.style.top = (e.clientY - r.top) + 'px'; if (!down || locked()) return;
    const now = performance.now(); if (now - lastFx > 110) { lastFx = now; noise(0.06, 0.05); }
    germs.forEach(g => { if (g.hp <= 0) return; const gr = g.el.getBoundingClientRect(); const cx = gr.left + gr.width / 2, cy = gr.top + gr.height / 2;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < 50) { g.hp--; g.el.style.setProperty('--go', (0.25 + 0.75 * g.hp / HP).toFixed(2)); g.el.style.setProperty('--gs', (0.55 + 0.45 * g.hp / HP).toFixed(2));
        if (g.hp <= 0) { g.el.remove(); const f = document.createElement('span'); f.className = 'foam'; f.textContent = '🫧'; f.style.left = (cx - r.left - 12) + 'px'; f.style.top = (cy - r.top - 12) + 'px'; m.appendChild(f); setTimeout(() => f.remove(), 950);
          sfx.pop(); left--; if (left === 0) { m.classList.add('clean'); later(() => win([['반짝반짝 깨끗해!', 'ko'], ['Sparkling clean!', 'en']]), 500); } } } }); };
  m.addEventListener('pointerdown', e => { if (locked()) return; down = true; try { m.setPointerCapture(e.pointerId); } catch (_) { } mv(e); e.preventDefault(); });
  m.addEventListener('pointermove', mv); const up = () => { down = false; }; m.addEventListener('pointerup', up); m.addEventListener('pointercancel', up);
  st.append(m);
};
GAMES.dress = (st, d) => { Dress3D.play(st, d); };
