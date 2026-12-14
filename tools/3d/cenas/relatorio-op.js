// Relatório da ordem de produção: o modo de preparo impresso que fica na bancada de cada setor.
// Planta baixa da fábrica vista do alto. Os setores ficam em ilhas ao longo de um caminho em S,
// do PCP (canto superior esquerdo) até a porta do estoque (canto inferior direito).
// O PCP abre a OP no Protheus, a receita passa de 1 para 10 e a impressora distribui uma folha
// por setor. Um carrinho sai do almoxarifado; em cada ilha o operário consulta a folha, pega as
// peças, executa o passo e marca o check. O sofá vai ganhando estrutura, espuma e capa, como um
// bolo montado camada por camada, e entra no estoque embalado e etiquetado.
import * as THREE from 'three';
import { COR, mat, matU, mesh, rbox, chao, rotulo, textura, placaTex, linha, rr,
  brilho, halo, clamp, lerp, ss, sub, ease, saida, janela,
  DatabaseCylinder, Monitor, Worker, StatusBadge } from '../lib/index.js';

export const CAMERA = { az: -.35, el: .72 };
export const DURACAO = 20;
export const FINAL = 18.95;
// início de cada capítulo e o quadro que o resume quando a animação está parada
export const CAPITULOS = [
  { inicio: 0, quadro: 2.3 },
  { inicio: 2.95, quadro: 4.3 },
  { inicio: 5, quadro: 9.6 },
  { inicio: 16, quadro: 18.95 }
];
export const TIMELINE = [
  { inicio: 0.15, duracao: 1.0, acao: 'op' },          // a OP acende na tela do PCP
  { inicio: 1.05, duracao: 1.6, acao: 'receita' },     // a receita passa de 1 para 10
  { inicio: 2.95, duracao: 1.7, acao: 'folhas' },      // uma folha voa para cada setor
  { inicio: 5.0, duracao: 0.95, acao: 'separa' },      // o almoxarifado carrega o carrinho
  { inicio: 5.95, duracao: 11.5, acao: 'setores' },    // o carrinho percorre o S, setor por setor
  { inicio: 14.3, duracao: 1.5, acao: 'relatorio' },   // a folha da montagem em close
  { inicio: 17.45, duracao: 0.85, acao: 'estoque' },   // o sofá embalado entra no estoque
  { inicio: 19.35, duracao: 0.65, acao: 'reinicio' }
];

// ---------- planta ----------
const ZR = [-3.9, 0, 3.9];                // centro das ilhas em cada fileira
const ZL = ZR.map(z => z + 1.65);         // faixa do carrinho, na frente das ilhas
const IW = 3.1, ID = 2.2;                 // tamanho de cada ilha
const YP = .06, YI = .14;                 // topo do piso e das ilhas
// setores na ordem do caminho: [x, fileira]
const SETORES = [[0, 0], [4.4, 0], [4.4, 1], [0, 1], [-4.4, 1], [-4.4, 2], [0, 2]];
const ALMOX = 0, CORTE = 1, COSTURA = 2, MARC = 3, ESPUMA = 4, MONT = 5, EMB = 6;
const PCP = [-4.4, ZR[0]];
// paradas do carrinho em cada setor: [chega, sai]
const PARADAS = [[0, 5.95], [6.6, 7.5], [8.75, 9.65], [10.25, 11.15], [11.75, 12.65], [13.9, 15.9], [16.5, 17.45]];
const T_EST = 18.3;                       // o carrinho termina dentro do estoque
const CARGA = 5.0;                        // o almoxarifado começa a carregar o carrinho
const SAI_F = i => 2.95 + i * .15, VOO = .8;
const FIM = 19.35;                        // começa a volta ao estado inicial
const CAMINHO = [[-1.8, ZL[0]], [6.75, ZL[0]], [6.75, ZL[1]], [-6.75, ZL[1]], [-6.75, ZL[2]], [5.0, ZL[2]]];
const EST = { x0: 3.6, x1: 6.1, z0: 4.55, z1: 6.6, h: 1.9 };      // prédio do estoque
const TECIDO = '#A65A47', ESPUMA_C = '#E6D394', MADEIRA = '#B88A57', KRAFT = '#B98F5C';
const TOM = ['#BA9649', '#AB5A48', '#7469AE', '#B88A57', '#E6D394', '#249F9C', '#C9A27A'];
const ICONES = ['tigela', 'batedor', 'forma', 'recheio', 'espatula', 'caixa'];
// montagem: a folha sobe em close e os passos vão sendo marcados
const MT = PARADAS[MONT][0];
const REL = { sobe: [MT + .4, MT + .8], desce: [MT + 1.55, MT + 1.9], ing: MT + .75, passos: MT + 1.05 };

