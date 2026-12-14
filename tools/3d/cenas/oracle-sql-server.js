// Integração Oracle → SQL Server: o vendedor de cada cliente chega ao Protheus.
// Três atos da esquerda para a direita, ligados por tubos de vidro: o Oracle do Logix (origem),
// a doca de preparo com a escada dos três níveis do canal de venda (triagem) e o SQL Server do
// Protheus (destino). A comporta do Oracle solta um palete de clientes (BULK INSERT pelo sqlcmd),
// que se espalham no patamar ainda sem vendedor. Na escada, três casos ao mesmo tempo: um acha o
// vendedor no nível 3, outro desce e acha no 2, o terceiro só acha no 1. A regra vale para todos,
// os clientes seguem pelo tubo até o Protheus e, em close, a ficha do cliente ganha o A1_VEND
// enquanto o contador do terminal sobe.
import * as THREE from 'three';
import { COR, mat, matU, mesh, rbox, chao, rotulo, textura, placaTex, linha, rr,
  vidro, brilho, halo, lerp, ss, sub, ease, janela,
  DatabaseCylinder, Monitor, StatusBadge } from '../lib/index.js';

export const CAMERA = { az: -.28, el: .58 };
export const DURACAO = 19;
export const FINAL = 17.6;
// início de cada capítulo e o quadro que o resume quando a animação está parada
export const CAPITULOS = [
  { inicio: 0, quadro: 2.9 },
  { inicio: 3.5, quadro: 9.6 },
  { inicio: 10.1, quadro: 12 },
  { inicio: 13.6, quadro: 15.6 }
];
export const TIMELINE = [
  { inicio: 0.3, duracao: 0.6, acao: 'comporta' },   // a comporta do Oracle sobe
  { inicio: 1.0, duracao: 2.5, acao: 'palete' },     // o palete sai e percorre o tubo até a doca
  { inicio: 3.5, duracao: 1.1, acao: 'espalha' },    // os clientes se espalham, ainda sem vendedor
  { inicio: 4.4, duracao: 0.8, acao: 'zoom' },       // a câmera se aproxima da escada
  { inicio: 5.25, duracao: 4.95, acao: 'niveis' },   // nível 3; quem não acha desce ao 2 e depois ao 1
  { inicio: 10.1, duracao: 0.65, acao: 'lote' },     // a mesma regra vale para todos os clientes
  { inicio: 11.0, duracao: 2.6, acao: 'tubo' },      // com vendedor, os clientes seguem até o Protheus
  { inicio: 13.6, duracao: 2.9, acao: 'ficha' },     // a ficha do cliente ganha o A1_VEND
  { inicio: 18.3, duracao: 0.7, acao: 'reinicio' }
];

// ---------- planta ----------
const ORA = { x: -4.75, z: -.6, R: .95, H: 2.0, frente: -.98, porta: .75 };   // banco legado: janela à esquerda, comporta à direita
const PRO = { x: 4.05, z: -.95, R: .85, H: 1.7 };
const DECK = { x0: -2.5, x1: 2.3, z0: -2.0, z1: 1.75, y: .4 };                 // doca de preparo
// degraus de cima para baixo: nível 3 (o patamar onde os clientes chegam), nível 2 e nível 1
const NIV = [{ z0: -2.0, z1: -.35, y: 1.2 }, { z0: -.35, z1: .3, y: .93 }, { z0: .3, z1: .95, y: .66 }];
const ESC = [-1.85, 1.85];
const COR_NIV = ['#7469AE', '#249F9C', '#4F78B8'];
const CLARO_NIV = ['#C2BAF0', '#8FDDD6', '#AFC9F0'];
const LADO = .15, N = 40;
const DEMO = [31, 35, 38];                 // os três casos: acha no nível 3, no 2 e no 1
const nivelDe = i => { const d = DEMO.indexOf(i); if (d >= 0) return d; const r = (i * 7 + 3) % 10; return r < 6 ? 0 : r < 9 ? 1 : 2; };
const FICHARIO = [2.95, 1.2];
// tempos
const COMP = [.3, .9], FECHA = [3.65, 4.15];
const SAI = [1.0, 1.5], TUBO = [1.5, 3.25], BAIA = [3.25, 3.5];
const ESP = 3.5;                           // os clientes pulam do palete para o patamar
const AVANCA = [5.25, 5.65];
const BUSCA = [5.85, 7.65, 9.45], OLHA = .35, VOO_F = .4;
const DESCE = [[7.0, 7.4], [8.8, 9.2]];
const LOTE = [10.1, 10.75];
const SAIDA = 11.0, PULO = .32, NO_TUBO = .75;
const FICHA = { sobe: [13.6, 14.2], vend: [14.6, 15.0], desce: [16.0, 16.5] };
const CONTA = [5.2, 15.6];
const FIM = 18.3;

