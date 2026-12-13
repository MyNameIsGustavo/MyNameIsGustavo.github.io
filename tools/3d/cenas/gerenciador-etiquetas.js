// Gerenciador de Etiquetas: cada volume sai com uma etiqueta, é lido item a item e conferido com o
// pedido de venda do Protheus; um volume de outro pedido trava a expedição.
// Quatro capítulos de 4 s (etiqueta, leitura, Protheus, bloqueio). O controlador da seção usa
// CAPITULOS para as pílulas e para a legenda sincronizada.
import * as THREE from 'three';
import { COR, AZ, mat, matU, mesh, rbox, bloco, chao, rotulo, textura, placaTex, linha, rr,
  brilho, halo, lerp, ss, sub, ease, saida, janela,
  DatabaseCylinder, Monitor, DataTube, Worker, StatusBadge
} from '../lib/index.js';

export const DURACAO = 16;
export const FINAL = 14.6;            // quadro mostrado com prefers-reduced-motion
// início de cada capítulo e o quadro que o resume quando a animação está parada
export const CAPITULOS = [
  { inicio: 0, quadro: 3.3 },
  { inicio: 4, quadro: 7.5 },
  { inicio: 8, quadro: 11.4 },
  { inicio: 12, quadro: 14.6 }
];
export const TIMELINE = [
  { inicio: 0.0, duracao: 4.0, acao: 'etiqueta' },   // os volumes recebem a etiqueta na saída da embalagem
  { inicio: 4.0, duracao: 4.0, acao: 'leitura' },    // cada volume passa pelo leitor; a leitura vai ao Gerenciador
  { inicio: 8.0, duracao: 4.0, acao: 'protheus' },   // o Protheus confirma o pedido e a carga entra no caminhão
  { inicio: 12.0, duracao: 3.3, acao: 'bloqueio' },  // um volume de outro pedido trava a cancela
  { inicio: 15.3, duracao: 0.7, acao: 'reinicio' }   // tudo volta ao começo
];

const PEDIDO = '4521', OUTRO = '4533';
const YE = .56;                                 // topo dos roletes (coordenadas de W)
const Z_INI = 4.5, Z_ETQ = 3.0, Z_FIM = -2.75;  // começo da esteira, etiquetadora e fim
// volumes: tamanho e chaves [t, z]; chega = instante em que para na etiquetadora;
// le = instante em que para no leitor; conf = confirmação do Protheus
const VOLS = [
  { tam: [.62, .44, .58], chega: .7, le: 4.45, conf: 8.2,
    k: [[.15, Z_INI], [.7, Z_ETQ], [1.35, Z_ETQ], [2.0, .8], [4.15, .8], [4.45, 0], [5.05, 0], [5.65, -1.95], [8.5, -1.95], [9.0, Z_FIM], [9.6, -5.2]] },
  { tam: [.58, .5, .58], chega: 1.7, le: 5.6, conf: 8.8,
    k: [[1.15, Z_INI], [1.7, Z_ETQ], [2.35, Z_ETQ], [2.9, 1.55], [4.15, 1.55], [4.5, .8], [5.3, .8], [5.6, 0], [6.2, 0], [6.75, -1.25], [9.1, -1.25], [9.65, Z_FIM], [10.25, -4.55]] },
  { tam: [.66, .4, .58], chega: 2.7, le: 6.8, conf: 9.4,
    k: [[2.15, Z_INI], [2.7, Z_ETQ], [3.35, Z_ETQ], [3.85, 2.3], [4.15, 2.3], [4.55, 1.55], [5.3, 1.55], [5.7, .8], [6.5, .8], [6.8, 0], [7.4, 0], [7.9, -.55], [9.7, -.55], [10.35, Z_FIM], [10.95, -3.9]] },
  { tam: [.6, .46, .58], chega: 10.55, le: 12.15, errado: true,
    k: [[10.0, Z_INI], [10.55, Z_ETQ], [11.25, Z_ETQ], [12.15, 0]] }
];
const ERR = 3;
const T_FECHA = 13.25;                          // a cancela começa a descer

// posição z do volume no instante t: suaviza cada trecho entre duas chaves
function zEm(K, t) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) {
    const [a, za] = K[i - 1], [b, zb] = K[i];
    return lerp(za, zb, ss((t - a) / (b - a)));
  }
  return K[K.length - 1][1];
}

