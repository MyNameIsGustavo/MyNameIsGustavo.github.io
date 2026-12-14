// BOM Explorer: a estrutura de produto do Protheus como a lista de ingredientes de uma receita.
// Cena em espelho, câmera de frente: à esquerda a confeitaria, à direita a fábrica. Cada lado é uma
// árvore invertida, com o produto pronto no alto, as camadas (intermediários) no meio e os ingredientes
// (matérias-primas) na bancada; linhas tracejadas ligam cada nível ao equivalente do outro lado.
// No alto, o livro de receitas digital; ao lado dele, o banco de onde sai a consulta recursiva,
// uma espiral que desce um nível a cada volta enquanto a árvore da tela se abre.
import * as THREE from 'three';
import { COR, mat, mesh, rbox, chao, rotulo, textura, linha, rr,
  brilho, halo, clamp, lerp, ss, sub, ease, janela,
  DatabaseCylinder } from '../lib/index.js';

export const CAMERA = { az: 0, el: .28 };
export const DURACAO = 20;
export const FINAL = 16.6;                    // quadro mostrado com prefers-reduced-motion
// início de cada capítulo e o quadro que o resume quando a animação está parada
export const CAPITULOS = [
  { inicio: 0, quadro: 2.3 },
  { inicio: 5.2, quadro: 7.8 },
  { inicio: 8.2, quadro: 13.6 },
  { inicio: 14.3, quadro: 16.6 }
];
export const TIMELINE = [
  { inicio: 0.2, duracao: 1.4, acao: 'aparece' },    // bolo e sofá inteiros, lado a lado
  { inicio: 1.7, duracao: 0.7, acao: 'separa' },     // vista explodida: as camadas se afastam
  { inicio: 2.4, duracao: 2.1, acao: 'desce' },      // camada por camada, descem para a fileira do meio
  { inicio: 3.3, duracao: 2.1, acao: 'caem' },       // ingredientes e peças caem na bancada
  { inicio: 5.2, duracao: 1.9, acao: 'arvore' },     // as linhas da árvore se desenham de cima para baixo
  { inicio: 5.8, duracao: 1.8, acao: 'corresp' },    // as correspondências tracejadas aparecem
  { inicio: 8.2, duracao: 1.1, acao: 'sobe' },       // a câmera sobe até o livro, que se abre
  { inicio: 10.5, duracao: 3.7, acao: 'expande' },   // a espiral desce e a árvore da tela se abre nó por nó
  { inicio: 14.3, duracao: 1.2, acao: 'volta' },     // a câmera volta ao quadro completo
  { inicio: 17.6, duracao: 2.1, acao: 'remonta' }    // tudo se remonta para o próximo loop
];

const XB = -4.3, XS = 4.65;              // eixo de cada árvore: bolo à esquerda, sofá à direita
const YR = 4.5;                           // topo do pedestal do produto pronto
const YP = 3.05;                          // centro da fileira das camadas
const YB = 1.25;                          // tampo das bancadas
const Y1 = 3.85, Y2 = 2.15;               // barras da árvore: produto → camadas, camada → ingredientes
const ESC_S = .72;                        // o sofá encolhe um pouco na fileira do meio
const TECIDO = '#A65A47', ESPUMA = '#E6D394', MADEIRA = '#B88A57', CACAU = '#4A2C21';
// camadas na fileira do meio, de dentro para fora, e ingredientes de cada uma na bancada: [nome, x]
const PI_B = [-2.85, -4.3, -5.75];        // cobertura, recheio, massa
const PI_S = [2.75, 4.05, 5.35, 6.6];     // revestimento, espuma e almofadas, estrutura, pés e ferragens
const ING_B = [
  [['acucarConf', -3.1], ['granulado', -2.6]],
  [['chocolate', -4.55], ['creme', -4.05]],
  [['farinha', -6.5], ['acucar', -6.03], ['ovos', -5.56], ['fermento', -5.1]]
];
const ING_S = [
  [['tecido', 2.33], ['linha', 2.75], ['ziper', 3.15]],
  [['espuma', 3.83], ['manta', 4.28]],
  [['ripas', 4.86], ['compensado', 5.22], ['grampos', 5.56], ['cola', 5.88]],
  [['pes', 6.45], ['parafusos', 6.82]]
];
// plaquinhas de medida; as de MEDIDA_HTML também têm rótulo em HTML nas telas largas
const MEDIDAS = ['farinha', 'ovos', 'chocolate', 'tecido', 'espuma', 'grampos', 'pes'];
const MEDIDA_HTML = ['farinha', 'chocolate', 'tecido', 'grampos'];
const LV = { y: 6.95, z: .3, w: 2.3, h: 2.6, abre: .2 };     // livro: centro, página e ângulo de cada metade
const SG = { x: 4.0, y: 6.1, z: -1.6, r: .55, h: 1.9 };      // banco da estrutura
const SB = { x: -3.2, y: 6.1, z: -1.6, r: .42, h: 1.25 };    // banco dos produtos
// árvore da tela: código e nível de cada linha (descrições e quantidades vêm dos textos)
const ARV = [
  ['PA0001', 1], ['PI0101', 2], ['MP1001', 3], ['MP1002', 3], ['MP1003', 3], ['MP1004', 3],
  ['PI0102', 2], ['MP1005', 3], ['MP1006', 3], ['PI0103', 2], ['MP1007', 3], ['MP1008', 3], ['MP1009', 3],
  ['PI0104', 2], ['MP1010', 3], ['MP1011', 3]
];
const FILHOS = { 0: [1, 6, 9, 13], 1: [2, 3, 4, 5], 6: [7, 8], 9: [10, 11, 12], 13: [14, 15] };
const RECEITA = [2, 3, 4, 7, 8, 10, 12, 14];   // linhas da árvore listadas no cartão de receita
// saída das camadas (a de cima primeiro) e volta (a de baixo primeiro)
const SAI0 = 2.4, SAI_D = .35, SAI_T = .9, VOLTA0 = 18.3, VOLTA_D = .3, VOLTA_T = .75;

