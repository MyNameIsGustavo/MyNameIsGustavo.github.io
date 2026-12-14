// Gera a carta de apresentação em PDF, nos quatro idiomas do site, na pasta carta/ da raiz, e um
// GIF animado por projeto em carta/animacoes/<idioma>/: a imagem de cada projeto no PDF abre o GIF.
//   textos: data/carta.json (carta, trajetória, formação) e data/projetos.json (projetos)
//   imagens: o quadro que resume cada animação 3D, fotografado no próprio site
//   GIFs: o loop inteiro de cada animação, com a etapa atual numa barra embaixo
//
//   npm run build               fotografa as imagens, grava os GIFs e gera os PDFs
//   npm run pdf                 só os PDFs, com as imagens e os GIFs que já existem (só o texto mudou)
//   node gera.mjs --sem-gif     fotografa as imagens e gera os PDFs, sem regravar os GIFs
//   node gera.mjs --idioma=en   só um idioma
//   node gera.mjs --previa      também salva cada página em PNG (trabalho/previa/), para conferir o layout
//   node gera.mjs --paralelo=2  quantos idiomas gravar ao mesmo tempo (padrão 4; cada um abre um Chrome)
//
// Usa o Google Chrome instalado no computador (ou o da variável de ambiente CHROME).
// Rode o build das cenas (tools/3d) antes, se alguma animação mudou.
import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';
import QRCode from 'qrcode';
import { carrega, IDIOMAS } from '../3d/projetos/dados.mjs';
import { documento, posicionaPlay } from './modelo.mjs';
import { GIF, prepara, grava, codifica, leGif } from './anima.mjs';

const AQUI = fileURLToPath(new URL('./', import.meta.url));
const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const TRAB = path.join(AQUI, 'trabalho');
const QUADROS = path.join(TRAB, 'quadros');
const SAIDA = path.join(RAIZ, 'carta');
const ANIMACOES = path.join(SAIDA, 'animacoes');
const FONTES = path.join(AQUI, 'node_modules', '@fontsource');

const opcoes = process.argv.slice(2);
for (const o of opcoes) if (!['--sem-quadros', '--sem-gif', '--previa', '--so-versao'].includes(o) && !/^--(idioma|paralelo)=/.test(o)) para(`opção desconhecida: ${o}`);
const semQuadros = opcoes.includes('--sem-quadros');
const semGif = semQuadros || opcoes.includes('--sem-gif');
const previa = opcoes.includes('--previa');
const valor = nome => (opcoes.find(o => o.startsWith(`--${nome}=`)) || '').slice(nome.length + 3);
const so = valor('idioma');
if (so && !IDIOMAS.includes(so)) para(`idioma desconhecido: ${so} (use ${IDIOMAS.join(', ')})`);
const idiomas = so ? [so] : IDIOMAS;
const paralelo = Math.max(1, Math.floor(+valor('paralelo') || 4));

// imagem de cada projeto: na janela de 640 px o palco tem 576 px e os rótulos ficam no tamanho
// mínimo (11 px), proporcionalmente maiores no papel; densidade 2 para a impressão
const IMAGEM = { largura: 640, altura: 900, densidade: 2, qualidade: 86 };

function para(msg) { console.error(msg); process.exit(1); }

// ---------- dados ----------
const c = JSON.parse(readFileSync(path.join(RAIZ, 'data', 'carta.json'), 'utf8'));
const dados = carrega();
const textos = Object.fromEntries(IDIOMAS.map(l => [l, dados.idioma(l)]));
confere();

