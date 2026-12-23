/* 두근두근 놀이공원 — 공통 엔진 */
const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle([...a]).slice(0, n);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const jong = w => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
const ya = w => w + (jong(w) ? '이야' : '야'), eun = w => w + (jong(w) ? '은' : '는'), eul = w => w + (jong(w) ? '을' : '를'), iga = w => w + (jong(w) ? '이' : '가');
const pic = (k, cls = '') => `<img class="pic ${cls}" src="img/${k}.webp" alt="" draggable="false">`;
const ROUNDS = 5; /* 놀이마다 다르게 하려면 data.js 놀이 목록의 여섯째 칸 */

/* ---------- 저장 ---------- */
const KEY = 'dugeun-park-v2';
const S = { age: 0, en: true, stats: {}, stickers: [], kid: 'bear', tab: 'hangul', full: false };
try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && typeof d === 'object') Object.assign(S, d); } catch (e) { }
if (!Array.isArray(S.stickers)) S.stickers = []; if (!S.stats || typeof S.stats !== 'object') S.stats = {};
function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
/* 난이도: 만2세 0, 만3세 1, 만4세 2 — 한 놀이를 8번 성공하면 +1 */
const D = id => Math.min(3, (S.age || 3) - 2 + ((S.stats[id] || 0) >= 8 ? 1 : 0));

/* ---------- 소리 ---------- */
let ac = null; const BUF = {};
function initAudio() { try { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } if (ac && ac.state === 'suspended') ac.resume(); } catch (e) { } }
function tone(f, dur, o = {}) { if (!ac) return; try { const t = ac.currentTime + (o.at || 0); const osc = ac.createOscillator(), g = ac.createGain(); osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || 0.18, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + dur + 0.03); } catch (e) { } }
function noise(dur, vol) { if (!ac) return; try { const len = Math.floor(ac.sampleRate * dur); const b = ac.createBuffer(1, len, ac.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len); const s = ac.createBufferSource(); s.buffer = b; const g = ac.createGain(); g.gain.value = vol; s.connect(g); g.connect(ac.destination); s.start(); } catch (e) { } }
const sfx = {
  pop: () => tone(520, 0.12, { type: 'triangle', to: 980, vol: 0.2 }),
  ding: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, { type: 'triangle', at: i * 0.09, vol: 0.16 })),
  boop: () => tone(330, 0.25, { to: 200, vol: 0.15 }),
  drum: () => { tone(170, 0.38, { to: 48, vol: 0.9 }); noise(0.07, 0.25); },
  whoosh: () => noise(0.6, 0.15),
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: 'square', at: i * 0.12, vol: 0.08 }))
};
async function loadBuf(url) { if (BUF[url] !== undefined) return BUF[url]; BUF[url] = null; try { const r = await fetch(url); const a = await r.arrayBuffer(); BUF[url] = await new Promise((ok, no) => ac.decodeAudioData(a, ok, no)); } catch (e) { BUF[url] = null; } return BUF[url]; }
let clipSrc = null;
async function playClip(url, vol = 0.9, my) { if (!ac) return false; const b = await loadBuf(url); if (!b) return false; if (my !== undefined && my !== sayToken) return true; try { if (clipSrc) clipSrc.stop(); } catch (e) { } const s = ac.createBufferSource(); s.buffer = b; const g = ac.createGain(); g.gain.value = vol; s.connect(g); g.connect(ac.destination); s.start(); clipSrc = s; return new Promise(r => s.onended = () => r(true)); }

