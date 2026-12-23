/* 새 놀이 6개 — 대부분 틀릴 일이 없는 놀이 */
const HEROES = ['bear', 'rabbit', 'cat', 'dog', 'panda', 'lion', 'dino', 'trex', 'chick'];
/* '공룡' 문제에 티라노가 같이 나와 헷갈리지 않게, 낱말 목록(Object.keys)에는 안 보이게 넣어요 */
Object.defineProperty(W, 'trex', { value: { k: 'trex', ko: '티라노', en: 'T-rex', c: 'a' }, enumerable: false });

/* 비눗방울 팡팡 */
GAMES.bubble = (st, d) => {
  const need = [5, 7, 9, 12][d]; let n = 0, made = 0, ended = false;
  setPrompt('비눗방울을 톡톡!', [['비눗방울을 톡톡 터뜨려 볼까?', 'ko'], ['Pop the bubbles!', 'en']]);
  const sky = mk('bubble-sky'); const bar = mk('pop-count', `${ic('bubble')}<b>0</b><span>/ ${need}</span>`); st.append(bar, sky);
  const pool = shuffle(d === 0 ? [...EASY_WORDS] : Object.keys(W));
  function spawn() {
    if (ended || !sky.isConnected) return; const k = pool[made++ % pool.length]; const b = document.createElement('button'); b.className = 'bub'; b.setAttribute('aria-label', W[k].ko);
    const lane = (made % 3) * 31 + rand(1, 6); b.style.left = lane + '%'; b.style.setProperty('--t', [13, 11, 9, 8][d] + Math.random() * 2 + 's'); b.innerHTML = pic(k);
    b.addEventListener('animationend', e => { if (e.animationName === 'rise') { b.remove(); spawn(); } });
    b.addEventListener('pointerdown', e => { e.preventDefault(); if (locked() || ended || b.classList.contains('popped')) return;
      const s = sky.getBoundingClientRect(), r = b.getBoundingClientRect(); const w = mk('bub-word', `${pic(k)}<b>${W[k].ko}</b><i>${W[k].en}</i>`);
      w.style.left = Math.min(Math.max(r.left - s.left + r.width / 2, 70), s.width - 70) + 'px'; w.style.top = Math.min(Math.max(r.top - s.top, 10), s.height - 120) + 'px'; sky.appendChild(w); setTimeout(() => w.remove(), 1700);
      b.classList.add('popped'); setTimeout(() => b.remove(), 250); sfx.pop(); n++; bar.querySelector('b').textContent = n; say(both(k));
      if (n >= need) { ended = true; later(() => win([['팡팡! 다 터뜨렸어!', 'ko']]), 1500); } else later(spawn, 350); });
    sky.appendChild(b);
  }
  spawn(); for (let i = 1; i < 6; i++) later(spawn, i * 900);
};

/* 까꿍 놀이 */
GAMES.peek = (st, d) => {
  const n = [1, 2, 3, 4][d]; const ks = sample(HEROES, n); let left = n;
  setPrompt('누가 숨었을까?', [['누가 숨었을까? 커튼을 눌러 봐!', 'ko']]);
  const row = mk('peek-row n' + n);
  ks.forEach((k, i) => { const b = document.createElement('button'); b.className = 'peek'; b.style.setProperty('--h', [350, 200, 140, 30][i]); b.setAttribute('aria-label', '커튼');
    b.innerHTML = `<span class="peek-in">${pic(k)}</span><span class="cur l"></span><span class="cur r"></span><span class="rod"></span><em>${W[k].ko}</em>`;
    b.addEventListener('click', () => { if (locked()) return; if (b.classList.contains('open')) { say(both(k)); b.classList.remove('boing'); void b.offsetWidth; b.classList.add('boing'); return; }
      b.classList.add('open'); sfx.pop(); left--; if (left > 0) say([['까꿍!', 'ko'], ...both(k)]); else { say([['까꿍!', 'ko'], ...both(k)]); later(() => win([['모두 찾았다!', 'ko'], ['Peekaboo!', 'en']]), 2600); } });
    row.appendChild(b); });
  st.append(row);
};

