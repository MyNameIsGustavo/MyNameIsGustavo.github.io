// Monta o HTML da carta: uma <section class="pg"> por página A4, com os textos já resolvidos.
// O estilo está em carta.css; gera.mjs fotografa as imagens, grava os GIFs e imprime o PDF.
import { esc, rico } from '../3d/projetos/markup.js';

// texto do link sem o protocolo, que no papel só ocupa espaço
const curto = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

// o triângulo do botão de play, desenhado sobre a imagem de cada animação
const PLAY = '<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8.5 6.2v11.6L18 12z"/></svg></span>';

// Roda no navegador, antes de imprimir (gera.mjs passa esta função ao page.evaluate, então ela
// não pode usar nada de fora dela). O botão de play fica no canto inferior direito; se ali houver
// rótulo ou objeto da cena, ele vai para o canto mais vazio da imagem. "Cheio" é a fração de
// pixels com borda forte (texto, contorno de objeto) no quadrado do botão com uma folga em volta.
export async function posicionaPlay() {
  const ORDEM = ['bd', 'td', 'te', 'be'];   // inferior direito, superior direito, superior esquerdo, inferior esquerdo
  const VAZIO = .005, BORDA = 40;
  const medidas = [];
  for (const a of document.querySelectorAll('.tela')) {
    const img = a.querySelector('img'), play = a.querySelector('.play');
    await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight, cw = a.clientWidth, ch = a.clientHeight;
    const s = Math.max(cw / W, ch / H), ox = (W * s - cw) / 2, oy = (H * s - ch) / 2;   // object-fit: cover
    const lado = play.offsetWidth, ins = cw - play.offsetLeft - lado, folga = lado * .2;
    const tela = new OffscreenCanvas(W, H), g = tela.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const cheio = canto => {
      const x = canto[1] === 'd' ? cw - ins - lado - folga : ins - folga;
      const y = canto[0] === 'b' ? ch - ins - lado - folga : ins - folga;
      const X = Math.max(0, Math.round((x + ox) / s)), Y = Math.max(0, Math.round((y + oy) / s));
      const N = Math.min(Math.round((lado + 2 * folga) / s), W - X, H - Y);
      const d = g.getImageData(X, Y, N, N).data, L = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) L[i] = .2126 * d[i * 4] + .7152 * d[i * 4 + 1] + .0722 * d[i * 4 + 2];
      let fortes = 0;
      for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
        const p = j * N + i;
        if (Math.abs(L[p + 1] - L[p]) + Math.abs(L[p + N] - L[p]) > BORDA) fortes++;
      }
      return fortes / ((N - 1) * (N - 1));
    };
    const e = Object.fromEntries(ORDEM.map(k => [k, cheio(k)]));
    const canto = e.bd <= VAZIO ? 'bd' : ORDEM.reduce((m, k) => e[k] < e[m] ? k : m);
    play.dataset.canto = canto;
    medidas.push({ imagem: decodeURIComponent(img.src.split('/').pop()), canto, livre: e[canto] <= VAZIO, cheio: e });
  }
  return medidas;
}