export async function build({ textos, lang }) {
  let T = textos, L = lang || 'pt-BR';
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
  const fmt = n => Math.round(n).toLocaleString(L);
  const aco = mat(COR.aco, { metalness: .35, roughness: .45 });
  const prata = mat(COR.prata, { metalness: .5, roughness: .35 });

  scene.add(chao(90, .3));
  const piso = mesh(rbox(15.6, .05, 5.9, .25), mat('#132038', { roughness: .95 }));
  piso.position.set(.5, .025, -.3); scene.add(piso);

  // ---------- texturas ----------
  const texJan = textura(720, 600, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1A2842'); g.addColorStop(1, '#0B1424');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    linha(c, T.tabela, w / 2, 50, w - 80, 34, 600, COR.osso, 'center');
    c.fillStyle = 'rgba(217,211,200,.22)'; c.fillRect(40, 78, w - 80, 2);
    T.niveis.forEach((nv, k) => {
      const y = 214 + k * 150;
      linha(c, nv, 44, y - 44, 150, 27, 600, CLARO_NIV[k]);
      c.fillStyle = '#41557A'; c.fillRect(196, y, w - 232, 9);
      for (let j = 0; j < 7; j++) {
        const x = 208 + j * 66, alt = 96 - (j % 3) * 6;
        c.fillStyle = COR.papel; rr(c, x, y - alt, 54, alt, 5); c.fill();
        c.fillStyle = COR_NIV[k]; rr(c, x, y - alt, 54, 15, 5); c.fill(); c.fillRect(x, y - alt + 8, 54, 7);
        c.fillStyle = '#B5AEA2'; for (let l = 0; l < 3; l++) c.fillRect(x + 9, y - alt + 30 + l * 17, 36 - l * 9, 5);
      }
    });
    c.fillStyle = 'rgba(255,255,255,.05)';
    c.beginPath(); c.moveTo(w * .6, 0); c.lineTo(w * .74, 0); c.lineTo(w * .46, h); c.lineTo(w * .32, h); c.fill();
  });
  texJan.desenha();
  const texPlaca = textura(320, 96, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#A88A7C'); g.addColorStop(1, '#7E6255');
    c.fillStyle = g; rr(c, 0, 0, w, h, 10); c.fill();
    c.strokeStyle = 'rgba(40,22,16,.5)'; c.lineWidth = 3; rr(c, 6, 6, w - 12, h - 12, 7); c.stroke();
    linha(c, T.placa, w / 2, h / 2 + 2, w - 80, 46, 700, '#3B2620', 'center');
    c.strokeStyle = 'rgba(255,240,230,.28)'; c.lineWidth = 1.5;      // riscos de uso
    for (const [x0, y0, x1, y1] of [[40, 22, 120, 30], [190, 70, 260, 58], [70, 74, 96, 66], [230, 18, 300, 26]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    c.fillStyle = '#5A4036'; for (const [x, y] of [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
  });
  texPlaca.desenha();
  const texXadrez = textura(256, 256, (c, w) => {
    const n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#1D2E4C' : '#24395E'; c.fillRect(i * s, j * s, s, s); }
  });
  texXadrez.desenha();
  texXadrez.wrapS = texXadrez.wrapT = THREE.RepeatWrapping; texXadrez.repeat.set(2, 1.56);

  // ficha do cliente (SA1010): o A1_VEND passa de vazio a preenchido
  const fe = { v: 0, gl: 0, chave: '' };
  const texFicha = textura(1000, 620, (c, w, h) => {
    c.fillStyle = COR.papel; rr(c, 0, 0, w, h, 24); c.fill();
    c.fillStyle = COR.marinho2; rr(c, 0, 0, w, 100, 24); c.fill(); c.fillRect(0, 60, w, 40);
    linha(c, T.ficha.titulo, 48, 52, w * .6, 40, 600, COR.marfim);
    linha(c, T.clientes, w - 48, 52, w * .3, 30, 500, '#C9D3E3', 'right');
    let y = 160;
    T.ficha.campos.forEach(([cp, rot, val]) => {
      linha(c, cp, 52, y, 170, 23, 500, '#7C8698');
      linha(c, rot, 236, y, 180, 27, 500, '#566176');
      linha(c, val, 440, y, w - 490, 31, 600, COR.marinho);
      c.fillStyle = '#E2DBCE'; c.fillRect(48, y + 33, w - 96, 2);
      y += 76;
    });
    // campo em destaque
    const by = y + 6, bh = 118;
    c.save();
    if (fe.gl > 0) { c.shadowColor = `rgba(95,191,138,${(.75 * fe.gl).toFixed(3)})`; c.shadowBlur = 34 * fe.gl; }
    c.fillStyle = fe.v > 0 ? `rgba(95,191,138,${(.12 + .16 * fe.gl).toFixed(3)})` : 'rgba(43,66,104,.07)';
    rr(c, 36, by - 20, w - 72, bh, 16); c.fill();
    c.restore();
    c.strokeStyle = fe.v > 0 ? '#2F8F5B' : '#8E9AB0'; c.lineWidth = 3; rr(c, 36, by - 20, w - 72, bh, 16); c.stroke();
    linha(c, T.ficha.vend, 64, by + 39, 340, 29, 600, COR.marinho);
    if (fe.v <= 0) {
      c.setLineDash([10, 8]); c.strokeStyle = '#9AA6BA'; c.lineWidth = 2.5; rr(c, 440, by + 8, 250, 62, 10); c.stroke(); c.setLineDash([]);
      c.font = `italic 400 26px ${'"IBM Plex Sans", system-ui, sans-serif'}`; c.fillStyle = '#8E96A4'; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(T.ficha.vazio, 462, by + 40);
    } else {
      const s = T.ficha.valor, n = Math.max(1, Math.ceil(s.length * Math.min(1, fe.v)));
      const lw = linha(c, s.slice(0, n), 440, by + 40, 260, 44, 700, '#1F6B45');
      c.font = `700 ${lw}px "IBM Plex Sans", system-ui, sans-serif`;
      if (fe.v >= 1) {
        const x = 440 + c.measureText(s).width + 26, t = T.niveis[1];
        c.font = `600 24px "IBM Plex Sans", system-ui, sans-serif`;
        const tw = c.measureText(t).width + 32;
        c.fillStyle = COR_NIV[1]; rr(c, x, by + 21, tw, 40, 20); c.fill();
        linha(c, t, x + tw / 2, by + 42, tw - 20, 24, 600, '#FFFFFF', 'center');
      }
    }
  });
  texFicha.desenha();
  const texVend = textura(420, 272, (c, w, h) => {
    c.fillStyle = COR.papel; rr(c, 0, 0, w, h, 16); c.fill();
    c.fillStyle = COR.petroleo; rr(c, 0, 0, w, 70, 16); c.fill(); c.fillRect(0, 40, w, 30);
    linha(c, T.vendedores, 26, 36, w - 52, 30, 600, '#FFFFFF');
    linha(c, T.vendedoresSub, 26, 104, w - 52, 26, 600, COR.marinho);
    c.fillStyle = '#C6BFB2';
    for (let l = 0; l < 4; l++) { c.fillRect(26, 146 + l * 30, 70, 8); c.fillRect(118, 146 + l * 30, 200 - (l % 2) * 60, 8); }
  });
  texVend.desenha();

  // ---------- Oracle (Logix) ----------
  const oracle = DatabaseCylinder({ variante: 'legado', raio: ORA.R, altura: ORA.H, frente: ORA.frente });
  oracle.position.set(ORA.x, 0, ORA.z); scene.add(oracle);
  // janela lateral com a tabela de canais de venda: três prateleiras de fichas, uma por nível
  const JA = .48, JY0 = .56, JY1 = 1.6;
  const moldJ = new THREE.Mesh(new THREE.CylinderGeometry(ORA.R + .016, ORA.R + .016, JY1 - JY0 + .1, 40, 1, true, ORA.frente - JA - .05, 2 * JA + .1),
    mat('#4A2A22', { metalness: .4, roughness: .45, side: THREE.DoubleSide }));
  moldJ.position.y = (JY0 + JY1) / 2; oracle.add(moldJ);
  const janela_ = new THREE.Mesh(new THREE.CylinderGeometry(ORA.R + .024, ORA.R + .024, JY1 - JY0, 40, 1, true, ORA.frente - JA, 2 * JA),
    new THREE.MeshBasicMaterial({ map: texJan, toneMapped: false }));
  janela_.position.y = (JY0 + JY1) / 2; oracle.add(janela_);
  const placa = placaTex(.6, .18, texPlaca, { transparent: true });
  placa.position.set(Math.sin(ORA.frente) * (ORA.R + .06), 1.72, Math.cos(ORA.frente) * (ORA.R + .06)); placa.rotation.y = ORA.frente; oracle.add(placa);
  const tOra = rotulo({ texto: T.oracle, sub: T.oracleSub, subSec: true }); tOra.position.set(ORA.x, ORA.H + .3, ORA.z); scene.add(tOra);
  // os nomes de tabela ficam como legenda embaixo do objeto; os sistemas, em cima
  const tTab = rotulo({ texto: T.tabela, cy: 0, sec: true });
  tTab.position.set(ORA.x + Math.sin(ORA.frente) * (ORA.R + .05), .02, ORA.z + Math.cos(ORA.frente) * (ORA.R + .05)); scene.add(tTab);
  // comporta voltada para a doca
  const DIRP = V(Math.sin(ORA.porta), 0, Math.cos(ORA.porta));
  const portaG = new THREE.Group(); portaG.position.set(ORA.x + DIRP.x * ORA.R, 0, ORA.z + DIRP.z * ORA.R); portaG.rotation.y = ORA.porta; scene.add(portaG);
  pc(.84, .9, .04, 0, .64, .02, mat('#05090F', { roughness: 1 }), portaG, .01);
  for (const s of [-1, 1]) pc(.08, 1.2, .1, s * .47, .6, .06, aco, portaG, .015);
  pc(1.04, .1, .12, 0, 1.2, .06, aco, portaG, .015);
  const comporta = new THREE.Group(); comporta.position.set(0, .64, .1); portaG.add(comporta);
  pc(.86, .9, .05, 0, 0, 0, mat('#5A3128', { metalness: .4, roughness: .5 }), comporta, .015);
  for (const y of [-.22, .22]) pc(.8, .05, .03, 0, y, .035, aco, comporta, .01);

  // ---------- tubos de vidro ----------
  const tubos = [];
  const tuboVidro = (pts, raio) => {
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const t = new THREE.Mesh(new THREE.TubeGeometry(curva, 110, raio, 20, false), vidro({ opacity: .17 }));
    t.renderOrder = 4; scene.add(t);
    const fio = new THREE.Mesh(new THREE.TubeGeometry(curva, 110, Math.min(.02, raio * .12), 5, false), halo(COR.ouro2, 0));
    fio.renderOrder = 5; scene.add(fio);
    for (const u of [0, 1]) {
      const a = mesh(new THREE.TorusGeometry(raio * 1.06, .03, 8, 32), prata, false);
      a.position.copy(curva.getPointAt(u)); a.quaternion.setFromUnitVectors(V(0, 0, 1), curva.getTangentAt(u)); scene.add(a);
    }
    tubos.push(fio);
    return { curva, fio };
  };
  const GP = V(portaG.position.x, 0, portaG.position.z);
  const entrada = tuboVidro([
    GP.clone().addScaledVector(DIRP, .3).setY(.63), GP.clone().addScaledVector(DIRP, .66).setY(.63),
    V(-3.2, .72, .5), V(-3.02, 1.08, -.4), V(-2.78, 1.39, -1.02), V(-2.5, 1.41, -1.1)
  ], .44);
  const BOCA = V(2.1, 1.5, -1.5);
  const saida = tuboVidro([BOCA, V(2.55, 1.8, -1.62), V(2.95, 1.62, -1.45), V(3.2, 1.25, -1.25)], .13);
  // boca de entrada do tubo de saída, voltada para o patamar, e o suporte
  const funil = mesh(new THREE.CylinderGeometry(.14, .25, .22, 24, 1, true), mat(COR.prata, { metalness: .4, roughness: .35, side: THREE.DoubleSide }), false);
  funil.rotation.z = -Math.PI / 2; funil.position.copy(BOCA).add(V(-.1, 0, 0)); scene.add(funil);
  cil(.03, BOCA.y - DECK.y, aco, scene, BOCA.x + .02, (BOCA.y + DECK.y) / 2 - .06, BOCA.z, 10);

  // ---------- doca de preparo e escada ----------
  pc(DECK.x1 - DECK.x0, DECK.y, DECK.z1 - DECK.z0, (DECK.x0 + DECK.x1) / 2, DECK.y / 2, (DECK.z0 + DECK.z1) / 2, mat(COR.marinho, { roughness: .8 }), scene, .03);
  const xadrez = mesh(new THREE.PlaneGeometry(DECK.x1 - DECK.x0 - .06, DECK.z1 - DECK.z0 - .06), new THREE.MeshStandardMaterial({ map: texXadrez, roughness: .85 }), false);
  xadrez.rotation.x = -Math.PI / 2; xadrez.position.set((DECK.x0 + DECK.x1) / 2, DECK.y + .002, (DECK.z0 + DECK.z1) / 2); xadrez.receiveShadow = true; scene.add(xadrez);
  NIV.forEach((n, k) => {
    const x0 = k === 0 ? DECK.x0 + .05 : ESC[0], x1 = ESC[1], h = n.y - DECK.y;
    pc(x1 - x0, h, n.z1 - n.z0, (x0 + x1) / 2, DECK.y + h / 2, (n.z0 + n.z1) / 2, mat('#22355A', { roughness: .78 }), scene, .02);
    // a cor do nível fica no espelho do degrau (a parte que aparece acima do degrau seguinte)
    const yb = k < 2 ? NIV[k + 1].y : DECK.y;
    pc(x1 - x0 - .02, n.y - yb - .01, .02, (x0 + x1) / 2, (n.y + yb) / 2, n.z1 + .006, mat(COR_NIV[k], { roughness: .65 }), scene, .006);
    const topo = new THREE.Color(COR.piso2).lerp(new THREE.Color(COR_NIV[k]), .42);
    pc(x1 - x0 - .03, .02, n.z1 - n.z0 - .03, (x0 + x1) / 2, n.y + .006, (n.z0 + n.z1) / 2, mat('#' + topo.getHexString(), { roughness: .82 }), scene, .008);
  });
  // pórtico com a placa da área de preparo
  for (const s of [-1, 1]) cil(.035, 2.2, aco, scene, s * 1.55, DECK.y + 1.1, DECK.z0 + .08, 10);
  pc(3.2, .06, .06, 0, DECK.y + 2.2, DECK.z0 + .08, aco, scene, .02);
  // em destaque o que a área é; o nome técnico fica na segunda linha, que some no celular
  const tPrep = rotulo({ texto: T.preparoSub, sub: T.preparo, subSec: true, cy: 0 }); tPrep.position.set(0, DECK.y + 2.14, DECK.z0 + .08); scene.add(tPrep);
  // lanterna e pilha de fichas de vendedor em cada degrau
  const lant = NIV.map((n, k) => {
    const x = 1.68, z = n.z1 - .16;
    cil(.016, .36, aco, scene, x, n.y + .18, z, 8);
    cil(.055, .03, aco, scene, x, n.y + .5, z, 14);
    const bulbo = mesh(new THREE.SphereGeometry(.07, 16, 12), matU('#2A3550', { emissive: '#000000', emissiveIntensity: 0, roughness: .35 }), false);
    bulbo.position.set(x, n.y + .43, z); scene.add(bulbo);
    const aura = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), halo(COR.ok, 0)); aura.position.copy(bulbo.position); scene.add(aura);
    return { bulbo, aura };
  });
  const PILHA = NIV.map((n, k) => {
    const x = 1.55, z = k === 0 ? -1.05 : n.z0 + .17;
    pc(.25, .05, .19, x, n.y + .025, z, mat('#2A3448', { roughness: .6 }), scene, .01);
    for (let j = 0; j < 4; j++) pc(.2, .014, .14, x, n.y + .062 + j * .017, z, mat(j === 3 ? COR_NIV[k] : COR.papel, { roughness: .7 }), scene, .004);
    return V(x, n.y + .14, z);
  });
  const tNiv = NIV.map((n, k) => {
    const y1 = k < 2 ? NIV[k + 1].y : DECK.y;
    const tg = rotulo({ texto: T.niveis[k], cx: .5, cy: .5 }); tg.position.set(-1.3, (n.y + y1) / 2, n.z1 + .01); scene.add(tg);
    return tg;
  });
  const tRegra = rotulo({ texto: T.regra, cls: 'nota', cy: 0 }); tRegra.position.set(0, 0, DECK.z1 + .02); scene.add(tRegra);
  const tSem = rotulo({ texto: T.semVendedor }); tSem.position.set(0, NIV[0].y + .55, -1.2); scene.add(tSem);

  // ---------- palete e clientes ----------
  const palete = new THREE.Group(); scene.add(palete);
  const madeira = mat('#9C7448', { roughness: .75 });
  pc(.9, .045, .72, 0, .067, 0, madeira, palete, .01);
  for (const z of [-.3, 0, .3]) pc(.9, .045, .1, 0, .022, z, madeira, palete, .01);
  const tCarga = rotulo({ texto: T.carga, sub: T.cargaSub, tipo: 'fluxo', cy: 0 }); scene.add(tCarga);   // pendurado embaixo do palete
  const PAL = i => V(-.32 + (i % 5) * .16, .09 + LADO / 2 + .003 + (i >= 20 ? .158 : 0), -.24 + (Math.floor(i / 5) % 4) * .16);
  const GRADE = i => V(-1.35 + (i % 10) * .3, NIV[0].y + LADO / 2 + .016, -1.65 + Math.floor(i / 10) * .3);
  const PASSOS = DEMO.map(i => NIV.map((n, k) => V(GRADE(i).x, n.y + LADO / 2 + .016, k === 0 ? -.5 : (n.z0 + n.z1) / 2)));
  const cuboG = rbox(LADO, LADO, LADO, .028), chipG = rbox(LADO * .8, .024, LADO * .56, .008);
  const cuboM = mat('#E7E1D5', { roughness: .65 });
  const chipM = COR_NIV.map(c => mat(c, { roughness: .5 }));
  const cubos = [...Array(N).keys()].map(i => {
    const m = mesh(cuboG, cuboM); scene.add(m);
    const chip = mesh(chipG, chipM[nivelDe(i)], false); chip.position.y = LADO / 2 + .01; m.add(chip);
    return { m, chip };
  });
  // ordem de saída: quem está mais perto da boca do tubo sai primeiro
  const pFim = i => { const d = DEMO.indexOf(i); return d >= 0 ? PASSOS[d][d] : GRADE(i); };
  const rank = [];
  [...Array(N).keys()].sort((a, b) => pFim(a).distanceTo(BOCA) - pFim(b).distanceTo(BOCA)).forEach((i, k) => { rank[i] = k; });
  // fichas de vendedor que voam da pilha do nível até o cliente, selos e o brilho no degrau
  const voa = DEMO.map((_, d) => { const m = mesh(chipG, chipM[d], false); m.scale.setScalar(1.5); scene.add(m); return m; });
  const selos = DEMO.map(() => {
    const ok = StatusBadge('ok', { raio: .1 }), al = StatusBadge('alerta', { raio: .1 });
    scene.add(ok, al); encaram.push(ok, al);
    return { ok, al };
  });
  const manchas = DEMO.map(() => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(.2, 32), new THREE.MeshBasicMaterial({ color: COR.alerta, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 3; scene.add(m); return m;
  });

  // ---------- Protheus (SQL Server) ----------
  const pro = DatabaseCylinder({ raio: PRO.R, altura: PRO.H, cor: '#CDD6E3', faixa: COR.ouro, detalhe: COR.ouro, frente: az });
  pro.position.set(PRO.x, 0, PRO.z); scene.add(pro);
  const tPro = rotulo({ texto: T.protheus, sub: T.protheusSub, subSec: true }); tPro.position.set(PRO.x, PRO.H + .3, PRO.z); scene.add(tPro);
  // fichário de clientes aberto
  const fich = new THREE.Group(); fich.position.set(FICHARIO[0], 0, FICHARIO[1]); fich.rotation.y = az * .5; scene.add(fich);
  pc(1.15, .5, .75, 0, .25, 0, mat(COR.marinho2, { roughness: .7 }), fich, .03);
  const caixaM = mat('#8C99AD', { roughness: .55, metalness: .2 });
  pc(.98, .04, .6, 0, .52, 0, caixaM, fich, .01);
  pc(.98, .18, .03, 0, .62, .285, caixaM, fich, .01);
  pc(.98, .3, .03, 0, .68, -.285, caixaM, fich, .01);
  for (const s of [-1, 1]) pc(.03, .26, .6, s * .475, .66, 0, caixaM, fich, .01);
  for (let j = 0; j < 8; j++) { const f = pc(.86, .4, .012, 0, .74, -.24 + j * .05, mat(j % 3 ? COR.papel : '#E4DDD0', { roughness: .8 }), fich, .004); f.rotation.x = -.16; }
  const fichaPeq = new THREE.Group(); fichaPeq.position.set(0, .99, .2); fichaPeq.rotation.x = -.18; fich.add(fichaPeq);
  fichaPeq.add(placaTex(.62, .384, texFicha));
  const tCli = rotulo({ texto: T.clientes, sub: T.clientesSub, cy: 0 }); tCli.position.set(FICHARIO[0], .02, FICHARIO[1] + .42); scene.add(tCli);
  // ficha menor de vendedores num cavalete
  const vendG = new THREE.Group(); vendG.position.set(4.7, 0, 1.5); vendG.rotation.y = az; scene.add(vendG);
  for (const s of [-1, 1]) pc(.035, .48, .035, s * .22, .24, -.03, aco, vendG, .008);
  const vendP = new THREE.Group(); vendP.position.set(0, .46, .0); vendP.rotation.x = -.24; vendG.add(vendP);
  pc(.68, .45, .02, 0, 0, -.015, mat('#2A3448', { roughness: .6 }), vendP, .01);
  const vp = placaTex(.62, .4, texVend); vp.position.z = .002; vendP.add(vp);
  const tVend = rotulo({ texto: T.vendedores, sub: T.vendedoresSub, cy: 0, sec: true }); tVend.position.set(4.7, .02, 1.67); scene.add(tVend);
  // terminal com o sqlcmd e o contador de registros
  const term = { cmd: 0, ok: 0, n: 0, k: 0, chave: '' };
  const MONO = 'ui-monospace, "Cascadia Mono", Menlo, Consolas, monospace';
  const terminal = Monitor({ w: .98, h: .64, altura: .42, px: 540, fundo: '#0A1220', desenho: (c, w, h) => {
    c.fillStyle = '#18233A'; c.fillRect(0, 0, w, 34);
    for (let j = 0; j < 3; j++) { c.fillStyle = '#3A4B6A'; c.beginPath(); c.arc(20 + j * 18, 17, 5, 0, 7); c.fill(); }
    const cmd = T.terminal.comando, n = Math.round(cmd.length * term.cmd);
    c.font = `500 21px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = COR.osso;
    c.fillText('> ' + cmd.slice(0, n) + (term.cmd < 1 ? '_' : ''), 18, 68, w - 36);
    if (term.ok > 0) { c.globalAlpha = term.ok; c.fillStyle = COR.ok; c.fillText(T.terminal.linha, 18, 104, w - 36); c.globalAlpha = 1; }
    linha(c, T.terminal.contador, 18, h - 128, w - 36, 22, 500, COR.cinza);
    linha(c, fmt(term.n), 18, h - 76, w - 36, 58, 600, COR.marfim);
    c.fillStyle = '#1B2537'; rr(c, 18, h - 32, w - 36, 12, 6); c.fill();
    if (term.k > 0) { c.fillStyle = COR.ouro2; rr(c, 18, h - 32, Math.max(12, (w - 36) * term.k), 12, 6); c.fill(); }
  } });
  terminal.position.set(5.85, 0, .85); terminal.rotation.y = az; scene.add(terminal);

  // ficha do cliente em close: sobe do fichário e volta
  const fichaG = new THREE.Group(); scene.add(fichaG); encaram.push(fichaG);
  pc(2.3, 1.45, .03, 0, 0, -.025, mat('#C9C1B3', { roughness: .8 }), fichaG, .03);
  const fp = placaTex(2.2, 1.364, texFicha); fp.position.z = .002; fichaG.add(fp);
  const FICHA_DE = fichaPeq.getWorldPosition(V());
  const FICHA_EM = V(2.6, 1.85, 2.4).addScaledVector(CD, 1.4);

  // ---------- faixa do tempo no alto: do legado ao Protheus ----------
  const FC = V(-.2, 3.3, -2.9), FL = 5.0;
  const fita = new THREE.Group(); fita.position.copy(FC); fita.rotation.y = az; scene.add(fita);
  pc(2 * FL, .035, .035, 0, 0, 0, mat('#3A4B6A', { roughness: .6 }), fita, .012);
  const cheioG = new THREE.BoxGeometry(1, .05, .05); cheioG.translate(.5, 0, 0);
  const cheio = new THREE.Mesh(cheioG, brilho(COR.ouro2)); cheio.position.x = -FL; fita.add(cheio);
  const marca = new THREE.Mesh(new THREE.SphereGeometry(.075, 16, 10), brilho(COR.ouro2)); fita.add(marca);
  for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(.06, 14, 10), prata, false); b.position.x = s * FL; fita.add(b); }
  const tLeg = rotulo({ texto: T.legado, sec: true }); tLeg.position.set(-FL, .12, 0); fita.add(tLeg);
  const tDest = rotulo({ texto: T.destino, sec: true }); tDest.position.set(FL, .12, 0); fita.add(tDest);

  // ---------- textos ----------
  const textosTodos = () => {
    tOra.texto(T.oracle, T.oracleSub); tPro.texto(T.protheus, T.protheusSub); tPrep.texto(T.preparoSub, T.preparo);
    tTab.texto(T.tabela); tCli.texto(T.clientes, T.clientesSub); tVend.texto(T.vendedores, T.vendedoresSub); tCarga.texto(T.carga, T.cargaSub);
    tSem.texto(T.semVendedor); tRegra.texto(T.regra); tLeg.texto(T.legado); tDest.texto(T.destino);
    tNiv.forEach((tg, k) => tg.texto(T.niveis[k]));
    texJan.desenha(); texPlaca.desenha(); texVend.desenha(); texFicha.desenha(); terminal.tex.desenha();
    fe.chave = ''; term.chave = '';
  };

  // ---------- câmera e rótulos ----------
  const camera = t => {
    const seq = [[0, 'geral'], [4.4, 'geral'], [5.2, 'escada'], [10.3, 'escada'], [11.1, 'geral'], [13.25, 'geral'],
      [14.05, 'ficha'], [16.0, 'ficha'], [16.8, 'geral'], [19, 'geral']];
    for (let i = 1; i < seq.length; i++) if (t < seq[i][0]) {
      const [a, va] = seq[i - 1], [b, vb] = seq[i];
      return va === vb ? [va, va, 0] : [va, vb, ease(sub(t, a, b))];
    }
    return ['geral', 'geral', 0];
  };
  // a vista geral emenda o fim do loop com o começo: os rótulos dela não piscam na volta
  const VIS = {
    geral: [[-1, 4.4], [11.1, 13.25], [16.8, 20]],
    preparo: [[-1, 3.6], [11.1, 13.25], [16.8, 20]],   // dá lugar ao "sem vendedor" logo abaixo
    carga: [[2.1, 3.5]],   // já dentro do tubo: na saída da comporta ele cairia sobre a legenda da tabela
    sem: [[3.75, 5.85]],
    semE: [[4.35, 5.85]],   // telas estreitas: só depois que os rótulos da vista geral saem
    niveis: [[5.3, 10.3]],
    regra: [[5.4, 10.3]]
  };
  const vis = (w, t) => w.reduce((m, [a, b]) => Math.max(m, janela(t, a, b, .22)), 0);

  // palete: dentro do banco, saindo pela comporta, no tubo e parado no canto do patamar
  const X = V(1, 0, 0), S0 = GP.clone().addScaledVector(DIRP, -.5).setY(.42);
  const PE0 = entrada.curva.getPointAt(0).setY(.42), PE1 = entrada.curva.getPointAt(1), FIM_T = entrada.curva.getTangentAt(1);
  PE1.y -= .21;
  const BAIA_P = V(-1.95, NIV[0].y, -1.1);
  const qP = new THREE.Quaternion(), tg = V(), pp = V(), loc = V(), w1 = V(), w2 = V();
  const posPalete = (t, out, q) => {
    if (t < SAI[1]) { out.lerpVectors(S0, PE0, ease(sub(t, SAI[0], SAI[1]))); q.setFromUnitVectors(X, DIRP); }
    else if (t < TUBO[1]) {
      const u = ease(sub(t, TUBO[0], TUBO[1]));
      entrada.curva.getPointAt(u, out); out.y -= .21; entrada.curva.getTangentAt(u, tg); q.setFromUnitVectors(X, tg);
    } else {
      const k = ease(sub(t, BAIA[0], BAIA[1]));
      out.lerpVectors(PE1, BAIA_P, k); q.setFromUnitVectors(X, tg.lerpVectors(FIM_T, X, k).normalize());
    }
  };
  // posição de cada cliente; devolve a escala (0: escondido)
  const cubo = (i, t, out) => {
    if (t >= FIM) return 0;
    const t0 = ESP + (i >= 20 ? i - 20 : i + 20) * .02;           // os de cima pulam primeiro
    if (t < t0) { posPalete(t, w1, qP); out.copy(PAL(i)).applyQuaternion(qP).add(w1); return 1; }
    const g = GRADE(i);
    if (t < t0 + .3) {
      posPalete(BAIA[1], w1, qP); w2.copy(PAL(i)).applyQuaternion(qP).add(w1);
      arco(w2, g, ease(sub(t, t0, t0 + .3)), .3, out); return 1;
    }
    const d = DEMO.indexOf(i);
    out.copy(g);
    if (d >= 0 && t >= AVANCA[0]) {
      out.lerpVectors(g, PASSOS[d][0], ease(sub(t, AVANCA[0], AVANCA[1])));
      if (d >= 1 && t >= DESCE[0][0]) arco(PASSOS[d][0], PASSOS[d][1], ease(sub(t, DESCE[0][0], DESCE[0][1])), .24, out);
      if (d >= 2 && t >= DESCE[1][0]) arco(PASSOS[d][1], PASSOS[d][2], ease(sub(t, DESCE[1][0], DESCE[1][1])), .24, out);
    }
    const ts = SAIDA + rank[i] * .032;
    if (t < ts) return 1;
    if (t < ts + PULO) { w2.copy(out); arco(w2, BOCA, ease(sub(t, ts, ts + PULO)), .32, out); return lerp(1, .7, sub(t, ts, ts + PULO)); }
    const u = sub(t, ts + PULO, ts + PULO + NO_TUBO);
    if (u >= 1) return 0;
    saida.curva.getPointAt(u, out);
    return .7;
  };
  const chipEm = i => { const d = DEMO.indexOf(i); return d >= 0 ? BUSCA[d] + OLHA + VOO_F : LOTE[0] + (i % 10) / 9 * (LOTE[1] - LOTE[0] - .15); };
  const verde = new THREE.Color(COR.ok), ambar = new THREE.Color(COR.alerta), dourado = new THREE.Color(COR.ouro2), apagado = new THREE.Color('#000000');

  function update(t, p, palco) {
    const zera = 1 - ss(sub(t, FIM, FIM + .3));

    // comporta, palete e banco legado
    comporta.position.y = .64 + .95 * ease(sub(t, COMP[0], COMP[1])) * (1 - ease(sub(t, FECHA[0], FECHA[1])));
    posPalete(t, pp, qP);
    palete.position.copy(pp); palete.quaternion.copy(qP);
    palete.scale.setScalar(Math.max(.001, 1 - ss(sub(t, FIM - .4, FIM - .1))));
    oracle.todas(janela(t, .3, 3.4, .2) * .8); oracle.ocioso(t, .6);
    entrada.fio.material.opacity = .26 * janela(t, TUBO[0] - .2, TUBO[1] + .15, .2);
    tCarga.position.copy(pp).add(V(0, -.3, 0));

    // clientes
    cubos.forEach(({ m, chip }, i) => {
      const s = cubo(i, t, m.position);
      m.visible = s > .001; m.scale.setScalar(Math.max(.001, s));
      m.rotation.y = 0;
      const tc = chipEm(i);
      chip.visible = t >= tc;
      chip.scale.setScalar(Math.max(.001, 1 + .5 * Math.sin(Math.PI * sub(t, tc, tc + .18))));
    });

    // os três casos na escada
    DEMO.forEach((i, d) => {
      const c = cubos[i].m, t0 = BUSCA[d] + OLHA, t1 = t0 + VOO_F;
      // ficha voando da pilha do nível onde o vendedor foi achado
      const v = voa[d], kv = sub(t, t0, t1);
      v.visible = t > t0 && t < t1;
      if (v.visible) { arco(PILHA[d], w1.copy(PASSOS[d][d]).add(V(0, LADO / 2 + .02, 0)), ease(kv), .45, v.position); v.rotation.y = (1 - kv) * 2.4; }
      // selos: exclamação âmbar em cada nível sem vendedor; check verde onde achou
      let al = 0;
      for (let k = 0; k < d; k++) { const a = BUSCA[k] + OLHA, b = DESCE[k][0] - .05; al = Math.max(al, ss(sub(t, a, a + .15)) * (1 - ss(sub(t, b - .15, b)))); }
      const sai = SAIDA + rank[i] * .032;
      const okv = t < sai ? sub(t, t1, t1 + .35) : 0;
      selos[d].al.mostra(al); selos[d].ok.mostra(okv);
      selos[d].al.position.copy(c.position).add(V(0, .34, 0)); selos[d].ok.position.copy(selos[d].al.position);
      // o degrau pisca em âmbar onde não achou e acende em verde onde achou
      const mc = manchas[d];
      let nivel = -1, op = 0;
      for (let k = 0; k < d; k++) {
        const a = BUSCA[k] + OLHA, b = DESCE[k][0] - .05;
        if (t >= a && t < b) { nivel = k; op = .8 * (Math.sin((t - a) * 22) > -.2 ? 1 : .3) * ss(sub(t, a, a + .1)); mc.material.color.copy(ambar); }
      }
      if (t >= t1 - .05 && t < sai) { nivel = d; op = .7 * (1 - .5 * sub(t, t1, t1 + .9)); mc.material.color.copy(verde); }
      mc.visible = nivel >= 0 && op > .01;
      if (mc.visible) { mc.material.opacity = op; mc.position.set(PASSOS[d][nivel].x, NIV[nivel].y + .02, PASSOS[d][nivel].z); }
    });
    // lanternas: douradas enquanto procuram, verdes depois que o nível deu um vendedor
    lant.forEach(({ bulbo, aura }, k) => {
      const busca = janela(t, BUSCA[k], BUSCA[k] + OLHA + .08, .06) * (.6 + .4 * Math.sin(t * 30));
      const achou = t >= BUSCA[k] + OLHA + VOO_F && t < FIM ? 1 : 0;
      const m = bulbo.material;
      if (achou) { m.color.copy(verde); m.emissive.copy(verde); m.emissiveIntensity = 1.1; }
      else if (busca > .02) { m.color.copy(dourado); m.emissive.copy(dourado); m.emissiveIntensity = 1.6 * busca; }
      else { m.color.set('#2A3550'); m.emissive.copy(apagado); m.emissiveIntensity = 0; }
      aura.material.color.copy(achou ? verde : dourado);
      aura.material.opacity = achou ? .22 * zera : .3 * busca;
    });

    // tubo de saída e Protheus
    saida.fio.material.opacity = .26 * janela(t, SAIDA + .25, SAIDA + N * .032 + PULO + NO_TUBO, .25);
    pro.todas(janela(t, SAIDA + .9, SAIDA + N * .032 + PULO + NO_TUBO + .4, .25)); pro.ocioso(t, .6);

    // terminal: digita o comando, confirma o BULK INSERT e conta os registros
    term.cmd = sub(t, .15, 1.0) * zera;
    term.ok = sub(t, BAIA[1], BAIA[1] + .3) * zera;
    term.k = ss(sub(t, CONTA[0], CONTA[1])) * zera;
    term.n = T.terminal.total * term.k;
    const chT = [Math.round(term.cmd * 40), Math.round(term.ok * 8), Math.round(term.n)].join();
    if (chT !== term.chave) { term.chave = chT; terminal.tex.desenha(); }

    // ficha em close: o A1_VEND é preenchido com brilho verde
    const kr = ease(sub(t, FICHA.sobe[0], FICHA.sobe[1])) * (1 - ease(sub(t, FICHA.desce[0], FICHA.desce[1])));
    fichaG.visible = kr > .002; fichaPeq.visible = kr < .03;
    fichaG.position.lerpVectors(FICHA_DE, FICHA_EM, kr); fichaG.scale.setScalar(lerp(.27, 1, kr));
    fe.v = sub(t, FICHA.vend[0], FICHA.vend[1]) * (t < FIM ? 1 : 0);
    fe.gl = fe.v >= 1 ? .3 + .7 * janela(t, FICHA.vend[1], FICHA.vend[1] + 1.1, .3) : 0;
    const chF = [Math.round(fe.v * 12), Math.round(fe.gl * 12)].join();
    if (chF !== fe.chave) { fe.chave = chF; texFicha.desenha(); }

    // faixa do tempo
    const kf = ss(sub(t, SAI[0], SAIDA + N * .032 + PULO + NO_TUBO)) * zera;
    cheio.scale.x = Math.max(.001, kf * 2 * FL); marca.position.x = -FL + kf * 2 * FL;

    // rótulos
    const g = vis(VIS.geral, t);
    for (const r of [tOra, tTab, tPro, tCli, tVend, tLeg, tDest]) r.op(g);
    tPrep.op(vis(VIS.preparo, t));
    tCarga.op(vis(VIS.carga, t)); tSem.op(vis(palco && palco.estreito ? VIS.semE : VIS.sem, t)); tRegra.op(vis(VIS.regra, t));
    const nv = vis(VIS.niveis, t); tNiv.forEach(r => r.op(nv));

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
  const TERM_C = terminal.localToWorld(V(0, .42 + .32, .03));
  const inst = {
    scene, encaram,
    vistas: {
      geral: caixa(-6.3, 6.4, 0, 2.3, -2.2, 2.0).concat(cartao(FC, FL + .3, .4), [V(-5.5, -1.1, 0), V(4.7, -1.1, 1.67)]),
      // a escada com os três casos, os selos acima dos cubos e a plaquinha da regra na frente da doca
      escada: caixa(-1.85, 2.2, 0, 1.45, -1.75, 1.75).concat([V(-1.2, 1.85, -.5), V(1.8, 1.85, -.5), V(-1.2, -.9, 1.75), V(1.2, -.9, 1.75)]),
      ficha: cartao(FICHA_EM, 1.18, .74).concat(cartao(TERM_C, .52, .36)),
      fichaE: cartao(FICHA_EM, 1.16, .73)
    },
    sombra: caixa(-7, 7.3, 0, 3, -3, 2.4),
    vista: ['geral', 'geral', 0],
    update,
    lang(l, tx) { L = l; T = tx; textosTodos(); }
  };
  textosTodos();
  return inst;
}
