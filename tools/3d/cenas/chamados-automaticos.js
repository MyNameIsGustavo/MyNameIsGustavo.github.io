// Chamados automáticos: um item sem cadastro vira chamado sozinho.
// Três zonas da esquerda para a direita: pedidos, verificação e chamado.
import * as THREE from 'three';
import { COR, AZ, EL, P, vista, mat, matU, mesh, rbox, bloco, chao, rotulo, textura, placaTex, linha, rr, FONTE,
  vidro, brilho, halo, clamp, lerp, ss, sub, ease, saida, janela,
  DatabaseCylinder, Monitor, DataTube, LabelPlate, Worker, StatusBadge
} from '../lib/index.js';

export const DURACAO = 18;
export const FINAL = 15.6;            // quadro mostrado com prefers-reduced-motion
// início de cada capítulo e o quadro que o resume quando a animação está parada
export const CAPITULOS = [
  { inicio: 0, quadro: 2.6 },
  { inicio: 3, quadro: 6.6 },
  { inicio: 7.4, quadro: 10.6 },
  { inicio: 11, quadro: 15.6 }
];
export const TIMELINE = [
  { inicio: 0.0, duracao: 5.8, acao: 'esteira' },      // as caixas avançam, abrem e liberam os itens no Protheus
  { inicio: 3.0, duracao: 5.4, acao: 'inspecao' },     // três itens passam pela lupa, acendem a gaveta e o portal verde
  { inicio: 7.4, duracao: 1.4, acao: 'semCadastro' },  // o quarto item não acha gaveta: alerta âmbar
  { inicio: 8.8, duracao: 1.0, acao: 'zoom' },         // a câmera se aproxima do robô
  { inicio: 9.2, duracao: 1.6, acao: 'ticket' },       // o robô imprime o chamado pela fenda do peito
  { inicio: 11.0, duracao: 2.4, acao: 'tubo' },        // o ticket percorre o tubo até o Oracle
  { inicio: 12.4, duracao: 1.0, acao: 'zoomSai' },     // a câmera volta ao plano geral
  { inicio: 13.4, duracao: 1.4, acao: 'fila' },        // o chamado entra no topo da fila do helpdesk
  { inicio: 17.2, duracao: 0.8, acao: 'reinicio' }     // tudo volta ao começo
];

const CODIGOS = ['AF-SF3-0412', 'AF-PL1-0207', 'AF-MD2-0915', 'AF-PF9-0118'];
const GAVETA = [2, 4, 11];   // gaveta que acende para cada item com cadastro

// subetapas, em frações das ações da timeline
const CX = [0, 1, 2, 3].map(i => { const e = .026 + .164 * i; return { e, c: e + .259, a: e + .311, s: e + .371, v: e + .457 }; });
const IT = [0, 1, 2, 3].map(i => { const a = .231 * i; return { a, s0: a + .065, m: a + .13, ok: a + .223, f: a + .278, po: a + .389, pa: a + .472 }; });