export async function build({ textos }) {
  let T = textos;
  const scene = new THREE.Scene();
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const CIL = new Map();
  const cilG = (r, h, seg, r2) => {
    const k = [r, r2, h, seg].join();
    if (!CIL.has(k)) CIL.set(k, new THREE.CylinderGeometry(r, r2, h, seg));
    return CIL.get(k);
  };
  const cil = (r, h, m, seg = 24, r2 = r) => mesh(cilG(r, h, seg, r2), m);
  const pc = (w, h, d, x, y, z, m, pai, r = .015) => {
    const b = mesh(rbox(w, h, d, Math.min(r, w / 3, h / 3, d / 3)), m);
    b.position.set(x, y, z); pai.add(b); return b;
  };
  const caixa = new THREE.BoxGeometry(1, 1, 1);

  scene.add(chao(80, .3));

  // ---------- bancadas: cozinha clara à esquerda, bancada industrial à direita ----------
  const cozinha = new THREE.Group(); cozinha.position.x = -4.65; scene.add(cozinha);
  {
    pc(5.3, 1.1, 1.3, 0, .62, 0, mat('#D3CCC0', { roughness: .7 }), cozinha, .03);
    pc(5.2, .08, 1.2, 0, .04, -.03, mat('#8F887D'), cozinha);
    pc(5.45, .1, 1.45, 0, YB - .05, 0, mat('#EFEAE2', { roughness: .3 }), cozinha, .03);
    const porta = mat('#E2DBD0', { roughness: .6 }), pux = mat(COR.cinza, { metalness: .4, roughness: .35 });
    for (let i = 0; i < 4; i++) {
      pc(1.24, .78, .03, -1.98 + i * 1.32, .5, .66, porta, cozinha).castShadow = false;
      pc(.3, .025, .03, -1.98 + i * 1.32, .8, .69, pux, cozinha).castShadow = false;
    }
  }
  const fabrica = new THREE.Group(); fabrica.position.x = 4.65; scene.add(fabrica);
  {
    pc(5.45, .1, 1.45, 0, YB - .05, 0, mat(COR.aco, { metalness: .35, roughness: .42 }), fabrica, .03);
    pc(5.35, .16, .04, 0, YB - .18, .69, mat('#4E596D', { roughness: .5 }), fabrica).castShadow = false;
    const perna = mat(COR.marinho2, { roughness: .55 });
    for (const sx of [-2.55, 2.55]) for (const sz of [-.6, .6]) pc(.1, YB - .1, .1, sx, (YB - .1) / 2, sz, perna, fabrica);
    pc(5.2, .05, 1.25, 0, .3, 0, mat('#33476A', { roughness: .6 }), fabrica);
    const cx = mat(COR.marinho, { roughness: .7 });
    [[-1.7, .46], [-1.05, .34], [1.5, .4]].forEach(([x, h]) => pc(.56, h, .5, x, .325 + h / 2, -.1, cx, fabrica, .03));
  }

  // ---------- produtos prontos no alto, cada um no seu pedestal (a raiz da árvore) ----------
  const fio = brilho(COR.ouro2);
  const raizB = new THREE.Group(); raizB.position.set(XB, YR, 0); scene.add(raizB);
  {
    const pad = cil(.72, .05, mat(COR.marinho, { roughness: .6 }), 48); pad.position.y = -.025; raizB.add(pad);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(.72, .012, 6, 64), fio); aro.rotation.x = Math.PI / 2; raizB.add(aro);
    const porc = mat('#E9E4DA', { roughness: .4 });
    const pe = cil(.3, .04, porc, 32); pe.position.y = .02; raizB.add(pe);
    const col = cil(.06, .24, porc, 16); col.position.y = .16; raizB.add(col);
    const prato = cil(.64, .035, porc, 48); prato.position.y = .2975; raizB.add(prato);
  }
  const giroB = new THREE.Group(); giroB.position.y = .315; raizB.add(giroB);
  const raizS = new THREE.Group(); raizS.position.set(XS, YR, 0); scene.add(raizS);
  {
    pc(1.95, .05, .95, 0, -.025, 0, mat(COR.marinho, { roughness: .6 }), raizS, .02);
    for (const [w, d, x, z] of [[1.95, .024, 0, .475], [1.95, .024, 0, -.475], [.024, .95, .975, 0], [.024, .95, -.975, 0]]) {
      const b = new THREE.Mesh(caixa, fio); b.scale.set(w, .024, d); b.position.set(x, 0, z); raizS.add(b);
    }
  }
  const giroS = new THREE.Group(); raizS.add(giroS);

  // fantasma: o contorno translúcido que fica na raiz quando a camada sai
  const fantasma = (g, pai) => {
    const m = new THREE.MeshBasicMaterial({ color: '#BFD3EE', transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const f = g.clone(true), fora = [];
    f.traverse(o => {
      if (!o.isMesh) return;
      if (o.isInstancedMesh || o.userData.semFantasma) fora.push(o);
      else { o.material = m; o.castShadow = false; o.receiveShadow = false; }
    });
    fora.forEach(o => o.removeFromParent());
    pai.add(f);
    return m;
  };
  const camadas = [];

  // bolo: massa, recheio e cobertura com escorridos e granulado
  {
    const massa = new THREE.Group(), recheio = new THREE.Group(), cobertura = new THREE.Group();
    massa.add(cil(.5, .3, mat('#D6A55C', { roughness: .85 }), 48));
    recheio.add(cil(.49, .09, mat(CACAU, { roughness: .42 }), 48));
    const creme = mat('#F4EEE6', { roughness: .5 });
    cobertura.add(cil(.515, .13, creme, 48));
    const GOTA = new Map();
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2 + .1, L = .05 + ((i * 7) % 5) * .025;
      if (!GOTA.has(L)) GOTA.set(L, new THREE.CapsuleGeometry(.03, L, 3, 8));
      const m = mesh(GOTA.get(L), creme, false);
      m.position.set(Math.sin(a) * .505, -.065 - L / 2 + .02, Math.cos(a) * .505);
      m.userData.semFantasma = true; cobertura.add(m);
    }
    const cores = [COR.petroleo, COR.violeta, COR.mostarda, COR.ok, '#F2EEE6', '#D9A7B0'];
    const gr = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, .014, .016), mat('#FFFFFF', { roughness: .5 }), 54);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), um = V(1, 1, 1);
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 54; i++) {
      const r = Math.sqrt(rnd()) * .44, a = rnd() * Math.PI * 2;
      M.compose(V(Math.sin(a) * r, .072, Math.cos(a) * r), q.setFromEuler(e.set(0, rnd() * Math.PI, 0)), um);
      gr.setMatrixAt(i, M); gr.setColorAt(i, c.set(cores[i % cores.length]));
    }
    cobertura.add(gr);
    const giroW = V(XB, YR + .315, 0);
    [[cobertura, .455, .9], [recheio, .345, .45], [massa, .15, 0]].forEach(([g, y, sobe], i) => {
      g.position.set(0, y, 0); giroB.add(g);
      const meia = i === 0 ? .065 : i === 1 ? .045 : .15;
      camadas.push({ g, base: V(0, y, 0), centro: V(), esc: 1, slot: V(PI_B[i], YP, 0), giroW, sobe, meia,
        sai: SAI0 + i * SAI_D, volta: VOLTA0 + (2 - i) * VOLTA_D, fant: fantasma(g, giroB), lado: 'b', i });
    });
  }

  // sofá: estrutura de madeira, espuma, revestimento de tecido e pés
  {
    const revest = new THREE.Group(), espuma = new THREE.Group(), estrutura = new THREE.Group(), pes = new THREE.Group();
    const pe = mat('#2B2F38', { roughness: .5 });
    // na fileira do meio os quatro pés se juntam num kit (e crescem), senão somem de tão pequenos
    for (const sx of [-.7, .7]) for (const sz of [-.27, .27]) {
      const p = cil(.035, .09, pe, 10, .026); p.position.set(sx, .045, sz); pes.add(p);
      p.userData.canto = V(sx, .045, sz); p.userData.kit = V(Math.sign(sx) * .085, .045, Math.sign(sz) * .07);
    }
    const mad = mat(MADEIRA, { roughness: .75 });
    pc(1.56, .14, .05, 0, .16, .3, mad, estrutura); pc(1.56, .14, .05, 0, .16, -.3, mad, estrutura);
    pc(.05, .14, .62, -.755, .16, 0, mad, estrutura); pc(.05, .14, .62, .755, .16, 0, mad, estrutura);
    pc(.05, .03, .56, -.26, .22, 0, mad, estrutura); pc(.05, .03, .56, .26, .22, 0, mad, estrutura);
    for (const sx of [-.755, .755]) for (const sz of [-.3, .3]) pc(.05, .36, .05, sx, .41, sz, mad, estrutura);
    pc(.05, .05, .65, -.755, .61, 0, mad, estrutura); pc(.05, .05, .65, .755, .61, 0, mad, estrutura);
    pc(1.34, .05, .05, 0, .68, -.3, mad, estrutura);
    for (const sx of [-.5, 0, .5]) pc(.05, .42, .04, sx, .45, -.3, mad, estrutura);
    const esp = mat(ESPUMA, { roughness: .95 });
    for (const sx of [-.44, 0, .44]) { pc(.4, .12, .5, sx, .34, .06, esp, espuma, .03); pc(.39, .26, .1, sx, .55, -.17, esp, espuma, .03); }
    pc(.1, .3, .6, -.74, .45, 0, esp, espuma, .03); pc(.1, .3, .6, .74, .45, 0, esp, espuma, .03);
    const tec = mat(TECIDO, { roughness: .92 });
    pc(1.64, .2, .74, 0, .19, 0, tec, revest, .05);
    pc(.16, .44, .76, -.74, .42, 0, tec, revest, .06); pc(.16, .44, .76, .74, .42, 0, tec, revest, .06);
    pc(1.36, .46, .16, 0, .52, -.29, tec, revest, .06);
    for (const sx of [-.44, 0, .44]) { pc(.44, .15, .56, sx, .365, .06, tec, revest, .05); pc(.43, .3, .13, sx, .56, -.17, tec, revest, .05); }
    const giroW = V(XS, YR, 0);
    [[revest, .9, 0, 3, true], [espuma, .45, 1, 2, false], [estrutura, 0, 2, 0, false], [pes, -.12, 2.6, .5, true]].forEach(([g, sobe, ordem, ordemV, fant], i) => {
      g.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(g), centro = bx.getCenter(V()), esc = g === pes ? 2.2 : ESC_S;
      giroS.add(g);
      camadas.push({ g, base: V(), centro, esc, slot: V(PI_S[i], YP, 0), giroW, sobe, meia: (bx.max.y - bx.min.y) / 2 * esc,
        kit: g === pes ? g.children : null,
        sai: SAI0 + ordem * SAI_D, volta: VOLTA0 + ordemV * VOLTA_D, fant: fant ? fantasma(g, giroS) : null, lado: 's', i });
    });
  }

  // linhas pontilhadas da vista explodida, nas laterais de cada produto
  const guiaM = new THREE.MeshBasicMaterial({ color: '#D8E2F2', transparent: true, opacity: 0, toneMapped: false });
  const guias = [];
  {
    const g = new THREE.SphereGeometry(.017, 6, 4), M = new THREE.Matrix4();
    for (const [x, y0, y1] of [[XB - .62, YR + .62, YR + 1.75], [XB + .62, YR + .62, YR + 1.75],
      [XS - .9, YR + .3, YR + 1.65], [XS + .9, YR + .3, YR + 1.65]]) {
      const n = Math.floor((y1 - y0) / .075), im = new THREE.InstancedMesh(g, guiaM, n);
      for (let i = 0; i < n; i++) { M.makeTranslation(x, y0 + i * .075, 0); im.setMatrixAt(i, M); }
      scene.add(im); guias.push(im);
    }
  }

  // ---------- ingredientes e peças ----------
  const vidro = mat('#C9DBF2', { roughness: .12, transparent: true, opacity: .32, depthWrite: false });
  const texGran = textura(64, 64, c => {
    c.fillStyle = '#3B2A22'; c.fillRect(0, 0, 64, 64);
    const cores = [COR.petroleo, COR.violeta, COR.mostarda, COR.ok, '#F2EEE6', '#D9A7B0'];
    let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 150; i++) { c.fillStyle = cores[i % cores.length]; c.fillRect(rnd() * 64, rnd() * 64, 5, 2); }
  });
  texGran.desenha();
  const pote = (conteudo, tampa, cheio = .7) => {
    const g = new THREE.Group();
    const m = typeof conteudo === 'string' ? mat(conteudo, { roughness: .9 }) : conteudo;
    const c = cil(.1, .26 * cheio, m, 20); c.position.y = .13 * cheio + .01; g.add(c);
    const v = cil(.11, .26, vidro, 20); v.position.y = .13; v.castShadow = false; g.add(v);
    const t = cil(.115, .05, mat(tampa, { roughness: .5 }), 20); t.position.y = .285; g.add(t);
    return g;
  };
  const prata = mat(COR.prata, { metalness: .5, roughness: .3 });
  const ITENS = {
    farinha: g => {
      pc(.26, .3, .17, 0, .15, 0, mat('#ECE4D2'), g, .05); pc(.22, .05, .14, 0, .32, 0, mat('#D9CFBA'), g, .02);
      pc(.265, .07, .175, 0, .15, 0, mat(COR.mostarda), g, .02);
    },
    acucar: g => g.add(pote('#F7F4EE', '#9DB6E0')),
    ovos: g => {
      const t = mesh(new THREE.SphereGeometry(.14, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#E7E1D6', { roughness: .45, side: THREE.DoubleSide }));
      t.position.y = .14; g.add(t);
      const ovo = mat('#F0DFC0', { roughness: .6 }), og = new THREE.SphereGeometry(.055, 14, 10);
      [[-.05, .02], [.05, .03], [0, -.05]].forEach(([x, z]) => { const o = mesh(og, ovo); o.scale.set(1, 1.3, 1); o.position.set(x, .15, z); g.add(o); });
    },
    fermento: g => {
      const l = cil(.075, .16, mat(COR.petroleo, { roughness: .5 }), 20); l.position.y = .08; g.add(l);
      const r = cil(.077, .05, mat('#F2EEE6'), 20); r.position.y = .085; g.add(r);
      const t = cil(.078, .015, prata, 20); t.position.y = .167; g.add(t);
    },
    chocolate: g => {
      pc(.3, .04, .15, 0, .02, 0, mat(CACAU, { roughness: .45 }), g, .01);
      for (let i = 0; i < 3; i++) pc(.06, .015, .13, -.11 + i * .07, .045, 0, mat('#5A3628', { roughness: .45 }), g, .005).castShadow = false;
      pc(.13, .05, .16, .09, .025, 0, mat(COR.terra), g, .01);
      g.rotation.y = .3;
    },
    creme: g => {
      pc(.13, .2, .09, 0, .1, 0, mat('#F4F1EA'), g); pc(.132, .06, .092, 0, .12, 0, mat('#5E7FB0'), g, .01);
      pc(.13, .03, .05, 0, .21, 0, mat('#E4DED4'), g, .01);
    },
    acucarConf: g => { pc(.2, .24, .12, 0, .12, 0, mat('#F8F5F0'), g, .045); pc(.12, .08, .122, 0, .13, 0, mat('#D9A7B0'), g, .01); },
    granulado: g => g.add(pote(new THREE.MeshStandardMaterial({ map: texGran, roughness: .8 }), COR.violeta, .62)),
    ripas: g => { const m = mat('#C49A64', { roughness: .75 }); for (let i = 0; i < 3; i++) pc(.32, .035, .06, 0, .02 + i * .037, (i - 1) * .065, m, g, .008); },
    compensado: g => { for (let i = 0; i < 2; i++) pc(.28, .025, .22, i * .015, .0125 + i * .027, i * .01, mat('#D9BC8C', { roughness: .8 }), g, .006).rotation.y = i * .12; },
    grampos: g => { pc(.16, .08, .1, 0, .04, 0, mat('#33476A'), g, .012); pc(.1, .03, .102, 0, .045, 0, prata, g, .006); },
    cola: g => {
      const f = cil(.055, .17, mat('#F2EEE6', { roughness: .5 }), 16); f.position.y = .085; g.add(f);
      const r = cil(.056, .06, mat(COR.mostarda), 16); r.position.y = .09; g.add(r);
      const t = mesh(new THREE.ConeGeometry(.03, .07, 12), mat('#E8E2D6')); t.position.y = .205; g.add(t);
    },
    espuma: g => { const m = mat(ESPUMA, { roughness: .95 }); for (let i = 0; i < 2; i++) pc(.3, .07, .22, 0, .035 + i * .072, 0, m, g, .02).rotation.y = i * .1; },
    manta: g => { const r = cil(.075, .26, mat('#F4F1EA', { roughness: 1 }), 18); r.rotation.z = Math.PI / 2; r.position.y = .075; g.add(r); },
    tecido: g => {
      const r = cil(.085, .3, mat(TECIDO, { roughness: .9 }), 20); r.rotation.z = Math.PI / 2; r.position.y = .085; g.add(r);
      const n = cil(.03, .32, mat(COR.aco), 10); n.rotation.z = Math.PI / 2; n.position.y = .085; g.add(n);
    },
    linha: g => {
      const b = cil(.06, .02, mat('#E4DED4'), 16); b.position.y = .01; g.add(b);
      const c = cil(.03, .14, mat(TECIDO, { roughness: .8 }), 16, .058); c.position.y = .09; g.add(c);
    },
    ziper: g => { pc(.26, .015, .045, 0, .008, 0, mat('#2B2F38'), g, .005).rotation.y = .4; pc(.03, .02, .05, .1, .02, -.04, prata, g, .006); },
    pes: g => { pc(.18, .1, .13, 0, .05, 0, mat('#B89B72', { roughness: .85 }), g); const p = cil(.022, .06, mat('#2B2F38'), 10, .016); p.position.y = .13; g.add(p); },
    parafusos: g => {
      const cg = cilG(.011, .1, 8, .011), hg = cilG(.024, .014, 12, .024);
      [[-.04, .02, .3], [.03, -.03, -.5], [.05, .04, 1.2]].forEach(([x, z, a]) => {
        const s = new THREE.Group();
        const c = mesh(cg, prata); c.rotation.z = Math.PI / 2; s.add(c);
        const h = mesh(hg, prata); h.rotation.z = Math.PI / 2; h.position.x = -.055; s.add(h);
        s.position.set(x, .024, z); s.rotation.y = a; g.add(s);
      });
    }
  };
  const itens = [], ondeItem = {};
  const montaItens = (grupos, lado) => grupos.forEach((grupo, ci) => {
    const L = camadas.find(k => k.lado === lado && k.i === ci);
    grupo.forEach(([nome, x], j) => {
      const g = new THREE.Group(); ITENS[nome](g);
      const h = new THREE.Box3().setFromObject(g).max.y;
      g.position.set(x, YB, 0); g.visible = false; scene.add(g);
      ondeItem[nome] = x;
      itens.push({ g, h, x, ci, lado, y0: YP - L.meia - .18,
        cai: L.sai + SAI_T + .05 + j * .12, sobe: 17.7 + ci * .08 + j * .05 });
    });
  });
  montaItens(ING_B, 'b'); montaItens(ING_S, 's');

  // ---------- árvore dourada: produto → camadas → ingredientes, desenhada de cima para baixo ----------
  const ouroM = brilho(COR.ouro2);
  const segs = [];
  const seg = (a, b, f0, f1) => {
    const m = new THREE.Mesh(caixa, ouroM); m.visible = false; scene.add(m);
    segs.push({ m, a, b, f0, f1, hor: Math.abs(b.x - a.x) > Math.abs(b.y - a.y) });
  };
  const arvore = (xr, lado) => {
    const pis = camadas.filter(k => k.lado === lado), xs = pis.map(k => k.slot.x);
    seg(V(xr, YR - .06, 0), V(xr, Y1, 0), 0, .14);
    seg(V(xr, Y1, 0), V(Math.min(...xs), Y1, 0), .14, .3); seg(V(xr, Y1, 0), V(Math.max(...xs), Y1, 0), .14, .3);
    pis.forEach(k => {
      const x = k.slot.x, meus = itens.filter(it => it.lado === lado && it.ci === k.i);
      seg(V(x, Y1, 0), V(x, YP + k.meia + .03, 0), .3, .42);
      seg(V(x, YP - k.meia - .03, 0), V(x, Y2, 0), .5, .58);
      const xi = meus.map(it => it.x);
      seg(V(x, Y2, 0), V(Math.min(...xi), Y2, 0), .58, .72); seg(V(x, Y2, 0), V(Math.max(...xi), Y2, 0), .58, .72);
      meus.forEach(it => seg(V(it.x, Y2, 0), V(it.x, YB + it.h + .03, 0), .72, .88));
    });
  };
  arvore(XB, 'b'); arvore(XS, 's');

  // ---------- correspondências: linhas tracejadas que nascem no meio e crescem para os lados ----------
  const tracoG = new THREE.BoxGeometry(.11, .022, .022);
  const tracejado = (x0, x1, y, z) => {
    const n = Math.floor((x1 - x0) / .2);
    const im = new THREE.InstancedMesh(tracoG, new THREE.MeshBasicMaterial({ color: '#C8D3E6', transparent: true, opacity: .85, toneMapped: false }), n);
    const xs = []; for (let i = 0; i < n; i++) xs.push(x0 + (i + .5) * (x1 - x0) / n);
    xs.sort((a, b) => Math.abs(a) - Math.abs(b));
    const M = new THREE.Matrix4();
    xs.forEach((x, i) => { M.makeTranslation(x, y, z); im.setMatrixAt(i, M); });
    // a esfera de recorte do three.js considera só as instâncias contadas: com count 0 ela ficaria vazia
    im.frustumCulled = false;
    im.count = 0; scene.add(im);
    return { im, n };
  };
  const QY = YB - .22, QZ = .745;          // altura e frente das plaquinhas de medida
  const tracos = [
    tracejado(-3.55, 3.72, YR + .35, 0),
    tracejado(-2.28, 2.2, YP, 0),
    tracejado(-2.42, 2.1, YB + .17, 0),
    tracejado(ondeItem.chocolate + .32, ondeItem.tecido - .32, QY, QZ + .02)
  ];
  // rótulos: nas telas largas, os dois termos (bolo e fábrica); no celular, só o termo da fábrica
  const ANC = [V(0, YR + .35, 0), V(0, YP, 0), V(0, YB + .23, 0), V(0, QY - .14, QZ + .02)];
  const CY = [.5, .5, 1, 0];
  const tPar = ANC.map((a, k) => { const r = rotulo({ texto: '', sub: '', cls: 'par', sec: true, cy: CY[k] }); r.position.copy(a); scene.add(r); return r; });
  const tCur = ANC.map((a, k) => { const r = rotulo({ texto: '', cls: 'est', cy: CY[k] }); r.position.copy(a); scene.add(r); return r; });

  // plaquinhas de medida presas na frente das bancadas: cartão de papel na cozinha, etiqueta de metal na fábrica
  const plaquinhas = [], tMed = [];
  for (const nome of MEDIDAS) {
    const x = ondeItem[nome], doce = x < 0;
    const tex = textura(240, 76, (c, w, h, txt) => {
      rr(c, 3, 3, w - 6, h - 6, doce ? 12 : 8);
      c.fillStyle = doce ? '#F3EBDD' : '#2B3445'; c.fill();
      c.strokeStyle = doce ? '#A4553F' : '#8E96A4'; c.lineWidth = doce ? 4 : 3; c.stroke();
      if (!doce) { c.fillStyle = '#8E96A4'; for (const xx of [16, w - 16]) { c.beginPath(); c.arc(xx, h / 2, 4, 0, Math.PI * 2); c.fill(); } }
      linha(c, txt || '', w / 2, h / 2 + 2, w - 48, 36, 600, doce ? '#4A2E22' : COR.marfim, 'center');
    });
    const piv = new THREE.Group(); piv.position.set(x, QY + .095, QZ); scene.add(piv);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(.6, .19), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    face.position.y = -.095; piv.add(face);
    plaquinhas.push({ piv, tex, nome });
    if (MEDIDA_HTML.includes(nome)) {
      const r = rotulo({ texto: '', sec: true, cy: .5 }); r.position.set(x, QY, QZ + .03); scene.add(r);
      tMed.push({ r, nome });
    }
  }

  // ---------- divisão: uma linha vertical de luz entre a confeitaria e a fábrica ----------
  {
    const tx = textura(64, 256, c => {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, 'rgba(169,190,223,0)'); g.addColorStop(.3, 'rgba(169,190,223,1)');
      g.addColorStop(.8, 'rgba(169,190,223,1)'); g.addColorStop(1, 'rgba(169,190,223,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 256);
      c.globalCompositeOperation = 'destination-in';
      const hz = c.createLinearGradient(0, 0, 64, 0);
      hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(.5, 'rgba(0,0,0,1)'); hz.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = hz; c.fillRect(0, 0, 64, 256);
    });
    tx.desenha();
    for (const [w, op] of [[.05, .8], [.8, .2]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 5.4), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: op,
        blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      m.position.set(0, 2.75, -.8); scene.add(m);
    }
  }

  // ---------- livro de receitas: duas telas presas pela lombada ----------
  const livro = new THREE.Group(); livro.position.set(0, LV.y, LV.z); livro.rotation.x = -.1; scene.add(livro);
  const casca = mat(COR.marinho2, { roughness: .45 });
  const metade = lado => {
    const piv = new THREE.Group(); livro.add(piv);
    pc(LV.w, LV.h, .06, lado * (LV.w / 2 + .04), 0, 0, casca, piv, .05);
    return piv;
  };
  const pivD = metade(1), pivE = metade(-1);
  pivD.rotation.y = -LV.abre;
  livro.add(cil(.05, LV.h, mat(COR.aco, { metalness: .35, roughness: .4 }), 16));
  const SERIFA = 'Georgia, "Times New Roman", serif';
  const losango = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fill(); };
  const ponto = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
  // emblema da capa e do cartão: metade bolo, metade engrenagem
  const emblema = (c, x, y, r, cor) => {
    c.save(); c.strokeStyle = cor; c.fillStyle = cor; c.lineWidth = Math.max(1.5, r * .06);
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x, y - r * .8); c.lineTo(x, y + r * .8); c.stroke();
    const bx = x - r * .48, by = y + r * .34;
    c.fillRect(bx - r * .28, by - r * .2, r * .56, r * .2);
    c.fillRect(bx - r * .28, by - r * .44, r * .56, r * .17);
    c.beginPath(); c.moveTo(bx - r * .3, by - r * .46);
    for (let i = 0; i <= 6; i++) c.lineTo(bx - r * .3 + i * r * .1, by - r * (i % 2 ? .62 : .5));
    c.lineTo(bx + r * .3, by - r * .46); c.closePath(); c.fill();
    const gx = x + r * .46, gy = y + r * .02, gr = r * .24;
    for (let i = 0; i < 8; i++) { c.save(); c.translate(gx, gy); c.rotate(i / 8 * Math.PI * 2); c.fillRect(-r * .05, -gr - r * .1, r * .1, r * .13); c.restore(); }
    c.beginPath(); c.arc(gx, gy, gr, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(gx, gy, gr * .38, 0, Math.PI * 2); c.stroke();
    c.restore();
  };
  // página esquerda: cartão de receita de confeitaria, com a receita do sofá
  const texRec = textura(600, 680, (c, w, h) => {
    c.fillStyle = '#F2E9D8'; rr(c, 0, 0, w, h, 16); c.fill();
    const tinta = '#A4553F';
    c.strokeStyle = tinta; c.lineWidth = 3; rr(c, 18, 18, w - 36, h - 36, 12); c.stroke();
    c.lineWidth = 1.4; rr(c, 29, 29, w - 58, h - 58, 7); c.stroke();
    c.fillStyle = tinta;
    for (let x = 52; x <= w - 52; x += 20) { ponto(c, x, 23.5, 1.8); ponto(c, x, h - 23.5, 1.8); }
    for (let y = 52; y <= h - 52; y += 20) { ponto(c, 23.5, y, 1.8); ponto(c, w - 23.5, y, 1.8); }
    [[23.5, 23.5], [w - 23.5, 23.5], [23.5, h - 23.5], [w - 23.5, h - 23.5]].forEach(([x, y]) => losango(c, x, y, 8));
    const tit = `${T.receita}: ${T.produto}`;
    let px = 38;
    do { c.font = `italic 600 ${px}px ${SERIFA}`; px -= 1; } while (c.measureText(tit).width > w - 110 && px > 16);
    c.fillStyle = '#5A3A2E'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tit, w / 2, 88);
    c.fillStyle = tinta; c.fillRect(w / 2 - 150, 124, 126, 1.5); c.fillRect(w / 2 + 24, 124, 126, 1.5); losango(c, w / 2, 124.75, 6);
    linha(c, T.rende, w / 2, 158, w - 140, 22, 400, '#7A5C4A', 'center');
    c.font = `italic 600 27px ${SERIFA}`; c.textAlign = 'left'; c.fillStyle = '#5A3A2E'; c.fillText(T.ingredientes, 58, 212);
    c.fillStyle = tinta; c.fillRect(58, 230, c.measureText(T.ingredientes).width, 1.5);
    RECEITA.forEach((i, k) => {
      const [d, q] = T.itens[i - 1], y = 268 + k * 42;
      linha(c, d, 60, y, 300, 21, 400, '#3E2C24'); const wd = c.measureText(d).width;
      linha(c, q, w - 60, y, 130, 21, 600, '#3E2C24', 'right'); const wq = c.measureText(q).width;
      c.fillStyle = '#B89A86';
      for (let x = 60 + wd + 10; x < w - 60 - wq - 8; x += 9) c.fillRect(x, y + 6, 2, 2);
    });
    emblema(c, w / 2, h - 62, 24, tinta);
  });
  // página direita: o BOM Explorer, com a árvore que se abre nó por nó
  const estado = { chave: '', linhas: ARV.map(() => ({ v: 0, hl: 0, aberto: false })) };
  const CORNIV = ['#DCC28F', '#9DB6E0', '#C3CAD6'];
  const texApp = textura(600, 680, (c, w, h) => {
    c.fillStyle = '#0D1726'; rr(c, 0, 0, w, h, 16); c.fill();
    c.save(); rr(c, 0, 0, w, h, 16); c.clip(); c.fillStyle = '#15233A'; c.fillRect(0, 0, w, 60); c.restore();
    linha(c, 'BOM Explorer', 26, 31, 250, 25, 600, COR.marfim);
    linha(c, T.stack, w - 24, 32, 230, 17, 400, '#7F8BA0', 'right');
    const CX = [26, 200, 488, 556], cab = '#8592A8';
    linha(c, T.colunas[0], CX[0], 86, 160, 17, 500, cab);
    linha(c, T.colunas[1], CX[1], 86, 250, 17, 500, cab);
    linha(c, T.colunas[2], CX[2], 86, 90, 17, 500, cab, 'right');
    linha(c, T.colunas[3], CX[3], 86, 70, 17, 500, cab, 'center');
    c.fillStyle = '#24365A'; c.fillRect(16, 104, w - 32, 2);
    const RH = 33, ys = [];
    let y = 110;
    estado.linhas.forEach((r, i) => {
      ys[i] = y;
      if (r.v <= .01) return;
      const [cod, niv] = ARV[i];
      const [desc, qtd] = i === 0 ? [T.produto, T.raizQtd] : T.itens[i - 1];
      const hh = RH * r.v, yc = y + RH / 2, xa = CX[0] + (niv - 1) * 22, cor = CORNIV[niv - 1];
      c.save(); c.beginPath(); c.rect(0, y, w, hh); c.clip(); c.globalAlpha = r.v;
      if (r.hl > .01) { c.fillStyle = `rgba(220,194,143,${(.22 * r.hl).toFixed(3)})`; c.fillRect(12, y + 2, w - 24, RH - 4); }
      c.fillStyle = cor;
      if (FILHOS[i]) {
        c.beginPath();
        if (r.aberto) { c.moveTo(xa, yc - 4); c.lineTo(xa + 11, yc - 4); c.lineTo(xa + 5.5, yc + 4); }
        else { c.moveTo(xa + 2, yc - 6); c.lineTo(xa + 10, yc); c.lineTo(xa + 2, yc + 6); }
        c.closePath(); c.fill();
      } else ponto(c, xa + 5.5, yc, 2.6);
      linha(c, cod, xa + 20, yc, 110, 17, 600, cor);
      linha(c, desc, CX[1], yc, 270, 17, 400, COR.marfim);
      linha(c, qtd, CX[2], yc, 96, 17, 500, COR.marfim, 'right');
      c.strokeStyle = cor; c.lineWidth = 1.5; rr(c, CX[3] - 13, yc - 11, 26, 22, 6); c.stroke();
      linha(c, String(niv), CX[3], yc + 1, 20, 15, 600, cor, 'center');
      c.restore();
      y += hh;
    });
    // guia vertical de cada nó aberto, até o último filho visível
    c.fillStyle = '#2E4266';
    for (const [pi, fs] of Object.entries(FILHOS)) {
      const i = +pi, r = estado.linhas[i];
      if (!r.aberto || r.v < .5) continue;
      const vis = fs.filter(j => estado.linhas[j].v > .3);
      if (!vis.length) continue;
      const ult = vis[vis.length - 1], x = CX[0] + (ARV[i][1] - 1) * 22 + 5;
      const y0 = ys[i] + RH - 6, y1 = ys[ult] + RH * estado.linhas[ult].v / 2;
      if (y1 > y0) c.fillRect(x, y0, 1.5, y1 - y0);
    }
  });
  const texCapa = textura(300, 340, (c, w, h) => {
    c.fillStyle = '#22385C'; c.fillRect(0, 0, w, h);
    c.strokeStyle = COR.ouro; c.lineWidth = 3; rr(c, 16, 16, w - 32, h - 32, 10); c.stroke();
    c.lineWidth = 1.2; rr(c, 26, 26, w - 52, h - 52, 6); c.stroke();
    emblema(c, w / 2, h / 2, 64, COR.ouro);
  });
  const tela = tex => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const PG = new THREE.PlaneGeometry(LV.w - .14, LV.h - .14);
  const telaE = new THREE.Mesh(PG, tela(texRec)); telaE.position.set(-(LV.w / 2 + .04), 0, .032); pivE.add(telaE);
  const telaD = new THREE.Mesh(PG, tela(texApp)); telaD.position.set(LV.w / 2 + .04, 0, .032); pivD.add(telaD);
  const capa = new THREE.Mesh(new THREE.PlaneGeometry(LV.w - .2, LV.h - .2), tela(texCapa));
  capa.material.color.setScalar(.85); capa.position.set(-(LV.w / 2 + .04), 0, -.032); capa.rotation.y = Math.PI; pivE.add(capa);
  // janelas de cada linha da árvore na descida da espiral (0 a 1): raiz, depois os intermediários, depois as folhas
  const JAN = ARV.map(() => [2, 3]);
  JAN[0] = [.05, .17];
  [1, 6, 9, 13].forEach((i, j) => { const a0 = 1 / 3 + .03 + j * .07; JAN[i] = [a0, a0 + .07]; });
  [2, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15].forEach((i, m) => { const a0 = 2 / 3 + .02 + m * .027; JAN[i] = [a0, a0 + .045]; });

  // ---------- bancos e a consulta recursiva ----------
  const dais = (x, z, w, d) => pc(w, .12, d, x, SG.y - .06, z, mat(COR.piso2, { roughness: .85 }), scene, .04);
  dais(SG.x, SG.z, 1.7, 1.6); dais(SB.x, SB.z, 1.25, 1.2);
  const sg = DatabaseCylinder({ raio: SG.r, altura: SG.h, frente: 0, detalhe: COR.ouro2 });
  sg.position.set(SG.x, SG.y, SG.z); scene.add(sg);
  const sb = DatabaseCylinder({ raio: SB.r, altura: SB.h, frente: 0 });
  sb.position.set(SB.x, SB.y, SB.z); scene.add(sb);
  const LH = (SG.h - .14) / 3, discoY = i => SG.y + i * (LH + .07) + LH / 2;
  const aneis = [0, 1, 2].map(i => {
    const a = new THREE.Mesh(new THREE.TorusGeometry(SG.r + .035, .016, 6, 64), halo(COR.ouro2, 0));
    a.rotation.x = Math.PI / 2; a.position.set(SG.x, discoY(i), SG.z); scene.add(a); return a;
  });
  const ESP = { r: SG.r + .17, y0: SG.y + SG.h + .14, y1: SG.y + .08, voltas: 3, n: 300 };
  class Helice extends THREE.Curve {
    getPoint(u, out = new THREE.Vector3()) {
      const a = u * ESP.voltas * Math.PI * 2;
      return out.set(SG.x + Math.sin(a) * ESP.r, lerp(ESP.y0, ESP.y1, u), SG.z + Math.cos(a) * ESP.r);
    }
  }
  const helice = new Helice();
  const espM = brilho(COR.ouro2, { transparent: true, opacity: 0 });
  const espiral = new THREE.Mesh(new THREE.TubeGeometry(helice, ESP.n, .02, 6, false), espM); scene.add(espiral);
  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(.065, 14, 10), brilho('#FFE7C0')); scene.add(cabeca);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), halo(COR.ouro2, .35)); scene.add(aura);

  // rótulos dos bancos, dos níveis e da consulta
  const tSB = rotulo({ texto: '', sec: true }); tSB.position.set(SB.x, SB.y + SB.h + .12, SB.z); scene.add(tSB);
  const tSG = rotulo({ texto: '', sub: '', sec: true, cx: 0, cy: .5 }); tSG.position.set(SG.x + SG.r + .16, SG.y + SG.h - .35, SG.z); scene.add(tSG);
  const tSGc = rotulo({ texto: '', sub: '', subSec: true }); tSGc.position.set(SG.x, SG.y + SG.h + .12, SG.z); scene.add(tSGc);
  const tNiv = [0, 1, 2].map(k => { const r = rotulo({ texto: '', tipo: 'fluxo', cx: 1, cy: .5 }); r.position.set(SG.x - SG.r - .2, discoY(2 - k), SG.z + .35); scene.add(r); r.ativo = 'fluxo'; return r; });
  // um pouco à esquerda do banco: no celular, centrada nele, a nota encostava no botão de reproduzir
  const tNota = rotulo({ texto: '', cls: 'nota', cy: 0 }); tNota.position.set(3.6, SG.y - .2, SG.z + .7); scene.add(tNota);

  // ---------- textos ----------
  const textosTodos = () => {
    tPar.forEach((r, k) => r.texto(T.pares[k][0], '= ' + T.pares[k][1]));
    tCur.forEach((r, k) => r.texto(T.pares[k][2]));
    tMed.forEach(m => m.r.texto(T.medidas[m.nome]));
    plaquinhas.forEach(pl => pl.tex.desenha(T.medidas[pl.nome]));
    tSB.texto(T.produtos); tSG.texto(T.banco, T.bancoSub); tSGc.texto(T.banco, T.bancoSub);
    tNiv.forEach((r, k) => r.texto(`${T.nivel} ${k + 1}`));
    tNota.texto(T.consulta);
    texRec.desenha(); texCapa.desenha(); estado.chave = '';
  };
  textosTodos();

  // ---------- câmera: perto dos produtos, quadro completo, livro, consulta e de volta ----------
  const camera = t => {
    if (t < 2.2) return ['inteiros', 'inteiros', 0];
    if (t < 4.6) return ['inteiros', 'geral', ease(sub(t, 2.2, 4.6))];
    if (t < 8.2) return ['geral', 'geral', 0];
    if (t < 9.3) return ['geral', 'livro', ease(sub(t, 8.2, 9.3))];
    if (t < 9.9) return ['livro', 'livro', 0];
    if (t < 10.6) return ['livro', 'consulta', ease(sub(t, 9.9, 10.6))];
    if (t < 14.3) return ['consulta', 'consulta', 0];
    if (t < 15.5) return ['consulta', 'geral', ease(sub(t, 14.3, 15.5))];
    if (t < 18.0) return ['geral', 'geral', 0];
    if (t < 19.6) return ['geral', 'inteiros', ease(sub(t, 18.0, 19.6))];
    return ['inteiros', 'inteiros', 0];
  };

  const a = V(), b = V();
  function update(t, p, palco) {
    // os produtos giram um pouco ao aparecer e voltam à pose inicial no fim do loop
    const giro = -.45 * (1 - ease(sub(t, .2, 1.6))) - .45 * ease(sub(t, 19.45, 20));
    giroB.rotation.y = giro * .6; giroS.rotation.y = giro;

    // camadas: afastam-se (vista explodida), descem para a fileira do meio e voltam no fim
    const lift = ss(sub(t, 1.7, 2.4));
    for (const L of camadas) {
      const kS = ease(sub(t, L.sai, L.sai + SAI_T)), kV = ease(sub(t, L.volta, L.volta + VOLTA_T));
      b.copy(L.slot).sub(L.giroW).addScaledVector(L.centro, -L.esc);
      if (kV > 0) {
        L.g.position.lerpVectors(b, L.base, kV); L.g.position.y += Math.sin(Math.PI * kV) * .3;
        L.g.scale.setScalar(lerp(L.esc, 1, kV));
      } else {
        a.copy(L.base); a.y += L.sobe * lift;
        L.g.position.lerpVectors(a, b, kS); L.g.position.y += Math.sin(Math.PI * kS) * .22;
        L.g.scale.setScalar(lerp(1, L.esc, kS));
      }
      if (L.fant) L.fant.opacity = .16 * ss(sub(kS, .05, .5)) * (1 - ss(sub(kV, .5, .95)));
      if (L.kit) { const kk = kV > 0 ? 1 - kV : kS; for (const pe of L.kit) pe.position.lerpVectors(pe.userData.canto, pe.userData.kit, kk); }
    }
    guiaM.opacity = .75 * ss(sub(t, 1.8, 2.3)) * (1 - ss(sub(t, 2.5, 3.0)));
    guias.forEach(g => { g.visible = guiaM.opacity > .01; });

    // ingredientes e peças: caem da camada até a bancada; no fim, sobem de volta para dentro dela
    for (const it of itens) {
      const kc = sub(t, it.cai, it.cai + .6), kr = sub(t, it.sobe, it.sobe + .5);
      it.g.visible = kc > 0 && kr < 1;
      if (!it.g.visible) continue;
      if (kr > 0) { it.g.position.y = lerp(YB, it.y0, ease(kr)); it.g.scale.setScalar(Math.max(.001, 1 - ss(sub(kr, .5, 1)))); }
      else {
        const q = Math.min(1, kc / .78);
        it.g.position.y = kc > .78 ? YB + Math.sin((kc - .78) / .22 * Math.PI) * .05 : lerp(it.y0, YB, q * q);
        it.g.scale.setScalar(Math.max(.001, ss(kc / .22)));
      }
    }

    // árvore dourada: cresce de cima para baixo e recolhe de baixo para cima
    const f = Math.min(sub(t, 5.2, 7.1), 1 - sub(t, 17.6, 18.2));
    for (const s of segs) {
      const k = clamp((f - s.f0) / (s.f1 - s.f0));
      s.m.visible = k > .001;
      if (!s.m.visible) continue;
      const len = s.a.distanceTo(s.b) * k;
      s.m.position.lerpVectors(s.a, s.b, k / 2);
      if (s.hor) s.m.scale.set(len, .03, .03); else s.m.scale.set(.03, len, .03);
    }

    // correspondências e plaquinhas de medida
    const fora = ss(sub(t, 17.5, 17.9));
    const vc = [.8, 5.8, 6.4, 7.0].map(c => ss(sub(t, c, c + .6)) * (1 - fora));
    tracos.forEach((tr, k) => { tr.im.count = Math.round(tr.n * vc[k]); });
    for (const pl of plaquinhas) { pl.piv.visible = vc[3] > .01; pl.piv.scale.y = Math.max(.001, ease(vc[3])); }

    // livro: abre quando a câmera chega; as telas acendem
    const abre = ease(sub(t, 8.4, 9.2)) * (1 - ease(sub(t, 18.1, 18.8)));
    pivE.rotation.y = lerp(Math.PI - LV.abre, LV.abre, abre);
    const folga = .065 * (1 - abre);
    pivE.position.set(-Math.sin(LV.abre) * folga, 0, Math.cos(LV.abre) * folga);
    livro.position.x = -(LV.w / 2 + .04) * Math.cos(LV.abre) * (1 - abre);
    const liga = ss(sub(t, 8.9, 9.4)) * (1 - ss(sub(t, 17.9, 18.3)));
    telaE.material.color.setScalar(lerp(.05, .95, liga)); telaD.material.color.setScalar(lerp(.05, 1, liga));

    // consulta recursiva: a espiral desce um nível a cada volta, e a árvore da tela acompanha
    const u = sub(t, 10.5, 14.2), vivo = 1 - ss(sub(t, 17.6, 18.0));
    espiral.geometry.setDrawRange(0, Math.floor(u * ESP.n) * 36);
    espM.opacity = (u > 0 ? .55 + .45 * (1 - ss(sub(t, 14.2, 14.9))) : 0) * vivo;
    cabeca.visible = aura.visible = u > 0 && u < 1;
    if (cabeca.visible) { helice.getPoint(u, cabeca.position); aura.position.copy(cabeca.position); }
    inst.vista = camera(t);
    // rótulos de cada vista: entram depois que a câmera para e saem antes de ela se mover,
    // para nunca ficarem cortados na borda durante o movimento
    const soB = 1 - janela(t, 7.95, 15.85, .3);                              // árvores (quadro de baixo)
    const soG = janela(t, 4.6, 8.15, .25) + janela(t, 15.5, 17.95, .25);     // bancos no quadro completo
    const soC = janela(t, 10.6, 14.3, .2);                                   // consulta
    for (let k = 0; k < 3; k++) {
      const chegou = ss(sub(u, k / 3, k / 3 + .05)) * vivo;
      const ativo = u < 1 ? janela(u, k / 3, (k + 1) / 3, .04) : 0;
      sg.atividade(2 - k, ativo * (.75 + .25 * Math.sin(t * 13 + k * 2)) + .2 * chegou);
      aneis[2 - k].material.opacity = (.2 + .7 * ativo) * chegou;
      tNiv[k].op(chegou * soC);
      const tp = ativo > .5 ? 'fluxo' : '';
      if (tNiv[k].ativo !== tp) { tNiv[k].tipo(tp); tNiv[k].ativo = tp; }
    }
    sb.atividade(1, janela(u, .02, .98, .05) * (.5 + .5 * Math.sin(t * 17)));
    sg.ocioso(t, .5); sb.ocioso(t, .5);
    let chave = '';
    estado.linhas.forEach((r, i) => {
      const [a0, a1] = JAN[i];
      r.v = ss(sub(u, a0, a1)); r.hl = r.v * (1 - ss(sub(u, a1, a1 + .1)));
      chave += Math.round(r.v * 10) + '.' + Math.round(r.hl * 5) + ',';
    });
    for (const [pi, fs] of Object.entries(FILHOS)) estado.linhas[+pi].aberto = fs.some(j => estado.linhas[j].v > .02);
    if (chave !== estado.chave) { estado.chave = chave; texApp.desenha(); }

    // rótulos: os das árvores com o quadro de baixo; os dos bancos e da consulta com o livro
    tPar.forEach((r, k) => r.op(vc[k] * soB)); tCur.forEach((r, k) => r.op(vc[k] * soB));
    tMed.forEach(m => m.r.op(vc[3] * soB));
    tSB.op(soG); tSG.op(soG); tSGc.op(soC); tNota.op(soC);
  }

  const caixaV = (x0, x1, y0, y1, z0, z1) => {
    const v = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v.push(V(x, y, z));
    return v;
  };
  const inst = {
    scene, encaram: [],
    vistas: {
      geral: caixaV(-7.45, 7.45, -.05, 8.05, -2.4, .95),
      inteiros: caixaV(-5.4, 5.4, 3.9, 8.2, -1.8, .6),
      livro: caixaV(-2.55, 2.55, 5.6, 8.25, 0, .55),
      consulta: caixaV(-.35, 5.5, 5.45, 8.35, -2.2, .6)
    },
    sombra: caixaV(-7.8, 7.8, 0, 8.6, -3, 1.3),
    vista: ['inteiros', 'inteiros', 0],
    update,
    lang(l, tx) { T = tx; textosTodos(); }
  };
  return inst;
}