/* ---------- 목소리: 녹음(VOX)이 있으면 녹음, 없으면 기기 음성 ---------- */
const VOX = window.VOX || {}; // "ko|사과" -> "vox/ko/xxx.mp3"
let voices = { ko: null, en: null };
function loadVoices() { try { const v = speechSynthesis.getVoices(); voices.ko = v.find(x => /^ko/i.test(x.lang) && /yuna|sora|google|female|heami/i.test(x.name)) || v.find(x => /^ko/i.test(x.lang)) || null; voices.en = v.find(x => /^en-US/i.test(x.lang) && /samantha|google us|female|aria|jenny/i.test(x.name)) || v.find(x => /^en/i.test(x.lang)) || null; } catch (e) { } }
if ('speechSynthesis' in window) { loadVoices(); try { speechSynthesis.onvoiceschanged = loadVoices; } catch (e) { } }
let sayToken = 0;
function hush() { sayToken++; try { speechSynthesis.cancel(); } catch (e) { } try { if (clipSrc) clipSrc.stop(); } catch (e) { } }
function ttsOnce(text, lang) { return new Promise(res => { if (!('speechSynthesis' in window)) return res(); try { const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'en' ? 'en-US' : 'ko-KR'; const v = voices[lang]; if (v) u.voice = v; u.rate = lang === 'en' ? 0.85 : 0.92; u.pitch = 1.15; let done = false; const fin = () => { if (!done) { done = true; res(); } }; u.onend = fin; u.onerror = fin; setTimeout(fin, 600 + text.length * 260); speechSynthesis.speak(u); } catch (e) { res(); } }); }
const voxKey = (t, lang) => lang + '|' + t.replace(/[!?.~,]+$/g, '').trim();
/* 말 → 녹음 목록. 통째로 없으면 문장, 그래도 없으면 쉼표로 나눠 찾아요. 하나라도 없으면 null(기기 음성) */
function clipsFor(t, lang) {
  const one = VOX[voxKey(t, lang)]; if (one) return [one];
  const out = []; for (const s of t.trim().split(/(?<=[.!?~])\s+/)) { if (!/[\p{L}\p{N}]/u.test(s)) continue; const f = VOX[voxKey(s, lang)]; if (f) { out.push(f); continue; }
    const cs = s.split(/,\s*/).map(x => VOX[voxKey(x, lang)]); if (cs.length < 2 || cs.some(x => !x)) return null; out.push(...cs); }
  return out.length ? out : null;
}
/* 녹음은 파일 하나이거나 [묶음 파일, 시작, 길이] */
const PACK = {}, recent = [];
function loadPack(url) { return PACK[url] || (PACK[url] = fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete PACK[url]; return null; })); }
async function playVox(f, my) {
  if (typeof f === 'string') return playClip(f, 0.9, my); if (!ac) return false;
  const id = f.join(':'); if (!BUF[id]) { const p = await loadPack(f[0]); if (!p) return false; try { BUF[id] = await new Promise((ok, no) => ac.decodeAudioData(p.slice(f[1], f[1] + f[2]), ok, no)); } catch (e) { return false; } }
  recent.push(id); if (recent.length > 60) { const old = recent.shift(); if (!recent.includes(old)) delete BUF[old]; } /* 메모리 아끼기 */
  return playClip(id, 0.95, my);
}
/* say([['사과', 'ko'], ['Apple', 'en']]) — 영어는 설정이 꺼져 있으면 빼요 */
async function say(parts) {
  if (typeof parts === 'string') parts = [[parts, 'ko']];
  hush(); const my = sayToken;
  parts.forEach(([t, l]) => { if (t && l === 'ko') (clipsFor(t, l) || []).forEach(f => Array.isArray(f) && loadPack(f[0])); }); // 미리 받아 두기
  for (const [t, lang] of parts) {
    if (my !== sayToken) return; if (!t || (lang === 'en' && !S.en && !(cur && GAMES_META[cur.id]?.cat === 'english'))) continue;
    const list = clipsFor(t, lang); let ok = !!list;
    for (const f of list || []) { if (my !== sayToken) return; ok = await playVox(f, my) && ok; if (my !== sayToken) return; await wait(90); }
    if (ok) continue;
    if (my !== sayToken) return; await ttsOnce(t, lang);
  }
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const ko = w => [W[w] ? W[w].ko : w, 'ko'], en = w => [W[w] ? W[w].en : w, 'en'];
const both = w => [ko(w), en(w)];

/* ---------- 타이머 ---------- */
const timers = new Set();
function later(fn, ms) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
function clearTimers() { timers.forEach(clearTimeout); timers.clear(); }

/* ---------- 화면 ---------- */
function show(name) { document.querySelectorAll('.screen').forEach(s => s.hidden = s.id !== 'scr-' + name); }
let cur = null; const GAMES = {}; const GAMES_META = {}; GAME_LIST.forEach(g => GAMES_META[g.id] = g);
const locked = () => !cur || cur.locked;
let promptParts = [];
function hostDo(c) { const h = $('#host'); if (!h) return; h.classList.remove('dance', 'tilt'); void h.offsetWidth; h.classList.add(c); }
let building = false;
function setPrompt(text, parts) { $('#prompt').textContent = text; promptParts = parts || [[text, 'ko']]; if (!building) say(promptParts); }

function renderMap() {
  const tabs = $('#tabs'); tabs.innerHTML = '';
  CATS.forEach(c => {
    const b = document.createElement('button'); b.className = 'tab'; b.style.setProperty('--tc', c.color); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(S.tab === c.id));
    b.innerHTML = `<span class="tab-ic">${c.img ? pic(c.img) : `<b>${c.icon}</b>`}</span><span class="tab-name">${c.ko}</span>`;
    b.addEventListener('click', () => { sfx.pop(); S.tab = c.id; persist(); renderMap(); say([[c.ko, 'ko'], [c.en, 'en']]); });
    tabs.appendChild(b);
  });
  const sel = tabs.querySelector('[aria-selected="true"]'); if (sel) sel.scrollIntoView({ inline: 'center', block: 'nearest' });
  const grid = $('#rides'); grid.innerHTML = ''; const c = CATS.find(x => x.id === S.tab) || CATS[0];
  grid.style.setProperty('--tc', c.color);
  GAME_LIST.filter(g => g.cat === c.id).sort((a, b) => a.min - b.min).forEach(g => {
    const b = document.createElement('button'); b.className = 'ride';
    const got = S.stickers.filter(s => s.g === g.id).length;
    b.innerHTML = `<span class="ride-pic">${pic(g.icon)}</span><span class="ride-name">${g.name}</span>${g.min > S.age ? '<span class="ride-try">도전!</span>' : ''}<span class="ride-got">${got ? pic('star', 'tiny').repeat(Math.min(got, 3)) + (got > 3 ? '+' : '') : ''}</span>`;
    b.addEventListener('click', () => { initAudio(); sfx.pop(); startGame(g.id); });
    grid.appendChild(b);
  });
  $('#star-count').innerHTML = `${pic('star', 'mini')}<b>${S.stickers.length}</b>`;
  $('#age-chip').textContent = '만 ' + S.age + '세';
}
function goMap(talk = true) { clearTimers(); hush(); if (window.Dress3D) Dress3D.stop(); cur = null; $('#reward').hidden = true; renderMap(); show('map'); if (talk) say([['어디로 갈까?', 'ko'], ['Where shall we go?', 'en']]); }

