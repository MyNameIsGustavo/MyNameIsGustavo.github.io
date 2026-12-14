// Customizações em ADVPL: o Protheus no jeito da fábrica.
// No centro, o Protheus é uma máquina de quatro blocos-módulo encaixados numa base, em tom neutro:
// Faturamento e Compras atrás, PCP e OMS na frente, cada um destes com um ponto de entrada na face.
// À esquerda, um editor ADVPL flutua e digita linhas coloridas; o código vira uma engrenagem
// dourada (a customização), que voa e encaixa no ponto de entrada do PCP. O bloco acende e imprime
// a ordem de produção, que em close ganha um campo extra. A segunda engrenagem encaixa no OMS, que
// solta uma etiqueta com código de barras até a placa do Gerenciador de Etiquetas, à direita.
// No fim, a plaquinha: o padrão do ERP continua intacto, a regra da fábrica entra por fora.
import * as THREE from 'three';
import { COR, FONTE, mat, matU, mesh, rbox, chao, rotulo, textura, placaTex, linha, rr,
  halo, lerp, ss, sub, ease, saida, volta, janela, StatusBadge } from '../lib/index.js';

export const CAMERA = { az: -.3, el: .55 };
export const DURACAO = 19;
export const FINAL = 17.2;
// início de cada capítulo e o quadro que o resume quando a animação está parada
export const CAPITULOS = [
  { inicio: 0, quadro: 3 },
  { inicio: 4.35, quadro: 7.6 },
  { inicio: 8.6, quadro: 14.2 },
  { inicio: 15.3, quadro: 17.2 }
];
export const TIMELINE = [
  { inicio: 0.35, duracao: 2.0, acao: 'codigo' },     // o editor ADVPL digita a primeira customização
  { inicio: 2.35, duracao: 2.0, acao: 'pecaOP' },     // o código vira engrenagem, que voa e encaixa no PCP
  { inicio: 4.35, duracao: 1.1, acao: 'pcp' },        // o PCP acende e imprime a ordem de produção
  { inicio: 5.45, duracao: 3.45, acao: 'op' },        // em close, a OP ganha o campo extra e volta à bandeja
  { inicio: 8.6, duracao: 1.8, acao: 'codigo2' },     // o editor digita a segunda customização
  { inicio: 10.4, duracao: 1.5, acao: 'pecaOMS' },    // a segunda engrenagem encaixa no OMS
  { inicio: 11.9, duracao: 2.6, acao: 'etiqueta' },   // o OMS solta a etiqueta até o Gerenciador
  { inicio: 15.3, duracao: 3.0, acao: 'nota' },       // a plaquinha final
  { inicio: 18.3, duracao: 0.7, acao: 'reinicio' }
];

// ---------- planta ----------
const BASE = { x0: -2.2, x1: 2.2, z0: -1.62, z1: 1.42, h: .24 };
const BW = 1.8, BD = 1.18;
// Faturamento e Compras atrás (mais altos), PCP e OMS na frente
const MOD = [
  { x: -.95, z: -.82, h: 1.75 },
  { x: .95, z: -.82, h: 1.75 },
  { x: -.95, z: .52, h: 1.05 },
  { x: .95, z: .52, h: 1.05 }
];
const FRENTE = .52 + BD / 2;              // face da fileira da frente
const ED = [-3.6, 1.5, 1.0];              // editor ADVPL, flutuando na frente, à esquerda
const GER = [3.05, -.35];                 // placa do Gerenciador de Etiquetas (x, z), atrás, à direita
const PEDIDO = '4521';                    // o mesmo pedido da cena do Gerenciador de Etiquetas
// tempos: [customização da OP, customização das etiquetas]
const DIGITA = [[.35, 2.35], [8.6, 9.9]];
const FORMA = [[2.35, 2.85], [9.9, 10.4]];
const VOO = [[2.85, 4.05], [10.4, 11.6]];
const ENCAIXA = [[4.05, 4.35], [11.6, 11.9]];
const ACENDE = [[4.35, 4.85], [11.9, 12.4]];
const IMPRIME = [4.85, 5.45], SOBE = [5.45, 6.25], EXTRA = [6.6, 7.1], DESCE = [8.3, 8.9];
const ETQ = { sai: [12.4, 12.9], voo: [12.9, 14.1], ok: [14.1, 14.5] };
const FIM = 18.3;