export function documento({ l, c, k, ui, projetos, qr, gifs, youtube, fontes, css }) {
  const total = 4 + c.ordemProjetos.length;
  const rodape = n => `<footer class="rodape"><span>${esc(k.nome)}</span><span>${esc(k.pagina.replace('{n}', n).replace('{t}', total))}</span></footer>`;
  // números do canal, de data/stats.json (o mesmo arquivo que o site lê)
  const fmt = n => new Intl.NumberFormat(l, { useGrouping: 'always' }).format(n);   // 'always': es e pt-PT não separam milhar com 4 dígitos
  const ytNum = { total: youtube.total, videos: youtube.videos.count, vv: youtube.videos.views, shorts: youtube.shorts.count, sv: youtube.shorts.views };
  const comNumeros = t => t.replace(/\{(total|videos|vv|shorts|sv)\}/g, (_, x) => fmt(ytNum[x]));
  const numerosYoutube = s => esc(s).replace(/\{(\w+)\}/g, (_, x) => x === 'data' ? new Intl.DateTimeFormat(l, { dateStyle: 'short' }).format(new Date(youtube.updated)) : `<strong>${fmt({ total: youtube.total, videos: youtube.videos.count, vv: youtube.videos.views, shorts: youtube.shorts.count, sv: youtube.shorts.views }[x])}</strong>`);
  const T = k.trajetoria, F = k.formacao, O = k.carta.oferta;

  // a imagem da animação: o link abre o GIF (um PDF não toca animação)
  const tela = (p, src, cls = '') => `<a class="tela${cls}" href="${esc(gifs.get(p.id).url)}"><img src="${src}" alt="${esc(p.cena.alt)}">${PLAY}</a>`;
  // o código QR e o convite, para quem lê no papel ou quer o link à vista
  const assistir = p => {
    const g = gifs.get(p.id);
    return `<a class="assistir" href="${esc(g.url)}">${qr.get(p.id)}<span><b>${esc(k.projetos.ver)}</b><small>${esc(k.projetos.duracao.replace('{s}', Math.round(g.segundos)))}</small></span></a>`;
  };

  const capa = `
<section class="pg capa">
  <header class="topo">
    <a class="logo" href="${esc(c.site)}">gustavo<b>.</b>rocha</a>
    <span>${esc(k.rotulo)}</span>
  </header>
  <p class="chamada">${esc(k.chamada)}</p>
  <div class="quem">
    <img class="foto" src="/${esc(c.foto)}" alt="${esc(k.nome)}">
    <div>
      <h1>${esc(k.nome)}</h1>
      <p class="cargo">${esc(k.cargo)}</p>
    </div>
  </div>
</section>`;

  const carta = `
<section class="pg carta">
  <div class="miolo">
    <aside class="lado">
      <p class="para">${esc(k.carta.destinatario)}</p>
      <p class="data">${esc(k.data)}</p>
      <div class="oferta">
        <h2>${esc(O.titulo)}</h2>
        <ul>${O.itens.map(i => `<li><b>${esc(i.titulo)}</b><span>${esc(i.texto)}</span></li>`).join('')}</ul>
      </div>
    </aside>
    <div class="texto">
      <p class="saud">${esc(k.carta.saudacao)}</p>
      ${k.carta.paragrafos.map(p => `<p>${rico(comNumeros(p))}</p>`).join('\n      ')}
      <p class="desp">${esc(k.carta.despedida)}</p>
      <p class="assin">${esc(k.nome)}</p>
      <p class="assin-c">${esc(k.cargo)}</p>
      <p class="assin-l">${[c.contatos.linkedin, c.site].map(u => `<a href="${esc(u)}">${esc(curto(u))}</a>`).join('')}</p>
    </div>
  </div>
  ${rodape(2)}
</section>`;

  const trajetoria = `
<section class="pg traj">
  <div class="miolo">
    <header class="cab">
      <div>
        <h2>${esc(T.titulo)}</h2>
        <p class="sub">${esc(T.sub)}</p>
      </div>
    </header>
    <ul class="fatos">
      ${T.fatos.map(f => `<li><strong>${esc(f.valor)}</strong><span>${esc(f.texto)}</span></li>`).join('\n      ')}
    </ul>
    <ol class="linha">
      ${T.itens.map(i => `<li>
        <p class="per">${esc(i.periodo)}</p>
        <div>
          <h3>${esc(i.cargo)}</h3>
          <p class="emp"><img src="/${esc(c.logoEmpresa)}" alt="">Alberflex</p>
          <p class="res">${esc(i.resumo)}</p>
          <ul class="feitos">${i.feitos.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        </div>
      </li>`).join('\n      ')}
    </ol>
  </div>
  ${rodape(3)}
</section>`;

  const item = x => `<li><span class="lg"><img src="/${esc(x.logo)}" alt=""></span><div>${x.periodo ? `<p class="pe">${esc(x.periodo)}</p>` : ''}<p class="n">${esc(x.nome)}</p><p>${esc(x.curso || x.det)}</p></div></li>`;
  const formacao = `
<section class="pg form">
  <div class="miolo">
    <header class="cab"><h2>${esc(F.titulo)}</h2></header>
    <div class="duas">
      <div>
        <h3>${esc(F.formacao)}</h3>
        <ul class="lista">${F.escolas.map(item).join('')}</ul>
      </div>
      <div class="porto">
        <h3>${esc(F.porto.titulo)}</h3>
        <figure>
          <img src="/${esc(c.fotoPorto)}" alt="${esc(F.porto.legenda)}">
          <figcaption>${esc(F.porto.legenda)}</figcaption>
        </figure>
        <p>${esc(F.porto.texto)}</p>
      </div>
    </div>
    <div class="duas">
      <div>
        <h3>${esc(F.certificacoes)}</h3>
        <ul class="lista">${F.certs.map(item).join('')}</ul>
      </div>
      <div>
        <h3>${esc(F.idiomas)}</h3>
        <dl class="linguas">${F.linguas.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      </div>
    </div>
    <h3>${esc(F.comunidade)}</h3>
    <ul class="eventos">
      ${F.eventos.map(e => `<li><p class="q">${esc(e.quando)}</p><p class="n">${esc(e.titulo)}</p><p>${esc(e.onde)}</p>${e.numeros ? `<p class="yt">${numerosYoutube(e.numeros)}</p>` : ''}</li>`).join('\n      ')}
    </ul>
  </div>
  ${rodape(4)}
</section>`;

  // cada projeto: uma imagem da animação, que abre o GIF, e ao lado o que ele resolve e os
  // números; os destaques trazem a imagem maior e o caso completo, como na Visão geral do site
  const cabecalho = p => {
    const meta = [p.status, p.periodo].filter(Boolean).join(', ');
    return `<h3>${esc(p.nome)}</h3>
        <p class="tese">${esc(p.cena.titulo)}</p>
        ${meta ? `<p class="meta">${esc(meta)}</p>` : ''}`;
  };
  const numeros = p => `<ul class="nums">
        ${p.numeros.map(x => `<li><strong>${esc(x.valor)}</strong> ${rico(x.texto)}</li>`).join('\n        ')}
      </ul>`;
  const tecnologias = p => `<p class="meta tec">${esc(p.tecnologias.join(', '))}</p>`;
  const projeto = p => {
    const img = `/_quadros/${l}/${p.id}.jpg`;
    if (c.destaques.includes(p.id)) return `
    <article class="proj dest">
      <div class="dest-topo">
        ${tela(p, img)}
        <div class="info">
          ${cabecalho(p)}
          ${tecnologias(p)}
          ${assistir(p)}
        </div>
      </div>
      <dl class="caso">
        ${['problema', 'solucao', 'resultado'].map(f => `<div><dt>${esc(ui.campos[f])}</dt><dd>${rico(p[f])}</dd></div>`).join('\n        ')}
      </dl>
      ${numeros(p)}
    </article>`;
    return `
    <article class="proj">
      <div class="midia">
        ${tela(p, img)}
        ${assistir(p)}
      </div>
      <div class="info">
        ${cabecalho(p)}
        <p class="resultado">${rico(p.resultado)}</p>
        ${numeros(p)}
        ${tecnologias(p)}
      </div>
    </article>`;
  };

  const outros = Object.keys(c.autonimos).filter(o => o !== l);
  const fecho = n => `
  <div class="fecho sangra">
    <h2>${esc(k.fechamento.titulo)}</h2>
    <div class="fecho-c">
      <div>
        <p class="fecho-t">${esc(k.fechamento.texto)}</p>
        <ul class="links">${[c.contatos.linkedin, c.site, c.contatos.github, c.contatos.youtube].map(u => `<li><a href="${esc(u)}">${esc(curto(u))}</a></li>`).join('')}</ul>
      </div>
      <a class="qr-site" href="${esc(c.site)}">${qr.get('site')}<span>${esc(k.fechamento.site)}</span></a>
    </div>
    <p class="outros">${esc(k.fechamento.outros)} ${outros.map(o => `<a href="${esc(`${c.site}carta/${c[o].arquivo}`)}" hreflang="${esc(o)}" lang="${esc(o)}">${esc(c.autonimos[o])}</a>`).join(', ')}.</p>
    ${rodape(n)}
  </div>`;

  const paginasProjetos = c.ordemProjetos.map((ids, i) => {
    const n = 5 + i, ultima = i === c.ordemProjetos.length - 1;
    return `
<section class="pg projs${ultima ? ' fim' : ''}">
  <div class="miolo">
    ${i === 0 ? `<header class="cab"><div><h2>${esc(k.projetos.titulo)}</h2><p class="sub">${esc(k.projetos.intro)}</p></div></header>` : ''}
    ${ids.map(id => projeto(projetos.get(id))).join('')}
  </div>
  ${ultima ? fecho(n) : rodape(n)}
</section>`;
  });

  return `<!DOCTYPE html>
<html lang="${esc(l)}">
<head>
<meta charset="utf-8">
<title>${esc(k.tituloPdf)}</title>
<meta name="author" content="${esc(k.nome)}">
<style>
${fontes}
${css}
</style>
</head>
<body>
${[capa, carta, trajetoria, formacao, ...paginasProjetos].join('\n')}
</body>
</html>
`;
}
