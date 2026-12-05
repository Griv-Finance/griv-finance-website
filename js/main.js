(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nav: shadow once scrolled
  const navWrap = document.querySelector('.nav-wrap');
  const onScroll = () => navWrap.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const toggle = document.querySelector('.nav-toggle');
  const sheet = document.getElementById('nav-sheet');
  const setOpen = (open) => {
    sheet.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setOpen(sheet.hidden));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { setOpen(false); toggle.focus(); } });
  matchMedia('(min-width: 1081px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });

  // Hero video: respect reduced motion, pause when off screen
  const video = document.querySelector('.dome-video');
  if (video) {
    if (reduce) { video.removeAttribute('autoplay'); video.pause(); }
    else {
      new IntersectionObserver(([en]) => { en.isIntersecting ? video.play().catch(() => {}) : video.pause(); }).observe(video);
    }
  }

  // FAQ: one open at a time
  const qas = [...document.querySelectorAll('.qa')];
  qas.forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) qas.forEach((o) => { if (o !== d) o.open = false; });
  }));

  // Subscribe: never claims success unless an endpoint actually accepted it
  const form = document.querySelector('.sub-form');
  if (form) {
    const note = document.querySelector('.sub-note');
    const msg = note.querySelector('.sub-msg');
    const original = msg.textContent;
    const say = (text, error) => { msg.textContent = text; note.classList.toggle('is-error', !!error); };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type=email]');
      const email = input.value.trim();
      if (!email || !input.checkValidity()) { say('Please enter a valid email address.', true); input.focus(); return; }
      const endpoint = form.dataset.endpoint;
      if (!endpoint) { say('Sign-ups aren’t open yet, so nothing was sent. Please check back soon.', true); return; }
      const btn = form.querySelector('button');
      btn.disabled = true;
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
        if (!res.ok) throw new Error(res.status);
        say('Thanks, you’re subscribed.');
        form.reset();
      } catch {
        say('That didn’t go through. Please try again in a moment.', true);
      } finally {
        btn.disabled = false;
      }
    });
    form.querySelector('input').addEventListener('input', () => { if (note.classList.contains('is-error')) say(original); });
  }
})();