const roundsOf = () => (cur && GAMES_META[cur.id].rounds) || ROUNDS;
function renderDots() { const d = $('#round-dots'); d.innerHTML = ''; for (let i = 0; i < roundsOf(); i++) { const s = document.createElement('span'); s.className = 'rd' + (i < cur.round ? ' on' : ''); d.appendChild(s); } }
function startGame(id) { clearTimers(); cur = { id, round: 0, locked: false, seen: new Set() }; show('game'); $('#game-title').textContent = GAMES_META[id].name; $('#host').innerHTML = pic(pick(['bear', 'rabbit', 'cat', 'dog', 'panda', 'lion', 'dino', 'trex', 'chick'])); renderDots(); nextRound(); }
const FREE_PLAY = ['dress', 'bubble', 'bath', 'piano', 'brush', 'xylo', 'stamp', 'dance', 'potty', 'goodnight'];
/* 한 판(5문제) 안에서 같은 문제가 다시 나오지 않게, 겹치면 새로 뽑아요 */
function nextRound() {
  if (!cur) return; if (window.Dress3D) Dress3D.stop(); const st = $('#stage');
  for (let t = 0; t < (FREE_PLAY.includes(cur.id) ? 1 : 8); t++) {
    clearTimers(); cur.locked = false; cur.sig = ''; st.innerHTML = ''; st.className = 'stage'; building = true;
    try { GAMES[cur.id](st, D(cur.id)); } finally { building = false; }
    const sig = JSON.stringify([promptParts, cur.sig]); if (!cur.seen.has(sig)) { cur.seen.add(sig); break; }
  }
  say(promptParts);
}
const PRAISE = [['잘했어!', 'Great job!'], ['최고야!', 'Wonderful!'], ['우와, 대단해!', 'Amazing!'], ['멋지다!', 'Good job!'], ['짝짝짝!', 'Yay!']];
function win(parts = []) {
  if (locked()) return; cur.locked = true; cur.round++;
  S.stats[cur.id] = (S.stats[cur.id] || 0) + 1; persist(); renderDots();
  const [pk, pe] = pick(PRAISE); sfx.ding(); burst(); showPraise(pk); hostDo('dance');
  const me = cur, next = cur.round >= roundsOf() ? giveSticker : nextRound; /* 말이 끝나면 다음 문제로(최소 2초, 최대 10초) */
  Promise.all([Promise.race([say([...parts, [pk, 'ko'], [pe, 'en']]), wait(10000)]), wait(2000)]).then(() => { if (cur === me && me.locked) later(next, 300); });
}
function oops(el, parts) { sfx.boop(); hostDo('tilt'); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } if (parts) say(parts); }
const STICKERS = ['bear', 'rabbit', 'cat', 'dog', 'panda', 'pig', 'lion', 'tiger', 'monkey', 'elephant', 'giraffe', 'penguin', 'frog', 'duck', 'chick', 'dino', 'trex', 'whale', 'octopus', 'turtle', 'butterfly', 'ladybug', 'snail', 'sun', 'moon', 'star', 'flower', 'heart', 'gift', 'cake', 'strawberry', 'cherry', 'car', 'bus', 'balloon'];
function giveSticker() {
  if (!cur) return; const owned = new Set(S.stickers.map(s => s.e)); const fresh = STICKERS.filter(k => !owned.has(k)); const e = pick(fresh.length ? fresh : STICKERS);
  S.stickers.push({ e, g: cur.id }); persist();
  $('#reward-sticker').innerHTML = pic(e); $('#reward').hidden = false;
  const s = $('#reward-sticker'); s.style.animation = 'none'; void s.offsetWidth; s.style.animation = '';
  sfx.fanfare(); burst(); say([['우와! 스티커를 받았어!', 'ko'], [W[e] ? W[e].ko + '!' : '', 'ko'], [W[e] ? W[e].en + '!' : '', 'en']]);
}

