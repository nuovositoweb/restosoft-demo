// RestoSoft — прототип главной: шапка, меню, язык, чат, формы, анимации появления.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // шапка: фон при прокрутке
  const hdr = $('#hdr');
  const onScroll = () => hdr.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // мобильное меню
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    if (open) hdr.classList.add('scrolled'); else onScroll();
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));

  // тост
  const toast = $('#toast');
  let tt;
  const say = (msg) => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 3200); };

  // язык: в прототипе только RU
  const names = { ge: 'Грузинская', en: 'Английская' };
  $$('.lang button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang === 'ru') return;
    say(names[b.dataset.lang] + ' версия появится на следующем этапе');
  }));

  // чат
  const chat = $('#chat'), chatBtn = $('#chatBtn');
  chatBtn.addEventListener('click', () => {
    const open = chat.classList.toggle('open');
    chatBtn.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', e => { if (!chat.contains(e.target)) { chat.classList.remove('open'); chatBtn.setAttribute('aria-expanded', false); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { chat.classList.remove('open'); chatBtn.setAttribute('aria-expanded', false); } });

  // тариф из карточки → в форму
  const form = $('#bookForm');
  $$('[data-plan]').forEach(a => a.addEventListener('click', () => {
    form.msg.value = 'Интересует тариф: ' + a.dataset.plan;
  }));

  // дата по умолчанию — завтра
  const d = new Date(); d.setDate(d.getDate() + 1);
  form.date.value = d.toISOString().slice(0, 10);
  form.date.min = new Date().toISOString().slice(0, 10);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = [form.name, form.phone].filter(i => !i.value.trim());
    bad.forEach(i => { i.style.borderColor = '#E5484D'; i.addEventListener('input', () => i.style.borderColor = '', { once: true }); });
    if (bad.length) { bad[0].focus(); say('Заполните имя и телефон'); return; }
    const when = new Date(form.date.value + 'T' + (form.time.value || '11:00'));
    const whenTxt = isNaN(when) ? '' : when.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + ', ' + form.time.value;
    form.innerHTML = '<div class="form-ok"><svg width="64" height="64" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3 42 13.5v21L24 45 6 34.5v-21Z" fill="#22CFDB" stroke="#22CFDB" stroke-width="5" stroke-linejoin="round"/><path d="M15 24.5l6 6 12-13" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      + '<h3>Заявка принята</h3><p>Аналитик свяжется с вами, чтобы подтвердить встречу' + (whenTxt ? ' на ' + whenTxt : '') + '.</p><small>Прототип: данные никуда не отправлены.</small></div>';
  });

  $('#subForm').addEventListener('submit', e => {
    e.preventDefault();
    const em = e.target.email;
    if (!/^\S+@\S+\.\S+$/.test(em.value)) { em.focus(); say('Проверьте e-mail'); return; }
    em.value = ''; say('Спасибо! Подписка оформлена (прототип)');
  });

  // появление при прокрутке
  const els = $$('.rv');
  if (document.documentElement.classList.contains('static') || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  }
})();
