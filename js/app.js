/* 화면 연결 */
(() => {
  const AGES = [[2, '만 2세', '톡톡 누르기', 'chick'], [3, '만 3세', '끌어 옮기기', 'rabbit'], [4, '만 4세', '글자·영어', 'bear']];
  const ageRow = $('#age-row');
  AGES.forEach(([a, n, s, k]) => { const b = document.createElement('button'); b.className = 'age-btn'; b.innerHTML = `${pic(k)}<b>${n}</b><small>${s}</small>`;
    b.addEventListener('click', () => { initAudio(); sfx.pop(); S.age = a; persist(); show('start'); }); ageRow.appendChild(b); });
  show(S.age ? 'start' : 'age');

  /* 전체 화면 */
  const root = document.documentElement; const reqFull = root.requestFullscreen || root.webkitRequestFullscreen; const exitFull = document.exitFullscreen || document.webkitExitFullscreen;
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const isApp = navigator.standalone === true || (!isFull() && matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches); // 홈 화면 아이콘으로 연 경우
  const canFull = !!reqFull && (document.fullscreenEnabled || document.webkitFullscreenEnabled) !== false;
  async function goFull(quiet) { try { if (!canFull) throw 0; await reqFull.call(root, { navigationUI: 'hide' }); return true; } catch (e) { if (!quiet) fullHelp(); return false; } }
  function fullHelp() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); const site = location.hostname.endsWith('github.io');
    $('#full-lead').textContent = ios ? '아이폰은 홈 화면에 넣어서 열면 꽉 찬 화면으로 놀 수 있어요.' : '이 화면에서는 바로 켤 수 없어요. 홈 화면에 넣어서 열면 꽉 차게 나와요.';
    const steps = [...(site ? [] : ['dbgusgh1.github.io/toddler-park 주소로 열기']), ...(ios ? ['Safari에서 공유 버튼 누르기', '"홈 화면에 추가" 누르기'] : ['Chrome에서 오른쪽 위 ⋮ 누르기', '"홈 화면에 추가" 누르기']), '홈 화면의 곰돌이 아이콘으로 열기'];
    $('#full-steps').innerHTML = steps.map(t => `<li>${t}</li>`).join(''); $('#full-help').hidden = false; $('#btn-full-close').focus();
  }
  $('#btn-full-close').addEventListener('click', () => { $('#full-help').hidden = true; });
  const tops = [...document.querySelectorAll('.top-full')];
  function drawFull() { const f = isFull(); $('#btn-full').hidden = isApp || f; $('#panel-full').hidden = isApp; tops.forEach(b => { b.hidden = isApp; b.classList.toggle('on', f); b.setAttribute('aria-label', f ? '전체 화면 끄기 (꾹 누르기)' : '전체 화면 켜기'); });
    const sf = $('#seg-full'); sf.innerHTML = ''; [[true, '켜기'], [false, '끄기']].forEach(([v, n]) => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', String(f === v)); b.addEventListener('click', () => setFull(v)); sf.appendChild(b); }); }
  async function setFull(on) { if (on) { S.full = await goFull(false); if (S.full) try { navigator.keyboard?.lock?.(['Escape'])?.catch(() => { }); } catch (e) { } } else { S.full = false; if (isFull()) try { await exitFull.call(document); } catch (e) { } } persist(); drawFull(); }
  $('#btn-full').addEventListener('click', () => { initAudio(); sfx.pop(); setFull(true); });
  /* 위쪽 버튼: 톡 누르면 켜지고, 켜진 뒤에는 2초 꾹 눌러야 꺼져요 */
  tops.forEach(btn => { let t0 = 0, raf = 0, was = false, hold = false; const set = p => btn.style.setProperty('--p', p);
    const tick = () => { if (!hold) return; const p = Math.min(1, (performance.now() - t0) / 2000); set(p); if (p >= 1) { hold = false; set(0); sfx.pop(); setFull(false); return; } raf = requestAnimationFrame(tick); };
    btn.addEventListener('pointerdown', e => { was = isFull(); if (!was) return; hold = true; t0 = performance.now(); try { btn.setPointerCapture(e.pointerId); } catch (_) { } raf = requestAnimationFrame(tick); });
    const stop = () => { if (!hold) return; hold = false; cancelAnimationFrame(raf); set(0); toast('끄려면 2초 꾹 눌러 주세요'); };
    btn.addEventListener('pointerup', stop); btn.addEventListener('pointercancel', stop); btn.addEventListener('contextmenu', e => e.preventDefault());
    btn.addEventListener('click', e => { if (e.detail === 0) return setFull(!isFull()); if (!was && !isFull()) { initAudio(); sfx.pop(); setFull(true); } }); });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(t => document.addEventListener(t, drawFull)); drawFull();
  /* 끄지 않았는데 풀리면(화면 쓸기, 뒤로 가기) 다음 터치 때 다시 켜고, 뒤로 가기로 게임이 닫히지 않게 막아요 */
  let entering = false;
  function keepIn(e) { if (e.target.closest?.('.top-full, #btn-full, #seg-full, #full-help')) return;
    if (S.full && canFull && !isApp && !isFull() && !entering) { entering = true; goFull(true).finally(() => { entering = false; }); }
    if ((S.full || isApp) && window.top === window && !(history.state && history.state.stay)) try { history.pushState({ stay: 1 }, ''); } catch (_) { } }
  document.addEventListener('pointerup', keepIn, true); document.addEventListener('click', keepIn, true);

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
  $('#btn-home').addEventListener('click', () => { initAudio(); sfx.pop(); goMap(); });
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

  /* 확대·축소 막기 */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', e => { if (e.cancelable && (e.touches.length > 1 || (e.scale && e.scale !== 1))) e.preventDefault(); }, { passive: false });
  let lastTap = 0; document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastTap < 320 && e.cancelable && !e.target.closest('button, .drag-item')) e.preventDefault(); lastTap = n; }, { passive: false });
  document.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) e.preventDefault(); });
  const vv = window.visualViewport, vm = document.querySelector('meta[name=viewport]'); // 그래도 커졌으면 원래 크기로
  if (vv && vm) { const base = vm.content; let fix = 0; vv.addEventListener('resize', () => { if (vv.scale > 1.02 && !fix) { vm.content = base.replace('maximum-scale=1', 'maximum-scale=1.001'); fix = setTimeout(() => { vm.content = base; fix = 0; }, 60); } }); }
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('contextmenu', e => { if (e.target.closest('.drag-item,.egg-b,.pad,.pic-btn')) e.preventDefault(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
})();