function confere() {
  const erros = [];
  const ids = textos['pt-BR'].projetos.map(p => p.id);
  const ordem = (c.ordemProjetos || []).flat();
  for (const id of ids) if (!ordem.includes(id)) erros.push(`ordemProjetos: falta o projeto ${id}`);
  for (const id of ordem) if (!ids.includes(id)) erros.push(`ordemProjetos: ${id} não está em data/projetos.json`);
  if (new Set(ordem).size !== ordem.length) erros.push('ordemProjetos: projeto repetido');
  for (const id of c.destaques || []) if (!ids.includes(id)) erros.push(`destaques: ${id} não está em data/projetos.json`);
  for (const l of IDIOMAS) if (!c.autonimos?.[l]) erros.push(`autonimos: falta o nome do idioma ${l}`);
  const imagens = [c.foto, c.fotoPorto, c.logoEmpresa];
  const exige = (o, chaves, onde) => { for (const k of chaves) if (o?.[k] == null || o[k] === '') erros.push(`${onde}: falta "${k}"`); };
  const arquivos = new Set();
  const site = readFileSync(path.join(RAIZ, 'script.js'), 'utf8');
  for (const l of IDIOMAS) {
    const k = c[l];
    if (!k) { erros.push(`falta o idioma ${l}`); continue; }
    exige(k, ['arquivo', 'tituloPdf', 'rotulo', 'data', 'nome', 'cargo', 'chamada', 'pagina', 'carta', 'trajetoria', 'formacao', 'comunidade', 'projetos', 'fechamento'], l);
    if (!/^[a-z0-9-]+\.pdf$/.test(k.arquivo || '')) erros.push(`${l}: "arquivo" usa só letras minúsculas, números e hífens e termina em .pdf`);
    if (arquivos.has(k.arquivo)) erros.push(`${l}: "arquivo" repetido (${k.arquivo})`);
    arquivos.add(k.arquivo);
    // o site aponta para o PDF de cada idioma (CARTA em script.js)
    if (k.arquivo && !site.includes(`'${k.arquivo}'`)) erros.push(`${l}: script.js não aponta para ${k.arquivo} (atualize CARTA em script.js)`);
    exige(k.carta, ['destinatario', 'saudacao', 'paragrafos', 'despedida', 'oferta'], `${l}.carta`);
    exige(k.carta?.oferta, ['titulo', 'itens'], `${l}.carta.oferta`);
    exige(k.trajetoria, ['titulo', 'sub', 'fatos', 'itens'], `${l}.trajetoria`);
    exige(k.formacao, ['titulo', 'formacao', 'escolas', 'porto', 'certificacoes', 'certs', 'idiomas', 'linguas'], `${l}.formacao`);
    exige(k.comunidade, ['titulo', 'intro', 'palestras', 'eventos', 'youtube'], `${l}.comunidade`);
    exige(k.projetos, ['titulo', 'intro', 'ver', 'duracao'], `${l}.projetos`);
    if (k.projetos?.duracao && !k.projetos.duracao.includes('{s}')) erros.push(`${l}.projetos.duracao: use {s} no lugar dos segundos`);
    exige(k.fechamento, ['titulo', 'texto', 'site', 'outros'], `${l}.fechamento`);
    for (const x of [...(k.formacao?.escolas || []), ...(k.formacao?.certs || []), ...(k.comunidade?.eventos || [])]) imagens.push(x.logo);
  }
  for (const f of new Set(imagens)) if (!f || !existsSync(path.join(RAIZ, f))) erros.push(`imagem não encontrada: ${f}`);
  if (erros.length) para('data/carta.json:\n  ' + erros.join('\n  '));
}

