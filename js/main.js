// FinGlobe landing page: menu, converter, card controls and motion.
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // Count a number up to its end value. Starting a new count or calling setCount stops the one before.
  const count = (el, end, ms = 700) => {
    const start = parseFloat(el.textContent.replace(/,/g, '')) || 0, t0 = performance.now(), run = (el._run = (el._run || 0) + 1);
    const d = +el.dataset.decimals || 0;
    const tick = now => {
      if (run !== el._run) return;
      const p = Math.min(1, Math.max(0, (now - t0) / ms)), v = start + (end - start) * (1 - (1 - p) ** 3);
      el.textContent = d ? money(v) : Math.round(v).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const setCount = (el, v) => { el._run = (el._run || 0) + 1; el.textContent = el.dataset.decimals ? money(v) : v; };

  /* ---------- Menu ---------- */
  const toggle = $('.nav__toggle'), menu = $('#menu');
  const setMenu = open => { toggle.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); toggle.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.nav')) setMenu(false); });

  /* ---------- Converter ----------
     Example rates: the value of one unit in USD. Fees match the design: 1.70 and 3.60 USD on 1,000 USD. */
  const inUsd = { USD: 1, GBP: 1 / 0.7925, EUR: 1.08, CAD: 0.72 };
  const symbols = { EUR: '€', CAD: 'C$' };
  const flags = { USD: 'flag-us', GBP: 'flag-gb' };
  const amount = $('#amount'), from = $('#from'), to = $('#to'), gets = $('#gets');
  let intro = 0; // the timer of the count-up on load

  const showFlag = select => {
    const i = select.previousElementSibling, code = select.value;
    i.style.backgroundImage = flags[code] ? `url(assets/icons/${flags[code]}.svg)` : '';
    i.textContent = symbols[code] || '';
  };
  const convert = () => {
    const sent = parseFloat(amount.value.replace(/,/g, '')) || 0;
    const rate = inUsd[from.value] / inUsd[to.value];
    const bank = Math.round(sent * 0.17) / 100, ours = Math.round(sent * 0.36) / 100;
    $('#rate').textContent = `1 ${from.value} = ${rate.toFixed(4)} ${to.value}`;
    // setCount also stops the count-up on load, so typing, a new currency or a swap shows the right amount at once.
    clearTimeout(intro); gets.removeAttribute('aria-busy');
    setCount(gets, Math.max(0, sent - bank - ours) * rate);
    $('#fee-bank').textContent = `${money(bank)} ${from.value}`;
    $('#fee-ours').textContent = `${money(ours)} ${from.value}`;
    $('#fee-total').textContent = `${money(bank + ours)} ${from.value}`;
    showFlag(from); showFlag(to);
  };
  amount.addEventListener('input', () => {
    const [whole, ...rest] = amount.value.replace(/[^\d.]/g, '').split('.');
    amount.value = whole + (rest.length ? '.' + rest.join('').slice(0, 2) : '');
    convert();
  });
  // Picking the currency already used on the other side swaps the two.
  let previous = [from.value, to.value];
  const picked = (changed, other, n) => {
    if (changed.value === other.value) other.value = previous[n];
    previous = [from.value, to.value];
    convert();
  };
  from.addEventListener('change', () => picked(from, to, 0));
  to.addEventListener('change', () => picked(to, from, 1));
  let turns = 0;
  $('.converter__swap').addEventListener('click', e => {
    [from.value, to.value] = [to.value, from.value];
    previous = [from.value, to.value];
    e.currentTarget.style.rotate = `${++turns * 180}deg`;
    convert();
  });
  $('.converter').addEventListener('submit', e => {
    e.preventDefault();
    $('.converter__note').textContent = 'This is a design concept, so no money was sent.';
  });
  convert();
  // On load the amount the recipient gets counts up from 0.00 while the converter comes in.
  if (!reduced) {
    const real = parseFloat(gets.textContent.replace(/,/g, ''));
    setCount(gets, 0);
    gets.setAttribute('aria-busy', 'true');
    intro = setTimeout(() => {
      count(gets, real, 1200);
      intro = setTimeout(() => gets.removeAttribute('aria-busy'), 1200);
    }, 400);
  }

  /* ---------- Sign-up ---------- */
  $('.signup__form').addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#email'), ok = /^\S+@\S+\.\S+$/.test(email.value.trim());
    email.setAttribute('aria-invalid', !ok);
    $('.signup__note').textContent = ok ? 'Looks good. This is a design concept, so your email was not saved.' : 'Enter an email address, such as name@example.com.';
    if (ok) email.value = ''; else email.focus();
  });

  /* ---------- Card controls: they work when tapped, and the scenes below use the same functions ---------- */
  const setSwitch = (button, on) => {
    button.setAttribute('aria-checked', on);
    if (button.id === 'freeze') {
      $('span', button).textContent = on ? 'Card frozen' : 'Card active';
      $('#freeze-preview').classList.toggle('is-frozen', on);
    }
  };
  const setLogin = answer => {
    const text = { yes: 'You are signed in', no: 'Login blocked' }[answer] || 'Is this you signing in?';
    const title = $('.login strong');
    if (title.textContent !== text) title.textContent = text;
    $$('[data-login]').forEach(b => b.classList.toggle('faded', !!answer && b.dataset.login !== answer));
  };

  /* ---------- Motion ----------
     A scene is a list of [milliseconds, action]. A number adds the class s1, s2 ... that styles.css reacts to.
     Scenes start when they come into view. The "loop" ones repeat, the rest play once per visit. */
  const spent = $('.limit [data-count]'), wallet = $('.wallet [data-count]');

  const feed = $('.feed'), rows = $$('.feed__row');
  let feedAt = 0;
  const showFeed = () => {
    feed.style.setProperty('--i', feedAt);
    rows.forEach((r, i) => { r.classList.toggle('now', i === feedAt + 2); r.classList.toggle('near', Math.abs(i - feedAt - 2) === 1); });
  };
  const stepFeed = () => {
    if (feedAt === 4) { // the list repeats every four rows, so jump back without anyone noticing
      feedAt = 0; feed.classList.add('jump'); showFeed(); feed.offsetHeight; feed.classList.remove('jump');
    }
    feedAt++; showFeed();
  };
  showFeed();

  const scenes = {
    notify: { loop: 8000, steps: [[300, 1]] },
    tiles: { loop: 8000, steps: [[300, 1], [2700, 2], [3200, 3]] },
    feed: { loop: 2000, steps: [[1400, stepFeed]] },
    rate: { loop: 8000, steps: [[300, 1], [2400, 2], [2700, 3]] },
    features: { once: true, steps: [[150, 1], [400, 2], [650, 3], [900, 4], [1150, 5]] },
    tracking: { steps: [[400, 1], [850, 2], [1500, 3], [1950, 4], [2600, 5], [3050, 6], [5000, 7]] },
    cards: { steps: [[200, 1], [500, 2], [1800, 3], [3600, 4], [4800, 5], [6600, 6]] }, // rise in, then turn the dark card, then the light one
    freeze: { reset: () => setSwitch($('#freeze'), false), steps: [[1500, () => setSwitch($('#freeze'), true)]] },
    limits: {
      reset: () => { setCount(spent, 0); setSwitch($('#pay-cash'), true); },
      steps: [[400, 1], [400, () => count(spent, 860, 1100)], [3000, () => setSwitch($('#pay-cash'), false)]]
    },
    login: {
      reset: () => { setLogin(); },
      steps: [[300, 1], [500, 2], [800, 3], [3400, () => $('[data-login=yes]').classList.add('pressed')], [3650, () => { $('[data-login=yes]').classList.remove('pressed'); setLogin('yes'); }]]
    },
    rates: { steps: [[300, 1], [2300, 2]] },
    table: { once: true, steps: [[100, 1], [350, 2], [600, 3], [1200, 4], [1900, 5]] },
    wallet: {
      reset: () => setCount(wallet, 0),
      steps: [[400, 1], [600, 2], [800, () => count(wallet, 900)], [1500, 3], [1700, 4], [1900, () => count(wallet, 1760)], [2600, 5], [2800, 6], [3000, () => count(wallet, 2480)], [4000, 7], [4500, 8]]
    }
  };

  // Split the notification into letters so it can type itself in.
  $$('[data-type]').forEach(el => {
    el.innerHTML = [...el.textContent].map((c, n) => c === ' ' ? ' ' : `<i style="--n:${n}">${c}</i>`).join('');
  });

  const running = new Map();
  const clear = el => { (running.get(el) || []).forEach(clearTimeout); running.delete(el); };
  const play = el => {
    const scene = scenes[el.dataset.scene];
    clear(el);
    for (let i = 1; i < 9; i++) el.classList.remove('s' + i);
    if (scene.reset) scene.reset();
    const timers = scene.steps.map(([ms, act]) => setTimeout(() => typeof act === 'number' ? el.classList.add('s' + act) : act(), ms));
    if (scene.loop) timers.push(setTimeout(() => play(el), scene.loop));
    running.set(el, timers);
  };
  // Jump to the finished picture: used when someone taps a control.
  const finish = el => {
    clear(el);
    scenes[el.dataset.scene].steps.forEach(([, act]) => { if (typeof act === 'number') el.classList.add('s' + act); });
  };

  const all = $$('[data-scene]');
  if (!reduced && 'IntersectionObserver' in window) {
    all.forEach(el => { el.classList.add('anim'); if (el.dataset.scene === 'login') el.classList.add('login-scene'); });
    const seen = new WeakSet();
    const tall = el => el.offsetHeight > innerHeight * .8;
    const io = new IntersectionObserver(entries => entries.forEach(({ target: el, isIntersecting, intersectionRatio }) => {
      const scene = scenes[el.dataset.scene];
      const enough = intersectionRatio >= (tall(el) ? .15 : .45);
      if (enough && !seen.has(el)) {
        seen.add(el);
        el.classList.add('live');
        play(el);
      } else if (!isIntersecting && seen.has(el) && !scene.once && !el.dataset.touched) {
        seen.delete(el);
        el.classList.remove('live');
        clear(el);
      }
    }), { threshold: [0, .15, .45] });
    all.forEach(el => io.observe(el));
  }

  // Once someone uses a control, it stays the way they left it.
  const touched = el => { const s = el.closest('[data-scene]'); if (s) { s.dataset.touched = 1; finish(s); if (s.dataset.scene === 'limits') setCount(spent, 860); } };
  $$('.switch').forEach(b => b.addEventListener('click', () => { touched(b); setSwitch(b, b.getAttribute('aria-checked') !== 'true'); }));
  $$('[data-login]').forEach(b => b.addEventListener('click', () => { touched(b); setLogin(b.dataset.login); }));

  /* ---------- Watch Your Money Move: the section holds still while the cards slide ----------
     The browser scrolls the page as normal. The section is made taller by the row's travel distance,
     its content sticks to the top of the screen, and the row follows the scroll position.
     No pinning on a screen too short for the section, or with reduced motion: the row stays a swipe row. */
  const moments = $('.moments'), pin = $('.moments__pin'), row = $('.moments__row');
  let travel = 0, queued = false;
  const slide = () => {
    queued = false;
    if (!travel) return;
    const p = Math.min(1, Math.max(0, -moments.getBoundingClientRect().top / travel));
    row.style.transform = `translate3d(${(-p * travel).toFixed(1)}px,0,0)`;
  };
  const measure = () => {
    // Measure unpinned. The section keeps its old height meanwhile, so the page does not get shorter and jump.
    moments.classList.remove('is-pinned');
    row.style.transform = '';
    const distance = row.scrollWidth - row.clientWidth, natural = pin.offsetHeight;
    moments.classList.add('is-pinned');
    const screen = pin.offsetHeight;
    if (natural > screen || distance <= 0) {
      moments.classList.remove('is-pinned');
      moments.style.height = '';
      travel = 0;
      return;
    }
    travel = distance;
    moments.style.height = `${screen + distance}px`;
    slide();
  };
  if (!reduced) {
    let lastW = innerWidth, lastH = innerHeight;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(slide); } }, { passive: true });
    addEventListener('resize', () => {
      // Phone browsers change the height a little when the address bar hides. That is not worth measuring again.
      if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return slide();
      lastW = innerWidth; lastH = innerHeight;
      measure();
    });
    measure();
    if (document.fonts) document.fonts.ready.then(measure);
  }
}
