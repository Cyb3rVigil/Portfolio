(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.getElementById('hero'), cv = document.getElementById('scanCanvas'), x = cv.getContext('2d');
  const tags = ['lab_logged!', 'port 80 open', 'sqli_basics', 'header noted', 'fix documented', 'recon complete', 'CVE-2019-9053', 'xss_reflected', 'root flag'];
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

(() => {
  // Scroll progress bar
  const bar = document.body.appendChild(document.createElement('div'));
  bar.className = 'progress';
  addEventListener('scroll', () => bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`, { passive: true });

  // Spotlight follows the pointer over cards
  document.querySelectorAll('.pcard,.stat-card,.iterm').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px');
  }));

  // Mini challenge: pick the safer line
  const rounds = [
    ['Which login query resists SQL injection?', '"SELECT * FROM users WHERE name=\'" + name + "\'"', 'db.execute("SELECT * FROM users WHERE name=?", [name])', 'Parameters keep input as data, so it cannot change the query.'],
    ['Which line shows a comment safely?', 'box.textContent = comment', 'box.innerHTML = comment', 'textContent never treats input as HTML, which blocks script injection.'],
    ['Which password storage is safer?', 'store(md5(password))', 'store(argon2.hash(password))', 'Argon2 is slow and salted by design. MD5 is fast to crack.']
  ];
  const safe = [1, 0, 1];
  const sec = document.createElement('section');
  sec.className = 'game'; sec.setAttribute('aria-label', 'Spot the safer code');
  document.querySelector('.loop').after(sec);
  let n = 0, score = 0;
  function show() {
    if (n === rounds.length) {
      sec.innerHTML = `<h2>You scored ${score} of ${rounds.length}</h2><button>Play again</button>`;
      sec.querySelector('button').onclick = () => { n = score = 0; show(); };
      return;
    }
    const [q, a, b, why] = rounds[n];
    sec.innerHTML = `<h2>Can you spot the safer line?</h2><p>${q}</p><div class="opts"><button></button><button></button></div><p class="why" aria-live="polite"></p>`;
    const btns = sec.querySelectorAll('.opts button');
    btns.forEach((el, i) => {
      el.textContent = i ? b : a;
      el.onclick = () => {
        const ok = i === safe[n]; score += ok;
        btns.forEach((o, k) => { o.disabled = true; o.classList.add(k === safe[n] ? 'good' : 'bad'); });
        sec.querySelector('.why').textContent = (ok ? 'Correct. ' : 'Not quite. ') + why;
        const next = sec.appendChild(document.createElement('button'));
        next.textContent = ++n < rounds.length ? 'Next round' : 'See score';
        next.onclick = show;
      };
    });
  }
  show();
})();