// ---------- servidor local: o site, as imagens fotografadas, as fontes e as páginas da carta ----------
const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml' };
const paginas = new Map();
function servidor() {
  const srv = http.createServer((q, r) => {
    let u;
    try { u = decodeURIComponent(new URL(q.url, 'http://local').pathname); } catch { r.writeHead(400); return r.end(); }
    if (paginas.has(u)) { r.writeHead(200, { 'content-type': TIPOS['.html'] }); return r.end(paginas.get(u)); }
    const [base, resto] = u.startsWith('/_fontes/') ? [FONTES, u.slice(9)]
      : u.startsWith('/_quadros/') ? [QUADROS, u.slice(10)]
      : [RAIZ, u === '/' ? 'index.html' : u.slice(1)];
    const f = path.resolve(base, resto);
    if (!f.startsWith(path.resolve(base) + path.sep)) { r.writeHead(403); return r.end(); }
    readFile(f, (e, b) => {
      if (e) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': TIPOS[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
      r.end(b);
    });
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

// as fontes do site (IBM Plex) vêm do npm, para a carta não depender da rede
function cssFontes(origem) {
  const faces = [['ibm-plex-sans', ['300', '400', '500', '600']], ['ibm-plex-mono', ['400', '500']]];
  return faces.flatMap(([fam, pesos]) => pesos.map(p =>
    readFileSync(path.join(FONTES, fam, p + '.css'), 'utf8').replaceAll('url(./files/', `url(${origem}/_fontes/${fam}/files/`))).join('\n');
}

// WebGL por software: as imagens saem iguais em qualquer máquina
const abreChrome = () => chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }),
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist']
});

// ---------- imagens e GIFs ----------
// sempre com o movimento reduzido: a cena abre parada no quadro que a resume e só muda quando
// a carta manda (capítulo ou tempo), então o motor nunca baixa a resolução por achar a máquina lenta
async function contextoSite(b, origem, l, v) {
  const ctx = await b.newContext({ viewport: { width: v.largura, height: v.altura }, deviceScaleFactor: v.densidade, reducedMotion: 'reduce' });
  await ctx.addInitScript(l => { try { sessionStorage.setItem('intro', '1'); localStorage.setItem('lang', l); } catch (e) { /* sem armazenamento */ } }, l);
  // as fontes do Google viram as locais; o resto de fora (contador de visitas, vídeos) não carrega
  const fontes = cssFontes(origem);
  await ctx.route(u => !u.href.startsWith(origem), rota =>
    /^https:\/\/fonts\.googleapis\.com\//.test(rota.request().url()) ? rota.fulfill({ contentType: 'text/css', body: fontes }) : rota.abort());
  return ctx;
}

function vigia(pg) {
  const erros = [];
  pg.on('pageerror', e => erros.push(String(e).slice(0, 200)));
  pg.on('console', m => { if (m.type() === 'error') erros.push(m.text().slice(0, 200)); });
  return erros;
}
// net::ERR_FAILED: os pedidos de fora que a rota acima cancela de propósito
const relevantes = erros => erros.filter(e => !/WebGL|GPU stall|GL_|net::ERR_FAILED/i.test(e));

async function abreCena(pg, origem, id, erros) {
  // a consulta força um carregamento novo; só a âncora mudaria a cena sem recarregar
  await pg.goto(`${origem}/?carta=${id}#projetos/${id}/3d`, { waitUntil: 'load' });
  await pg.waitForSelector(`#pj-${id} .pj-palco.ready`, { timeout: 120000 }).catch(() => { throw new Error(`${id}: a cena não ficou pronta (${erros.join(' | ') || 'sem erro no console'})`); });
  await pg.evaluate(() => document.fonts.ready);
  // sem o botão de play do site, e o palco sem a moldura arredondada: a carta põe a dela
  await pg.addStyleTag({ content: '.ap-play{display:none!important}#projetos .pj-palco{border:0!important;border-radius:0!important}' });
}

// espera o palco redesenhar (a moldura mudou de tamanho, o capítulo mudou de quadro)
const assenta = pg => pg.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 450)))));

async function fotografa(b, origem, l, avisa) {
  const pasta = path.join(QUADROS, l);
  // fotos de um layout antigo ou de projeto que saiu não podem entrar na carta por engano
  rmSync(pasta, { recursive: true, force: true });
  mkdirSync(pasta, { recursive: true });
  const t = textos[l];
  let ctx = await contextoSite(b, origem, l, IMAGEM);
  let pg = await ctx.newPage();
  const erros = vigia(pg);
  for (const p of t.projetos) {
    await abreCena(pg, origem, p.id, erros);
    await assenta(pg);
    await pg.locator(`#pj-${p.id} .pj-palco`).screenshot({ path: path.join(pasta, `${p.id}.jpg`), type: 'jpeg', quality: IMAGEM.qualidade, animations: 'disabled', caret: 'hide' });
  }
  await ctx.close();
  const todos = relevantes(erros);
  if (todos.length) throw new Error(`${l}: erros no console ao fotografar:\n  ${todos.join('\n  ')}`);
  avisa(`${l}: ${t.projetos.length} imagens`);
}