export async function build({ textos }) {
  let T = textos;
  const scene = new THREE.Scene();
  const encaram = [];
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const az = CAMERA.az, el = CAMERA.el;
  // eixos da tela no mundo: direita, cima e na direção da câmera
  const CR = V(Math.cos(az), 0, -Math.sin(az));
  const CU = V(-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el));
  const CD = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));

  const cils = new Map();
  const cilG = (r, h, seg = 20, r2 = r) => {
    const k = [r, h, seg, r2].join();
    let g = cils.get(k);
    if (!g) { g = new THREE.CylinderGeometry(r, r2, h, seg); cils.set(k, g); }
    return g;
  };
  const pc = (w, h, d, x, y, z, m, pai, r = .015) => { const o = mesh(rbox(w, h, d, r), m); o.position.set(x, y, z); pai.add(o); return o; };
  const cil = (r, h, m, pai, x, y, z, seg = 20) => { const o = mesh(cilG(r, h, seg), m); o.position.set(x, y, z); pai.add(o); return o; };
  const aco = mat(COR.aco, { metalness: .35, roughness: .45 });
  const marinho = mat(COR.marinho, { roughness: .8 });
  const topoM = mat('#C3CAD6', { roughness: .6 });
  const caixaM = mat(COR.mostarda, { roughness: .9 });

  scene.add(chao(90, .3));
  const piso = mesh(rbox(15.6, .06, 12.9, .3), mat('#132038', { roughness: .95 }));
  piso.position.set(0, .03, .75); scene.add(piso);

  // ---------- caminho do carrinho e faixa pintada no piso ----------
  const cp = new THREE.CurvePath();
  {
    const P = CAMINHO.map(([x, z]) => new THREE.Vector2(x, z));
    let ini = P[0];
    for (let i = 1; i < P.length - 1; i++) {
      const a = P[i - 1], b = P[i], c = P[i + 1], r = .85;
      const A = b.clone().addScaledVector(b.clone().sub(a).normalize(), -r);
      const B = b.clone().addScaledVector(c.clone().sub(b).normalize(), r);
      cp.add(new THREE.LineCurve(ini, A));
      cp.add(new THREE.QuadraticBezierCurve(A, b.clone(), B));
      ini = B;
    }
    cp.add(new THREE.LineCurve(ini, P[P.length - 1]));
  }
  const LC = cp.getLength();
  const em = (s, out = new THREE.Vector2()) => cp.getPoint(clamp(s / LC), out);
  const uDe = (x, z) => {
    let m = 1e9, u = 0;
    for (let i = 0; i <= 2000; i++) {
      const p = cp.getPoint(i / 2000), d = (p.x - x) ** 2 + (p.y - z) ** 2;
      if (d < m) { m = d; u = i / 2000 * LC; }
    }
    return u;
  };
  const US = SETORES.map(([x, f]) => uDe(x, ZL[f]));
  const UPORTA = uDe(EST.x0 + .05, ZL[2]);
  const faixa = (larg, cor, y, off = 0) => {
    const n = Math.ceil(UPORTA / .06), pos = [], ind = [];
    for (let i = 0; i <= n; i++) {
      const s = UPORTA * i / n;
      const p = em(s), q = em(Math.min(UPORTA, s + .02)), r = em(Math.max(0, s - .02));
      const tx = q.x - r.x, tz = q.y - r.y, l = Math.hypot(tx, tz) || 1;
      const nx = -tz / l, nz = tx / l;
      pos.push(p.x + nx * (off + larg / 2), y, p.y + nz * (off + larg / 2), p.x + nx * (off - larg / 2), y, p.y + nz * (off - larg / 2));
      if (i) { const k = i * 2; ind.push(k - 2, k, k - 1, k - 1, k, k + 1); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(ind); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat(cor, { roughness: .95 })); m.receiveShadow = true; scene.add(m);
  };
  faixa(.92, '#1C2B46', YP + .002);
  for (const o of [-.43, .43]) faixa(.035, '#3A4B6A', YP + .004, o);
  {
    const n = Math.floor(UPORTA / .5), geo = new THREE.BoxGeometry(.24, .004, .045);
    const im = new THREE.InstancedMesh(geo, mat('#4D5E80', { roughness: .9 }), n);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), um = V(1, 1, 1);
    for (let i = 0; i < n; i++) {
      const s = .25 + i * .5, p = em(s), a = em(s + .02), b = em(s - .02);
      e.set(0, Math.atan2(-(a.y - b.y), a.x - b.x), 0); q.setFromEuler(e);
      M.compose(V(p.x, YP + .006, p.y), q, um); im.setMatrixAt(i, M);
    }
    im.receiveShadow = true; scene.add(im);
  }

  // ---------- texturas ----------
  const SERIFA = 'Georgia, "Times New Roman", serif';
  const serif = (c, txt, x, y, maxW, px, cor, alinha = 'left', estilo = 'italic 600') => {
    let s = px;
    do { c.font = `${estilo} ${s}px ${SERIFA}`; s -= 1; } while (c.measureText(txt).width > maxW && s > 12);
    c.fillStyle = cor; c.textAlign = alinha; c.textBaseline = 'middle'; c.fillText(txt, x, y);
    return c.measureText(txt).width;
  };
  const losango = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fill(); };
  const ponto = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  const risco = (c, x0, x1, y, k, cor, esp = 3) => { if (k <= 0) return; c.fillStyle = cor; c.fillRect(x0 - 4, y - esp / 2, (x1 - x0 + 8) * k, esp); };
  const marca = (c, x, y, s, k, cor) => {           // caixinha de check
    c.strokeStyle = '#8D98AB'; c.lineWidth = 2; rr(c, x, y - s / 2, s, s, 4); c.stroke();
    if (k <= 0) return;
    c.save(); c.globalAlpha = k; c.strokeStyle = cor; c.lineWidth = s * .16; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x + s * .2, y); c.lineTo(x + s * .42, y + s * .22); c.lineTo(x + s * .84, y - s * .28); c.stroke(); c.restore();
  };

  // tela do PCP: a OP aberta no Protheus e os setores concluídos
  const tela = { on: 0, l: [0, 0, 0, 0], feitos: 0 };
  const desenhaTela = (c, W, H) => {
    const e = tela;
    if (e.on < .01) return;
    c.globalAlpha = e.on;
    c.fillStyle = '#16263F'; c.fillRect(0, 0, W, 56);
    linha(c, T.tela.titulo, 26, 29, W * .62, 22, 600, COR.marfim);
    linha(c, 'Protheus', W - 26, 29, W * .3, 20, 500, COR.ouro2, 'right');
    c.globalAlpha = e.on * e.l[0];
    linha(c, `OP ${T.op}`, 26, 104, W * .7, 46, 600, COR.marfim);
    [[T.tela.produto, T.produto], [T.tela.quantidade, '10'], [T.tela.data, T.tela.dataValor]].forEach(([a, b], i) => {
      c.globalAlpha = e.on * e.l[i + 1];
      const y = 166 + i * 42;
      linha(c, a, 26, y, W * .36, 20, 400, COR.cinza);
      linha(c, b, W * .42, y, W * .54, 22, 600, COR.marfim);
    });
    c.globalAlpha = e.on;
    c.fillStyle = 'rgba(236,232,225,.12)'; c.fillRect(26, H - 76, W - 52, 2);
    linha(c, T.tela.setores, 26, H - 38, W * .44, 19, 400, COR.cinza);
    for (let i = 0; i < 7; i++) {
      c.fillStyle = i < e.feitos ? COR.ok : 'rgba(236,232,225,.16)';
      rr(c, W - 26 - (7 - i) * 36 + 6, H - 52, 28, 28, 5); c.fill();
    }
    c.globalAlpha = 1;
  };

  // cartão de receita: "Rende 1" riscado vira "Rende 10" e as quantidades se multiplicam
  const rec = { r: 0, n: 0, q: [0, 0, 0, 0, 0], chave: '' };
  const texRec = textura(900, 588, (c, w, h) => {
    const e = rec, tinta = '#A4553F';
    c.fillStyle = '#F2E9D8'; rr(c, 0, 0, w, h, 18); c.fill();
    c.strokeStyle = tinta; c.lineWidth = 3; rr(c, 18, 18, w - 36, h - 36, 12); c.stroke();
    c.lineWidth = 1.4; rr(c, 29, 29, w - 58, h - 58, 7); c.stroke();
    c.fillStyle = tinta;
    for (let x = 52; x <= w - 52; x += 20) { ponto(c, x, 23.5, 1.8); ponto(c, x, h - 23.5, 1.8); }
    for (let y = 52; y <= h - 52; y += 20) { ponto(c, 23.5, y, 1.8); ponto(c, w - 23.5, y, 1.8); }
    [[23.5, 23.5], [w - 23.5, 23.5], [23.5, h - 23.5], [w - 23.5, h - 23.5]].forEach(([x, y]) => losango(c, x, y, 8));
    serif(c, `${T.receita}: ${T.produto}`, w / 2, 80, w - 150, 44, '#5A3A2E', 'center');
    c.fillStyle = tinta; c.fillRect(w / 2 - 190, 118, 160, 1.5); c.fillRect(w / 2 + 30, 118, 160, 1.5); losango(c, w / 2, 118.75, 6);
    // rendimento
    const wr = serif(c, T.rende1, w / 2 - 22, 160, w / 2 - 80, 30, e.r > 0 ? '#9C8676' : '#5A3A2E', 'right', 'italic 500');
    risco(c, w / 2 - 22 - wr, w / 2 - 22, 160, e.r, tinta);
    if (e.n > 0) { c.save(); c.globalAlpha = e.n; serif(c, T.rende10, w / 2 + 22, 160, w / 2 - 80, 34, tinta, 'left', 'italic 700'); c.restore(); }
    serif(c, T.ingredientes, 66, 220, 400, 30, '#5A3A2E');
    c.fillStyle = tinta; c.fillRect(66, 240, c.measureText(T.ingredientes).width, 1.5);
    T.itens.forEach(([d, q1, q10], i) => {
      const y = 282 + i * 52, k = e.q[i];
      linha(c, d, 68, y, 330, 25, 400, '#3E2C24'); const wd = c.measureText(d).width;
      linha(c, q1, 640, y, 150, 25, 500, k > 0 ? '#9C8676' : '#3E2C24', 'right'); const wq = c.measureText(q1).width;
      risco(c, 640 - wq, 640, y, k, tinta, 2.5);
      c.fillStyle = '#B89A86';
      for (let x = 68 + wd + 12; x < 640 - wq - 12; x += 10) c.fillRect(x, y + 7, 2, 2);
      if (k > 0) { c.save(); c.globalAlpha = clamp(k * 1.6 - .6); linha(c, q10, w - 66, y, 170, 27, 700, tinta, 'right'); c.restore(); }
    });
  });

  // folha da montagem em close: cabeçalho, ingredientes a separar e modo de preparo
  const relE = { ing: [0, 0, 0, 0], ps: [0, 0, 0, 0, 0], chave: '' };
  const bolo = (c, x, y, r, cor) => {           // pequeno ícone de bolo no canto da folha
    c.save(); c.strokeStyle = cor; c.fillStyle = cor; c.lineWidth = Math.max(2, r * .09); c.lineJoin = 'round';
    rr(c, x - r * .8, y - r * .05, r * 1.6, r * .7, r * .1); c.stroke();
    c.beginPath(); c.moveTo(x - r * .8, y + r * .28); c.lineTo(x + r * .8, y + r * .28); c.stroke();
    c.beginPath(); c.moveTo(x - r * .8, y + r * .05);
    for (let i = 0; i <= 8; i++) c.quadraticCurveTo(x - r * .8 + (i - .5) * r * .2, y + r * (i % 2 ? .22 : .12), x - r * .8 + i * r * .2, y + r * .05);
    c.stroke();
    c.fillRect(x - r * .04, y - r * .45, r * .08, r * .4);
    c.beginPath(); c.ellipse(x, y - r * .58, r * .07, r * .12, 0, 0, Math.PI * 2); c.fill();
    c.fillRect(x - r, y + r * .72, r * 2, r * .08);
    c.restore();
  };
  const texRel = textura(1100, 660, (c, w, h) => {
    const e = relE, tinta = '#1D2F4D', fraco = '#5B6B85', regra = '#CBD1DC', ok = '#2F8F5B';
    c.fillStyle = '#F7F4EE'; c.fillRect(0, 0, w, h);
    linha(c, T.relatorio.titulo, 44, 46, 520, 25, 500, fraco);
    linha(c, `OP ${T.op}`, 44, 88, 520, 44, 600, tinta);
    bolo(c, w - 84, 70, 40, tinta);
    const campos = [[T.tela.produto, T.produto, 44, 300], [T.relatorio.quantidade, '10', 360, 150], [T.relatorio.departamento, T.departamentos[MONT], 530, 330], [T.relatorio.data, T.tela.dataValor, 880, 170]];
    c.fillStyle = regra; c.fillRect(44, 124, w - 88, 2);
    campos.forEach(([a, b, x, mw]) => { linha(c, a, x, 150, mw, 19, 400, fraco); linha(c, b, x, 182, mw, 25, 600, tinta); });
    c.fillStyle = regra; c.fillRect(44, 210, w - 88, 2); c.fillRect(578, 232, 2, h - 262);
    // ingredientes (separar)
    linha(c, T.relatorio.separar, 44, 256, 510, 31, 600, tinta);
    const cx = [44, 160, 420];
    T.relatorio.colunas.forEach((col, i) => linha(c, col, cx[i], 302, i === 1 ? 240 : 100, 19, 500, fraco));
    T.relatorio.itens.forEach(([cod, d, q], i) => {
      const y = 346 + i * 52;
      c.fillStyle = regra; c.fillRect(44, y - 26, 510, 1);
      linha(c, cod, cx[0], y, 105, 24, 500, tinta);
      linha(c, d, cx[1], y, 250, 24, 400, tinta);
      linha(c, q, cx[2], y, 86, 24, 600, tinta);
      marca(c, 516, y, 28, e.ing[i], ok);
    });
    // modo de preparo
    linha(c, T.relatorio.preparo, 612, 256, 440, 31, 600, tinta);
    T.relatorio.passos.forEach((ps, i) => {
      const y = 316 + i * 62;
      marca(c, 612, y, 30, e.ps[i], ok);
      linha(c, `${i + 1}. ${ps}`, 660, y, w - 700, 27, e.ps[i] > .5 ? 500 : 400, tinta);
    });
  });

  // folhinha das pranchetas (sem texto)
  const texFolha = textura(132, 172, (c, w, h) => {
    c.fillStyle = '#F7F4EE'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1D2F4D'; c.fillRect(10, 10, w - 20, 18);
    c.fillStyle = '#AEB7C6';
    for (let i = 0; i < 4; i++) c.fillRect(12, 42 + i * 13, (i % 2 ? .55 : .8) * (w - 24), 5);
    for (let i = 0; i < 4; i++) { c.strokeStyle = '#8D98AB'; c.lineWidth = 2; c.strokeRect(12, 104 + i * 15, 9, 9); c.fillRect(28, 106 + i * 15, w * .55, 5); }
  });
  texFolha.desenha();
  // tecido do corte com os moldes riscados
  const texMolde = textura(512, 144, (c, w, h) => {
    c.fillStyle = TECIDO; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
    c.strokeStyle = 'rgba(242,238,230,.8)'; c.lineWidth = 3; c.setLineDash([10, 7]);
    rr(c, 24, 22, 150, 100, 14); c.stroke(); rr(c, 196, 30, 120, 86, 30); c.stroke(); rr(c, 340, 18, 148, 108, 8); c.stroke();
    c.setLineDash([]);
  });
  texMolde.desenha();
  // etiqueta da embalagem: código de barras, OP e unidade
  const texEtq = textura(256, 160, (c, w, h) => {
    c.fillStyle = COR.papel; rr(c, 3, 3, w - 6, h - 6, 10); c.fill();
    c.fillStyle = '#1D2F4D';
    let s = 97;
    for (let x = 20; x < w - 20;) { s = (s * 16807) % 2147483647; const bw = 2 + (s % 3) * 2; c.fillRect(x, 18, bw, 74); x += bw + 3 + (s >> 3) % 3 * 2; }
    linha(c, T.op, 20, 122, w * .55, 32, 600, '#1D2F4D');
    linha(c, '1/10', w - 20, 122, w * .32, 32, 600, '#1D2F4D', 'right');
  });

  // ---------- ilhas ----------
  const ilhaG = (x, z, tom) => {
    const cor = new THREE.Color(COR.piso2).lerp(new THREE.Color(tom), .16);
    const laje = mesh(rbox(IW, .08, ID, .12), mat('#' + cor.getHexString(), { roughness: .92 }));
    laje.position.set(x, YP + .04, z); scene.add(laje);
    const g = new THREE.Group(); g.position.set(x, YI, z); scene.add(g);
    return g;
  };
  // placa suspensa com o nome do setor
  const placa = (g, nome, lado = 1) => {
    cil(.03, 2.05, aco, g, lado * 1.38, 1.025, -.92, 10);
    pc(.56, .035, .035, lado * 1.12, 2.03, -.92, aco, g, .01);
    for (const dx of [-.08, .08]) cil(.006, .17, aco, g, lado * .86 + dx, 1.94, -.92, 6);
    const tg = rotulo({ texto: nome, sub: '', cy: 0 }); tg.position.set(lado * .86, 1.855, -.92); g.add(tg);
    return tg;
  };
  const bancada = (g, w = 1.6, topo = topoM) => {
    pc(w - .1, .66, .52, 0, .33, .42, marinho, g, .03);
    pc(w, .06, .62, 0, .69, .42, topo, g, .02);
  };
  const prancheta = g => {
    cil(.018, .82, aco, g, -1.2, .41, .62, 8);
    const b = new THREE.Group(); b.position.set(-1.2, .9, .62); b.rotation.x = -.95; g.add(b);
    pc(.3, .4, .02, 0, 0, 0, mat('#7A5A3C', { roughness: .7 }), b, .01);
    pc(.12, .04, .03, 0, .19, .015, aco, b, .008);
    const folha = placaTex(.26, .34, texFolha); folha.position.z = .012; folha.scale.setScalar(.001); b.add(folha);
    return { b, folha };
  };

  // ícones de confeitaria sobre as ilhas
  const creme = mat('#EFE6D6', { roughness: .6 }), metal = mat(COR.prata, { metalness: .4, roughness: .35 });
  const massaM = mat('#D6A55C', { roughness: .8 }), cacau = mat('#4A2C21', { roughness: .8 });
  const icone = tipo => {
    const g = new THREE.Group();
    if (tipo === 'tigela') {
      const perfil = [[0, 0], [.1, 0], [.17, .03], [.215, .1], [.23, .17], [.205, .17], [.19, .11], [.15, .055], [0, .045]].map(([x, y]) => new THREE.Vector2(x, y));
      g.add(mesh(new THREE.LatheGeometry(perfil, 32), creme));
      cil(.185, .02, massaM, g, 0, .125, 0, 24);
    } else if (tipo === 'batedor') {
      cil(.034, .22, creme, g, 0, .4, 0, 12);
      for (let i = 0; i < 4; i++) {
        const a = mesh(new THREE.TorusGeometry(.085, .014, 6, 28), metal);
        a.scale.set(1, 1.7, 1); a.position.y = .155; a.rotation.y = i * Math.PI / 4; g.add(a);
      }
    } else if (tipo === 'forma') {
      cil(.21, .1, metal, g, 0, .05, 0, 32);
      cil(.185, .01, mat('#2A3346', { roughness: .5 }), g, 0, .101, 0, 32);
      cil(.04, .1, metal, g, 0, .07, 0, 16);
    } else if (tipo === 'recheio') {
      cil(.2, .07, massaM, g, 0, .035, 0, 32); cil(.198, .05, cacau, g, 0, .095, 0, 32);
      cil(.2, .07, massaM, g, 0, .155, 0, 32); cil(.2, .02, creme, g, 0, .2, 0, 32);
    } else if (tipo === 'espatula') {
      pc(.085, .3, .014, 0, .1, 0, metal, g, .006); pc(.025, .07, .025, 0, .28, 0, metal, g, .008);
      pc(.05, .18, .05, 0, .4, 0, mat('#7A4E33', { roughness: .7 }), g, .02);
      g.rotation.z = .45;
    } else {
      pc(.34, .22, .34, 0, .11, 0, creme, g, .02);
      const fita = mat(COR.terra, { roughness: .6 });
      pc(.36, .226, .05, 0, .11, 0, fita, g, .01); pc(.05, .226, .36, 0, .11, 0, fita, g, .01);
      for (const s of [-1, 1]) { const l = mesh(new THREE.TorusGeometry(.05, .016, 8, 20), fita); l.position.set(s * .05, .26, 0); l.rotation.set(0, 0, s * .7); g.add(l); }
    }
    return g;
  };

  // ---------- PCP: monitor com a OP, Protheus e impressora ----------
  const gP = ilhaG(PCP[0], PCP[1], '#9DB6E0');
  const tPCP = placa(gP, T.pcp, -1);
  pc(1.3, .05, .62, .12, .72, -.05, topoM, gP, .02);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pc(.05, .7, .05, .12 + sx * .58, .35, -.05 + sz * .26, aco, gP, .01);
  const mon = Monitor({ w: 1.25, h: .78, altura: .3, px: 640, desenho: desenhaTela });
  mon.position.set(.12, .745, -.15); mon.rotation.y = az; gP.add(mon);
  const analista = Worker({ variante: 'analista' });
  analista.position.set(1.04, 0, -.3); analista.rotation.y = -1.36; gP.add(analista);
  const db = DatabaseCylinder({ raio: .36, altura: 1.15, frente: az });
  db.position.set(-1.2, 0, -.5); gP.add(db);
  const tBanco = rotulo({ texto: T.banco, sub: T.bancoSub, subSec: true, sec: true });
  tBanco.position.set(-1.2, 1.72, -.5); gP.add(tBanco);
  pc(.5, .52, .44, 1.02, .26, .5, marinho, gP, .03);
  pc(.46, .22, .38, 1.02, .63, .5, mat(COR.marinho2, { roughness: .55 }), gP, .05);
  pc(.3, .02, .16, 1.02, .745, .74, mat(COR.papel, { roughness: .7 }), gP, .005);
  const ledImp = mesh(new THREE.SphereGeometry(.024, 10, 8), matU('#223047', { emissive: COR.ouro2, emissiveIntensity: 0 }), false);
  ledImp.position.set(1.19, .69, .69); gP.add(ledImp);
  const tFolhas = rotulo({ texto: T.folhas, tipo: 'fluxo', sec: true }); tFolhas.position.set(-5.6, 2.6, -7.1); scene.add(tFolhas);
  // receita flutuando sobre o PCP
  const recG = new THREE.Group(); recG.position.set(PCP[0] + 1.85, 2.62, PCP[1] + .3); scene.add(recG); encaram.push(recG);
  pc(2.38, 1.58, .03, 0, 0, -.02, mat('#D9CCB4', { roughness: .8 }), recG, .03);
  const recP = placaTex(2.3, 1.5, texRec); recP.position.z = .002; recG.add(recP);
  const tNota = rotulo({ texto: T.multiplica, cls: 'nota', cy: 0 });
  tNota.position.copy(recG.position).addScaledVector(CU, -.82); scene.add(tNota);

  // ---------- setores ----------
  const dep = SETORES.map(([x, f], i) => {
    const g = ilhaG(x, ZR[f], TOM[i]);
    const d = { g, i, x, z: ZR[f], zl: ZL[f] };
    d.tag = placa(g, T.departamentos[i]);
    d.pr = prancheta(g);
    d.selo = StatusBadge('ok', { raio: .16 }); d.selo.position.set(-1.2, 1.36, .62); g.add(d.selo); encaram.push(d.selo);
    if (i) { d.ic = icone(ICONES[i - 1]); d.ic.position.set(1.05, .9, -.3); g.add(d.ic); bancada(g, i === CORTE ? 1.85 : 1.6, i === MARC ? mat('#9C7448', { roughness: .75 }) : topoM); }
    d.op = Worker({ variante: 'operario' }); d.op.position.set(0, 0, i ? -.28 : .1); g.add(d.op);
    return d;
  });
  const local = (d, x, y, z) => V(d.x + x, YI + y, d.z + z);

  // almoxarifado: estantes com as caixas de cada setor
  const caixaG = rbox(.26, .17, .24, .02);
  const PRAT = [];                                         // posição das 6 caixas que vão no carrinho
  for (const rx of [-.62, .62]) {
    const g = dep[ALMOX].g;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) pc(.035, 1.45, .035, rx + sx * .5, .725, -.55 + sz * .19, aco, g, .01);
    for (const [k, y] of [.3, .75, 1.2].entries()) {
      pc(1.05, .03, .42, rx, y, -.55, mat(COR.marinho2, { roughness: .7 }), g, .01);
      for (let j = -1; j <= 1; j++) {
        if (k === 1) PRAT.push(local(dep[ALMOX], rx + j * .33, y + .1, -.5));
        else { const b = mesh(caixaG, caixaM); b.position.set(rx + j * .33, y + .1, -.55); g.add(b); }
      }
    }
  }
  // corte: mesa com o tecido riscado, rolo e cabeçote de corte
  {
    const g = dep[CORTE].g;
    const tec = placaTex(1.65, .46, texMolde); tec.rotation.x = -Math.PI / 2; tec.position.set(.05, .723, .42); g.add(tec);
    for (const sz of [-1, 1]) cil(.015, .14, aco, g, -.84, .79, .42 + sz * .3, 8);
    const rolo = mesh(cilG(.085, .56, 20), mat(TECIDO, { roughness: .85 })); rolo.rotation.x = Math.PI / 2; rolo.position.set(-.84, .87, .42); g.add(rolo);
    for (const sz of [-1, 1]) { const tr = mesh(cilG(.013, 1.8, 8), aco); tr.rotation.z = Math.PI / 2; tr.position.set(0, .95, .42 + sz * .33); g.add(tr); }
  }
  const ponte = new THREE.Group(); dep[CORTE].g.add(ponte);
  pc(.08, .05, .74, 0, .95, .42, mat(COR.marinho2, { roughness: .5 }), ponte, .015);
  pc(.13, .12, .13, 0, .87, .42, mat(COR.marinho2, { roughness: .5 }), ponte, .03);
  const luzCorte = mesh(rbox(.05, .02, .05, .008), brilho(COR.marfim), false); luzCorte.position.set(0, .8, .42); ponte.add(luzCorte);
  // costura: máquina de costura sobre a mesa
  const agulha = (() => {
    const g = new THREE.Group(); g.position.set(.12, .72, .42); dep[COSTURA].g.add(g);
    const corpo = mat(COR.marfim, { roughness: .45 });
    pc(.52, .06, .27, 0, .03, 0, corpo, g, .02); pc(.1, .3, .13, .19, .21, 0, corpo, g, .03);
    pc(.46, .1, .13, .01, .38, 0, corpo, g, .04); pc(.11, .16, .13, -.17, .29, 0, corpo, g, .03);
    pc(.47, .02, .135, .01, .405, 0, mat(COR.petroleo, { roughness: .5 }), g, .008);
    cil(.03, .06, mat(COR.terra), g, .1, .46, 0, 12);
    pc(.3, .012, .22, -.1, .066, .02, mat(TECIDO, { roughness: .85 }), g, .004);
    const n = mesh(cilG(.006, .12, 6), aco, false); n.position.set(-.17, .15, 0); g.add(n);
    return n;
  })();
  // marcenaria: ripas sobre a bancada
  for (let j = 0; j < 4; j++) pc(.95, .05, .1, -.3, .75 + j * .052, .38 + (j % 2) * .06, mat(MADEIRA, { roughness: .7 }), dep[MARC].g, .01);
  // espumação: placas de espuma e cola
  for (let j = 0; j < 3; j++) pc(.62, .1, .44, -.2, .775 + j * .105, .42, mat(ESPUMA_C, { roughness: .95 }), dep[ESPUMA].g, .03);
  cil(.07, .15, mat(COR.petroleo, { roughness: .5 }), dep[ESPUMA].g, .55, .795, .5, 14);
  // montagem: rolo de tecido
  { const r = mesh(cilG(.1, 1.0, 20), mat(TECIDO, { roughness: .85 })); r.rotation.z = Math.PI / 2; r.position.set(.15, .82, .4); dep[MONT].g.add(r); }
  // embalagem: papelão, filme e impressora de etiquetas
  for (let j = 0; j < 2; j++) pc(.72, .02, .5, -.32, .73 + j * .022, .42, mat(KRAFT, { roughness: .9 }), dep[EMB].g, .006);
  cil(.02, .5, aco, dep[EMB].g, .62, .97, .3, 8);
  cil(.085, .4, new THREE.MeshStandardMaterial({ color: '#E6EDF5', roughness: .2, transparent: true, opacity: .6 }), dep[EMB].g, .62, 1.0, .3, 20);
  pc(.26, .16, .22, .42, .8, .6, mat(COR.marinho2, { roughness: .55 }), dep[EMB].g, .03);
  pc(.16, .01, .05, .42, .885, .7, mat('#0A1220'), dep[EMB].g, .003);
  // ferramentas nas mãos: grampeador (marcenaria e montagem) e pistola de cola (espumação)
  const naMao = (d, cor) => { const f = new THREE.Group(); f.position.set(0, -.44, .07); d.op.bracos[0].add(f); pc(.07, .15, .2, 0, 0, 0, mat(cor, { roughness: .5 }), f, .02); };
  naMao(dep[MARC], COR.aco); naMao(dep[ESPUMA], COR.petroleo); naMao(dep[MONT], COR.aco);

  // ---------- estoque: prédio com a porta no lado do caminho ----------
  {
    const parede = mat(COR.marfim, { roughness: .7 }), cx = (EST.x0 + EST.x1) / 2, cz = (EST.z0 + EST.z1) / 2;
    const zp = ZL[2], pw = .58, ph = 1.45;
    pc(.1, EST.h, zp - pw - EST.z0, EST.x0, YP + EST.h / 2, (EST.z0 + zp - pw) / 2, parede, scene, .02);
    pc(.1, EST.h, EST.z1 - zp - pw, EST.x0, YP + EST.h / 2, (EST.z1 + zp + pw) / 2, parede, scene, .02);
    pc(.1, EST.h - ph, pw * 2, EST.x0, YP + ph + (EST.h - ph) / 2, zp, parede, scene, .02);
    pc(EST.x1 - EST.x0, EST.h, .1, cx, YP + EST.h / 2, EST.z1, parede, scene, .02);
    pc(EST.x1 - EST.x0, EST.h, .1, cx, YP + EST.h / 2, EST.z0, parede, scene, .02);
    pc(.1, EST.h, EST.z1 - EST.z0, EST.x1, YP + EST.h / 2, cz, parede, scene, .02);
    pc(EST.x1 - EST.x0 + .16, .1, EST.z1 - EST.z0 + .16, cx, YP + EST.h + .05, cz, mat('#5E6A80', { roughness: .6 }), scene, .03);
    pc(EST.x1 - EST.x0 - .2, .01, EST.z1 - EST.z0 - .2, cx, YP + .006, cz, mat('#0A1220', { roughness: .9 }), scene, .004);
    const enrolada = mesh(cilG(.1, pw * 2 + .1, 18), aco); enrolada.rotation.x = Math.PI / 2; enrolada.position.set(EST.x0 - .08, YP + ph + .1, zp); scene.add(enrolada);
    for (const s of [-1, 1]) pc(.05, ph, .05, EST.x0 - .07, YP + ph / 2, zp + s * (pw + .03), aco, scene, .01);
    pc(.06, .04, pw * 2 + .14, EST.x0 - .03, YP + .02, zp, mat(COR.prata, { metalness: .3, roughness: .45 }), scene, .01);
  }
  const tPorta = rotulo({ texto: T.porta }); tPorta.position.set(EST.x0 + .7, YP + EST.h + .14, ZL[2]); scene.add(tPorta);

  // ---------- carrinho e o sofá que ele leva ----------
  const carro = new THREE.Group(); scene.add(carro);
  const deckM = mat('#A3ABB8', { metalness: .3, roughness: .45 }), bordaM = mat('#2A3448', { roughness: .7 });
  pc(1.75, .06, .8, 0, .45, 0, deckM, carro, .025);
  pc(1.79, .03, .84, 0, .42, 0, bordaM, carro, .012);
  pc(1.6, .05, .72, 0, .2, 0, deckM, carro, .02);
  for (const sz of [-1, 1]) pc(.035, .5, .035, -.86, .68, sz * .3, aco, carro, .012);
  pc(.035, .035, .64, -.86, .93, 0, aco, carro, .012);
  const pneu = mat('#0A111D', { roughness: .9 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    pc(.04, .27, .04, sx * .8, .335, sz * .34, aco, carro, .012);
    const r = mesh(cilG(.065, .05, 16), pneu); r.rotation.x = Math.PI / 2; r.position.set(sx * .68, .065, sz * .28); carro.add(r);
    pc(.05, .06, .08, sx * .68, .15, sz * .28, aco, carro, .01);
  }
  const sofa = new THREE.Group(); sofa.position.set(-.18, .48, 0); carro.add(sofa);
  const pilha = new THREE.Group(); pilha.position.set(.6, .48, 0); carro.add(pilha);
  const peca = (dims, m, pai) => { const [w, h, d, x, y, z, r] = dims; const o = mesh(rbox(w, h, d, r ?? .012), m); o.alvo = V(x, y, z); o.position.copy(o.alvo); o.visible = false; pai.add(o); return o; };
  const madeiraM = mat(MADEIRA, { roughness: .7 }), espumaM = mat(ESPUMA_C, { roughness: .95 }), tecidoM = mat(TECIDO, { roughness: .85 });
  const QUADRO = [
    [1.2, .08, .06, 0, .04, .25], [1.2, .08, .06, 0, .04, -.25], [.06, .08, .44, -.57, .04, 0], [.06, .08, .44, .57, .04, 0],
    [.04, .05, .44, -.2, .05, 0], [.04, .05, .44, .2, .05, 0],
    [.06, .24, .06, -.57, .2, .25], [.06, .24, .06, -.57, .2, -.25], [.06, .24, .06, .57, .2, .25], [.06, .24, .06, .57, .2, -.25],
    [.07, .05, .56, -.57, .345, 0], [.07, .05, .56, .57, .345, 0],
    [.05, .48, .05, -.47, .35, -.25], [.05, .48, .05, .47, .35, -.25], [1.0, .06, .05, 0, .59, -.25], [1.0, .04, .03, 0, .38, -.25]
  ].map(q => peca(q, madeiraM, sofa));
  const ESPUMAS = [[1.04, .12, .46, 0, .14, .03, .03], [1.0, .38, .1, 0, .38, -.19, .03], [.1, .28, .56, -.58, .22, 0, .03], [.1, .28, .56, .58, .22, 0, .03]].map(q => peca(q, espumaM, sofa));
  const CAPA = [
    [1.26, .16, .6, 0, .08, 0, .04],
    [.37, .11, .5, -.38, .215, .04, .045], [.37, .11, .5, 0, .215, .04, .045], [.37, .11, .5, .38, .215, .04, .045],
    [1.06, .52, .08, 0, .37, -.25, .035],
    [.36, .3, .13, -.37, .42, -.165, .05], [.36, .3, .13, 0, .42, -.165, .05], [.36, .3, .13, .37, .42, -.165, .05],
    [.14, .38, .62, -.6, .19, 0, .05], [.14, .38, .62, .6, .19, 0, .05]
  ].map(q => peca(q, tecidoM, sofa));
  const PES = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => {
    const o = mesh(cilG(.026, .06, 10), mat('#3B2A20', { roughness: .6 })); o.position.set(sx * .55, -.03, sz * .24); o.visible = false; sofa.add(o); return o;
  });
  // embalagem: filme, cantoneiras de papelão, tampa e etiqueta
  const embG = new THREE.Group(); sofa.add(embG);
  const filme = mesh(rbox(1.36, .74, .72, .05), new THREE.MeshStandardMaterial({ color: '#DCE6F2', roughness: .15, transparent: true, opacity: .34, depthWrite: false }), false);
  filme.renderOrder = 3; embG.add(filme);
  const papelao = mat(KRAFT, { roughness: .9 });
  const cantos = new THREE.Group(); embG.add(cantos);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    pc(.15, .76, .022, sx * .615, .31, sz * .372, papelao, cantos, .006);
    pc(.022, .76, .15, sx * .692, .31, sz * .3, papelao, cantos, .006);
  }
  pc(1.4, .05, .76, 0, .705, 0, papelao, cantos, .015);
  const etq = placaTex(.3, .19, texEtq); etq.position.set(.26, .3, .385); embG.add(etq);
  // pilha de moldes (corte) que viram capas (costura)
  const PAINEIS = [0, 1, 2].map(j => {
    const o = mesh(rbox(.32 - j * .02, .018, .26 - j * .03, .006), mat(j === 1 ? '#B0644F' : TECIDO, { roughness: .85 }));
    o.visible = false; pilha.add(o); return o;
  });
  const costura = mesh(rbox(.26, .006, .012, .003), brilho(COR.marfim), false); costura.visible = false; pilha.add(costura);
  // caixas do almoxarifado: uma para cada setor
  const caixas = PRAT.map(() => { const b = mesh(caixaG, caixaM); scene.add(b); return b; });
  const NO_CARRO = i => V(-.5 + (i % 3) * .5, .31, i < 3 ? -.17 : .17);
  const NA_BANCADA = [null, [.72, .805, .6], [-.55, .805, .5], [.5, .805, .52], [.45, .805, .56], [-.58, .805, .52], [-.3, .86, .42]];

  // faíscas do grampeador
  const faiscas = [0, 1, 2].map(() => { const f = mesh(new THREE.SphereGeometry(.035, 8, 6), brilho('#FFF6E0'), false); f.visible = false; sofa.add(f); return f; });

  // ---------- folhas: da impressora para a prancheta de cada setor ----------
  scene.updateMatrixWorld(true);
  const SAIDA = gP.localToWorld(V(1.02, .76, .74));
  const folhas = dep.map((d, i) => {
    const fim = d.pr.folha.getWorldPosition(V());
    const meio = SAIDA.clone().lerp(fim, .5); meio.y += 2.2 + SAIDA.distanceTo(fim) * .1;
    const curva = new THREE.QuadraticBezierCurve3(SAIDA.clone(), meio, fim);
    const geo = new THREE.TubeGeometry(curva, 48, .016, 4, false);
    const rastro = new THREE.Mesh(geo, halo(COR.ouro2, 0)); rastro.renderOrder = 4; rastro.frustumCulled = false;
    geo.setDrawRange(0, 0); scene.add(rastro);
    const f = placaTex(.24, .32, texFolha, { side: THREE.DoubleSide }); scene.add(f);
    return { curva, rastro, total: geo.index.count, f, sai: SAI_F(i) };
  });

  // ---------- folha da montagem em close ----------
  const relG = new THREE.Group(); scene.add(relG); encaram.push(relG);
  pc(3.16, 1.96, .04, 0, -.02, -.03, mat('#7A5A3C', { roughness: .7 }), relG, .04);
  pc(.5, .13, .07, 0, .95, 0, aco, relG, .03);
  const relP = placaTex(3.0, 1.8, texRel); relP.position.z = .002; relG.add(relP);
  const REL_DE = dep[MONT].pr.b.getWorldPosition(V());
  const REL_EM = V(dep[MONT].x + .15, 1.7, ZR[2] + 1.15).addScaledVector(CD, 1.0);   // à frente do carrinho

  // ---------- textos ----------
  const textosTodos = () => {
    tPCP.texto(T.pcp, ''); dep.forEach((d, i) => d.tag.texto(T.departamentos[i], ''));
    tBanco.texto(T.banco, T.bancoSub); tNota.texto(T.multiplica); tFolhas.texto(T.folhas); tPorta.texto(T.porta);
    texEtq.desenha(); texRel.desenha(); texRec.desenha(); mon.tex.desenha();
    rec.chave = ''; relE.chave = ''; tela.chave = ''; tagSub.fill(null);
  };
  const tagSub = dep.map(() => null);
  textosTodos();

  // ---------- câmera ----------
  const camera = t => {
    const seq = [[0, 'pcp'], [2.75, 'pcp'], [3.7, 'geral'], [4.75, 'geral'], [5.55, 'r1'], [7.45, 'r1'], [8.8, 'r2a'], [9.6, 'r2a'],
      [11.8, 'r2b'], [12.6, 'r2b'], [13.95, 'r3a'], [14.4, 'r3a'], [14.85, 'relatorio'], [15.45, 'relatorio'], [15.95, 'r3a'],
      [16.5, 'r3b'], [17.7, 'r3b'], [18.55, 'geral'], [19.3, 'geral'], [20, 'pcp']];
    for (let i = 1; i < seq.length; i++) if (t < seq[i][0]) {
      const [a, va] = seq[i - 1], [b, vb] = seq[i];
      return va === vb ? [va, va, 0] : [va, vb, ease(sub(t, a, b))];
    }
    return ['pcp', 'pcp', 0];
  };

  // rótulos: entram depois que a câmera para e saem antes que ela se mova
  const GERAL = [[3.75, 4.75], [18.55, 19.3]];
  const VIS = {
    pcp: [[3.75, 4.75], [18.55, 19.3]],
    dep: [[[3.75, 7.42], [18.55, 19.3]], [[3.75, 7.42], [18.55, 19.3]], [[8.8, 10.4], ...GERAL], [[8.8, 12.55], ...GERAL],
      [[11.2, 12.55], ...GERAL], [[13.95, 14.4], ...GERAL], [[3.75, 4.75], [15.95, 19.3]]],
    // no celular a vista geral não comporta as sete placas: cada setor só mostra a sua na própria vez
    depE: [[[5.55, 7.42]], [[5.55, 7.42]], [[8.8, 10.4]], [[8.8, 12.55]], [[11.2, 12.55]], [[13.95, 14.4]], [[15.95, 17.7]]],
    porta: [[3.75, 4.75], [16.5, 19.3]],
    banco: [[.3, 2.72]],
    nota: [[1.55, 2.72]],
    folhas: [[3.4, 4.6]]                    // entra quando a câmera já chegou à vista geral
  };
  const vis = (w, t) => w.reduce((m, [a, b]) => Math.max(m, janela(t, a, b, .22)), 0);

  // posição do carrinho no caminho: para em cada setor e anda entre eles
  const KC = [[0, US[0]]];
  PARADAS.forEach(([a, b], i) => { if (i) KC.push([a, US[i]]); KC.push([b, US[i]]); });
  KC.push([T_EST, LC]);
  const uEm = t => {
    if (t <= KC[0][0]) return KC[0][1];
    for (let i = 1; i < KC.length; i++) if (t <= KC[i][0]) {
      const [a, ua] = KC[i - 1], [b, ub] = KC[i];
      return ua === ub ? ua : lerp(ua, ub, ss((t - a) / (b - a)));
    }
    return LC;
  };
  const arco = (a, b, k, h, out) => { out.lerpVectors(a, b, k); out.y += Math.sin(Math.PI * k) * h; return out; };
  const p2 = new THREE.Vector2(), w1 = V(), w2 = V(), w3 = V();
  const checa = i => i === ALMOX ? CARGA + .85 : PARADAS[i][1] - .3;

  function update(t, p, palco) {
    const fim = 1 - ss(sub(t, FIM, FIM + .25));
    const vazio = t >= FIM + .2;                                 // carrinho dentro do estoque, tudo volta ao começo

    // carrinho
    const volta = t >= FIM + .25;
    em(volta ? US[0] : uEm(t), p2);
    carro.position.set(p2.x, YP, p2.y);
    const sc = volta ? Math.max(.001, saida(sub(t, FIM + .3, FIM + .6))) : 1;
    carro.scale.setScalar(sc);
    const cW = carro.position, sW = w3.copy(cW).add(sofa.position);

    // PCP: a tela acende, o Protheus responde e a receita é multiplicada
    const desl = 1 - ss(sub(t, 19.55, 19.85));
    const on = ss(sub(t, .15, .5)) * desl;
    const l = [0, 1, 2, 3].map(i => ss(sub(t, .35 + i * .12, .55 + i * .12)) * desl);
    const feitos = dep.filter((d, i) => t >= checa(i) && t < FIM).length;
    const chT = [on, ...l].map(v => Math.round(v * 10)).join() + feitos;
    if (chT !== tela.chave) { Object.assign(tela, { on, l, feitos, chave: chT }); mon.tex.desenha(); }
    db.todas(Math.max(janela(t, .25, 1.2, .15), janela(t, 1.1, 2.4, .2) * .7) * desl);
    db.ocioso(t, .6);
    const zera = 1 - ss(sub(t, 19.45, 19.75));
    rec.r = ss(sub(t, 1.05, 1.35)) * zera; rec.n = ss(sub(t, 1.3, 1.6)) * zera;
    rec.q = [0, 1, 2, 3, 4].map(i => ss(sub(t, 1.45 + i * .12, 1.7 + i * .12)) * zera);
    const chR = [rec.r, rec.n, ...rec.q].map(v => Math.round(v * 12)).join();
    if (chR !== rec.chave) { rec.chave = chR; texRec.desenha(); }
    analista.pose(.3 + .25 * janela(t, .1, 1.3, .2) + .03 * Math.sin(t * 1.6), .3 + .03 * Math.sin(t * 1.9));
    ledImp.material.emissiveIntensity = t > 2.85 && t < 4.1 ? (Math.sin(t * 22) > 0 ? 2.2 : .3) : .1;

    // folhas voando até as pranchetas
    folhas.forEach((F, i) => {
      const k = sub(t, F.sai, F.sai + VOO), voa = t >= F.sai && t < F.sai + VOO;
      F.f.visible = voa;
      if (voa) {
        F.curva.getPoint(ease(k), F.f.position);
        F.f.rotation.set(-Math.PI / 2 + .5 * Math.sin(k * Math.PI), k * Math.PI * 2.5, 0);
        F.f.scale.setScalar(lerp(.6, 1, ss(k * 4)));
      }
      const pr = sub(t, F.sai, F.sai + VOO);
      F.rastro.geometry.setDrawRange(0, Math.floor(F.total * ease(pr) / 24) * 24);
      F.rastro.material.opacity = .55 * janela(t, F.sai, F.sai + VOO + .45, .1);
      const folha = dep[i].pr.folha, lida = janela(t, i ? PARADAS[i][0] : CARGA - .2, i ? PARADAS[i][0] + .4 : CARGA + .2, .1);
      folha.scale.setScalar(Math.max(.001, saida(sub(t, F.sai + VOO, F.sai + VOO + .15)) * fim * (1 + .12 * lida)));
    });

    // operários: consultam a folha, pegam as peças e trabalham
    dep.forEach((d, i) => {
      const [ta, tb] = i ? PARADAS[i] : [CARGA - .25, CARGA + .9];
      const ler = janela(t, ta, ta + .45, .12), pega = janela(t, ta + .15, ta + .55, .1), faz = janela(t, ta + .42, tb - .25, .1);
      const bate = Math.sin(t * 17 + i);
      d.op.rotation.y = -.55 * ler + (i === ALMOX ? .35 * faz * Math.sin(t * 9) : 0);
      d.op.pose(.22 + .62 * pega + faz * (.5 + .22 * bate) + .03 * Math.sin(t * 1.5 + i), .22 + .62 * pega + faz * (.5 - .22 * bate) + .03 * Math.sin(t * 1.7 + i));
      d.selo.mostra(sub(t, checa(i), checa(i) + .35) * fim);
      if (d.ic) {
        d.ic.position.y = .9 + .05 * Math.sin(t * 1.6 + i);
        d.ic.rotation.y = .35 * Math.sin(t * .8 + i);
        // o ícone surge quando o carrinho chega ao setor e fica até o fim
        d.ic.scale.setScalar(Math.max(.001, saida(sub(t, ta - .15, ta + .2)) * fim * 1.15 * (1 + .2 * janela(t, ta + .4, tb - .2, .12))));
      }
      const passo = t >= (i ? ta : CARGA - .1) && t < tb + .02 ? T.passos[i] : '';
      if (passo !== tagSub[i]) { tagSub[i] = passo; d.tag.texto(T.departamentos[i], passo); }
      d.tag.op(vis((palco && palco.estreito ? VIS.depE : VIS.dep)[i], t));
    });

    // caixas: do almoxarifado para o carrinho e do carrinho para a bancada de cada setor
    caixas.forEach((b, i) => {
      const d = dep[i + 1], c0 = CARGA + i * .11, [ta] = PARADAS[i + 1];
      const naBanc = local(d, ...NA_BANCADA[i + 1]);
      if (t < c0 || t >= FIM + .25) {                            // na estante (e de volta no fim do loop)
        b.position.copy(PRAT[i]);
        b.scale.setScalar(t >= FIM + .25 ? Math.max(.001, saida(sub(t, FIM + .3, FIM + .6))) : 1);
      } else if (t < c0 + .35) {
        arco(PRAT[i], w1.copy(cW).add(NO_CARRO(i)), ease(sub(t, c0, c0 + .35)), .55, b.position); b.scale.setScalar(1);
      } else if (t < ta + .15) {
        b.position.copy(cW).add(NO_CARRO(i)); b.scale.setScalar(1);
      } else if (t < ta + .5) {
        arco(w1.copy(cW).add(NO_CARRO(i)), naBanc, ease(sub(t, ta + .15, ta + .5)), .5, b.position); b.scale.setScalar(1);
      } else { b.position.copy(naBanc); b.scale.setScalar(Math.max(.001, fim)); }
    });

    // corte: o cabeçote passa e os moldes vão para o carrinho
    const tc = PARADAS[CORTE][0];
    ponte.position.x = -.75 + 1.5 * ease(sub(t, tc + .4, tc + .7)) - 1.5 * ease(sub(t, tc + 1.0, tc + 1.5));
    luzCorte.visible = t > tc + .38 && t < tc + .72;
    const tcs = PARADAS[COSTURA][0], tm = PARADAS[MONT][0];
    const fofo = ease(sub(t, tcs + .48, tcs + .78));                   // a costura transforma os moldes em capas
    PAINEIS.forEach((o, j) => {
      const nasce = tc + .45 + j * .08, pula = tc + .62 + j * .06;
      o.visible = t >= nasce && t < tm + 1.75 && !vazio;
      if (!o.visible) return;
      const alvo = w1.set(0, .009 + j * lerp(.02, .062, fofo), 0);
      o.scale.set(1, lerp(1, 3.2, fofo), 1);
      if (t < pula) o.position.copy(local(dep[CORTE], -.45 + j * .42, .735, .42)).sub(cW).sub(pilha.position);
      else if (t < pula + .28) arco(w2.copy(local(dep[CORTE], -.45 + j * .42, .735, .42)).sub(cW).sub(pilha.position), alvo, ease(sub(t, pula, pula + .28)), .45, o.position);
      else o.position.copy(alvo);
      o.scale.x = o.scale.z = Math.max(.001, ss(sub(t, nasce, nasce + .1)));
    });
    costura.visible = t > tcs + .6 && t < tm + 1.75 && !vazio;
    costura.position.set(0, .009 + 2 * .062 + .06 * .5 + .004, 0);
    agulha.position.y = .15 - .04 * Math.max(0, Math.sin(t * 40)) * janela(t, tcs + .42, PARADAS[COSTURA][1] - .25, .05);
    // montagem: depois do close da folha, a pilha de capas pula para o sofá e encolhe enquanto a capa cobre a espuma
    const kp = ease(sub(t, tm + 1.5, tm + 1.7));
    pilha.position.set(lerp(.6, -.18, kp), .48 + Math.sin(Math.PI * kp) * .35 + kp * .25, 0);
    pilha.scale.setScalar(Math.max(.001, 1 - ss(sub(t, tm + 1.6, tm + 1.75))));

    // marcenaria: as peças da estrutura voam das ripas para o carrinho
    const tma = PARADAS[MARC][0], tes = PARADAS[ESPUMA][0];
    const ripas = local(dep[MARC], -.3, .86, .4);
    const pes = saida(sub(t, tm + 1.4, tm + 1.55));
    sofa.position.y = .48 + .06 * pes * (vazio ? 0 : 1);
    const vooPeca = (o, de, t0, dur, h) => {
      if (t < t0 || vazio) { o.visible = false; return; }
      o.visible = true;
      const k = ease(sub(t, t0, t0 + dur));
      if (k >= 1) { o.position.copy(o.alvo); o.rotation.set(0, 0, 0); return; }
      arco(w2.copy(de).sub(sW), o.alvo, k, h, o.position);
      o.rotation.set(0, (1 - k) * 1.4, 0);
    };
    const coberto = t >= tm + 2.08;
    QUADRO.forEach((o, i) => { vooPeca(o, ripas, tma + .4 + i * .022, .3, .45); if (coberto) o.visible = false; });
    faiscas.forEach((f, j) => {
      const t0 = tma + .62 + j * .07, alvo = QUADRO[[6, 9, 14][j]].alvo;
      f.visible = t > t0 && t < t0 + .09 && !vazio;
      if (f.visible) { f.position.copy(alvo); f.scale.setScalar(1 + 3 * sub(t, t0, t0 + .09)); }
    });
    // espumação: as placas saem da bancada e cobrem a estrutura
    const placas = local(dep[ESPUMA], -.2, 1.0, .42);
    ESPUMAS.forEach((o, i) => { vooPeca(o, placas, tes + .45 + i * .08, .3, .4); if (coberto) o.visible = false; });
    // montagem: pés e capa
    PES.forEach(o => { o.visible = t >= tm + 1.4 && !vazio; o.scale.setScalar(Math.max(.001, pes)); });
    CAPA.forEach((o, i) => {
      const t0 = tm + 1.55 + i * .03;
      o.visible = t >= t0 && !vazio;
      o.scale.setScalar(lerp(.84, 1, saida(sub(t, t0, t0 + .25))));
    });
    // embalagem: filme, cantoneiras, tampa e etiqueta
    const te = PARADAS[EMB][0];
    const kf = ease(sub(t, te + .35, te + .6));
    filme.visible = kf > .001 && !vazio;
    filme.scale.y = Math.max(.001, kf); filme.position.y = -.06 + .37 * kf;
    const kc = saida(sub(t, te + .55, te + .7));
    cantos.visible = kc > .001 && !vazio; cantos.scale.setScalar(Math.max(.001, lerp(.9, 1, kc)));
    const ke = sub(t, te + .6, te + .85);
    etq.visible = t >= te + .6 && !vazio;
    if (etq.visible) arco(w2.copy(local(dep[EMB], .42, .9, .7)).sub(sW), w1.set(.26, .3, .385), ease(ke), .3, etq.position);

    // folha da montagem: sobe da prancheta, fica em close e volta
    const kr = ease(sub(t, REL.sobe[0], REL.sobe[1])) * (1 - ease(sub(t, REL.desce[0], REL.desce[1])));
    relG.visible = kr > .002;
    relG.position.lerpVectors(REL_DE, REL_EM, kr);
    relG.scale.setScalar(lerp(.09, 1, kr));
    relE.ing = [0, 1, 2, 3].map(i => ss(sub(t, REL.ing + i * .08, REL.ing + .12 + i * .08)));
    relE.ps = [0, 1, 2, 3, 4].map(i => ss(sub(t, REL.passos + i * .1, REL.passos + .12 + i * .1)));
    const chL = [...relE.ing, ...relE.ps].map(v => Math.round(v * 6)).join();
    if (chL !== relE.chave && relG.visible) { relE.chave = chL; texRel.desenha(); }

    // rótulos
    tPCP.op(vis(VIS.pcp, t)); tBanco.op(vis(VIS.banco, t)); tNota.op(vis(VIS.nota, t));
    tFolhas.op(vis(VIS.folhas, t)); tPorta.op(vis(VIS.porta, t));
    // no celular o close do PCP fica só na tela e no cartão
    const cv = camera(t);
    if (palco && palco.estreito) for (const k of [0, 1]) if (inst.vistas[cv[k] + 'E']) cv[k] += 'E';
    inst.vista = cv;
  }

  // ---------- enquadramentos ----------
  const caixa = (x0, x1, y0, y1, z0, z1) => {
    const v = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v.push(V(x, y, z));
    return v;
  };
  const cartao = (c, hx, hy) => {
    const v = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-.2, .2]) v.push(c.clone().addScaledVector(CR, a * hx).addScaledVector(CU, b * hy).addScaledVector(CD, d));
    return v;
  };
  const monW = gP.localToWorld(V(.12, 1.43, -.15));
  const dbW = gP.localToWorld(V(-1.2, 0, -.5));
  const inst = {
    scene, encaram,
    vistas: {
      geral: caixa(-7.8, 7.8, 0, 2.2, -5.6, 7.1).concat(cartao(recG.position, 1.2, .8)),
      pcp: cartao(monW, .7, .46).concat(cartao(recG.position, 1.22, .82), caixa(dbW.x - .4, dbW.x + .4, dbW.y, dbW.y + 1.3, dbW.z - .4, dbW.z + .4),
        cartao(V(dbW.x, dbW.y + 1.9, dbW.z), .9, .14)),
      pcpE: cartao(monW, .7, .46).concat(cartao(recG.position, 1.2, .8)),
      r1: caixa(-1.9, 7.3, 0, 2.2, -4.9, -1.7),
      r2a: caixa(-1.9, 7.3, 0, 2.2, -1.1, 2.2),
      r2b: caixa(-7.3, 1.9, 0, 2.2, -1.1, 2.2),
      r3a: caixa(-7.3, 1.9, 0, 2.2, 2.8, 6.1),
      r3b: caixa(-1.9, 6.3, 0, 2.2, 2.8, 6.7),
      relatorio: cartao(REL_EM, 1.62, 1.02)
    },
    sombra: caixa(-8, 8, 0, 3, -5.8, 7.3),
    vista: ['pcp', 'pcp', 0],
    update,
    lang(l, tx) { T = tx; textosTodos(); }
  };
  return inst;
}
