// Assistente de IA da TI: a equipe pergunta no chat e o assistente responde com os procedimentos da casa.
// Triângulo: base de conhecimento à esquerda, servidor local no alto ao centro (sob uma redoma) e o chat à direita.
import * as THREE from 'three';
import { COR, AZ, P, vista, mat, matU, mesh, rbox, bloco, chao, rotulo, textura, placaTex, linha, rr, FONTE,
  vidro, brilho, halo, clamp, lerp, ss, sub, ease, saida, janela,
  Server, Monitor, DataTube, LabelPlate, Worker
} from '../lib/index.js';

export const CAMERA = { az: AZ, el: .42 };    // ~24°, mais baixa que nas outras cenas: o servidor ganha altura
export const DURACAO = 18;
export const FINAL = 17.0;                    // quadro mostrado com prefers-reduced-motion
// início de cada capítulo e o quadro que o resume quando a animação está parada
export const CAPITULOS = [
  { inicio: 0, quadro: 2.6 },
  { inicio: 4.7, quadro: 6.2 },
  { inicio: 7.7, quadro: 10.3 },
  { inicio: 12.4, quadro: 15.7 }
];
export const TIMELINE = [
  { inicio: 0.0, duracao: 1.5, acao: 'retira' },     // um documento sai da estante
  { inicio: 1.3, duracao: 1.7, acao: 'fatia' },      // passa pela máquina de indexação e sai em blocos de texto
  { inicio: 2.9, duracao: 1.9, acao: 'cristais' },   // os blocos viram cristais e voam até o cofre
  { inicio: 4.7, duracao: 1.7, acao: 'digita' },     // o analista digita a pergunta no chat
  { inicio: 6.4, duracao: 1.5, acao: 'desce' },      // a pergunta vira partícula e desce pelo tubo até o servidor
  { inicio: 7.7, duracao: 0.8, acao: 'pensa' },      // o cérebro acende mais forte
  { inicio: 8.4, duracao: 2.0, acao: 'busca' },      // o feixe de busca varre o cofre e acende três cristais
  { inicio: 10.4, duracao: 2.0, acao: 'junta' },     // os três cristais vão ao servidor e se fundem à pergunta
  { inicio: 12.4, duracao: 1.3, acao: 'sobe' },      // a resposta sobe até o chat
  { inicio: 13.6, duracao: 1.8, acao: 'responde' },  // três passos numerados e dois chips de fonte
  { inicio: 14.7, duracao: 0.9, acao: 'zoom' },      // a câmera se aproxima dos chips
  { inicio: 16.0, duracao: 0.9, acao: 'zoomSai' },   // volta ao plano geral
  { inicio: 17.2, duracao: 0.8, acao: 'reinicio' }   // tudo volta ao começo
];

// um tom por tema, da mesma família fria; o dourado fica só para o fluxo de dados
const TONS = ['#5BA8C9', '#7D8BD9', '#4DB3A2', '#A88CD8', '#7FB7E3'];   // Protheus, Rede e AD, Banco de Dados, Homologação, Suporte
const PROTHEUS = 0, HOMOLOG = 3;
const MADEIRA = '#C8AD82', MADEIRA2 = '#AE9168';
// posições na tela: s anda para a direita, q vem na direção de quem olha
const POS = {
  estante: [-5.45, -1.5], maquina: [-3.45, -1.3], cofre: [-3.9, 2.1],
  busca: [-1.6, .3], pedestal: [0, -2.05], backend: [1.6, .3],
  monitor: [3.75, 1.55], analista: [5.3, 1.95]
};
const FILEIRA = [-2.85, -2.0, -1.15, -.3, .55], ZF = -6.8;   // mesas da equipe ao fundo, ao longo de x
const ROUPAS = ['#34496D', '#4A5A73', '#3E5470', '#56657D', '#2F4462'];

