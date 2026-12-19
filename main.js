const root = document.documentElement;
const calm = false; /* os efeitos aparecem sempre, mesmo com as animações desligadas no sistema */
const wide = matchMedia('(min-width: 901px)');
const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
gsap.registerPlugin(ScrollTrigger);

let lenis = null;
if (!calm) {
  lenis = new Lenis({ lerp: .1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const el = $(a.getAttribute('href'));
  if (lenis) lenis.scrollTo(el); else el.scrollIntoView();
  el.tabIndex = -1; el.focus({ preventScroll: true });
}));

/* ---- Menu e crachá ---- */
const links = $$('.bar a'), dock = $('#dock'), dock2 = $('#dock2');
let badge = null, was = null;
function follow() {
  let cur = links[0];
  for (const l of links) if (l.offsetWidth && $(l.hash).getBoundingClientRect().top <= innerHeight * .55) cur = l;
  links.forEach((l) => (l === cur ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
  if (!badge) return;
  const spot = dock2.getBoundingClientRect().top < innerHeight * 1.2 ? dock2 : dock;
  if (spot === was) return;
  was = spot; badge.into(spot); badge.show(spot === dock2 ? 'back' : 'front', true);
}
addEventListener('scroll', follow, { passive: true }); addEventListener('resize', follow); follow();
root.classList.add('com-3d');
createBadge({ canvas: $('#stage'), foto: window.FOTO, calm })
  .then((b) => { badge = window.badge = b; follow(); })
  .catch((err) => { root.classList.remove('com-3d'); console.error('Crachá 3D indisponível:', err); });

/* ---- Setas entre as experiências ---- */
const list = $('.jobs'), jobs = $$('.job'), wires = $('.wires');
const paths = jobs.slice(1, -1).map(() => {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  g.setAttribute('pathLength', '1'); wires.append(g); return g;
});
const tips = paths.map(() => {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'path'); wires.append(g); return g;
});
const pinned = () => root.classList.contains('pin');
function wire() {
  jobs.slice(1, -1).forEach((b, i) => {
    const a = jobs[i], gap = b.querySelector('.tag').offsetHeight + 8; /* a etiqueta pode ter duas linhas */
    if (pinned()) { /* de lado: sai do meio de um quadro e entra no próximo */
      const x1 = a.offsetLeft + a.offsetWidth, x2 = b.offsetLeft - 8, y1 = a.offsetTop + a.offsetHeight * .55, y2 = b.offsetTop + b.offsetHeight * .4, m = (x1 + x2) / 2;
      paths[i].setAttribute('d', `M${x1} ${y1}C${m + 10} ${y1} ${m - 10} ${y2} ${x2} ${y2}`);
      tips[i].setAttribute('d', `M${x2 - 12} ${y2 - 11}L${x2} ${y2}L${x2 - 12} ${y2 + 11}`);
      return;
    }
    const x2 = b.offsetLeft + b.offsetWidth / 2, y2 = b.offsetTop - gap; /* para logo acima da etiqueta */
    if (wide.matches) {
      const right = b.offsetLeft > a.offsetLeft, x1 = a.offsetLeft + (right ? a.offsetWidth : 0), y1 = a.offsetTop + Math.min(150, a.offsetHeight * .35);
      paths[i].setAttribute('d', `M${x1} ${y1}C${x2} ${y1} ${x2} ${y1 + (y2 - y1) * .3} ${x2} ${y2}`);
    } else paths[i].setAttribute('d', `M${x2} ${a.offsetTop + a.offsetHeight + 8}V${y2}`);
    tips[i].setAttribute('d', `M${x2 - 11} ${y2 - 12}L${x2} ${y2}L${x2 + 11} ${y2 - 12}`);
  });
}
wire(); addEventListener('resize', wire); new ResizeObserver(wire).observe(list);

/* ---- Etiquetas: dá para arrastar com o mouse ---- */
let front = 2;
$$('.lab').forEach((n) => {
  let from = null; const at = { x: 0, y: 0 };
  n.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button) return;
    e.preventDefault(); n.setPointerCapture(e.pointerId); n.classList.add('held'); n.style.zIndex = ++front;
    from = { x: e.clientX - at.x, y: e.clientY - at.y }; gsap.to(n, { scale: 1.05, duration: .2 });
  });
  n.addEventListener('pointermove', (e) => {
    if (!from) return;
    const h = n.offsetParent;
    at.x = gsap.utils.clamp(-n.offsetLeft, h.clientWidth - n.offsetLeft - n.offsetWidth, e.clientX - from.x);
    at.y = gsap.utils.clamp(-n.offsetTop, h.clientHeight - n.offsetTop - n.offsetHeight, e.clientY - from.y);
    gsap.to(n, { x: at.x, y: at.y, rotation: gsap.utils.clamp(-9, 9, e.movementX * .7), duration: .18, overwrite: 'auto' });
  });
  const drop = () => { if (!from) return; from = null; n.classList.remove('held'); gsap.to(n, { x: at.x, y: at.y, scale: 1, rotation: 0, duration: .5, ease: 'back.out(2)', overwrite: true }); };
  n.addEventListener('pointerup', drop); n.addEventListener('pointercancel', drop);
});

