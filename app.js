// Club-Seite „King of 26“: zeigt den Stand aus data.json (lädt die Erweiterung hoch). Nur lesen, keine Eingaben.
(() => {
  const $ = (s) => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return e; };
  const fmtDate = (t) => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const fmtAvg = (v) => (v === null || v === undefined ? '–' : Number(v).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
  const fmtMoney = (v) => `${Number(v || 0).toLocaleString('de-DE', { maximumFractionDigits: 0 })} €`;
  const medal = (i) => ['🥇', '🥈', '🥉'][i] || `${i + 1}.`;
  const broImg = (svg) => (svg && svg.startsWith('<svg') ? el('img', { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, alt: '' }) : null);

  let D = null, tab = localStorage.getItem('tab') || 'season', seasonIdx = 0;

  function table(head, rows, opts = {}) {
    const t = el('table');
    t.append(el('thead', {}, el('tr', {}, ...head.map((h) => el('th', { textContent: h })))));
    const tb = el('tbody');
    rows.forEach((r, i) => {
      const tr = el('tr', { className: (i === 0 && !opts.noTop ? 'top ' : '') + (r.cls || '') });
      r.cells.forEach((c, j) => tr.append(el('td', { textContent: String(c), className: j === 1 ? 'n' : (j === opts.big ? 'big' : '') })));
      tb.append(tr);
    });
    t.append(tb);
    return t;
  }
  const empty = (t) => el('p', { className: 'empty', textContent: t });
  const S = () => D.seasons[seasonIdx] || D.seasons[0];

  // ---------- Reiter ----------
  const TABS = [
    { id: 'season', icon: '👑', label: 'Saison', show: () => true, season: true, render: renderSeason },
    { id: 'evening', icon: '🍻', label: 'Abend', show: () => !!D.evening, render: renderEvening },
    { id: 'liga', icon: '🎯', label: 'Liga', show: () => !!D.seasons[0].liga, season: true, render: renderLiga },
    { id: 'money', icon: '💰', label: 'Preisgeld', show: () => !!D.seasons[0].money, season: true, render: renderMoney },
    { id: 'stats', icon: '📊', label: 'Statistik', show: () => !!D.seasons[0].stats, season: true, render: renderStats },
    { id: 'records', icon: '🏆', label: 'Rekorde', show: () => !!(D.records || D.badges), render: renderRecords },
  ];

  function renderSeason() {
    const s = S(), out = [];
    const king = s.board[0];
    const bro = D.bros && s.live && king ? D.bros.find((b) => b.n === king.n) : null;
    if (king) {
      out.push(el('div', { className: 'king' },
        el('div', { className: 'crown', textContent: '👑' }),
        el('div', { className: 'label', textContent: s.live ? 'SPITZE DER SAISON' : 'SAISON-KING' }),
        el('div', { className: 'name', textContent: king.n }),
        el('div', { className: 'sub', textContent: `${king.c} × 26${king.w ? ` · ${king.w} × Abendsieg` : ''}` }),
        bro ? broImg(bro.svg) : null));
    } else out.push(empty('In dieser Saison noch keine 26. 🤷'));
    out.push(el('div', { className: 'facts' },
      el('div', {}, el('b', { textContent: s.evenings }), el('span', { textContent: s.evenings === 1 ? 'Abend' : 'Abende' })),
      el('div', {}, el('b', { textContent: s.total26 }), el('span', { textContent: '26er' })),
      el('div', {}, el('b', { textContent: s.board.length }), el('span', { textContent: 'Spieler' }))));
    if (s.board.length) {
      out.push(el('h2', { textContent: '👑 King of 26 ' }, el('small', { textContent: '26er · Abendsiege' })));
      out.push(table(['#', 'Spieler', '👑', '26er'], s.board.map((r, i) => ({ cells: [medal(i), r.n, r.w || '', r.c] })), { big: 3 }));
    }
    if (D.bros && D.bros.length && s.live) {
      out.push(el('h2', { textContent: '🧔 Bart-Parade' }));
      out.push(el('div', { className: 'parade' }, ...D.bros.map((b) => el('figure', {}, broImg(b.svg),
        el('figcaption', { textContent: b.n }, el('small', { textContent: BEARDS[b.lv] || '' }))))));
    }
    if (s.awards && s.awards.length) {
      out.push(el('h2', { textContent: '🏅 Saison-Awards' }));
      out.push(el('div', { className: 'cards' }, ...s.awards.map((a) => el('div', { className: 'card' },
        el('div', { className: 't', textContent: `${a.e} ${a.t}` }), el('div', { className: 'v', textContent: a.n }), el('div', { className: 'd', textContent: a.v })))));
    }
    if (s.shame && s.shame.length) {
      out.push(el('h2', { textContent: '💩 Wall of Shame' }));
      out.push(table(['#', 'Spieler', 'Einträge'], s.shame.slice(0, 10).map((r, i) => ({ cells: [i + 1, r.n, r.c] })), { noTop: true }));
    }
    return out;
  }
  const BEARDS = ['glatt rasiert', 'Dreitagebart', 'Schnauzer', 'Kinnbart', 'Vollbart', 'Rauschebart', 'Zauberer-Bart'];

  function renderEvening() {
    const e = D.evening, out = [];
    out.push(el('p', { className: 'muted', textContent: `${e.live ? 'Laufender Abend' : 'Letzter Abend'} · ${new Date(e.at).toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}` }));
    const king = e.board[0];
    if (king) out.push(el('div', { className: 'king' }, el('div', { className: 'crown', textContent: '👑' }),
      el('div', { className: 'label', textContent: e.live ? 'KING OF 26 (BISHER)' : 'KING OF 26' }),
      el('div', { className: 'name', textContent: king.n }), el('div', { className: 'sub', textContent: `${king.c} × 26` })));
    else out.push(empty('Keine einzige 26 an diesem Abend. 🤷'));
    if (e.board.length > 1) out.push(table(['#', 'Spieler', '26er'], e.board.map((r, i) => ({ cells: [medal(i), r.n, r.c] })), { big: 2 }));
    if (e.liga && e.liga.length) {
      out.push(el('h2', { textContent: '🎯 Liga an diesem Abend' }));
      out.push(table(['#', 'Spieler', 'S–N', 'Legs'], e.liga.map((r, i) => ({ cells: [i + 1, r.n, `${r.w}–${r.l}`, `${r.lw}:${r.ll}`] })), { big: 3 }));
    }
    if (e.shame && e.shame.length) {
      out.push(el('h2', { textContent: '💩 Wall of Shame' }));
      out.push(table(['#', 'Spieler', 'Einträge'], e.shame.map((r, i) => ({ cells: [i + 1, r.n, r.c] })), { noTop: true }));
    }
    return out;
  }

  function renderLiga() {
    const l = S().liga || [];
    if (!l.length) return [empty('In dieser Saison noch keine Liga-Spiele.')];
    return [el('h2', { textContent: '🎯 Liga-Tabelle ' }, el('small', { textContent: 'Spiele · Siege–Niederlagen · Legs' })),
      table(['#', 'Spieler', 'Sp', 'S–N', 'Legs'], l.map((r, i) => ({ cells: [medal(i), r.n, r.p, `${r.w}–${r.l}`, `${r.lw}:${r.ll}`] })), { big: 4 })];
  }

  function renderMoney() {
    const m = S().money || [];
    if (!m.length) return [empty('Noch kein Preisgeld in dieser Saison.')];
    return [el('h2', { textContent: '💰 Preisgeld-Rangliste ' }, el('small', { textContent: 'fiktiv · 🎭 = erfundene Profis' })),
      table(['#', 'Spieler', 'Siege', 'Preisgeld'], m.map((r, i) => ({ cls: r.g ? 'ghost' : '', cells: [i + 1, r.g ? `🎭 ${r.n}` : r.n, (r.w || 0) + (r.tw || 0) || '', fmtMoney(r.t)] })), { big: 3, noTop: true })];
  }

  function renderStats() {
    const st = S().stats || [];
    if (!st.length) return [empty('Noch keine Statistik in dieser Saison.')];
    return [el('h2', { textContent: '📊 Statistik ' }, el('small', { textContent: '3-Dart-Average' })),
      table(['#', 'Spieler', 'Ø', '180', '140+', 'Finish'], st.map((r, i) => ({ cells: [i + 1, r.n, fmtAvg(r.avg), r.n180 || '', r.n140 || '', r.hi || ''] })), { big: 2 }),
      el('p', { className: 'muted', textContent: 'Ø = Punkte pro 3 Darts · 140+ = Aufnahmen ab 140 · Finish = höchstes Checkout' })];
  }

  function renderRecords() {
    const out = [];
    if (D.records && D.records.length) {
      out.push(el('h2', { textContent: '🏆 Club-Rekorde' }));
      out.push(el('div', { className: 'list' }, ...D.records.map((r) => el('div', { className: 'card' }, el('div', { className: 'e', textContent: r.e }),
        el('div', {}, el('div', { className: 't', textContent: r.t }), el('div', { className: 'v', textContent: `${r.v} · ${r.h}` }), el('div', { className: 'd', textContent: r.d }))))));
    }
    if (D.badges && D.badges.length) {
      out.push(el('h2', { textContent: '🎖️ Abzeichen' }));
      out.push(el('div', { className: 'list' }, ...D.badges.map((b) => el('div', { className: 'card' },
        el('div', {}, el('div', { className: 'v', textContent: b.n }), el('div', { className: 'd', textContent: b.b.join(' · ') }))))));
    }
    return out.length ? out : [empty('Noch keine Rekorde.')];
  }

  // ---------- Aufbau ----------
  function draw() {
    const visible = TABS.filter((t) => t.show());
    if (!visible.some((t) => t.id === tab)) tab = 'season';
    const cur = visible.find((t) => t.id === tab);
    $('#tabs').replaceChildren(...visible.map((t) => {
      const b = el('button', { className: t.id === tab ? 'active' : '' }, el('span', { textContent: t.icon }), t.label);
      b.onclick = () => { tab = t.id; localStorage.setItem('tab', tab); draw(); window.scrollTo(0, 0); };
      return b;
    }));
    $('#seasonbar').hidden = !cur.season || D.seasons.length < 2;
    $('#main').replaceChildren(...cur.render(), el('footer', { textContent: `${D.club} · King of 26 · Stand ${new Date(D.updatedAt).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}` }));
  }

  async function load() {
    const src = new URLSearchParams(location.search).get('data') || 'data.json';
    try {
      const res = await fetch(`${src}${src.includes('?') ? '&' : '?'}t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      D = await res.json();
    } catch {
      $('#main').replaceChildren(empty('Der Stand konnte nicht geladen werden. Bitte später noch einmal versuchen.'));
      return;
    }
    $('#updated').textContent = `${D.club} · Stand ${new Date(D.updatedAt).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })} Uhr`;
    $('#season').replaceChildren(...D.seasons.map((s, i) => el('option', { value: String(i),
      textContent: `${s.name}${s.live ? ' (läuft)' : ''}${s.from ? ` · ${fmtDate(s.from)} – ${s.to ? fmtDate(s.to) : 'heute'}` : ''}` })));
    seasonIdx = Math.min(seasonIdx, D.seasons.length - 1);
    $('#season').value = String(seasonIdx);
    draw();
  }
  $('#season').addEventListener('change', (e) => { seasonIdx = Number(e.target.value) || 0; draw(); });
  $('#reload').onclick = load;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && D) load(); });
  load();
})();
