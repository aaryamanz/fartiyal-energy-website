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
