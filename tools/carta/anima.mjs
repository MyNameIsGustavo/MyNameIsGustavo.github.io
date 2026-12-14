// Grava o loop de uma animação 3D do site como GIF. O tempo da cena avança quadro a quadro
// (o resultado não depende da velocidade da máquina) e, embaixo do palco, uma barra mostra a
// etapa atual: o progresso das etapas, o nome e a frase, como os botões de capítulo do site.
import pngjs from 'pngjs';
import gifenc from 'gifenc';   // pacotes CommonJS: as funções vêm do export padrão

const { PNG } = pngjs;
const { GIFEncoder, quantize, applyPalette } = gifenc;

// janela de 640 px: o palco tem 576 px e os rótulos ficam no tamanho mínimo do site (11 px);
// na densidade 1,25 o GIF sai com 720 px de largura, a 10 quadros por segundo
export const GIF = { largura: 640, altura: 900, densidade: 1.25, fps: 10 };

// barra da etapa: as cores e as fontes do site
const CSS = `
#projetos .pj-palco{border:0!important;border-radius:0!important}
#gif-etapa{position:absolute;z-index:9999;box-sizing:border-box;padding:10px 14px 0;background:#08101C;color:#ECE8E1;font:400 12.5px/1.35 "IBM Plex Sans",sans-serif;overflow:hidden}
#gif-etapa ol{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;margin:0 0 9px;padding:0;list-style:none}
#gif-etapa li{height:2px;background:rgba(236,232,225,.16)}
#gif-etapa li i{display:block;height:100%;background:#C9A96E}
#gif-etapa .l1{display:flex;align-items:baseline;gap:8px;font-size:14px;font-weight:600;line-height:1.3}
#gif-etapa .l1 b{font-weight:600;color:#C9A96E}
#gif-etapa .marca{margin-left:auto;font:500 12px/1 "IBM Plex Mono",monospace}
#gif-etapa .marca b{font-weight:500;color:#C9A96E}
#gif-etapa p{margin:3px 0 0;color:#AFB4BD}
`;