export async function build({ textos, lang }) {
  let T = textos, L = lang;
  const scene = new THREE.Scene();
  const encaram = [];
  const az = AZ, el = EL;
  const DIR = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const DIRH = new THREE.Vector3(Math.sin(az), 0, Math.cos(az));
  const DIREITA = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
  const CIMA = new THREE.Vector3().crossVectors(DIREITA, DIR).multiplyScalar(-1);
  const qCam = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(DIREITA, CIMA, DIR));

  scene.add(chao(80, .3));
  const Y0 = .14;
  const plat = (x0, x1, z0, z1) => {
    const m = mesh(rbox(x1 - x0, Y0, z1 - z0, .06), mat(COR.piso2, { roughness: .95 }));
    m.position.set((x0 + x1) / 2, Y0 / 2, (z0 + z1) / 2); scene.add(m);
  };
  plat(-5.55, .45, 2.05, 5.45);
  plat(-2.95, 1.6, -3.3, 1.95);
  plat(1.95, 4.75, -5.0, .25);
  const W = new THREE.Group(); W.position.y = Y0; scene.add(W);

  // ---------- zona 1: galpão de pedidos, esteira e Protheus ----------
  const galpao = new THREE.Group(); galpao.position.set(-4.4, 0, 4.38); W.add(galpao);
  galpao.add(bloco(1.9, 1.3, 1.8, COR.osso, { roughness: .9 }, .04));
  const telha = mat(COR.marinho2, { roughness: .7 });
  for (const sd of [-1, 1]) {
    const t = mesh(rbox(2.08, .08, 1.1, .03), telha);
    t.position.set(0, 1.3 + .26, sd * .474); t.rotation.x = sd * .5; galpao.add(t);
  }
  const tri = new THREE.Shape(); tri.moveTo(-.9, 0); tri.lineTo(.9, 0); tri.lineTo(0, .48); tri.closePath();
  for (const sd of [-1, 1]) {
    const o = mesh(new THREE.ShapeGeometry(tri), mat(COR.osso, { roughness: .9, side: THREE.DoubleSide }));
    o.position.set(sd * .95, 1.3, 0); o.rotation.y = sd * Math.PI / 2; galpao.add(o);
  }
  const porta = mesh(rbox(.04, .8, .94, .02), mat('#0A1220'), false); porta.position.set(.955, .42, 0); galpao.add(porta);
  for (const z of [-.45, .45]) { const j = mesh(rbox(.36, .26, .03, .02), mat('#16243B'), false); j.position.set(z, .82, .905); galpao.add(j); }
  const placaPed = LabelPlate(T.pedidos, { w: 2.3, h: .46 });
  placaPed.position.set(0, 2.32, 0); placaPed.rotation.y = az; galpao.add(placaPed);
  for (const sd of [-1, 1]) {
    const hs = mesh(new THREE.CylinderGeometry(.03, .03, .5, 8), mat(COR.aco));
    hs.position.copy(new THREE.Vector3(sd * .8, 1.92, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), az).setY(1.92));
    galpao.add(hs);
  }
  const tPed = rotulo({ texto: T.pedidos, cls: 'est', cy: .5 }); tPed.position.set(0, 2.32, 0); galpao.add(tPed);

  // esteira
  const EST_L = 2.0, EST_X = -2.45;
  const est = new THREE.Group(); est.position.set(EST_X, 0, 4.38); W.add(est);
  const texEst = textura(256, 32, c => {
    c.fillStyle = '#24324A'; c.fillRect(0, 0, 256, 32);
    c.fillStyle = '#1A2538'; for (let x = 0; x < 256; x += 32) c.fillRect(x, 0, 12, 32);
  });
  texEst.wrapS = THREE.RepeatWrapping; texEst.repeat.set(12, 1);
  const lona = mesh(new THREE.BoxGeometry(EST_L, .06, .72), new THREE.MeshStandardMaterial({ map: texEst, roughness: .9 }));
  lona.position.y = .53; est.add(lona);
  for (const sd of [-1, 1]) { const tr = mesh(rbox(EST_L + .1, .1, .06, .025), mat(COR.prata, { metalness: .3, roughness: .45 })); tr.position.set(0, .55, sd * .39); est.add(tr); }
  for (const x of [-.8, .8]) for (const z of [-.3, .3]) { const p = mesh(rbox(.07, .5, .07, .02), mat(COR.aco)); p.position.set(x, .25, z); est.add(p); }
  for (const x of [-EST_L / 2, EST_L / 2]) { const r = mesh(new THREE.CylinderGeometry(.07, .07, .74, 16), mat(COR.aco, { metalness: .3 })); r.rotation.x = Math.PI / 2; r.position.set(x, .52, 0); est.add(r); }
  const vEst = 1.63, nEst = Math.round(vEst * DURACAO * 12 / EST_L), vLona = nEst * EST_L / (DURACAO * 12);

  // caixas de papelão com etiqueta do pedido
  const kraft = mat(COR.mostarda, { roughness: .92 });
  const caixas = CX.map((_, i) => {
    const g = new THREE.Group();
    const corpo = mesh(rbox(.62, .42, .56, .035), kraft); corpo.position.y = .21; g.add(corpo);
    const fita = mesh(rbox(.63, .012, .1, .004), mat('#D7C28F', { roughness: .8 }), false); fita.position.y = .424; g.add(fita);
    g.abas = [-1, 1].map(sd => {
      const piv = new THREE.Group(); piv.position.set(0, .42, sd * .28);
      const a = mesh(rbox(.6, .02, .28, .008), kraft); a.position.z = -sd * .14; piv.add(a); g.add(piv); return piv;
    });
    g.tex = textura(256, 120, (c, w, h, txt) => {
      c.fillStyle = COR.papel; rr(c, 4, 4, w - 8, h - 8, 10); c.fill();
      linha(c, txt, w / 2, h * .53, w * .84, 42, 600, '#1D2F4D', 'center');
    });
    const et = placaTex(.42, .2, g.tex); et.position.set(0, .22, .282); g.add(et);
    W.add(g);
    return g;
  });

  const protheus = DatabaseCylinder({ raio: .72, altura: 1.45, cor: COR.marinho2, rotulo: T.protheus, rotuloEm: 'faixa' });
  protheus.position.set(-.6, 0, 2.95); W.add(protheus);

  // ---------- zona 2: bancada de inspeção, robô e cadastro ----------
  const banc = new THREE.Group(); banc.position.set(.6, 0, -.35); W.add(banc);
  const tampo = mesh(rbox(1.0, .1, 4.4, .04), mat(COR.osso, { roughness: .7 })); tampo.position.y = .75; banc.add(tampo);
  const saia = mesh(rbox(.9, .5, 4.2, .04), mat(COR.marinho, { roughness: .8 })); saia.position.y = .42; banc.add(saia);
  for (const z of [-2.0, 2.0]) for (const x of [-.4, .4]) { const p = mesh(rbox(.08, .7, .08, .02), mat(COR.aco)); p.position.set(x, .35, z); banc.add(p); }

  // luminária sobre o ponto de inspeção
  const M = new THREE.Vector3(.6, 1.36, 0);
  const lum = new THREE.Group(); lum.position.set(.6, 2.45, 0); W.add(lum);
  const cupula = mesh(new THREE.CylinderGeometry(.13, .34, .22, 28, 1, true), mat(COR.marinho2, { roughness: .6, side: THREE.DoubleSide }));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.1, 16, 10), brilho('#FFF3DA'));
  lamp.position.y = -.06;
  const fioL = mesh(new THREE.CylinderGeometry(.012, .012, 1.4, 6), mat(COR.aco), false); fioL.position.y = .8;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.62, .95, 36, 1, true), halo('#FFF1D6', .07));
  cone.position.y = -.58; cone.renderOrder = 7;
  lum.add(cupula, lamp, fioL, cone);

  // estante de cadastro com gavetas
  const cad = new THREE.Group(); cad.position.set(-2.25, 0, .35); W.add(cad);
  const caixaV = new THREE.Mesh(rbox(.6, 1.95, 2.0, .04), vidro({ opacity: .13 }));
  caixaV.position.y = .975; caixaV.renderOrder = 3; cad.add(caixaV);
  const fr = mat(COR.prata, { metalness: .35, roughness: .4 });
  for (const x of [-.27, .27]) for (const z of [-.97, .97]) { const p = mesh(rbox(.06, 1.95, .06, .02), fr); p.position.set(x, .975, z); cad.add(p); }
  for (const y of [.03, 1.93]) { const p = mesh(rbox(.62, .05, 2.02, .02), fr); p.position.y = y; cad.add(p); }
  const gavetas = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const gv = mesh(rbox(.09, .46, .42, .03), matU(COR.marinho2, { emissive: COR.ok, emissiveIntensity: 0, roughness: .6 }));
    gv.position.set(.31, .42 + r * .55, -.72 + c * .48);
    const pux = mesh(rbox(.03, .04, .16, .01), fr, false); pux.position.set(.37, .42 + r * .55, -.72 + c * .48);
    cad.add(gv, pux); gavetas.push(gv);
  }
  const tCad = rotulo({ texto: T.cadastro, sec: true }); tCad.position.set(0, 2.25, 0); cad.add(tCad);

  // robô inspetor
  const rob = new THREE.Group(); rob.position.set(-.75, 0, -.05); W.add(rob);
  const marfim = mat('#E7E2D9', { roughness: .55 });
  const base = mesh(new THREE.CylinderGeometry(.42, .46, .22, 32), mat(COR.marinho, { roughness: .7 })); base.position.y = .11; rob.add(base);
  const corpo = mesh(rbox(.72, .85, .7, .14, 4), marfim); corpo.position.y = .22 + .425; rob.add(corpo);
  const fenda = mesh(rbox(.03, .06, .44, .02), mat('#0A1220'), false); fenda.position.set(.36, .82, 0); rob.add(fenda);
  const pesc = mesh(new THREE.CylinderGeometry(.1, .12, .08, 16), mat(COR.aco)); pesc.position.y = 1.1; rob.add(pesc);
  const cab = mesh(rbox(.6, .44, .62, .16, 4), marfim); cab.position.y = 1.35; rob.add(cab);
  const visor = mesh(rbox(.04, .3, .48, .06), mat(COR.marinho, { roughness: .4 }), false); visor.position.set(.29, 1.36, 0); rob.add(visor);
  const olhoM = matU('#EAF2FF', { emissive: '#CFE3FF', emissiveIntensity: 1.3, roughness: .3 });
  const olho = new THREE.Mesh(new THREE.SphereGeometry(.085, 20, 14), olhoM); olho.position.set(.31, 1.37, 0); olho.scale.x = .5; rob.add(olho);
  const olhoH = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), halo('#CFE3FF', .18)); olhoH.position.copy(olho.position); rob.add(olhoH);
  const ant = mesh(new THREE.CylinderGeometry(.015, .015, .22, 6), mat(COR.aco)); ant.position.y = 1.68; rob.add(ant);
  const bola = mesh(new THREE.SphereGeometry(.045, 12, 8), mat(COR.ouro, { roughness: .4, metalness: .3 })); bola.position.y = 1.8; rob.add(bola);
  const ombro = new THREE.Vector3(-.58, .98, .3);   // coordenadas de W
  const braco = mesh(new THREE.CylinderGeometry(.055, .055, 1, 12), marfim); W.add(braco);
  const mao = mesh(new THREE.SphereGeometry(.08, 14, 10), marfim); W.add(mao);
  const juntaO = mesh(new THREE.SphereGeometry(.09, 14, 10), marfim); juntaO.position.copy(ombro); W.add(juntaO);

  // lupa
  const lupa = new THREE.Group(); W.add(lupa); encaram.push(lupa);
  const aro = mesh(new THREE.TorusGeometry(.4, .045, 12, 44), mat(COR.aco, { metalness: .5, roughness: .3 }));
  const lente = new THREE.Mesh(new THREE.CircleGeometry(.39, 40), vidro({ opacity: .06, color: '#DDE9F8' })); lente.renderOrder = 8;
  const lenteH = new THREE.Mesh(new THREE.CircleGeometry(.39, 40), halo('#BFD6F5', 0)); lenteH.renderOrder = 9;
  lupa.add(aro, lente, lenteH);
  const cabo = mesh(new THREE.CylinderGeometry(.04, .05, 1, 12), mat(COR.marinho2, { roughness: .5 })); W.add(cabo);

  // portal verde "Cadastro OK"
  const portal = new THREE.Group(); portal.position.set(.6, .8, -2.1); W.add(portal);
  const verde = matU(COR.ok, { emissive: COR.ok, emissiveIntensity: .25, roughness: .5 });
  for (const sd of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(.07, .07, .45, 14), verde); p.position.set(sd * .62, .225, 0); portal.add(p); }
  const arco = mesh(new THREE.TorusGeometry(.62, .07, 14, 40, Math.PI), verde); arco.position.y = .45; portal.add(arco);
  const placaOk = LabelPlate(T.ok, { w: 1.35, h: .38, fundo: COR.ok, cor: '#0B1424' });
  placaOk.position.set(0, 1.36, 0); placaOk.rotation.y = az; portal.add(placaOk);
  const tOk = rotulo({ texto: T.ok, tipo: 'ok', cls: 'est', cy: .5 }); tOk.position.set(0, 1.36, 0); portal.add(tOk);

  // relógio flutuante: a verificação roda sozinha
  const rel = new THREE.Group(); rel.position.set(-1.95, 3.5, -1.55); W.add(rel); encaram.push(rel);
  const face = mesh(new THREE.CylinderGeometry(.46, .46, .07, 48), mat(COR.marfim, { roughness: .6 })); face.rotation.x = Math.PI / 2; rel.add(face);
  const aroR = mesh(new THREE.TorusGeometry(.47, .045, 10, 48), mat(COR.marinho2, { roughness: .5 })); rel.add(aroR);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, tk = mesh(rbox(.03, i % 3 ? .05 : .09, .02, .006), mat(COR.marinho), false);
    tk.position.set(Math.sin(a) * .36, Math.cos(a) * .36, .04); tk.rotation.z = -a; rel.add(tk);
  }
  const ponteiro = (comp, larg) => {
    const piv = new THREE.Group(); piv.position.z = .05;
    const p = mesh(rbox(larg, comp, .02, .008), mat(COR.marinho), false); p.position.y = comp / 2 - .04; piv.add(p); rel.add(piv); return piv;
  };
  const pMin = ponteiro(.36, .035), pHora = ponteiro(.24, .045);
  const setas = new THREE.Group(); rel.add(setas);
  for (const r0 of [0, Math.PI]) {
    const arc = mesh(new THREE.TorusGeometry(.66, .03, 8, 40, 2.3), brilho(COR.ouro2), false); arc.rotation.z = r0; setas.add(arc);
    const ponta = new THREE.Mesh(new THREE.ConeGeometry(.07, .16, 14), brilho(COR.ouro2));
    const a = r0 + 2.3; ponta.position.set(Math.cos(a) * .66, Math.sin(a) * .66, 0); ponta.rotation.z = a; setas.add(ponta);
  }
  const tRel = rotulo({ texto: T.relogio, sec: true, cx: 0, cy: .5 }); tRel.position.set(.82, 0, 0); rel.add(tRel);

  // fichas dos itens
  const fichaTex = i => textura(480, 316, (c, w, h, cod, desc, cor) => {
    c.fillStyle = COR.papel; rr(c, 6, 6, w - 12, h - 12, 26); c.fill();
    c.fillStyle = cor; rr(c, 6, 6, 30, h - 12, 14); c.fill(); c.fillRect(22, 6, 14, h - 12);
    linha(c, cod, 66, h * .37, w - 100, 52, 600, '#1D2F4D');
    linha(c, desc, 66, h * .66, w - 100, 42, 400, '#4B586C');
  });
  const fichas = CODIGOS.map((cod, i) => {
    const tex = fichaTex(i);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.7, .46), new THREE.MeshStandardMaterial({
      map: tex, transparent: true, roughness: .8, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: .2 }));
    m.castShadow = true; m.tex = tex;
    W.add(m); encaram.push(m);
    return m;
  });
  const auraAmb = new THREE.Mesh(new THREE.PlaneGeometry(.98, .74), halo(COR.alerta, 0)); auraAmb.renderOrder = 7;
  W.add(auraAmb); encaram.push(auraAmb);
  const selos = [0, 1, 2].map(() => { const s = StatusBadge('ok', { raio: .15 }); W.add(s); encaram.push(s); return s; });
  const alerta = StatusBadge('alerta', { raio: .17 }); W.add(alerta); encaram.push(alerta);
  const tSem = rotulo({ texto: T.semCadastro, tipo: 'alerta' }); W.add(tSem);

  // ticket de borda serrilhada
  const TW = .52, TH = .7;
  const forma = new THREE.Shape();
  const dentes = 9, dd = .035;
  forma.moveTo(-TW / 2, -TH / 2);
  for (let i = 0; i < dentes; i++) { const x = -TW / 2 + (i + .5) / dentes * TW; forma.lineTo(x, -TH / 2 + dd); forma.lineTo(-TW / 2 + (i + 1) / dentes * TW, -TH / 2); }
  forma.lineTo(TW / 2, TH / 2);
  for (let i = dentes - 1; i >= 0; i--) { const x = -TW / 2 + (i + .5) / dentes * TW; forma.lineTo(x, TH / 2 - dd); forma.lineTo(-TW / 2 + i / dentes * TW, TH / 2); }
  forma.closePath();
  const tg = new THREE.ShapeGeometry(forma);
  const uv = tg.attributes.uv, pos = tg.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + TW / 2) / TW, (pos.getY(i) + TH / 2) / TH);
  const texTk = textura(312, 420, (c, w, h, tt) => {
    c.fillStyle = COR.papel; c.fillRect(0, 0, w, h);
    c.fillStyle = COR.ouro; c.fillRect(0, 34, w, 10);
    linha(c, tt.titulo, w / 2, 92, w * .86, 36, 600, '#1D2F4D', 'center');
    c.strokeStyle = '#C9C2B4'; c.setLineDash([8, 7]); c.lineWidth = 3; c.beginPath(); c.moveTo(24, 132); c.lineTo(w - 24, 132); c.stroke(); c.setLineDash([]);
    const lin = [[tt.item, CODIGOS[3]], [tt.pedido, '0004'], [tt.dataR, tt.data]];
    lin.forEach(([a, b], k) => {
      linha(c, a, 26, 178 + k * 58, w * .42, 26, 400, '#5A6578');
      linha(c, b, w - 26, 178 + k * 58, w * .52, 28, 600, '#1D2F4D', 'right');
    });
    c.fillStyle = '#1D2F4D';
    for (let x = 30, k = 0; x < w - 30; k++) { const bw = (k * 7 % 5) + 2; c.fillRect(x, h - 74, bw, 40); x += bw + 3 + (k * 3 % 4); }
  });
  const ticket = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: texTk, roughness: .85, side: THREE.DoubleSide, emissive: '#FFFFFF', emissiveMap: texTk, emissiveIntensity: .25 }));
  ticket.castShadow = true; W.add(ticket);
  const tCham = rotulo({ texto: T.chamado, tipo: 'fluxo' }); W.add(tCham);
  const qH = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ'));
  const FENDA = new THREE.Vector3(-.39, .82, -.05);

  // ---------- zona 3: Oracle e helpdesk ----------
  const tubo = DataTube([[0, 2.2, .1], [-.04, 2.95, -.18], [.32, 3.28, -.95], [1.06, 3.38, -1.63], [2.09, 3.2, -1.8], [2.69, 2.95, -1.34], [3.2, 2.15, -.84], [3.25, 1.66, -.8]],
    { raio: .14, carga: 'particula', qtd: 8, velocidade: .32, opacidade: .26 });
  W.add(tubo);
  const funil = mesh(new THREE.CylinderGeometry(.14, .24, .2, 24, 1, true), mat(COR.prata, { metalness: .4, roughness: .35, side: THREE.DoubleSide }));
  funil.position.set(0, 2.12, .1); W.add(funil);

  const oracle = DatabaseCylinder({ variante: 'legado', raio: .78, altura: 1.5, rotulo: T.oracle, sub: T.tabela, rotuloEm: 'faixa' });
  oracle.position.set(3.25, 0, -.8); W.add(oracle);

  const cabo2 = new THREE.CatmullRomCurve3([[3.25, .03, -.8], [3.5, .03, -2.1], [3.05, .03, -3.4], [2.85, .06, -3.8]].map(p => new THREE.Vector3(...p)));
  W.add(mesh(new THREE.TubeGeometry(cabo2, 60, .035, 8), mat('#0A1220', { roughness: .6 }), false));
  const pulso = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 8), brilho(COR.ouro2));
  const pulsoH = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), halo(COR.ouro2, .3));
  W.add(pulso, pulsoH);

  // painel do helpdesk pintado na tela do monitor; kn: entrada do chamado novo no topo da fila, gl: brilho
  const ST = { and: COR.prata, res: '#9ED8B7', auto: COR.ouro2 };
  const desenhaHelp = (c, W, H, kn = 0, gl = 0) => {
    const x0 = 24, lw = W - 48, rh = 58, gap = 10;
    linha(c, T.helpdesk, x0, 40, lw * .6, 25, 600, COR.marfim);
    c.fillStyle = 'rgba(236,232,225,.14)'; c.fillRect(x0, 64, lw, 2);
    const linhas = [['#4822', `${T.semCadastro}: ${CODIGOS[3]}`, T.aberto, 'auto'],
      ['#4821', T.fila[0], T.emAtendimento, 'and'], ['#4820', T.fila[1], T.resolvido, 'res'], ['#4819', T.fila[2], T.resolvido, 'res']];
    let y = 80;
    linhas.forEach(([id, desc, st, cls], i) => {
      const novo = i === 0;
      if (novo && kn < .01) return;
      c.save();
      if (novo) { c.beginPath(); c.rect(0, y - 30, W, rh * kn + 30); c.clip(); c.globalAlpha = kn; }
      if (novo) {
        c.shadowColor = `rgba(220,194,143,${(gl * .5).toFixed(3)})`; c.shadowBlur = gl * 28;
        c.fillStyle = `rgba(220,194,143,${(.07 + gl * .12).toFixed(3)})`;
      } else c.fillStyle = 'rgba(236,232,225,.06)';
      rr(c, x0, y, lw, rh, 8); c.fill();
      c.shadowBlur = 0; c.shadowColor = 'transparent';
      if (novo) { c.strokeStyle = `rgba(220,194,143,${(.2 + gl * .55).toFixed(3)})`; c.lineWidth = 2; rr(c, x0 + 1, y + 1, lw - 2, rh - 2, 7); c.stroke(); }
      const cy = y + rh / 2;
      linha(c, id, x0 + 16, cy, 70, 19, 600, COR.prata);
      c.font = `400 18px ${FONTE}`;
      const sw = Math.min(lw * .42, c.measureText(st).width);
      linha(c, st, x0 + lw - 16, cy, lw * .42, 18, 400, ST[cls], 'right');
      linha(c, desc, x0 + 96, cy, lw - 96 - 16 - sw - 18, 21, 400, novo ? COR.marfim : COR.osso);
      c.restore();
      y += (rh + gap) * (novo ? kn : 1);
    });
  };
  const mon = Monitor({ w: 2.2, h: 1.38, altura: .5, px: 640, desenho: desenhaHelp });
  mon.position.set(2.85, 0, -3.95); mon.rotation.y = az; W.add(mon);
  const tHelp = rotulo({ texto: T.helpdesk, sub: '' }); tHelp.position.set(2.85, 2.06, -3.95); W.add(tHelp);
  const analista = Worker({ variante: 'analista' });
  analista.position.set(4.05, 0, -4.35); analista.rotation.y = -.5; W.add(analista);

  const ultimo = { k: 0, g: 0, auto: false };

  // ---------- textos ----------
  const data = () => { try { return new Intl.DateTimeFormat(L, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date()); } catch (e) { return new Date().toLocaleDateString(); } };
  const textosTodos = () => {
    placaPed.texto(T.pedidos); placaOk.texto(T.ok);
    tPed.texto(T.pedidos); tOk.texto(T.ok);
    caixas.forEach((g, i) => g.tex.desenha(`${T.pedido} 000${i + 1}`));
    fichas.forEach((f, i) => f.tex.desenha(CODIGOS[i], T.itens[i], COR.ouro));
    texTk.desenha({ titulo: T.chamado, item: T.item, pedido: T.pedido, dataR: '', data: data() });
    protheus.rotulo.texto(T.protheus); oracle.rotulo.texto(T.oracle, T.tabela);
    tCad.texto(T.cadastro); tRel.texto(T.relogio); tSem.texto(T.semCadastro); tCham.texto(T.chamado);
    mon.tex.desenha(ultimo.k, ultimo.g);
    tHelp.texto(T.helpdesk, ultimo.auto ? T.aberto : '');
  };
  textosTodos();

  // ---------- animação ----------
  const v = new THREE.Vector3(), v2 = new THREE.Vector3();
  const B0 = new THREE.Vector3(-1.75, .8, 4.38), B = new THREE.Vector3(-1.75, 1.5, 4.38);
  const DBT = new THREE.Vector3(-.6, 1.4, 2.95), S0 = new THREE.Vector3(.6, 1.36, 1.45);
  const PO = new THREE.Vector3(.6, 1.36, -2.1), FIM = new THREE.Vector3(.6, 1.36, -2.95);
  const arcoV = (a, b, k, h, out) => out.copy(a).lerp(b, k).setY(lerp(a.y, b.y, k) + Math.sin(Math.PI * k) * h);
  const cBase = new THREE.Color('#CFE3FF'), cOk = new THREE.Color(COR.ok), cAmb = new THREE.Color(COR.alerta);
  const cGold = new THREE.Color(COR.ouro2);
  const Y = new THREE.Vector3(0, 1, 0);
  const segmento = (m, a, b) => {
    v2.subVectors(b, a); const len = v2.length();
    m.position.copy(a).addScaledVector(v2, .5);
    m.quaternion.setFromUnitVectors(Y, v2.normalize()); m.scale.set(1, len, 1);
  };

  function update(t, p, palco) {
    const pe = p.esteira, pi = p.inspecao, ps = p.semCadastro, pt = p.ticket, pu = p.tubo, pf = p.fila;
    const fim = 1 - ss(p.reinicio);

    texEst.offset.x = -(t * vLona * 12 / EST_L) % 1;

    // caixas
    caixas.forEach((g, i) => {
      const c = CX[i];
      const some = ss(sub(pe, c.v - .05, c.v + .015));
      g.visible = pe >= c.e && some < .999;
      if (!g.visible) return;
      g.position.set(lerp(-4.2, -1.75, sub(pe, c.e, c.c)), .56, 4.38);
      const ab = ss(sub(pe, c.c, c.a)) * 2.0;
      g.abas[0].rotation.x = -ab; g.abas[1].rotation.x = ab;
      g.scale.set(1 - .3 * some, 1 - some, 1 - .3 * some);
    });

    // banco Protheus: acende quando um item entra ou sai
    let kb = 0;
    CX.forEach(c => { kb = Math.max(kb, janela(pe, c.v - .04, c.v + .03, .02)); });
    IT.forEach(it => { kb = Math.max(kb, janela(pi, it.a - .01, it.a + .05, .02)); });
    protheus.todas(kb);
    protheus.ocioso(t, .7);

    // fichas
    let insp = 0, verdeOlho = 0;
    const gv = new Array(12).fill(0), varre = new Array(12).fill(0);
    selos.forEach(sb => sb.mostra(0));
    fichas.forEach((f, i) => {
      const c = CX[i], it = IT[i];
      let s = 1, op = 1, vis = true;
      if (pe < c.a) vis = false;
      else if (pe < c.s) { const k = saida(sub(pe, c.a, c.s)); v.copy(B0).lerp(B, k); s = .3 + .7 * k; }
      else if (pe < c.v) { const k = ease(sub(pe, c.s, c.v)); arcoV(B, DBT, k, .9, v); s = 1 - .9 * ss(sub(k, .6, 1)); }
      else if (pi < it.a) vis = false;
      else if (pi < it.s0) { const k = ease(sub(pi, it.a, it.s0)); arcoV(DBT, S0, k, .8, v); s = .1 + .9 * ss(sub(k, 0, .4)); }
      else if (pi < it.m) { v.copy(S0).lerp(M, ease(sub(pi, it.s0, it.m))); }
      else if (i === 3 || pi < it.f) v.copy(M);
      else if (pi < it.po) v.copy(M).lerp(PO, ease(sub(pi, it.f, it.po)));
      else if (pi < it.pa) { const k = sub(pi, it.po, it.pa); v.copy(PO).lerp(FIM, k); op = 1 - ss(sub(k, .35, 1)); }
      else vis = false;
      if (i === 3) op *= fim;
      f.visible = vis && op > .01;
      if (!f.visible) return;
      if (pi >= it.a) v.y += .03 * Math.sin(t * 2.3 + i * 1.7);
      f.position.copy(v); f.scale.setScalar(s); f.material.opacity = op;
      // inspeção sob a lupa
      if (pi >= it.m - .01 && (i === 3 ? ps < .6 : pi < it.f)) {
        insp = 1;
        const fim2 = i === 3 ? em('semCadastro', .57) : em('inspecao', it.ok);
        const k = clamp((t - em('inspecao', it.m)) / (fim2 - em('inspecao', it.m)));
        const nv = i === 3 ? 12 : 6;
        const idx = Math.min(nv - 1, Math.floor(k * nv));
        if (k < 1) varre[i === 3 ? idx : [0, 7, 9, 5, 10, 1][idx]] = .6;
      }
      if (i < 3) {
        const g = ss(sub(pi, it.ok - .005, it.ok + .03)) * (1 - ss(sub(pi, it.po, it.pa)));
        gv[GAVETA[i]] = Math.max(gv[GAVETA[i]], g);
        verdeOlho = Math.max(verdeOlho, janela(pi, it.ok, it.f + .03, .02));
        const sb = selos[i];
        sb.mostra(sub(pi, it.ok, it.ok + .06) * (1 - ss(sub(pi, it.po + .02, it.pa))));
        sb.position.copy(v).addScaledVector(DIREITA, .5).addScaledVector(Y, .38);
      }
    });
    tOk.op(janela(pi, IT[0].ok - .02, IT[2].pa, .03));
    gavetas.forEach((gd, k) => {
      const g = gv[k], w = varre[k];
      gd.material.emissive.copy(g > 0 ? cOk : cGold);
      gd.material.emissiveIntensity = g * 1.5 + w * .5;
    });

    // item sem cadastro
    const amb = ss(sub(ps, .55, .64)) * fim;
    const f3 = fichas[3];
    auraAmb.visible = amb > .01 && f3.visible;
    if (auraAmb.visible) { auraAmb.position.copy(f3.position).addScaledVector(DIR, -.02); auraAmb.material.opacity = amb * (.25 + .2 * Math.sin(t * 6.5)); }
    alerta.mostra(sub(ps, .57, .68) * fim);
    alerta.position.copy(M).addScaledVector(DIREITA, .5).addScaledVector(Y, .4);
    if (alerta.visible) alerta.scale.multiplyScalar(1 + .06 * Math.sin(t * 6.5));
    tSem.op(Math.max(ss(sub(ps, .62, .8)) * (1 - ss(sub(pt, .2, .32))), ss(sub(pu, .82, 1))) * fim);
    tSem.position.copy(M).addScaledVector(Y, .52);

    // olho do robô
    olhoM.emissive.copy(cBase).lerp(cOk, verdeOlho).lerp(cAmb, amb);
    olhoM.emissiveIntensity = 1.3 + .6 * insp;
    olhoH.material.color.copy(olhoM.emissive); olhoH.material.opacity = .16 + .12 * insp + .1 * amb;

    // lupa e braço
    const lupaT = insp;
    const ergue = ss(sub(pt, 0, .22)) * (1 - ss(sub(pu, .25, .6)));
    v.copy(M).addScaledVector(DIRH, .34).addScaledVector(Y, .04 + .72 * ergue);
    v.addScaledVector(DIREITA, .05 * Math.sin(t * 5.2) * lupaT).addScaledVector(CIMA, .04 * Math.cos(t * 5.2) * lupaT);
    lupa.position.copy(v);
    lenteH.material.opacity = .06 * lupaT + .03;
    cone.material.opacity = .06 + .04 * lupaT;
    v2.subVectors(ombro, v); v2.addScaledVector(DIR, -v2.dot(DIR)).normalize();
    const borda = v.clone().addScaledVector(v2, .42), punho = v.clone().addScaledVector(v2, .72);
    segmento(cabo, borda, punho);
    segmento(braco, ombro, punho);
    mao.position.copy(punho);

    // ticket
    ticket.visible = pt > 0 && pu < 1;
    if (ticket.visible) {
      let s = 1;
      if (pt < .625) {
        const k = saida(sub(pt, 0, .625));
        ticket.position.copy(FENDA).addScaledVector(new THREE.Vector3(1, 0, 0), k * TH - TH / 2);
        ticket.quaternion.copy(qH);
      } else if (pu <= 0) {
        const k = ease(sub(pt, .625, 1));
        v.copy(FENDA).setX(FENDA.x + TH / 2);
        arcoV(v, tubo.ponto(0), k, .25, ticket.position);
        ticket.quaternion.slerpQuaternions(qH, qCam, ss(k));
        s = lerp(1, .55, k);
      } else if (pu < .79) {
        tubo.ponto(ease(sub(pu, 0, .79)), ticket.position);
        ticket.quaternion.copy(qCam); s = .52;
      } else {
        const k = sub(pu, .79, 1);
        tubo.ponto(1, ticket.position).y -= .3 * k;
        ticket.quaternion.copy(qCam); s = .52 * (1 - ss(k));
      }
      ticket.scale.setScalar(Math.max(1e-3, s));
    }
    tCham.op(ss(sub(pt, .32, .48)) * (1 - ss(sub(pu, .1, .22))));
    tCham.position.copy(ticket.position).addScaledVector(Y, .48 * ticket.scale.y + .12);
    tubo.fluxo(janela(t, em('ticket', .7), em('tubo', .9), .3));
    tubo.update(t);

    // Oracle recebe o chamado
    oracle.todas(0);
    for (let l = 0; l < 3; l++) oracle.atividade(2 - l, janela(pu, .8 + l * .05, .96 + l * .02, .025));
    oracle.ocioso(t, .6);

    // pulso no cabo e entrada na fila do helpdesk
    const kp = sub(pf, 0, .36);
    pulso.visible = pulsoH.visible = kp > 0 && kp < 1;
    if (pulso.visible) { cabo2.getPointAt(kp, pulso.position); pulso.position.y += .06; pulsoH.position.copy(pulso.position); }
    const kn = ease(sub(pf, .36, .79)) * fim;
    const fimFila = TIMELINE.find(e => e.acao === 'fila');
    const gl = ss(sub(pf, .36, .6)) * (1 - .75 * ss((t - fimFila.inicio - fimFila.duracao) / 1.6)) * fim;
    // repinta a tela só quando a entrada ou o brilho mudam um passo visível
    const qk = Math.round(kn * 24) / 24, qg = Math.round(gl * 24) / 24;
    if (qk !== ultimo.k || qg !== ultimo.g) { ultimo.k = qk; ultimo.g = qg; mon.tex.desenha(qk, qg); }
    const auto = pf >= .6 && fim > .5;
    if (auto !== ultimo.auto) {
      ultimo.auto = auto;
      tHelp.texto(T.helpdesk, auto ? T.aberto : '');
      tHelp.tipo(auto ? 'fluxo' : '');
    }

    // relógio
    const volta1 = t / DURACAO * Math.PI * 2;
    pMin.rotation.z = -volta1 * 2; pHora.rotation.z = -volta1 * 2 / 12 - .9;
    setas.rotation.z = -t * .45;
    rel.position.y = 3.5 + .05 * Math.sin(t * 1.3);
    analista.pose(.25 + .05 * Math.sin(t * 2), .1);

    const z = ss(p.zoom) * (1 - ss(p.zoomSai));
    // de perto, o Oracle fica no canto do botão de reproduzir e o galpão e o helpdesk saem do quadro:
    // os rótulos deles saem durante o zoom em vez de ficarem cortados na borda
    const longe = 1 - ss(z / .4);
    oracle.rotulo.op(longe); tHelp.op(longe); tPed.op(longe); tRel.op(longe);
    // no palco estreito o rótulo do helpdesk sobe para não encostar no alerta do item sem cadastro,
    // e o do galpão se apoia mais à direita para os textos longos (pt-PT) não passarem da borda
    const estreito = !!(palco && palco.estreito);
    tHelp.position.y = estreito ? 2.5 : 2.06;
    tPed.center.x = estreito ? .36 : .5;
    inst.vista = ['geral', 'robo', z];
  }
  const em = (acao, f) => { const e = TIMELINE.find(x => x.acao === acao); return e.inicio + f * e.duracao; };

  const inst = {
    scene, encaram,
    vistas: {
      geral: vista(-7.85, 6.92, -2.6, 4.16, 0, 4.28),
      robo: vista(-2.7, 2.6, -1.4, 1.6, 0, 3.4)
    },
    sombra: vista(-8.4, 7.4, -3.5, 4.6, 0, 4.2),
    vista: ['geral', 'geral', 0],
    update,
    lang(l, tx) { L = l; T = tx; textosTodos(); }
  };
  return inst;
}
