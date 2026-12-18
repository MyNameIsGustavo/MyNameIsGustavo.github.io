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
  const total = 5 + c.ordemProjetos.length;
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

  // faixa navy com fio dourado no topo das páginas internas, como a barra do site
  const faixa = dir => `<header class="faixa sangra"><a class="logo" href="${esc(c.site)}">gustavo<b>.</b>rocha</a><div class="faixa-d">${dir}</div></header>`;
  const faixaPadrao = faixa(`<span>${esc(k.rotulo)}</span>`);
  const comFaixa = html => html.replace(/(<section class="pg [^"]*">)/, `$1\n  ${faixaPadrao}`);

  const capa = `
<section class="pg capa">
  <div class="moldura">
    <header class="topo">
      <a class="logo" href="${esc(c.site)}">gustavo<b>.</b>rocha</a>
      <span>${esc(k.rotulo)}</span>
    </header>
    <div class="capa-c">
      <p class="chamada">${rico(k.chamada)}</p>
      <ul class="capa-n">
        <li><strong>${esc(T.fatos[1].valor)}</strong><span>${esc(T.fatos[1].texto)}</span></li>
        <li><strong>${esc(T.fatos[2].valor)}</strong><span>${esc(T.fatos[2].texto)}</span></li>
        <li><strong>${c.ordemProjetos.flat().length}</strong><span>${esc(k.capaProjetos)}</span></li>
      </ul>
    </div>
    <div class="quem">
      <span class="anel"><img class="foto" src="/${esc(c.foto)}" alt="${esc(k.nome)}"></span>
      <div>
        <h1>${esc(k.nome)}</h1>
        <p class="cargo">${esc(k.cargo)}</p>
        <p class="capa-l">${[c.contatos.linkedin, c.site].map(u => `<a href="${esc(u)}">${esc(curto(u))}</a>`).join('')}</p>
      </div>
    </div>
  </div>
</section>`;

  const carta = `
<section class="pg carta">
  ${faixa(`<span class="para">${esc(k.carta.destinatario)}</span><span>${esc(k.data)}</span>`)}
  <div class="miolo">
    <h2 class="oculto">${esc(O.titulo)}</h2>
    <ul class="oferta">${O.itens.map(i => `<li><b>${esc(i.titulo)}</b><span>${esc(i.texto)}</span></li>`).join('')}</ul>
    <div class="texto">
      <p class="saud">${esc(k.carta.saudacao)}</p>
      ${k.carta.paragrafos.map(p => `<p>${rico(comNumeros(p))}</p>`).join('\n      ')}
    </div>
    <div class="assina">
      <div>
        <p class="desp">${esc(k.carta.despedida)}</p>
        <p class="assin">${esc(k.nome)}</p>
        <p class="assin-c">${esc(k.cargo)}</p>
      </div>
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
          <div class="pos"><h3>${esc(i.cargo)}</h3><p class="emp"><img src="/${esc(i.logo || c.logoEmpresa)}" alt="">${esc(i.empresa || 'Alberflex')}</p></div>
          <p class="res">${esc(i.resumo)}</p>
          ${i.feitos.length ? `<ul class="feitos">${i.feitos.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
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
  </div>
  ${rodape(4)}
</section>`;

  // comunidade: o canal no YouTube, com os números de data/stats.json, e as palestras e cursos
  const C = k.comunidade, Y = C.youtube;
  const maisVistos = [['video', youtube.videos.top], ['short', youtube.shorts.top]].filter(([, v]) => v)
    .sort((a, b) => b[1].views - a[1].views)
    .map(([tipo, v]) => `<li><a href="${esc(tipo === 'short' ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`)}">${esc(c.youtubeTitulos?.[v.id] || v.title)}</a><span>${esc(Y.tipos[tipo])}, ${esc(Y.visualizacoes.replace('{n}', fmt(v.views)))}</span></li>`).join('');
  const comunidade = `
<section class="pg comu">
  <div class="miolo">
    <header class="cab"><div><h2>${esc(C.titulo)}</h2><p class="sub">${esc(C.intro)}</p></div></header>
    <div class="canal">
      <div class="canal-t">
        <h3>${esc(Y.titulo)}</h3>
        <p class="q">${esc(Y.quando)}</p>
        <p class="canal-x">${esc(Y.texto)}</p>
      </div>
      <a class="canal-qr" href="${esc(c.contatos.youtube)}">${qr.get('youtube')}<span>${esc(Y.abrir)}</span></a>
    </div>
    <ul class="fatos yt-n">
      <li><strong>${fmt(youtube.total)}</strong><span>${esc(Y.rotulos.total)}</span></li>
      <li><strong>${fmt(youtube.videos.count)}</strong><span>${esc(Y.rotulos.videos)}, ${esc(Y.visualizacoes.replace('{n}', fmt(youtube.videos.views)))}</span></li>
      <li><strong>${fmt(youtube.shorts.count)}</strong><span>${esc(Y.rotulos.shorts)}, ${esc(Y.visualizacoes.replace('{n}', fmt(youtube.shorts.views)))}</span></li>
    </ul>
    <h3 class="mv-t">${esc(Y.maisVistos)}</h3>
    <ul class="mv">${maisVistos}</ul>
    <p class="yt-data">${esc(Y.data.replace('{data}', new Intl.DateTimeFormat(l, { dateStyle: 'long' }).format(new Date(youtube.updated))))}</p>
    <h3 class="pal-t">${esc(C.palestras)}</h3>
    <ul class="pal">
      ${C.eventos.map(e => `<li><span class="lg"><img src="/${esc(e.logo)}" alt=""></span><div><p class="q">${esc(e.quando)}</p><p class="n">${esc(e.titulo)}</p><p class="onde">${esc(e.onde)}</p><p class="pal-x">${esc(e.texto)}</p></div></li>`).join('\n      ')}
    </ul>
  </div>
  ${rodape(5)}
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
    const n = 6 + i, ultima = i === c.ordemProjetos.length - 1;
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
${[capa, carta, ...[trajetoria, formacao, comunidade, ...paginasProjetos].map(comFaixa)].join('\n')}
</body>
</html>
`;
}
