/* Site script: nav, scroll reveal, e-mail and link assembly.
   Moved out of the inline <script> blocks of every page; the code below is the former inline code, unchanged.
   Classic script, loaded with defer at the end of <body>. */

/* --- nav, mobile menu, reveal --- */
  // sticky nav background on scroll
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });

  // mobile menu: toggle, scrim, burger animation, scroll-lock
  const toggle  = document.getElementById('toggle');
  const links   = document.getElementById('navlinks');
  const scrim   = document.getElementById('navscrim');

  function setMenu(open) {
    links.classList.toggle('open', open);
    scrim.classList.toggle('open', open);
    toggle.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  scrim.addEventListener('click', () => setMenu(false));
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* scrambled fragments */
  const x9 = 'l';
  const x2 = 'e';
  const x14 = ' ';
  const x0 = 'P';
  const x7 = 't';
  const x11 = 'G';
  const x4 = 'r';
  const x6 = 's';
  const x1 = 'e';
  const x13 = 'r';
  const x10 = 'z';
  const x5 = 'a';
  const x3 = 'n';
  const x8 = 'h';
  const x12 = 'o';
  const x15 = 'C';
  const x16 = 'F';
  const x17 = 'i';
  const x18 = 'p';
  const x19 = 'b';
  const x20 = 'R';
  const x21 = '@';
  const x22 = 'f';
  const x23 = 'c';
  const x24 = '.';
  const x25 = 'g';
  const x26 = 'm';
  const x27 = 'b';
  const x28 = 'h';

  /* phone fragments (team card of Christoph Gerstl) */
  const n0 = '+4';
  const n1 = '9';
  const n2 = '175';
  const n3 = '605';
  const n4 = '8569';

  /* assembly maps */
  const map = {
    a1: [x0, x1, x7, x2, x4, x14, x11, x2, x13, x6, x7, x9],
    b2: [x15, x8, x4, x17, x6, x7, x12, x18, x8, x14, x11, x2, x13, x6, x7, x9],
    c3: [x16, x4, x5, x3, x10, x14, x20, x5, x19, x2],
    d4: [x6, x5, x9, x1, x6, x21, x22, x23, x18, x24, x25, x26, x27, x28],
    t1: [n0, n1, ' ', n2, ' ', n3, n4],
  };

  function assemble(k) {
    const seq = map[k];
    if (!seq) return '';
    return seq.join('');
  }

  document.querySelectorAll('.js-n').forEach(el => {
    el.textContent = assemble(el.dataset.k);
  });

  /* link fragments */
  const l0 = 'mailto:';
  const l1 = 'sa';
  const l2 = 'les';
  const l3 = '@';
  const l4 = 'fc';
  const l5 = 'p.gm';
  const l6 = 'bh';

  /* link assembly maps */
  const linkMap = {
    mailMain: [l0, l1, l2, l3, l4, l5, l6],
    telCG: ['te', 'l:', n0, n1, n2, n3, n4],
  };

  function assembleLink(k) {
    const seq = linkMap[k];
    if (!seq) return '';
    return seq.join('');
  }

  document.querySelectorAll('[data-link-k]').forEach(el => {
    let href = assembleLink(el.dataset.linkK);
    if (!href) return;
    if (el.dataset.subject) {
      href += (href.includes('?') ? '&' : '?') + 'subject=' + encodeURIComponent(el.dataset.subject);
    }
    el.setAttribute('href', href);
  });

