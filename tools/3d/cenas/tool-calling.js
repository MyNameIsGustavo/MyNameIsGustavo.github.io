// Tool calling no Protheus: uma pergunta em português vira a consulta certa no ERP.
// Diagonal em profundidade: terminal em primeiro plano à esquerda, núcleo do modelo no centro com o
// catálogo de visões à frente, braço da ferramenta e banco do Protheus ao fundo à direita.
import * as THREE from 'three';
import { COR, AZ, EL, P, vista, mat, matU, mesh, rbox, chao, rotulo, textura, linha, rr, FONTE,
  brilho, halo, clamp, lerp, ss, sub, ease, janela,
  DatabaseCylinder, LabelPlate, Worker, StatusBadge
} from '../lib/index.js';

export const CAMERA = { az: AZ, el: EL };
export const DURACAO = 18;
export const FINAL = 17.0;                    // quadro mostrado com prefers-reduced-motion
// início de cada capítulo e o quadro que o resume quando a animação está parada
export const CAPITULOS = [
  { inicio: 0, quadro: 2 },
  { inicio: 4.2, quadro: 9.4 },
  { inicio: 9.7, quadro: 12.6 },
  { inicio: 13.1, quadro: 17 }
];
export const TIMELINE = [
  { inicio: 0.2, duracao: 2.0, acao: 'digita' },      // o analista digita a pergunta no terminal
  { inicio: 2.3, duracao: 0.9, acao: 'condensa' },    // as letras se juntam numa esfera de luz
  { inicio: 3.1, duracao: 1.1, acao: 'viaja' },       // a esfera voa até o núcleo do modelo
  { inicio: 4.2, duracao: 2.0, acao: 'folheia' },     // o feixe do núcleo folheia o catálogo
  { inicio: 6.2, duracao: 1.0, acao: 'candidatos' },  // dois cartões saem do livro em âmbar
  { inicio: 7.2, duracao: 1.2, acao: 'descarta' },    // um recebe um X e cai, o outro volta ao livro
  { inicio: 8.3, duracao: 1.4, acao: 'escolhe' },     // o cartão certo acende em verde e mostra os filtros
  { inicio: 9.7, duracao: 2.4, acao: 'ferramenta' },  // o braço leva o cartão ao banco e o encaixa
  { inicio: 12.1, duracao: 0.9, acao: 'recolhe' },    // o braço volta ao descanso
  { inicio: 12.0, duracao: 1.2, acao: 'consulta' },   // o banco acende camada por camada
  { inicio: 13.1, duracao: 1.3, acao: 'tabela' },     // sobe a tabela com o resultado
  { inicio: 14.4, duracao: 1.4, acao: 'volta' },      // a tabela volta ao terminal, com a resposta
  { inicio: 17.3, duracao: 0.7, acao: 'reinicio' }    // tudo volta ao começo
];

// posições na tela: s anda para a direita, q vem na direção de quem olha
const POS = {
  analista: [-6.0, 1.9], terminal: [-4.3, 1.45], livro: [-.45, 1.3],
  nucleo: [.85, -.9], braco: [2.7, -1.75], banco: [4.35, -2.55], placa: [2.4, 2.25]
};
// cartões holográficos: o desenho é branco e a cor vem do material
const AZUL = '#9CCBEB', AMBAR = '#F0B060', VERDE = '#86D6A8', CINZA = '#7E8796';
const TW = 3.1, TH = 1.86;               // tela do terminal
const CW = 1.3, CH = .82;                // cartão do catálogo
const TBW = 2.2, TBH = .15, TBG = .035;  // tabela: largura, altura de cada placa e folga entre elas
const L1 = 1.85, L2 = 1.75, GL = .22;    // braço: segmentos e alcance da garra
const HDB = 1.9, RDB = .85;              // banco
// conteúdo ilustrativo da tabela: números de pedido, nomes e datas viram barras
const PEDIDOS = ['004512', '004518', '004527', '004531', '004540'];
const BARRA_CLI = [.78, .56, .86, .62, .7], BARRA_DATA = [.62, .58, .62, .6, .62];
const COLS = [.03, .26, .55, .77];       // início de cada coluna (fração da largura)
const ICONES = [
  ['num', 'pessoa', 'data', 'status'],      // pedidos em aberto: pedido, cliente, data, status
  ['caixa', 'armazem', 'num'],               // estoque: produto, armazém, saldo
  ['engrenagem', 'caixa', 'num', 'data'],    // ordens de produção: ordem, produto, quantidade, data
  ['doc', 'pessoa', 'valor', 'data']         // faturamento: nota, cliente, valor, data
];

