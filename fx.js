(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.getElementById('hero'), cv = document.getElementById('scanCanvas'), x = cv.getContext('2d');
  const tags = ['lab_logged!', 'port 80 open', 'sqli_basics', 'header noted', 'fix documented', 'recon complete'];
  let w, h, mx = -999, my = -999, visible = true;
  const size = () => { const d = devicePixelRatio || 1; w = cv.offsetWidth; h = cv.offsetHeight; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); if (calm) draw(0); };
  // Dot grid that a radar sweep and the pointer "scan"
  function draw(t) {
    x.clearRect(0, 0, w, h);
    const cx = w * .72, cy = h * .42, sweep = (t / 1600) % (Math.PI * 2);
    for (let i = 20; i < w; i += 34) for (let j = 20; j < h; j += 34) {
      const a = (Math.atan2(j - cy, i - cx) + Math.PI * 2) % (Math.PI * 2);
      const trail = Math.max(0, 1 - ((sweep - a + Math.PI * 2) % (Math.PI * 2)) / 1.4);
      const near = Math.max(0, 1 - Math.hypot(i - mx, j - my) / 160);
      x.fillStyle = near > .1 ? `rgba(255,122,89,${.2 + near})` : `rgba(94,234,212,${.1 + trail * .7})`;
      x.beginPath(); x.arc(i, j, 1.3 + near * 3 + trail * 1.2, 0, 7); x.fill();
    }
    if (!calm) requestAnimationFrame(visible ? draw : idle);
  }
  const idle = () => requestAnimationFrame(visible ? draw : idle);
  addEventListener('resize', size); size(); if (!calm) requestAnimationFrame(draw);
  hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -999; });
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(hero);
  if (!calm) setInterval(() => {
    if (!visible || document.hidden) return;
    const el = document.createElement('span');
    el.className = 'tag'; el.setAttribute('aria-hidden', 'true');
    el.textContent = tags[Math.random() * tags.length | 0];
    el.style.left = 50 + Math.random() * 35 + '%'; el.style.top = 15 + Math.random() * 55 + '%';
    hero.append(el); setTimeout(() => el.remove(), 2600);
  }, 1100);

  const names = [...document.querySelectorAll('.ttag')].map(e => `<span>${e.textContent}</span>`).join('');
  document.querySelector('.ticker div').innerHTML = names + names;

  // Words light up as you scroll
  const creed = document.getElementById('creed');
  creed.innerHTML = creed.textContent.split(' ').map(s => `<span>${s}</span>`).join(' ');
  const words = creed.querySelectorAll('span');
  const light = () => { const n = (innerHeight * .85 - creed.getBoundingClientRect().top) / (innerHeight * .55) * words.length; words.forEach((s, i) => s.classList.toggle('on', i < n)); };
  addEventListener('scroll', light, { passive: true }); light();

  // Type each code block once it is visible
  const io = new IntersectionObserver(es => es.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    io.unobserve(target);
    const s = target.dataset.type; let i = 0;
    if (calm) { target.textContent = s; return; }
    const id = setInterval(() => { target.textContent = s.slice(0, ++i); if (i >= s.length) clearInterval(id); }, 28);
  }), { threshold: .6 });
  document.querySelectorAll('[data-type]').forEach(p => io.observe(p));
})();