/* 동물 피아노 — 정답 없이 마음껏 */
GAMES.piano = (st) => {
  const N = [['도', 262], ['레', 294], ['미', 330], ['파', 349], ['솔', 392], ['라', 440], ['시', 494], ['도', 523]]; const C = ['#FF6B6B', '#FF9F43', '#FFD43B', '#69DB7C', '#4DABF7', '#5C7CFA', '#B197FC', '#F783AC'];
  setPrompt('마음껏 연주해요!', [['마음껏 연주해 볼까?', 'ko'], ["Let's play music!", 'en']]);
  const stageRow = mk('band', ['dino', 'panda', 'trex'].map(k => pic(k)).join('')); const keys = mk('piano');
  const play = i => { initAudio(); const f = N[i][1]; tone(f, 0.9, { type: 'triangle', vol: 0.28 }); tone(f * 2, 0.5, { vol: 0.07 }); const b = keys.children[i]; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
    const a = stageRow.children[i % 3]; a.classList.remove('hop'); void a.offsetWidth; a.classList.add('hop'); const nt = document.createElement('span'); nt.className = 'note-fly'; nt.textContent = '♪'; nt.style.color = C[i]; nt.style.left = (i + 0.5) / 8 * 100 + '%'; keys.appendChild(nt); setTimeout(() => nt.remove(), 900); };
  N.forEach(([n], i) => { const b = document.createElement('button'); b.className = 'pkey'; b.style.setProperty('--kc', C[i]); b.innerHTML = pic(['bear', 'rabbit', 'cat', 'dog', 'panda', 'lion', 'dino', 'chick'][i]) + `<b>${n}</b>`; b.dataset.i = i; keys.appendChild(b); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!locked()) play(i); } }); });
  const last = {};
  const at = e => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.pkey'); return el ? +el.dataset.i : -1; };
  keys.addEventListener('pointerdown', e => { if (locked()) return; e.preventDefault(); try { e.target.releasePointerCapture(e.pointerId); } catch (_) { } const i = at(e); last[e.pointerId] = i; if (i >= 0) play(i); });
  keys.addEventListener('pointermove', e => { if (!(e.pointerId in last) || locked()) return; const i = at(e); if (i !== last[e.pointerId]) { last[e.pointerId] = i; if (i >= 0) play(i); } });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => keys.addEventListener(t, e => { delete last[e.pointerId]; }));
  const done = document.createElement('button'); done.className = 'big-btn'; done.innerHTML = ic('check') + '다 했어요'; done.addEventListener('click', () => { if (locked()) return; cur.round = ROUNDS - 1; win([['멋진 연주였어!', 'ko'], ['Beautiful music!', 'en']]); });
  st.append(stageRow, keys, done);
};

/* 한글 기차 */
const TRAIN = ['butterfly', 'apple', 'grapes', 'strawberry', 'lemon', 'cherry', 'carrot', 'watermelon', 'cheese', 'cucumber', 'bus', 'balloon', 'umbrella', 'tree', 'gift', 'hat', 'shoes', 'rabbit', 'pig', 'lion', 'giraffe', 'duck', 'octopus', 'whale', 'dino'];
GAMES.train = (st, d) => {
  const k = pick(TRAIN), w = W[k].ko, need = [...w]; let pos = 0;
  const extra = shuffle([...new Set(TRAIN.map(x => W[x].ko).join(''))].filter(c => !need.includes(c))).slice(0, d >= 3 ? 3 : 1);
  setPrompt('글자 기차를 이어요!', [[w + '!', 'ko'], [`글자를 차례로 태워서 ${eul(w)} 만들어 볼까?`, 'ko']]);
  const tr = mk('train', `<div class="engine"><span class="smoke"></span>${pic('bear')}<i></i><i></i></div>` + need.map((c, i) => `<div class="car" style="--cc:${['#4DABF7', '#69DB7C'][i % 2]}"><b>${c}</b><i></i><i></i></div>`).join(''));
  const cars = [...tr.querySelectorAll('.car')]; cars[0].classList.add('next'); const tray = mk('choices');
  shuffle([...need, ...extra]).forEach(c => { const b = document.createElement('button'); b.className = 'choice letter'; b.innerHTML = `<b>${c}</b>`; tray.appendChild(b);
    b.addEventListener('click', () => { if (locked() || b.disabled || pos >= need.length) return;
      if (c === need[pos]) { cars[pos].classList.add('on'); cars[pos].classList.remove('next'); b.style.visibility = 'hidden'; b.disabled = true; pos++; sfx.pop(); if (cars[pos]) cars[pos].classList.add('next');
        if (pos === need.length) { say([[c, 'ko']]); later(() => { tr.classList.add('go'); sfx.whoosh(); win([['칙칙폭폭!', 'ko'], [w + '!', 'ko'], en(k)]); }, 700); } else say([[c, 'ko']]); }
      else oops(b, [[c, 'ko'], [`${need[pos]} 글자를 찾아 봐!`, 'ko']]); }); });
  st.append(mk('word-pic', pic(k)), tr, tray);
};