/* ---- Movimento ---- */
if (!calm) {
  /* capa: as letras sobem por trás, a foto entra na frente e as etiquetas pulam */
  $$('.hero .ln').forEach((l) => { const t = l.textContent; l.innerHTML = [...t].map((c) => `<span class="ch" aria-hidden="true">${c}</span>`).join(''); l.insertAdjacentHTML('beforeend', `<span class="sr">${t}</span>`); });
  gsap.timeline()
    .from('.hero .ch', { yPercent: 120, rotation: 14, opacity: 0, duration: .9, stagger: .045, ease: 'back.out(1.5)' })
    .from('.me img', { yPercent: 60, opacity: 0, duration: 1.1, ease: 'expo.out' }, .35)
    .from('.chk', { xPercent: -12, opacity: 0, duration: 1.1, ease: 'expo.out' }, .35)
    .from('.lab', { scale: 0, rotation: -30, duration: .7, stagger: .12, ease: 'back.out(2.2)', clearProps: 'scale,rotation' }, 1);

  /* profundidade com o mouse: cada camada anda um pouco diferente */
  if (matchMedia('(hover: hover)').matches) {
    const far = gsap.quickTo('.hero h1', 'x', { duration: .9, ease: 'power3' }), near = gsap.quickTo('.me', 'x', { duration: .9, ease: 'power3' });
    $('.hero').addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth - .5; far(x * 34); near(x * -22); });
  }
  /* ao rolar, o nome se abre, a foto cresce e o xadrez corre */
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .3 } })
    .to('.hero .ln:first-child', { xPercent: -34 }, 0).to('.hero .ln:last-child', { xPercent: 34 }, 0)
    .to('.me img', { scale: 1.16, transformOrigin: '50% 100%' }, 0).to('.chk', { x: 144 }, 0);

  const s = $('.statement');
  s.innerHTML = s.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
  gsap.from('.statement .w', { opacity: .25, stagger: .1, ease: 'none', scrollTrigger: { trigger: s, start: 'top 82%', end: 'bottom 60%', scrub: true } });

  /* cada moldura sobe e cresce; a linha chega antes dela */
  $$('.about .frame').forEach((el) => gsap.from(el, {
    y: 120, scale: .9, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 62%', scrub: .4 },
  }));

  const draw = (i, when) => {
    gsap.fromTo(paths[i], { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: when(0) });
    gsap.fromTo(tips[i], { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: when(1) });
  };
  const mm = gsap.matchMedia(), BIG = '(min-width: 901px) and (min-height: 600px)';
  /* tela grande: a Jornada trava e os quadros correm de lado */
  mm.add(BIG, () => {
    root.classList.add('pin'); wire();
    const run = () => Math.max(0, list.offsetLeft + list.scrollWidth - innerWidth);
    const ride = gsap.to(list, { x: () => -run(), ease: 'none', scrollTrigger: { trigger: '.path', start: 'top top', end: () => '+=' + run(), pin: true, scrub: .5, invalidateOnRefresh: true, onRefreshInit: wire } });
    gsap.fromTo('.hint b', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.path', start: 'top top', end: () => '+=' + run(), scrub: .5, invalidateOnRefresh: true } });
    jobs.forEach((j, i) => {
      if (j.offsetLeft > innerWidth * .6) gsap.from(j, { y: 130, scale: .82, rotation: i % 2 ? 5 : -5, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: j, containerAnimation: ride, start: 'left 100%', end: 'left 66%', scrub: true } });
      if (paths[i - 1]) draw(i - 1, (tip) => ({ trigger: j, containerAnimation: ride, start: tip ? 'left 73%' : 'left 100%', end: tip ? 'left 70%' : 'left 72%', scrub: true }));
    });
    return () => { root.classList.remove('pin'); gsap.set([list, ...jobs], { clearProps: 'all' }); wire(); };
  });
  mm.add('not all and (min-width: 901px) and (min-height: 600px)', () => {
    gsap.fromTo('.hint b', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 60%', end: 'bottom 75%', scrub: .3 } });
    jobs.forEach((j, i) => {
      gsap.from(j, { y: 120, scale: .9, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: j, start: 'top bottom', end: 'top 62%', scrub: .4 } });
      if (paths[i - 1]) draw(i - 1, (tip) => ({ trigger: j, start: tip ? 'top 70%' : 'top 108%', end: tip ? 'top 66%' : 'top 68%', scrub: .4 }));
    });
  });

  $$('.case, .gain').forEach((el) => gsap.from(el, { y: 120, scale: .9, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 62%', scrub: .4 } }));
  gsap.fromTo('.race .run', { clipPath: 'inset(0 100% 0 0 round 12px)' }, { clipPath: 'inset(0 0% 0 0 round 12px)', stagger: .4, ease: 'power2.inOut', scrollTrigger: { trigger: '.g-time', start: 'top 70%', end: 'top 25%', scrub: .5 } });
}

/* ---- Fusion: validação de CNPJ alfanumérico (módulo 11, valor = código ASCII - 48) ---- */
const form = document.querySelector('.cnpj'), input = form.querySelector('input'), msg = form.querySelector('output');
const digit = (s) => {
  let w = 2, sum = 0;
  for (let i = s.length - 1; i >= 0; i--) { sum += (s.charCodeAt(i) - 48) * w; w = w === 9 ? 2 : w + 1; }
  const r = sum % 11; return r < 2 ? 0 : 11 - r;
};
function check() {
  const raw = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
  const end = input.selectionStart === input.value.length;
  const pos = input.selectionStart;
  input.value = raw.replace(/^(.{2})(.)/, '$1.$2').replace(/^(.{6})(.)/, '$1.$2').replace(/^(.{10})(.)/, '$1/$2').replace(/^(.{15})(.)/, '$1-$2');
  if (document.activeElement === input) input.setSelectionRange(end ? 99 : pos, end ? 99 : pos);
  const base = raw.slice(0, 12), left = 14 - raw.length;
  let ok = false;
  if (!left && /^\d\d$/.test(raw.slice(12)) && !/^(.)\1+$/.test(raw)) { const d1 = digit(base); ok = raw.slice(12) === '' + d1 + digit(base + d1); }
  const text = left ? 'Incompleto' : ok ? 'Válido' : 'Inválido';
  form.classList.toggle('bad', !ok); msg.textContent = text;
}
input.addEventListener('input', check); form.addEventListener('submit', (e) => e.preventDefault()); check();

/* ---- Agora vAI: plano A ou plano B ---- */
const step = document.querySelector('.step'), opts = [...document.querySelectorAll('.switch button')];
opts.forEach((o) => o.addEventListener('click', () => {
  if (o.getAttribute('aria-pressed') === 'true') return;
  opts.forEach((x) => x.setAttribute('aria-pressed', x === o));
  step.textContent = o.dataset.step;
  if (!calm) gsap.fromTo(step, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 -10% -20% 0)', duration: .45, ease: 'power3.out' });
}));

document.fonts.ready.then(() => { wire(); ScrollTrigger.refresh(); follow(); });

/* ---- Central de Assinaturas: ordem por grupos ---- */
(() => {
  const lista = document.querySelector('.ordem-lista'); if (!lista) return;
  const base = ['Quem solicitou', 'Gestão da área', 'Diretoria'];
  let grupos, feitos;
  const reset = () => { grupos = base.slice(); feitos = 0; draw(); };
  function draw() {
    lista.innerHTML = '';
    grupos.forEach((g, i) => {
      const st = i < feitos ? 'Assinado' : i === feitos ? 'Recebe agora' : 'Aguardando o grupo ' + i;
      const li = document.createElement('li');
      li.className = i < feitos ? 'feito' : i === feitos ? 'vez' : '';
      li.innerHTML = `<span class="ordem-pos">${i + 1}º</span><span><span class="ordem-nome">Grupo ${i + 1}: ${g}</span><br><span class="ordem-st">${st}</span></span><span class="ordem-setas"><button type="button" aria-label="Subir ${g}" data-i="${i}" data-d="-1">↑</button><button type="button" aria-label="Descer ${g}" data-i="${i}" data-d="1">↓</button></span>`;
      li.querySelectorAll('button').forEach((b) => { const j = i + +b.dataset.d; b.disabled = i < feitos || j < feitos || j >= grupos.length; });
      lista.append(li);
    });
    document.querySelector('.ordem-assinar').disabled = feitos >= grupos.length;
  }
  lista.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i, j = i + +b.dataset.d;
    [grupos[i], grupos[j]] = [grupos[j], grupos[i]]; draw();
    lista.querySelectorAll('button')[j * 2 + (b.dataset.d === '1' ? 1 : 0)]?.focus();
  });
  document.querySelector('.ordem-assinar').addEventListener('click', () => { if (feitos < grupos.length) { feitos++; draw(); } });
  document.querySelector('.ordem-reset').addEventListener('click', reset);
  reset();
})();

