/* Crachá 3D: tira com física (verlet) + cartão de acrílico que gira e vira. */
window.createBadge = async function ({ canvas, foto, calm }) {
  const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  await Promise.all([document.fonts.load('800 100px Figtree'), document.fonts.load('600 40px Figtree'), document.fonts.load('800 40px Figtree')]);

  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = T.NoToneMapping;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 60);

  /* Estúdio refletido no acrílico */
  const room = new T.Scene();
  room.background = new T.Color(0x2e1b66);
  [[-5, 1, 3, 2, 7, 0xa98bc2, 4], [5, 2, 2, 1.6, 7, 0xbfd24a, 3], [0, 6, 4, 6, 1.2, 0xffffff, 7], [1.5, -1, 8, .7, 6, 0xffffff, 2.5]].forEach(([x, y, z, w, h, c, k]) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  });
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(room, 0.03).texture;
  scene.add(new T.AmbientLight(0xffffff, 1.7));
  const key = new T.DirectionalLight(0xffffff, 0.9); key.position.set(1, 3, 6); scene.add(key);

  /* ---- Arte impressa ---- */
  const tex = (w, h, paint) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    paint(c.getContext('2d'));
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };
  const CW = 1000, CH = 1440;
  const bars = (g, x, y, h, color) => {
    g.fillStyle = color; let p = x;
    [5, 3, 9, 4, 3, 7, 12, 3, 5, 9, 3, 6, 4, 11, 3, 5, 8].forEach((w, i) => { g.fillRect(p, y, w, h); p += w + (i % 3 ? 5 : 9); });
  };
  const slot = (g, c = '#2E1B66') => { g.fillStyle = c; g.beginPath(); g.roundRect(CW / 2 - 85, 46, 170, 38, 19); g.fill(); };
  const img = foto ? await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = foto; }) : null;

  const INK = '#2E1B66', LIME = '#BFD24A', LILAC = '#A98BC2';
  const fit = (g, text, size, max) => { do { g.font = '800 ' + size + 'px Figtree'; size -= 4; } while (g.measureText(text).width > max); };
  const front = tex(CW, CH, (g) => {
    /* retrato grande, cargo legível e mais nada */
    g.fillStyle = LIME; g.fillRect(0, 0, CW, CH);
    if (img) { g.save(); g.beginPath(); g.rect(0, 0, CW, 1070); g.clip(); g.drawImage(img, -75, 130, 1150, 1150); g.restore(); }
    g.fillStyle = INK; g.fillRect(0, 1070, CW, CH - 1070);
    g.fillStyle = '#fff'; g.font = '700 100px Figtree'; g.fillText('Product Manager', 62, 1218, CW - 124); g.fillText('& Product Owner', 62, 1336, CW - 124);
    slot(g);
  });
  const back = tex(CW, CH, (g) => {
    g.fillStyle = INK; g.fillRect(0, 0, CW, CH); g.fillStyle = LIME;
    g.font = '600 38px Figtree'; g.fillText('Acesso total', 64, 160);
    fit(g, 'eu faço', 250, CW - 128); g.fillText('eu faço', 58, 420);
    fit(g, 'produto.', 250, CW - 128); g.fillText('produto.', 58, 660);
    g.font = '600 44px Figtree';
    ['Descoberta', 'Priorização', 'Especificação', 'Produtos com IA'].forEach((s, i) => {
      g.fillRect(64, 846 + i * 92, CW - 128, 3); g.fillText(s, 64, 911 + i * 92);
    });
    g.fillRect(64, 1214, CW - 128, 3);
    g.font = '600 34px Figtree'; g.fillText('@eufacoproduto_', 64, 1350); bars(g, 730, 1276, 90, LIME); slot(g, LILAC);
  });
  const strapTex = tex(128, 1024, (g) => {
    g.fillStyle = INK; g.fillRect(0, 0, 128, 1024);
    g.translate(64, 512); g.rotate(Math.PI / 2); g.fillStyle = LIME; g.font = '700 44px Figtree'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('GERLANE ANDRADE', -240, 4); g.fillText('PORTFÓLIO', 285, 4);
  });
  strapTex.wrapT = T.RepeatWrapping;
  const faces = { front, back };

  /* ---- Cartão ---- */
  const W = 1.95, H = W * CH / CW, R = 0.11, TH = 0.05;
  const shape = new T.Shape();
  shape.moveTo(-W / 2 + R, -H / 2); shape.lineTo(W / 2 - R, -H / 2); shape.absarc(W / 2 - R, -H / 2 + R, R, -Math.PI / 2, 0);
  shape.lineTo(W / 2, H / 2 - R); shape.absarc(W / 2 - R, H / 2 - R, R, 0, Math.PI / 2);
  shape.lineTo(-W / 2 + R, H / 2); shape.absarc(-W / 2 + R, H / 2 - R, R, Math.PI / 2, Math.PI);
  shape.lineTo(-W / 2, -H / 2 + R); shape.absarc(-W / 2 + R, -H / 2 + R, R, Math.PI, Math.PI * 1.5);
  const face = new T.ShapeGeometry(shape, 12), uv = face.attributes.uv, fp = face.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, fp.getX(i) / W + .5, fp.getY(i) / H + .5);
  const slab = new T.ExtrudeGeometry(shape, { depth: TH, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 12 });
  slab.translate(0, 0, -TH / 2);
  const gloss = (map) => new T.MeshPhysicalMaterial({ map, roughness: .42, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .75 });
  const card = new T.Group();
  const a = new T.Mesh(face, gloss(front)), b = new T.Mesh(face, gloss(back));
  a.position.z = TH / 2 + .014; b.position.z = -TH / 2 - .014; b.rotation.y = Math.PI;
  card.add(new T.Mesh(slab, new T.MeshPhysicalMaterial({ color: 0xbfd24a, roughness: .12, clearcoat: 1 })), a, b);
  scene.add(card);

  /* Fecho de metal */
  const metal = new T.MeshStandardMaterial({ color: 0xd5dad6, metalness: 1, roughness: .22 });
  const clip = new T.Group();
  const ring = new T.Mesh(new T.TorusGeometry(.085, .016, 10, 32), metal); ring.position.y = -.2;
  const pin = new T.Mesh(new T.CylinderGeometry(.022, .022, .12, 12), metal); pin.position.y = -.07;
  const clamp = new T.Mesh(new T.BoxGeometry(.27, .07, .05), new T.MeshStandardMaterial({ color: 0x2e1b66, roughness: .4 }));
  clip.add(ring, pin, clamp); scene.add(clip);

  /* ---- Tira ---- */
  const N = 12, SEG = .25, LINK = H / 2 + .16, ROWS = 48, SW = .2;
  const sg = new T.BufferGeometry(), sp = new Float32Array((ROWS + 1) * 6), su = new Float32Array((ROWS + 1) * 4), ix = [];
  for (let i = 0; i <= ROWS; i++) {
    const v = (1 - i / ROWS) * N * SEG / (SW * 8); su.set([0, v, 1, v], i * 4);
    if (i < ROWS) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setAttribute('uv', new T.BufferAttribute(su, 2)); sg.setIndex(ix);
  const strap = new T.Mesh(sg, new T.MeshStandardMaterial({ map: strapTex, side: T.DoubleSide, roughness: .75, envMapIntensity: .5 }));
  strap.frustumCulled = false; scene.add(strap);

  /* ---- Física ---- */
  const anchor = V(0, 5.05, 0), P = [], Q = [];
  for (let i = 0; i <= N + 1; i++) {
    const p = calm ? V(0, anchor.y - Math.min(i, N) * SEG - (i > N ? LINK : 0), 0) : V(i * .13, anchor.y + i * .2, -i * .02);
    P.push(p); Q.push(p.clone());
  }
  const curve = new T.CatmullRomCurve3(P.slice(0, N + 1));
  let yaw = calm ? 0 : -2.4, spin = 0, rest = 0, drag = null, time = 0;
  const d = V(), target = V();
  const DT = 1 / 120;
  function step() {
    time += DT;
    P[0].copy(anchor);
    for (let i = 1; i <= N + 1; i++) {
      d.subVectors(P[i], Q[i]).multiplyScalar(.994); Q[i].copy(P[i]); P[i].add(d); P[i].y -= 15 * DT * DT;
    }
    const C = P[N + 1];
    if (!calm && !drag) { C.x += look.x * 1e-4; C.z += look.y * 5e-5; C.x += Math.sin(time * .9) * 2.2e-5; }
    C.z *= .9995;
    if (drag) { Q[N + 1].copy(C); C.lerp(target, .16); }
    for (let k = 0; k < 24; k++) for (let i = 0; i <= N; i++) {
      const len = i === N ? LINK : SEG;
      d.subVectors(P[i + 1], P[i]); const m = (d.length() - len) / (d.length() || 1e-6);
      /* o cartão pesa bem mais que a tira */
      const wa = i === 0 ? 0 : 1, wb = i === N ? (drag ? 0 : .12) : 1, s = wa + wb;
      P[i].addScaledVector(d, m * wa / s); P[i + 1].addScaledVector(d, -m * wb / s);
    }
    spin += ((rest + (drag ? 0 : look.x * .42) - yaw) * (drag ? 5 : 16) - spin * (drag ? 1.6 : 2.1)) * DT; yaw += spin * DT;
    if (calm && !drag) { yaw = rest; spin = 0; }
  }

  const up = V(), right = V(), fwd = V(), M = new T.Matrix4(), tmp = V(), tan = V(), side = V();
  function pose() {
    const A = P[N], C = P[N + 1];
    up.subVectors(A, C).normalize(); right.crossVectors(up, tmp.set(0, 0, 1)).normalize(); fwd.crossVectors(right, up);
    M.makeBasis(right, up, fwd);
    card.quaternion.setFromRotationMatrix(M).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw));
    card.position.copy(A).addScaledVector(up, -LINK);
    const half = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.sin(yaw) * .6);
    clip.quaternion.setFromRotationMatrix(M).multiply(half); clip.position.copy(A);
    for (let i = 0; i <= ROWS; i++) {
      const t = i / ROWS; curve.getPoint(t, tmp); curve.getTangent(t, tan);
      const w = Math.sin(yaw) * .6 * t * t; side.set(Math.cos(w), 0, -Math.sin(w));
      side.addScaledVector(tan, -side.dot(tan)).normalize().multiplyScalar(SW / 2);
      sp.set([tmp.x - side.x, tmp.y - side.y, tmp.z - side.z, tmp.x + side.x, tmp.y + side.y, tmp.z + side.z], i * 6);
    }
    sg.attributes.position.needsUpdate = true; sg.computeVertexNormals();
  }

  /* ---- Ponteiro ---- */
  const look = { x: 0, y: 0 };
  addEventListener('selectstart', (e) => drag && e.preventDefault());
  let px = null;
  const ray = new T.Raycaster(), m2 = new T.Vector2(), plane = new T.Plane(V(0, 0, 1), 0), hit = V();
  const aim = (e) => {
    const r = canvas.getBoundingClientRect();
    m2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m2, camera);
    return ray.ray.intersectPlane(plane, hit);
  };
  const crossed = (a, b) => {
    const C = P[N + 1];
    for (let t = .2; t < 1; t += .2) if (Math.abs(a.x + (b.x - a.x) * t - C.x) < W / 2 && Math.abs(a.y + (b.y - a.y) * t - C.y) < H / 2) return true;
    return false;
  };
  const over = () => ray.intersectObject(card, true).length > 0;
  const reach = N * SEG + LINK - .05;
  const setTarget = () => { target.copy(hit).sub(drag.off); target.z = .5; d.subVectors(target, anchor); if (d.length() > reach) target.copy(anchor).addScaledVector(d.normalize(), reach); };
  addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('a,button,input')) return;
    aim(e); if (!over()) return;
    e.preventDefault();
    drag = { off: hit.clone().sub(P[N + 1]).setZ(0), x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: 0 };
    setTarget(); document.documentElement.classList.add('grabbing');
  });
  addEventListener('pointermove', (e) => {
    aim(e);
    if (!drag) {
      const on = over(); document.documentElement.classList.toggle('can-grab', on);
      if (e.pointerType === 'touch' || calm) return;
      /* o crachá acompanha o mouse de leve... */
      look.x = m2.x; look.y = m2.y;
      /* ...e leva um empurrão quando o mouse passa por cima */
      const now = hit.clone();
      if (px && (on || crossed(px, now))) {
        const C = P[N + 1], dx = T.MathUtils.clamp(now.x - px.x, -.6, .6), dy = T.MathUtils.clamp(now.y - px.y, -.6, .6);
        Q[N + 1].x -= dx * .014; Q[N + 1].y -= dy * .006; Q[N + 1].z += Math.hypot(dx, dy) * .008;
        spin = T.MathUtils.clamp(spin + dx * 3.2 - dy * (now.x - C.x) * 1.5, -9, 9);
      }
      px = now; return;
    }
    spin += (e.clientX - drag.x) * .035; drag.x = e.clientX;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy)); setTarget();
  });
  const drop = (e) => {
    if (!drag) return;
    const click = e.type === 'pointerup' && drag.moved < 6; drag = null; document.documentElement.classList.remove('grabbing');
    px = null; rest = click ? rest + Math.PI : Math.round((yaw + spin * .3) / Math.PI) * Math.PI;
  };
  document.documentElement.addEventListener('pointerleave', () => { px = null; look.x = look.y = 0; });
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight, box = canvas.parentElement.clientWidth;
    if (!w || !h) return;
    /* o cartão ocupa até 60% da altura e 64% da largura do bloco */
    const px = Math.min(h * .6, box * .64 * CH / CW), view = H * h / px;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.position.set(0, Math.min(.49 + view * .035, 4.95 - view / 2), view / (2 * Math.tan(Math.PI / 12))); camera.updateProjectionMatrix();
  }
  size(); addEventListener('resize', size);

  let visible = true, last = performance.now(), acc = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  requestAnimationFrame(function loop(now) {
    requestAnimationFrame(loop);
    acc += Math.min((now - last) / 1000, .05); last = now;
    if (!visible) { acc = 0; return; }
    while (acc >= DT) { step(); acc -= DT; }
    pose(); renderer.render(scene, camera);
  });

  let current = 'front', later = 0;
  return {
    faces,
    /* muda o crachá de bloco (capa ou contato) */
    into(el) { if (canvas.parentElement === el) return; el.append(canvas); size(); },
    /* o lado escondido recebe o próximo crachá e o cartão vira */
    show(key, force) {
      if (!faces[key] || drag) return;
      const seen = Math.abs(Math.round(rest / Math.PI)) % 2 ? b : a;
      if (key === current && (!force || seen.material.map === faces[key])) return;
      current = key; rest += Math.PI;
      const near = Math.abs(Math.round(rest / Math.PI)) % 2 ? b : a, far = near === a ? b : a;
      near.material.map = faces[key]; clearTimeout(later);
      later = setTimeout(() => { far.material.map = key === 'front' ? faces.back : faces.front; }, 1100);
    },
    get state() { return { yaw, rest, x: P[N + 1].x, y: P[N + 1].y, drag: !!drag, current }; },
  };
};
