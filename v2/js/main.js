/* SEMSISA SRL · v2 · METHOD */
(() => {
  const WA = 'https://wa.me/18494073292';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 861px)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  /* ---- Enlaces de WhatsApp con mensaje ---- */
  const waLink = (msg) => `${WA}?text=${encodeURIComponent(msg)}`;
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); });

  /* ---- Años desde 2014 ---- */
  const years = Math.max(1, new Date().getFullYear() - 2014);
  $$('[data-years]').forEach(el => { el.textContent = years; });
  $$('[data-count]').forEach(el => { el.textContent = years; el.dataset.target = years; });
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---- Header y menú móvil ---- */
  const header = $('.site-header');
  const menuBtn = $('.menu-btn');
  const menu = $('#menu');
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.hidden = !open;
    header.classList.toggle('scrolled', open || scrollY > 40);
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---- Demostración del portón ---- */
  const gateDemo = $('[data-gate-demo]');
  const gateStatus = $('.gate-status', gateDemo);
  $$('[data-gate-action]', gateDemo).forEach(key => {
    key.addEventListener('click', () => {
      const open = key.dataset.gateAction === 'open';
      gateDemo.toggleAttribute('data-open', open);
      gateStatus.textContent = open ? 'Portón abierto' : 'Portón cerrado';
    });
  });
  $('.gate-console', gateDemo).hidden = false;

  /* ---- Parallax ---- */
  const hero = $('.hero');
  const sceneToggle = $('.scene-toggle', hero);
  sceneToggle.addEventListener('click', () => {
    const paused = hero.toggleAttribute('data-scene-paused');
    sceneToggle.setAttribute('aria-label', paused ? 'Reanudar escena' : 'Pausar escena');
    queue();
  });
  sceneToggle.hidden = false;
  const layers = $$('.hero .layer').map(el => ({ el, d: parseFloat(el.dataset.depth) || 0 }));
  const items = $$('[data-speed]').map(el => ({ el, s: parseFloat(el.dataset.speed) || 0, top: 0, h: 0, desk: el.hasAttribute('data-desktop-only') }));
  const steps = $('[data-progress]');
  let vh = innerHeight, heroH = hero.offsetHeight, mx = 0, my = 0, tmx = 0, tmy = 0, ticking = false;

  const measure = () => {
    vh = innerHeight; heroH = hero.offsetHeight;
    items.forEach(it => {
      it.el.style.transform = '';
      const r = it.el.getBoundingClientRect();
      it.top = r.top + scrollY; it.h = r.height;
    });
  };

  const render = () => {
    ticking = false;
    const y = scrollY;
    header.classList.toggle('scrolled', y > 40 || !menu.hidden);
    if (reduce.matches) return;

    // Hero: capas a distintas velocidades + leve movimiento con el ratón
    mx += (tmx - mx) * 0.08; my += (tmy - my) * 0.08;
    if (y < heroH + 50 && !hero.hasAttribute('data-scene-paused')) {
      layers.forEach(({ el, d }) => {
        const k = (1 - d) * (desktop.matches ? 0.82 : 0.33);
        const drift = Math.min(Math.max(y, 0), heroH * 0.72);
        el.style.transform = `translate3d(${(mx * d * 100).toFixed(2)}px, ${(drift * k + my * d * 48).toFixed(2)}px, 0)`;
      });
    }

    // Elementos con data-speed
    const mid = y + vh / 2;
    items.forEach(it => {
      if (it.desk && !desktop.matches) return;
      const c = it.top + it.h / 2;
      if (Math.abs(c - mid) > vh * 1.5) return;
      it.el.style.transform = `translate3d(0, ${((c - mid) * it.s).toFixed(2)}px, 0)`;
    });

    // Línea de progreso de los pasos
    if (steps) {
      const r = steps.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.3)));
      steps.style.setProperty('--p', p.toFixed(3));
    }

    if (Math.abs(tmx - mx) > 0.002 || Math.abs(tmy - my) > 0.002) queue();
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } };

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { measure(); queue(); });
  addEventListener('load', () => { measure(); queue(); });
  hero.addEventListener('pointermove', e => {
    if (!finePointer.matches || reduce.matches) return;
    tmx = (e.clientX / innerWidth - 0.5) * -2;
    tmy = (e.clientY / innerHeight - 0.5) * -2;
    queue();
  });
  hero.addEventListener('pointerleave', () => { tmx = tmy = 0; queue(); });
  reduce.addEventListener?.('change', () => {
    if (reduce.matches) [...layers.map(l => l.el), ...items.map(i => i.el)].forEach(el => { if (el) { el.style.transform = ''; el.style.opacity = ''; } });
    queue();
  });
  desktop.addEventListener?.('change', () => { items.forEach(it => { if (it.desk) it.el.style.transform = ''; }); measure(); queue(); });
  measure(); render();
  document.fonts?.ready.then(() => { measure(); queue(); });

  /* ---- Aparición al hacer scroll ---- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---- Contador de años ---- */
  const counter = $('[data-count]');
  if (counter && !reduce.matches) {
    const co = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      co.disconnect();
      const to = +counter.dataset.target, t0 = performance.now();
      const step = t => {
        const p = Math.min(1, (t - t0) / 1400);
        counter.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      counter.textContent = '0';
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    co.observe(counter);
  }

  /* ---- Cotizador ---- */
  const form = $('#quote');
  const out = $('#q-msg');
  const list = arr => arr.length < 2 ? arr.join('') : `${arr.slice(0, -1).join(', ')} y ${arr[arr.length - 1]}`;
  const buildMsg = () => {
    const f = new FormData(form);
    const lugar = f.get('lugar'), tipo = f.get('tipo');
    const sols = f.getAll('sol');
    const nombre = (f.get('nombre') || '').trim(), sector = (f.get('sector') || '').trim();
    let m = 'Hola SEMSISA';
    m += nombre ? `, soy ${nombre}.` : '.';
    m += ' Vi su página web y quiero cotizar';
    if (tipo) m += ` una ${tipo}`;
    if (sols.length) m += `${tipo ? ' de' : ''} ${list(sols)}`;
    if (!tipo && !sols.length) m += ' un sistema de seguridad';
    if (lugar) m += ` para ${lugar}`;
    if (sector) m += ` en ${sector}`;
    m += '. ¿Me pueden ayudar?';
    return m;
  };
  const update = () => { out.textContent = buildMsg(); };
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', e => {
    e.preventDefault();
    window.open(waLink(buildMsg()), '_blank', 'noopener');
  });
  update();

  /* ---- Mapa (carga al pulsar) ---- */
  const facade = $('.map-facade');
  facade?.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.title = 'Mapa: SEMSISA en Calle Melvin Jones 160, Evaristo Morales, Santo Domingo';
    f.src = 'https://www.google.com/maps?q=Calle%20Melvin%20Jones%20160%2C%20Evaristo%20Morales%2C%20Santo%20Domingo%2C%20Rep%C3%BAblica%20Dominicana&output=embed';
    f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
    $('#map').replaceChildren(f);
  });

  /* ---- Navegación activa ---- */
  const navLinks = $$('.nav a');
  const sio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['servicios', 'trabajos', 'proceso', 'preguntas', 'contacto'].forEach(id => { const s = document.getElementById(id); if (s) sio.observe(s); });

  /* ---- WhatsApp flotante: visible fuera del hero, cotizador y CTA final ---- */
  const fab = $('.wa-float');
  const blockers = new Set();
  const fio = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? blockers.add(e.target) : blockers.delete(e.target));
    fab.classList.toggle('show', blockers.size === 0);
  }, { threshold: 0.15 });
  [hero, $('.q-summary'), $('.final'), $('.footer')].forEach(el => el && fio.observe(el));
})();