/* 영어 마트 */
const MART = { apple: 'apples', banana: 'bananas', lemon: 'lemons', carrot: 'carrots', strawberry: 'strawberries', cherry: 'cherries', egg: 'eggs', tangerine: 'oranges' };
GAMES.mart = (st, d) => {
  const kinds = sample(Object.keys(MART), [2, 2, 3, 4][d]); const k = kinds[0]; const n = rand(1, [2, 3, 4, 5][d]); let c = 0, done = false; const who = pick(HEROES);
  const phrase = `${NUM_EN[n][0].toUpperCase() + NUM_EN[n].slice(1)} ${n > 1 ? MART[k] : W[k].en}, please!`;
  setPrompt(phrase, [[phrase, 'en'], [`${W[k].ko} ${CNT_KO[n]} 개 주세요!`, 'ko']]);
  const shop = mk('shop', `<div class="awning"></div><div class="shelf"></div>`); const shelf = shop.querySelector('.shelf');
  const cart = mk('cart', `${pic(who, 'buyer')}<div class="bag"><div class="bag-in"></div><span class="target sm">${pic(k)}<b>${n}</b></span></div>`);
  const items = shuffle(kinds.flatMap(x => Array(x === k ? n + 1 : 2).fill(x)));
  items.forEach(x => { const el = draggable(x); shelf.appendChild(el);
    const put = () => { if (done || locked()) return false;
      if (x !== k) { say([[`That's ${/^[aeiou]/.test(W[x].en) ? 'an' : 'a'} ${W[x].en}.`, 'en'], [phrase, 'en']]); return false; }
      el.classList.add('gone'); c++; cart.querySelector('.bag-in').insertAdjacentHTML('beforeend', `<span>${pic(x)}</span>`); sfx.pop(); say([[NUM_EN[c], 'en']]);
      if (c === n) { done = true; later(() => win([['Thank you!', 'en'], [`${W[k].ko} ${CNT_KO[n]} 개!`, 'ko']]), 800); } return true; };
    dragTo(el, [cart], put, () => { if (!put()) sfx.boop(); }); });
  st.append(shop, cart);
};

/* 목욕 놀이: 비누 → 물 → 수건 */
GAMES.bath = (st, d) => {
  const k = pick(HEROES); const spots = [4, 5, 6, 7][d]; const HP = 5;
  const P = shuffle([[34, 22], [62, 20], [48, 38], [30, 52], [66, 54], [48, 62], [50, 80], [36, 74], [64, 76]]).slice(0, spots);
  const STEP = [['soap', '비누로 쓱쓱!', '비누로 쓱쓱 문질러 줘!', 'Scrub, scrub!'], ['shower', '물로 쏴아!', '이제 물로 거품을 헹궈 줘!', 'Rinse, rinse!'], ['towel', '수건으로 톡톡!', '수건으로 물기를 닦아 줘!', 'Dry, dry!']]; let step = 0, down = false, lastFx = 0, dots = [], busy = false;
  const tub = mk('tub', `<div class="bather">${pic(k)}</div><div class="tub-front"></div><span class="tool"></span>`); const layer = tub.querySelector('.bather'), tool = tub.querySelector('.tool'); const bar = mk('bath-steps', STEP.map(s => `<span>${ic(s[0])}</span>`).join('')); st.append(bar, tub);
  function start() { if (!tub.isConnected) return; busy = false; const s = STEP[step]; [...bar.children].forEach((e, i) => { e.className = i < step ? 'done' : i === step ? 'now' : ''; }); tool.innerHTML = ic(s[0]); tool.style.left = '82%'; tool.style.top = '30%';
    layer.querySelectorAll('.spot-b').forEach(e => e.remove()); dots = P.map(([x, y]) => { const e = mk('spot-b ' + ['mud', 'foam-b', 'wet'][step]); e.style.left = x + '%'; e.style.top = y + '%'; layer.appendChild(e); return { e, hp: HP }; });
    setPrompt(s[1], [[s[2], 'ko'], [s[3], 'en']]); }
  function rub(e) { const r = tub.getBoundingClientRect(); tool.style.left = e.clientX - r.left + 'px'; tool.style.top = e.clientY - r.top + 'px'; if (!down || busy || locked()) return;
    const now = performance.now(); if (now - lastFx > 120) { lastFx = now; noise(step === 1 ? 0.12 : 0.05, 0.05); }
    dots.forEach(o => { if (o.hp <= 0) return; const q = o.e.getBoundingClientRect(); if (Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2) > 52) return; o.hp--; o.e.style.opacity = 0.3 + 0.7 * o.hp / HP;
      if (o.hp <= 0) { sfx.pop(); if (step === 0) { o.e.className = 'spot-b foam-b'; o.e.style.opacity = 1; } else o.e.remove();
        if (dots.every(x => x.hp <= 0)) { busy = true; step++; if (step < 3) { sfx.ding(); later(start, 900); } else { tub.classList.add('shine'); later(() => win([['뽀송뽀송 깨끗해!', 'ko'], ['All clean!', 'en']]), 500); } } } }); }
  tub.addEventListener('pointerdown', e => { if (locked()) return; down = true; try { tub.setPointerCapture(e.pointerId); } catch (_) { } rub(e); e.preventDefault(); }); tub.addEventListener('pointermove', rub); ['pointerup', 'pointercancel'].forEach(t => tub.addEventListener(t, () => { down = false; }));
  start();
};