export async function build({ textos, lang }) {
  let T = textos, L = lang;
  const scene = new THREE.Scene();
  const encaram = [];
  const az = AZ;
  const Y = new THREE.Vector3(0, 1, 0);

  scene.add(chao(80, .3));
  const Y0 = .14;
  const plats = [];
  const plat = (x0, x1, z0, z1) => {
    const m = mesh(rbox(x1 - x0, Y0, z1 - z0, .06), mat(COR.piso2, { roughness: .95 }));
    m.position.set((x0 + x1) / 2, Y0 / 2, (z0 + z1) / 2); scene.add(m); plats.push(m);
  };
  plat(-1.95, 1.95, -3.05, 5.3);     // doca: esteira, etiquetadora e leitor
  plat(1.95, 4.55, -1.05, 3.55);     // sistemas: Protheus e Gerenciador
  const W = new THREE.Group(); W.position.y = Y0; scene.add(W);

  // ---------- esteira de roletes ----------
  const EL = Z_INI + .3, EZ = (Z_INI + .3 + Z_FIM - .05) / 2, comp = Z_INI + .3 - (Z_FIM - .05);
  const aco = mat(COR.aco, { metalness: .3, roughness: .45 });
  const prata = mat(COR.prata, { metalness: .3, roughness: .45 });
  for (const sd of [-1, 1]) {
    const tr = mesh(rbox(.06, .12, comp, .025), prata); tr.position.set(sd * .4, YE - .04, EZ); W.add(tr);
  }
  for (let z = Z_FIM + .25; z < EL; z += 1.4) for (const sd of [-1, 1]) {
    const p = mesh(rbox(.06, YE - .08, .06, .02), aco); p.position.set(sd * .36, (YE - .08) / 2, z); W.add(p);
  }
  const nRol = Math.floor(comp / .25);
  const rolos = new THREE.InstancedMesh(new THREE.CylinderGeometry(.045, .045, .74, 10), mat(COR.aco, { metalness: .4, roughness: .35 }), nRol);
  const M4 = new THREE.Matrix4(), qR = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  for (let i = 0; i < nRol; i++) {
    M4.compose(new THREE.Vector3(0, YE - .045, EL - .12 - i * .25), qR, new THREE.Vector3(1, 1, 1));
    rolos.setMatrixAt(i, M4);
  }
  rolos.castShadow = true; rolos.receiveShadow = true;
  W.add(rolos);
  // chapa entre a esteira e o caminhão
  const chapa = mesh(rbox(.9, .04, .7, .015), aco); chapa.position.set(0, YE - .02, -3.05); W.add(chapa);

  // ---------- etiquetadora e operário ----------
  const etq = new THREE.Group(); etq.position.set(1.1, 0, 3.55); W.add(etq);
  const mesa = mesh(rbox(.7, .5, .7, .03), mat(COR.marinho, { roughness: .8 })); mesa.position.y = .25; etq.add(mesa);
  const impr = mesh(rbox(.56, .34, .5, .06), mat(COR.marinho2, { roughness: .55 })); impr.position.y = .67; etq.add(impr);
  const fendaI = mesh(rbox(.03, .05, .3, .01), mat('#0A1220'), false); fendaI.position.set(-.28, .6, 0); etq.add(fendaI);
  const rolo = mesh(new THREE.CylinderGeometry(.11, .11, .3, 16), mat(COR.papel, { roughness: .7 })); rolo.rotation.x = Math.PI / 2; rolo.position.set(.05, .92, 0); etq.add(rolo);
  const ledI = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), matU('#223047', { emissive: COR.ouro2, emissiveIntensity: 0 })); ledI.position.set(-.1, .76, .251); etq.add(ledI);
  const SAIDA = new THREE.Vector3(.78, .64, 3.55);       // fenda da etiquetadora, em W
  const operario = Worker({ variante: 'operario' });
  operario.position.set(-1.15, 0, 3.3); operario.rotation.y = Math.PI / 2; W.add(operario);

  // etiqueta: código de barras e pedido, desenhados em canvas
  const texEtq = (ped, vol) => {
    const tx = textura(256, 168, (c, w, h) => {
      c.fillStyle = COR.papel; rr(c, 3, 3, w - 6, h - 6, 10); c.fill();
      c.fillStyle = '#1D2F4D';
      let s = ped.length * 13 + +vol[0];
      for (let x = 22; x < w - 22;) { s = (s * 16807) % 2147483647; const bw = 2 + (s % 3) * 2; c.fillRect(x, 20, bw, 78); x += bw + 3 + (s >> 3) % 3 * 2; }
      linha(c, ped, 22, 128, w * .55, 34, 600, '#1D2F4D');
      linha(c, vol, w - 22, 128, w * .32, 34, 600, '#1D2F4D', 'right');
    });
    tx.desenha();
    return tx;
  };

  // ---------- volumes ----------
  const caixas = VOLS.map((v, i) => {
    const [w, h, d] = v.tam, g = new THREE.Group();
    const m = matU(COR.mostarda, { roughness: .92, emissive: COR.erro, emissiveIntensity: 0 });
    const corpo = mesh(rbox(w, h, d, .035), m); corpo.position.y = h / 2; g.add(corpo);
    const fita = mesh(rbox(w + .01, .012, .1, .004), mat('#D7C28F', { roughness: .8 }), false); fita.position.y = h + .002; g.add(fita);
    const tex = texEtq(v.errado ? OUTRO : PEDIDO, v.errado ? '1/1' : `${i + 1}/3`);
    const et = placaTex(.34, .22, tex); et.rotation.y = Math.PI / 2; et.position.set(w / 2 + .004, h * .52, 0); g.add(et);
    g.et = et; g.m = m; g.v = v; g.tex = tex;
    W.add(g);
    return g;
  });
  // a etiqueta em voo, da etiquetadora até a lateral do volume
  const voo = placaTex(.34, .22, caixas[0].tex); voo.rotation.y = Math.PI / 2; W.add(voo);
  const tEtq = rotulo({ texto: T.etiqueta }); W.add(tEtq);

  // ---------- leitor: pórtico com cortina de luz ----------
  const portal = new THREE.Group(); W.add(portal);
  for (const sd of [-1, 1]) { const p = mesh(rbox(.1, 1.62, .14, .03), prata); p.position.set(sd * .58, .81, 0); portal.add(p); }
  const trave = mesh(rbox(1.3, .12, .2, .04), prata); trave.position.y = 1.62; portal.add(trave);
  const cabeca = mesh(rbox(.36, .16, .26, .05), mat(COR.marinho2, { roughness: .5 })); cabeca.position.y = 1.48; portal.add(cabeca);
  const lenteM = matU('#2A3A55', { emissive: COR.ouro2, emissiveIntensity: .25, roughness: .3 });
  const lente = mesh(rbox(.2, .03, .12, .01), lenteM, false); lente.position.y = 1.39; portal.add(lente);
  const cortinaM = halo(COR.ouro2, 0);
  const cortina = new THREE.Mesh(new THREE.PlaneGeometry(1.04, .88), cortinaM);
  cortina.position.set(0, YE + .44, 0); cortina.renderOrder = 7; portal.add(cortina);
  const varreM = brilho(COR.ouro2, { transparent: true, opacity: 0, depthWrite: false });
  const varre = new THREE.Mesh(new THREE.PlaneGeometry(.36, .018), varreM); varre.rotation.y = Math.PI / 2; W.add(varre);
  const tLeit = rotulo({ texto: T.leitor }); tLeit.position.set(0, 2.02, 0); W.add(tLeit);

  // ---------- Protheus e Gerenciador ----------
  const protheus = DatabaseCylinder({ raio: .66, altura: 1.35, cor: COR.marinho2, rotulo: T.protheus, sub: `${T.pedidoVenda} ${PEDIDO}`, rotuloEm: 'faixa' });
  protheus.position.set(2.75, 0, 2.55); W.add(protheus);

  const COR_ST = { pendente: COR.cinza, lido: COR.ouro2, conferido: COR.ok, fora: COR.erro };
  const desenhaTela = (c, Wd, H, e) => {
    if (!e) return;
    const x0 = 26, lw = Wd - 52;
    linha(c, T.gerenciador, x0, 32, lw * .7, 19, 500, COR.ouro2);
    linha(c, `${T.pedidoVenda} ${PEDIDO}`, x0, 64, lw * .8, 28, 600, COR.marfim);
    c.fillStyle = 'rgba(236,232,225,.14)'; c.fillRect(x0, 88, lw, 2);
    const rh = 50, gap = 8;
    let y = 100;
    const linhas = [0, 1, 2].map(i => [`${T.volume} ${i + 1}/3`, T.produto, e.st[i]]);
    if (e.err > .01) linhas.push([`${T.volume} 1/1`, `${T.pedido} ${OUTRO}`, 'fora']);
    linhas.forEach(([a, b, st], i) => {
      const novo = i === 3;
      c.save();
      if (novo) { c.beginPath(); c.rect(0, y - 4, Wd, (rh + 8) * e.err); c.clip(); }
      c.fillStyle = novo ? 'rgba(224,87,74,.16)' : st === 'conferido' ? 'rgba(95,191,138,.10)' : 'rgba(236,232,225,.06)';
      rr(c, x0, y, lw, rh, 8); c.fill();
      if (novo) { c.strokeStyle = 'rgba(224,87,74,.7)'; c.lineWidth = 2; rr(c, x0 + 1, y + 1, lw - 2, rh - 2, 7); c.stroke(); }
      const cy = y + rh / 2, txt = T[st === 'fora' ? 'foraDoPedido' : st];
      const ponto = COR_ST[st];
      c.fillStyle = ponto; c.beginPath(); c.arc(x0 + lw - 22, cy, 7, 0, Math.PI * 2); c.fill();
      linha(c, txt, x0 + lw - 38, cy, lw * .34, 18, 500, ponto, 'right');
      linha(c, a, x0 + 16, cy, lw * .22, 19, 600, COR.marfim);
      linha(c, b, x0 + 16 + lw * .23, cy, lw * .36, 18, 400, COR.osso);
      c.restore();
      y += (rh + gap) * (novo ? e.err : 1);
    });
    const rod = e.bloq ? [T.bloqueada, COR.erro] : e.n === 3 ? [T.cargaOk, COR.ok] : [T.conferidos.replace('{n}', e.n), COR.prata];
    linha(c, rod[0], x0, H - 30, lw, 22, 600, rod[1]);
  };
  const mon = Monitor({ w: 1.9, h: 1.2, altura: .5, px: 640, desenho: desenhaTela });
  mon.position.set(3.35, 0, .2); mon.rotation.y = az; W.add(mon);
  const tMon = rotulo({ texto: T.gerenciador, sub: '', subSec: true }); tMon.position.set(3.35, 2.05, .2); W.add(tMon);

  // dados: tubo do leitor ao Gerenciador; cabos do Protheus ao Gerenciador e do Gerenciador à cancela
  const tubo = DataTube([[0, 1.7, 0], [.25, 2.3, .05], [1.3, 2.6, .15], [2.55, 2.45, .2], [3.2, 2.05, .12], [3.3, 1.82, .06]],
    { raio: .11, carga: 'particula', qtd: 7, velocidade: .9, opacidade: .22 });
  W.add(tubo);
  const caboDe = pts => {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
    W.add(mesh(new THREE.TubeGeometry(cv, 48, .032, 6), mat('#0A1220', { roughness: .6 }), false));
    return cv;
  };
  const cProt = caboDe([[2.75, .03, 1.9], [2.95, .03, 1.2], [3.2, .03, .55], [3.35, .04, .32]]);
  const cGate = caboDe([[3.1, .03, .0], [2.2, .03, -.9], [1.3, .03, -1.9], [.78, .04, -2.35]]);
  const pulso = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), brilho(COR.ouro2));
  const pulsoH = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), halo(COR.ouro2, .3));
  W.add(pulso, pulsoH);

  // ---------- cancela ----------
  const poste = mesh(rbox(.16, .95, .16, .04), mat(COR.marinho2, { roughness: .6 })); poste.position.set(.72, .475, -2.45); W.add(poste);
  const lampM = matU('#23304A', { emissive: COR.ok, emissiveIntensity: 1.2, roughness: .4 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.075, 14, 10), lampM); lamp.position.set(.72, 1.02, -2.45); W.add(lamp);
  const braco = new THREE.Group(); braco.position.set(.72, .86, -2.45); W.add(braco);
  for (let i = 0; i < 5; i++) {
    const s = mesh(rbox(.28, .07, .07, .02), mat(i % 2 ? COR.erro : COR.marfim, { roughness: .6 }));
    s.position.x = -.16 - i * .285; braco.add(s);
  }
  const xBloq = StatusBadge('erro', { raio: .17 }); xBloq.position.set(-.05, 1.38, -2.45); W.add(xBloq); encaram.push(xBloq);
  const tBloq = rotulo({ texto: T.bloqueada, tipo: 'erro' }); tBloq.position.set(-.05, 1.62, -2.45); W.add(tBloq);
  const tErr = rotulo({ texto: T.outroPedido, tipo: 'erro', sec: true }); tErr.position.set(0, 2.02, 0); W.add(tErr);

  // ---------- caminhão da carga (em corte, com a traseira aberta para a doca) ----------
  const cam = new THREE.Group(); scene.add(cam);
  const Z0 = -3.3, ZL = 2.6, PISO = Y0 + YE;
  const escuro = mat('#0E1726', { roughness: .8 });
  const parede = mat(COR.marfim, { roughness: .7 });
  const chassi = mesh(rbox(1.4, .2, ZL + 1.35, .05), escuro); chassi.position.set(0, .42, Z0 - (ZL + 1.35) / 2 + .1); cam.add(chassi);
  const pisoC = mesh(rbox(2.0, .1, ZL, .03), mat(COR.osso, { roughness: .85 })); pisoC.position.set(0, PISO - .05, Z0 - ZL / 2); cam.add(pisoC);
  const pE = mesh(rbox(.08, 1.5, ZL, .03), parede); pE.position.set(-.96, PISO + .75, Z0 - ZL / 2); cam.add(pE);
  const pF = mesh(rbox(2.0, 1.5, .08, .03), parede); pF.position.set(0, PISO + .75, Z0 - ZL + .04); cam.add(pF);
  const teto = mesh(rbox(2.04, .08, ZL + .04, .03), parede); teto.position.set(0, PISO + 1.54, Z0 - ZL / 2); cam.add(teto);
  for (const z of [Z0 - .04, Z0 - ZL + .04]) { const c = mesh(rbox(.08, 1.5, .08, .02), parede); c.position.set(.96, PISO + .75, z); cam.add(c); }
  const colE = mesh(rbox(.08, 1.5, .08, .02), parede); colE.position.set(-.96, PISO + .75, Z0 - .04); cam.add(colE);
  const faixa = mesh(rbox(.02, .1, ZL - .1, .01), mat(COR.ouro, { roughness: .5 }), false); faixa.position.set(.97, PISO + 1.36, Z0 - ZL / 2); cam.add(faixa);
  const cab = mesh(rbox(1.8, 1.15, 1.0, .12), parede); cab.position.set(0, .52 + .575, Z0 - ZL - .62); cam.add(cab);
  const janelaC = mesh(rbox(.02, .38, .56, .02), mat('#1A2A44', { roughness: .25 }), false); janelaC.position.set(.91, 1.35, Z0 - ZL - .58); cam.add(janelaC);
  const rodaG = new THREE.CylinderGeometry(.27, .27, .2, 18), pneu = mat('#0A111D', { roughness: .9 });
  for (const z of [Z0 - .45, Z0 - 1.05, Z0 - ZL - .55]) for (const sd of [-1, 1]) {
    const r = mesh(rodaG, pneu); r.rotation.z = Math.PI / 2; r.position.set(sd * .74, .27, z); cam.add(r);
  }
  const tOk = rotulo({ texto: T.cargaOk, tipo: 'ok' }); tOk.position.set(0, PISO + 1.85, Z0 - .9); scene.add(tOk);
  const tCam = rotulo({ texto: T.caminhao, sec: true }); tCam.position.set(0, PISO + 1.85, Z0 - ZL - .1); scene.add(tCam);

  // ---------- enquadramentos ----------
  scene.updateMatrixWorld(true);
  const pontos = (...objs) => {
    const out = [], b = new THREE.Box3();
    for (const o of objs) {
      b.setFromObject(o);
      for (let i = 0; i < 8; i++) out.push(new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
    }
    return out;
  };
  const alto = (x, y, z) => new THREE.Vector3(x, y + Y0, z);
  const geral = pontos(...plats, etq, operario, portal, protheus, mon, poste, cam).concat([alto(0, 2.4, 0), alto(3.35, 2.4, .2)]);
  // capítulo 1: de perto na etiquetadora e no operário; o fundo (portal, caminhão) fica para depois
  const v1 = pontos(etq, operario).concat([alto(-1.95, 0, 5.3), alto(1.95, 0, 5.3), alto(-.75, 1, .9), alto(.75, 1, .9), alto(0, 2, 1.4), alto(0, 1.6, Z_INI)]);
  const v2 = pontos(portal, mon, protheus, etq).concat([alto(0, 2.8, 0), alto(1.3, 2.8, .15)]);
  const v3 = pontos(portal, protheus, mon, poste, cam);

  // ---------- textos ----------
  const tela = { st: ['pendente', 'pendente', 'pendente'], err: 0, n: 0, bloq: false, chave: '' };
  const pinta = () => mon.tex.desenha(tela);
  const textosTodos = () => {
    tEtq.texto(T.etiqueta); tLeit.texto(T.leitor);
    protheus.rotulo.texto(T.protheus, `${T.pedidoVenda} ${PEDIDO}`);
    tMon.texto(T.gerenciador, tela.sub || '');
    tBloq.texto(T.bloqueada); tErr.texto(T.outroPedido); tOk.texto(T.cargaOk); tCam.texto(T.caminhao);
    pinta();
  };
  textosTodos();

  // ---------- animação ----------
  const v = new THREE.Vector3(), cErro = new THREE.Color(COR.erro), cOuro = new THREE.Color(COR.ouro2), cOk = new THREE.Color(COR.ok);

  function update(t) {
    const fim = 1 - ss(sub(t, 15.3, 15.95));           // tudo some no fim do loop e recomeça
    const errLido = t >= VOLS[ERR].le + .3;

    // volumes na esteira e no caminhão
    caixas.forEach((g, i) => {
      const V = g.v, k0 = V.k[0][0];
      const s = saida(sub(t, k0, k0 + .3)) * fim;
      g.visible = t >= k0 && s > .01;
      if (!g.visible) return;
      g.position.set(0, YE, zEm(V.k, t));
      g.scale.setScalar(Math.max(.001, s));
      g.et.visible = t >= V.chega + .48;
      g.m.emissiveIntensity = V.errado && errLido ? .35 + .2 * Math.sin(t * 7) : 0;
    });

    // etiqueta em voo
    let vooOn = false;
    for (const g of caixas) {
      const V = g.v, a = V.chega - .1;
      if (t < a || t > V.chega + .5) continue;
      vooOn = true; voo.material.map = g.tex;
      const alvo = v.set(g.v.tam[0] / 2 + .005, YE + g.v.tam[1] * .52, Z_ETQ);
      if (t < V.chega + .15) { voo.position.copy(SAIDA).setX(SAIDA.x - .1 * ss(sub(t, a, V.chega + .15))); }
      else {
        const k = ease(sub(t, V.chega + .15, V.chega + .48));
        voo.position.copy(SAIDA).setX(SAIDA.x - .1).lerp(alvo, k);
        voo.position.y += Math.sin(Math.PI * k) * .25;
      }
      voo.scale.setScalar(lerp(.4, 1, ss(sub(t, a, V.chega + .2))));
    }
    voo.visible = vooOn && fim > .5;
    ledI.material.emissiveIntensity = vooOn ? 1.8 : .15;
    operario.pose(.35 + (vooOn ? .35 : 0) + .05 * Math.sin(t * 2), .2);
    tEtq.op(janela(t, .55, 3.95, .25) * fim);
    tEtq.position.set(.15, YE + 1.0, Z_ETQ);

    // leitura: a cortina de luz acende enquanto o volume está no leitor
    let luz = 0, cor = cOuro, zl = 0, hl = .4;
    caixas.forEach(g => {
      const V = g.v, j = janela(t, V.le, V.le + .58, .1);
      if (j > luz) { luz = j; zl = g.position.z; hl = V.tam[1]; cor = V.errado && t > V.le + .3 ? cErro : cOuro; }
    });
    // a cancela fechada deixa o leitor vermelho até o fim
    if (t > VOLS[ERR].le + .3) { luz = Math.max(luz, .55 * fim); cor = cErro; }
    cortinaM.color.copy(cor); cortinaM.opacity = .2 * luz;
    lenteM.emissive.copy(cor); lenteM.emissiveIntensity = .25 + 1.6 * luz;
    varre.visible = luz > .02;
    if (varre.visible) {
      const fase = (t * 2.2) % 1;
      varre.position.set(.33, YE + .1 + fase * (hl - .2), zl);
      varreM.color.copy(cor); varreM.opacity = .9 * luz;
    }
    tLeit.op(janela(t, 4.0, 7.95, .25) * fim);

    // fluxo do leitor ao Gerenciador a cada leitura
    let fl = 0;
    VOLS.forEach(V => { fl = Math.max(fl, janela(t, V.le + .25, V.le + .9, .12)); });
    tubo.fluxo(fl * fim);
    tubo.update(t);

    // estado da tela do Gerenciador
    const st = VOLS.slice(0, 3).map(V => t >= V.conf ? 'conferido' : t >= V.le + .8 ? 'lido' : 'pendente');
    const err = ease(sub(t, VOLS[ERR].le + .75, VOLS[ERR].le + 1.1));
    const n = st.filter(x => x === 'conferido').length;
    const bloq = t >= VOLS[ERR].le + 1.0;
    const reset = t >= 15.6;
    const e = reset ? { st: ['pendente', 'pendente', 'pendente'], err: 0, n: 0, bloq: false } : { st, err: Math.round(err * 12) / 12, n, bloq };
    const chave = e.st.join() + e.err + e.n + e.bloq;
    if (chave !== tela.chave) {
      Object.assign(tela, e, { chave });
      tela.sub = e.bloq ? T.bloqueada : e.n === 3 ? T.cargaOk : T.conferidos.replace('{n}', e.n);
      pinta();
      tMon.texto(T.gerenciador, tela.sub);
      tMon.tipo(e.bloq ? 'erro' : e.n === 3 ? 'ok' : '');
    }

    // Protheus: acende quando confirma um volume ou quando recusa o volume de outro pedido
    let kb = 0;
    VOLS.forEach(V => { if (V.conf) kb = Math.max(kb, janela(t, V.conf - .5, V.conf + .05, .1)); });
    kb = Math.max(kb, janela(t, VOLS[ERR].le + .45, VOLS[ERR].le + 1.0, .1));
    protheus.todas(kb * fim);
    protheus.ocioso(t, .7);

    // pulsos nos cabos: Protheus → Gerenciador (confirmação) e Gerenciador → cancela (bloqueio)
    pulso.visible = pulsoH.visible = false;
    for (const V of VOLS) {
      const a = V.errado ? V.le + .45 : V.conf - .42, k = sub(t, a, a + .4);
      if (k > 0 && k < 1) { cProt.getPointAt(k, pulso.position); pulso.visible = true; pulso.material.color.copy(V.errado ? cErro : cOk); }
    }
    const kg = sub(t, VOLS[ERR].le + 1.0, T_FECHA);
    if (kg > 0 && kg < 1) { cGate.getPointAt(kg, pulso.position); pulso.visible = true; pulso.material.color.copy(cErro); }
    if (pulso.visible) { pulso.position.y += .06; pulsoH.position.copy(pulso.position); pulsoH.visible = true; pulsoH.material.color.copy(pulso.material.color); }

    // cancela: aberta (para cima) até o volume errado; desce e fica vermelha
    const fecha = ease(sub(t, T_FECHA, T_FECHA + .45)) * fim;
    braco.rotation.z = -Math.PI / 2 * (1 - fecha);
    lampM.emissive.copy(cOk).lerp(cErro, ss(fecha * 2));
    xBloq.mostra(sub(t, T_FECHA + .35, T_FECHA + .7) * fim);
    if (xBloq.visible) xBloq.scale.multiplyScalar(1 + .05 * Math.sin(t * 6.5));
    tBloq.op(ss(sub(t, T_FECHA + .45, T_FECHA + .75)) * fim);
    tErr.op(ss(sub(t, VOLS[ERR].le + .5, VOLS[ERR].le + .8)) * fim);
    tOk.op(janela(t, 10.95, 12.95, .25) * fim);
    tCam.op(janela(t, 8.4, 12.95, .3) * fim);

    // câmera: aproxima o trecho de cada capítulo e abre no bloqueio
    const k1 = ss(sub(t, 3.55, 4.6)), k2 = ss(sub(t, 7.55, 8.6)), k3 = ss(sub(t, 11.55, 12.6)), k4 = ss(sub(t, 15.3, 16));
    inst.vista = k4 > 0 ? ['geral', 'v1', k4] : k3 > 0 ? ['v3', 'geral', k3] : k2 > 0 ? ['v2', 'v3', k2] : k1 > 0 ? ['v1', 'v2', k1] : ['v1', 'v1', 0];
  }

  const inst = {
    scene, encaram,
    vistas: { geral, v1, v2, v3 },
    sombra: geral,
    vista: ['v1', 'v1', 0],
    update,
    lang(l, tx) { L = l; T = tx; tela.chave = ''; textosTodos(); }
  };
  return inst;
}
