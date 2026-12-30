// First launch, the same as Zip Line's and DotBot's: a blue screen, one white dot, then Zip, who shows how the app works.
// From Zip Check and Zip Talk. Each app brings its own steps.js, which calls Intro.start().
// Added here, and safe for any app: start({ at, still, moved }), and steps with locked(), disabled() and proceed().
// locked: nobody gets past that step, not even with Skip, until it returns false (the terms).
self.Intro = (() => {
  const el = (tag, props = {}, ...kids) => { const { cls, ...rest } = props, n = Object.assign(document.createElement(tag), rest); if (cls) n.className = cls; n.append(...kids.flat().filter((k) => k != null && k !== false)); return n; };
  const svg = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', d); s.append(p); return s; };
  const CHECK = 'M5 12.5l4.5 4.5L19 7.5', LOCK = 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z';
  const still = { matches: matchMedia('(prefers-reduced-motion: reduce)').matches };
  const animate = (n, frames, o) => n.animate(frames, { fill: 'both', ...o, duration: still.matches ? 0 : o.duration, delay: still.matches ? 0 : o.delay || 0 }).finished.catch(() => {});
  const wait = (ms) => new Promise((r) => setTimeout(r, still.matches ? 0 : ms));

  // Zip. Every clip starts and ends on the same pose, so any clip can follow any other.
  // frames, then where the clip sits on a 720 x 720 square: x, y, width, height
  const CLIPS = { hop: [35, 216, 288, 328, 336], big_jump: [53, 184, 168, 376, 456], idle: [63, 208, 336, 288, 280], look_around: [63, 208, 320, 312, 304], key: [79, 208, 280, 352, 344], wave: [53, 200, 304, 304, 312] };
  const canvas = el('canvas', { width: 720, height: 720, cls: 'zip' }), ctx = canvas.getContext('2d');
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Zip');
  const sheets = {};
  const sheet = (n) => sheets[n] || (sheets[n] = (() => { const i = new Image(); i.src = `zip/${n}.webp`; return i.decode().then(() => i, () => null); })());
  let playing = 0;
  async function zip(name) { // plays once, then he rests with a slow breath
    const mine = ++playing, img = await sheet(name);
    if (!img || mine !== playing) return;
    const [count, x, y, w, h] = CLIPS[name], began = performance.now();
    const tick = (t) => {
      if (mine !== playing) return;
      const f = still.matches ? 0 : Math.floor(Math.max(0, t - began) / 1000 * (name === 'idle' ? 22 : 32));
      if (f >= count) return void zip('idle');
      ctx.clearRect(0, 0, 720, 720);
      ctx.drawImage(img, (f % 8) * w * .75, Math.floor(f / 8) * h * .75, w * .75, h * .75, x, y, w, h);
      if (!still.matches) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  let box, steps, finished, moved, at = 0, moving = false;
  const $ = (s) => box.querySelector(s);
  const val = (v) => (typeof v === 'function' ? v() : v);
  function draw(settled = true) { // settled: same step again, so nothing flies in a second time
    const s = steps[at], title = val(s.title), next = val(s.next ?? 'Next');
    box.dataset.step = s.id; box.classList.toggle('hero', !at); box.classList.toggle('settled', settled);
    $('h1').replaceChildren(...title.split(' ').flatMap((w, i) => { const n = el('span', { textContent: w }); n.style.setProperty('--i', i); return i ? [' ', n] : [n]; }));
    $('.copy p').textContent = val(s.text) || '';
    $('.cards').replaceChildren(...[s.card ? s.card() : []].flat().filter(Boolean));
    $('.next').textContent = next || val(s.later); $('.next').classList.toggle('quiet', !next); $('.next').disabled = !!val(s.disabled);
    $('.back').hidden = !at; $('.skip').hidden = at === steps.length - 1 || !!s.locked?.();
    const shown = steps.filter((x) => x === s || !x.absent?.());
    $('.dots').replaceChildren(...shown.map((x) => el('i', { cls: x === s ? 'on' : '' })));
    $('.dots').setAttribute('aria-label', `Step ${shown.indexOf(s) + 1} of ${shown.length}`);
  }
  // A step with absent() true is left out: no dot, and Next and Back pass over it.
  const pass = (to, way) => { while (steps[to]?.absent?.()) to += way; return to; };
  const gate = () => steps.findIndex((s) => s.locked?.());
  async function go(to) {
    if (moving || to < 0) return;
    if (to > at && val(steps[at].disabled)) return; // the box is not checked: no way forward, and nothing is agreed to
    if (to > at && steps[at].proceed) {
      moving = true;
      try { await steps[at].proceed(); } catch { moving = false; return; }
      moving = false;
    }
    to = pass(to, to < at ? -1 : 1);
    const lock = gate();
    if (lock >= 0 && to > lock) to = lock;
    if (to === at) return;
    if (to >= steps.length) return finish();
    moving = true;
    steps[at].leave?.();
    const slot = $('.slot');
    await animate(slot, [{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: .35 }, { transform: 'scale(0)' }], { duration: 240, easing: 'ease-in' });
    at = to; draw(false); $('.scene').scrollTop = 0; zip(steps[at].move);
    await animate(slot, [{ transform: 'scale(0)' }, { transform: 'scale(1.1)', offset: .6 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    moving = false;
    moved?.(steps[at].id);
    steps[at].enter?.();
  }
  async function finish() {
    if (moving) return;
    if (gate() >= 0) return go(gate());
    moving = true;
    steps[at].leave?.();
    box.classList.add('leaving');
    await animate($('.slot'), [{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 220, easing: 'ease-in' });
    // The scene cuts off anything past its edges, so a copy of the disc grows over the whole window, out to the farthest corner.
    const disc = $('.disc').getBoundingClientRect(), all = box.getBoundingClientRect();
    const x = disc.left - all.left + disc.width / 2, y = disc.top - all.top + disc.height / 2;
    const reach = Math.hypot(Math.max(x, all.width - x), Math.max(y, all.height - y));
    const cover = el('span', { cls: 'cover' });
    Object.assign(cover.style, { left: `${x - disc.width / 2}px`, top: `${y - disc.height / 2}px`, width: `${disc.width}px`, height: `${disc.height}px` });
    box.append(cover);
    await animate(cover, [{ transform: 'scale(1)' }, { transform: `scale(${(reach / (disc.width / 2)) * 1.03})` }], { duration: 520, easing: 'cubic-bezier(.6,0,.8,.6)' });
    box.style.background = '#fff';
    finished();
  }
  async function start(options) {
    steps = options.steps; finished = options.finish; moved = options.moved;
    if (options.still) still.matches = true;
    at = Math.max(0, steps.findIndex((s) => s.id === options.at));
    const lock = gate(); if (lock >= 0 && at > lock) at = lock;
    box = el('section', { id: 'intro', cls: 'opening' },
      el('button', { cls: 'skip', type: 'button', textContent: 'Skip', onclick: finish }),
      el('div', { cls: 'scene' }, el('div', { cls: 'stage' }, el('span', { cls: 'disc' }), el('div', { cls: 'slot' }, canvas)),
        el('div', { cls: 'side' }, el('div', { cls: 'copy' }, el('h1'), el('p')), el('div', { cls: 'cards' }))),
      el('footer', {}, el('button', { cls: 'back', type: 'button', textContent: 'Back', onclick: () => go(at - 1) }), el('div', { cls: 'dots' }), el('button', { cls: 'next', type: 'button', onclick: () => go(at + 1) })));
    $('.dots').setAttribute('role', 'img'); $('.copy').setAttribute('aria-live', 'polite');
    document.body.append(box);
    draw(false);
    Object.keys(CLIPS).forEach(sheet);
    const disc = $('.disc'), slot = $('.slot');
    slot.style.transform = 'scale(0)'; moving = true;
    // One white dot drops in, bounces, and opens up into Zip's stage.
    await animate(disc, [
      { transform: 'translateY(-70vh) scale(.07)', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(0) scale(.07)', offset: .4 },
      { transform: 'translateY(0) scale(.095,.045)', offset: .46, easing: 'ease-out' }, { transform: 'translateY(-90px) scale(.07)', offset: .66, easing: 'ease-in' },
      { transform: 'translateY(0) scale(.07)', offset: .86 }, { transform: 'translateY(0) scale(.09,.05)', offset: .92 }, { transform: 'translateY(0) scale(.07)' }], { duration: 1500, delay: 350 });
    await animate(disc, [{ transform: 'scale(.07)' }, { transform: 'scale(1.1)', offset: .6 }, { transform: 'scale(1)' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.3,1)' });
    zip(steps[at].move);
    await animate(slot, [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: .6 }, { transform: 'scale(1)' }], { duration: 460, easing: 'ease-out' });
    await wait(500);
    box.classList.remove('opening'); moving = false;
    steps[at].enter?.();
    $('.next').focus({ preventScroll: true });
  }

  // ---- pieces the steps are made of
  const know = (list) => el('ul', { cls: 'know' }, list.map((t) => el('li', {}, svg(CHECK), el('span', { textContent: t }))));
  const connected = (label, ...more) => el('div', { cls: 'card yes' }, el('div', { cls: 'pill' }, svg(CHECK), label), ...more);
  const link = (label, act) => el('button', { cls: 'link', type: 'button', textContent: label, onclick: act });

  // Where to get an OpenRouter key, and the one box it goes in. b: { has(), save(key), open(url) }
  function keyStep(app, b) {
    let trouble = '', working = false, again = false;
    const done = () => b.has() && !again;
    async function send(input) {
      const key = input.value.trim();
      if (!key) return input.focus();
      input.value = ''; trouble = ''; working = true; draw();
      try { await b.save(key); working = false; again = false; draw(); zip('big_jump'); }
      catch (e) { working = false; trouble = e.message; draw(); }
    }
    return {
      id: 'brain', move: 'key', title: () => (done() ? 'Zip has a brain' : 'Give Zip a brain'),
      text: () => (done() ? 'Next, pick the AI model he uses.' : `${app} thinks with AI from OpenRouter: one account, hundreds of models. Your key is like a password that connects it.`),
      next: () => (done() ? 'Next' : ''), later: 'Do this later', leave: () => { trouble = ''; again = false; },
      card() {
        if (done()) return [connected('OpenRouter is connected', el('p', { textContent: `Your key is saved in ${app} on this computer.` }), link('Use a different key', () => { again = true; draw(); }))];
        const input = el('input', { type: 'password', autocomplete: 'off', spellcheck: false, placeholder: 'Paste your key (sk-or-...)', ariaLabel: 'Your OpenRouter key' });
        return [el('div', { cls: 'card' },
          el('ol', {}, ['Click the button below and sign up. A Google or GitHub login works.', `Click Create key. Name it ${app} and give it a credit limit, like $5.`, 'Copy the key, come back here and paste it.'].map((t) => el('li', {}, el('span', { textContent: t })))),
          el('button', { cls: 'go', type: 'button', textContent: 'Get my OpenRouter key', onclick: () => b.open('https://openrouter.ai/keys') }),
          el('form', { cls: 'secret', onsubmit: (e) => { e.preventDefault(); send(input); } }, el('div', { cls: 'field' }, svg(LOCK), input), el('button', { cls: 'go small', type: 'submit', disabled: working, textContent: working ? 'Checking' : 'Connect' })),
          trouble && el('p', { cls: 'trouble', role: 'alert', textContent: trouble }),
          el('p', { cls: 'fine' }, 'OpenRouter bills you for what you use. ', link('Add credit', () => b.open('https://openrouter.ai/settings/credits')), ' or pick a model marked Free.'))];
      },
    };
  }
  return { start, el, svg, know, connected, link, keyStep, zip, redraw: () => box && !moving && draw(), go, get step() { return steps?.[at]?.id; }, goTo: (id) => go(steps.findIndex((s) => s.id === id)) };
})();
