/* 진짜 3D 옷 입히기 — 손가락으로 돌려 볼 수 있어요 */
const Dress3D = (() => {
  let R = null, raf = 0, alive = false;
  const WEATHER = {
    rain: { n: '비 오는 날', en: 'rainy day', bg: ['#8FA8BF', '#CFDCE7'], need: ['raincoat', 'boots', 'umbrella'], say: '비가 주룩주룩! 뭘 입혀 줄까?', done: ['이제 비가 와도 괜찮아!', 'Ready for the rain!'] },
    cold: { n: '추운 날', en: 'cold day', bg: ['#AFCFEA', '#EEF6FD'], need: ['padding', 'scarf', 'gloves', 'beanie'], say: '눈이 펑펑! 추워요. 뭘 입혀 줄까?', done: ['이제 따뜻해!', 'Nice and warm!'] },
    hot: { n: '더운 날', en: 'hot day', bg: ['#FFC94D', '#FFF3C9'], need: ['strawhat', 'sunglasses', 'sandals'], say: '해가 쨍쨍! 더워요. 뭘 입혀 줄까?', done: ['이제 시원해!', 'Cool and sunny!'] }
  };
  const ITEMS = { raincoat: ['우비', 'raincoat'], padding: ['패딩', 'puffy coat'], umbrella: ['우산', 'umbrella'], boots: ['장화', 'rain boots'], scarf: ['목도리', 'scarf'],
    gloves: ['장갑', 'gloves'], beanie: ['털모자', 'winter hat'], strawhat: ['밀짚모자', 'sun hat'], sunglasses: ['선글라스', 'sunglasses'], sandals: ['샌들', 'sandals'] };
  const KIDS = ['bear', 'rabbit', 'cat'];
  function loadScript(src) { return new Promise((ok, no) => { if (document.querySelector(`script[src="${src}"]`)) { const t = setInterval(() => { if (src.includes('three') ? window.THREE : window.Clay) { clearInterval(t); ok(); } }, 30); return; } const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  async function ready() { if (!window.THREE) await loadScript('js/three.min.js'); if (!window.Clay) await loadScript('js/clay.js'); }
  function stop() { alive = false; cancelAnimationFrame(raf); if (R) { try { R.dispose(); R.forceContextLoss(); } catch (e) { } R = null; } }

  async function play(st, d) {
    const wk = pick(Object.keys(WEATHER)); const w = WEATHER[wk]; const need = new Set(w.need); const worn = new Set();
    const others = shuffle(Object.keys(ITEMS).filter(k => !need.has(k))); const items = shuffle([...w.need, ...others.slice(0, [1, 2, 3, 4][d])]);
    setPrompt(`${w.n}! 옷을 입혀 줘요`, [[w.say, 'ko'], [`It's a ${w.en}!`, 'en']]);
    const scene = mk('dress-scene ' + wk); scene.style.setProperty('--w1', w.bg[0]); scene.style.setProperty('--w2', w.bg[1]);
    if (wk === 'rain') for (let i = 0; i < 18; i++) scene.insertAdjacentHTML('beforeend', `<span class="drop" style="left:${rand(2, 98)}%;animation-delay:${(-Math.random()).toFixed(2)}s;animation-duration:${(0.7 + Math.random() * 0.4).toFixed(2)}s"></span>`);
    if (wk === 'cold') for (let i = 0; i < 16; i++) scene.insertAdjacentHTML('beforeend', `<span class="flake" style="left:${rand(2, 95)}%;animation-delay:${(-Math.random() * 4).toFixed(2)}s;font-size:${rand(14, 24)}px">${ic('snow')}</span>`);
    scene.insertAdjacentHTML('beforeend', wk === 'hot' ? `<span class="sky-obj sun">${pic('sun')}</span>` : wk === 'rain' ? `<span class="sky-obj cloud">${ic('cloud')}</span>` : '');
    const holder = mk('three-holder'); scene.appendChild(holder);
    scene.insertAdjacentHTML('beforeend', `<span class="rotate-hint">${ic('turn')} 돌려 봐요</span>`);
    const picker = mk('kid-pick'); scene.appendChild(picker);
    const tray = mk('wear-tray'); st.append(scene, tray);
    holder.innerHTML = '<span class="loading">준비 중…</span>';
    try { await ready(); } catch (e) { holder.innerHTML = '<span class="loading">3D를 불러오지 못했어요</span>'; return; }
    if (!cur || cur.id !== 'dress' || !st.isConnected) return;
    holder.innerHTML = '';
    const T = THREE; stop(); alive = true;
    R = new T.WebGLRenderer({ antialias: true, alpha: true }); R.outputColorSpace = T.SRGBColorSpace; R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    holder.appendChild(R.domElement);
    const sc = new T.Scene();
    sc.add(new T.HemisphereLight(0xffffff, 0xb8a898, 0.85)); const k1 = new T.DirectionalLight(0xffffff, 1.6); k1.position.set(3, 5, 6); sc.add(k1);
    const k2 = new T.DirectionalLight(0xfff0e0, 0.5); k2.position.set(-5, 2, 3); sc.add(k2); const k3 = new T.DirectionalLight(0xffffff, 0.6); k3.position.set(0, 3, -6); sc.add(k3);
    const shadow = new T.Mesh(new T.CircleGeometry(1.1, 40), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.12 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.82; sc.add(shadow);
    const cam = new T.PerspectiveCamera(30, 1, 0.1, 100); cam.position.set(0, 1.2, 9.2); cam.lookAt(0, 0.9, 0);
    let model = null; const parts = {};
    function build() {
      if (model) sc.remove(model); if (!KIDS.includes(S.kid)) S.kid = 'bear';
      model = Clay.MODELS[S.kid](); Object.keys(ITEMS).forEach(it => { const g = new T.Group(); g.userData.anchors = model.userData.anchors; Clay.OUTFIT[it](g); g.visible = worn.has(it); model.add(g); parts[it] = g; });
      sc.add(model);
    }
    build();
    function size() { if (!R) return; const r = holder.getBoundingClientRect(); if (!r.width) return; R.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.position.z = cam.aspect < 0.7 ? 11.5 : 9.2; cam.updateProjectionMatrix(); }
    size(); const ro = window.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(holder);
    let rotY = 0.25, vel = 0, dragging = false, lx = 0, hop = 0, shake = 0;
    holder.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; try { holder.setPointerCapture(e.pointerId); } catch (_) { } scene.querySelector('.rotate-hint')?.remove(); });
    holder.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lx; lx = e.clientX; rotY += dx * 0.012; vel = dx * 0.012; });
    const upH = () => { dragging = false; }; holder.addEventListener('pointerup', upH); holder.addEventListener('pointercancel', upH);
    const t0 = performance.now();
    function loop() { if (!alive || !holder.isConnected) { if (ro) ro.disconnect(); return; } raf = requestAnimationFrame(loop);
      const t = (performance.now() - t0) / 1000; if (!dragging) { vel *= 0.94; rotY += vel; rotY += (0.25 + Math.sin(t * 0.6) * 0.25 - rotY) * 0.01; }
      hop *= 0.9; shake *= 0.88;
      model.rotation.y = rotY + Math.sin(t * 30) * shake; model.position.y = Math.abs(Math.sin(t * 8)) * hop * 0.4 + Math.sin(t * 2) * 0.03; model.scale.set(1 + Math.sin(t * 2.2) * 0.012, 1 - Math.sin(t * 2.2) * 0.012, 1);
      R.render(sc, cam); }
    loop();
    Dress3D.bump = () => { hop = 1; };
    KIDS.forEach(k => { const b = document.createElement('button'); b.innerHTML = pic('toy_' + k); b.setAttribute('aria-label', W[k].ko); b.setAttribute('aria-pressed', String(S.kid === k));
      b.addEventListener('click', () => { S.kid = k; persist(); picker.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); build(); sfx.pop(); say(both(k)); hop = 1; }); picker.appendChild(b); });
    items.forEach(it => { const [n, e] = ITEMS[it]; const el = document.createElement('span'); el.className = 'drag-item wear'; el.innerHTML = pic('wear_' + it) + `<small>${n}</small>`; tray.appendChild(el);
      const put = () => { if (locked()) return false;
        if (need.has(it)) { need.delete(it); worn.add(it); parts[it].visible = true; el.classList.add('gone'); sfx.pop(); hop = 1;
          if (need.size === 0) later(() => win([[w.done[0], 'ko'], [w.done[1], 'en']]), 600); else say([[n + '!', 'ko'], [e + '!', 'en'], ['또 뭐가 필요할까?', 'ko']]); return true; }
        shake = 0.15; say([[`${w.n}엔 ${eun(n)} 필요 없어!`, 'ko']]); return false; };
      dragTo(el, [holder], put, d === 0 ? () => { if (!put()) sfx.boop(); } : () => say([[n, 'ko'], [e, 'en']])); });
  }
  return { play, stop };
})();