async function gravaGifs(b, origem, l, avisa) {
  const pasta = path.join(ANIMACOES, l);
  mkdirSync(pasta, { recursive: true });
  const t = textos[l];
  const ids = new Set(t.projetos.map(p => p.id));
  // o GIF de um projeto que saiu do site sai também
  for (const f of readdirSync(pasta)) if (!ids.has(f.replace(/\.gif$/, ''))) rmSync(path.join(pasta, f));
  const ctx = await contextoSite(b, origem, l, GIF);
  const pg = await ctx.newPage();
  const erros = vigia(pg);
  for (const p of t.projetos) {
    await abreCena(pg, origem, p.id, erros);
    const recorte = await prepara(pg, p.id, p.cena.capitulos);
    const g = codifica(await grava(pg, recorte));
    writeFileSync(path.join(pasta, `${p.id}.gif`), g.bytes);
    avisa(`${l}: ${p.id}.gif, ${Math.round(recorte.dur)} s, ${(g.bytes.length / 1024).toFixed(0)} KB`);
  }
  await ctx.close();
  const todos = relevantes(erros);
  if (todos.length) throw new Error(`${l}: erros no console ao gravar os GIFs:\n  ${todos.join('\n  ')}`);
}

// roda fn em cada item, n por vez; depois do primeiro erro, ninguém começa um item novo
async function emParalelo(itens, n, fn) {
  const fila = [...itens], erros = [];
  await Promise.all(Array.from({ length: Math.min(n, fila.length) }, async () => {
    while (fila.length && !erros.length) {
      const x = fila.shift();
      try { await fn(x); } catch (e) { erros.push(e); }
    }
  }));
  if (erros.length) throw erros[0];
}

// ---------- PDF ----------
function gifDe(l, id) {
  const f = path.join(ANIMACOES, l, `${id}.gif`);
  if (!existsSync(f)) throw new Error(`falta o GIF carta/animacoes/${l}/${id}.gif: rode npm run build (sem --sem-gif)`);
  const { segundos, quadros } = leGif(readFileSync(f));
  if (quadros < 2) throw new Error(`carta/animacoes/${l}/${id}.gif não tem animação`);
  return { url: `${c.site}carta/animacoes/${l}/${id}.gif`, segundos, bytes: statSync(f).size };
}