export async function build({ textos, lang }) {
  let T = textos;
  const scene = new THREE.Scene();
  const encaram = [];
  const { az, el } = CAMERA;
  const DIR = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const DIRH = new THREE.Vector3(Math.sin(az), 0, Math.cos(az));
  const DIREITA = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
  const CIMA = new THREE.Vector3().crossVectors(DIREITA, DIR).multiplyScalar(-1);
  const qCam = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(DIREITA, CIMA, DIR));
  const Y = new THREE.Vector3(0, 1, 0);
  let semente = 11;
  const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const at = k => P(POS[k][0], POS[k][1]);

  scene.add(chao(80, .3));
  const Y0 = .14;
  const plat = (x0, x1, z0, z1) => {
    const m = mesh(rbox(x1 - x0, Y0, z1 - z0, .06), mat(COR.piso2, { roughness: .95 }));
    m.position.set((x0 + x1) / 2, Y0 / 2, (z0 + z1) / 2); scene.add(m);
  };
  plat(-5.5, -1.6, .95, 3.3);     // estante e indexação
  plat(-5.5, -.1, 3.3, 6.0);      // cofre
  plat(-2.95, 2.05, -2.95, .3);   // servidor
  plat(-1.5, -.3, .3, 1.95);      // busca
  plat(2.45, 5.6, -3.0, -.25);    // chat
  plat(-3.35, 1.05, -7.75, -6.25); // equipe ao fundo
  const W = new THREE.Group(); W.position.y = Y0; scene.add(W);

  const aco = mat(COR.aco, { metalness: .3, roughness: .45 });
  const prata = mat(COR.prata, { metalness: .4, roughness: .35 });
  const madeira = mat(MADEIRA, { roughness: .78 }), madeira2 = mat(MADEIRA2, { roughness: .82 });

  // ---------- esquerda: estante de procedimentos ----------
  const est = new THREE.Group(); est.position.copy(at('estante')); W.add(est);
  const EC = 1.9, EP = .52, EA = 2.0;   // comprimento (z), profundidade (x) e altura
  for (const sd of [-1, 1]) { const l = mesh(rbox(EP, EA, .06, .02), madeira); l.position.set(0, EA / 2, sd * (EC / 2 - .03)); est.add(l); }
  const costas = mesh(rbox(.04, EA, EC, .012), madeira2); costas.position.set(-EP / 2 + .02, EA / 2, 0); est.add(costas);
  for (const y of [.03, .69, 1.35, 1.97]) { const p = mesh(rbox(EP, .05, EC - .04, .015), madeira); p.position.set(0, y, 0); est.add(p); }
  // pastas dos cinco temas, com a lombada virada para o fluxo
  const desenhaLombada = (c, w, h, txt, cor) => {
    c.fillStyle = cor; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(0, 0, 5, h);
    c.fillStyle = COR.papel; rr(c, 9, 14, w - 18, h - 66, 5); c.fill();
    c.save(); c.translate(w / 2, 14 + (h - 66) / 2); c.rotate(-Math.PI / 2);
    linha(c, txt, 0, 1, h - 84, 24, 600, '#1D2F4D', 'center');
    c.restore();
    c.fillStyle = 'rgba(8,16,28,.45)'; c.beginPath(); c.arc(w / 2, h - 26, 9, 0, 7); c.fill();
  };
  const ZP = i => -EC / 2 + .2 + i * .232;
  const lombadas = TONS.map((cor, i) => {
    const g = new THREE.Group(); g.position.set(.03, .715, ZP(i)); est.add(g);
    const corpo = mesh(rbox(.42, .56, .2, .025), mat(cor, { roughness: .7 })); corpo.position.y = .28; g.add(corpo);
    const tex = textura(64, 256, desenhaLombada);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(.17, .53), new THREE.MeshStandardMaterial({ map: tex, roughness: .75 }));
    face.rotation.y = Math.PI / 2; face.position.set(.212, .28, 0); g.add(face);
    return { tex, cor };
  });
  // manuais e pastas sem tema
  const enche = (y0, z0, z1, alt, cores, esp) => {
    let z = z0, i = 0;
    for (;;) {
      const e = esp[0] + rnd() * (esp[1] - esp[0]), h = alt[0] + rnd() * (alt[1] - alt[0]);
      if (z + e > z1) break;
      const m = mesh(rbox(.36 + rnd() * .08, h, e, .012), mat(cores[i++ % cores.length], { roughness: .78 }));
      m.position.set(.03, y0 + h / 2, z + e / 2); est.add(m);
      z += e + .014;
    }
  };
  enche(.055, -EC / 2 + .08, EC / 2 - .08, [.44, .56], ['#3E5470', '#6B5B4B', '#56657D', '#2F4462', '#7B6A55'], [.16, .24]);
  enche(.715, ZP(4) + .14, EC / 2 - .1, [.4, .5], [COR.osso, '#8E96A4', '#2B4268', '#B9AE9B'], [.06, .1]);
  enche(1.375, -EC / 2 + .1, .3, [.38, .5], ['#B9AE9B', COR.osso, '#2B4268', '#8E96A4', '#6B5B4B'], [.06, .11]);
  const arquivo = mesh(rbox(.4, .28, .5, .03), mat(COR.osso, { roughness: .85 })); arquivo.position.set(.03, 1.375 + .14, .6); est.add(arquivo);
  const tEst = rotulo({ texto: T.estante, sec: true }); tEst.position.set(0, EA + .3, 0); est.add(tEst);

  // ---------- máquina de indexação ----------
  const maq = new THREE.Group(); maq.position.copy(at('maquina')); W.add(maq);
  const MB = .42;   // altura do pedestal da máquina
  maq.add(bloco(1.3, MB, .86, COR.marinho2, { roughness: .7 }, .05));
  const caixaM = new THREE.Mesh(rbox(1.22, .62, .8, .07), vidro({ opacity: .15 }));
  caixaM.position.y = MB + .31; caixaM.renderOrder = 3; maq.add(caixaM);
  for (const x of [-.6, .6]) for (const z of [-.38, .38]) { const p = mesh(rbox(.05, .62, .05, .015), prata); p.position.set(x, MB + .31, z); maq.add(p); }
  for (const y of [MB + .11, MB + .21]) { const r = mesh(new THREE.CylinderGeometry(.045, .045, .64, 14), aco); r.rotation.x = Math.PI / 2; r.position.set(-.4, y, 0); maq.add(r); }
  const lamina = mesh(rbox(.03, .3, .62, .01), prata); lamina.position.set(.05, MB + .42, 0); maq.add(lamina);
  const trilho = mesh(rbox(.1, .05, .7, .015), aco); trilho.position.set(.05, MB + .6, 0); maq.add(trilho);
  const bandeja = mesh(rbox(.46, .025, .46, .01), mat(COR.osso, { roughness: .7 })); bandeja.position.set(.86, MB + .04, 0); bandeja.rotation.z = -.14; maq.add(bandeja);
  const luzM = mesh(rbox(.02, .06, .6, .01), matU('#223047', { emissive: COR.ouro2, emissiveIntensity: 0 }), false); luzM.position.set(.652, MB * .55, 0); maq.add(luzM);
  const placaIdx = LabelPlate(T.indexacao, { w: 1.15, h: .3, haste: .3 }); placaIdx.position.set(0, MB + 1.07, 0); placaIdx.rotation.y = az; maq.add(placaIdx);
  const tIdx = rotulo({ texto: T.indexacao, cls: 'est' }); tIdx.position.set(0, MB + 1.26, 0); maq.add(tIdx);

  // documento e blocos de texto
  const papelM = tex => new THREE.MeshStandardMaterial({ map: tex, roughness: .85, side: THREE.DoubleSide, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: .22 });
  const texDoc = textura(200, 260, (c, w, h) => {
    c.fillStyle = COR.papel; rr(c, 4, 4, w - 8, h - 8, 10); c.fill();
    c.fillStyle = TONS[HOMOLOG]; c.fillRect(4, 22, w - 8, 14);
    c.fillStyle = '#1D2F4D'; c.fillRect(22, 56, w * .6, 12);
    c.fillStyle = '#9AA3B2'; for (let i = 0; i < 8; i++) c.fillRect(22, 88 + i * 20, (w - 44) * (i % 3 === 2 ? .6 : .92), 7);
  });
  texDoc.desenha();
  const doc = new THREE.Mesh(new THREE.PlaneGeometry(.4, .52), papelM(texDoc)); doc.castShadow = true; W.add(doc);
  const texTira = textura(200, 60, (c, w, h) => {
    c.fillStyle = COR.papel; rr(c, 3, 3, w - 6, h - 6, 8); c.fill();
    c.fillStyle = '#9AA3B2'; c.fillRect(16, 18, w * .78, 7); c.fillRect(16, 35, w * .55, 7);
  });
  texTira.desenha();
  const tiraM = papelM(texTira);
  const tiras = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.36, .1), tiraM); m.castShadow = true; W.add(m); return m; });

  // ---------- cofre de vidro com os cristais ----------
  const cof = new THREE.Group(); cof.position.copy(at('cofre')); W.add(cof);
  const CW = 1.7, CH = 1.12, CB = .12;
  cof.add(bloco(CW + .14, CB, CW + .14, COR.marinho2, { roughness: .7 }, .04));
  const vidC = vidro({ opacity: .12 });
  const parede = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, CH, d), vidC); m.position.set(x, CB + CH / 2, z); m.renderOrder = 3; cof.add(m); };
  parede(.02, CW, -CW / 2, 0); parede(.02, CW, CW / 2, 0); parede(CW, .02, 0, -CW / 2); parede(CW, .02, 0, CW / 2);
  for (const x of [-CW / 2, CW / 2]) for (const z of [-CW / 2, CW / 2]) { const p = mesh(rbox(.06, CH, .06, .02), prata); p.position.set(x, CB + CH / 2, z); cof.add(p); }
  for (const [w, d, x, z] of [[CW, .06, 0, -CW / 2], [CW, .06, 0, CW / 2], [.06, CW, -CW / 2, 0], [.06, CW, CW / 2, 0]]) {
    const p = mesh(rbox(w, .06, d, .02), prata); p.position.set(x, CB + CH, z); cof.add(p);
  }
  // porta redonda aberta na face da frente
  const PR = .4, PX = .15, PY = CB + CH / 2;
  const anel = mesh(new THREE.TorusGeometry(PR + .04, .045, 12, 40), prata); anel.position.set(PX, PY, CW / 2 + .02); cof.add(anel);
  const dobra = new THREE.Group(); dobra.position.set(PX - PR - .04, PY, CW / 2 + .05); dobra.rotation.y = -1.95; cof.add(dobra);
  const porta = new THREE.Group(); porta.position.x = PR + .04; dobra.add(porta);
  const disco = mesh(new THREE.CylinderGeometry(PR, PR, .09, 40), mat(COR.aco, { metalness: .5, roughness: .35 })); disco.rotation.x = Math.PI / 2; porta.add(disco);
  const volante = mesh(new THREE.TorusGeometry(.16, .022, 8, 28), prata); volante.position.z = .07; porta.add(volante);
  for (let i = 0; i < 3; i++) { const r = mesh(rbox(.32, .03, .03, .01), prata, false); r.rotation.z = i * Math.PI / 3; r.position.z = .07; porta.add(r); }
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2, b = mesh(new THREE.CylinderGeometry(.026, .026, .05, 10), prata, false);
    b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * (PR - .07), Math.sin(a) * (PR - .07), -.06); porta.add(b);
  }
  // o nome fica embaixo do cofre: em cima passam os cristais que chegam da máquina
  const tCofre = rotulo({ texto: T.cofre, cy: 0 }); tCofre.position.set(CW / 2 + .07, 0, CW / 2 + .07); cof.add(tCofre);

  // cristais em constelações, um tom por tema
  const geoC = new THREE.OctahedronGeometry(.075, 0); geoC.scale(1, 1.5, 1);
  const opC = c => ({ emissive: c, emissiveIntensity: .5, roughness: .35, flatShading: true });
  const CENTROS = [[-.42, .62, -.4], [.4, .4, -.42], [-.44, .32, .36], [.32, .62, .3], [-.02, .22, -.02]];
  const cristais = [];   // { m, base, fase }
  const criaCristal = (tema, p, unico) => {
    const m = mesh(geoC, unico ? matU(TONS[tema], opC(TONS[tema])) : mat(TONS[tema], opC(TONS[tema])));
    m.position.copy(p); m.rotation.y = rnd() * 6; cof.add(m);
    const c = { m, base: p.clone(), fase: rnd() * 6, tema };
    cristais.push(c);
    return c;
  };
  const ligacoes = (pts, ini) => {   // cada ponto se liga ao vizinho mais próximo entre os anteriores
    const v = [];
    for (let i = Math.max(1, ini); i < pts.length; i++) {
      let mj = 0, md = 1e9;
      for (let j = 0; j < i; j++) { const d = pts[i].distanceTo(pts[j]); if (d < md) { md = d; mj = j; } }
      v.push(pts[i].x, pts[i].y, pts[i].z, pts[mj].x, pts[mj].y, pts[mj].z);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    return g;
  };
  const ponto = c0 => { const a = rnd() * Math.PI * 2, r = .07 + rnd() * .15; return new THREE.Vector3(c0[0] + Math.cos(a) * r, CB + c0[1] + (rnd() - .5) * .3, c0[2] + Math.sin(a) * r); };
  let escolhidoProtheus = null;
  const novos = [];   // os quatro cristais do documento novo
  CENTROS.forEach((c0, tema) => {
    const pts = [];
    const n = tema === HOMOLOG ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const p = ponto(c0); pts.push(p);
      const c = criaCristal(tema, p, tema === PROTHEUS && i === 2);
      if (tema === PROTHEUS && i === 2) escolhidoProtheus = c;
    }
    const lin = new THREE.LineSegments(ligacoes(pts, 1), new THREE.LineBasicMaterial({ color: TONS[tema], transparent: true, opacity: .42 }));
    cof.add(lin);
    if (tema === HOMOLOG) {
      for (let i = 0; i < 4; i++) {
        const p = ponto(c0); pts.push(p);
        const c = criaCristal(tema, p, i === 1 || i === 3);
        c.novo = i; novos.push(c);
      }
      const linN = new THREE.LineSegments(ligacoes(pts, 3), new THREE.LineBasicMaterial({ color: TONS[tema], transparent: true, opacity: 0 }));
      cof.add(linN); novos.linhas = linN;
    }
  });
  // os três trechos que a busca encontra: dois do documento novo de homologação e um do Protheus
  const escolhidos = [novos[1], escolhidoProtheus, novos[3]];
  const cOuro = new THREE.Color(COR.ouro2);
  escolhidos.forEach(c => {
    c.cor = new THREE.Color(TONS[c.tema]);
    c.aura = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), halo(COR.ouro2, 0)); c.aura.renderOrder = 6; cof.add(c.aura);
  });
  const clarao = novos.map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), halo(COR.ouro2, 0)); m.renderOrder = 6; W.add(m); return m; });

  // ---------- centro: pedestal, servidor, cérebro e redoma ----------
  const ped = new THREE.Group(); ped.position.copy(at('pedestal')); W.add(ped);
  ped.add(bloco(2.4, .3, 2.4, COR.marinho, { roughness: .7 }, .05));
  const sup = bloco(1.5, .5, 1.5, COR.marinho2, { roughness: .65 }, .05); sup.position.y += .3; ped.add(sup);
  const SH = 1.65;
  const srv = Server({ w: .8, h: SH, d: 1.15, vidro: true, luzes: 5 }); srv.position.y = .8; ped.add(srv);
  const fioM = brilho(COR.ouro2, { transparent: true, opacity: .55 });
  const cerebro = new THREE.Group(); srv.interior.add(cerebro);
  for (const sd of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.TorusKnotGeometry(.1, .0075, 200, 5, 4, 9), fioM);
    k.scale.set(.95, .82, 1.15); k.position.z = sd * .105; k.rotation.set(Math.PI / 2, 0, sd * .3);
    cerebro.add(k);
  }
  const auraC = new THREE.Mesh(new THREE.SphereGeometry(.3, 20, 14), halo(COR.ouro2, .1)); auraC.renderOrder = 6; cerebro.add(auraC);
  // redoma: o modelo roda aqui dentro, sem sair da empresa
  const RD = 1.32, HD = 1.45, perfil = [new THREE.Vector2(RD, 0), new THREE.Vector2(RD, HD)];
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI / 2; perfil.push(new THREE.Vector2(Math.cos(a) * RD, HD + Math.sin(a) * RD)); }
  const domo = new THREE.Mesh(new THREE.LatheGeometry(perfil, 56), vidro({ opacity: .085 }));
  domo.position.y = .3; domo.renderOrder = 9; ped.add(domo);
  const aroD = mesh(new THREE.TorusGeometry(RD, .03, 8, 64), prata, false); aroD.rotation.x = Math.PI / 2; aroD.position.y = .32; ped.add(aroD);
  const topoD = mesh(new THREE.SphereGeometry(.06, 14, 10), prata, false); topoD.position.y = .3 + HD + RD + .03; ped.add(topoD);
  // plaquinhas na frente do pedestal
  const placas = new THREE.Group(); placas.position.set(1.34, 0, 1.34); placas.rotation.y = az; ped.add(placas);
  const placaMod = LabelPlate(T.modelo, { w: 1.85, h: .36 }); placaMod.position.y = .8; placas.add(placaMod);
  const placaNuv = LabelPlate(T.semNuvem, { w: 1.85, h: .32, fundo: COR.marinho2 }); placaNuv.position.y = .43; placas.add(placaNuv);
  for (const sd of [-1, 1]) { const h = mesh(new THREE.CylinderGeometry(.025, .025, .9, 8), aco); h.position.set(sd * .8, .45, -.04); placas.add(h); }
  const tSrv = rotulo({ texto: T.modelo, sub: T.semNuvem, cls: 'est' }); tSrv.position.set(0, .3 + HD + RD + .2, 0); ped.add(tSrv);

  // blocos de serviço embaixo do servidor
  const blocoSrv = k => {
    const g = new THREE.Group(); g.position.copy(at(k)); W.add(g);
    g.add(bloco(.86, .44, .86, COR.marinho2, { roughness: .65 }, .05));
    const tampa = mesh(rbox(.7, .03, .7, .015), mat(COR.marinho, { roughness: .5 }), false); tampa.position.y = .445; g.add(tampa);
    g.leds = [0, 1, 2].map(i => {
      const l = mesh(rbox(.02, .045, .1, .008), matU('#223047', { emissive: i === 2 ? COR.ouro2 : COR.ok, emissiveIntensity: 0 }), false);
      l.position.set(.432, .3, -.2 + i * .15); g.add(l); return l;
    });
    return g;
  };
  const busca = blocoSrv('busca'), backend = blocoSrv('backend');
  const tBusca = rotulo({ texto: T.busca, sec: true, cy: 0 }); tBusca.position.set(.43, 0, .43); busca.add(tBusca);
  const tBack = rotulo({ texto: T.backend, sec: true, cy: 0 }); tBack.position.set(.43, 0, .43); backend.add(tBack);
  const tTrechos = rotulo({ texto: T.trechos, tipo: 'fluxo' }); tTrechos.position.set(0, 1.12, 0); busca.add(tTrechos);
  // holofote da busca, em cima do bloco
  const LB = 3.4;
  const garfo = new THREE.Group(); garfo.position.y = .46; busca.add(garfo);
  garfo.add(mesh(new THREE.CylinderGeometry(.12, .14, .05, 20), aco));
  for (const sd of [-1, 1]) { const p = mesh(rbox(.03, .3, .03, .01), aco); p.position.set(sd * .15, .17, 0); garfo.add(p); }
  const cabeca = new THREE.Group(); cabeca.position.y = .3; garfo.add(cabeca);
  cabeca.add(mesh(new THREE.CylinderGeometry(.13, .1, .26, 22).rotateX(Math.PI / 2), prata));
  const lente = new THREE.Mesh(new THREE.CircleGeometry(.115, 24), brilho('#FFF1D6', { transparent: true, opacity: .25 })); lente.position.z = .132; cabeca.add(lente);
  const geoF = new THREE.ConeGeometry(.62, LB, 36, 1, true); geoF.translate(0, -LB / 2, 0);
  const feixe = new THREE.Mesh(geoF, halo(COR.ouro2, 0)); feixe.material.side = THREE.DoubleSide; feixe.renderOrder = 8; W.add(feixe);

  // ---------- direita: chat ----------
  const quebra = (c, txt, maxW) => {
    const out = []; let l = '';
    for (const p of txt.split(' ')) { const tt = l ? l + ' ' + p : p; if (l && c.measureText(tt).width > maxW) { out.push(l); l = p; } else l = tt; }
    if (l) out.push(l);
    return out;
  };
  const desenhaChat = (c, w, h, e) => {
    if (!e) return;
    const pad = 22;
    c.fillStyle = 'rgba(236,232,225,.05)'; c.fillRect(0, 0, w, 54);
    c.fillStyle = COR.ok; c.beginPath(); c.arc(pad + 7, 27, 7, 0, 7); c.fill();
    linha(c, T.chat, pad + 24, 28, w * .5, 23, 600, COR.marfim);
    linha(c, T.stack, w - pad, 28, w * .34, 17, 400, 'rgba(236,232,225,.4)', 'right');
    c.fillStyle = 'rgba(236,232,225,.12)'; c.fillRect(0, 54, w, 2);
    let y = 72;
    if (e.env > 0) {   // pergunta enviada, à direita
      c.save(); c.globalAlpha = e.env; c.font = `400 21px ${FONTE}`;
      const ls = quebra(c, T.pergunta, w * .6);
      const bw = Math.max(...ls.map(l => c.measureText(l).width)) + 34, bh = ls.length * 28 + 18;
      const x = w - pad - bw, yy = y + (1 - e.env) * 24;
      c.fillStyle = COR.marinho2; rr(c, x, yy, bw, bh, 14); c.fill();
      ls.forEach((l, i) => linha(c, l, x + 17, yy + 23 + i * 28, bw - 30, 21, 400, COR.marfim));
      c.restore();
      y += bh + 14;
    }
    if (e.espera) {   // o assistente está pensando
      c.fillStyle = 'rgba(236,232,225,.07)'; rr(c, pad, y, 86, 42, 14); c.fill();
      for (let i = 0; i < 3; i++) {
        const a = .3 + .7 * Math.max(0, Math.sin((e.fase / 6 - i * .16) * Math.PI * 2));
        c.fillStyle = `rgba(236,232,225,${a.toFixed(2)})`; c.beginPath(); c.arc(pad + 24 + i * 19, y + 21, 5.5, 0, 7); c.fill();
      }
    } else if (e.passos[0] > 0) {   // resposta em três passos
      const bw = w * .82, bh = 3 * 32 + 20;
      c.save(); c.globalAlpha = Math.min(1, e.passos[0] * 2);
      c.fillStyle = 'rgba(236,232,225,.07)'; rr(c, pad, y, bw, bh, 14); c.fill();
      c.restore();
      T.passos.forEach((ps, i) => {
        const a = e.passos[i]; if (a <= 0) return;
        c.save(); c.globalAlpha = a;
        const cy = y + 26 + i * 32;
        c.fillStyle = COR.ouro2; c.beginPath(); c.arc(pad + 24, cy, 11, 0, 7); c.fill();
        linha(c, String(i + 1), pad + 24, cy + 1, 18, 15, 600, '#0B1424', 'center');
        linha(c, ps, pad + 46, cy, bw - 62, 20, 400, COR.marfim);
        c.restore();
      });
      y += bh + 12;
      if (e.chips > 0) {   // as duas fontes citadas
        c.save(); c.globalAlpha = e.chips;
        T.fontes.forEach((f, i) => {
          const cy = y + i * 44 + (1 - e.chips) * 10;
          c.font = `500 19px ${FONTE}`;
          const cw = Math.min(w - 2 * pad, c.measureText(f).width + 64);
          c.fillStyle = `rgba(220,194,143,${(.1 + .12 * e.brilho).toFixed(3)})`; rr(c, pad, cy, cw, 36, 18); c.fill();
          c.strokeStyle = `rgba(220,194,143,${(.5 + .45 * e.brilho).toFixed(3)})`; c.lineWidth = 2; rr(c, pad + 1, cy + 1, cw - 2, 34, 17); c.stroke();
          c.fillStyle = COR.ouro2; rr(c, pad + 16, cy + 8, 14, 20, 2); c.fill();
          c.fillStyle = 'rgba(11,20,36,.55)'; c.fillRect(pad + 19, cy + 14, 8, 2); c.fillRect(pad + 19, cy + 19, 8, 2);
          linha(c, f, pad + 42, cy + 18, cw - 58, 19, 500, COR.ouro2);
        });
        c.restore();
      }
    }
    // campo de digitação
    const fy = h - 62, fw = w - 2 * pad - 58;
    c.fillStyle = 'rgba(236,232,225,.06)'; rr(c, pad, fy, fw, 44, 22); c.fill();
    if (e.n > 0) linha(c, T.pergunta.slice(0, e.n) + (e.cursor ? '|' : ''), pad + 20, fy + 22, fw - 36, 19, 400, COR.marfim);
    else linha(c, T.campo, pad + 20, fy + 22, fw - 36, 19, 400, 'rgba(236,232,225,.38)');
    c.fillStyle = e.envia ? COR.ouro2 : 'rgba(236,232,225,.14)';
    c.beginPath(); c.arc(w - pad - 22, fy + 22, 22, 0, 7); c.fill();
    c.fillStyle = e.envia ? '#0B1424' : 'rgba(236,232,225,.55)';
    c.beginPath(); c.moveTo(w - pad - 29, fy + 12); c.lineTo(w - pad - 11, fy + 22); c.lineTo(w - pad - 29, fy + 32); c.closePath(); c.fill();
  };
  const MW = 2.9, MH = 1.8, MA = .45;
  const mon = Monitor({ w: MW, h: MH, altura: MA, px: 720, desenho: desenhaChat });
  mon.position.copy(at('monitor')); mon.rotation.y = az; W.add(mon);
  // a resposta aparece em cima, à esquerda da tela; o balão da pergunta fica à direita, sobre o analista
  // no celular o balão ocupa o alto da tela, e a resposta vai para baixo do monitor
  const tResp = rotulo({ texto: T.resposta, tipo: 'ok' }); W.add(tResp);
  const RESP = { alto: mon.position.clone().addScaledVector(DIREITA, -.75).setY(MA + MH + .2), baixo: mon.position.clone().addScaledVector(DIRH, .45).addScaledVector(DIREITA, -.85).setY(0) };   // longe do botão do canto
  const ana = Worker({ variante: 'analista' }); ana.position.copy(at('analista'));
  const paraTela = at('monitor').sub(ana.position); ana.rotation.y = Math.atan2(paraTela.x, paraTela.z); W.add(ana);
  const tPerg = rotulo({ texto: T.pergunta, cls: 'balao', cx: .78 }); tPerg.position.copy(ana.position).setY(1.62); W.add(tPerg);
  tPerg.element.style.setProperty('--cola', '78%');

  // ---------- fundo: a equipe de TI com as próprias perguntas ----------
  const desenhaBalao = (c, w, h, txt) => {
    c.fillStyle = COR.papel; rr(c, 4, 4, w - 8, h - 30, 18); c.fill();
    c.beginPath(); c.moveTo(w / 2 - 13, h - 27); c.lineTo(w / 2, h - 5); c.lineTo(w / 2 + 11, h - 27); c.closePath(); c.fill();
    linha(c, txt, w / 2, (h - 26) / 2 + 3, w - 36, 44, 600, '#1D2F4D', 'center');
  };
  const equipe = FILEIRA.map((x, i) => {
    const g = new THREE.Group(); g.position.set(x, 0, ZF); W.add(g);
    const tampo = mesh(rbox(.82, .05, .52, .02), madeira); tampo.position.y = .58; g.add(tampo);
    for (const xx of [-.37, .37]) { const p = mesh(rbox(.04, .56, .44, .015), aco); p.position.set(xx, .28, 0); g.add(p); }
    const m = Monitor({ w: .6, h: .38, altura: .14, px: 64, inclina: 0 }); m.position.set(0, .605, -.04); m.rotation.y = Math.PI; g.add(m);
    const banco = mesh(new THREE.CylinderGeometry(.16, .16, .3, 16), mat(COR.marinho2, { roughness: .7 })); banco.position.set(0, .15, -.62); g.add(banco);
    const p = Worker({ variante: 'analista', cor: ROUPAS[i] }); p.scale.setScalar(.82); p.position.set(0, .3, -.62); g.add(p);
    const tex = textura(360, 128, desenhaBalao);
    const bal = placaTex(1.2, .43, tex); bal.position.set(0, 1.82, -.62); g.add(bal); encaram.push(bal);
    return { p, bal, tex, ini: .6 + i * 3.6 };
  });

  // ---------- tubos ----------
  const pc = at('cofre'), pb = at('busca'), pp = at('pedestal'), pk = at('backend'), pm = at('monitor');
  const via = (a, b, ...ys) => ys.map((y, i) => { const k = i / (ys.length - 1); return new THREE.Vector3(lerp(a.x, b.x, k), y, lerp(a.z, b.z, k)); });
  const opT = { raio: .085, carga: 'particula', qtd: 6, velocidade: .5, opacidade: .22 };
  const tubo3 = DataTube(via(pc.clone().setZ(pc.z - CW / 2 - .04), pb.clone().setZ(pb.z + .47), .55, .4, .3, .25), opT);
  const tubo4 = DataTube(via(pb.clone().setZ(pb.z - .47), pp.clone().setZ(pp.z + .78), .25, .44, .56, .55), opT);
  const tubo2 = DataTube(via(pk.clone().setX(pk.x - .47), pp.clone().setX(pp.x + .78), .25, .44, .56, .55), opT);
  const tubo1 = DataTube(via(pm.clone().addScaledVector(DIRH, -.36), pk.clone().setX(pk.x + .47), .16, .2, .24, .25), opT);
  W.add(tubo1, tubo2, tubo3, tubo4);

  // partículas da pergunta, dos trechos e da resposta
  const particula = (r, rh) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), brilho(COR.ouro2)));
    const h = new THREE.Mesh(new THREE.SphereGeometry(rh, 14, 10), halo(COR.ouro2, .3)); h.renderOrder = 6; g.add(h);
    W.add(g); return g;
  };
  const pergunta = particula(.06, .16), resposta = particula(.085, .22);
  const copias = escolhidos.map(() => {
    const g = new THREE.Group();
    g.add(mesh(geoC, brilho(COR.ouro2), false));
    const h = new THREE.Mesh(new THREE.SphereGeometry(.15, 12, 8), halo(COR.ouro2, .3)); h.renderOrder = 6; g.add(h);
    W.add(g); return g;
  });
  const fusao = new THREE.Mesh(new THREE.SphereGeometry(.3, 18, 12), halo(COR.ouro2, 0)); fusao.renderOrder = 7; W.add(fusao);

  // ---------- pontos de referência ----------
  const CER = pp.clone().setY(.8 + SH / 2).add(new THREE.Vector3(.04, 0, 0));
  const TELA = pm.clone().setY(MA + MH / 2).addScaledVector(DIRH, .06);
  const LAMP = pb.clone().setY(.46 + .3);
  const DOC0 = est.position.clone().add(new THREE.Vector3(.03, .715 + .28, ZP(HOMOLOG)));
  const DOC1 = DOC0.clone().add(new THREE.Vector3(.62, .05, 0));
  const ENT = maq.position.clone().add(new THREE.Vector3(-.74, MB + .16, 0));
  const MEIO = maq.position.clone().add(new THREE.Vector3(.05, MB + .16, 0));
  const SAI = [0, 1, 2, 3].map(i => maq.position.clone().add(new THREE.Vector3(.84, MB + .08 + i * .016, -.16 + i * .1)));
  const ALVO = c => c.base.clone().add(cof.position);
  const qPlano = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const qPag = new THREE.Quaternion();
  const BAIXO = new THREE.Vector3(0, -1, 0), FRENTE = new THREE.Vector3(0, 0, 1);

  const caminho = (...segs) => {
    const tot = segs.reduce((a, s) => a + s.peso, 0);
    return (k, out) => {
      let acc = 0;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i], f = s.peso / tot;
        if (k <= acc + f || i === segs.length - 1) {
          const u = clamp((k - acc) / f);
          return s.tubo ? s.tubo.ponto(s.volta ? 1 - u : u, out) : out.copy(s.de).lerp(s.para, u);
        }
        acc += f;
      }
      return out;
    };
  };
  const rotaPergunta = caminho({ de: TELA, para: tubo1.ponto(0), peso: .14 }, { tubo: tubo1, peso: .5 }, { tubo: tubo2, peso: .2 }, { de: tubo2.ponto(1), para: CER, peso: .16 });
  const rotaResposta = caminho({ de: CER, para: tubo2.ponto(1), peso: .14 }, { tubo: tubo2, volta: true, peso: .18 }, { tubo: tubo1, volta: true, peso: .5 }, { de: tubo1.ponto(0), para: TELA, peso: .16 });
  copias.forEach((g, j) => { g.rota = caminho({ de: ALVO(escolhidos[j]), para: tubo3.ponto(0), peso: .16 }, { tubo: tubo3, peso: .4 }, { tubo: tubo4, peso: .26 }, { de: tubo4.ponto(1), para: CER, peso: .18 }); });

  // ---------- textos ----------
  const ultimo = { chave: '' };
  const estado = { n: 0, cursor: false, envia: false, env: 0, espera: false, fase: 0, passos: [0, 0, 0], chips: 0, brilho: 0 };
  const textosTodos = () => {
    lombadas.forEach((l, i) => l.tex.desenha(T.lombadas[i], l.cor));
    placaIdx.texto(T.indexacao); placaMod.texto(T.modelo); placaNuv.texto(T.semNuvem);
    tEst.texto(T.estante); tIdx.texto(T.indexacao); tSrv.texto(T.modelo, T.semNuvem);
    tCofre.texto(T.cofre); tTrechos.texto(T.trechos);
    tBusca.texto(T.busca); tBack.texto(T.backend);
    tPerg.texto(T.pergunta); tResp.texto(T.resposta);
    equipe.forEach((e, i) => e.tex.desenha(T.perguntas[i]));
    mon.tex.desenha(estado);
  };
  textosTodos();

  // ---------- animação ----------
  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), alvo = new THREE.Vector3();
  const arcoV = (a, b, k, h, out) => out.copy(a).lerp(b, k).setY(lerp(a.y, b.y, k) + Math.sin(Math.PI * k) * h);
  const tl = (acao, f) => { const e = TIMELINE.find(x => x.acao === acao); return e.inicio + f * e.duracao; };
  const fimDesce = tl('desce', 1);
  // momento em que o feixe passa por cada cristal escolhido (fração da varredura)
  const xLocal = escolhidos.map(c => c.base.x);

  function update(t, p, palco) {
    const fim = 1 - ss(p.reinicio);
    // no zoom só o chat fica com rótulo: os do resto da cena sairiam cortados na borda do palco
    const z = ss(p.zoom) * (1 - ss(p.zoomSai)), longe = 1 - ss(z / .4);
    const estreito = !!(palco && palco.estreito);
    for (const r of [tEst, tIdx, tCofre, tSrv, tBusca, tBack]) r.op(longe);

    // documento: sai da pasta, voa até a máquina e entra deitado
    const pr = p.retira, pf = p.fatia;
    doc.visible = pr > 0 && pf < .5;
    if (doc.visible) {
      if (pr < .3) { v.copy(DOC0).lerp(DOC1, saida(sub(pr, 0, .3))); doc.quaternion.copy(qPag); }
      else if (pf <= 0) {
        const k = ease(sub(pr, .3, 1));
        arcoV(DOC1, ENT, k, .75, v);
        if (k < .5) doc.quaternion.slerpQuaternions(qPag, qCam, ss(k * 2)); else doc.quaternion.slerpQuaternions(qCam, qPlano, ss(k * 2 - 1));
      } else { v.copy(ENT).lerp(MEIO, ease(sub(pf, 0, .3))); doc.quaternion.copy(qPlano); }
      doc.position.copy(v);
    }
    const corte = sub(pf, .3, .56);
    lamina.position.y = MB + .42 - (corte > 0 && corte < 1 ? .22 * Math.abs(Math.sin(corte * Math.PI * 4)) : 0);
    luzM.material.emissiveIntensity = 1.6 * janela(pf, .22, .96, .08);
    tiras.forEach((m, i) => {
      const s0 = .56 + i * .09, kMorf = sub(p.cristais, i * .13, i * .13 + .1);
      m.visible = pf >= .5 && kMorf < 1;
      if (!m.visible) return;
      m.position.copy(MEIO).lerp(SAI[i], ease(sub(pf, s0, s0 + .14)));
      m.quaternion.copy(qPlano);
      m.scale.setScalar(Math.max(1e-3, 1 - ss(kMorf)));
    });

    // cristais novos: nascem dos blocos de texto e voam até a constelação de homologação
    novos.forEach((c, i) => {
      const a = i * .13, kN = sub(p.cristais, a, a + .1), kV = ease(sub(p.cristais, a + .08, a + .46));
      const s = ss(kN) * (1 - ss(sub(p.reinicio, i * .1, i * .1 + .5)));
      c.m.visible = s > .01;
      if (c.m.visible) {
        arcoV(SAI[i], ALVO(c), kV, .9, v);
        c.m.position.copy(v).sub(cof.position);
        c.voando = kV < 1;
        c.esc = s * (1 + .6 * (1 - kV));
        c.m.scale.setScalar(c.esc);
      }
      const fl = janela(p.cristais, a, a + .16, .05);
      clarao[i].visible = fl > .01;
      if (clarao[i].visible) { clarao[i].position.copy(SAI[i]); clarao[i].material.opacity = .5 * fl; clarao[i].scale.setScalar(.5 + fl); }
    });
    novos.linhas.material.opacity = .42 * ss(sub(p.cristais, .78, 1)) * fim;

    // todos os cristais flutuam devagar
    for (const c of cristais) {
      if (c.voando && c.novo !== undefined) { c.m.rotation.y += .05; continue; }
      if (c.novo !== undefined && !c.m.visible) continue;
      c.m.position.copy(c.base); c.m.position.y += .025 * Math.sin(t * 1.4 + c.fase);
      c.m.rotation.y = c.fase + t * .5;
    }

    // feixe de busca: varre o cofre de um lado a outro e acende três cristais
    const kb = p.busca, on = janela(kb, .02, .95, .08) * fim;
    const ks = ease(sub(kb, .08, .84));
    alvo.set(pc.x + lerp(-.78, .78, ks), CB + .5, pc.z + .12 * Math.sin(ks * Math.PI * 2));
    v2.subVectors(alvo, LAMP); const dist = v2.length(); v2.normalize();
    feixe.visible = on > .01;
    if (feixe.visible) {
      feixe.position.copy(LAMP).addScaledVector(v2, .13);
      feixe.quaternion.setFromUnitVectors(BAIXO, v2);
      feixe.scale.set(1, (dist + .4) / LB, 1);
      feixe.material.opacity = .13 * on;
    }
    cabeca.quaternion.setFromUnitVectors(FRENTE, v2);
    lente.material.opacity = .25 + .7 * on;
    escolhidos.forEach((c, j) => {
      const kj = (xLocal[j] + .78) / 1.56;
      const lit = ss(sub(ks, kj - .03, kj + .05)) * (kb > 0 ? 1 : 0) * fim;
      c.m.material.emissive.copy(c.cor).lerp(cOuro, lit);
      c.m.material.color.copy(c.cor).lerp(cOuro, lit * .6);
      c.m.material.emissiveIntensity = .5 + 1.1 * lit;
      if (c.m.visible) c.m.scale.setScalar((c.novo !== undefined ? c.esc : 1) * (1 + .35 * lit));
      c.aura.position.copy(c.m.position); c.aura.material.opacity = .3 * lit;
      c.aura.visible = lit > .01;
    });
    tTrechos.op(ss(sub(ks, .9, 1)) * (kb > 0 ? 1 : 0) * fim * longe);

    // pergunta: desce do chat ao servidor e espera girando em volta do cérebro
    const pq = p.desce, pj = p.junta;
    pergunta.visible = pq > 0 && pj < .92;
    if (pergunta.visible) {
      if (pq < 1) rotaPergunta(ease(pq), pergunta.position);
      else {
        const a = t * 2.2, r = .2 * ss((t - fimDesce) / .4);
        pergunta.position.copy(CER).add(v.set(Math.cos(a) * r, Math.sin(a * 1.3) * .05, Math.sin(a) * r));
      }
      const kf = sub(pj, .82, .92); if (kf > 0) pergunta.position.lerp(CER, ss(kf));
      pergunta.scale.setScalar(Math.max(1e-3, ss(sub(pq, 0, .08)) * (1 - ss(kf))));
    }

    // trechos: saem do cofre pelo tubo até o servidor e se fundem à pergunta
    copias.forEach((g, j) => {
      const a = j * .08, k = sub(pj, a, a + .6), kf = sub(pj, .82, .92);
      g.visible = pj > a && pj < .92;
      if (!g.visible) return;
      if (k < 1) g.rota(ease(k), g.position);
      else {
        const ang = t * 2.2 + j * 2.1 + Math.PI, r = .24 * ss(sub(pj, a + .6, a + .7));
        g.position.copy(CER).add(v.set(Math.cos(ang) * r, Math.sin(ang * 1.3 + j) * .06, Math.sin(ang) * r));
      }
      if (kf > 0) g.position.lerp(CER, ss(kf));
      g.scale.setScalar(Math.max(1e-3, ss(sub(pj, a, a + .05)) * (1 - ss(kf))));
      g.rotation.y = t * 3;
    });
    const fz = janela(pj, .84, 1, .06);
    fusao.visible = fz > .01;
    if (fusao.visible) { fusao.position.copy(CER); fusao.material.opacity = .34 * fz; fusao.scale.setScalar(.55 + .65 * fz); }

    // cérebro: pulsa devagar e acende forte enquanto pensa
    const pensa = ss(p.pensa) * (1 - ss(sub(p.sobe, 0, .3)));
    fioM.opacity = Math.min(1, .42 + .13 * Math.sin(t * 2.4) + .45 * pensa + .3 * fz);
    auraC.material.opacity = .07 + .17 * pensa + .3 * fz;
    auraC.scale.setScalar(1 + .12 * Math.sin(t * 3.1) + .4 * fz);
    cerebro.rotation.y = t * .3;
    srv.luzes(t, .55 + .9 * pensa);

    // resposta: do servidor de volta ao chat
    const pa = p.sobe;
    resposta.visible = pa > 0 && pa < 1;
    if (resposta.visible) { rotaResposta(ease(pa), resposta.position); resposta.scale.setScalar(Math.max(1e-3, ss(sub(pa, 0, .1)) * (1 - ss(sub(pa, .92, 1))))); }

    // fluxo nos tubos, no sentido de cada viagem
    const f1a = janela(t, tl('desce', .1), tl('desce', .72), .25), f1b = janela(t, tl('sobe', .28), tl('sobe', .88), .2);
    tubo1.fluxo(Math.max(f1a, f1b), f1b > f1a ? -1 : 1);
    const f2a = janela(t, tl('desce', .66), tl('desce', .92), .12), f2b = janela(t, tl('sobe', .12), tl('sobe', .38), .12);
    tubo2.fluxo(Math.max(f2a, f2b), f2b > f2a ? -1 : 1);
    tubo3.fluxo(janela(t, tl('junta', .06), tl('junta', .56), .2));
    tubo4.fluxo(janela(t, tl('junta', .36), tl('junta', .76), .15));
    for (const tb of [tubo1, tubo2, tubo3, tubo4]) tb.update(t);
    const atvB = Math.max(on, janela(pj, .05, .7, .08)), atvK = Math.max(f1a, f1b, f2a, f2b);
    busca.leds.forEach((l, i) => { l.material.emissiveIntensity = (Math.sin(t * (4 + i * 1.7) + i) > 0 ? 1.6 : .2) * atvB; });
    backend.leds.forEach((l, i) => { l.material.emissiveIntensity = (Math.sin(t * (4.4 + i * 1.5) + i * 2) > 0 ? 1.6 : .2) * atvK; });

    // chat: a pergunta é digitada e enviada; depois chegam os passos e as fontes
    const pd = p.digita;
    const digitando = pd > .04 && pd < .82;
    estado.n = pd < .82 ? Math.round(ss(sub(pd, .06, .76)) * T.pergunta.length) : 0;
    estado.cursor = digitando && (t * 2.5 % 1) < .55;
    estado.envia = pd > .76 && pd < .9;
    estado.env = Math.round(ease(sub(pd, .8, .98)) * fim * 12) / 12;
    estado.espera = estado.env > .5 && pa < 1 && fim > .5;
    estado.fase = estado.espera ? Math.floor(t * 6) % 6 : 0;
    for (let i = 0; i < 3; i++) estado.passos[i] = Math.round(ss(sub(p.responde, .04 + i * .14, .16 + i * .14)) * fim * 10) / 10;
    estado.chips = Math.round(ease(sub(p.responde, .48, .7)) * fim * 12) / 12;
    estado.brilho = Math.round(janela(t, tl('zoom', 0), tl('zoomSai', .6), .4) * 8) / 8;
    const chave = [estado.n, estado.cursor, estado.envia, estado.env, estado.espera, estado.fase, estado.passos.join(), estado.chips, estado.brilho].join('|');
    if (chave !== ultimo.chave) { ultimo.chave = chave; mon.tex.desenha(estado); }
    ana.pose(digitando ? .62 + .07 * Math.sin(t * 15) : .14, digitando ? .62 + .07 * Math.sin(t * 15 + 1.7) : .1);
    tPerg.op(ss(sub(pd, 0, .12)) * fim * (1 - Math.min(1, z * 1.6)));   // sai da frente da tela durante o zoom
    tResp.position.copy(estreito ? RESP.baixo : RESP.alto); tResp.center.set(.5, estreito ? 0 : 1);
    tResp.op(ss(sub(p.responde, .55, .75)) * fim * (estreito ? longe : 1));   // no celular o zoom o deixaria fora do quadro; as fontes já aparecem no chat

    // equipe ao fundo: balões de pergunta que aparecem e somem
    equipe.forEach((e, i) => {
      const d = ((t - e.ini) % DURACAO + DURACAO) % DURACAO;
      const o = janela(d, 0, 3.2, .3);
      e.bal.visible = o > .01;
      if (e.bal.visible) { e.bal.material.opacity = o; e.bal.scale.setScalar(.7 + .3 * ss(d / .3)); }
      e.p.pose(.5 + .06 * Math.sin(t * (9 + i) + i), .5 + .06 * Math.sin(t * (9 + i) + i + 2));
    });

    inst.vista = ['geral', palco && palco.estreito ? 'chipsEst' : 'chips', z];
  }

  const inst = {
    scene, encaram,
    vistas: {
      geral: vista(-6.6, 6.45, -6.3, 4.1, 0, 2.25, az),
      chips: vista(1.2, 6.3, 1.0, 2.2, .2, 2.6, az),
      chipsEst: vista(2.2, 5.3, 1.2, 1.9, .35, 2.35, az)
    },
    sombra: vista(-7.2, 7.2, -7.6, 4.2, 0, 3.4, az),
    vista: ['geral', 'geral', 0],
    update,
    lang(l, tx) { T = tx; ultimo.chave = ''; textosTodos(); }
  };
  return inst;
}