// código estilizado: cada linha tem um recuo e trechos [largura, tipo]; nenhum texto legível
const CODIGO = [
  [[0, [[66, 'k'], [150, 'f'], [26, 'o']]], [1, [[56, 'k'], [96, 'n'], [22, 'o'], [128, 's']]],
    [1, [[56, 'k'], [82, 'n'], [22, 'o'], [58, 'n']]], [0, []], [1, [[30, 'k'], [112, 'n'], [24, 'o'], [72, 's']]],
    [2, [[150, 'c']]], [2, [[98, 'f'], [20, 'o'], [140, 'n'], [20, 'o']]], [2, [[120, 'n'], [24, 'o'], [92, 's']]],
    [1, [[60, 'k']]], [1, [[62, 'k'], [74, 'n']]]],
  [[0, [[66, 'k'], [132, 'f'], [26, 'o']]], [1, [[56, 'k'], [70, 'n'], [22, 'o'], [104, 'f'], [20, 'o']]],
    [1, [[170, 'c']]], [1, [[40, 'k'], [86, 'n'], [24, 'o'], [54, 's']]], [2, [[112, 'f'], [20, 'o'], [64, 'n'], [18, 'o'], [80, 's'], [20, 'o']]],
    [2, [[90, 'n'], [24, 'o'], [140, 'f'], [20, 'o']]], [1, [[60, 'k']]], [1, [[62, 'k'], [58, 'n']]]]
];
const SINTAXE = { k: '#A99CF0', f: '#7FB2F0', s: '#6FD3CC', n: '#D9D3C8', o: '#8E96A4', c: '#4E5D7A' };

// engrenagem: dentes trapezoidais, furo no centro
function engrenagem(R, r, n, furo, esp) {
  const s = new THREE.Shape(), passo = Math.PI * 2 / n;
  for (let i = 0; i < n; i++) {
    const a = i * passo;
    const pts = [[r, a - passo * .3], [R, a - passo * .16], [R, a + passo * .16], [r, a + passo * .3]];
    pts.forEach(([rad, ang], j) => { const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad; if (!i && !j) s.moveTo(x, y); else s.lineTo(x, y); });
    s.absarc(0, 0, r, a + passo * .3, a + passo * .7, false);
  }
  s.closePath();
  const h = new THREE.Path(); h.absarc(0, 0, furo, 0, Math.PI * 2, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 2, curveSegments: 5 });
  g.translate(0, 0, -esp / 2);
  return g;
}

