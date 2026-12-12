/* Painel de números (/dados/): lê os arquivos que a automação diária grava em ../data/ (YouTube, GitHub e visitas) e desenha cada bloco.
   Um bloco sem arquivo (ou com erro) simplesmente não aparece. O idioma é o mesmo escolhido no site (localStorage 'lang'). */
(() => {
  const LANGS = ['pt-BR', 'pt-PT', 'en', 'es'];
  const T = {
    'pt-BR': {
      title: 'Painel de números | Gustavo Rocha', back: 'Voltar ao site', lang: 'Idioma', eye: 'Painel', h1: 'Meus números, atualizados todo dia',
      lede: 'Esta página se atualiza sozinha uma vez por dia, com dados do canal no YouTube, da atividade no GitHub e das visitas ao site.',
      src: 'Fontes: YouTube Data API, GitHub e GoatCounter. Nada aqui identifica quem visita o site.',
      upd: 'Atualizado em {d}', table: 'Ver tabela', total: 'Total', empty: 'Os números ainda não foram carregados. Volte mais tarde.',
      yt: 'YouTube', ytTotal: 'visualizações no canal', ytVideos: 'vídeos', ytShorts: 'shorts', views: '{n} visualizações', view1: '1 visualização',
      ytTop: 'Mais vistos', ytTopV: 'Vídeo', ytTopS: 'Short', ytLatest: 'Vídeos mais recentes', ytLatestNote: 'visualizações',
      gh: 'GitHub', ghTotal: 'contribuições em 12 meses', ghDays: 'dias com contribuição', ghStreak: 'maior sequência de dias', ghRepos: 'repositórios públicos',
      stars: '{n} estrelas', star1: '1 estrela', days: '{n} dias', day1: '1 dia',
      ghWeeks: 'Contribuições por semana', week: 'Semana', weekOf: 'semana de {d}', c1: '1 contribuição', cN: '{n} contribuições',
      ghLangs: 'Linguagens nos repositórios', ghLangNote: 'por volume de código', ghRecent: 'Atualizados recentemente', pushed: 'atualizado em {d}',
      vis: 'Visitas ao site', visTotal: 'visitas desde dez/2026', vis30: 'nos últimos 30 dias', visCountries: 'países', visDays: 'Visitas por dia, últimos 30 dias', visC: 'Países',
      v1: '1 visita', vN: '{n} visitas', day: 'Dia',
    },
    'pt-PT': {
      title: 'Painel de números | Gustavo Rocha', back: 'Voltar ao site', lang: 'Idioma', eye: 'Painel', h1: 'Os meus números, atualizados todos os dias',
      lede: 'Esta página atualiza-se sozinha uma vez por dia, com dados do canal no YouTube, da atividade no GitHub e das visitas ao site.',
      src: 'Fontes: YouTube Data API, GitHub e GoatCounter. Nada aqui identifica quem visita o site.',
      upd: 'Atualizado a {d}', table: 'Ver tabela', total: 'Total', empty: 'Os números ainda não foram carregados. Volte mais tarde.',
      yt: 'YouTube', ytTotal: 'visualizações no canal', ytVideos: 'vídeos', ytShorts: 'shorts', views: '{n} visualizações', view1: '1 visualização',
      ytTop: 'Mais vistos', ytTopV: 'Vídeo', ytTopS: 'Short', ytLatest: 'Vídeos mais recentes', ytLatestNote: 'visualizações',
      gh: 'GitHub', ghTotal: 'contribuições em 12 meses', ghDays: 'dias com contribuições', ghStreak: 'maior sequência de dias', ghRepos: 'repositórios públicos',
      stars: '{n} estrelas', star1: '1 estrela', days: '{n} dias', day1: '1 dia',
      ghWeeks: 'Contribuições por semana', week: 'Semana', weekOf: 'semana de {d}', c1: '1 contribuição', cN: '{n} contribuições',
      ghLangs: 'Linguagens nos repositórios', ghLangNote: 'por volume de código', ghRecent: 'Atualizados recentemente', pushed: 'atualizado a {d}',
      vis: 'Visitas ao site', visTotal: 'visitas desde dez/2026', vis30: 'nos últimos 30 dias', visCountries: 'países', visDays: 'Visitas por dia, últimos 30 dias', visC: 'Países',
      v1: '1 visita', vN: '{n} visitas', day: 'Dia',
    },
    en: {
      title: 'Stats dashboard | Gustavo Rocha', back: 'Back to site', lang: 'Language', eye: 'Dashboard', h1: 'My numbers, updated every day',
      lede: 'This page updates itself once a day with data from my YouTube channel, my GitHub activity and visits to this site.',
      src: 'Sources: YouTube Data API, GitHub and GoatCounter. Nothing here identifies who visits the site.',
      upd: 'Updated {d}', table: 'Show table', total: 'Total', empty: "The numbers haven't loaded yet. Check back later.",
      yt: 'YouTube', ytTotal: 'channel views', ytVideos: 'videos', ytShorts: 'shorts', views: '{n} views', view1: '1 view',
      ytTop: 'Most viewed', ytTopV: 'Video', ytTopS: 'Short', ytLatest: 'Latest videos', ytLatestNote: 'views',
      gh: 'GitHub', ghTotal: 'contributions in 12 months', ghDays: 'days with contributions', ghStreak: 'longest streak', ghRepos: 'public repositories',
      stars: '{n} stars', star1: '1 star', days: '{n} days', day1: '1 day',
      ghWeeks: 'Contributions per week', week: 'Week', weekOf: 'week of {d}', c1: '1 contribution', cN: '{n} contributions',
      ghLangs: 'Languages across repositories', ghLangNote: 'by amount of code', ghRecent: 'Recently updated', pushed: 'updated {d}',
      vis: 'Site visits', visTotal: 'visits since Dec 2026', vis30: 'in the last 30 days', visCountries: 'countries', visDays: 'Visits per day, last 30 days', visC: 'Countries',
      v1: '1 visit', vN: '{n} visits', day: 'Day',
    },
    es: {
      title: 'Panel de números | Gustavo Rocha', back: 'Volver al sitio', lang: 'Idioma', eye: 'Panel', h1: 'Mis números, actualizados cada día',
      lede: 'Esta página se actualiza sola una vez al día, con datos del canal de YouTube, la actividad en GitHub y las visitas al sitio.',
      src: 'Fuentes: YouTube Data API, GitHub y GoatCounter. Nada aquí identifica a quien visita el sitio.',
      upd: 'Actualizado el {d}', table: 'Ver tabla', total: 'Total', empty: 'Los números aún no se han cargado. Vuelve más tarde.',
      yt: 'YouTube', ytTotal: 'visualizaciones del canal', ytVideos: 'vídeos', ytShorts: 'shorts', views: '{n} visualizaciones', view1: '1 visualización',
      ytTop: 'Más vistos', ytTopV: 'Vídeo', ytTopS: 'Short', ytLatest: 'Vídeos más recientes', ytLatestNote: 'visualizaciones',
      gh: 'GitHub', ghTotal: 'contribuciones en 12 meses', ghDays: 'días con contribuciones', ghStreak: 'racha más larga', ghRepos: 'repositorios públicos',
      stars: '{n} estrellas', star1: '1 estrella', days: '{n} días', day1: '1 día',
      ghWeeks: 'Contribuciones por semana', week: 'Semana', weekOf: 'semana del {d}', c1: '1 contribución', cN: '{n} contribuciones',
      ghLangs: 'Lenguajes en los repositorios', ghLangNote: 'por volumen de código', ghRecent: 'Actualizados recientemente', pushed: 'actualizado el {d}',
      vis: 'Visitas al sitio', visTotal: 'visitas desde dic/2026', vis30: 'en los últimos 30 días', visCountries: 'países', visDays: 'Visitas por día, últimos 30 días', visC: 'Países',
      v1: '1 visita', vN: '{n} visitas', day: 'Día',
    },
  };

  let lang = 'pt-BR';
  try {
    const sv = localStorage.getItem('lang');
    if (LANGS.includes(sv)) lang = sv;
    else { const n = (navigator.language || '').toLowerCase(); if (n === 'pt-pt') lang = 'pt-PT'; else if (n.startsWith('es')) lang = 'es'; else if (n.startsWith('en')) lang = 'en'; }
  } catch (e) {}

  const box = document.getElementById('d-sections'), jump = document.querySelector('.d-jump');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const D = {};
  let loaded = false;
  let t = T[lang];
  const nf = (n) => (+n || 0).toLocaleString(lang);
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const plural = (n, one, many) => (+n === 1 ? one : fill(many, { n: nf(n) }));
  const date = (iso, o) => new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...o }).format(new Date(iso.length === 10 ? iso + 'T00:00:00Z' : iso));
  const dShort = (iso) => date(iso, { day: 'numeric', month: 'short' });
  const dLong = (iso) => date(iso, { day: 'numeric', month: 'short', year: 'numeric' });
  const stamp = (iso) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).format(new Date(iso));
  const okId = (id) => /^[\w-]{6,20}$/.test(id || '');

  /* ---------- peças ---------- */
  const tiles = (list) => `<div class="d-tiles${list.length % 2 ? ' odd' : ''}" style="--n:${list.length}">${list.map(([v, l, s]) => `<div class="d-tile"><b>${v}</b><span>${esc(l)}</span>${s ? `<small>${esc(s)}</small>` : ''}</div>`).join('')}</div>`;
  const bars = (rows) => {
    const max = Math.max(1, ...rows.map((r) => r.w));
    return `<ul class="d-bars">${rows.map((r) => `<li>${r.href ? `<a class="n" href="${esc(r.href)}" target="_blank" rel="noopener">${esc(r.name)}</a>` : `<span class="n">${esc(r.name)}</span>`}<span class="v">${esc(r.label)}</span><i style="width:${((r.w / max) * 100).toFixed(1)}%"></i></li>`).join('')}</ul>`;
  };
  const sec = (id, title, updated, body) => {
    jump.insertAdjacentHTML('beforeend', `<a href="#${id}">${esc(title)}</a>`);
    return `<section class="d-sec" id="${id}" aria-labelledby="${id}-h"><div class="d-sh"><h2 id="${id}-h">${esc(title)}</h2>${updated ? `<p class="d-upd">${esc(fill(t.upd, { d: stamp(updated) }))}</p>` : ''}</div>${body}</section>`;
  };
  const card = (title, inner, note) => `<div class="d-card"><h3>${esc(title)}${note ? ` <small>· ${esc(note)}</small>` : ''}</h3>${inner}</div>`;

  /* ---------- gráfico de colunas: uma cor, dica ao passar o mouse, tocar ou usar as setas, e tabela opcional ---------- */
  const charts = [];
  const nice = (m) => { if (m <= 0) return 1; const p = 10 ** Math.floor(Math.log10(m)); for (const f of [1, 2, 2.5, 5, 10]) if (f * p >= m) return f * p; return 10 * p; };
  const colSlot = (id) => `<div class="d-chart" data-chart="${id}"></div>`;
  const column = (el, c) => {
    // c: { rows:[{n, axis, tip, sub, col}], label, colHead, tick(n) }
    el.innerHTML = `<div class="d-plot"><svg role="img" tabindex="0" aria-label="${esc(c.label)}"></svg><div class="d-tip" aria-hidden="true"><b></b><span></span></div></div>`
      + `<details class="d-tbl"><summary>${esc(t.table)}</summary><div class="scroll"><table><thead><tr><th>${esc(c.colHead)}</th><th>${esc(t.total)}</th></tr></thead><tbody>`
      + c.rows.map((r) => `<tr><td>${esc(r.col)}</td><td>${esc(r.tip)}</td></tr>`).join('') + '</tbody></table></div></details>';
    const plot = el.querySelector('.d-plot'), svg = plot.querySelector('svg'), tip = plot.querySelector('.d-tip');
    const n = c.rows.length;
    let geo = null, act = -1;
    const draw = () => {
      const W = Math.max(200, plot.clientWidth), H = W < 520 ? 140 : 170, pl = 34, pt = 8, pb = 22, ph = H - pt - pb;
      const max = Math.max(0, ...c.rows.map((r) => r.n)), top = nice(max), slot = (W - pl) / n, bw = Math.max(2, Math.min(24, slot - 2));
      const mid = top / 2, ticks = c.tickInt && !Number.isInteger(mid) ? [0, top] : [0, mid, top];
      const y = (v) => pt + ph - (v / top) * ph;
      let s = '';
      for (const v of ticks) s += `<line class="g${v ? '' : ' g0'}" x1="${pl}" x2="${W}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="${pl - 6}" y="${(y(v) + 3.5).toFixed(1)}" text-anchor="end">${esc(c.tick(v))}</text>`;
      c.rows.forEach((r, i) => {
        if (!(r.n > 0)) return;
        const x = pl + i * slot + (slot - bw) / 2, h = Math.max(1.5, (r.n / top) * ph), yy = pt + ph - h, rr = Math.min(4, bw / 2, h);
        s += `<path class="b" data-i="${i}" d="M${x.toFixed(2)},${(yy + h).toFixed(2)}V${(yy + rr).toFixed(2)}A${rr},${rr} 0 0 1 ${(x + rr).toFixed(2)},${yy.toFixed(2)}H${(x + bw - rr).toFixed(2)}A${rr},${rr} 0 0 1 ${(x + bw).toFixed(2)},${(yy + rr).toFixed(2)}V${(yy + h).toFixed(2)}Z"/>`;
      });
      const lab = (i, anchor) => `<text x="${anchor === 'start' ? pl + i * slot + (slot - bw) / 2 : anchor === 'end' ? pl + i * slot + (slot + bw) / 2 : pl + (i + 0.5) * slot}" y="${H - 6}" text-anchor="${anchor}">${esc(c.rows[i].axis)}</text>`;
      s += lab(0, 'start') + (n > 8 ? lab(Math.floor((n - 1) / 2), 'middle') : '') + lab(n - 1, 'end');
      s += `<rect class="hit" x="${pl}" y="0" width="${W - pl}" height="${H}"/>`;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('height', H);
      svg.innerHTML = s;
      geo = { pl, slot, W };
      if (act >= 0) show(act);
    };
    const show = (i) => {
      act = i;
      plot.classList.toggle('act', i >= 0);
      svg.querySelectorAll('.b').forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
      if (i < 0) { tip.classList.remove('on'); return; }
      const r = c.rows[i];
      tip.querySelector('b').textContent = r.tip;
      tip.querySelector('span').textContent = r.sub;
      tip.classList.add('on');
      const cx = geo.pl + (i + 0.5) * geo.slot, w = tip.offsetWidth / 2;
      tip.style.left = Math.min(geo.W - w, Math.max(w, cx)) + 'px';
    };
    const at = (e) => { const b = svg.getBoundingClientRect(); return Math.min(n - 1, Math.max(0, Math.floor((e.clientX - b.left - geo.pl) / geo.slot))); };
    svg.onpointermove = (e) => show(at(e));
    svg.onpointerdown = (e) => show(at(e));
    svg.onpointerleave = (e) => { if (e.pointerType === 'mouse') show(-1); };
    svg.onkeydown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(act < 0 ? n - 1 : Math.min(n - 1, Math.max(0, act + (e.key === 'ArrowRight' ? 1 : -1)))); }
      else if (e.key === 'Escape') show(-1);
    };
    svg.onblur = () => show(-1);
    const ro = new ResizeObserver(draw);
    ro.observe(plot);
    charts.push(ro);
  };

  /* ---------- blocos ---------- */
  const build = () => {
    charts.splice(0).forEach((ro) => ro.disconnect());
    jump.innerHTML = '';
    let html = '';
    const later = [];

    const yt = D.stats;
    if (yt && yt.total) {
      const v = yt.videos || {}, s = yt.shorts || {};
      const top = [[t.ytTopV, v.top], [t.ytTopS, s.top]].filter(([, x]) => x && okId(x.id));
      const latest = (yt.latest || []).filter((x) => okId(x.id));
      let grid = '';
      if (top.length) grid += card(t.ytTop, `<div class="d-vids">${top.map(([k, x]) => `<a class="d-vid" href="https://www.youtube.com/watch?v=${x.id}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${x.id}/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><em>${esc(k)}</em><b>${esc(x.title)}</b><span>${esc(plural(x.views, t.view1, t.views))}</span></a>`).join('')}</div>`);
      if (latest.length) grid += card(t.ytLatest, bars(latest.map((x) => ({ name: x.title, href: `https://www.youtube.com/watch?v=${x.id}`, w: x.views || 0, label: nf(x.views) }))), t.ytLatestNote);
      html += sec('youtube', t.yt, yt.updated, tiles([
        [nf(yt.total), t.ytTotal],
        [nf(v.count), t.ytVideos, plural(v.views, t.view1, t.views)],
        [nf(s.count), t.ytShorts, plural(s.views, t.view1, t.views)],
      ]) + (grid ? `<div class="d-grid two">${grid}</div>` : ''));
    }

    const gh = D.github;
    if (gh && Array.isArray(gh.weeks)) {
      const r = gh.repos || {};
      const rows = gh.weeks.map((w) => ({ n: w.n, axis: dShort(w.start), col: dLong(w.start), tip: plural(w.n, t.c1, t.cN), sub: fill(t.weekOf, { d: dLong(w.start) }) }));
      later.push(['gh', { rows, label: `${t.ghWeeks}: ${plural(gh.total, t.c1, t.cN)}`, colHead: t.week, tick: (x) => nf(x), tickInt: true }]);
      let side = '';
      if ((gh.languages || []).length) side += card(t.ghLangs, bars(gh.languages.map((l) => ({ name: l.name, w: l.pct, label: l.pct.toLocaleString(lang) + '%' }))), t.ghLangNote);
      if ((r.recent || []).length) side += card(t.ghRecent, `<ul class="d-repos">${r.recent.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.name)}</b><span>${esc([x.lang, fill(t.pushed, { d: dLong(x.pushed) })].filter(Boolean).join(' · '))}</span></a></li>`).join('')}</ul>`);
      html += sec('github', t.gh, gh.updated, tiles([
        [nf(gh.total), t.ghTotal],
        [nf(gh.activeDays), t.ghDays],
        [plural(gh.streak?.longest, t.day1, t.days), t.ghStreak],
        [nf(r.count), t.ghRepos, plural(r.stars, t.star1, t.stars)],
      ]) + `<div class="d-grid two">${card(t.ghWeeks, colSlot('gh'))}<div class="d-grid" style="margin-top:0">${side}</div></div>`);
    }

    const vs = D.visits;
    if (vs && +vs.total > 0) {
      let dn = null;
      try { dn = new Intl.DisplayNames([lang], { type: 'region' }); } catch (e) {}
      const cname = (id) => { try { return (dn && dn.of(id)) || id; } catch (e) { return id; } };
      const days = (vs.daily || []).slice(-30);
      const rows = days.map((d) => ({ n: d.n, axis: dShort(d.day), col: dLong(d.day), tip: plural(d.n, t.v1, t.vN), sub: date(d.day, { weekday: 'long', day: 'numeric', month: 'short' }) }));
      if (rows.length) later.push(['vs', { rows, label: `${t.visDays}: ${plural(vs.last30, t.v1, t.vN)}`, colHead: t.day, tick: (x) => nf(x), tickInt: true }]);
      const top = (vs.countries?.top || []).map((c) => ({ name: cname(c.id), w: c.count, label: nf(c.count) }));
      html += sec('visitas', t.vis, vs.updated, tiles([[nf(vs.total), t.visTotal], [nf(vs.last30), t.vis30], [nf(vs.countries?.count), t.visCountries]])
        + `<div class="d-grid two">${rows.length ? card(t.visDays, colSlot('vs')) : ''}${top.length ? card(t.visC, bars(top)) : ''}</div>`);
    }

    box.innerHTML = html || `<p class="d-empty">${esc(t.empty)}</p>`;
    later.forEach(([id, c]) => { const el = box.querySelector(`[data-chart="${id}"]`); if (el) column(el, c); });
  };

  /* ---------- textos fixos e idioma ---------- */
  const btns = [...document.querySelectorAll('.d-lang button')];
  const apply = () => {
    t = T[lang];
    document.documentElement.lang = lang;
    document.title = t.title;
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t[el.dataset.t]; });
    document.querySelector('.d-lang').setAttribute('aria-label', t.lang);
    btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === lang));
    if (loaded) build();
  };
  btns.forEach((b) => b.addEventListener('click', () => { lang = b.dataset.l; try { localStorage.setItem('lang', lang); } catch (e) {} apply(); }));

  apply();
  const get = (f) => fetch(`../data/${f}.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  Promise.all(['stats', 'github', 'visits'].map(get)).then(([stats, github, visits]) => {
    Object.assign(D, { stats, github, visits });
    loaded = true;
    build();
  });
})();
