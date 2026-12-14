// Seção Projetos: lista de projetos (abas WAI-ARIA) e, em cada projeto, as abas Visão geral,
// Animação 3D e Detalhes técnicos. Link direto: #projetos/<id>/<aba>; #alberflex e #caso, os
// endereços antigos, continuam funcionando.
// O three.js só carrega quando uma aba Animação 3D abre com a seção na tela, e só uma cena
// fica montada por vez: trocar de aba ou de projeto devolve à GPU o que a cena usava.
import CENAS from 'cenas:mapa';
import { ABAS, painel, abaProjeto, legenda, esc, rico } from './markup.js';

// textos de cada idioma, com os rótulos das cenas; o português já está no HTML
const IDIOMAS = {
  'pt-BR': () => import('textos:pt-BR'),
  'pt-PT': () => import('textos:pt-PT'),
  es: () => import('textos:es'),
  en: () => import('textos:en')
};
const ICONE = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
  pausa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>'
};

// #projetos/<id>/<aba>, mais os dois endereços antigos
export function lerEndereco(h) {
  let s = String(h || '').replace(/^#/, '');
  try { s = decodeURIComponent(s); } catch (e) { /* endereço malformado */ }
  if (s === 'caso') return { p: 'gerenciador-etiquetas', aba: '3d', antigo: true };
  if (s === 'alberflex') return { antigo: true };
  const m = /^projetos\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?\/?$/.exec(s);
  return m ? { p: m[1], aba: ABAS.includes(m[2]) ? m[2] : 'visao-geral' } : null;
}

export function init(sec, { lang = 'pt-BR', retag } = {}) {
  const lista = sec.querySelector('.pj-lista'), corpo = sec.querySelector('.pj-corpo');
  const trilho = sec.querySelector('.pj-trilho'), mais = sec.querySelector('.pj-mais');
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  const largo = matchMedia('(min-width: 1000px)');
  const cache = {};
  const textos = l => cache[l] || (cache[l] = IDIOMAS[l]().then(m => m.default));
  let L = 'pt-BR', T = null;          // idioma da seção e os textos dele, quando já carregados
  let ativo = null;                   // a cena montada: { id, el, palco, cena, cap }
  let perto = !('IntersectionObserver' in window);
  const falhou = new Set();           // projetos cuja animação não abriu
  let motorP = null;
  const motor = () => motorP || (motorP = import('../lib/engine.js'));

  const artDe = id => corpo.querySelector(`.pj-proj[data-p="${id}"]`);
  const dado = (tx, id) => tx.projetos.find(p => p.id === id);
  const abaDe = art => (art.querySelector('.pj-abas [aria-selected="true"]') || {}).dataset?.aba || 'visao-geral';
  const atual = () => corpo.querySelector('.pj-proj.on');
  const orienta = () => lista.setAttribute('aria-orientation', largo.matches ? 'vertical' : 'horizontal');

  // ---------- abas ----------
  function marca(tabs, on, foco) {
    for (const t of tabs) {
      const s = t === on;
      t.setAttribute('aria-selected', String(s));
      t.tabIndex = s ? 0 : -1;
    }
    if (foco) on.focus();
  }

  function escolheProjeto(id, { aba, foco } = {}) {
    const art = artDe(id);
    if (!art) return false;
    const tabs = [...lista.querySelectorAll('[role="tab"]')];
    const tab = tabs.find(t => t.dataset.p === id);
    if (tab.classList.contains('pj-extra')) abreLista(true);
    marca(tabs, tab, foco);
    for (const a of corpo.querySelectorAll('.pj-proj')) a.classList.toggle('on', a === art);
    if (aba) escolheAba(art, aba);
    else atualiza();
    if (!foco) mostraChip();
    return true;
  }

  function escolheAba(art, aba, foco) {
    const tabs = [...art.querySelectorAll('.pj-abas [role="tab"]')];
    const on = tabs.find(t => t.dataset.aba === aba) || tabs[0];
    marca(tabs, on, foco);
    for (const pn of art.querySelectorAll('.pj-aba')) pn.classList.toggle('on', pn.dataset.aba === on.dataset.aba);
    atualiza();
  }

  // o endereço acompanha a escolha, para o link poder ser compartilhado
  function endereco() {
    const art = atual();
    if (!art) return;
    const aba = abaDe(art);
    const h = `#projetos/${art.dataset.p}${aba === 'visao-geral' ? '' : '/' + aba}`;
    if (location.hash !== h) history.replaceState(history.state, '', h);
  }

  function ativa(tab, foco) {
    if (tab.dataset.p) escolheProjeto(tab.dataset.p, { foco });
    else escolheAba(tab.closest('.pj-proj'), tab.dataset.aba, foco);
    endereco();
  }

  sec.addEventListener('click', e => {
    const tab = e.target.closest('[role="tab"]');
    if (tab && sec.contains(tab)) { ativa(tab, false); return; }
    if (e.target.closest('.pj-mais')) { abreLista(!lista.classList.contains('aberta'), true); return; }
    const play = e.target.closest('.ap-play');
    if (play) { alterna(); return; }
    const cap = e.target.closest('.pj-caps button');
    if (cap) capitulo(cap.closest('.pj-proj'), +cap.dataset.c);
  });

  // setas seguem a orientação da lista; Home e End vão às pontas
  sec.addEventListener('keydown', e => {
    const tab = e.target.closest && e.target.closest('[role="tab"]');
    if (!tab || e.altKey || e.ctrlKey || e.metaKey) return;
    const grupo = tab.parentElement;
    // os projetos atrás do Ver mais, ainda fechado, ficam fora da volta
    const tabs = [...grupo.querySelectorAll(':scope > [role="tab"]')].filter(t => t === tab || t.getClientRects().length);
    const v = grupo.getAttribute('aria-orientation') === 'vertical';
    const i = tabs.indexOf(tab), n = tabs.length;
    const j = { [v ? 'ArrowDown' : 'ArrowRight']: (i + 1) % n, [v ? 'ArrowUp' : 'ArrowLeft']: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    ativa(tabs[j], true);
  });

  // ---------- cena ----------
  // monta a cena do projeto aberto quando a aba é a Animação 3D e a seção está na tela;
  // fora disso, desmonta (a cena que só saiu da tela apenas dorme)
  function atualiza() {
    const art = atual();
    const quer = art && abaDe(art) === '3d' && CENAS[art.dataset.cena] && !falhou.has(art.dataset.p) ? art.dataset.p : null;
    if (ativo && ativo.id !== quer) desmonta();
    if (quer && !ativo && perto) monta(art);
  }

  async function monta(art) {
    const id = art.dataset.p, el = art.querySelector('.pj-palco');
    const tk = ativo = { id, el, palco: null, cena: null, cap: -1, vis: false };
    const vale = () => ativo === tk;
    if (vis) vis.observe(el);
    try {
      const l = L;
      const [eng, cena, tx] = await Promise.all([motor(), CENAS[art.dataset.cena](), textos(l)]);
      if (L === l) T = tx;
      if (!vale()) return;
      if (!eng.temWebGL()) throw new Error('webgl');
      tk.cena = cena;
      const p = await eng.palco(el, cena, {
        lang: l, textos: dado(tx, id).cena.rotulos, parado: reduz.matches,
        cancelado: () => !vale(),
        aoQuadro: t => sincroniza(tk, t),
        aoPronto: () => botao()
      });
      tk.palco = p;
      tk.eng = eng;
      sec._palco = p;   // para os testes
      p.visivel = tk.vis;
      if (!perto) p.perto = false;
      if (l !== L) textos(L).then(t2 => { if (vale()) p.idioma(L, dado(t2, id).cena.rotulos); });
    } catch (err) {
      if (!vale()) return;
      if (err && err.message !== 'webgl') console.error(err);
      falhou.add(id);
      ativo = null;
      if (vis) vis.unobserve(el);
      semAnimacao(art);
    }
  }

  function desmonta() {
    const tk = ativo;
    if (!tk) return;
    ativo = null;
    if (vis) vis.unobserve(tk.el);
    // a montagem em andamento percebe o cancelamento e se desfaz sozinha
    if (tk.palco) tk.palco.destroi();
    if (sec._palco === tk.palco) sec._palco = null;
    const b = tk.el.parentElement.querySelector('.ap-play');
    if (b) b.hidden = true;
  }

  // sem WebGL, a descrição da animação aparece no lugar dela
  function semAnimacao(art) {
    const fig = art.querySelector('.pj-fig');
    if (fig) fig.classList.add('nogl');
  }

  function botao() {
    const tk = ativo;
    if (!tk || !tk.palco || !T) return;
    const b = tk.el.parentElement.querySelector('.ap-play'), u = T.ui, toca = tk.palco.tocando;
    b.innerHTML = (toca ? ICONE.pausa : ICONE.play) + `<span>${toca ? '' : esc(u.reproduzir)}</span>`;
    b.setAttribute('aria-label', toca ? u.pausarAria : u.reproduzirAria);
    b.hidden = false;
  }

  function alterna() {
    const p = ativo && ativo.palco;
    if (!p) return;
    if (p.tocando) p.pausar(); else p.tocar();
    botao();
  }

  // capítulo da animação: o botão marcado e a legenda acompanham o tempo da cena
  function marcaCap(art, i) {
    art.querySelectorAll('.pj-caps button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    art.querySelectorAll('.pj-leg-c').forEach((s, k) => s.classList.toggle('on', k === i));
  }

  function sincroniza(tk, t) {
    const C = tk.cena && tk.cena.CAPITULOS;
    if (!C || ativo !== tk) return;
    let i = 0;
    for (let k = 0; k < C.length; k++) if (t >= C[k].inicio) i = k;
    if (i === tk.cap) return;
    tk.cap = i;
    const art = artDe(tk.id);
    if (art) marcaCap(art, i);
  }

  async function capitulo(art, i) {
    if (!T) T = await textos(L);
    const tk = ativo;
    if (tk && tk.palco && tk.id === art.dataset.p && tk.cena.CAPITULOS) {
      const c = tk.cena.CAPITULOS[i];
      // tocando, o capítulo começa do início; parado, mostra o quadro que o resume
      tk.palco.vaiPara(tk.palco.tocando ? c.inicio : c.quadro);
      tk.cap = i;
    }
    marcaCap(art, i);
    const vivo = art.querySelector('.pj-vivo'), p = dado(T, art.dataset.p);
    if (vivo && p) vivo.textContent = legenda(p, i);
  }

  if (reduz.addEventListener) reduz.addEventListener('change', () => {
    const p = ativo && ativo.palco;
    if (!p) return;
    if (reduz.matches) { p.pausar(); p.vaiPara(ativo.cena.FINAL); } else p.tocar();
    botao();
  });

  // ---------- visibilidade ----------
  let vis = null;
  if ('IntersectionObserver' in window) {
    // a seção perto da tela libera a montagem; longe, a cena dorme
    new IntersectionObserver(es => {
      perto = es[es.length - 1].isIntersecting;
      if (ativo && ativo.palco) ativo.palco.perto = perto;
      if (perto) atualiza();
    }, { rootMargin: '240px 0px' }).observe(sec);
    // só desenha a cena que está aparecendo
    vis = new IntersectionObserver(es => {
      for (const e of es) {
        if (!ativo || e.target !== ativo.el) continue;
        ativo.vis = e.isIntersecting;
        if (ativo.palco) ativo.palco.visivel = e.isIntersecting;
      }
    });
  }

  // ---------- idioma ----------
  function redesenha(tx) {
    const ui = tx.ui;
    const sel = (atual() || {}).dataset?.p;
    const abas = {};
    corpo.querySelectorAll('.pj-proj').forEach(a => { abas[a.dataset.p] = abaDe(a); });
    const foco = sec.contains(document.activeElement) ? document.activeElement : null;
    const focoId = foco && foco.id, focoPlay = foco && foco.classList.contains('ap-play');
    const focoCap = foco && foco.closest('.pj-caps') ? foco.dataset.c : null;

    sec.querySelector('#pj-title').textContent = tx.secao.titulo;
    sec.querySelector('.pj-lede').innerHTML = rico(tx.secao.lede);
    lista.setAttribute('aria-label', tx.secao.titulo);
    lista.innerHTML = tx.projetos.map((p, i) => abaProjeto(p, ui, p.id === sel, i >= tx.limite)).join('');
    if (mais) {
      mais.dataset.mais = ui.mais.replace('{n}', Math.max(0, tx.projetos.length - tx.limite));
      mais.dataset.menos = ui.menos;
      textoMais();
    }

    // a cena montada continua viva: o palco dela passa para o painel novo
    const vivo = ativo && ativo.el;
    corpo.innerHTML = tx.projetos.map(p => painel(p, ui, p.id === sel, abas[p.id] || 'visao-geral')).join('');
    for (const id of falhou) { const a = artDe(id); if (a) semAnimacao(a); }
    if (vivo) {
      const novo = artDe(ativo.id).querySelector('.pj-palco');
      novo.replaceWith(vivo);
      const sk = vivo.querySelector('.pj-skel span');
      if (sk) sk.textContent = ui.carregando;
      if (ativo.cap >= 0) marcaCap(artDe(ativo.id), ativo.cap);
      if (ativo.palco) ativo.palco.idioma(L, dado(tx, ativo.id).cena.rotulos);
      botao();
    }
    if (retag) retag();
    mostraChip();
    agendaTrilho();

    if (focoId && document.getElementById(focoId)) document.getElementById(focoId).focus();
    else if (focoPlay && ativo) ativo.el.parentElement.querySelector('.ap-play').focus();
    else if (focoCap !== null && atual()) { const b = atual().querySelector(`.pj-caps [data-c="${focoCap}"]`); if (b) b.focus(); }
  }

  async function idioma(l) {
    if (!IDIOMAS[l]) l = 'pt-BR';
    if (l === L && T) return;
    const antes = L;
    L = l;
    const tx = await textos(l);
    if (L !== l) return;   // outra troca chegou antes
    T = tx;
    if (l !== antes || l !== 'pt-BR') redesenha(tx);
  }

  // ---------- endereço ----------
  let mexeu = false;
  const marcaMexeu = () => { mexeu = true; };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, marcaMexeu, { once: true, passive: true }));

  function rola() {
    // no celular, a lista de projetos fica logo acima do painel
    const alvo = largo.matches ? sec : lista;
    try { alvo.scrollIntoView({ block: 'start', behavior: 'instant' }); } catch (e) { alvo.scrollIntoView(true); }
    mostraChip();
  }

  // no celular a lista rola de lado: o projeto escolhido fica à vista
  function mostraChip() {
    if (largo.matches) return;
    const t = lista.querySelector('[aria-selected="true"]');
    if (!t) return;
    const a = t.offsetLeft, b = a + t.offsetWidth;   // a lista é position: relative
    const borda = parseFloat(getComputedStyle(lista).scrollPaddingLeft) || 16;
    if (a < lista.scrollLeft + borda || b > lista.scrollLeft + lista.clientWidth - borda) {
      const x = Math.max(0, a - borda);
      if (reduz.matches || !lista.scrollTo) lista.scrollLeft = x;
      else lista.scrollTo({ left: x, behavior: 'smooth' });
    }
  }

  // ---------- Ver mais projetos (computador) ----------
  function textoMais() {
    if (!mais) return;
    const aberta = lista.classList.contains('aberta');
    mais.textContent = aberta ? mais.dataset.menos : mais.dataset.mais;
    mais.setAttribute('aria-expanded', String(aberta));
  }

  function abreLista(abre, foco) {
    if (!mais || abre === lista.classList.contains('aberta')) return;
    // ao fechar, o projeto aberto continua na lista mesmo se for um dos escondidos (ver o CSS)
    lista.classList.toggle('aberta', abre);
    textoMais();
    if (abre && foco) { const t = lista.querySelector('.pj-extra'); if (t) t.focus(); }
  }

  // ---------- carrossel (abaixo de 1000 px) ----------
  // a lista rola de lado com o dedo; com o mouse, dá para arrastar. As bordas esmaecem do lado
  // em que ainda há projetos, e o trilho embaixo mostra a posição
  let quadroTrilho = 0;
  function trilhoAgora() {
    quadroTrilho = 0;
    const max = lista.scrollWidth - lista.clientWidth, x = lista.scrollLeft;
    lista.classList.toggle('ini', x <= 1);
    lista.classList.toggle('fim', x >= max - 1);
    if (!trilho) return;
    trilho.classList.toggle('cabe', largo.matches || max <= 1);
    trilho.style.setProperty('--tam', (Math.min(1, lista.clientWidth / Math.max(1, lista.scrollWidth)) * 100).toFixed(2) + '%');
    trilho.style.setProperty('--pos', (max > 1 ? Math.min(1, Math.max(0, x / max)) : 0).toFixed(4));
  }
  const agendaTrilho = () => { if (!quadroTrilho) quadroTrilho = requestAnimationFrame(trilhoAgora); };
  lista.addEventListener('scroll', agendaTrilho, { passive: true });
  addEventListener('resize', agendaTrilho);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(agendaTrilho);

  let arrasto = null, semClique = false;
  lista.addEventListener('pointerdown', e => {
    if (largo.matches || e.pointerType !== 'mouse' || e.button !== 0) return;
    arrasto = { x: e.clientX, s: lista.scrollLeft, id: e.pointerId, moveu: false };
  });
  lista.addEventListener('pointermove', e => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const dx = e.clientX - arrasto.x;
    if (!arrasto.moveu) {
      if (Math.abs(dx) < 6) return;
      arrasto.moveu = true;
      lista.classList.add('arrasta');
      try { lista.setPointerCapture(e.pointerId); } catch (err) { /* o ponteiro já saiu */ }
    }
    lista.scrollLeft = arrasto.s - dx;
  });
  const solta = e => {
    if (!arrasto || (e && e.pointerId !== arrasto.id)) return;
    if (arrasto.moveu) { lista.classList.remove('arrasta'); semClique = true; setTimeout(() => { semClique = false; }, 0); }
    arrasto = null;
  };
  lista.addEventListener('pointerup', solta);
  lista.addEventListener('pointercancel', solta);
  lista.addEventListener('lostpointercapture', solta);
  // soltar depois de arrastar não escolhe o projeto que estava embaixo do mouse
  lista.addEventListener('click', e => { if (semClique) { e.stopPropagation(); e.preventDefault(); } }, true);

  function segue(rolar) {
    const d = lerEndereco(location.hash);
    if (!d) return false;
    if (d.p && !escolheProjeto(d.p, { aba: d.aba })) d.p = null;
    if (d.antigo) history.replaceState(history.state, '', d.p ? `#projetos/${d.p}/${d.aba}` : '#projetos');
    if (rolar) rola();
    return true;
  }

  addEventListener('hashchange', () => segue(true));

  orienta();
  if (largo.addEventListener) largo.addEventListener('change', () => { orienta(); agendaTrilho(); });
  agendaTrilho();

  // português: o HTML já está certo; os textos carregam com a primeira cena ou na troca de idioma
  if (lang !== 'pt-BR' && IDIOMAS[lang]) idioma(lang);

  if (segue(true) && document.readyState !== 'complete') {
    // imagens acima da seção ainda podem mudar a altura da página
    addEventListener('load', () => { if (!mexeu && lerEndereco(location.hash)) rola(); }, { once: true });
  }
  atualiza();

  const api = {
    lang: idioma,
    // para os testes: renderer, cena montada, programas e memória da GPU
    estado: () => motorP ? motorP.then(m => m.estado()) : Promise.resolve(null)
  };
  sec._pj = api;
  return api;
}