/* ---- Animações dos resultados ---- */
if (!calm) {
  /* números contam do zero quando o card aparece */
  $$('.num').forEach((el) => {
    const to = +el.dataset.to, n = { v: 0 };
    el.textContent = '0';
    ScrollTrigger.create({ trigger: el, start: 'top 82%', once: true, onEnter: () => gsap.to(n, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(n.v); } }) });
  });

  /* o campo de CNPJ se digita sozinho e o selo aparece no fim */
  let mexeu = false;
  input.addEventListener('focus', () => { mexeu = true; });
  const alvo = '12ABC34501DE35';
  input.value = ''; check(); gsap.set(msg, { autoAlpha: 0 });
  input.addEventListener('input', () => gsap.set(msg, { autoAlpha: 1 }));
  ScrollTrigger.create({ trigger: form, start: 'bottom 95%', once: true, onEnter: () => {
    if (mexeu) return;
    const tl = gsap.timeline({ delay: .3 });
    [...alvo].forEach((_, i) => tl.call(() => { if (!mexeu) { input.value = alvo.slice(0, i + 1); check(); } }, null, i * .11));
    tl.fromTo(msg, { autoAlpha: 0, scale: .5 }, { autoAlpha: 1, scale: 1, duration: .5, ease: 'back.out(3)' });
  } });

  /* triagem: relato, especificação e, por último, o veredito */
  gsap.timeline({ scrollTrigger: { trigger: '.triage', start: 'top 85%', end: 'top 40%', scrub: .4 } })
    .from('.triage > div:not(.verdict)', { y: 50, opacity: 0, stagger: .5, ease: 'power2.out' })
    .from('.triage .verdict', { y: 30, scale: .8, rotation: -4, opacity: 0, ease: 'back.out(2)' }, '+=.2');
}
