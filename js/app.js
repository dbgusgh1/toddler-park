/* 화면 연결 */
(() => {
  const AGES = [[2, '만 2세', '톡톡 누르기', 'chick'], [3, '만 3세', '끌어 옮기기', 'rabbit'], [4, '만 4세', '글자·영어', 'bear']];
  const ageRow = $('#age-row');
  AGES.forEach(([a, n, s, k]) => { const b = document.createElement('button'); b.className = 'age-btn'; b.innerHTML = `${pic(k)}<b>${n}</b><small>${s}</small>`;
    b.addEventListener('click', () => { initAudio(); sfx.pop(); S.age = a; persist(); show('start'); }); ageRow.appendChild(b); });
  show(S.age ? 'start' : 'age');

  $('#btn-start').addEventListener('click', () => { initAudio(); sfx.fanfare(); goMap(false); say([['두근두근 놀이공원에 온 걸 환영해!', 'ko'], ['Welcome!', 'en'], ['어디로 갈까?', 'ko']]); });
  $('#btn-say').addEventListener('click', () => { initAudio(); say(promptParts); });
  $('#btn-again').addEventListener('click', () => { $('#reward').hidden = true; sfx.pop(); if (cur) startGame(cur.id); });
  $('#btn-park').addEventListener('click', () => { sfx.pop(); goMap(); });
  $('#btn-book-back').addEventListener('click', () => { sfx.pop(); goMap(); });
  $('#btn-parent-back').addEventListener('click', () => { sfx.pop(); goMap(false); });

  $('#star-count').addEventListener('click', () => { initAudio(); sfx.pop();
    const g = $('#book-grid'); g.innerHTML = ''; $('#book-count').innerHTML = `${pic('star', 'mini')}<b>${S.stickers.length}</b>`;
    if (!S.stickers.length) { g.innerHTML = '<p class="empty">아직 스티커가 없어요.<br>놀이를 하면 받을 수 있어요!</p>'; say([['아직 스티커가 없어. 놀이를 하면 받을 수 있어!', 'ko']]); }
    else { S.stickers.forEach(s => { const d = document.createElement('div'); d.className = 'sticker'; d.innerHTML = pic(s.e); g.appendChild(d); }); say([[`스티커가 ${S.stickers.length}개 있어!`, 'ko']]); }
    show('book'); });

  /* 꾹 누르기 버튼 */
  function holdBtn(btn, ms, onDone, msg) { let t0 = 0, raf = 0, holding = false; const set = p => btn.style.setProperty('--p', p);
    function tick() { if (!holding) return; const p = Math.min(1, (performance.now() - t0) / ms); set(p); if (p >= 1) { holding = false; set(0); sfx.pop(); onDone(); return; } raf = requestAnimationFrame(tick); }
    btn.addEventListener('pointerdown', e => { holding = true; t0 = performance.now(); try { btn.setPointerCapture(e.pointerId); } catch (_) { } raf = requestAnimationFrame(tick); });
    const stop = () => { if (!holding) return; const short = performance.now() - t0 < 350; holding = false; cancelAnimationFrame(raf); set(0); if (short) toast(msg); };
    btn.addEventListener('pointerup', stop); btn.addEventListener('pointercancel', stop); btn.addEventListener('contextmenu', e => e.preventDefault());
    btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDone(); } }); }
  holdBtn($('#btn-home'), 900, () => goMap(), '집 버튼을 꾹 누르면 놀이공원으로 가요');
  holdBtn($('#btn-parent'), 1500, openParent, '부모님은 꾹 눌러 주세요');

  let resetArm = false;
  function openParent() { hush(); resetArm = false; $('#reset-note').textContent = '한 번 더 누르면 지워져요.'; renderParent(); show('parent'); }
  function renderParent() {
    const sa = $('#seg-age'); sa.innerHTML = '';
    AGES.forEach(([a, n]) => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', String(S.age === a)); b.addEventListener('click', () => { S.age = a; persist(); renderParent(); }); sa.appendChild(b); });
    const se = $('#seg-en'); se.innerHTML = '';
    [[true, '켜기'], [false, '끄기']].forEach(([v, n]) => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', String(S.en === v)); b.addEventListener('click', () => { S.en = v; persist(); renderParent(); }); se.appendChild(b); });
    const pg = $('#prog'); pg.innerHTML = '';
    const totals = CATS.map(c => [c, GAME_LIST.filter(g => g.cat === c.id).reduce((a, g) => a + (S.stats[g.id] || 0), 0)]); const mx = Math.max(10, ...totals.map(t => t[1]));
    totals.forEach(([c, n]) => { pg.insertAdjacentHTML('beforeend', `<span>${c.ko}</span><span class="bar" style="--tc:${c.color}"><i style="width:${n / mx * 100}%"></i></span><span>${n}번</span>`); });
  }
  $('#btn-reset').addEventListener('click', () => { if (!resetArm) { resetArm = true; $('#reset-note').textContent = '정말 지울까요? 한 번 더 누르세요.'; return; }
    S.stickers = []; S.stats = {}; persist(); resetArm = false; $('#reset-note').textContent = '지웠어요.'; renderParent(); });

  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('contextmenu', e => { if (e.target.closest('.drag-item,.egg-b,.pad,.pic-btn')) e.preventDefault(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
})();
