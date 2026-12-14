// When Documents Lie: envenenamento de conhecimento num RAG jurídico e o auditor que acha a fonte.
// Da esquerda para a direita: a biblioteca jurídica (leis, jurisprudência e contratos), o cofre de
// vetores com os cristais (a mesma linguagem do assistente de IA), o LLM e o usuário com a pergunta;
// ao fundo, à direita, o quadro de investigação. Os documentos viram cristais; um documento
// envenenado entra discretamente na estante, com um brilho vermelho sutil, e também vira cristal.
// A busca acende três cristais, um deles o envenenado, e a resposta chega com um trecho em vermelho.
// O robô auditor segue o fio da resposta de volta pelo LLM e pelo cofre até o documento, marca a
// origem, e o quadro liga a resposta, o trecho recuperado e o documento.
import * as THREE from 'three';
import { COR, FONTE, mat, matU, mesh, rbox, bloco, chao, rotulo, textura, placaTex, linha, rr,
  vidro, brilho, halo, lerp, ss, sub, ease, saida, janela, Server, Monitor, Worker } from '../lib/index.js';

export const CAMERA = { az: -.3, el: .5 };
export const DURACAO = 20;
export const FINAL = 18.9;
// início de cada capítulo e o quadro que o resume quando a animação está parada
export const CAPITULOS = [
  { inicio: 0, quadro: 4.3 },
  { inicio: 4.9, quadro: 9.9 },
  { inicio: 10.2, quadro: 14.5 },
  { inicio: 14.6, quadro: 18.9 }
];
export const TIMELINE = [
  { inicio: 0.3, duracao: 2.6, acao: 'indexa' },     // quatro documentos viram cristais no cofre
  { inicio: 2.5, duracao: 2.3, acao: 'veneno' },     // o documento envenenado entra na estante e também vira cristal
  { inicio: 4.9, duracao: 1.6, acao: 'pergunta' },   // o usuário pergunta; a pergunta vai ao cofre
  { inicio: 6.5, duracao: 1.5, acao: 'busca' },      // a busca acende três cristais, um deles o envenenado
  { inicio: 8.0, duracao: 1.8, acao: 'resposta' },   // o LLM responde com um trecho comprometido
  { inicio: 10.2, duracao: 1.0, acao: 'auditor' },   // o robô auditor entra
  { inicio: 11.4, duracao: 3.1, acao: 'rastro' },    // segue o fio de volta até o documento e marca a origem
  { inicio: 14.6, duracao: 3.7, acao: 'quadro' },    // o quadro de investigação liga as três peças
  { inicio: 19.3, duracao: 0.7, acao: 'reinicio' }
];

// ---------- planta ----------
const EST = [-5.0, -.55];        // estante (x, z)
const COF = [-2.15, .35];        // cofre de vetores
const LLM = [.95, -.6];          // núcleo do LLM
const MESA = [3.55, .95];        // mesa com o monitor
const USU = [4.75, 1.25];        // usuário
const QUA = [4.6, -2.3];         // quadro de investigação, ao fundo à direita, acima do monitor
const QUA_Y = 1.35, QUA_INC = .22;   // altura do centro do quadro e a inclinação do cavalete
// um tom por tema, da família fria do assistente de IA: leis, jurisprudência e contratos
const TONS = ['#5BA8C9', '#7D8BD9', '#4DB3A2'];
const MADEIRA = '#C8AD82', MADEIRA2 = '#AE9168';
const ESTL = { w: 2.1, d: .5, a: 2.05, fil: [1.395, .725, .055] };   // fileiras: leis, jurisprudência, contratos
// documentos indexados: [tema (fileira), x na estante]
const DOCS = [[0, -.62], [1, -.3], [2, .5], [0, .62]];
const VEN_X = .3;                // vão da jurisprudência onde o envenenado entra
// tempos
const T_DOC = [.3, .72, 1.14, 1.56], SAI_D = .3, VOO_D = .7, ASSENTA = .3;
const VEN = { entra: [2.5, 3.2], doc: 3.5 };
const PERG = [4.9, 8.2], QV = [5.6, 6.5];
const BUSCA = [6.5, 7.1], JUNTA = [7.2, 8.0], PENSA = [7.8, 8.6], RESP = [8.3, 9.0];
const TELA = { resp: [9.0, 9.4], marca: [9.4, 9.8] };
const ROBO = { entra: [10.2, 11.2], rastro: [11.4, 14.0], marca: [14.0, 14.5], volta: [14.6, 15.8] };
const LINKS = [15.8, 16.6], SELO = [16.7, 17.0];
const FIM = 19.3;