/* ---------- 효과 ---------- */
function burst() { if (reduceMotion) return; const fx = $('#fx'); const items = ['star', 'heart', 'balloon_pink', 'star_yellow', 'balloon_blue'];
  for (let i = 0; i < 16; i++) { const s = document.createElement('span'); s.className = 'cf'; s.innerHTML = pic(pick(items)); const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 170;
    s.style.setProperty('--x', Math.cos(a) * d + 'px'); s.style.setProperty('--y', Math.sin(a) * d - 60 + 'px'); s.style.setProperty('--r', rand(-180, 180) + 'deg'); fx.appendChild(s); setTimeout(() => s.remove(), 1300); } }
function showPraise(t) { const p = $('#praise'); p.textContent = t; p.classList.remove('show'); void p.offsetWidth; p.classList.add('show'); }
let toastT = 0; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1800); }

/* ---------- 공통 조각 ---------- */
const dotsHTML = n => `<span class="dots" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
function badge(el, k) { const b = document.createElement('span'); b.className = 'badge'; b.textContent = k; el.appendChild(b); }
function countAloud(els, step, done, total) {
  els.forEach((el, i) => later(() => { el.classList.add('lit'); if (!(el instanceof SVGElement)) badge(el, i + 1); sfx.pop(); say([[NUM_KO[i + 1], 'ko']]); }, i * step));
  later(() => { els.forEach(el => { el.classList.remove('lit'); const b = el.querySelector && el.querySelector('.badge'); if (b) b.remove(); }); if (done) done(); }, els.length * step + 800);
}
function choiceSet(n, max, k) { const s = new Set([n]); let g = 0; while (s.size < Math.min(k, max) && g++ < 80) s.add(rand(1, max)); return [...s].sort((a, b) => a - b); }
function numChoices(n, max, k, onRight, onWrong) {
  const row = document.createElement('div'); row.className = 'choices';
  choiceSet(n, max, k).forEach(v => {
    const b = document.createElement('button'); b.className = 'choice'; b.innerHTML = `<b>${v}</b>${dotsHTML(v)}`; b.setAttribute('aria-label', String(v));
    b.addEventListener('click', () => { if (locked() || row.classList.contains('wait')) return;
      if (v === n) { b.classList.add('right'); onRight(); } else { oops(b); b.disabled = true; if (onWrong) onWrong(); } });
    row.appendChild(b);
  });
  return row;
}
/* 그림 보기 고르기: items=[key], onPick(key,btn) */
function picChoices(items, onPick, opts = {}) {
  const row = document.createElement('div'); row.className = 'pic-row' + (items.length >= 4 ? ' four' : '');
  items.forEach(k => { const b = document.createElement('button'); b.className = 'pic-btn'; b.dataset.k = k;
    b.innerHTML = pic(opts.img ? opts.img(k) : k) + (opts.label ? `<small>${opts.label(k)}</small>` : '');
    b.setAttribute('aria-label', W[k] ? W[k].ko : k);
    b.addEventListener('click', () => { if (locked() || row.classList.contains('wait')) return; onPick(k, b); }); row.appendChild(b); });
  return row;
}
/* 끌어다 놓기 — 2세는 톡 누르면 알아서 들어가요 */
function dragTo(el, targets, onDrop, onTap) {
  let sx = 0, sy = 0, moved = false, active = false;
  const hit = e => targets.find(t => { const r = t.getBoundingClientRect(), p = 34; return e.clientX > r.left - p && e.clientX < r.right + p && e.clientY > r.top - p && e.clientY < r.bottom + p; });
  const clear = () => targets.forEach(t => t.classList.remove('hover'));
  el.addEventListener('pointerdown', e => { if (el.classList.contains('gone') || locked()) return; active = true; moved = false; sx = e.clientX; sy = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (_) { } el.classList.add('drag'); e.preventDefault(); });
  el.addEventListener('pointermove', e => { if (!active) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 10) moved = true; el.style.transform = `translate(${dx}px,${dy}px) scale(1.2)`; const t = hit(e); clear(); if (t && moved) t.classList.add('hover'); });
  el.addEventListener('pointerup', e => { if (!active) return; active = false; el.classList.remove('drag'); clear(); el.style.transform = '';
    if (!moved) { if (onTap) onTap(); return; } const t = hit(e); if (!t || !onDrop(t)) sfx.boop(); });
  el.addEventListener('pointercancel', () => { active = false; el.classList.remove('drag'); clear(); el.style.transform = ''; });
}
function draggable(k, cls = '') { const el = document.createElement('span'); el.className = 'drag-item ' + cls; el.innerHTML = pic(k); el.setAttribute('role', 'button'); el.setAttribute('aria-label', W[k] ? W[k].ko : k); return el; }
