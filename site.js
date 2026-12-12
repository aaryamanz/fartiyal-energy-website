(() => {
  const hdr = document.querySelector('.hdr');
  const onScroll = () => hdr && hdr.classList.toggle('s', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const menu = document.querySelector('.menu'), nav = document.querySelector('.nav');
  if (menu && nav) menu.addEventListener('click', () => {
    const o = nav.classList.toggle('o');
    menu.setAttribute('aria-expanded', o);
  });
  if (nav) nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('o')));

  const els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('in'));

  document.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));


  // ---- lifecycle orbit ----
  const orb = document.getElementById('orbit');
  if (orb) {
    const st = JSON.parse(document.getElementById('stages').textContent);
    const btns = [...orb.querySelectorAll('.on')], arc = orb.querySelector('.arc'), spin = orb.querySelector('.spin');
    const C = +arc.dataset.c, n = st.length, oc = orb.querySelector('.oc');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0, turns = 0, timer;
    const show = k => {
      if (k < i) turns++;            // wrapped around: keep spinning forward
      i = k;
      btns.forEach((b, j) => { b.classList.toggle('act', j === k); b.classList.toggle('done', j < k); });
      arc.style.strokeDashoffset = C * (1 - (k + 1) / n);
      spin.style.transform = `rotate(${(turns * 360) + k * 360 / n}deg)`;
      document.getElementById('o-k').textContent = `Stage ${k + 1} of ${n}`;
      document.getElementById('o-t').textContent = st[k].t;
      document.getElementById('o-d').textContent = st[k].d;
      oc.classList.remove('sw'); void oc.offsetWidth; oc.classList.add('sw');
    };
    const play = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => show((i + 1) % n), 3400); };
    btns.forEach((b, j) => b.addEventListener('click', () => { show(j); play(); }));
    orb.addEventListener('mouseenter', () => clearInterval(timer));
    orb.addEventListener('mouseleave', play);
    show(0); play();
  }

  // ---- sector tabs ----
  const tabs = [...document.querySelectorAll('.tb')];
  if (tabs.length) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cur = 0, auto, userTook = false;
    const pick = (k, focus) => {
      tabs.forEach((t, j) => {
        const on = j === k, p = document.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; t.classList.remove('run');
        p.hidden = !on; p.classList.toggle('act', on);
      });
      cur = k;
      if (focus) tabs[k].focus();
      if (!userTook && !reduce) { void tabs[k].offsetWidth; tabs[k].classList.add('run'); }
    };
    const go = () => { clearInterval(auto); if (!userTook && !reduce) auto = setInterval(() => pick((cur + 1) % tabs.length), 7000); };
    tabs.forEach((t, j) => {
      t.addEventListener('click', () => { userTook = true; clearInterval(auto); pick(j); });
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); userTook = true; clearInterval(auto); pick((j + d + tabs.length) % tabs.length, true); }
      });
    });
    const sec = document.getElementById('sectors');
    if ('IntersectionObserver' in window && sec) {
      const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { pick(cur); go(); } else clearInterval(auto); }), { threshold: .3 });
      so.observe(sec);
    }
  }

  document.querySelectorAll('[data-year]').forEach(n => n.textContent = new Date().getFullYear());

  const f = document.getElementById('cform');
  if (f) {
    const params = new URLSearchParams(location.search);
    const t = params.get('topic'), sel = document.getElementById('topic');
    if (t && sel) [...sel.options].forEach(o => { if (o.value === t) sel.value = t; });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const v = id => document.getElementById(id).value.trim();
      const note = document.getElementById('cnote');
      if (!v('name') || !v('email') || !v('message')) { note.textContent = 'Please add your name, email and a short message.'; return; }
      const body = `Name: ${v('name')}\nEmail: ${v('email')}\nOrganisation: ${v('org')}\nArea of interest: ${v('topic')}\n\n${v('message')}`;
      location.href = 'mailto:team@fartiyalenergy.com?subject=' + encodeURIComponent('Enquiry: ' + v('topic')) + '&body=' + encodeURIComponent(body);
      note.textContent = 'Your email app should now open with your message. If it does not, write to team@fartiyalenergy.com.';
    });
  }
})();
