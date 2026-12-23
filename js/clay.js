/* Clay 3D kit — 말랑한 클레이 장난감 느낌의 3D 모델 (THREE 전역 필요) */
(function (root) {
  const T = root.THREE;
  const MC = {};
  function mat(c, o = {}) {
    const k = c + JSON.stringify(o);
    if (!MC[k]) MC[k] = new T.MeshPhysicalMaterial({ color: c, roughness: o.r ?? 0.52, metalness: 0, clearcoat: o.cc ?? 0.35, clearcoatRoughness: 0.45, sheen: o.sh ?? 0.08, sheenColor: new T.Color(0xffffff), sheenRoughness: 0.6, transparent: !!o.op, opacity: o.op ?? 1 });
    return MC[k];
  }
  const GS = new T.SphereGeometry(1, 40, 28);
  function S(g, c, x, y, z, sx, sy, sz, o) {
    const m = new T.Mesh(GS, mat(c, o)); m.position.set(x, y, z);
    m.scale.set(sx, sy ?? sx, sz ?? sx); g.add(m); return m;
  }
  function cap(g, c, r, len, x, y, z, rx = 0, ry = 0, rz = 0, o) {
    const m = new T.Mesh(new T.CapsuleGeometry(r, len, 10, 24), mat(c, o));
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
  }
  function cyl(g, c, rt, rb, h, x, y, z, rx = 0, ry = 0, rz = 0, seg = 32, o) {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat(c, o));
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
  }
  function cone(g, c, r, h, x, y, z, rx = 0, ry = 0, rz = 0) { return cyl(g, c, 0.001, r, h, x, y, z, rx, ry, rz); }
  function tor(g, c, R, r, x, y, z, rx = 0, ry = 0, rz = 0, arc = Math.PI * 2) {
    const m = new T.Mesh(new T.TorusGeometry(R, r, 18, 48, arc), mat(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
  }
  function tube(g, c, pts, r, o) {
    const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
    const m = new T.Mesh(new T.TubeGeometry(curve, 48, r, 16, false), mat(c, o)); g.add(m);
    S(g, c, ...pts[0], r); S(g, c, ...pts[pts.length - 1], r); return m;
  }
  function ext(g, c, shape, depth, x, y, z, bev = 0.12, rx = 0, ry = 0, rz = 0) {
    const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 8, curveSegments: 32 });
    geo.center(); const m = new T.Mesh(geo, mat(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
  }
  function rrect(w, h, r) { const s = new T.Shape(); const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  function rbox(g, c, w, h, d, r, x, y, z) { return ext(g, c, rrect(w - r * 2, h - r * 2, Math.min(r, 0.3)), Math.max(0.01, d - r * 2), x, y, z, r); }
  function starShape(R = 1, r = 0.48, n = 5) { const s = new T.Shape(); for (let i = 0; i <= n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; const px = Math.cos(a) * q, py = Math.sin(a) * q; i ? s.lineTo(px, py) : s.moveTo(px, py); } return s; }
  function heartShape() { const s = new T.Shape(); s.moveTo(0, -0.9); s.bezierCurveTo(-1.4, 0, -0.9, 1.1, 0, 0.45); s.bezierCurveTo(0.9, 1.1, 1.4, 0, 0, -0.9); return s; }
  function triShape() { const s = new T.Shape(); s.moveTo(0, 0.9); s.lineTo(0.95, -0.7); s.lineTo(-0.95, -0.7); s.lineTo(0, 0.9); return s; }

  const BLACK = 0x2b211c, WHITE = 0xffffff, BLUSH = 0xff9aac;
  function eyes(g, y, z, sp = 0.34, r = 0.13, big) {
    [-1, 1].forEach(s => {
      if (big) S(g, WHITE, s * sp, y, z - r * 0.95, r * 1.9, r * 1.9, r * 1.2);
      S(g, BLACK, s * sp, y, z, r, r * 1.15, r * 0.7, { r: 0.15, cc: 1 });
      S(g, WHITE, s * sp - r * 0.3, y + r * 0.4, z + r * 0.55, r * 0.33, r * 0.33, r * 0.15, { r: 0.1 });
    });
  }
  function blush(g, y, z, sp = 0.62) { [-1, 1].forEach(s => S(g, BLUSH, s * sp, y, z, 0.15, 0.09, 0.05, { op: 0.75 })); }
  function smile(g, y, z, w = 0.12) { tor(g, BLACK, w, 0.025, 0, y, z, 0, 0, Math.PI, Math.PI); }

  /* 2등신 아기 동물 */
  function animal(o) {
    const g = new T.Group(); const B = o.body, H = o.head ?? o.body, BL = o.belly ?? 0xfff3e4;
    const anchors = { head: [0, 1.25, 0], neck: [0, 0.6, 0], hands: [[-0.72, 0.12, 0.28], [0.72, 0.12, 0.28]], feet: [[-0.32, -0.62, 0.18], [0.32, -0.62, 0.18]] };
    if (!o.noBody) {
      S(g, B, 0, 0.12, 0, 0.74, 0.8, 0.68);
      S(g, BL, 0, 0.08, 0.42, 0.46, 0.52, 0.3);
      anchors.feet.forEach(([x, y, z]) => S(g, o.feet ?? B, x, y, z, 0.25, 0.17, 0.3));
      anchors.hands.forEach(([x, y, z], i) => { cap(g, o.arms ?? B, 0.16, 0.32, x * 0.92, y + 0.1, z - 0.08, 0.3, 0, (i ? 1 : -1) * 0.5); S(g, o.arms ?? B, x, y, z, 0.19); });
    }
    S(g, H, 0, 1.25, 0, 1, 0.92, 0.9);
    const ft = 1.25, fz = 0.82;
    const e = o.ears;
    if (e === 'round') [-1, 1].forEach(s => { S(g, H, s * 0.68, 1.98, -0.1, 0.32, 0.32, 0.2); S(g, o.inner ?? 0xe9a68a, s * 0.68, 1.98, 0.02, 0.18, 0.18, 0.1); });
    if (e === 'big') [-1, 1].forEach(s => { S(g, H, s * 0.82, 1.95, -0.15, 0.5, 0.5, 0.15); S(g, 0xf7b0bf, s * 0.82, 1.95, -0.02, 0.32, 0.32, 0.07); });
    if (e === 'cat') [-1, 1].forEach(s => { const c = cone(g, H, 0.32, 0.6, s * 0.6, 2.0, -0.05, 0, 0, -s * 0.45); c.scale.z = 0.6; const c2 = cone(g, o.inner ?? 0xf7a6b6, 0.18, 0.36, s * 0.58, 1.96, 0.1, 0, 0, -s * 0.45); c2.scale.z = 0.4; });
    if (e === 'long') [-1, 1].forEach(s => { const m = cap(g, H, 0.2, 0.9, s * 0.35, 2.45, -0.1, 0, 0, -s * 0.12); m.scale.z = 0.7; const m2 = cap(g, 0xf7a6b6, 0.1, 0.7, s * 0.35, 2.45, 0.02, 0, 0, -s * 0.12); m2.scale.z = 0.4; });
    if (e === 'floppy') [-1, 1].forEach(s => { const m = cap(g, o.earC ?? 0x9a6234, 0.24, 0.55, s * 0.92, 1.25, 0, 0, 0, s * 0.25); m.scale.z = 0.55; });
    if (e === 'pig') [-1, 1].forEach(s => { const c = cone(g, H, 0.28, 0.42, s * 0.6, 2.0, 0, 0.3, 0, -s * 0.5); c.scale.z = 0.5; });
    if (e === 'side') [-1, 1].forEach(s => { S(g, H, s * 1.0, 1.3, 0, 0.26, 0.3, 0.16); S(g, o.inner ?? 0xf4c9a4, s * 1.02, 1.3, 0.06, 0.15, 0.18, 0.08); });
    if (e === 'flap') [-1, 1].forEach(s => { const m = S(g, H, s * 1.05, 1.25, -0.2, 0.62, 0.72, 0.14); m.rotation.y = s * 0.5; S(g, 0xf3b8c4, s * 1.07, 1.25, -0.12, 0.42, 0.5, 0.06).rotation.y = s * 0.5; });
    if (o.face) S(g, o.face, 0, 1.12, 0.5, 0.74, 0.62, 0.48);
    eyes(g, o.eyeY ?? 1.32, fz + 0.06, o.eyeSp ?? 0.34, 0.13, o.bigEyes);
    if (o.patches) [-1, 1].forEach(s => { const m = S(g, BLACK, s * 0.34, 1.3, 0.78, 0.22, 0.26, 0.1); m.rotation.z = s * 0.5; });
    if (o.patches) eyes(g, 1.32, fz + 0.12, 0.34, 0.12);
    blush(g, 1.02, 0.655);
    const sn = o.snout;
    if (sn === 'bear') { S(g, o.snoutC ?? 0xf4d8b8, 0, 1.0, 0.82, 0.32, 0.24, 0.16); S(g, BLACK, 0, 1.08, 0.97, 0.1, 0.07, 0.06, { cc: 1, r: 0.2 }); smile(g, 0.93, 0.97, 0.06); }
    if (sn === 'cat') { [-1, 1].forEach(s => S(g, o.snoutC ?? 0xfff3e6, s * 0.11, 0.98, 0.86, 0.15, 0.12, 0.08)); S(g, 0xf27d95, 0, 1.06, 0.92, 0.06, 0.045, 0.04); [-1, 1].forEach(s => [0, 1].forEach(k => cyl(g, 0x8e6a55, 0.008, 0.008, 0.5, s * 0.55, 1.02 - k * 0.07, 0.8, 0, 0, Math.PI / 2 + s * (0.1 - k * 0.2), 6))); }
    if (sn === 'pig') { const m = cyl(g, 0xf59bb0, 0.22, 0.22, 0.14, 0, 1.02, 0.86, Math.PI / 2); [-1, 1].forEach(s => S(g, 0xc9667e, s * 0.07, 1.02, 0.94, 0.04, 0.06, 0.03)); smile(g, 0.83, 0.86, 0.08); }
    if (sn === 'cow') { S(g, 0xf7b9c4, 0, 0.95, 0.78, 0.46, 0.3, 0.2); [-1, 1].forEach(s => S(g, 0xc9667e, s * 0.15, 0.97, 0.96, 0.05, 0.06, 0.03)); }
    if (sn === 'beak') { const c = cone(g, 0xff9f1c, 0.16, 0.3, 0, 1.08, 0.98, Math.PI / 2); c.scale.x = 1.3; }
    if (sn === 'duck') { S(g, 0xff9f1c, 0, 1.02, 0.9, 0.3, 0.1, 0.24); }
    if (sn === 'frog') { tor(g, 0x7a2b2b, 0.36, 0.035, 0, 1.08, 0.86, 0.35, 0, Math.PI, Math.PI); }
    if (sn === 'monkey') { S(g, 0xf6d2b0, 0, 0.98, 0.72, 0.42, 0.3, 0.2); S(g, BLACK, 0, 1.08, 0.92, 0.07, 0.05, 0.04); smile(g, 0.92, 0.9, 0.12); }
    if (sn === 'horse') { S(g, o.snoutC ?? 0xd9a57a, 0, 0.92, 0.78, 0.42, 0.34, 0.28); [-1, 1].forEach(s => S(g, 0x6b4124, s * 0.14, 0.95, 1.05, 0.05, 0.06, 0.03)); }
    if (!sn) smile(g, 1.0, 0.9);
    if (o.extra) o.extra(g, { S, cap, cyl, cone, tor, tube, ext, rbox, mat });
    g.userData.anchors = anchors; return g;
  }
  const MODELS = {
    bear: () => animal({ body: 0xc98b5b, ears: 'round', snout: 'bear', belly: 0xf1d2ad }),
    dog: () => animal({ body: 0xf0d3a8, ears: 'floppy', snout: 'bear', snoutC: 0xfff6ea, belly: 0xfff6ea, earC: 0xb07a45, extra: (g, k) => k.S(g, 0xb07a45, 0.42, 1.55, 0.6, 0.26, 0.22, 0.14) }),
    cat: () => animal({ body: 0xf6a35a, ears: 'cat', snout: 'cat', belly: 0xfff0dc, extra: (g, k) => { k.tube(g, 0xf6a35a, [[0.5, -0.3, -0.5], [1.0, -0.1, -0.6], [1.1, 0.5, -0.5], [0.9, 0.8, -0.4]], 0.11); [0, 1, 2].forEach(i => k.cap(g, 0xd77a2c, 0.05, 0.2, -0.2 + i * 0.2, 2.1 - Math.abs(i - 1) * 0.06, 0.4, 0.5, 0, 0)); } }),
    rabbit: () => animal({ body: 0xfaf1e6, ears: 'long', snout: 'cat', snoutC: 0xffffff, belly: 0xffffff, extra: (g, k) => k.S(g, 0xffffff, 0, -0.25, -0.65, 0.22) }),
    pig: () => animal({ body: 0xffbccb, ears: 'pig', snout: 'pig', belly: 0xffd4de, extra: (g, k) => k.tor(g, 0xffbccb, 0.12, 0.04, 0, 0.1, -0.72, 0, 0.5, 0, Math.PI * 1.6) }),
    cow: () => animal({ body: 0xffffff, ears: 'side', inner: 0xf7b9c4, snout: 'cow', belly: 0xffffff, extra: (g, k) => { [[-0.5, 1.6, 0.6], [0.55, 0.9, 0.62], [-0.4, 0.3, 0.55], [0.45, -0.05, 0.45]].forEach(p => k.S(g, 0x2b211c, ...p, 0.22, 0.18, 0.12)); [-1, 1].forEach(s => k.cone(g, 0xf2e3b3, 0.08, 0.3, s * 0.45, 2.15, 0, 0, 0, -s * 0.4)); } }),
    sheep: () => animal({ body: 0xffffff, head: 0xf2dcc4, ears: 'side', inner: 0xe6c3a2, belly: 0xffffff, feet: 0x6b5446, arms: 0xf2dcc4, extra: (g, k) => { for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + i * 0.11); k.S(g, 0xffffff, Math.cos(a) * 0.85, 1.25 + Math.sin(a) * 0.82, 0.1, 0.32); } for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.S(g, 0xffffff, Math.cos(a) * 0.6, 0.15 + Math.sin(a) * 0.55, 0.2, 0.34); } } }),
    mouse: () => animal({ body: 0xc7c2cc, ears: 'big', snout: 'cat', snoutC: 0xe6e2ea, belly: 0xeeeaf2, extra: (g, k) => k.tube(g, 0xf3b0bf, [[0, -0.2, -0.6], [0.6, -0.5, -0.8], [1.0, -0.1, -0.7]], 0.04) }),
    tiger: () => animal({ body: 0xff9a3c, ears: 'round', inner: 0xffffff, snout: 'cat', belly: 0xfff4e6, extra: (g, k) => { [-1, 0, 1].forEach(i => k.cap(g, 0x3a2a22, 0.05, 0.22, i * 0.2, 2.08 - Math.abs(i) * 0.06, 0.38, 0.5)); [-1, 1].forEach(s => [0, 1].forEach(j => k.cap(g, 0x3a2a22, 0.04, 0.18, s * (0.9 - j * 0.05), 1.35 - j * 0.2, 0.3, 0, 0, Math.PI / 2))); } }),
    lion: () => animal({ body: 0xffcf5c, ears: 'round', snout: 'cat', belly: 0xfff2cc, extra: (g, k) => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; k.S(g, 0xe0772a, Math.cos(a) * 0.98, 1.25 + Math.sin(a) * 0.92, -0.25, 0.32); } } }),
    monkey: () => animal({ body: 0x9a6234, ears: 'side', inner: 0xf6d2b0, snout: 'monkey', face: 0xf6d2b0, belly: 0xf6d2b0, extra: (g, k) => k.tube(g, 0x9a6234, [[0.4, -0.3, -0.5], [1.0, 0, -0.6], [1.1, 0.6, -0.5], [0.85, 0.8, -0.45]], 0.07) }),
    panda: () => animal({ body: 0xffffff, ears: 'round', inner: 0x2b211c, snout: 'bear', snoutC: 0xffffff, arms: 0x2b211c, feet: 0x2b211c, patches: true, extra: (g) => g.children.filter(m => m.material && m.material.color.getHex() === 0xe9a68a).forEach(m => m.material = mat(0x2b211c)) }),
    elephant: () => animal({ body: 0xa9b7c9, ears: 'flap', snout: null, belly: 0xc3cede, extra: (g, k) => k.tube(g, 0xa9b7c9, [[0, 1.05, 0.85], [0, 0.75, 1.05], [0.05, 0.45, 1.0], [0.18, 0.35, 0.85]], 0.16) }),
    giraffe: () => animal({ body: 0xffd36b, ears: 'side', inner: 0xffb36b, snout: 'horse', snoutC: 0xffe7a8, belly: 0xfff0c2, extra: (g, k) => { [-1, 1].forEach(s => { k.cyl(g, 0xc98b4b, 0.05, 0.05, 0.4, s * 0.25, 2.25, 0); k.S(g, 0xb06a35, s * 0.25, 2.47, 0, 0.1); }); [[-0.55, 1.7, 0.55], [0.6, 1.5, 0.6], [-0.45, 0.4, 0.5], [0.4, 0.0, 0.5], [0.1, 0.55, 0.6]].forEach(p => k.S(g, 0xd98b3a, ...p, 0.14, 0.14, 0.08)); } }),
    horse: () => animal({ body: 0xc98b5b, ears: 'cat', inner: 0x9a6234, snout: 'horse', belly: 0xe3b68c, extra: (g, k) => { for (let i = 0; i < 5; i++) k.S(g, 0x5a3a22, 0, 2.05 - i * 0.18, -0.3 - i * 0.1, 0.2); } }),
    frog: () => animal({ body: 0x6cc56a, ears: null, snout: 'frog', belly: 0xd8f2b0, bigEyes: true, eyeY: 1.95, eyeSp: 0.42 }),
    duck: () => animal({ body: 0xffe066, ears: null, snout: 'duck', belly: 0xfff2b0, feet: 0xff9f1c, extra: (g, k) => k.cap(g, 0xffe066, 0.08, 0.2, 0, 2.18, 0.1, 0, 0, 0) }),
    chick: () => animal({ body: 0xffe45c, ears: null, snout: 'beak', belly: 0xfff3a8, feet: 0xff9f1c, extra: (g, k) => [-0.12, 0, 0.12].forEach(x => k.cap(g, 0xffe45c, 0.04, 0.14, x, 2.22, 0, 0, 0, x * 2)) }),
    chicken: () => animal({ body: 0xffffff, ears: null, snout: 'beak', belly: 0xffffff, feet: 0xff9f1c, extra: (g, k) => { [-0.2, 0, 0.2].forEach((x, i) => k.S(g, 0xe8392e, x, 2.18 + (i === 1 ? 0.08 : 0), 0.2, 0.17)); k.S(g, 0xe8392e, 0, 0.88, 0.92, 0.09, 0.14, 0.07); } }),
    penguin: () => animal({ body: 0x34405a, head: 0x34405a, ears: null, snout: 'beak', face: 0xffffff, belly: 0xffffff, feet: 0xff9f1c }),
    fish: () => { const g = new T.Group(); S(g, 0x5fb8ff, 0, 0, 0, 1.2, 0.85, 0.6); const t = cone(g, 0x3d94e0, 0.6, 0.7, -1.35, 0, 0, 0, 0, Math.PI / 2); t.scale.z = 0.35; const f = cone(g, 0x3d94e0, 0.3, 0.45, 0, 0.85, 0, 0, 0, 0); f.scale.z = 0.3; S(g, 0xffffff, 0.2, -0.2, 0.42, 0.6, 0.45, 0.22); eyes(g, 0.2, 0.5, 0.35, 0.12); g.children.slice(-6).forEach(m => m.position.x += 0.55); blush(g, -0.05, 0.5, 0.5); g.children.slice(-2).forEach(m => m.position.x += 0.55); return g; },
    dino: () => { const g = new T.Group(); const C = 0x74c96b; S(g, C, 0, 0, 0, 1.1, 0.8, 0.75); S(g, 0xd8f2b0, 0.1, -0.1, 0.5, 0.7, 0.5, 0.3); tube(g, C, [[0.6, 0.3, 0], [1.0, 1.2, 0.1], [1.05, 1.9, 0.2]], 0.28); S(g, C, 1.15, 2.1, 0.3, 0.48, 0.4, 0.42); eyes(g, 2.2, 0.68, 0.2, 0.08); g.children.slice(-4).forEach(m => m.position.x += 1.15); blush(g, 2.0, 0.66, 0.3); g.children.slice(-2).forEach(m => m.position.x += 1.15); tube(g, C, [[-0.9, 0, 0], [-1.6, -0.2, -0.1], [-2.1, 0.1, -0.2]], 0.2); [[-0.5, 0.25], [0.5, 0.25], [-0.5, -0.25], [0.5, -0.25]].forEach(([x, z]) => cyl(g, C, 0.2, 0.22, 0.6, x, -0.75, z * 2)); [-0.6, -0.2, 0.2].forEach(x => cone(g, 0xffb347, 0.14, 0.3, x, 0.82, 0)); return g; },
    trex: () => animal({ body: 0x56b9a0, ears: null, snout: null, belly: 0xd6f0c8, extra: (g, k) => { k.S(g, 0x56b9a0, 0, 1.0, 0.55, 0.62, 0.38, 0.5); [-0.25, 0, 0.25].forEach(x => k.cone(g, 0xffffff, 0.05, 0.1, x, 0.68, 0.98, Math.PI)); [0, 1, 2, 3].forEach(i => k.cone(g, 0xffb347, 0.14, 0.28, 0, 2.15 - i * 0.35, -0.6 - i * 0.12, -0.6)); k.tube(g, 0x56b9a0, [[0, -0.2, -0.6], [0.1, -0.5, -1.2], [0.3, -0.6, -1.7]], 0.22); } }),
    turtle: () => { const g = new T.Group(); const sh = S(g, 0x8bc34a, 0, 0.3, 0, 1.2, 0.75, 1.0); S(g, 0x5b8f2e, 0, 0.05, 0, 1.28, 0.2, 1.08); [[0, 0.98, 0], [0.55, 0.8, 0.35], [-0.55, 0.8, 0.35], [0.55, 0.8, -0.35], [-0.55, 0.8, -0.35]].forEach(p => S(g, 0x6aa63a, ...p, 0.28, 0.12, 0.28)); S(g, 0xb5e08a, 0, 0.35, 1.15, 0.45); eyes(g, 0.45, 1.5, 0.18, 0.08); blush(g, 0.28, 1.45, 0.28); [[-0.8, 0.7], [0.8, 0.7], [-0.8, -0.7], [0.8, -0.7]].forEach(([x, z]) => S(g, 0xb5e08a, x, -0.05, z, 0.28, 0.2, 0.3)); return g; },
    ladybug: () => { const g = new T.Group(); S(g, 0x2b211c, 0, 0.05, 0.85, 0.42, 0.36, 0.3); S(g, 0xe8392e, 0, 0.1, 0, 1.0, 0.7, 1.0); cyl(g, 0x2b211c, 0.03, 0.03, 1.4, 0, 0.75, 0, Math.PI / 2, 0, 0, 8).scale.set(1, 1, 1); [[0.45, 0.5, 0.35], [-0.45, 0.5, 0.35], [0.5, 0.45, -0.4], [-0.5, 0.45, -0.4], [0, 0.72, 0]].forEach(p => S(g, 0x2b211c, ...p, 0.18, 0.08, 0.18)); eyes(g, 0.1, 1.12, 0.18, 0.08); g.rotation.x = 0.7; const w = new T.Group(); w.add(g); return w; },
    whale: () => { const g = new T.Group(); S(g, 0x4f8fe6, 0, 0, 0, 1.3, 0.9, 0.85); S(g, 0xdbe9ff, 0.2, -0.35, 0.3, 0.9, 0.45, 0.55); const t = cone(g, 0x4f8fe6, 0.55, 0.6, -1.4, 0.5, 0, 0, 0, Math.PI * 0.75); t.scale.z = 0.3; eyes(g, 0.15, 0.78, 0.4, 0.1); g.children.slice(-6).forEach(m => m.position.x += 0.6); blush(g, -0.05, 0.78, 0.45); g.children.slice(-2).forEach(m => m.position.x += 0.6); return g; },
    octopus: () => { const g = new T.Group(); S(g, 0xff8fb8, 0, 0.6, 0, 1, 1.05, 0.95); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; tube(g, 0xff8fb8, [[Math.cos(a) * 0.5, -0.1, Math.sin(a) * 0.5], [Math.cos(a) * 0.9, -0.5, Math.sin(a) * 0.9], [Math.cos(a) * 1.2, -0.4, Math.sin(a) * 1.2]], 0.15); } eyes(g, 0.65, 0.88, 0.32, 0.12); blush(g, 0.4, 0.85, 0.55); smile(g, 0.38, 0.95); return g; },
    snail: () => { const g = new T.Group(); cap(g, 0xffd9a8, 0.35, 1.6, 0.2, -0.3, 0, 0, 0, Math.PI / 2); S(g, 0xffd9a8, 1.1, 0.25, 0, 0.42); tor(g, 0xc98b4b, 0.55, 0.32, -0.1, 0.45, 0, 0, 0, 0); S(g, 0xd9a05b, -0.1, 0.45, 0, 0.55, 0.55, 0.3); eyes(g, 0.3, 0.38, 0.14, 0.07); g.children.slice(-6).forEach(m => m.position.x += 1.15); [-1, 1].forEach(s => { cyl(g, 0xffd9a8, 0.04, 0.04, 0.4, 1.1 + s * 0.15, 0.75, 0); S(g, 0x2b211c, 1.1 + s * 0.15, 0.97, 0, 0.07); }); return g; },
    butterfly: () => { const g = new T.Group(); cap(g, 0x5a3a22, 0.12, 0.8, 0, 0, 0); [-1, 1].forEach(s => { const a = S(g, 0x9b5bd6, s * 0.65, 0.35, 0, 0.6, 0.55, 0.08); a.rotation.z = s * 0.4; S(g, 0xff8fb8, s * 0.5, -0.4, 0, 0.42, 0.36, 0.07); S(g, 0xffe066, s * 0.7, 0.4, 0.06, 0.2, 0.2, 0.04); tube(g, 0x2b211c, [[s * 0.05, 0.55, 0], [s * 0.2, 0.9, 0.05], [s * 0.3, 1.05, 0.05]], 0.02); }); eyes(g, 0.5, 0.12, 0.06, 0.04); return g; },
    // 과일·먹거리
    apple: (c = 0xe8392e) => { const g = new T.Group(); S(g, c, 0, 0, 0, 1, 0.92, 1); S(g, c, 0, 0.62, 0, 0.35, 0.2, 0.35); cyl(g, 0x7a4e2e, 0.05, 0.06, 0.45, 0.04, 0.95, 0, 0, 0, 0.15); const l = S(g, 0x5fb84a, 0.32, 1.02, 0, 0.3, 0.12, 0.15); l.rotation.z = -0.5; return g; },
    greenapple: () => MODELS.apple(0x9bd35a),
    banana: () => { const g = new T.Group(); tube(g, 0xffd93d, [[-1.0, 0.6, 0], [-0.6, -0.15, 0], [0.2, -0.45, 0], [1.0, 0.05, 0]], 0.3); cyl(g, 0x7a5a2e, 0.06, 0.1, 0.25, -1.05, 0.75, 0, 0, 0, 0.5); S(g, 0x5a4428, 1.03, 0.07, 0, 0.1); return g; },
    grapes: () => { const g = new T.Group(); const P = [[0, 0.6], [-0.4, 0.55], [0.4, 0.55], [-0.2, 0.2], [0.2, 0.2], [-0.55, 0.15], [0.55, 0.15], [0, -0.15], [-0.35, -0.2], [0.35, -0.2], [0, -0.55], [-0.18, -0.85], [0.18, -0.85]]; P.forEach(([x, y], i) => S(g, 0x8e4fd6, x, y, (i % 3) * 0.08, 0.28)); cyl(g, 0x6b4a2e, 0.05, 0.05, 0.4, 0, 1.0, 0); const l = S(g, 0x5fb84a, 0.35, 0.95, 0, 0.35, 0.14, 0.2); l.rotation.z = -0.3; return g; },
    strawberry: () => { const g = new T.Group(); const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new T.Vector2(Math.sin(t * Math.PI) * (0.35 + 0.65 * t) * 1.0, -1 + t * 1.9)); } const m = new T.Mesh(new T.LatheGeometry(pts, 40), mat(0xf0384a)); g.add(m); for (let i = 0; i < 18; i++) { const a = i * 2.4, y = -0.7 + (i % 6) * 0.22; const r = Math.sin(((y + 1) / 1.9) * Math.PI) * (0.35 + 0.65 * (y + 1) / 1.9) * 1.0; S(g, 0xfff07a, Math.cos(a) * r, y, Math.sin(a) * r, 0.04); } for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const l = S(g, 0x4caf50, Math.cos(a) * 0.35, 0.9, Math.sin(a) * 0.35, 0.3, 0.07, 0.14); l.rotation.y = -a; } return g; },
    tangerine: () => { const g = new T.Group(); S(g, 0xff9a1f, 0, 0, 0, 1, 0.88, 1); S(g, 0x6b8f2e, 0, 0.86, 0, 0.1, 0.06, 0.1); const l = S(g, 0x5fb84a, 0.25, 0.95, 0, 0.3, 0.1, 0.15); l.rotation.z = -0.4; return g; },
    lemon: () => { const g = new T.Group(); S(g, 0xffe24a, 0, 0, 0, 1.1, 0.8, 0.8); S(g, 0xffe24a, 1.1, 0, 0, 0.15); S(g, 0xffe24a, -1.1, 0, 0, 0.15); return g; },
    cherry: () => { const g = new T.Group(); S(g, 0xd6203a, -0.45, -0.4, 0, 0.5); S(g, 0xd6203a, 0.45, -0.5, 0, 0.5); tube(g, 0x5a8f2e, [[-0.45, 0, 0], [-0.2, 0.7, 0], [0.1, 1.0, 0]], 0.04); tube(g, 0x5a8f2e, [[0.45, -0.1, 0], [0.3, 0.6, 0], [0.1, 1.0, 0]], 0.04); return g; },
    carrot: () => { const g = new T.Group(); const c = cone(g, 0xff8a1f, 0.5, 2.0, 0, -0.2, 0, Math.PI); [-0.2, 0, 0.2].forEach(x => { const l = cap(g, 0x5fb84a, 0.1, 0.5, x, 1.15, 0, 0, 0, x * 1.5); }); [0.2, -0.3, -0.7].forEach(y => tor(g, 0xe0741a, 0.38 + y * 0.18, 0.015, 0, y, 0, Math.PI / 2, 0, 0, Math.PI)); return g; },
    watermelon: () => { const g = new T.Group(); cyl(g, 0x3aa04a, 1.2, 1.2, 0.6, 0, 0, 0, Math.PI / 2, 0, 0, 40).geometry = new T.CylinderGeometry(1.2, 1.2, 0.6, 40, 1, false, 0, Math.PI); const r = cyl(g, 0xfff3c2, 1.08, 1.08, 0.62, 0, 0, 0, Math.PI / 2, 0, 0); r.geometry = new T.CylinderGeometry(1.08, 1.08, 0.62, 40, 1, false, 0, Math.PI); const f = cyl(g, 0xff4d5e, 0.98, 0.98, 0.64, 0, 0, 0, Math.PI / 2, 0, 0); f.geometry = new T.CylinderGeometry(0.98, 0.98, 0.64, 40, 1, false, 0, Math.PI); g.children.forEach(m => m.rotation.set(Math.PI / 2, 0, Math.PI / 2)); [[-0.4, 0.3], [0, 0.55], [0.4, 0.3], [-0.2, 0.15], [0.2, 0.15]].forEach(([x, y]) => S(g, 0x2b211c, x, y - 0.05, 0.34, 0.06, 0.09, 0.03)); g.position.y = -0.4; const w = new T.Group(); w.add(g); w.rotation.y = Math.PI / 2; const w2 = new T.Group(); w2.add(w); w2.rotation.z = Math.PI / 2; const w3 = new T.Group(); w3.add(w2); return w3; },
    cheese: () => { const g = new T.Group(), w = new T.Group(); const sh = new T.Shape(); sh.moveTo(-1.1, -0.55); sh.lineTo(1.0, -0.55); sh.lineTo(1.0, 0.75); sh.lineTo(-1.1, -0.35); ext(g, 0xffc928, sh, 0.9, 0, 0, 0, 0.12); [[0.62, 0.2, 0.2], [0.05, -0.18, 0.15], [0.6, -0.38, 0.13], [-0.5, -0.42, 0.1]].forEach(([x, y, r]) => S(g, 0xd9930f, x, y, 0.57, r, r, 0.03)); g.rotation.y = -0.45; g.rotation.x = 0.15; w.add(g); return w; },
    bone: () => { const g = new T.Group(); cap(g, 0xfff6e6, 0.22, 1.6, 0, 0, 0, 0, 0, Math.PI / 2); [[-1, 0.2], [-1, -0.2], [1, 0.2], [1, -0.2]].forEach(([x, y]) => S(g, 0xfff6e6, x, y, 0, 0.3)); return g; },
    bamboo: () => { const g = new T.Group(); [0, 1, 2].forEach(i => { cyl(g, 0x7cc46a, 0.24, 0.24, 0.8, 0, -0.85 + i * 0.85, 0); tor(g, 0x5aa04a, 0.25, 0.05, 0, -0.45 + i * 0.85, 0, Math.PI / 2); }); [[0.3, 0.6, -0.6], [-0.3, 0.2, 0.6]].forEach(([x, y, r]) => { const l = S(g, 0x5fb84a, x, y, 0, 0.4, 0.1, 0.16); l.rotation.z = r; }); return g; },
    honey: () => { const g = new T.Group(); S(g, 0xf2a23a, 0, -0.1, 0, 1, 0.85, 1); cyl(g, 0xf2a23a, 0.6, 0.7, 0.3, 0, 0.75, 0); cyl(g, 0xe8392e, 0.7, 0.7, 0.18, 0, 0.6, 0); S(g, 0xffd23f, 0.35, 0.55, 0.7, 0.18, 0.4, 0.1); return g; },
    grass: () => { const g = new T.Group(); for (let i = 0; i < 7; i++) { const c = cone(g, i % 2 ? 0x6cc56a : 0x4caf50, 0.18, 1.2 + (i % 3) * 0.3, -0.75 + i * 0.25, 0, 0, 0, 0, (i - 3) * 0.12); c.scale.z = 0.5; } return g; },
    broccoli: () => { const g = new T.Group(); cyl(g, 0x9ed36a, 0.25, 0.32, 1.0, 0, -0.5, 0); [[0, 0.4, 0], [-0.45, 0.2, 0], [0.45, 0.2, 0], [-0.25, 0.15, 0.35], [0.25, 0.15, 0.35], [0, 0.65, -0.1]].forEach(p => S(g, 0x3e9a3a, ...p, 0.42)); return g; },
    corn: () => { const g = new T.Group(); cap(g, 0xffd23f, 0.45, 1.3, 0, 0.1, 0); for (let i = 0; i < 40; i++) { const a = i * 0.9, y = -0.6 + (i % 10) * 0.15; S(g, 0xffe766, Math.cos(a) * 0.45, y + 0.1, Math.sin(a) * 0.45, 0.1); } [-1, 1].forEach(s => { const l = cap(g, 0x6cc56a, 0.18, 1.2, s * 0.35, -0.4, 0.1, 0, 0, s * 0.3); l.scale.z = 0.4; }); return g; },
    eggplant: () => { const g = new T.Group(); tube(g, 0x7a3fb5, [[0, 0.6, 0], [0.1, 0, 0], [0.3, -0.7, 0]], 0.48); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; const l = S(g, 0x4caf50, Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3, 0.3, 0.1, 0.14); l.rotation.y = -a; } cyl(g, 0x4caf50, 0.08, 0.1, 0.4, 0, 1.2, 0); return g; },
    cucumber: () => { const g = new T.Group(); cap(g, 0x3e9a3a, 0.4, 1.8, 0, 0, 0, 0, 0, 1.2); return g; },
    // 사물
    car: () => { const g = new T.Group(); rbox(g, 0xff5a4a, 2.6, 0.9, 1.3, 0.3, 0, 0, 0); rbox(g, 0xff5a4a, 1.6, 0.8, 1.2, 0.3, -0.1, 0.75, 0); [[-0.5], [0.3]].forEach(([x]) => rbox(g, 0xbfe8ff, 0.62, 0.5, 1.26, 0.12, x, 0.78, 0)); [[-0.85, 0.6], [0.85, 0.6], [-0.85, -0.6], [0.85, -0.6]].forEach(([x, z]) => { cyl(g, 0x3a3a44, 0.38, 0.38, 0.28, x, -0.45, z, Math.PI / 2); cyl(g, 0xdddddd, 0.17, 0.17, 0.3, x, -0.45, z, Math.PI / 2); }); S(g, 0xfff3a6, 1.3, 0.05, 0.4, 0.12, 0.12, 0.06).rotation.y = Math.PI / 2; return g; },
    bus: () => { const g = new T.Group(); rbox(g, 0xffc41f, 3.2, 1.7, 1.4, 0.32, 0, 0.3, 0); for (let i = 0; i < 4; i++) rbox(g, 0xbfe8ff, 0.55, 0.55, 1.46, 0.1, -1.1 + i * 0.72, 0.65, 0); [[-1, 0.62], [1, 0.62], [-1, -0.62], [1, -0.62]].forEach(([x, z]) => { cyl(g, 0x3a3a44, 0.36, 0.36, 0.26, x, -0.55, z, Math.PI / 2); cyl(g, 0xdddddd, 0.15, 0.15, 0.28, x, -0.55, z, Math.PI / 2); }); return g; },
    ball: () => { const g = new T.Group(); const C = [0xe8392e, 0xffffff, 0x2f8ce0, 0xffffff, 0xffc41f, 0xffffff]; C.forEach((c, i) => { const m = new T.Mesh(new T.SphereGeometry(1, 24, 32, i * Math.PI / 3, Math.PI / 3), mat(c)); m.rotation.x = 0.5; m.rotation.z = 0.3; g.add(m); }); return g; },
    balloon: (c = 0xff5a7a) => { const g = new T.Group(); S(g, c, 0, 0.3, 0, 0.9, 1.05, 0.9, { cc: 0.9, r: 0.25 }); cone(g, c, 0.15, 0.2, 0, -0.8, 0, Math.PI); tube(g, 0x8a7a6a, [[0, -0.9, 0], [0.1, -1.4, 0.05], [-0.1, -1.9, 0]], 0.02); return g; },
    umbrella: () => { const g = new T.Group(); const c = new T.Mesh(new T.SphereGeometry(1.4, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x2f8ce0)); c.scale.y = 0.6; g.add(c); for (let i = 0; i < 8; i++) S(g, 0x5fb0ff, Math.cos(i * Math.PI / 4) * 1.32, 0, Math.sin(i * Math.PI / 4) * 1.32, 0.15, 0.06, 0.15); cyl(g, 0x7a4e2e, 0.06, 0.06, 1.9, 0, -0.9, 0); tor(g, 0x7a4e2e, 0.2, 0.06, 0.2, -1.85, 0, 0, 0, Math.PI, Math.PI); S(g, 0x1e6fbf, 0, 0.88, 0, 0.1); return g; },
    house: () => { const g = new T.Group(); rbox(g, 0xfff0d6, 2, 1.6, 1.6, 0.15, 0, 0, 0); const r = cone(g, 0xe8573e, 1.6, 1.1, 0, 1.3, 0, 0, Math.PI / 4); r.geometry = new T.ConeGeometry(1.6, 1.1, 4); rbox(g, 0xb5763a, 0.5, 0.85, 0.1, 0.08, 0, -0.38, 0.82); rbox(g, 0xbfe8ff, 0.42, 0.42, 0.1, 0.06, 0.6, 0.25, 0.82); rbox(g, 0xbfe8ff, 0.42, 0.42, 0.1, 0.06, -0.6, 0.25, 0.82); return g; },
    tree: () => { const g = new T.Group(); cyl(g, 0x9a6234, 0.22, 0.3, 1.2, 0, -0.6, 0); [[0, 0.6, 0, 0.85], [-0.6, 0.25, 0, 0.6], [0.6, 0.25, 0, 0.6], [0, 1.15, 0, 0.6], [0, 0.4, 0.5, 0.55]].forEach(([x, y, z, r]) => S(g, 0x5fbf4f, x, y, z, r)); [[-0.4, 0.4, 0.55], [0.45, 0.7, 0.45]].forEach(p => S(g, 0xe8392e, ...p, 0.12)); return g; },
    flower: () => { const g = new T.Group(); cyl(g, 0x5fb84a, 0.06, 0.06, 1.4, 0, -0.75, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; S(g, 0xff8fb8, Math.cos(a) * 0.45, 0.2 + Math.sin(a) * 0.45, 0, 0.32, 0.32, 0.14); } S(g, 0xffd23f, 0, 0.2, 0.08, 0.3, 0.3, 0.16); const l = S(g, 0x5fb84a, 0.3, -0.7, 0, 0.3, 0.1, 0.14); l.rotation.z = 0.5; return g; },
    sun: () => { const g = new T.Group(); S(g, 0xffc928, 0, 0, 0, 1); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const c = cone(g, 0xffa81f, 0.2, 0.45, Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0, 0, 0, a - Math.PI / 2); c.scale.z = 0.6; } eyes(g, 0.15, 0.93, 0.32, 0.1); blush(g, -0.12, 0.92, 0.55); smile(g, -0.15, 0.97, 0.15); return g; },
    moon: () => { const g = new T.Group(); const sh = new T.Shape(); sh.absarc(0, 0, 1, Math.PI * 0.35, Math.PI * 1.65, false); sh.absarc(0.42, 0, 0.8, Math.PI * 1.75, Math.PI * 0.25, true); ext(g, 0xffd84a, sh, 0.4, 0, 0, 0, 0.2); S(g, BLACK, -0.55, 0.15, 0.45, 0.1, 0.12, 0.07, { cc: 1, r: 0.15 }); S(g, WHITE, -0.58, 0.2, 0.5, 0.035, 0.035, 0.02); S(g, BLUSH, -0.62, -0.12, 0.43, 0.13, 0.08, 0.04, { op: 0.75 }); tor(g, BLACK, 0.08, 0.022, -0.45, -0.02, 0.45, 0, 0, Math.PI, Math.PI); return g; },
    star: (c = 0xffd23f) => { const g = new T.Group(); ext(g, c, starShape(1, 0.5), 0.35, 0, 0, 0, 0.18); return g; },
    heart: (c = 0xff5a7a) => { const g = new T.Group(); ext(g, c, heartShape(), 0.35, 0, 0, 0, 0.2); return g; },
    circle: (c = 0x2f8ce0) => { const g = new T.Group(); const m = cyl(g, c, 1, 1, 0.5, 0, 0, 0, Math.PI / 2, 0, 0, 64); m.geometry = new T.CylinderGeometry(1, 1, 0.45, 64); S(g, c, 0, 0, 0, 1, 1, 0.3); return g; },
    triangle: (c = 0x38b257) => { const g = new T.Group(); ext(g, c, triShape(), 0.35, 0, 0, 0, 0.18); return g; },
    square: (c = 0xff8a1f) => { const g = new T.Group(); ext(g, c, rrect(1.5, 1.5, 0.18), 0.35, 0, 0, 0, 0.18); return g; },
    egg: () => { const g = new T.Group(); const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = -Math.PI / 2 + t * Math.PI; pts.push(new T.Vector2(Math.cos(a) * (0.82 - 0.12 * Math.sin(a)), Math.sin(a) * 1.15)); } g.add(new T.Mesh(new T.LatheGeometry(pts, 48), mat(0xfff7e8))); [[0.35, 0.2], [-0.3, -0.3], [0.1, -0.6], [-0.2, 0.55]].forEach(([x, y]) => S(g, 0x9bd35a, x, y, 0.72 - Math.abs(y) * 0.2, 0.15, 0.15, 0.06)); return g; },
    drum: () => { const g = new T.Group(); cyl(g, 0xe8392e, 1, 1, 1, 0, 0, 0, 0, 0, 0, 48); cyl(g, 0xfff6e6, 1.03, 1.03, 0.1, 0, 0.52, 0); cyl(g, 0xffd23f, 1.06, 1.06, 0.12, 0, -0.5, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; cyl(g, 0xffd23f, 0.03, 0.03, 1, Math.cos(a) * 1.01, 0, Math.sin(a) * 1.01, 0, 0, 0, 6); } [-1, 1].forEach(s => { cyl(g, 0xc98b4b, 0.05, 0.05, 1.4, s * 0.6, 1.1, 0.2, 0, 0, s * 0.6); S(g, 0xff8fb8, s * 1.0, 1.65, 0.2, 0.15); }); return g; },
    gift: () => { const g = new T.Group(); rbox(g, 0x9b5bd6, 1.6, 1.3, 1.6, 0.12, 0, 0, 0); rbox(g, 0x9b5bd6, 1.75, 0.35, 1.75, 0.1, 0, 0.75, 0); rbox(g, 0xffd23f, 0.3, 1.72, 1.78, 0.06, 0, 0.1, 0); rbox(g, 0xffd23f, 1.78, 1.72, 0.3, 0.06, 0, 0.1, 0); [-1, 1].forEach(s => { const t = tor(g, 0xffd23f, 0.28, 0.1, s * 0.3, 1.15, 0, 0, 0, s * 0.6); }); return g; },
    basket: () => { const g = new T.Group(); const pts = [new T.Vector2(0.75, -0.6), new T.Vector2(1.0, 0), new T.Vector2(1.15, 0.5), new T.Vector2(1.12, 0.55)]; const m = new T.Mesh(new T.LatheGeometry(pts, 40), mat(0xc98b4b)); m.material.side = T.DoubleSide; g.add(m); cyl(g, 0xc98b4b, 0.75, 0.75, 0.08, 0, -0.6, 0); tor(g, 0xa86f35, 1.14, 0.08, 0, 0.54, 0, Math.PI / 2); [-0.2, 0.15].forEach(y => tor(g, 0xa86f35, 1.0 + y * 0.3, 0.04, 0, y, 0, Math.PI / 2)); tor(g, 0xa86f35, 0.95, 0.07, 0, 0.55, 0, 0, 0, 0, Math.PI); return g; },
    cake: () => { const g = new T.Group(); cyl(g, 0xffe0e8, 1.2, 1.2, 0.8, 0, -0.3, 0, 0, 0, 0, 48); cyl(g, 0xff8fb8, 1.24, 1.24, 0.2, 0, 0.12, 0, 0, 0, 0, 48); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; S(g, 0xff8fb8, Math.cos(a) * 1.15, 0.0, Math.sin(a) * 1.15, 0.14); } cyl(g, 0xffffff, 1.3, 1.3, 0.1, 0, -0.75, 0, 0, 0, 0, 48); [[0, 0.35, 0.4], [0.5, 0.35, 0], [-0.5, 0.35, -0.2]].forEach(p => S(g, 0xe8392e, ...p, 0.15)); return g; },
    toothbrush: () => { const g = new T.Group(); cap(g, 0x5fb0ff, 0.16, 2.2, 0, 0, 0, 0, 0, Math.PI / 2); rbox(g, 0x5fb0ff, 0.7, 0.2, 0.36, 0.08, 1.05, 0.08, 0); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) cyl(g, i % 2 ? 0xffffff : 0x9fe0ff, 0.05, 0.05, 0.36, 0.8 + i * 0.1, 0.36, -0.08 + j * 0.16, 0, 0, 0, 8); const w = new T.Group(); g.rotation.z = 0.35; w.add(g); return w; },
    germ: () => { const g = new T.Group(); S(g, 0x8fd14f, 0, 0, 0, 1, 0.9, 0.85); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; S(g, 0x6fb83a, Math.cos(a) * 1.0, Math.sin(a) * 0.9, 0, 0.22); } eyes(g, 0.15, 0.78, 0.32, 0.13); [-1, 1].forEach(s => cap(g, 0x2b211c, 0.04, 0.25, s * 0.32, 0.5, 0.78, 0, 0, s * 0.6)); tor(g, 0x2b211c, 0.15, 0.035, 0, -0.3, 0.85, 0, 0, 0, Math.PI); return g; },
    face: (ex = 'joy') => { const g = new T.Group(); S(g, 0xffd84a, 0, 0, 0, 1, 1, 0.9); blush(g, -0.2, 0.83, 0.55); const ey = ex === 'scared' ? 0.22 : 0.18;
      if (ex === 'joy') [-1, 1].forEach(s => tor(g, BLACK, 0.14, 0.045, s * 0.34, 0.12, 0.86, 0, 0, 0, Math.PI));
      else eyes(g, ey, 0.85, 0.34, ex === 'scared' ? 0.16 : 0.13);
      if (ex === 'joy') { const m = new T.Mesh(new T.SphereGeometry(0.34, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(0x7a2b2b)); m.position.set(0, -0.25, 0.78); m.scale.z = 0.5; g.add(m); }
      if (ex === 'sad') { tor(g, BLACK, 0.18, 0.045, 0, -0.45, 0.86, 0, 0, 0, Math.PI); S(g, 0x5fb0ff, 0.4, -0.12, 0.86, 0.09, 0.14, 0.06, { cc: 1, r: 0.1 }); [-1, 1].forEach(s => cap(g, BLACK, 0.035, 0.2, s * 0.34, 0.48, 0.86, 0, 0, s * -0.4)); }
      if (ex === 'angry') { g.children[0].material = mat(0xff8a5c); tor(g, BLACK, 0.16, 0.045, 0, -0.42, 0.86, 0, 0, 0, Math.PI); [-1, 1].forEach(s => cap(g, BLACK, 0.045, 0.24, s * 0.32, 0.45, 0.86, 0, 0, s * 1.1)); }
      if (ex === 'scared') { g.children[0].material = mat(0xbfe0ff); S(g, 0x7a2b2b, 0, -0.38, 0.84, 0.18, 0.22, 0.08); [-1, 1].forEach(s => cap(g, BLACK, 0.035, 0.2, s * 0.34, 0.52, 0.86, 0, 0, s * -0.3)); }
      return g; },
    // 옷 (단독 그림)
    hat: () => { const g = new T.Group(); cyl(g, 0xf2c46d, 1.5, 1.5, 0.1, 0, 0, 0, 0, 0, 0, 48); const c = new T.Mesh(new T.SphereGeometry(0.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf2c46d)); g.add(c); cyl(g, 0xe8392e, 0.81, 0.81, 0.18, 0, 0.12, 0); return g; },
    shoes: () => { const g = new T.Group(); [-0.6, 0.6].forEach(x => { S(g, 0xff5a7a, x, 0, 0.2, 0.45, 0.32, 0.75); cyl(g, 0xffffff, 0.48, 0.48, 0.1, x, -0.25, 0.2).scale.z = 1.5; }); return g; },
  };
  /* 옷 입히기 장식 — animal()의 anchor 기준 */
  const OUTFIT = {
    raincoat: (g) => { const m = S(g, 0xffd21f, 0, 0.14, 0, 0.8, 0.86, 0.74, { cc: 0.9, r: 0.2 }); const h = new T.Mesh(new T.SphereGeometry(1.08, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(0xffd21f, { cc: 0.9, r: 0.2 })); h.position.set(0, 1.28, -0.08); h.rotation.x = -0.35; g.add(h); [0.4, 0.1, -0.2].forEach(y => S(g, 0xe8392e, 0, y, 0.78, 0.07)); [-1, 1].forEach(s => cap(g, 0xffd21f, 0.19, 0.3, s * 0.68, 0.22, 0.2, 0.3, 0, s * -0.5, { cc: 0.9, r: 0.2 })); },
    padding: (g) => { [0.5, 0.18, -0.14].forEach((y, i) => { const t = tor(g, 0x3d8fe8, 0.7 - Math.abs(y - 0.18) * 0.25, 0.2, 0, y, 0, Math.PI / 2); t.scale.y = 0.85; }); S(g, 0x3d8fe8, 0, 0.14, 0, 0.78, 0.84, 0.72); tor(g, 0xf6f8fb, 0.45, 0.14, 0, 0.62, 0, Math.PI / 2); [-1, 1].forEach(s => cap(g, 0x3d8fe8, 0.2, 0.3, s * 0.68, 0.22, 0.2, 0.3, 0, s * -0.5)); },
    scarf: (g) => { tor(g, 0xe8392e, 0.46, 0.15, 0, 0.62, 0.02, Math.PI / 2); const t = cap(g, 0xe8392e, 0.13, 0.4, 0.32, 0.3, 0.52, 0.2, 0, 0.2); [0.18, 0.32].forEach(y => tor(g, 0xffffff, 0.12, 0.03, 0.34, y, 0.55, Math.PI / 2, 0, 0.2)); },
    gloves: (g) => { g.userData.anchors.hands.forEach(([x, y, z]) => { S(g, 0xff8a1f, x, y, z, 0.23); S(g, 0xff8a1f, x * 0.86, y + 0.14, z + 0.1, 0.1); cyl(g, 0xffffff, 0.2, 0.2, 0.1, x * 0.95, y + 0.18, z - 0.05, 0.3, 0, x > 0 ? -0.5 : 0.5); }); },
    beanie: (g) => { const h = new T.Mesh(new T.SphereGeometry(1.03, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x9b5bd6)); h.position.set(0, 1.42, 0); g.add(h); const r = tor(g, 0x8048c4, 0.92, 0.14, 0, 1.68, 0, Math.PI / 2); S(g, 0xffffff, 0, 2.48, 0, 0.24); },
    strawhat: (g) => { cyl(g, 0xf2c46d, 1.75, 1.75, 0.08, 0, 2.0, 0, 0.12, 0, 0, 48); const c = new T.Mesh(new T.SphereGeometry(0.85, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf2c46d)); c.position.set(0, 2.0, 0); c.rotation.x = 0.12; g.add(c); cyl(g, 0xe8392e, 0.86, 0.86, 0.18, 0, 2.12, 0.0, 0.12); },
    sunglasses: (g) => { [-1, 1].forEach(s => { const l = cyl(g, 0x1a1d24, 0.22, 0.22, 0.08, s * 0.34, 1.32, 0.98, Math.PI / 2, 0, 0, 32, { cc: 1, r: 0.1 }); }); cyl(g, 0x1a1d24, 0.03, 0.03, 0.26, 0, 1.36, 0.98, 0, 0, Math.PI / 2, 8); },
    boots: (g) => { g.userData.anchors.feet.forEach(([x, y, z]) => { cyl(g, 0xe8392e, 0.26, 0.27, 0.42, x, y + 0.2, z - 0.04, 0, 0, 0, 32, { cc: 1, r: 0.15 }); S(g, 0xe8392e, x, y, z + 0.06, 0.29, 0.18, 0.34, { cc: 1, r: 0.15 }); }); },
    sandals: (g) => { g.userData.anchors.feet.forEach(([x, y, z]) => { cyl(g, 0xb5763a, 0.28, 0.28, 0.07, x, y - 0.14, z, 0, 0, 0).scale.z = 1.3; tor(g, 0x2fb36b, 0.2, 0.05, x, y + 0.02, z + 0.08, 0.3, 0, 0); }); },
    umbrella: (g) => { const u = MODELS.umbrella(); u.scale.setScalar(0.85); u.position.set(0.85, 2.6, 0.3); u.rotation.z = -0.15; g.add(u); },
  };
  root.Clay = { MODELS, OUTFIT, animal, mat };
})(typeof window !== 'undefined' ? window : globalThis);