// A cena já abriu parada (movimento reduzido: o motor nunca mede a velocidade nem baixa a
// resolução). Aqui ela muda de enquadramento, a barra entra embaixo do palco e o palco vai para
// o meio da janela. Devolve o recorte a fotografar e a duração do loop.
export async function prepara(pg, id, capitulos) {
  await pg.addStyleTag({ content: CSS });
  await pg.evaluate(id => new Promise(ok => {
    document.querySelector(`#pj-${id} .pj-palco`).scrollIntoView({ block: 'center', behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(ok));
  }), id);
  return pg.evaluate(([id, capitulos]) => {
    const p = document.getElementById('projetos')._palco;
    p.pausar();
    // enquadramento do GIF: sem o deslize lento (com t = 0 ele some) e, na passagem de uma vista
    // para outra, um corte seco no meio do caminho, que cai junto com a troca de etapa; o
    // movimento da câmera mudaria a imagem inteira a cada quadro e triplicaria o arquivo
    const enquadra = p.enquadra;
    p.enquadra = function () {
      const t = this.t, v = this.inst.vista;
      this.t = 0;
      if (v && v[2] > 0 && v[2] < 1) this.inst.vista = [v[0], v[1], v[2] < .5 ? 0 : 1];
      try { enquadra.call(this); } finally { this.t = t; this.inst.vista = v; }
    };
    const palco = document.querySelector(`#pj-${id} .pj-palco`);
    const b = document.createElement('div');
    b.id = 'gif-etapa';
    b.innerHTML = `<ol>${capitulos.map(() => '<li><i></i></li>').join('')}</ol><div class="l1"><b></b><span></span><span class="marca">gustavo<b>.</b>rocha</span></div><p></p>`;
    document.body.append(b);
    const r = palco.getBoundingClientRect();
    Object.assign(b.style, { left: r.left + scrollX + 'px', top: r.bottom + scrollY + 'px', width: r.width + 'px' });
    // a barra tem a altura da etapa de frase mais longa: o recorte é o mesmo em todos os quadros
    let alto = 0;
    for (const c of capitulos) {
      b.querySelector('p').textContent = c.legenda;
      alto = Math.max(alto, b.scrollHeight);
    }
    b.style.height = Math.ceil(alto + 11) + 'px';
    const C = (p.cena.CAPITULOS || []).map(c => c.inicio);
    if (C.length !== capitulos.length) throw new Error(`${id}: a cena tem ${C.length} capítulos e o texto tem ${capitulos.length}`);
    window.__etapa = { C, dur: p.dur, capitulos };
    if (r.top < 0 || r.bottom + b.offsetHeight > innerHeight) throw new Error(`${id}: o palco e a barra não cabem na janela`);
    return { x: r.left, y: r.top, width: r.width, height: r.height + b.offsetHeight, dur: p.dur };
  }, [id, capitulos]);
}

// leva a cena ao tempo t, atualiza a barra e espera o quadro desenhar
function vai(pg, t) {
  return pg.evaluate(t => new Promise(ok => {
    const p = document.getElementById('projetos')._palco, { C, dur, capitulos } = window.__etapa;
    p.vaiPara(t);
    let i = 0;
    for (let k = 0; k < C.length; k++) if (t >= C[k]) i = k;
    const b = document.getElementById('gif-etapa');
    b.querySelectorAll('li i').forEach((el, k) => {
      const fim = C[k + 1] ?? dur;
      el.style.width = (k < i ? 100 : k > i ? 0 : Math.min(100, (t - C[k]) / (fim - C[k]) * 100)) + '%';
    });
    b.querySelector('.l1 b').textContent = i + 1;
    b.querySelector('.l1 span').textContent = capitulos[i].nome;
    b.querySelector('p').textContent = capitulos[i].legenda;
    requestAnimationFrame(() => requestAnimationFrame(ok));
  }), t);
}

// fotografa o loop inteiro: um PNG por quadro
export async function grava(pg, recorte, fps = GIF.fps) {
  const n = Math.round(recorte.dur * fps), quadros = [];
  const clip = { x: recorte.x, y: recorte.y, width: recorte.width, height: recorte.height };
  for (let f = 0; f < n; f++) {
    await vai(pg, f / fps);
    quadros.push(await pg.screenshot({ clip, type: 'png', animations: 'disabled', caret: 'hide' }));
  }
  return quadros;
}

// GIF com uma paleta só para o loop inteiro; em cada quadro, o pixel que não mudou fica
// transparente e mostra o quadro anterior, o que deixa o arquivo bem menor
export function codifica(quadros, fps = GIF.fps, { quase = 6 } = {}) {
  const le = b => PNG.sync.read(b);
  const primeiro = le(quadros[0]);
  const { width: w, height: h } = primeiro;
  // a paleta sai de uma amostra espalhada pelo loop, para pegar as cores de todas as etapas
  const passo = Math.max(1, Math.floor(quadros.length / 24));
  const amostra = [];
  for (let i = 0; i < quadros.length; i += passo) amostra.push(i === 0 ? primeiro.data : le(quadros[i]).data);
  const junta = new Uint8Array(amostra.reduce((s, a) => s + a.length, 0));
  let o = 0;
  for (const a of amostra) { junta.set(a, o); o += a.length; }
  const cores = quantize(junta, 255, { format: 'rgb565' });
  const T = cores.length;                       // índice transparente: fora das cores da imagem
  const paleta = [...cores, [0, 0, 0]];
  while (paleta.length < 256) paleta.push([0, 0, 0]);
  // diferenças pequenas entre duas cores da paleta contam como "não mudou": tira o chuvisco
  const perto = new Uint8Array(T * T);
  const lim = quase * quase * 3;
  for (let a = 0; a < T; a++) for (let b = 0; b < T; b++) {
    const [r1, g1, b1] = cores[a], [r2, g2, b2] = cores[b];
    perto[a * T + b] = (r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2 <= lim ? 1 : 0;
  }

  const gif = GIFEncoder();
  const atraso = Math.round(1000 / fps);
  let tela = null, pendente = null;
  const escreve = q => gif.writeFrame(q.idx, w, h, q.primeiro
    ? { palette: paleta, delay: q.delay, repeat: 0, dispose: 1 }
    : { delay: q.delay, transparent: true, transparentIndex: T, dispose: 1 });
  for (let i = 0; i < quadros.length; i++) {
    const img = i === 0 ? primeiro : le(quadros[i]);
    if (img.width !== w || img.height !== h) throw new Error(`quadro ${i} com tamanho diferente`);
    const idx = applyPalette(img.data, cores, 'rgb565');
    if (!tela) { tela = idx.slice(); pendente = { idx, delay: atraso, primeiro: true }; continue; }
    const saida = new Uint8Array(idx.length);
    let mudou = false;
    for (let p = 0; p < idx.length; p++) {
      const a = idx[p], b = tela[p];
      if (a === b || perto[a * T + b]) saida[p] = T;
      else { saida[p] = a; tela[p] = a; mudou = true; }
    }
    if (!mudou) { pendente.delay += atraso; continue; }   // quadro igual: o anterior fica mais tempo
    escreve(pendente);
    pendente = { idx: saida, delay: atraso };
  }
  escreve(pendente);
  gif.finish();
  return { bytes: gif.bytes(), largura: w, altura: h, quadros: quadros.length };
}

// duração e número de quadros de um GIF, lidos dos blocos do arquivo
export function leGif(b) {
  const tipo = b.toString('latin1', 0, 6);
  if (tipo !== 'GIF89a' && tipo !== 'GIF87a') throw new Error('não é um GIF');
  let i = 13, cs = 0, quadros = 0;
  if (b[10] & 0x80) i += 3 * (1 << ((b[10] & 7) + 1));
  const pulaBlocos = () => { while (b[i] !== 0) { if (i >= b.length) throw new Error('GIF cortado'); i += b[i] + 1; } i++; };
  while (i < b.length) {
    const t = b[i++];
    if (t === 0x3B) return { segundos: cs / 100, quadros };
    if (t === 0x21) {
      if (b[i] === 0xF9) cs += b[i + 3] | (b[i + 4] << 8);   // controle gráfico: o atraso do quadro
      i++;
      pulaBlocos();
    } else if (t === 0x2C) {
      quadros++;
      const f = b[i + 8];
      i += 9;
      if (f & 0x80) i += 3 * (1 << ((f & 7) + 1));
      i++;
      pulaBlocos();
    } else throw new Error('GIF com bloco desconhecido');
  }
  throw new Error('GIF sem o fim do arquivo');
}