export async function build({ textos }) {
  let T = textos;
  const scene = new THREE.Scene();
  const encaram = [];
  const { az } = CAMERA;
  const DIRH = new THREE.Vector3(Math.sin(az), 0, Math.cos(az));
  const Y = new THREE.Vector3(0, 1, 0), BAIXO = new THREE.Vector3(0, -1, 0);
  const at = (k, y = 0) => P(POS[k][0], POS[k][1], y);
  const quebra = (c, txt, maxW) => {
    const out = []; let l = '';
    for (const p of txt.split(' ')) { const tt = l ? l + ' ' + p : p; if (l && c.measureText(tt).width > maxW) { out.push(l); l = p; } else l = tt; }
    if (l) out.push(l);
    return out;
  };

  scene.add(chao(80, .3));
  const Y0 = .14;
  const plat = (x0, x1, z0, z1) => {
    const m = mesh(rbox(x1 - x0, Y0, z1 - z0, .06), mat(COR.piso2, { roughness: .95 }));
    m.position.set((x0 + x1) / 2, Y0 / 2, (z0 + z1) / 2); scene.add(m);
  };
  plat(-3.9, -1.0, 3.05, 6.4);    // analista e terminal
  plat(-1.3, 1.5, -2.5, 2.55);    // catálogo e núcleo
  plat(-.25, 2.45, -6.05, -2.6);  // braço e banco
  const W = new THREE.Group(); W.position.y = Y0; scene.add(W);

  const aco = mat(COR.aco, { metalness: .3, roughness: .45 });
  const prata = mat(COR.prata, { metalness: .4, roughness: .35 });
  const escuro = mat(COR.marinho2, { roughness: .6 });

  // ---------- primeiro plano: terminal flutuante ----------
  const term = new THREE.Group(); term.position.copy(at('terminal', 1.82)); term.rotation.y = az; W.add(term);
  const tela = new THREE.Group(); tela.rotation.x = -.16; term.add(tela);
  tela.add(mesh(rbox(TW + .14, TH + .14, .08, .07), mat('#0C1524', { roughness: .45 })));
  const PXT = 768, PYT = Math.round(PXT * TH / TW);
  const est = { n: 0, de: 0, cursor: true, hist: 0, espera: 0, fase: 0, resp: 0, tab: 0 };
  const LP = PYT - 42, X0 = 52, FP = 25;    // linha de digitação, início do texto e corpo da letra
  const larg = [0];                          // largura acumulada da pergunta, letra a letra (px)
  const TAB = { x: 26, y: 136, w: 450, lin: 37 };   // tabela dentro do terminal (px)

  const celulas = (c, x, y, w, lh, r) => {
    const cy = y + lh / 2, cw = j => w * ((COLS[j + 1] ?? 1) - COLS[j]);
    linha(c, PEDIDOS[r], x + COLS[0] * w + 6, cy, cw(0) - 12, 18, 400, 'rgba(236,232,225,.85)');
    c.fillStyle = 'rgba(236,232,225,.28)';
    rr(c, x + COLS[1] * w + 6, cy - 5, (cw(1) - 20) * BARRA_CLI[r], 10, 5); c.fill();
    rr(c, x + COLS[2] * w + 6, cy - 5, (cw(2) - 20) * BARRA_DATA[r], 10, 5); c.fill();
    c.font = `500 15px ${FONTE}`;
    const tw = Math.min(cw(3) - 16, c.measureText(T.aberto).width + 22);
    c.strokeStyle = 'rgba(236,232,225,.45)'; c.lineWidth = 1.5; rr(c, x + COLS[3] * w + 6, cy - 11, tw, 22, 11); c.stroke();
    linha(c, T.aberto, x + COLS[3] * w + 6 + tw / 2, cy + 1, tw - 10, 15, 500, 'rgba(236,232,225,.8)', 'center');
  };
  const cabecalho = (c, x, cy, w, px, cor) => T.colunas.forEach((col, j) =>
    linha(c, col, x + COLS[j] * w + 6, cy, w * ((COLS[j + 1] ?? 1) - COLS[j]) - 12, px, 600, cor));

  const desenhaTerminal = (c, w, h) => {
    const e = est, pad = 26;
    c.fillStyle = 'rgba(236,232,225,.05)'; c.fillRect(0, 0, w, 46);
    for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(236,232,225,.2)'; c.beginPath(); c.arc(26 + i * 21, 23, 6.5, 0, 7); c.fill(); }
    linha(c, T.terminal, 100, 24, w - 130, 19, 500, 'rgba(236,232,225,.5)');
    c.fillStyle = 'rgba(236,232,225,.1)'; c.fillRect(0, 46, w, 2);
    if (e.hist > 0) {   // a pergunta enviada fica no histórico
      c.save(); c.globalAlpha = e.hist;
      linha(c, '›', pad, 80, 20, 26, 600, COR.ouro2);
      linha(c, T.pergunta, X0, 80, w - X0 - pad, 21, 400, 'rgba(236,232,225,.62)');
      c.restore();
    }
    if (e.espera > 0) {   // o modelo está trabalhando
      const s = linha(c, T.consultando, X0, 116, w - X0 - pad - 60, 20, 400, 'rgba(236,232,225,.5)');
      c.font = `400 ${s}px ${FONTE}`;
      const x = X0 + c.measureText(T.consultando).width + 12;
      for (let i = 0; i < 3; i++) {
        const a = .25 + .75 * Math.max(0, Math.sin((e.fase / 6 - i * .16) * Math.PI * 2));
        c.fillStyle = `rgba(220,194,143,${a.toFixed(2)})`; c.beginPath(); c.arc(x + i * 14, 118, 3.8, 0, 7); c.fill();
      }
    }
    if (e.resp > 0) {   // a resposta, acima da tabela
      c.save(); c.globalAlpha = e.resp;
      c.fillStyle = COR.ok; c.beginPath(); c.arc(pad + 11, 114, 11, 0, 7); c.fill();
      c.strokeStyle = '#0B1424'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(pad + 6, 114); c.lineTo(pad + 10, 118.5); c.lineTo(pad + 16.5, 109.5); c.stroke();
      linha(c, T.resposta, X0, 114, w - X0 - pad, 23, 600, COR.marfim);
      c.restore();
    }
    if (e.tab > 0) {
      c.save(); c.globalAlpha = e.tab;
      c.fillStyle = 'rgba(236,232,225,.07)'; rr(c, TAB.x, TAB.y, TAB.w, TAB.lin, 8); c.fill();
      cabecalho(c, TAB.x, TAB.y + TAB.lin / 2, TAB.w, 18, 'rgba(236,232,225,.78)');
      for (let r = 0; r < 5; r++) {
        const yy = TAB.y + (r + 1) * TAB.lin;
        c.fillStyle = 'rgba(236,232,225,.08)'; c.fillRect(TAB.x + 4, yy, TAB.w - 8, 1.5);
        celulas(c, TAB.x, yy, TAB.w, TAB.lin, r);
      }
      c.restore();
    }
    // linha de digitação: o texto apagado some da esquerda para a direita, sem mexer no resto
    linha(c, '›', pad, LP, 20, 30, 600, COR.ouro2);
    let fp = FP; c.font = `400 ${fp}px ${FONTE}`;
    while (fp > 12 && c.measureText(T.pergunta).width > w - X0 - pad - 24) { fp--; c.font = `400 ${fp}px ${FONTE}`; }
    larg.length = 0; for (let i = 0; i <= T.pergunta.length; i++) larg.push(c.measureText(T.pergunta.slice(0, i)).width);
    if (e.n > e.de) { c.fillStyle = COR.marfim; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(T.pergunta.slice(e.de, e.n), X0 + larg[e.de], LP); }
    if (e.cursor) { c.fillStyle = 'rgba(236,232,225,.85)'; c.fillRect(X0 + (e.n > e.de ? larg[e.n] + 3 : 0), LP - fp * .55, fp * .5, fp * 1.1); }
  };
  const texT = textura(PXT, PYT, (c, w, h) => { c.fillStyle = '#0F1B2E'; c.fillRect(0, 0, w, h); desenhaTerminal(c, w, h); });
  const faceT = new THREE.Mesh(new THREE.PlaneGeometry(TW, TH), new THREE.MeshBasicMaterial({ map: texT, toneMapped: false }));
  faceT.position.z = .041; tela.add(faceT);

  // ---------- o analista, num púlpito com teclado ----------
  const pA = at('analista'), dirA = at('terminal').sub(pA).setY(0).normalize(), rotA = Math.atan2(dirA.x, dirA.z);
  const ana = Worker({ variante: 'analista' }); ana.position.copy(pA); ana.rotation.y = rotA; W.add(ana);
  const mesa = new THREE.Group(); mesa.position.copy(pA).addScaledVector(dirA, .5); mesa.rotation.y = rotA; W.add(mesa);
  const pe = mesh(new THREE.CylinderGeometry(.2, .23, .03, 24), aco); pe.position.y = .015; mesa.add(pe);
  const haste = mesh(new THREE.CylinderGeometry(.04, .05, .86, 14), aco); haste.position.y = .45; mesa.add(haste);
  const tampo = new THREE.Group(); tampo.position.y = .9; tampo.rotation.x = -.12; mesa.add(tampo);
  tampo.add(mesh(rbox(.66, .035, .4, .015), mat(COR.marinho, { roughness: .6 })));
  const texTec = textura(256, 96, (c, w, h, k) => {
    c.fillStyle = 'rgba(12,21,36,.92)'; rr(c, 0, 0, w, h, 10); c.fill();
    let n = 0;
    for (let r = 0; r < 4; r++) for (let i = 0; i < (r < 3 ? 11 : 1); i++, n++) {
      const x = r < 3 ? 11 + i * 21.4 + (r % 2) * 5 : 68, y = 8 + r * 21;
      c.fillStyle = n === k ? COR.ouro2 : 'rgba(236,232,225,.22)'; rr(c, x, y, r < 3 ? 18 : 120, 15, 3); c.fill();
    }
  });
  texTec.desenha(-1);
  const teclado = new THREE.Mesh(new THREE.PlaneGeometry(.52, .195), new THREE.MeshBasicMaterial({ map: texTec, transparent: true, toneMapped: false }));
  teclado.rotation.set(-Math.PI / 2, 0, Math.PI); teclado.position.set(0, .02, .03); tampo.add(teclado);

  // ---------- centro, à frente: o catálogo de visões, um livro holográfico ----------
  const LIVRO = at('livro', .64);
  const qLivro = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.1, az, 0, 'YXZ'));
  const proj = new THREE.Group(); proj.position.copy(at('livro')); W.add(proj);
  const puck = mesh(new THREE.CylinderGeometry(.42, .48, .1, 40), escuro); puck.position.y = .05; proj.add(puck);
  const lente = new THREE.Mesh(new THREE.CircleGeometry(.3, 40), brilho(AZUL, { transparent: true, opacity: .5 }));
  lente.rotation.x = -Math.PI / 2; lente.position.y = .102; proj.add(lente);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.25, .3, .52, 40, 1, true), halo(AZUL, .05));
  cone.position.y = .36; cone.renderOrder = 3; proj.add(cone);
  const livro = new THREE.Group(); livro.position.copy(LIVRO); livro.quaternion.copy(qLivro); W.add(livro);
  const lombada = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, CH + .14, 8), brilho(AZUL, { transparent: true, opacity: .8 }));
  lombada.position.y = CH / 2; livro.add(lombada);
  const texCapa = textura(256, 170, (c, w, h) => {
    c.fillStyle = 'rgba(255,255,255,.06)'; rr(c, 3, 3, w - 6, h - 6, 12); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; rr(c, 3, 3, w - 6, h - 6, 12); c.stroke();
  });
  texCapa.desenha();
  const texPag = textura(256, 164, (c, w, h) => {
    c.fillStyle = 'rgba(255,255,255,.1)'; rr(c, 3, 3, w - 6, h - 6, 12); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.5; rr(c, 3, 3, w - 6, h - 6, 12); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, 16, 20, w * .55, 12, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.3)'; rr(c, 16, 46, w * .74, 8, 4); c.fill(); rr(c, 16, 62, w * .5, 8, 4); c.fill();
    for (let i = 0; i < 3; i++) { rr(c, 16 + i * 34, h - 46, 26, 26, 6); c.fill(); }
  });
  texPag.desenha();
  const folha = (phi, tex, op, w = CW, h = CH) => {
    const piv = new THREE.Group(); piv.rotation.y = -phi; livro.add(piv);
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, toneMapped: false, color: AZUL, side: THREE.DoubleSide });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); pl.position.set(w / 2, CH / 2, 0); pl.renderOrder = 4; piv.add(pl);
  };
  folha(.24, texCapa, .45, CW + .08, CH + .12); folha(Math.PI - .24, texCapa, .45, CW + .08, CH + .12);
  for (const f of [.28, .31]) { folha(f, texPag, .3); folha(Math.PI - f, texPag, .3); }
  const tCat = rotulo({ texto: T.catalogo, cy: 0 }); tCat.position.copy(at('livro')).addScaledVector(DIRH, .55); W.add(tCat);

  // os quatro cartões; cada um tem frente e verso, para ler dos dois lados do livro
  const icone = (c, tipo, x, y, s) => {
    c.save();
    c.fillStyle = 'rgba(255,255,255,.1)'; rr(c, x, y, s, s, 9); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; rr(c, x + 1, y + 1, s - 2, s - 2, 8); c.stroke();
    c.strokeStyle = c.fillStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 2.4; c.lineCap = 'round'; c.lineJoin = 'round';
    const cx = x + s / 2, cy = y + s / 2, u = s / 44;
    const L = (...pts) => { c.moveTo(cx + pts[0] * u, cy + pts[1] * u); for (let i = 2; i < pts.length; i += 2) c.lineTo(cx + pts[i] * u, cy + pts[i + 1] * u); };
    c.beginPath();
    if (tipo === 'num') { L(-4, -11, -6, 11); L(6, -11, 4, 11); L(-11, -4, 11, -4); L(-12, 4, 10, 4); c.stroke(); }
    else if (tipo === 'pessoa') { c.arc(cx, cy - 5 * u, 5.5 * u, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cy + 15 * u, 11 * u, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    else if (tipo === 'data') { L(-11, -8, 11, -8, 11, 11, -11, 11); c.closePath(); L(-11, -2, 11, -2); L(-5, -13, -5, -6); L(5, -13, 5, -6); c.stroke(); }
    else if (tipo === 'status') { c.arc(cx, cy, 10 * u, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cy, 4.5 * u, 0, 7); c.fill(); }
    else if (tipo === 'caixa') { L(0, -12, 11, -6, 11, 7, 0, 13, -11, 7, -11, -6); c.closePath(); L(-11, -6, 0, 0, 11, -6); L(0, 0, 0, 13); c.stroke(); }
    else if (tipo === 'armazem') { L(-12, 11, -12, -3, 0, -12, 12, -3, 12, 11); c.closePath(); L(-5, 11, -5, 2, 5, 2, 5, 11); c.stroke(); }
    else if (tipo === 'engrenagem') {
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; L(Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * 12.5, Math.sin(a) * 12.5); }
      c.stroke(); c.beginPath(); c.arc(cx, cy, 8 * u, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cy, 3.2 * u, 0, 7); c.stroke();
    }
    else if (tipo === 'doc') { L(-9, -13, 4, -13, 10, -7, 10, 13, -9, 13); c.closePath(); L(-4, -2, 5, -2); L(-4, 5, 5, 5); c.stroke(); }
    else if (tipo === 'valor') linha(c, '$', cx, cy + 1, s, Math.round(26 * u), 600, 'rgba(255,255,255,.92)', 'center');
    c.restore();
  };
  const desenhaCartao = (c, w, h, i, chips) => {
    const k = T.cartoes[i];
    c.fillStyle = 'rgba(6,12,22,.62)'; rr(c, 3, 3, w - 6, h - 6, 24); c.fill();
    c.fillStyle = 'rgba(255,255,255,.1)'; rr(c, 3, 3, w - 6, h - 6, 24); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; rr(c, 3, 3, w - 6, h - 6, 24); c.stroke();
    linha(c, k.titulo, 30, 56, w - 60, 38, 600, '#FFFFFF');
    if (chips) {   // os filtros que o modelo escolheu
      T.filtros.forEach((f, j) => {
        const y = 96 + j * 56;
        c.font = `500 24px ${FONTE}`;
        const cw = Math.min(w - 60, c.measureText(f).width + 36);
        c.fillStyle = 'rgba(255,255,255,.16)'; rr(c, 30, y, cw, 44, 22); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.5; rr(c, 31, y + 1, cw - 2, 42, 21); c.stroke();
        linha(c, f, 48, y + 23, cw - 34, 24, 500, '#FFFFFF');
      });
    } else {
      c.font = `400 25px ${FONTE}`;
      quebra(c, k.descricao, w - 60).slice(0, 2).forEach((l, j) => linha(c, l, 30, 108 + j * 33, w - 60, 25, 400, 'rgba(255,255,255,.72)'));
    }
    ICONES[i].forEach((ic, j) => icone(c, ic, 30 + j * 68, h - 84, 52));
  };
  const texLuz = textura(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  texLuz.desenha();
  const geoCartao = new THREE.PlaneGeometry(CW, CH), geoLuz = new THREE.PlaneGeometry(CW * 1.7, CH * 2.1);
  const cartoes = [0, 1, 2, 3].map(i => {
    const g = new THREE.Group(); W.add(g);
    const tex = textura(520, 328, (c, w, h, chips) => desenhaCartao(c, w, h, i, chips));
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: AZUL });
    const frente = new THREE.Mesh(geoCartao, m), verso = new THREE.Mesh(geoCartao, m);
    verso.rotation.y = Math.PI;
    const luz = new THREE.Mesh(geoLuz, new THREE.MeshBasicMaterial({ map: texLuz, color: AZUL, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    luz.position.z = -.02;
    frente.renderOrder = verso.renderOrder = 6; luz.renderOrder = 5;
    g.add(luz, frente, verso);
    return { g, tex, m, luz, chips: false, cor: new THREE.Color(AZUL) };
  });
  // o X neutro do cartão descartado (vermelho fica só para erros)
  const mX = brilho('#B9C0CB', { transparent: true, opacity: 0 });
  const xis = new THREE.Group(); xis.position.z = .016; cartoes[3].g.add(xis);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(.86, .1), mX); b.rotation.z = s * Math.PI / 4; b.renderOrder = 7; xis.add(b); }
  const selo = tipo => { const b = StatusBadge(tipo, { raio: .1 }); W.add(b); encaram.push(b); return b; };
  const seloE = selo('alerta'), seloF = selo('alerta'), seloP = selo('ok');
  const tEstq = rotulo({ texto: T.cartoes[1].titulo, tipo: 'alerta', sec: true }); W.add(tEstq);
  const tFat = rotulo({ texto: T.cartoes[3].titulo, tipo: 'alerta', sec: true }); W.add(tFat);
  const tEsc = rotulo({ texto: T.cartoes[0].titulo, sub: T.filtros.join(', '), subSec: true, tipo: 'ok', cx: 1, cy: .5 }); W.add(tEsc);

  // ---------- centro: o núcleo do modelo, uma esfera de luz em anéis ----------
  const nuc = new THREE.Group(); nuc.position.copy(at('nucleo')); W.add(nuc);
  const dais = mesh(new THREE.CylinderGeometry(1.05, 1.12, .14, 56), mat(COR.marinho, { roughness: .7 })); dais.position.y = .07; nuc.add(dais);
  const friso = new THREE.Mesh(new THREE.TorusGeometry(.88, .012, 6, 80), brilho(COR.ouro2, { transparent: true, opacity: .4 }));
  friso.rotation.x = Math.PI / 2; friso.position.y = .142; nuc.add(friso);
  const coluna = mesh(new THREE.CylinderGeometry(.2, .3, 1.0, 28), aco); coluna.position.y = .64; nuc.add(coluna);
  const copa = mesh(new THREE.CylinderGeometry(.36, .2, .12, 28), prata); copa.position.y = 1.2; nuc.add(copa);
  const NY = 2.15;
  const giroA = new THREE.Group(); giroA.position.y = NY; nuc.add(giroA);
  const giroB = new THREE.Group(); giroA.add(giroB);
  const giroC = new THREE.Group(); giroB.add(giroC);
  const conta = mat(COR.ouro, { metalness: .3, roughness: .4 });
  [[giroA, .94, .03, 0], [giroB, .79, .026, 2.1], [giroC, .65, .022, 4.2]].forEach(([g, r, e, a]) => {
    g.add(mesh(new THREE.TorusGeometry(r, e, 10, 96), prata));
    const b = mesh(new THREE.SphereGeometry(.05, 12, 8), conta, false); b.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); g.add(b);
  });
  const esfera = new THREE.Mesh(new THREE.SphereGeometry(.3, 32, 20), brilho('#FFE7C0')); esfera.position.y = NY; nuc.add(esfera);
  const aura1 = new THREE.Mesh(new THREE.SphereGeometry(.48, 24, 16), halo(COR.ouro2, .18)); aura1.position.y = NY; aura1.renderOrder = 6; nuc.add(aura1);
  const aura2 = new THREE.Mesh(new THREE.SphereGeometry(.85, 24, 16), halo(COR.ouro2, .05)); aura2.position.y = NY; aura2.renderOrder = 6; nuc.add(aura2);
  const CORE = at('nucleo', NY);
  // plaquinha presa à coluna
  const placaMod = LabelPlate(T.modelo, { w: 2.0, h: .34 });
  placaMod.position.copy(at('nucleo', .82)).addScaledVector(DIRH, .5); placaMod.rotation.y = az; W.add(placaMod);
  const suporte = mesh(rbox(.1, .1, .3, .02), aco); suporte.position.copy(at('nucleo', .82)).addScaledVector(DIRH, .33); suporte.rotation.y = az; W.add(suporte);
  const tMod = rotulo({ texto: T.modelo, cls: 'est' }); tMod.position.copy(at('nucleo', NY + 1.08)); W.add(tMod);
  // feixe que sai do núcleo e lê o catálogo
  const geoF = new THREE.ConeGeometry(.82, 1, 36, 1, true); geoF.translate(0, -.5, 0);
  const feixe = new THREE.Mesh(geoF, halo(COR.ouro2, 0)); feixe.material.side = THREE.DoubleSide; feixe.renderOrder = 8; W.add(feixe);

  // ---------- direita: o braço da ferramenta ----------
  const pBr = at('braco');
  const braco = new THREE.Group(); braco.position.copy(pBr); W.add(braco);
  const baseB = mesh(new THREE.CylinderGeometry(.4, .46, .14, 36), escuro); baseB.position.y = .07; braco.add(baseB);
  const giro = new THREE.Group(); giro.position.y = .14; braco.add(giro);
  const prato = mesh(new THREE.CylinderGeometry(.27, .3, .12, 28), aco); prato.position.y = .06; giro.add(prato);
  const torre = mesh(rbox(.24, .34, .24, .04), aco); torre.position.y = .29; giro.add(torre);
  const ombro = new THREE.Group(); ombro.position.y = .46; giro.add(ombro);
  const HS = .6;   // altura do ombro sobre o piso
  ombro.add(mesh(new THREE.CylinderGeometry(.13, .13, .32, 22).rotateZ(Math.PI / 2), escuro));
  const segA = mesh(rbox(.15, .15, L1 + .12, .05), prata); segA.position.z = L1 / 2; ombro.add(segA);
  const cotovelo = new THREE.Group(); cotovelo.position.z = L1; ombro.add(cotovelo);
  cotovelo.add(mesh(new THREE.CylinderGeometry(.11, .11, .26, 22).rotateZ(Math.PI / 2), escuro));
  const segB = mesh(rbox(.11, .11, L2, .04), prata); segB.position.z = L2 / 2; cotovelo.add(segB);
  const pulso = mesh(new THREE.SphereGeometry(.085, 16, 12), escuro); pulso.position.z = L2; cotovelo.add(pulso);
  const juntas = [ombro, cotovelo].map((g, i) => {
    const a = new THREE.Mesh(new THREE.TorusGeometry(i ? .112 : .132, .012, 6, 40), brilho(COR.ouro2, { transparent: true, opacity: .25 }));
    a.rotation.y = Math.PI / 2; a.position.x = i ? .132 : .162; g.add(a); return a;
  });
  // a garra fica em W: a cena calcula a orientação dela a partir do cartão que ela segura
  const garra = new THREE.Group(); W.add(garra);
  const palma = mesh(rbox(.17, .17, .09, .03), aco); palma.position.z = .045; garra.add(palma);
  const dedos = [-1, 1].map(s => { const d = mesh(rbox(.028, .12, .17, .012), prata); d.position.set(s * .09, 0, .17); garra.add(d); return d; });
  // embaixo da base; no celular, à esquerda dela, porque lá o rótulo do banco ocupa mais espaço
  const tFerr = rotulo({ texto: T.ferramenta, cy: 0 }); W.add(tFerr);
  const FERR = { baixo: pBr.clone().addScaledVector(DIRH, .5), lado: pBr.clone().addScaledVector(new THREE.Vector3(Math.cos(az), 0, -Math.sin(az)), -.5).setY(.18) };

  // ---------- fundo à direita: o banco do Protheus ----------
  const db = DatabaseCylinder({ raio: RDB, altura: HDB });
  db.position.copy(at('banco')); W.add(db);
  const gap = .07, lh = (HDB - 2 * gap) / 3;
  // luz que acende de baixo para cima: no pé do banco, nas duas frestas entre camadas e no topo
  const aneisDB = [[RDB + .05, .02], [RDB * .965, lh + gap / 2], [RDB * .965, 2 * lh + 1.5 * gap], [RDB * .78, HDB + .004]].map(([r, y]) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, .026, 8, 80), brilho(COR.ouro2, { transparent: true, opacity: 0 }));
    m.rotation.x = Math.PI / 2; m.position.y = y; db.add(m);
    const h = new THREE.Mesh(new THREE.TorusGeometry(r, .1, 8, 80), halo(COR.ouro2, 0));
    h.rotation.x = Math.PI / 2; h.position.y = y; h.renderOrder = 6; db.add(h);
    return { m, h };
  });
  // ranhura no topo, voltada para a câmera
  const ran = new THREE.Group(); ran.position.copy(db.position).addScaledVector(DIRH, .3).setY(HDB); ran.rotation.y = az; W.add(ran);
  const placaR = mesh(rbox(.78, .07, .24, .03), mat(COR.marinho, { roughness: .5 })); placaR.position.y = .035; ran.add(placaR);
  const moldR = mesh(rbox(.7, .012, .11, .01), matU('#223047', { emissive: COR.ouro2, emissiveIntensity: 0 }), false); moldR.position.y = .066; ran.add(moldR);
  const fenda = mesh(rbox(.62, .02, .045, .008), mat('#04080F', { roughness: .9 }), false); fenda.position.y = .068; ran.add(fenda);
  const clique = new THREE.Mesh(new THREE.RingGeometry(.2, .3, 48), halo(COR.ok, 0)); clique.rotation.x = -Math.PI / 2; clique.position.y = .08; clique.renderOrder = 7; ran.add(clique);
  const tDB = rotulo({ texto: T.banco, sub: T.bancoSub, cy: 0 }); tDB.position.copy(db.position).addScaledVector(DIRH, RDB + .25); W.add(tDB);

  // ---------- a tabela do resultado ----------
  const PASSO = TBH + TBG;
  const tabela = new THREE.Group(); W.add(tabela);
  const placas = [0, 1, 2, 3, 4, 5].map(j => {
    const g = new THREE.Group(); tabela.add(g);
    const corpo = mesh(rbox(TBW, TBH, .06, .025), matU(j === 0 ? COR.marinho2 : COR.marinho, { roughness: .6, transparent: true }), false);
    const tex = textura(640, 40, (c, w, h) => {
      if (j === 0) cabecalho(c, 0, h / 2, w, 19, COR.marfim);
      else celulas(c, 0, 0, w, h, j - 1);
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(TBW - .05, TBH - .03), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    face.position.z = .031; face.renderOrder = 6;
    g.add(corpo, face);
    return { g, tex, corpo, face, y: (2.5 - j) * PASSO };
  });
  const qTab = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.15, az, 0, 'YXZ'));
  const TAB0 = db.position.clone().setY(HDB + .32 + 2.5 * PASSO).addScaledVector(DIRH, -.1);

  // ---------- a pergunta em luz ----------
  const NL = 18;
  const geoL = new THREE.SphereGeometry(.04, 10, 8), geoLh = new THREE.SphereGeometry(.1, 10, 8), matLh = halo(COR.ouro2, .28);
  const letras = Array.from({ length: NL }, () => {
    const m = new THREE.Mesh(geoL, brilho(COR.ouro2)); m.renderOrder = 7; m.visible = false;
    const h = new THREE.Mesh(geoLh, matLh); h.renderOrder = 6; m.add(h);
    W.add(m); return m;
  });
  const esferaQ = new THREE.Group(); W.add(esferaQ);
  esferaQ.add(new THREE.Mesh(new THREE.SphereGeometry(.075, 16, 12), brilho(COR.ouro2)));
  const haloQ = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), halo(COR.ouro2, .3)); haloQ.renderOrder = 6; esferaQ.add(haloQ);
  const rastro = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.05 - i * .012, 12, 8), halo(COR.ouro2, .3 - i * .08)); m.renderOrder = 6; W.add(m); return m; });

  // ---------- rodapé ----------
  const rod = new THREE.Group(); rod.position.copy(at('placa')); rod.rotation.y = az; scene.add(rod);
  const placaUso = LabelPlate(T.usoInterno, { w: 2.5, h: .34, fundo: COR.marinho2 });
  placaUso.position.y = .36; placaUso.rotation.x = -.5; rod.add(placaUso);
  for (const s of [-1, 1]) { const h = mesh(new THREE.CylinderGeometry(.025, .025, .3, 8), aco); h.position.set(s * 1.0, .15, -.05); rod.add(h); }

  // ---------- pontos de referência ----------
  scene.updateMatrixWorld(true);
  // ponto da tela do terminal (px do canvas) em coordenadas de W
  const deTela = (xp, yp, z, out) => out.set((xp / PXT - .5) * TW, (.5 - yp / PYT) * TH, z).applyMatrix4(tela.matrixWorld).sub(W.position);
  const E0 = deTela(PXT + 90, LP - 10, .35, new THREE.Vector3());          // onde as letras se juntam
  const TAB1 = deTela(TAB.x + TAB.w / 2, TAB.y + 3 * TAB.lin, .07, new THREE.Vector3());
  const ESC_T1 = (TAB.w / PXT * TW) / TBW;
  const qT1 = tela.getWorldQuaternion(new THREE.Quaternion());
  const tPerg = rotulo({ texto: T.pergunta, cls: 'balao' }); deTela(PXT * .42, -48, 0, tPerg.position); W.add(tPerg);
  tPerg.element.style.setProperty('--cola', '30%');
  // a resposta é um balão que sai do terminal; no celular ele quebra em duas linhas
  const tResp = rotulo({ texto: T.resposta, tipo: 'ok', cls: 'balao' }); deTela(PXT * .45, -48, 0, tResp.position); W.add(tResp);
  const qFace = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.22, az, 0, 'YXZ'));
  const qSlot = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, az, 0, 'YXZ'));
  const HE = P(-1.75, 1.05, 2.35), HF = P(.2, 1.05, 2.35), FRENTE = P(1.15, .35, 2.12);
  const SLOT = ran.position.clone().setY(HDB + .054), ACIMA = SLOT.clone().setY(SLOT.y + .55);
  const ESC_FRENTE = 1.4, ESC_SLOT = .45, SAIDA = CH + .12;
  const PHI_D = i => .34 + (3 - i) * .06;            // à direita, antes de folhear (o 0 fica por cima)
  const PHI_E = i => Math.PI - .34 - i * .06;        // à esquerda, depois de folhear (o 3 fica por cima)
  const FOLHA = i => [.1 + .2 * i, .28 + .2 * i];    // virada de cada cartão dentro de "folheia"
  // garra: z aponta para os dedos (para baixo do cartão), x separa os dedos
  const qRel = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)));
  const paraNucleo = at('nucleo').sub(pBr).setY(0).normalize();
  const REPOUSO = pBr.clone().addScaledVector(paraNucleo, .7).setY(1.5);
  const qRep = qSlot.clone().multiply(qRel);

  // ---------- textos ----------
  const ultimo = { chave: '', tec: -2, tipoF: 'alerta' };
  const textosTodos = () => {
    cartoes.forEach(k => k.tex.desenha(k.chips));
    placas.forEach(p => p.tex.desenha());
    placaMod.texto(T.modelo); placaUso.texto(T.usoInterno);
    tMod.texto(T.modelo); tCat.texto(T.catalogo); tFerr.texto(T.ferramenta); tDB.texto(T.banco, T.bancoSub);
    tPerg.texto(T.pergunta); tResp.texto(T.resposta);
    tEsc.texto(T.cartoes[0].titulo, T.filtros.join(', ')); tEstq.texto(T.cartoes[1].titulo); tFat.texto(T.cartoes[3].titulo);
    texT.desenha();
  };
  textosTodos();

  // ---------- animação ----------
  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), vY = new THREE.Vector3(), alvo = new THREE.Vector3(), alvoP = new THREE.Vector3();
  const pos = new THREE.Vector3(), pos2 = new THREE.Vector3(), quat = new THREE.Quaternion(), quat2 = new THREE.Quaternion();
  const q1 = new THREE.Quaternion(), qG = new THREE.Quaternion(), eul = new THREE.Euler();
  const cAzul = new THREE.Color(AZUL), cAmbar = new THREE.Color(AMBAR), cVerde = new THREE.Color(VERDE), cCinza = new THREE.Color(CINZA);
  const cOuro = new THREE.Color(COR.ouro2), cOk = new THREE.Color(COR.ok);
  const arcoV = (a, b, k, h, out) => out.copy(a).lerp(b, k).setY(lerp(a.y, b.y, k) + Math.sin(Math.PI * k) * h);
  const tl = (acao, f) => { const e = TIMELINE.find(x => x.acao === acao); return e.inicio + f * e.duracao; };
  // a câmera se aproxima do núcleo e do catálogo enquanto o modelo escolhe, e se afasta quando o braço entra
  const ZOOM = [4.0, 4.9, 9.65, 10.45];
  // pose de um cartão como página do livro: ângulo a partir da direita e quanto ele subiu para sair
  const naPagina = (phi, sobe, p, q) => {
    q.setFromAxisAngle(Y, -phi).premultiply(qLivro);
    p.set(CW / 2, CH / 2 + sobe, 0).applyQuaternion(q).add(LIVRO);
  };
  const mistura = (pa, qa, ea, pb, qb, eb, k, p, q) => { p.copy(pa).lerp(pb, k); q.slerpQuaternions(qa, qb, k); return lerp(ea, eb, k); };
  // pulso e orientação da garra para segurar o cartão pela borda de cima
  const garraPara = (g, p, q) => {
    vY.set(0, 1, 0).applyQuaternion(g.quaternion);
    p.copy(g.position).addScaledVector(vY, CH / 2 * g.scale.x + GL - .03);
    q.copy(g.quaternion).multiply(qRel);
  };
  // cinemática inversa de dois segmentos, com o cotovelo para cima
  const ik = a => {
    const dx = a.x - pBr.x, dz = a.z - pBr.z, dy = a.y - HS;
    giro.rotation.y = Math.atan2(dx, dz);
    const d = Math.hypot(dx, dz), D = clamp(Math.hypot(d, dy), Math.abs(L1 - L2) + .05, L1 + L2 - .02);
    ombro.rotation.x = -(Math.atan2(dy, d) + Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)));
    cotovelo.rotation.x = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1));
  };
  const canto = (k, out) => out.set(CW / 2 - .07, CH / 2 - .07, .04).multiplyScalar(k.g.scale.x).applyQuaternion(k.g.quaternion).add(k.g.position);

  function update(t, p, palco) {
    const R = p.reinicio, fim = 1 - ss(R);
    const estreito = !!(palco && palco.estreito);

    // terminal: digitação, letras que saem, espera, resposta e tabela
    const pd = p.digita, pc = p.condensa, pv = p.viaja, L = T.pergunta.length;
    est.n = pc > 0 ? L : Math.round(ss(sub(pd, .04, .92)) * L);
    est.de = Math.round(sub(pc, 0, .55) * L);
    est.cursor = (t * 2.2 % 1) < .55;
    est.hist = Math.round(ss(sub(pc, .3, .8)) * fim * 10) / 10;
    est.espera = pc >= 1 && p.volta < .72 && R <= 0 ? 1 : 0;
    est.fase = est.espera ? Math.floor(t * 6) % 6 : 0;
    est.resp = Math.round(ss(sub(p.volta, .72, .9)) * fim * 10) / 10;
    est.tab = Math.round(ss(sub(p.volta, .7, .88)) * fim * 10) / 10;
    const chave = [est.n, est.de, est.cursor, est.hist, est.espera, est.fase, est.resp, est.tab].join('|');
    if (chave !== ultimo.chave) { ultimo.chave = chave; texT.desenha(); }
    const digitando = pd > 0 && pd < .95;
    const tecla = digitando ? Math.floor(t * 13) * 7 % 34 : -1;
    if (tecla !== ultimo.tec) { ultimo.tec = tecla; texTec.desenha(tecla); }
    ana.pose(digitando ? .62 + .07 * Math.sin(t * 15) : .14, digitando ? .62 + .07 * Math.sin(t * 15 + 1.7) : .1);
    tPerg.op(janela(t, tl('digita', 0), ZOOM[0], .35));

    // as letras apagadas viram pontos de luz que se juntam numa esfera
    for (let j = 0; j < NL; j++) {
      const m = letras[j], ci = Math.min(L - 1, Math.floor((j + .5) / NL * L));
      const k0 = ci / L * .55, kv = sub(pc, k0, k0 + .38);
      m.visible = pc > k0 && kv < 1;
      if (!m.visible) continue;
      const e = ease(kv);
      deTela(X0 + (larg[ci] + larg[ci + 1]) / 2, LP, .05, m.position).lerp(E0, e);
      m.position.y += Math.sin(Math.PI * e) * .22 * ((j % 3) - 1);
      m.scale.setScalar(1 - .5 * e);
    }
    const kNasce = ss(sub(pc, .6, .95));
    esferaQ.visible = kNasce > .01 && pv < 1;
    if (esferaQ.visible) {
      if (pv <= 0) esferaQ.position.copy(E0); else arcoV(E0, CORE, ease(pv), 1.0, esferaQ.position);
      esferaQ.scale.setScalar(Math.max(1e-3, kNasce * (1 - ss(sub(pv, .86, 1))) * (1 + .12 * Math.sin(t * 9))));
    }
    rastro.forEach((m, i) => {
      const kk = ease(clamp(pv - (i + 1) * .05));
      m.visible = pv > .02 && pv < .93 && kk > 0;
      if (m.visible) arcoV(E0, CORE, kk, 1.0, m.position);
    });

    // núcleo: brilha ao receber a pergunta e gira mais rápido enquanto pensa.
    // Os ângulos fecham voltas inteiras no fim do loop, sem salto no recomeço.
    const chega = janela(t, tl('viaja', .85), tl('folheia', .2), .12);
    const pensa = janela(t, tl('folheia', 0), tl('escolhe', .4), .4);
    aura1.material.opacity = .16 + .16 * pensa + .4 * chega;
    aura1.scale.setScalar(1 + .08 * Math.sin(t * 3) + .35 * chega);
    aura2.material.opacity = .04 + .05 * pensa + .12 * chega;
    const w0 = 2 * Math.PI / DURACAO, extra = 2 * Math.PI * ss(sub(t, tl('folheia', 0), tl('escolhe', .5)));
    giroA.rotation.y = w0 * t + extra;
    giroB.rotation.x = 1.1 + w0 * t;
    giroC.rotation.y = -2 * w0 * t - extra;

    // feixe de leitura sobre o livro
    const pf = p.folheia, onF = janela(pf, .03, .95, .08);
    feixe.visible = onF > .01;
    if (feixe.visible) {
      alvo.set(0, CH * .5, .1).applyQuaternion(qLivro).add(LIVRO);
      v2.subVectors(alvo, CORE); const dist = v2.length(); v2.normalize();
      feixe.position.copy(CORE).addScaledVector(v2, .3);
      feixe.quaternion.setFromUnitVectors(BAIXO, v2);
      feixe.scale.set(1, dist - .3, 1);
      feixe.material.opacity = (.1 + .03 * Math.sin(t * 11)) * onF;
    }

    // cartões
    const pCand = p.candidatos, pDesc = p.descarta, pEsc = p.escolhe, pFer = p.ferramenta;
    for (let i = 0; i < 4; i++) {
      const k = cartoes[i], [a, b] = FOLHA(i);
      const kv = ease(sub(pf, a, b)), kr = ease(sub(R, .15, .75));
      naPagina(lerp(lerp(PHI_D(i), PHI_E(i), kv), PHI_D(i), kr), .05 * Math.sin(Math.PI * kv), pos, quat);
      let esc = 1, op = 1, luz = .45 * janela(pf, a - .02, b + .04, .05);
      k.cor.copy(cAzul);
      if (i === 1) {   // Estoque: candidato, depois volta para o livro
        if (pCand > 0 && pDesc < 1) {
          if (pDesc <= 0) {
            naPagina(PHI_E(1), SAIDA * ease(sub(pCand, 0, .4)), pos, quat);
            esc = mistura(pos, quat, 1, HE, qFace, 1.05, ease(sub(pCand, .3, .85)), pos, quat);
          } else if (pDesc < .6) {
            naPagina(PHI_E(1), SAIDA, pos2, quat2);
            esc = mistura(HE, qFace, 1.05, pos2, quat2, 1, ease(sub(pDesc, .2, .6)), pos, quat);
          } else naPagina(PHI_E(1), SAIDA * (1 - ease(sub(pDesc, .6, 1))), pos, quat);
        }
        const kA = ss(sub(pCand, .35, .7)) * (1 - ss(sub(pDesc, 0, .3)));
        k.cor.lerp(cAmbar, kA); luz = Math.max(luz, .55 * kA);
        const sb = ss(sub(pCand, .6, .9)) * (1 - ss(sub(pDesc, 0, .25)));
        seloE.mostra(sb); tEstq.op(sb);
      } else if (i === 3) {   // Faturamento: candidato, recebe um X neutro e cai
        const vivo = pDesc < 1, kG = ss(sub(pDesc, 0, .25)) * (vivo ? 1 : 0);
        if (!vivo) op = ss(sub(R, .45, 1));   // some até o reinício e reaparece no livro
        else if (pCand > 0) {
          if (pDesc < .35) {
            naPagina(PHI_E(3), SAIDA * ease(sub(pCand, 0, .4)), pos, quat);
            esc = mistura(pos, quat, 1, HF, qFace, 1.05, ease(sub(pCand, .3, .85)), pos, quat);
          } else {
            const kq = sub(pDesc, .35, 1);
            pos.copy(HF).addScaledVector(DIRH, .4 * kq); pos.y -= 2.6 * kq * kq;
            quat.copy(qFace).multiply(q1.setFromEuler(eul.set(1.2 * ease(kq), 0, .35 * kq)));
            esc = 1.05; op = 1 - ss(sub(pDesc, .55, .95));
          }
        }
        const kA = ss(sub(pCand, .35, .7)) * (vivo ? 1 : 0);
        k.cor.lerp(cAmbar, kA * (1 - kG)).lerp(cCinza, kG);
        luz = Math.max(luz, .55 * kA * (1 - kG));
        xis.visible = pDesc > .1 && vivo;
        if (xis.visible) { xis.scale.setScalar(1.5 - .5 * ss(sub(pDesc, .1, .24))); mX.opacity = ss(sub(pDesc, .1, .18)) * op; }
        seloF.mostra(ss(sub(pCand, .6, .9)) * (1 - ss(sub(pDesc, 0, .2))));
        const tipoF = pDesc > .08 ? '' : 'alerta';
        if (tipoF !== ultimo.tipoF) { ultimo.tipoF = tipoF; tFat.tipo(tipoF); }
        tFat.op(ss(sub(pCand, .6, .9)) * (1 - ss(sub(pDesc, .1, .45))));
      } else if (i === 0) {   // Pedidos em aberto: o escolhido, que vai até o banco
        const noSlot = pEsc > 0 && R < .45;
        if (noSlot) {
          if (pFer <= .3) {
            naPagina(PHI_E(0), SAIDA * ease(sub(pEsc, 0, .35)), pos, quat);
            esc = mistura(pos, quat, 1, FRENTE, qFace, ESC_FRENTE, ease(sub(pEsc, .3, .85)), pos, quat);
          } else if (pFer < .72) {
            const kk = ease(sub(pFer, .3, .72));
            arcoV(FRENTE, ACIMA, kk, .45, pos); quat.slerpQuaternions(qFace, qSlot, kk); esc = lerp(ESC_FRENTE, ESC_SLOT, kk);
          } else { pos.copy(ACIMA).lerp(SLOT, ease(sub(pFer, .72, .86))); quat.copy(qSlot); esc = ESC_SLOT; }
          op = 1 - ss(sub(R, 0, .4));
        } else if (R >= .45) op = ss(sub(R, .5, 1));
        k.cor.lerp(cVerde, ss(sub(pEsc, .1, .4)) * (noSlot ? 1 : 0));
        luz = Math.max(luz, (.7 - .25 * ss(sub(pFer, .86, 1))) * ss(sub(pEsc, .1, .5)) * (noSlot ? 1 : 0));
        const chips = pEsc > .55 && noSlot;
        if (chips !== k.chips) { k.chips = chips; k.tex.desenha(chips); }
        const sb = ss(sub(pEsc, .6, .85)) * (1 - ss(sub(R, 0, .35)));
        // no celular o rótulo sai durante o transporte, para não cruzar os rótulos do braço e do banco
        seloP.mostra(sb); tEsc.op(sb * (estreito ? 1 - janela(pFer, .26, .84, .06) : 1));
      }
      k.g.position.copy(pos); k.g.quaternion.copy(quat); k.g.scale.setScalar(esc);
      k.g.visible = op > .01;
      k.m.color.copy(k.cor); k.m.opacity = .95 * op;
      k.luz.material.color.copy(k.cor); k.luz.material.opacity = luz * op;
    }
    canto(cartoes[1], seloE.position); canto(cartoes[3], seloF.position); canto(cartoes[0], seloP.position);
    tEstq.position.copy(cartoes[1].g.position).addScaledVector(Y, CH / 2 * cartoes[1].g.scale.x + .08);
    tFat.position.copy(cartoes[3].g.position).addScaledVector(Y, CH / 2 * cartoes[3].g.scale.x + .08);
    // no celular o rótulo do escolhido fica embaixo do cartão; no computador, à esquerda
    const c0 = cartoes[0].g;
    v.set(estreito ? 0 : -CW / 2 - .05, estreito ? -CH / 2 - .05 : 0, 0).multiplyScalar(c0.scale.x).applyQuaternion(c0.quaternion);
    tEsc.position.copy(c0.position).add(v);
    tEsc.center.set(estreito ? lerp(.5, .8, ease(sub(pFer, .3, .72))) : 1, estreito ? 0 : .5);

    // braço: busca o cartão na frente do núcleo, leva ao banco, encaixa e volta ao descanso
    const pRec = p.recolhe;
    let abre = 1;
    if (pFer <= 0 || pRec >= 1) { alvoP.copy(REPOUSO); qG.copy(qRep); }
    else if (pFer < .26) {
      const kk = ease(sub(pFer, 0, .26));
      garraPara(c0, v2, quat2);
      alvoP.copy(REPOUSO).lerp(v2, kk); alvoP.y += .35 * Math.sin(Math.PI * kk);
      qG.slerpQuaternions(qRep, quat2, kk);
    } else if (pRec <= 0) {
      garraPara(c0, alvoP, qG);
      abre = 1 - ss(sub(pFer, .25, .3)) + ss(sub(pFer, .88, .95));
      alvoP.y += .14 * ss(sub(pFer, .9, 1));
    } else {
      const kk = ease(pRec);
      garraPara(c0, v2, quat2); v2.y += .14;
      alvoP.copy(v2).lerp(REPOUSO, kk); alvoP.y += .3 * Math.sin(Math.PI * kk);
      qG.slerpQuaternions(quat2, qRep, kk);
    }
    ik(alvoP);
    garra.position.copy(alvoP); garra.quaternion.copy(qG);
    dedos[0].position.x = -(.028 + .07 * abre); dedos[1].position.x = .028 + .07 * abre;
    const ativo = janela(pFer, 0, 1, .08) + janela(pRec, 0, 1, .2) * .6;
    juntas.forEach(j => { j.material.opacity = .25 + .6 * Math.min(1, ativo) * fim; });

    // ranhura: dourada quando o cartão chega, verde quando ele encaixa
    const encaixado = pFer > .86 && R < .45;
    moldR.material.emissive.copy(encaixado ? cOk : cOuro);
    moldR.material.emissiveIntensity = (encaixado ? 1.3 : 1.2 * ss(sub(pFer, .55, .8))) * fim;
    const kc = sub(pFer, .86, 1);
    clique.visible = kc > 0 && kc < 1;
    if (clique.visible) { clique.scale.setScalar(1 + 1.8 * kc); clique.material.opacity = .55 * (1 - kc); }

    // banco: acende camada por camada, de baixo para cima, e fica aceso até o fim
    const pq = p.consulta, assenta = 1 - .4 * ss(sub(t, tl('consulta', 1), tl('consulta', 1) + .8));
    aneisDB.forEach((a, i) => {
      const on = (i < 3 ? ss(sub(pq, i * .27, i * .27 + .22)) : ss(sub(pq, .8, 1))) * assenta * fim;
      a.m.material.opacity = on; a.h.material.opacity = .3 * on;
      if (i < 3) db.atividade(i, on * (.7 + .3 * Math.sin(t * (9 + i * 2))));
    });
    db.ocioso(t, .6);

    // tabela: as placas sobem do banco, depois voltam ao terminal encolhendo
    const pt = p.tabela, pv2 = p.volta;
    tabela.visible = pt > 0 && pv2 < .9 && R <= 0;
    if (tabela.visible) {
      if (pv2 <= 0) { tabela.position.copy(TAB0); tabela.quaternion.copy(qTab); tabela.scale.setScalar(1); }
      else {
        const kk = ease(sub(pv2, 0, .75));
        arcoV(TAB0, TAB1, kk, 1.6, tabela.position); tabela.quaternion.slerpQuaternions(qTab, qT1, kk); tabela.scale.setScalar(lerp(1, ESC_T1, kk));
      }
      const opT = 1 - ss(sub(pv2, .72, .88));
      placas.forEach((pl, j) => {
        const kj = ease(sub(pt, j * .1, j * .1 + .45));
        pl.g.visible = pt > j * .1;
        pl.g.position.y = lerp(-2.5 * PASSO - .3, pl.y, kj);
        pl.g.scale.setScalar(.6 + .4 * ss(sub(pt, j * .1, j * .1 + .15)));
        pl.corpo.material.opacity = opT; pl.face.material.opacity = opT;
      });
    }
    tResp.op(ss(sub(pv2, .8, 1)) * fim);
    tFerr.position.copy(estreito ? FERR.lado : FERR.baixo); tFerr.center.set(estreito ? 1 : .5, estreito ? .5 : 0);
    tDB.center.x = estreito ? .62 : .5;
    // durante a aproximação, os rótulos de contexto saem de cena em vez de ficarem cortados na borda
    const zoom = ss(sub(t, ZOOM[0], ZOOM[1])) * (1 - ss(sub(t, ZOOM[2], ZOOM[3])));
    // no celular, o braço e o banco só voltam a ter rótulo quando o cartão escolhido (com o rótulo dele) sai da frente do núcleo
    const ctx = (1 - Math.min(1, zoom * 2.2)) * (estreito ? 1 - janela(pFer, 0, .38, .06) : 1);
    tDB.op(ctx); tFerr.op(ctx); tMod.op(ctx);
    inst.vista = ['geral', 'centro', zoom];
  }

  const inst = {
    scene, encaram,
    vistas: {
      geral: vista(-6.4, 5.75, -2.7, 2.3, 0, 3.3, az),
      centro: vista(-3.0, 2.9, -.9, 2.3, 0, 3.6, az)
    },
    sombra: vista(-7.4, 6.8, -4.2, 3.4, 0, 4.4, az),
    vista: ['geral', 'geral', 0],
    update,
    lang(l, tx) { T = tx; ultimo.chave = ''; textosTodos(); }
  };
  return inst;
}
