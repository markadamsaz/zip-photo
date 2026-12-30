// Every model on OpenRouter: search it, click one. Shared by Zip Check and Zip Talk (keep both copies the same).
// modelList({ load, current, choose }): load() gives OpenRouter's raw list, choose(id) saves the pick.
self.modelList = ({ load, current, choose, picked, kind = 'text' }) => {
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
  const cost = (p) => (p < 0 ? 'Price varies' : p ? `$${p < 0.01 ? p.toFixed(3) : p.toFixed(2)} per 1M tokens` : 'Free');
  const find = el('input', { type: 'search', placeholder: 'Search every model', ariaLabel: 'Search every model', autocomplete: 'off', spellcheck: false });
  find.dataset.zipCheck = 'false'; // a search box, not writing to check
  const rows = el('div', { className: 'rows' }), said = el('p', { className: 'said' });
  const box = el('div', { className: 'models' }, find, rows, said);
  let list = [], now = '', first = '', busy = false;
  const say = (t, bad) => { said.textContent = t; said.classList.toggle('bad', !!bad); said.setAttribute('role', bad ? 'alert' : 'status'); };
  const tidy = (m) => ({
    id: m.id, name: m.name || m.id, created: m.created || 0,
    // Speech models are priced by length, not tokens, so only "Free" is safe to show for them.
    note: kind === 'text' ? cost(Number(m.pricing?.prompt || 0) * 1e6) : /:free$/.test(m.id) ? 'Free' : '',
  });
  const usable = (m) => m && m.id && !/:batch$/.test(m.id) && (kind !== 'text' || (m.architecture?.output_modalities || ['text']).includes('text'));
  function fill() {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = list.filter((m) => words.every((w) => `${m.name} ${m.id} ${m.note}`.toLowerCase().includes(w)));
    rows.replaceChildren(...hits.map((m) => {
      const b = el('button', { type: 'button', disabled: busy, onclick: () => pick(m) },
        el('span', {}, el('b', { textContent: m.name }), el('small', { textContent: [m.note, m.id].filter(Boolean).join(' · ') })),
        m.id === now && el('em', { textContent: 'In use' }));
      b.setAttribute('aria-pressed', String(m.id === now));
      return b;
    }));
    if (!hits.length && list.length) rows.replaceChildren(el('p', { textContent: 'No model has that name.' }));
  }
  async function pick(m) {
    if (busy || m.id === now) return;
    busy = true;
    try { await choose(m.id); now = m.id; say(`Now using ${m.name}.`); picked?.(m); } catch (e) { say(e.message || 'That did not save. Try again.', true); }
    busy = false;
    const top = rows.scrollTop; fill(); rows.scrollTop = top;
  }
  async function start() {
    say('Getting the list');
    try {
      now = first = await current();
      const got = (await load()).filter(usable).map(tidy);
      if (!got.length) throw new Error();
      if (first && !got.some((m) => m.id === first)) got.push({ id: first, name: first, created: 0, note: '' });
      list = got.sort((a, b) => (b.id === first) - (a.id === first) || b.created - a.created);
      say(`${list.length} models`); fill();
    } catch {
      say("Couldn't get the list. Check your internet.", true);
      rows.replaceChildren(el('button', { type: 'button', textContent: 'Try again', onclick: start }));
    }
  }
  find.addEventListener('input', () => { fill(); rows.scrollTop = 0; });
  start();
  return box;
};