async function imprime(b, origem, l) {
  const k = c[l], t = textos[l];
  const projetos = new Map(t.projetos.map(p => [p.id, p]));
  for (const f of t.projetos.map(p => `${p.id}.jpg`))
    if (!existsSync(path.join(QUADROS, l, f))) throw new Error(`falta a imagem ${l}/${f}: rode npm run build (sem --sem-quadros)`);
  const gifs = new Map(t.projetos.map(p => [p.id, gifDe(l, p.id)]));
  const qr = new Map();
  const svg = u => QRCode.toString(u, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0B1424', light: '#0000' } })
    .then(s => s.replace('<svg ', '<svg aria-hidden="true" '));
  qr.set('site', await svg(c.site));
  qr.set('youtube', await svg(c.contatos.youtube));
  for (const p of t.projetos) qr.set(p.id, await svg(gifs.get(p.id).url));
  const html = documento({ l, c, k, ui: t.ui, projetos, qr, gifs, youtube: JSON.parse(readFileSync(path.join(RAIZ, 'data', 'stats.json'), 'utf8')), fontes: cssFontes(origem), css: readFileSync(path.join(AQUI, 'carta.css'), 'utf8') });
  mkdirSync(path.join(TRAB, 'html'), { recursive: true });
  writeFileSync(path.join(TRAB, 'html', `${l}.html`), html);   // para conferir no navegador
  paginas.set(`/_carta/${l}.html`, html);

  const ctx = await b.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });   // A4 em 96 dpi
  await ctx.route(u => !u.href.startsWith(origem), rota => rota.abort());
  const pg = await ctx.newPage();
  const erros = [];
  pg.on('pageerror', e => erros.push(String(e)));
  pg.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  pg.on('requestfailed', q => erros.push('não carregou: ' + q.url()));
  await pg.emulateMedia({ media: 'print' });
  await pg.goto(`${origem}/_carta/${l}.html`, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  // o botão de play vai para um canto da imagem sem rótulo da cena (posicionaPlay, em modelo.mjs)
  for (const m of await pg.evaluate(posicionaPlay))
    if (!m.livre) console.log(`aviso: ${l}: nenhum canto de ${m.imagem} está vazio, o botão de play cobre parte da cena`);
  // nada pode passar da margem: o texto que não cabe numa página sumiria do PDF
  const r = await pg.evaluate(() => {
    const fontes = [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family.replace(/"/g, '')} ${f.weight}`);
    const imagens = [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src);
    const fora = [];
    document.querySelectorAll('.pg').forEach((pg, n) => {
      const cs = getComputedStyle(pg), pr = pg.getBoundingClientRect();
      const caixa = { l: pr.left + parseFloat(cs.paddingLeft), r: pr.right - parseFloat(cs.paddingRight), t: pr.top + parseFloat(cs.paddingTop), b: pr.bottom - parseFloat(cs.paddingBottom) };
      pg.querySelectorAll('*').forEach(el => {
        if (el.closest('.sangra') === el) return;   // faixa que vai de propósito até a borda
        const e = el.getBoundingClientRect();
        if (!e.width && !e.height) return;
        if (getComputedStyle(el).display === 'inline') return;
        const dentroSangra = el.closest('.sangra');
        const lim = dentroSangra ? { ...caixa, b: pr.bottom - parseFloat(getComputedStyle(dentroSangra).paddingBottom) } : caixa;
        if (e.right > lim.r + .5 || e.left < lim.l - .5 || e.bottom > lim.b + .5 || e.top < lim.t - .5)
          fora.push(`página ${n + 1}: ${el.tagName.toLowerCase()}.${el.className && el.className.baseVal === undefined ? el.className : ''} "${(el.textContent || el.getAttribute('alt') || '').trim().slice(0, 50)}"`);
      });
    });
    return { fontes, imagens, fora, paginas: document.querySelectorAll('.pg').length };
  });
  const faltaFonte = ['IBM Plex Sans 400', 'IBM Plex Sans 500', 'IBM Plex Sans 600', 'IBM Plex Mono 500'].filter(f => !r.fontes.includes(f));
  const problemas = [
    ...erros,
    ...faltaFonte.map(f => `fonte não carregou: ${f}`),
    ...r.imagens.map(i => `imagem não carregou: ${i}`),
    ...[...new Set(r.fora)].slice(0, 12).map(f => `passa da margem: ${f}`)
  ];
  if (previa || problemas.length) {
    const pasta = path.join(TRAB, 'previa');
    mkdirSync(pasta, { recursive: true });
    for (let i = 0; i < r.paginas; i++) await pg.locator('.pg').nth(i).screenshot({ path: path.join(pasta, `${l}-${i + 1}.png`) });
  }
  if (problemas.length) { await ctx.close(); throw new Error(`${l}:\n  ${problemas.join('\n  ')}\n  (prévia das páginas em tools/carta/trabalho/previa)`); }
  mkdirSync(SAIDA, { recursive: true });
  const destino = path.join(SAIDA, k.arquivo);
  await pg.pdf({ path: destino, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  await ctx.close();
  const pdf = readFileSync(destino);
  const nPaginas = (pdf.toString('latin1').match(/\/Type\s*\/Page(?!s)/g) || []).length;
  if (nPaginas && nPaginas !== r.paginas) throw new Error(`${l}: o PDF saiu com ${nPaginas} páginas e a carta tem ${r.paginas}`);
  const mb = n => (n / 1024 / 1024).toFixed(1);
  const totalGifs = [...gifs.values()].reduce((s, g) => s + g.bytes, 0);
  console.log(`${l}: carta/${k.arquivo} (${r.paginas} páginas, ${mb(pdf.length)} MB) e ${gifs.size} GIFs em carta/animacoes/${l}/ (${mb(totalGifs)} MB)`);
  return r.paginas;
}

// o cartão do Contato diz quantas páginas a carta tem ("PDF, 8 páginas"): confere em todos os idiomas
function conferePaginas(n) {
  const arquivos = ['index.html', ...['pt-PT', 'es', 'en'].map(l => `i18n/${l}.js`)];
  const errados = arquivos.filter(f => {
    const m = /PDF, (\d+) (páginas|pages)/.exec(readFileSync(path.join(RAIZ, f), 'utf8'));
    return !m || +m[1] !== n;
  });
  if (errados.length) throw new Error(`a carta tem ${n} páginas: atualize "PDF, N páginas" (chave ca3) em ${errados.join(', ')}`);
}

// Os PDFs mudam e o endereço não: o celular e o CDN do GitHub Pages guardam a cópia antiga.
// Cada link de PDF do site leva ?v= com um resumo dos PDFs de carta/, que muda quando um deles muda.
function versiona() {
  const pasta = path.join(RAIZ, 'carta');
  const h = createHash('sha1');
  for (const f of readdirSync(pasta).filter(f => f.endsWith('.pdf')).sort()) h.update(f).update(readFileSync(path.join(pasta, f)));
  const v = h.digest('hex').slice(0, 10);
  for (const [f, troca] of [
    ['index.html', s => s.replace(/(carta\/[a-z0-9-]+\.pdf)(\?v=[0-9a-f]*)?(?=")/g, `$1?v=${v}`)],
    ['script.js', s => s.replace(/const CARTA_V='[0-9a-f]*'/, `const CARTA_V='${v}'`)],
  ]) {
    const arq = path.join(RAIZ, f), antes = readFileSync(arq, 'utf8'), depois = troca(antes);
    if (f === 'script.js' && !/const CARTA_V='/.test(antes)) throw new Error('script.js: falta const CARTA_V');
    if (depois !== antes) writeFileSync(arq, depois);
  }
  console.log(`links dos PDFs com ?v=${v}`);
}
if (opcoes.includes('--so-versao')) { versiona(); process.exit(0); }

// ---------- execução ----------
const srv = await servidor();
const origem = `http://127.0.0.1:${srv.address().port}`;
const inicio = Date.now();
let b = null;
try {
  if (!semQuadros) {
    console.log(semGif ? 'fotografando as imagens' : `fotografando as imagens e gravando os GIFs, ${Math.min(paralelo, idiomas.length)} idioma(s) por vez`);
    await emParalelo(idiomas, paralelo, async l => {
      const navegador = await abreChrome();
      try {
        await fotografa(navegador, origem, l, console.log);
        if (!semGif) await gravaGifs(navegador, origem, l, console.log);
      } finally { await navegador.close(); }
    });
  }
  b = await abreChrome();
  const contagens = new Set();
  for (const l of idiomas) contagens.add(await imprime(b, origem, l));
  for (const n of contagens) conferePaginas(n);
  versiona();
  console.log(`pronto em ${Math.round((Date.now() - inicio) / 1000)} s`);
} catch (e) {
  console.error('\n' + (e && e.message || e));
  process.exitCode = 1;
} finally {
  if (b) await b.close();
  srv.close();
}