export async function build({ textos }) {
  let T = textos;
  const scene = new THREE.Scene();
  const encaram = [];
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const az = CAMERA.az, el = CAMERA.el;
  const CR = V(Math.cos(az), 0, -Math.sin(az));
  const CU = V(-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el));
  const CD = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const qCam = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(CR, CU, CD));
  const qDeitada = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + .1, 0, 0));
  const pc = (w, h, d, x, y, z, m, pai, r = .015) => { const o = mesh(rbox(w, h, d, r), m); o.position.set(x, y, z); pai.add(o); return o; };
  const cil = (r, h, m, pai, x, y, z, seg = 20) => { const o = mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); pai.add(o); return o; };
  const bez = (a, c, b, u, out) => { const v = 1 - u; return out.set(0, 0, 0).addScaledVector(a, v * v).addScaledVector(c, 2 * v * u).addScaledVector(b, u * u); };
  const aco = mat(COR.aco, { metalness: .35, roughness: .45 });
  const prata = mat(COR.prata, { metalness: .5, roughness: .35 });
  const ouro = mat(COR.ouro, { metalness: .6, roughness: .3, emissive: COR.ouro, emissiveIntensity: .14 });
  const escuro = mat('#05090F', { roughness: 1 });

  scene.add(chao(90, .3));
  const piso = mesh(rbox(10.6, .05, 5.4, .25), mat('#132038', { roughness: .95 }));
  piso.position.set(-.05, .025, -.05); scene.add(piso);

  // ---------- texturas ----------
  // editor: abas sem nome, números de linha e trechos coloridos; o código vira ouro quando "compila"
  const ed = { n: 0, aba: 0, flash: 0, cursor: 1, chave: '' };
  const cA = new THREE.Color(), cB = new THREE.Color(COR.ouro);
  const texEd = textura(720, 470, (c, w, h) => {
    c.fillStyle = '#0E1828'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#18233A'; c.fillRect(0, 0, w, 52);
    for (let j = 0; j < 3; j++) { c.fillStyle = '#3A4B6A'; c.beginPath(); c.arc(24 + j * 20, 26, 6, 0, 7); c.fill(); }
    for (let j = 0; j < 2; j++) {
      const x = 104 + j * 150, ativa = j === ed.aba;
      c.fillStyle = ativa ? '#0E1828' : '#1E2A42'; rr(c, x, 12, 136, 40, 8); c.fill();
      c.fillStyle = ativa ? '#8E9AB0' : '#4A5A78'; rr(c, x + 18, 28, 84, 8, 4); c.fill();
      if (ativa) { c.fillStyle = COR.ouro; c.fillRect(x + 8, 48, 120, 4); }
    }
    const L = CODIGO[ed.aba];
    let cx = 70, cy = 90;
    for (let i = 0; i < L.length && i < ed.n; i++) {
      const y = 90 + i * 37, [rec, trechos] = L[i];
      c.fillStyle = '#34425E'; rr(c, 22, y - 4, 22, 8, 4); c.fill();
      const total = trechos.reduce((s, [lw]) => s + lw + 12, 0);
      let x = 70 + rec * 34, resto = total * Math.min(1, ed.n - i);
      for (const [lw, tp] of trechos) {
        if (resto <= 0) break;
        const ww = Math.min(lw, resto);
        cA.set(SINTAXE[tp]).lerp(cB, ed.flash);
        c.fillStyle = cA.getStyle(); rr(c, x, y - 8, Math.max(10, ww), 16, 8); c.fill();
        x += Math.min(lw, resto) + 12; resto -= lw + 12;
      }
      cx = x - 6; cy = y;
    }
    if (ed.cursor && ed.n < L.length) { c.fillStyle = COR.marfim; c.fillRect(ed.n < .02 ? 70 : cx, cy - 13, 4, 26); }
  });
  texEd.desenha();

  // ordem de produção: os campos de sempre e o campo extra que a customização acrescenta
  const ox = { v: 0, gl: 0, chave: '' };
  const icone = (c, x, y, r, cor, furo) => {
    c.save(); c.translate(x, y); c.fillStyle = cor;
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.fillRect(-r * .22, -r * 1.18, r * .44, r * .5); c.restore(); }
    c.beginPath(); c.arc(0, 0, r * .86, 0, 7); c.fill();
    c.fillStyle = furo; c.beginPath(); c.arc(0, 0, r * .36, 0, 7); c.fill();
    c.restore();
  };
  const texOP = textura(1000, 560, (c, w, h) => {
    c.fillStyle = COR.papel; rr(c, 0, 0, w, h, 24); c.fill();
    c.fillStyle = COR.marinho2; rr(c, 0, 0, w, 100, 24); c.fill(); c.fillRect(0, 60, w, 40);
    linha(c, T.op.titulo, 48, 52, w * .56, 40, 600, COR.marfim);
    linha(c, T.op.numero, w - 48, 52, w * .34, 32, 500, '#C9D3E3', 'right');
    let y = 162;
    T.op.campos.forEach(([rot, val]) => {
      linha(c, rot, 52, y, 290, 28, 500, '#566176');
      linha(c, val, 360, y, w - 410, 32, 600, COR.marinho);
      c.fillStyle = '#E2DBCE'; c.fillRect(48, y + 37, w - 96, 2);
      y += 80;
    });
    if (ox.v <= 0) return;
    const by = y + 12, bh = 112;
    c.save();
    c.globalAlpha = Math.min(1, ox.v * 1.5);
    c.translate((1 - saida(ox.v)) * 320, 0);
    if (ox.gl > 0) { c.shadowColor = `rgba(201,169,110,${(.85 * ox.gl).toFixed(3)})`; c.shadowBlur = 38 * ox.gl; }
    c.fillStyle = `rgba(201,169,110,${(.18 + .14 * ox.gl).toFixed(3)})`; rr(c, 36, by - 22, w - 72, bh, 16); c.fill();
    c.shadowBlur = 0;
    c.strokeStyle = '#A8874A'; c.lineWidth = 3.5; rr(c, 36, by - 22, w - 72, bh, 16); c.stroke();
    linha(c, T.op.extra[0], 64, by + 34, 270, 28, 600, '#6B5326');
    linha(c, T.op.extra[1], 360, by + 34, 290, 33, 700, COR.marinho);
    c.font = `600 24px ${FONTE}`;
    const tw = Math.min(300, c.measureText(T.op.extraTag).width + 74), xc = w - 62 - tw;
    c.fillStyle = COR.ouro; rr(c, xc, by + 12, tw, 44, 22); c.fill();
    icone(c, xc + 27, by + 34, 12, '#3B2A0E', COR.ouro);
    linha(c, T.op.extraTag, xc + 48, by + 35, tw - 60, 24, 600, '#2A1E08');
    c.restore();
  });
  texOP.desenha();

  // etiqueta com código de barras, como a da cena do Gerenciador
  const texEtq = textura(256, 168, (c, w, h) => {
    c.fillStyle = COR.papel; rr(c, 3, 3, w - 6, h - 6, 10); c.fill();
    c.fillStyle = '#1D2F4D';
    let s = PEDIDO.length * 13 + 1;
    for (let x = 22; x < w - 22;) { s = (s * 16807) % 2147483647; const bw = 2 + (s % 3) * 2; c.fillRect(x, 20, bw, 78); x += bw + 3 + (s >> 3) % 3 * 2; }
    linha(c, PEDIDO, 22, 128, w * .55, 34, 600, '#1D2F4D');
    linha(c, '1/3', w - 22, 128, w * .32, 34, 600, '#1D2F4D', 'right');
  });
  texEtq.desenha();

  // placa do Gerenciador: o suporte tracejado onde a etiqueta encaixa fica verde na conferência
  const gx = { ok: 0, chave: '' };
  const texGer = textura(512, 356, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2E4670'); g.addColorStop(1, '#1D2F4D');
    c.fillStyle = g; rr(c, 0, 0, w, h, 22); c.fill();
    c.strokeStyle = 'rgba(217,211,200,.16)'; c.lineWidth = 2; rr(c, 10, 10, w - 20, h - 20, 16); c.stroke();
    const sx = w / 2 - 126, sy = h / 2 - 84, sw = 252, sh = 168;
    c.fillStyle = gx.ok ? 'rgba(95,191,138,.14)' : 'rgba(8,16,28,.35)'; rr(c, sx, sy, sw, sh, 14); c.fill();
    c.setLineDash([13, 9]); c.strokeStyle = gx.ok ? COR.ok : 'rgba(217,211,200,.5)'; c.lineWidth = 4; rr(c, sx, sy, sw, sh, 14); c.stroke(); c.setLineDash([]);
    if (!gx.ok) {
      c.fillStyle = 'rgba(217,211,200,.28)';
      let s = 59;
      for (let x = sx + 44; x < sx + sw - 44;) { s = (s * 16807) % 2147483647; const bw = 3 + (s % 3) * 2; c.fillRect(x, sy + 46, bw, 66); x += bw + 5 + (s >> 3) % 3 * 2; }
    }
  });
  texGer.desenha();

  // ---------- base e blocos-módulo ----------
  const bx = (BASE.x0 + BASE.x1) / 2, bz = (BASE.z0 + BASE.z1) / 2, bw = BASE.x1 - BASE.x0, bd = BASE.z1 - BASE.z0;
  pc(bw, BASE.h, bd, bx, BASE.h / 2, bz, mat(COR.marinho, { roughness: .8 }), scene, .05);
  pc(bw - .1, .02, bd - .1, bx, BASE.h + .005, bz, mat('#22355A', { roughness: .85 }), scene, .01);
  pc(bw - .4, .05, .03, bx, BASE.h * .5, BASE.z1 + .006, aco, scene, .01);
  for (const x of [BASE.x0 + .14, BASE.x1 - .14]) for (const z of [BASE.z0 + .14, BASE.z1 - .14]) cil(.04, .03, prata, scene, x, BASE.h + .02, z, 12);

  const blocos = MOD.map((m, k) => {
    const g = new THREE.Group(); g.position.set(m.x, BASE.h, m.z); scene.add(g);
    const corpoM = matU('#56657F', { roughness: .62, metalness: .12, emissive: '#A9BEE4', emissiveIntensity: 0 });
    pc(BW, m.h, BD, 0, m.h / 2, 0, corpoM, g, .07);
    pc(BW - .16, .05, BD - .16, 0, m.h + .02, 0, mat('#7D8BA4', { roughness: .55 }), g, .02);
    // painel da frente: nos de trás só a faixa de cima aparece acima da fileira da frente
    const ph = k < 2 ? .66 : m.h - .16;
    pc(BW - .22, ph, .03, 0, m.h - .08 - ph / 2, BD / 2 + .008, mat(COR.marinho2, { roughness: .55 }), g, .012);
    const leds = [0, 1, 2].map(j => {
      const l = mesh(rbox(.035, .08, .02, .008), matU('#223047', { emissive: COR.ok, emissiveIntensity: 0 }), false);
      l.position.set(BW / 2 - .19 - j * .07, m.h - .2, BD / 2 + .03); g.add(l); return l;
    });
    for (let j = 0; j < 4; j++) pc(.014, .035, BD * .52, -BW / 2 - .003, (k < 2 ? 1.12 : .32) + j * .09, 0, mat('#0A1220'), g, .006);
    return { corpoM, leds };
  });
  // encaixes: grampos de aço nas emendas e o duto que liga as duas fileiras
  for (const m of [MOD[0], MOD[2]]) pc(.34, .08, .46, 0, BASE.h + m.h + .03, m.z, aco, scene, .02);
  const duto = mesh(new THREE.CylinderGeometry(.05, .05, 3.3, 16), prata); duto.rotation.z = Math.PI / 2;
  duto.position.set(0, BASE.h + MOD[2].h + .14, -.02); scene.add(duto);
  for (const m of [MOD[2], MOD[3]]) for (const s of [-1, 1]) pc(.12, .12, .14, m.x + s * .55, BASE.h + MOD[2].h + .07, -.02, aco, scene, .02);

  // pontos de entrada (PCP e OMS), fenda de saída e bandeja
  const PONTOS = [2, 3].map(k => {
    const m = MOD[k];
    const P = V(m.x - .5, BASE.h + .44, FRENTE + .03);
    const g = new THREE.Group(); g.position.copy(P); scene.add(g);
    g.add(mesh(new THREE.TorusGeometry(.17, .032, 10, 36), prata, false));
    const fundo = new THREE.Mesh(new THREE.CircleGeometry(.155, 32), escuro); fundo.position.z = -.012; g.add(fundo);
    const luz = new THREE.Mesh(new THREE.TorusGeometry(.225, .016, 8, 40), halo(COR.ouro2, 0)); g.add(luz);
    pc(.56, .06, .04, m.x + .42, BASE.h + .32, FRENTE + .005, escuro, scene, .01);
    pc(.52, .025, .3, m.x + .42, BASE.h + .2, FRENTE + .15, aco, scene, .008);
    return { P, luz, fenda: V(m.x + .42, BASE.h + .31, FRENTE - .14), bandeja: V(m.x + .42, BASE.h + .23, FRENTE + .16) };
  });

  // ---------- editor ADVPL flutuante ----------
  const edG = new THREE.Group(); edG.position.set(...ED); edG.rotation.y = az; scene.add(edG);
  const edTela = new THREE.Group(); edTela.rotation.x = -.06; edG.add(edTela);
  pc(1.98, 1.32, .08, 0, 0, -.042, mat('#2B4268', { roughness: .5 }), edTela, .06);
  const edP = placaTex(1.86, 1.214, texEd); edP.position.z = .002; edTela.add(edP);
  const edAura = new THREE.Mesh(new THREE.CircleGeometry(.75, 40), halo('#7C93C4', .08));
  edAura.rotation.x = -Math.PI / 2; edAura.position.set(ED[0], .06, ED[2]); scene.add(edAura);

  // ---------- engrenagens (as customizações) ----------
  const engG = engrenagem(.21, .165, 12, .055, .07);
  const pecas = [0, 1].map(() => {
    const g = new THREE.Group(); scene.add(g);
    const roda = mesh(engG, ouro); g.add(roda);
    const eixo = mesh(new THREE.CylinderGeometry(.05, .05, .16, 14), aco, false); eixo.rotation.x = Math.PI / 2; eixo.position.z = -.1; g.add(eixo);
    const tampa = mesh(new THREE.CylinderGeometry(.065, .065, .03, 18), prata, false); tampa.rotation.x = Math.PI / 2; tampa.position.z = .05; g.add(tampa);
    const onda = new THREE.Mesh(new THREE.RingGeometry(.2, .26, 44), halo(COR.ouro, 0)); g.add(onda);
    return { g, roda, onda };
  });
  const G0 = V(...ED).addScaledVector(CR, 1.08).addScaledVector(CD, .2).add(V(0, -.28, 0));
  const P1 = PONTOS.map(p => p.P.clone().add(V(0, 0, .6)));
  // a primeira sobe num arco curto até o PCP; a segunda passa baixa na frente da máquina até o OMS
  const CTRL = [G0.clone().lerp(P1[0], .5).add(V(0, 1.0, .2)), G0.clone().lerp(P1[1], .5).add(V(0, .45, .75))];
  const DOCA = PONTOS.map(p => p.P.clone().add(V(0, 0, .075)));

  // ---------- folha da OP ----------
  const opG = new THREE.Group(); scene.add(opG);
  pc(2.28, 1.31, .03, 0, 0, -.022, mat('#C9C1B3', { roughness: .8 }), opG, .03);
  const opP = placaTex(2.2, 1.232, texOP); opP.position.z = .002; opG.add(opP);
  const OP_EM = V(MOD[2].x + .25, 1.6, 2.1).addScaledVector(CD, 1.3);
  const OP_S = .2;

  // ---------- placa do Gerenciador de Etiquetas ----------
  const gerG = new THREE.Group(); gerG.position.set(GER[0], 0, GER[1]); gerG.rotation.y = az; scene.add(gerG);
  for (const s of [-1, 1]) { pc(.05, .6, .05, s * .44, .3, -.03, aco, gerG, .01); pc(.2, .03, .26, s * .44, .015, -.03, aco, gerG, .01); }
  const placaG = new THREE.Group(); placaG.position.set(0, 1.0, 0); placaG.rotation.x = -.1; gerG.add(placaG);
  pc(1.24, .86, .05, 0, 0, -.027, mat('#22355A', { roughness: .6 }), placaG, .04);
  const pgM = placaTex(1.18, .82, texGer); pgM.position.z = .002; placaG.add(pgM);
  const SUPORTE = placaG.localToWorld(V(0, 0, .014));
  const qPlaca = placaG.getWorldQuaternion(new THREE.Quaternion());
  const selo = StatusBadge('ok', { raio: .12 }); selo.position.copy(placaG.localToWorld(V(.5, .34, .06))); scene.add(selo); encaram.push(selo);
  const etq = placaTex(.38, .25, texEtq, { side: THREE.DoubleSide }); scene.add(etq);
  const CTRL_E = PONTOS[1].bandeja.clone().lerp(SUPORTE, .5).add(V(0, 1.15, .2));

  // ---------- rótulos ----------
  const tPro = rotulo({ texto: T.protheus, sub: T.protheusSub, subSec: true }); tPro.position.set(0, BASE.h + MOD[0].h + .3, MOD[0].z); scene.add(tPro);
  const tMod = MOD.map((m, k) => {
    const r = k === 2 ? rotulo({ texto: T.modulos[k], sub: T.pcpSub, subSec: true, cy: .5 }) : rotulo({ texto: T.modulos[k], cy: .5 });
    if (k < 2) r.position.set(m.x - .08, BASE.h + m.h - .27, m.z + BD / 2 + .02);
    else r.position.set(m.x, BASE.h + m.h + .04, m.z + .12);
    scene.add(r);
    return r;
  });
  const tEd = rotulo({ texto: T.editor }); tEd.position.set(ED[0], ED[1] + .78, ED[2]); scene.add(tEd);
  // o nome da peça vai pendurado embaixo dela, como o BULK INSERT do palete na cena da integração
  const tPeca = [0, 1].map(k => { const r = rotulo({ texto: T.customizacao, sub: T.pecas[k], tipo: 'fluxo', cy: 0 }); scene.add(r); return r; });
  const tPonto = PONTOS.map(p => { const r = rotulo({ texto: T.ponto, cy: 0 }); r.position.copy(p.P).add(V(0, -.25, .02)); scene.add(r); return r; });
  const tGer = rotulo({ texto: T.gerenciador }); tGer.position.set(GER[0], 1.0 + .64, GER[1]); scene.add(tGer);
  const tNota = rotulo({ texto: T.nota, cls: 'nota', cy: 0 }); tNota.position.set(0, 0, BASE.z1 + .05); scene.add(tNota);

  const textosTodos = () => {
    tPro.texto(T.protheus, T.protheusSub);
    tMod.forEach((r, k) => r.texto(T.modulos[k], k === 2 ? T.pcpSub : undefined));
    tEd.texto(T.editor); tPeca.forEach((r, k) => r.texto(T.customizacao, T.pecas[k]));
    tPonto.forEach(r => r.texto(T.ponto)); tGer.texto(T.gerenciador); tNota.texto(T.nota);
    texOP.desenha(); ed.chave = ''; ox.chave = ''; gx.chave = '';
  };

  // ---------- câmera e rótulos ----------
  const camera = t => {
    const seq = [[0, 'geral'], [5.3, 'geral'], [6.1, 'op'], [8.3, 'op'], [9.1, 'geral'], [12.2, 'geral'],
      [13.0, 'oms'], [14.6, 'oms'], [15.3, 'geral'], [19, 'geral']];
    for (let i = 1; i < seq.length; i++) if (t < seq[i][0]) {
      const [a, va] = seq[i - 1], [b, vb] = seq[i];
      return va === vb ? [va, va, 0] : [va, vb, ease(sub(t, a, b))];
    }
    return ['geral', 'geral', 0];
  };
  // a vista geral emenda o fim do loop com o começo: os rótulos dela não piscam na volta
  const VIS = {
    geral: [[-1, 5.4], [9.0, 12.3], [15.2, 20]],
    oms: [[-1, 5.4], [9.0, 20]],
    peca: [[2.45, 3.6], [9.95, 11.1]],      // some antes de chegar: embaixo do ponto de entrada fica o rótulo dele
    ponto: [[3.55, 5.0], [11.05, 12.4]],
    nota: [[15.3, 18.35]]
  };
  const vis = (w, t) => w.reduce((m, [a, b]) => Math.max(m, janela(t, a, b, .22)), 0);

  const w1 = V();
  function update(t, p, palco) {
    const zera = 1 - ss(sub(t, FIM, FIM + .35));

    // editor: digita, o código fica dourado e vira a peça
    const k = t >= DIGITA[1][0] && t < FIM ? 1 : 0;
    ed.aba = k;
    ed.n = t >= FIM ? 0 : CODIGO[k].length * sub(t, DIGITA[k][0], DIGITA[k][1]);
    ed.flash = .85 * janela(t, FORMA[k][0], FORMA[k][1] + .25, .18);
    ed.cursor = Math.floor(t * 2.6) % 2 ? 0 : 1;
    const chE = [Math.round(ed.n * 14), ed.aba, Math.round(ed.flash * 12), ed.cursor].join();
    if (chE !== ed.chave) { ed.chave = chE; texEd.desenha(); }
    edG.position.y = ED[1] + .045 * Math.sin(t * 1.7);

    // engrenagens: nascem na frente do editor, voam, encaixam e giram devagar
    pecas.forEach(({ g, roda, onda }, i) => {
      let s = 0, giro = 0;
      if (t >= FORMA[i][0] + .1) {
        if (t < VOO[i][0]) { g.position.copy(G0); s = volta(sub(t, FORMA[i][0] + .1, FORMA[i][1])); giro = (t - FORMA[i][0]) * 2; }
        else if (t < VOO[i][1]) { const u = ease(sub(t, VOO[i][0], VOO[i][1])); bez(G0, CTRL[i], P1[i], u, g.position); s = 1; giro = 1 + u * 9; }
        else { g.position.lerpVectors(P1[i], DOCA[i], ease(sub(t, ENCAIXA[i][0], ENCAIXA[i][1]))); s = 1; giro = 10 + Math.max(0, t - ENCAIXA[i][1]) * 1.1; }
      }
      s *= zera;
      g.visible = s > .002; g.scale.setScalar(Math.max(.001, s));
      roda.rotation.z = -giro;
      g.rotation.y = t < VOO[i][1] ? .35 * Math.sin(Math.PI * sub(t, VOO[i][0], VOO[i][1])) : 0;
      // onda dourada ao nascer e ao encaixar
      const a = sub(t, FORMA[i][0] + .1, FORMA[i][0] + .6), b = sub(t, ENCAIXA[i][1] - .05, ENCAIXA[i][1] + .5);
      const kk = t < VOO[i][0] ? a : b;
      onda.material.opacity = .55 * Math.sin(Math.PI * kk) * (kk > 0 && kk < 1 ? 1 : 0);
      onda.scale.setScalar(1 + 1.6 * kk);
      tPeca[i].position.copy(g.position).add(V(0, -.3, 0));
    });

    // pontos de entrada: piscam enquanto a peça voa e ficam acesos depois do encaixe
    PONTOS.forEach(({ luz }, i) => {
      const espera = janela(t, VOO[i][0], ENCAIXA[i][1], .2) * (.55 + .45 * Math.sin(t * 9));
      const aceso = t >= ENCAIXA[i][1] ? .3 * zera : 0;
      luz.material.opacity = Math.max(.6 * espera, aceso);
    });

    // blocos: os padrões seguem no ritmo de sempre; PCP e OMS acendem com a customização
    blocos.forEach(({ corpoM, leds }, j) => {
      const i = j - 2;
      const on = i >= 0 ? ss(sub(t, ACENDE[i][0], ACENDE[i][1])) * zera : 0;
      const pico = i >= 0 ? janela(t, ACENDE[i][0], ACENDE[i][1] + .35, .15) * zera : 0;
      corpoM.emissiveIntensity = .12 * on + .3 * pico;
      leds.forEach((l, q) => {
        const pisca = Math.sin(t * 2.3 + q * 1.9 + j * 1.3) > .2 ? .55 : .12;
        l.material.emissiveIntensity = Math.max(pisca, 1.4 * on);
      });
    });

    // folha da OP: sai da fenda, sobe para o close, ganha o campo extra e volta à bandeja
    const pcp = PONTOS[0];
    if (t < IMPRIME[0] || zera <= .002) opG.visible = false;
    else {
      opG.visible = true;
      let u, s;
      if (t < IMPRIME[1]) { u = saida(sub(t, IMPRIME[0], IMPRIME[1])); opG.position.lerpVectors(pcp.fenda, pcp.bandeja, u); opG.quaternion.copy(qDeitada); s = OP_S; }
      else if (t < DESCE[0]) { u = ease(sub(t, SOBE[0], SOBE[1])); opG.position.lerpVectors(pcp.bandeja, OP_EM, u); opG.quaternion.slerpQuaternions(qDeitada, qCam, u); s = lerp(OP_S, 1, u); }
      else { u = ease(sub(t, DESCE[0], DESCE[1])); opG.position.lerpVectors(OP_EM, w1.copy(pcp.bandeja).add(V(0, .012, 0)), u); opG.quaternion.slerpQuaternions(qCam, qDeitada, u); s = lerp(1, OP_S, u); }
      opG.scale.setScalar(s * zera);
    }
    ox.v = t < FIM ? sub(t, EXTRA[0], EXTRA[1]) : 0;
    ox.gl = ox.v >= 1 ? .35 + .65 * janela(t, EXTRA[1], EXTRA[1] + 1.1, .3) : 0;
    const chO = [Math.round(ox.v * 16), Math.round(ox.gl * 12)].join();
    if (chO !== ox.chave) { ox.chave = chO; texOP.desenha(); }

    // etiqueta: sai do OMS, voa até a placa do Gerenciador e é conferida
    const oms = PONTOS[1];
    if (t < ETQ.sai[0] || zera <= .002) etq.visible = false;
    else {
      etq.visible = true;
      if (t < ETQ.sai[1]) { etq.position.lerpVectors(oms.fenda, oms.bandeja, saida(sub(t, ETQ.sai[0], ETQ.sai[1]))); etq.quaternion.copy(qDeitada); }
      else if (t < ETQ.voo[1]) { const u = ease(sub(t, ETQ.voo[0], ETQ.voo[1])); bez(oms.bandeja, CTRL_E, SUPORTE, u, etq.position); etq.quaternion.slerpQuaternions(qDeitada, qPlaca, ss(Math.min(1, u * 1.4))); }
      else { etq.position.copy(SUPORTE); etq.quaternion.copy(qPlaca); }
      etq.scale.setScalar(Math.max(.001, zera));
    }
    selo.mostra(sub(t, ETQ.ok[0], ETQ.ok[1]) * zera);
    const ok = t >= ETQ.ok[0] && t < FIM ? 1 : 0;
    if (ok !== gx.chave) { gx.chave = ok; gx.ok = ok; texGer.desenha(); }

    // rótulos
    const g = vis(VIS.geral, t), go = vis(VIS.oms, t);
    for (const r of [tPro, tMod[0], tMod[1], tMod[2], tEd]) r.op(g);
    tMod[3].op(go); tGer.op(go);
    const pv = vis(VIS.peca, t), po = vis(VIS.ponto, t);
    tPeca[0].op(t < 6 ? pv : 0); tPeca[1].op(t >= 6 ? pv : 0);
    tPonto[0].op(t < 6 ? po : 0); tPonto[1].op(t >= 6 ? po : 0);
    tNota.op(vis(VIS.nota, t));

    const cv = camera(t);
    if (palco && palco.estreito) for (const q of [0, 1]) if (inst.vistas[cv[q] + 'E']) cv[q] += 'E';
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
  const geral = baixo => caixa(-2.25, 2.25, 0, 2.3, -1.65, 1.45).concat(
    caixa(ED[0] - 1.12, ED[0] + 1, 0, ED[1] + 1.05, ED[2] - .3, ED[2] + .3),
    caixa(GER[0] - .95, GER[0] + .95, 0, 1.85, GER[1] - .2, GER[1] + .2), [V(0, 2.75, -.82), V(0, baixo, 1.45)]);
  const inst = {
    scene, encaram,
    vistas: {
      geral: geral(-.85),
      // no celular a plaquinha final quebra em mais linhas: sobra mais espaço embaixo
      geralE: geral(-1.3),
      op: cartao(OP_EM, 1.3, .78),
      opE: cartao(OP_EM, 1.18, .69),
      oms: caixa(MOD[3].x - .95, GER[0] + .75, 0, 1.6, GER[1] - .2, 1.5).concat([V(GER[0], 1.9, GER[1]), V(MOD[3].x + .8, 2.2, .6)])
    },
    sombra: caixa(-5.2, 5, 0, 3, -2.2, 2.2),
    vista: ['geral', 'geral', 0],
    update,
    lang(l, tx) { T = tx; textosTodos(); }
  };
  textosTodos();
  return inst;
}