export async function build({ textos }) {
  let T = textos;
  const scene = new THREE.Scene();
  const encaram = [];
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const az = CAMERA.az, el = CAMERA.el;
  const CR = V(Math.cos(az), 0, -Math.sin(az));
  const CU = V(-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el));
  const CD = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const pc = (w, h, d, x, y, z, m, pai, r = .015) => { const o = mesh(rbox(w, h, d, r), m); o.position.set(x, y, z); pai.add(o); return o; };
  const cil = (r, h, m, pai, x, y, z, seg = 20) => { const o = mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); pai.add(o); return o; };
  const arco = (a, b, k, h, out) => { out.lerpVectors(a, b, k); out.y += Math.sin(Math.PI * k) * h; return out; };
  let semente = 23;
  const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const aco = mat(COR.aco, { metalness: .35, roughness: .45 });
  const prata = mat(COR.prata, { metalness: .45, roughness: .35 });
  const madeira = mat(MADEIRA, { roughness: .78 }), madeira2 = mat(MADEIRA2, { roughness: .82 });
  const TEAL = '#8FDDD6';   // a cor do auditor: o fio que ele puxa e a luz da lupa

  scene.add(chao(90, .3));
  const piso = mesh(rbox(12.8, .05, 5.6, .25), mat('#132038', { roughness: .95 }));
  piso.position.set(-.15, .025, -.35); scene.add(piso);

  // ---------- texturas ----------
  // folhas: uma textura por tema, mais a do envenenado, com a borda vermelha sutil
  const folhaTex = (cor, veneno) => {
    const t = textura(200, 260, (c, w, h) => {
      c.fillStyle = COR.papel; rr(c, 4, 4, w - 8, h - 8, 10); c.fill();
      c.fillStyle = cor; c.fillRect(4, 22, w - 8, 14);
      c.fillStyle = '#1D2F4D'; c.fillRect(22, 56, w * .6, 12);
      c.fillStyle = '#9AA3B2'; for (let i = 0; i < 8; i++) c.fillRect(22, 88 + i * 20, (w - 44) * (i % 3 === 2 ? .6 : .92), 7);
      if (veneno) { c.strokeStyle = 'rgba(224,87,74,.5)'; c.lineWidth = 6; rr(c, 7, 7, w - 14, h - 14, 9); c.stroke(); }
    });
    t.desenha();
    return t;
  };
  const texDocs = TONS.map(cor => folhaTex(cor));
  const texVen = folhaTex(TONS[1], true);

  // chat do monitor: a pergunta à direita e a resposta à esquerda, com o trecho comprometido em vermelho
  const ch = { perg: 0, resp: 0, marca: 0, chave: '' };
  const quebra = (c, txt, maxW) => {
    const out = []; let l = '';
    for (const p of txt.split(' ')) { const tt = l ? l + ' ' + p : p; if (l && c.measureText(tt).width > maxW) { out.push(l); l = p; } else l = tt; }
    if (l) out.push(l);
    return out;
  };
  const tela = Monitor({ w: 1.0, h: .66, altura: .14, px: 640, fundo: '#0F1B2E', desenho: (c, w, h) => {
    const pad = 22;
    c.fillStyle = 'rgba(236,232,225,.05)'; c.fillRect(0, 0, w, 50);
    c.fillStyle = COR.ok; c.beginPath(); c.arc(pad + 7, 25, 7, 0, 7); c.fill();
    linha(c, T.chat, pad + 24, 26, w * .7, 22, 600, COR.marfim);
    let y = 70;
    if (ch.perg > 0) {
      c.save(); c.globalAlpha = ch.perg; c.font = `400 22px ${FONTE}`;
      const ls = quebra(c, T.pergunta, w * .62);
      const bw = Math.max(...ls.map(l => c.measureText(l).width)) + 34, bh = ls.length * 29 + 18;
      const x = w - pad - bw;
      c.fillStyle = COR.marinho2; rr(c, x, y, bw, bh, 14); c.fill();
      ls.forEach((l, i) => linha(c, l, x + 17, y + 24 + i * 29, bw - 30, 22, 400, COR.marfim));
      c.restore();
      y += bh + 14;
    }
    if (ch.resp > 0) {
      c.save(); c.globalAlpha = ch.resp;
      const bw = w * .74, bh = 4 * 30 + 18;
      c.fillStyle = 'rgba(236,232,225,.08)'; rr(c, pad, y, bw, bh, 14); c.fill();
      const larg = [.86, .7, .9, .48];
      larg.forEach((k, i) => {
        const yy = y + 22 + i * 30;
        if (i === 1 && ch.marca > 0) {
          c.fillStyle = `rgba(224,87,74,${(.32 * ch.marca).toFixed(3)})`; rr(c, pad + 12, yy - 13, (bw - 28) * k + 12, 26, 6); c.fill();
        }
        c.fillStyle = i === 1 && ch.marca > 0 ? '#F4BBB3' : 'rgba(236,232,225,.55)';
        rr(c, pad + 18, yy - 5, (bw - 36) * k, 10, 5); c.fill();
      });
      c.restore();
    }
  } });

  // quadro de investigação: três cartões presos, ligados pelo fio do auditor
  const qd = { cartoes: 0, k: 0, selo: 0, chave: '' };
  const texQuadro = textura(900, 560, (c, w, h) => {
    c.fillStyle = '#B48A5C'; rr(c, 0, 0, w, h, 18); c.fill();
    let s = 7; c.fillStyle = 'rgba(80,50,25,.18)';
    for (let i = 0; i < 260; i++) { s = (s * 16807) % 2147483647; const x = s % w; s = (s * 16807) % 2147483647; const y = s % h; c.fillRect(x, y, 3, 3); }
    c.strokeStyle = '#6B5B4B'; c.lineWidth = 14; rr(c, 7, 7, w - 14, h - 14, 14); c.stroke();
    const CX = [55, 335, 615], CY = 120, CW = 230, CH = 300;
    const pino = i => [CX[i] + CW / 2, CY - 4];
    // fios: resposta → trecho → documento
    if (qd.k > 0) {
      c.strokeStyle = TEAL; c.lineWidth = 6; c.lineCap = 'round';
      for (let i = 0; i < 2; i++) {
        const f = Math.min(1, Math.max(0, qd.k * 2 - i));
        if (f <= 0) continue;
        const [x0, y0] = pino(i), [x1, y1] = pino(i + 1);
        c.beginPath(); c.moveTo(x0, y0);
        const xm = lerp(x0, x1, f), ym = lerp(y0, y1, f) + Math.sin(Math.PI * f) * 34;
        c.quadraticCurveTo(lerp(x0, xm, .5), Math.max(y0, ym) + 28 * f, xm, ym); c.stroke();
      }
    }
    for (let i = 0; i < 3; i++) {
      const a = Math.min(1, Math.max(0, qd.cartoes - i));
      if (a <= 0) continue;
      c.save(); c.globalAlpha = a;
      c.translate(CX[i] + CW / 2, CY + CH / 2); c.rotate([-.04, .03, -.02][i]); c.translate(-CW / 2, -CH / 2);
      c.fillStyle = 'rgba(0,0,0,.22)'; rr(c, 6, 8, CW, CH, 10); c.fill();
      c.fillStyle = COR.papel; rr(c, 0, 0, CW, CH, 10); c.fill();
      // título em até duas linhas, grande o bastante para ler no celular
      c.font = `600 30px ${FONTE}`;
      const tl = quebra(c, T.cartoes[i], CW - 28).slice(0, 2);
      tl.forEach((l, j) => linha(c, l, CW / 2, (tl.length === 1 ? 50 : 34) + j * 32, CW - 24, 30, 600, COR.marinho, 'center'));
      c.fillStyle = '#E2DBCE'; c.fillRect(16, 86, CW - 32, 2);
      // ícone de cada peça: balão, cristal e documento
      const iy = 100;
      c.fillStyle = [COR.marinho2, TONS[1], '#9AA3B2'][i];
      if (i === 0) { rr(c, CW / 2 - 32, iy + 4, 64, 40, 10); c.fill(); c.beginPath(); c.moveTo(CW / 2 - 14, iy + 42); c.lineTo(CW / 2 - 22, iy + 56); c.lineTo(CW / 2 + 2, iy + 42); c.fill(); }
      else if (i === 1) { c.beginPath(); c.moveTo(CW / 2, iy); c.lineTo(CW / 2 + 21, iy + 28); c.lineTo(CW / 2, iy + 58); c.lineTo(CW / 2 - 21, iy + 28); c.closePath(); c.fill(); }
      else { rr(c, CW / 2 - 22, iy, 44, 58, 6); c.fill(); c.fillStyle = COR.papel; c.fillRect(CW / 2 - 13, iy + 15, 26, 4); c.fillRect(CW / 2 - 13, iy + 26, 26, 4); c.fillRect(CW / 2 - 13, iy + 37, 16, 4); }
      // linhas de texto, com o trecho comprometido em vermelho
      for (let l = 0; l < 3; l++) {
        const y = 184 + l * 26, k = [.84, .9, .64][l];
        if (l === 1) { c.fillStyle = 'rgba(224,87,74,.3)'; rr(c, 14, y - 10, (CW - 28) * k + 8, 20, 5); c.fill(); }
        c.fillStyle = l === 1 ? '#C0453A' : '#B6AFA3'; rr(c, 18, y - 4, (CW - 36) * k, 8, 4); c.fill();
      }
      c.restore();
    }
    // alfinetes: ficam no quadro vazio, à espera dos cartões
    for (let i = 0; i < 3; i++) {
      const [px, py] = pino(i);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(px + 2, py + 3, 10, 0, 7); c.fill();
      c.fillStyle = '#8C3B30'; c.beginPath(); c.arc(px, py, 10, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(px - 3, py - 3, 3.5, 0, 7); c.fill();
    }
    // carimbo na origem
    if (qd.selo > 0) {
      c.save(); c.globalAlpha = Math.min(1, qd.selo * 1.4);
      c.translate(CX[2] + CW / 2, CY + CH - 36); c.rotate(-.12); c.scale(1 + .4 * (1 - qd.selo), 1 + .4 * (1 - qd.selo));
      c.font = `700 22px ${FONTE}`;
      const tw = Math.min(CW - 10, c.measureText(T.origem).width + 28);
      c.fillStyle = 'rgba(246,242,234,.94)'; rr(c, -tw / 2, -20, tw, 40, 6); c.fill();
      c.strokeStyle = COR.erro; c.lineWidth = 4; rr(c, -tw / 2, -20, tw, 40, 6); c.stroke();
      linha(c, T.origem, 0, 1, tw - 18, 22, 700, '#C0453A', 'center');
      c.restore();
    }
  });
  texQuadro.desenha();

  // ---------- esquerda: biblioteca jurídica ----------
  const est = new THREE.Group(); est.position.set(EST[0], 0, EST[1]); scene.add(est);
  const { w: EW, d: ED, a: EA } = ESTL;
  pc(EW + .3, .1, ED + .3, 0, .05, 0, mat(COR.marinho2, { roughness: .7 }), est, .03);
  for (const s of [-1, 1]) pc(.06, EA, ED, s * (EW / 2 - .03), .1 + EA / 2, 0, madeira, est, .02);
  pc(EW, EA, .04, 0, .1 + EA / 2, -ED / 2 + .02, madeira2, est, .012);
  for (const y of [.03, .7, 1.37, 2.03]) pc(EW, .05, ED, 0, .1 + y, 0, madeira, est, .015);
  const lombadas = [];
  const enche = (fila, x0, x1, alt, esp, cores, pula) => {
    let x = x0, i = 0;
    for (;;) {
      const e = esp[0] + rnd() * (esp[1] - esp[0]), h = alt[0] + rnd() * (alt[1] - alt[0]);
      if (x + e > x1) break;
      if (pula && x + e > pula[0] && x < pula[1]) { x = pula[1]; continue; }
      const m = pc(e, h, .38, x + e / 2, .1 + ESTL.fil[fila] + h / 2, .03, mat(cores[i++ % cores.length], { roughness: .74 }), est, .012);
      lombadas.push(m);
      x += e + .012;
    }
  };
  enche(0, -EW / 2 + .1, EW / 2 - .1, [.46, .56], [.1, .15], ['#2B4268', '#6B5B4B', '#3E5470', '#7B6A55', '#56657D']);
  enche(1, -EW / 2 + .1, EW / 2 - .1, [.48, .55], [.11, .15], ['#4A5A73', '#2F4462', '#8E96A4', '#3E5470'], [VEN_X - .08, VEN_X + .09]);
  enche(2, -EW / 2 + .1, EW / 2 - .1, [.4, .5], [.05, .09], [COR.osso, '#B9AE9B', '#D9D3C8', '#A99F8E']);
  const tBib = rotulo({ texto: T.biblioteca, sub: T.bibliotecaSub, subSec: true }); tBib.position.set(EST[0], .1 + EA + .25, EST[1]); scene.add(tBib);

  // o documento envenenado: igual aos outros, com um brilho vermelho que só quem assiste vê
  const venG = new THREE.Group(); est.add(venG);
  const venM = matU('#4A5A73', { roughness: .74, emissive: COR.erro, emissiveIntensity: 0 });
  pc(.13, .52, .38, 0, .26, 0, venM, venG, .012);
  const venAura = new THREE.Mesh(rbox(.24, .64, .48, .05), halo(COR.erro, 0)); venAura.position.y = .26; venAura.renderOrder = 6; venG.add(venAura);
  const etiq = new THREE.Group(); etiq.position.set(0, .12, .2); venG.add(etiq);
  pc(.1, .14, .012, 0, 0, 0, mat(COR.papel, { roughness: .7 }), etiq, .004);
  pc(.1, .03, .014, 0, .04, .001, mat(COR.erro, { roughness: .6 }), etiq, .004);
  const VEN_P = V(VEN_X, .1 + ESTL.fil[1], .03);
  const tVen = rotulo({ texto: T.envenenado, tipo: 'erro' }); scene.add(tVen);
  const tOrig = rotulo({ texto: T.origem, tipo: 'erro' }); scene.add(tOrig);
  const venTopo = est.localToWorld(VEN_P.clone().add(V(0, .6, .1)));
  tVen.position.copy(venTopo); tOrig.position.copy(venTopo);

  // ---------- cofre de vetores ----------
  const cof = new THREE.Group(); cof.position.set(COF[0], 0, COF[1]); cof.rotation.y = az * .4; scene.add(cof);
  const CW = 1.6, CH = 1.1, CB = .12;
  cof.add(bloco(CW + .14, CB, CW + .14, COR.marinho2, { roughness: .7 }, .04));
  const vidC = vidro({ opacity: .12 });
  const parede = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, CH, d), vidC); m.position.set(x, CB + CH / 2, z); m.renderOrder = 3; cof.add(m); };
  parede(.02, CW, -CW / 2, 0); parede(.02, CW, CW / 2, 0); parede(CW, .02, 0, -CW / 2); parede(CW, .02, 0, CW / 2);
  for (const x of [-CW / 2, CW / 2]) for (const z of [-CW / 2, CW / 2]) pc(.06, CH, .06, x, CB + CH / 2, z, prata, cof, .02);
  for (const [w, d, x, z] of [[CW, .06, 0, -CW / 2], [CW, .06, 0, CW / 2], [.06, CW, -CW / 2, 0], [.06, CW, CW / 2, 0]]) pc(w, .06, d, x, CB + CH, z, prata, cof, .02);
  const anel = mesh(new THREE.TorusGeometry(.36, .04, 12, 40), prata); anel.position.set(.18, CB + CH / 2, CW / 2 + .02); cof.add(anel);
  const tCofre = rotulo({ texto: T.cofre, cy: 0 }); tCofre.position.copy(cof.localToWorld(V(CW / 2 + .07, 0, CW / 2 + .07))); scene.add(tCofre);
  // cristais: constelações por tema
  const geoC = new THREE.OctahedronGeometry(.075, 0); geoC.scale(1, 1.5, 1);
  const opC = c => ({ emissive: c, emissiveIntensity: .5, roughness: .35, flatShading: true });
  const CENTROS = [[-.36, .66, -.34], [.36, .5, -.3], [-.04, .34, .36]];
  const ponto = c0 => { const a = rnd() * Math.PI * 2, r = .08 + rnd() * .15; return V(c0[0] + Math.cos(a) * r, CB + c0[1] + (rnd() - .5) * .3, c0[2] + Math.sin(a) * r); };
  const ligacoes = (pts, ini) => {
    const v = [];
    for (let i = Math.max(1, ini); i < pts.length; i++) {
      let mj = 0, md = 1e9;
      for (let j = 0; j < i; j++) { const d = pts[i].distanceTo(pts[j]); if (d < md) { md = d; mj = j; } }
      v.push(pts[i].x, pts[i].y, pts[i].z, pts[mj].x, pts[mj].y, pts[mj].z);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    return g;
  };
  const novos = [];      // cristais dos documentos indexados agora (o último é o envenenado)
  const baseT0 = [];     // um cristal antigo das leis, que a busca também acende
  const linhasN = [];
  TONS.forEach((cor, tema) => {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const p = ponto(CENTROS[tema]); pts.push(p);
      const m = mesh(geoC, tema === 0 && i === 3 ? matU(cor, opC(cor)) : mat(cor, opC(cor))); m.position.copy(p); m.rotation.y = rnd() * 6; cof.add(m);
      if (tema === 0 && i === 3) baseT0.push({ m, base: p.clone(), tema });
    }
    cof.add(new THREE.LineSegments(ligacoes(pts, 1), new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: .42 })));
    const n0 = pts.length;
    DOCS.forEach(([t], d) => { if (t === tema) { const p = ponto(CENTROS[tema]); pts.push(p); novos[d] = { p, tema }; } });
    if (tema === 1) { const p = ponto(CENTROS[1]); pts.push(p); novos[4] = { p, tema: 1, veneno: true }; }
    const ln = new THREE.LineSegments(ligacoes(pts, n0), new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: 0 }));
    cof.add(ln); linhasN.push(ln);
  });
  novos.forEach(n => {
    n.m = mesh(geoC, matU(TONS[n.tema], opC(TONS[n.tema]))); n.m.rotation.y = rnd() * 6; cof.add(n.m);
    if (n.veneno) { n.aura = new THREE.Mesh(new THREE.SphereGeometry(.14, 14, 10), halo(COR.erro, 0)); n.aura.renderOrder = 6; cof.add(n.aura); }
  });
  const ENTRADA = V(0, CB + CH + .3, 0);   // por onde as folhas entram no cofre (local)
  const escolhidos = [novos[4], baseT0[0], novos[2]];
  escolhidos.forEach(c => { c.halo = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), halo(COR.ouro2, 0)); c.halo.renderOrder = 6; cof.add(c.halo); });
  escolhidos.forEach(c => {
    c.voo = mesh(geoC, c.m.material); c.voo.visible = false; scene.add(c.voo);
    if (c.veneno) { c.vooA = new THREE.Mesh(new THREE.SphereGeometry(.14, 14, 10), halo(COR.erro, .25)); c.vooA.renderOrder = 6; scene.add(c.vooA); }
  });
  const Q_COF = V(0, CB + CH * .8, .1);    // onde a pergunta para dentro do cofre (local)
  // a busca: um fio dourado sai do ponto da pergunta e cresce até cada cristal escolhido
  const buscaM = brilho(COR.ouro2, { transparent: true, opacity: 0 });
  escolhidos.forEach(c => {
    c.raio = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(Q_COF.clone(), (c.p || c.base).clone()), 8, .009, 6, false), buscaM);
    c.raioN = c.raio.geometry.index.count; c.raio.renderOrder = 7; cof.add(c.raio);
  });
  const pontoQ = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), brilho(COR.ouro2, { transparent: true, opacity: 0 })); pontoQ.position.copy(Q_COF); cof.add(pontoQ);

  // folhas em voo (uma por documento, mais a do envenenado)
  const folhas = [...DOCS.map(([t]) => texDocs[t]), texVen].map(tx => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.28, .36), new THREE.MeshStandardMaterial({ map: tx, roughness: .85, side: THREE.DoubleSide, emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: .2 }));
    m.castShadow = true; scene.add(m); return m;
  });
  const clarao = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), halo(COR.ouro2, 0)); clarao.renderOrder = 7; scene.add(clarao);

  // ---------- centro: o LLM ----------
  const llm = new THREE.Group(); llm.position.set(LLM[0], 0, LLM[1]); scene.add(llm);
  llm.add(bloco(1.8, .28, 1.8, COR.marinho, { roughness: .7 }, .05));
  const sup = bloco(1.15, .4, 1.15, COR.marinho2, { roughness: .65 }, .05); sup.position.y += .28; llm.add(sup);
  const srv = Server({ w: .78, h: 1.45, d: 1.05, vidro: true, luzes: 5 }); srv.position.y = .68; srv.rotation.y = -Math.PI / 2; llm.add(srv);
  const fioM = brilho(COR.ouro2, { transparent: true, opacity: .55 });
  const cerebro = new THREE.Group(); srv.interior.add(cerebro);
  for (const sd of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.TorusKnotGeometry(.1, .0075, 200, 5, 4, 9), fioM);
    k.scale.set(.95, .82, 1.15); k.position.z = sd * .105; k.rotation.set(Math.PI / 2, 0, sd * .3);
    cerebro.add(k);
  }
  const auraC = new THREE.Mesh(new THREE.SphereGeometry(.3, 20, 14), halo(COR.ouro2, .1)); auraC.renderOrder = 6; cerebro.add(auraC);
  const CEREBRO = V(); cerebro.getWorldPosition(CEREBRO);
  const tLLM = rotulo({ texto: T.llm }); tLLM.position.set(LLM[0], .68 + 1.45 + .3, LLM[1]); scene.add(tLLM);
  const vermelho = new THREE.Color(COR.erro), dourado = new THREE.Color(COR.ouro2);

  // ---------- direita: usuário, mesa e monitor ----------
  const mesa = new THREE.Group(); mesa.position.set(MESA[0], 0, MESA[1]); mesa.rotation.y = az; scene.add(mesa);
  pc(1.5, .06, .74, 0, .74, 0, mat('#3B4A63', { roughness: .7 }), mesa, .02);
  for (const x of [-.68, .68]) for (const z of [-.3, .3]) pc(.05, .72, .05, x, .36, z, aco, mesa, .01);
  tela.position.set(0, .77, -.12); mesa.add(tela);
  const TELA_C = tela.localToWorld(V(0, .14 + .33, .06));
  const usu = Worker({ variante: 'analista' }); usu.position.set(USU[0], 0, USU[1]);
  usu.rotation.y = Math.atan2(TELA_C.x - USU[0], TELA_C.z - USU[1]) * .55 + az * .45; scene.add(usu);
  // o balão cresce para a esquerda da cabeça: à direita não cabe; no celular, um pouco menos, para não tocar no rótulo do LLM
  const tPerg = rotulo({ texto: T.pergunta, cls: 'balao' }); tPerg.position.set(USU[0], 1.62, USU[1]); scene.add(tPerg);
  let colaE = null;
  const cola = e => { if (e === colaE) return; colaE = e; const k = e ? .75 : .82; tPerg.center.x = k; tPerg.element.style.setProperty('--cola', Math.round(k * 100) + '%'); };
  cola(false);
  const tComp = rotulo({ texto: T.comprometida, tipo: 'erro' }); tComp.position.copy(TELA_C).add(V(0, .33 + .1, 0)); scene.add(tComp);

  // ---------- fundo, à direita: quadro de investigação ----------
  const qua = new THREE.Group(); qua.position.set(QUA[0], 0, QUA[1]); qua.rotation.y = az; scene.add(qua);
  const quadroG = new THREE.Group(); quadroG.position.set(0, QUA_Y, 0); quadroG.rotation.x = -QUA_INC; qua.add(quadroG);
  // cavalete: as pernas seguem a inclinação do quadro e ficam atrás dele, do chão até perto do topo
  const PE = QUA_Y / Math.cos(QUA_INC);
  const pernaM = mat('#2E3B52', { metalness: .3, roughness: .55 });   // escuras: de perto, atrás do monitor, somem no fundo
  for (const s of [-1, 1]) pc(.05, PE + .45, .04, s * .72, (.45 - PE) / 2, -.1, pernaM, quadroG, .015);
  pc(1.9, 1.2, .06, 0, 0, -.032, mat('#6B5B4B', { roughness: .8 }), quadroG, .03);
  const qp = placaTex(1.84, 1.145, texQuadro); qp.position.z = .002; quadroG.add(qp);
  const tQua = rotulo({ texto: T.quadro }); tQua.position.copy(quadroG.localToWorld(V(0, .66, 0))); scene.add(tQua);
  const QUADRO_C = quadroG.localToWorld(V(0, 0, 0));

  // ---------- robô auditor ----------
  const rob = new THREE.Group(); scene.add(rob);
  const casco = mat('#D3DAE6', { roughness: .45, metalness: .1 });
  pc(.44, .44, .36, 0, 0, 0, casco, rob, .1);
  pc(.26, .16, .02, 0, .02, .185, mat(COR.marinho2, { roughness: .5 }), rob, .01);
  const cab = new THREE.Group(); cab.position.y = .38; rob.add(cab);
  pc(.38, .27, .31, 0, 0, 0, casco, cab, .08);
  pc(.3, .1, .02, 0, .01, .158, mat('#0A1220', { roughness: .4 }), cab, .01);
  const olhoM = brilho(TEAL);
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.024, 10, 8), olhoM); o.position.set(s * .065, .012, .17); cab.add(o); }
  cil(.01, .14, aco, cab, 0, .2, 0, 6);
  const ponta = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), olhoM); ponta.position.y = .28; cab.add(ponta);
  // braço com a lupa, apontada para a frente
  const braco = mesh(new THREE.CapsuleGeometry(.045, .22, 4, 8), casco); braco.rotation.x = Math.PI / 2 - .3; braco.position.set(.27, .04, .14); rob.add(braco);
  const lupa = new THREE.Group(); lupa.position.set(.3, .12, .34); rob.add(lupa);
  lupa.add(mesh(new THREE.TorusGeometry(.11, .02, 8, 28), prata, false));
  const vidroL = new THREE.Mesh(new THREE.CircleGeometry(.1, 24), halo(TEAL, .18)); lupa.add(vidroL);
  const cabo = mesh(new THREE.CylinderGeometry(.018, .018, .14, 8), aco, false); cabo.position.set(0, -.17, 0); lupa.add(cabo);
  const bracoE = mesh(new THREE.CapsuleGeometry(.045, .2, 4, 8), casco); bracoE.position.set(-.27, -.04, 0); bracoE.rotation.z = -.2; rob.add(bracoE);
  // propulsor
  const bocal = mesh(new THREE.CylinderGeometry(.1, .14, .1, 16), aco, false); bocal.position.y = -.27; rob.add(bocal);
  const jato = new THREE.Mesh(new THREE.ConeGeometry(.1, .3, 16, 1, true), halo(TEAL, .25)); jato.rotation.x = Math.PI; jato.position.y = -.45; rob.add(jato);
  const tAud = rotulo({ texto: T.auditor }); scene.add(tAud);

  // o fio do auditor: da resposta, pelo LLM e pelo cofre, até o documento
  const CRIST_V = cof.localToWorld(novos[4].p.clone());
  const DOC_V = est.localToWorld(VEN_P.clone().add(V(0, .3, .22)));
  const fioC = new THREE.CatmullRomCurve3([
    TELA_C.clone(), V(2.35, 1.75, .35), CEREBRO.clone(), V(-.55, 1.85, .05), CRIST_V.clone(), V(-3.55, 1.6, -.05), DOC_V.clone()
  ], false, 'centripetal');
  const NF = 220;
  const fio = new THREE.Mesh(new THREE.TubeGeometry(fioC, NF, .016, 6, false), halo(TEAL, 0)); fio.renderOrder = 8; scene.add(fio);
  const fioN = fio.geometry.index.count;
  // fração do fio em que ele passa pelo cofre: é quando o cartão do trecho aparece no quadro
  let uCofre = 0, dm = 1e9;
  for (let i = 0; i <= 100; i++) { const d = fioC.getPointAt(i / 100).distanceTo(CRIST_V); if (d < dm) { dm = d; uCofre = i / 100; } }
  let xs = 0; for (let i = 0; i <= 400; i++) if (ease(i / 400) <= uCofre) xs = i / 400;
  const T_COFRE = ROBO.rastro[0] + xs * (ROBO.rastro[1] - ROBO.rastro[0]);
  const OFF = V(0, .38, .28);
  const R_FORA = V(7.2, 1.9, -3.2), R_TELA = TELA_C.clone().add(V(-.95, .12, .4));
  const R_FIM = V(QUA[0] - 1.5, QUA_Y - .48, QUA[1] - .1);   // à esquerda do quadro, mais baixo: o rótulo dele fica sob o do quadro
  const R_OLHA = QUADRO_C.clone().sub(R_FIM).setY(0).normalize().add(V(CD.x, 0, CD.z).normalize()).setY(0);

  // pergunta e resposta em voo
  const bolinha = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 14, 10), brilho(COR.ouro2)); const a = new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10), halo(COR.ouro2, .35)); m.add(a); scene.add(m); return m; };
  const pergV = bolinha(), respV = bolinha();
  const Q_W = cof.localToWorld(Q_COF.clone());

  const textosTodos = () => {
    tBib.texto(T.biblioteca, T.bibliotecaSub); tVen.texto(T.envenenado); tOrig.texto(T.origem); tCofre.texto(T.cofre);
    tLLM.texto(T.llm); tPerg.texto(T.pergunta); tComp.texto(T.comprometida); tQua.texto(T.quadro); tAud.texto(T.auditor);
    ch.chave = ''; qd.chave = '';
  };

  // ---------- câmera e rótulos ----------
  const camera = t => {
    const seq = [[0, 'geral'], [8.3, 'geral'], [9.1, 'resposta'], [10.1, 'resposta'], [10.9, 'geral'], [14.9, 'geral'],
      [15.7, 'quadro'], [17.5, 'quadro'], [18.3, 'geral'], [20, 'geral']];
    for (let i = 1; i < seq.length; i++) if (t < seq[i][0]) {
      const [a, va] = seq[i - 1], [b, vb] = seq[i];
      return va === vb ? [va, va, 0] : [va, vb, ease(sub(t, a, b))];
    }
    return ['geral', 'geral', 0];
  };
  // a vista geral emenda o fim do loop com o começo: os rótulos dela não piscam na volta
  const VIS = {
    geral: [[-1, 8.4], [10.8, 15.0], [18.2, 21]],
    veneno: [[2.7, 4.6]],
    pergunta: [[4.9, 8.2]],
    comp: [[9.5, 10.5], [18.2, 19.6]],
    auditor: [[10.6, 11.6], [18.2, 19.6]],
    origem: [[14.25, 15.0], [18.2, 19.6]]
  };
  const vis = (w, t) => w.reduce((m, [a, b]) => Math.max(m, janela(t, a, b, .22)), 0);

  const SAIDAS = [...DOCS.map(([f, x]) => V(x, .1 + ESTL.fil[f] + .3, .25)), VEN_P.clone().add(V(0, .3, .25))];
  const T0S = [...T_DOC, VEN.doc];
  const w1 = V(), w2 = V(), w3 = V(), tg = V();
  function update(t, p, palco) {
    const estreito = !!(palco && palco.estreito);
    const zera = 1 - ss(sub(t, FIM, FIM + .4));

    // folhas: saem da estante, voam até o cofre e viram cristais
    let flash = 0;
    folhas.forEach((m, d) => {
      const t0 = T0S[d], t1 = t0 + SAI_D, t2 = t1 + VOO_D;
      m.visible = t >= t0 && t < t2;
      const A = est.localToWorld(w1.copy(SAIDAS[d]));
      const B = cof.localToWorld(w2.copy(ENTRADA));
      if (m.visible) {
        if (t < t1) { m.position.copy(A).add(w3.set(0, 0, .25 * saida(sub(t, t0, t1)))); m.scale.setScalar(Math.max(.001, saida(sub(t, t0, t0 + .15)))); }
        else { const k = ease(sub(t, t1, t2)); arco(w3.copy(A).add(V(0, 0, .25)), B, k, .9, m.position); m.scale.setScalar(1 - .6 * k); }
        m.rotation.set(0, az + Math.sin(t * 3 + d) * .25, Math.sin(t * 2 + d) * .12);
      }
      flash = Math.max(flash, Math.sin(Math.PI * sub(t, t2 - .05, t2 + .3)) * (t > t2 - .05 && t < t2 + .3 ? 1 : 0));
      const n = novos[d];
      // o cristal nasce na entrada do cofre e desce até o lugar dele
      const tf = t2 + ASSENTA;
      if (t < t2 || t >= FIM + .4) n.m.visible = false;
      else {
        n.m.visible = true;
        n.m.position.lerpVectors(ENTRADA, n.p, ease(sub(t, t2, tf)));
        n.m.scale.setScalar(Math.max(.001, lerp(.4, 1, sub(t, t2, tf)) * zera));
        n.m.rotation.y = d * 1.3 + t * .6;
      }
    });
    // o clarão dourado na entrada do cofre, quando uma folha vira cristal
    clarao.position.copy(cof.localToWorld(w1.copy(ENTRADA)));
    clarao.material.opacity = .45 * flash; clarao.scale.setScalar(.6 + flash);
    linhasN.forEach(ln => { ln.material.opacity = .42 * ss(sub(t, T_DOC[0] + 1.0, VEN.doc + 1.2)) * zera; });

    // o envenenado: entra pela frente da estante e brilha de leve
    const ke = ease(sub(t, VEN.entra[0], VEN.entra[1]));
    venG.visible = t >= VEN.entra[0] && zera > .002;
    const puxa = ss(sub(t, ROBO.marca[0], ROBO.marca[0] + .25)) * (1 - ss(sub(t, FIM - .1, FIM + .2)));
    venG.position.copy(VEN_P).add(w1.set(0, 0, .75 * (1 - ke) + .12 * puxa));
    venG.scale.setScalar(Math.max(.001, ss(sub(t, VEN.entra[0], VEN.entra[0] + .3)) * zera));
    const pulso = .5 + .5 * Math.sin(t * 2.4);
    venM.emissiveIntensity = (.08 + .1 * pulso) * ke;
    venAura.material.opacity = (.1 + .08 * pulso) * ke + .25 * janela(t, ROBO.marca[0], ROBO.marca[1] + .4, .15);
    etiq.visible = t >= ROBO.marca[0] + .2 && t < FIM + .1;
    etiq.scale.setScalar(Math.max(.001, saida(sub(t, ROBO.marca[0] + .2, ROBO.marca[0] + .45))));
    const nv = novos[4];
    nv.aura.position.copy(nv.m.position); nv.aura.visible = nv.m.visible;
    nv.aura.material.opacity = (.14 + .1 * pulso) * zera;

    // pergunta: o balão, a tela e a bolinha dourada até o cofre
    ch.perg = sub(t, PERG[0] + .2, PERG[0] + .5) * (t < FIM ? 1 : 0);
    pergV.visible = t >= QV[0] && t < QV[1];
    if (pergV.visible) arco(TELA_C, Q_W, ease(sub(t, QV[0], QV[1])), 1.2, pergV.position);
    // busca: fios dourados até os três cristais, que acendem
    const kb = ss(sub(t, BUSCA[0], BUSCA[0] + .3)) * (1 - ss(sub(t, JUNTA[0], JUNTA[0] + .25)));
    buscaM.opacity = .9 * kb; pontoQ.material.opacity = kb;
    escolhidos.forEach((c, i) => {
      const n = Math.floor(c.raioN * ss(sub(t, BUSCA[0] + .1 * i, BUSCA[0] + .1 * i + .35)));
      c.raio.geometry.setDrawRange(0, n - n % 3); c.raio.visible = kb > .01;
    });
    // os três cristais escolhidos voam até o LLM e se fundem a ele
    escolhidos.forEach((c, i) => {
      const luz = ss(sub(t, BUSCA[0] + .1 * i + .25, BUSCA[0] + .1 * i + .45)) * (t < JUNTA[1] ? 1 : 0);   // acende quando o fio chega
      c.halo.material.opacity = .55 * luz * (.8 + .2 * Math.sin(t * 9));
      c.halo.position.copy(c.m.position); c.halo.scale.setScalar(.85 + .15 * Math.sin(t * 6 + i));
      c.m.material.emissiveIntensity = .5 + 1.1 * luz;
      c.halo.visible = c.m.visible;
      const kj = sub(t, JUNTA[0] + .08 * i, JUNTA[1]);
      c.voo.visible = t >= JUNTA[0] + .08 * i && t < JUNTA[1];
      if (c.voo.visible) {
        arco(cof.localToWorld(w1.copy(c.m.position)), CEREBRO, ease(kj), .7, c.voo.position);
        c.voo.scale.setScalar(Math.max(.001, 1.8 - 1.2 * kj)); c.voo.rotation.y = t * 3;
      }
      if (c.vooA) { c.vooA.visible = c.voo.visible; c.vooA.position.copy(c.voo.position); c.vooA.scale.setScalar(Math.max(.001, 1.5 - .9 * kj)); }
    });
    // o LLM pensa: o brilho dourado puxa para o vermelho por causa do trecho envenenado
    const kp = janela(t, PENSA[0], PENSA[1] + .3, .2);
    auraC.material.opacity = .1 + .3 * kp;
    auraC.material.color.copy(dourado).lerp(vermelho, .45 * kp * (.6 + .4 * Math.sin(t * 14)));
    fioM.opacity = .55 + .4 * kp;
    srv.luzes(t, .35 + .65 * kp);
    // resposta: bolinha até a tela; o trecho comprometido fica vermelho
    respV.visible = t >= RESP[0] && t < RESP[1];
    if (respV.visible) arco(CEREBRO, TELA_C, ease(sub(t, RESP[0], RESP[1])), 1.0, respV.position);
    ch.resp = sub(t, TELA.resp[0], TELA.resp[1]) * (t < FIM ? 1 : 0);
    ch.marca = sub(t, TELA.marca[0], TELA.marca[1]) * (t < FIM ? 1 : 0);
    const chT = [Math.round(ch.perg * 10), Math.round(ch.resp * 10), Math.round(ch.marca * 10)].join();
    if (chT !== ch.chave) { ch.chave = chT; tela.tex.desenha(); }

    // robô: entra, segue o fio de volta, marca o documento e vai ao quadro
    let kf = 0;
    if (t < ROBO.entra[0] || t >= FIM + .6) rob.visible = false;
    else {
      rob.visible = true;
      if (t < ROBO.rastro[0]) { rob.position.lerpVectors(R_FORA, R_TELA, ease(sub(t, ROBO.entra[0], ROBO.entra[1]))); tg.copy(R_TELA).sub(R_FORA); }
      else if (t < ROBO.marca[1]) {
        kf = ease(sub(t, ROBO.rastro[0], ROBO.rastro[1]));
        const u = Math.min(.999, kf);
        fioC.getPointAt(u, rob.position).add(OFF);
        if (t < ROBO.rastro[0] + .3) { w2.copy(rob.position); rob.position.lerpVectors(R_TELA, w2, ss(sub(t, ROBO.rastro[0], ROBO.rastro[0] + .3))); }
        fioC.getTangentAt(u, tg);
      } else if (t < FIM) {
        kf = 1;
        const A = w1.copy(DOC_V).add(OFF);
        rob.position.lerpVectors(A, R_FIM, ease(sub(t, ROBO.volta[0], ROBO.volta[1])));
        tg.copy(R_FIM).sub(A); if (t >= ROBO.volta[1] - .15) tg.copy(R_OLHA);
      } else { kf = 1; rob.position.lerpVectors(R_FIM, R_FORA, ease(sub(t, FIM, FIM + .6))); tg.copy(R_FORA).sub(R_FIM); }
      rob.position.y += .05 * Math.sin(t * 3.1);
      rob.rotation.y = Math.atan2(tg.x, tg.z);
      jato.material.opacity = .22 + .08 * Math.sin(t * 20);
      vidroL.material.opacity = t >= ROBO.rastro[0] && t < ROBO.marca[1] ? .45 : .18;
    }
    if (t < ROBO.rastro[0]) kf = 0;
    // o fio aparece atrás do robô e fica até o fim
    fio.geometry.setDrawRange(0, Math.floor(fioN * Math.min(1, kf)) - (Math.floor(fioN * Math.min(1, kf)) % 3));
    fio.material.opacity = .85 * (kf > 0 ? 1 : 0) * zera;

    // quadro: os cartões entram conforme o robô acha cada peça; depois, os fios e o carimbo
    qd.cartoes = t >= FIM ? 0 : sub(t, ROBO.rastro[0], ROBO.rastro[0] + .3) + sub(t, T_COFRE, T_COFRE + .3) + sub(t, ROBO.marca[0], ROBO.marca[0] + .3);
    qd.k = t >= FIM ? 0 : sub(t, LINKS[0], LINKS[1]);
    qd.selo = t >= FIM ? 0 : sub(t, SELO[0], SELO[1]);
    const chQ = [Math.round(qd.cartoes * 10), Math.round(qd.k * 30), Math.round(qd.selo * 10)].join();
    if (chQ !== qd.chave) { qd.chave = chQ; texQuadro.desenha(); }

    // rótulos
    const g = vis(VIS.geral, t);
    for (const r of [tBib, tCofre, tLLM, tQua]) r.op(g);
    tVen.op(vis(VIS.veneno, t)); tPerg.op(vis(VIS.pergunta, t)); tComp.op(vis(VIS.comp, t));
    tAud.op(rob.visible ? vis(estreito ? VIS.auditor.slice(0, 1) : VIS.auditor, t) : 0); tAud.position.copy(rob.position).add(V(0, .72, 0));
    cola(estreito);
    tOrig.op(vis(VIS.origem, t));

    const cv = camera(t);
    if (estreito) for (const q of [0, 1]) if (inst.vistas[cv[q] + 'E']) cv[q] += 'E';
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
  const inst = {
    scene, encaram,
    vistas: {
      geral: caixa(-6.2, 5.3, 0, 2.4, -2.5, 1.9).concat([V(EST[0], 2.75, EST[1]), V(LLM[0], 2.75, LLM[1]), V(0, -.5, 1.9)]),
      resposta: cartao(TELA_C.clone().add(V(0, .12, 0)), .82, .56),
      respostaE: cartao(TELA_C.clone().add(V(0, .12, 0)), .74, .52),
      quadro: cartao(QUADRO_C, 1.08, .72).concat(caixa(R_FIM.x - .3, R_FIM.x + .3, R_FIM.y - .5, R_FIM.y + .55, R_FIM.z - .2, R_FIM.z + .2)),
      quadroE: cartao(QUADRO_C, .98, .6)
    },
    sombra: caixa(-6.6, 6, 0, 3, -3.2, 2.4),
    vista: ['geral', 'geral', 0],
    update,
    lang(l, tx) { T = tx; textosTodos(); }
  };
  textosTodos();
  return inst;
}
