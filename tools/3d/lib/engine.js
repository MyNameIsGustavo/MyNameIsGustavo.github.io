// Motor das cenas 3D. A página tem um único contexto WebGL: o renderer nasce com a primeira cena
// e passa de uma cena para a outra. Só uma cena fica montada por vez; ao sair, ela libera
// geometrias, materiais, texturas e a sombra (destroi). Longe da tela, a cena dorme: o canvas
// encolhe para 1×1 e a sombra é liberada, sem destruir o contexto (destruir gera avisos no
// console e custa recriar). Um único laço de animação desenha a cena visível que está tocando.
import * as THREE from 'three';
import { AZ, EL, progresso, fontes, lerp } from './core.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';

// Luz difusa do RoomEnvironment do three.js em harmônicos esféricos, calculada uma vez fora do site.
// Dá o mesmo preenchimento suave do mapa de ambiente sem gerá-lo a cada contexto WebGL
// (o gerador do three.js também enche o console do Firefox de avisos).
const SH_SALA = [3.7443, 1.7552, 1.6379, .2751, .2149, 1.089, 1.2234, -.3486, -.6103];

const palcos = new Set();
let raf = 0, ultimo = 0;
// o renderer da página, a cena que está com ele e o ajuste de desempenho do aparelho
let R = null, dono = null;
let PR = Math.min(window.devicePixelRatio || 1, 2), alterna = false;

// uma vista é uma lista de pontos ou uma Box3; devolve os pontos
const cantos = b => Array.isArray(b) ? b : Array.from({ length: 8 }, (_, i) =>
  new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));

function renderer() {
  if (R) return R;
  // antialiasing só em telas 1×; em telas densas o serrilhado quase não aparece e o MSAA pesa
  const aa = PR < 1.5, cv0 = document.createElement('canvas');
  cv0.style.display = 'block';   // como o canvas que o three.js criaria
  // o contexto é aberto aqui, e não pelo three.js: sem WebGL 2 ele escreveria um erro no console
  // antes de a página trocar a animação pela descrição
  const gl = cv0.getContext('webgl2', { alpha: true, depth: true, stencil: false, antialias: aa, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('webgl');
  const r = new THREE.WebGLRenderer({ canvas: cv0, context: gl, antialias: aa, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0x000000, 0);
  r.shadowMap.enabled = true;
  // sombra VSM: macia e sem a comparação de profundidade com filtro linear que o Firefox aponta no console
  r.shadowMap.type = THREE.VSMShadowMap;
  r.setPixelRatio(PR);
  r.setSize(1, 1, false);
  const cv = r.domElement;
  cv.className = 'ap-gl';
  cv.setAttribute('aria-hidden', 'true');
  cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); if (R === r) perde(); });
  R = r;
  return r;
}

// Há WebGL? Testa criando o próprio renderer da página, para não abrir um segundo contexto.
export function temWebGL() {
  try { renderer(); return true; } catch (e) { return false; }
}

// o navegador derrubou o contexto (falta de memória, troca de GPU): o próximo quadro cria outro
function perde() {
  const r = R, p = dono;
  R = null; dono = null;
  try { r.dispose(); } catch (e) { /* contexto já perdido */ }
  r.domElement.remove();
  if (p) { const sh = p.sol.shadow; sh.map = null; sh.mapPass = null; p.dormindo = false; p.ligado = false; }
  pede();
}

// devolve à GPU tudo o que a cena usou
function libera(raiz) {
  const tex = new Set();
  raiz.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.isInstancedMesh) o.dispose();
    for (const m of [].concat(o.material || [])) {
      for (const v of Object.values(m)) if (v && v.isTexture) tex.add(v);
      m.dispose();
    }
  });
  tex.forEach(t => t.dispose());
}

function quadro(now) {
  raf = 0;
  const dt = ultimo ? Math.min(.05, (now - ultimo) / 1000) : 0;
  ultimo = now;
  let anima = false;
  for (const p of palcos) {
    if (!p._vis) continue;
    if (!p.r) { p.acorda(); continue; }
    if (p.dormindo) p.acorda();
    if (p.tocando) { p.t = (p.t + dt) % p.dur; p.sujo = true; anima = true; }
    if (p.sujo) {
      p.sujo = false;
      try { p.desenha(); } catch (err) { console.error(err); p.tocando = false; }
      if (p.tocando) p.medeFps(dt);
      if (p.opt.aoQuadro) p.opt.aoQuadro(p.t, p);
    }
  }
  if (anima) raf = requestAnimationFrame(quadro); else ultimo = 0;
}
const pede = () => { if (!raf) raf = requestAnimationFrame(quadro); };

class Palco {
  constructor(el, cena, opt) {
    this.el = el; this.cena = cena; this.opt = opt;
    this.dur = cena.DURACAO;
    this.t = opt.parado ? cena.FINAL : 0;
    this.tocando = !opt.parado;
    this._vis = false; this._perto = true; this.sujo = true;
    this.w = 0; this.h = 0;
    this.cache = new Map();
    this.qp = new THREE.Quaternion();
    this.fps = { acc: 0, n: 0 };
  }

  // o renderer só é deste palco depois de o canvas entrar no palco
  get r() { return dono === this && this.ligado ? R : null; }
  get cancelado() { return this.morto || (this.opt.cancelado && this.opt.cancelado()); }

  async monta() {
    const el = this.el;
    this.l2 = new CSS2DRenderer(); this.l2.domElement.className = 'ap-l2';
    this.l2.domElement.setAttribute('aria-hidden', 'true');
    const cfg = this.cena.CAMERA || {};
    const az = this.az = cfg.az ?? AZ, ev = this.elv = cfg.el ?? EL;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 600);
    this.inst = await this.cena.build({ lang: this.opt.lang, textos: this.opt.textos, palco: this });
    const s = this.scene = this.inst.scene;
    // sem mapa de ambiente o metal reflete só as luzes; mais fosco, ele não escurece
    s.traverse(o => {
      for (const m of [].concat(o.material || [])) {
        if (m.metalness > 0 && !m.userData.semAmbiente) { m.metalness *= .35; m.userData.semAmbiente = true; }
      }
    });

    // câmera fixa no ângulo da cena; o enquadramento muda só pelo retângulo ortográfico
    const geral = cantos(this.inst.vistas.geral);
    const c = new THREE.Vector3();
    geral.forEach(p => c.add(p)); c.multiplyScalar(1 / geral.length);
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(ev), Math.sin(ev), Math.cos(az) * Math.cos(ev));
    this.cam.position.copy(c).addScaledVector(dir, 120);
    this.cam.lookAt(c);
    this.cam.updateMatrixWorld();

    // luz principal suave do alto à esquerda, preenchimento frio à direita, ambiente baixo
    const cima = new THREE.Vector3(0, 1, 0);
    const esq = new THREE.Vector3(-Math.cos(az), 0, Math.sin(az));
    const frente = new THREE.Vector3(Math.sin(az), 0, Math.cos(az));
    const kd = esq.clone().multiplyScalar(.8).addScaledVector(cima, 1.7).addScaledVector(frente, .5).normalize();
    const fd = esq.clone().multiplyScalar(-1).addScaledVector(cima, .55).addScaledVector(frente, .2).normalize();
    const key = this.sol = new THREE.DirectionalLight('#FFF4E4', 2.2);
    key.position.copy(c).addScaledVector(kd, 60); key.target.position.copy(c);
    key.castShadow = true;
    // 1024 basta: a sombra VSM é desfocada, e o mapa cobre a cena inteira
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 4; key.shadow.bias = -.0004; key.shadow.normalBias = .025;
    // a sombra cobre a vista geral (ou a área indicada pela cena)
    const tc = new THREE.OrthographicCamera();
    tc.position.copy(key.position); tc.lookAt(c); tc.updateMatrixWorld();
    const v = new THREE.Vector3();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const p of this.inst.sombra ? cantos(this.inst.sombra) : geral) {
      v.copy(p).applyMatrix4(tc.matrixWorldInverse);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z);
    }
    const sc = key.shadow.camera;
    sc.left = x0 - .5; sc.right = x1 + .5; sc.top = y1 + .5; sc.bottom = y0 - .5;
    sc.near = Math.max(.1, -z1 - 4); sc.far = -z0 + 4;
    sc.updateProjectionMatrix();
    const fill = new THREE.DirectionalLight('#9DB6E0', .75);
    fill.position.copy(c).addScaledVector(fd, 60); fill.target.position.copy(c);
    const amb = new THREE.HemisphereLight('#C8D3E8', '#0B1424', .4);
    const sh = new THREE.SphericalHarmonics3();
    sh.coefficients.forEach((c, i) => c.setScalar(SH_SALA[i]));
    const sonda = new THREE.LightProbe(sh, this.cena.AMBIENTE ?? .32);
    s.add(key, key.target, fill, fill.target, amb, sonda);

    if (this.cancelado) { this.destroi(); throw new Error('cancelado'); }
    el.append(this.l2.domElement);
    palcos.add(this);
    this.ro = new ResizeObserver(() => this.mede());
    this.ro.observe(el);
    this.mede(true);
    await this.acorda();
  }

  // garante o renderer para este palco: acorda o que dorme ou pega o renderer da página
  acorda() {
    if (this.morto) return Promise.resolve();
    if (this.r) {
      if (this.dormindo) { this.dormindo = false; R.setSize(this.w, this.h, false); this.sujo = true; pede(); }
      return Promise.resolve();
    }
    if (!this.acordando) this.acordando = this.assume().finally(() => { this.acordando = null; });
    return this.acordando;
  }

  async assume() {
    if (dono && dono !== this) dono.solta();
    const r = renderer();
    dono = this;
    r.setSize(this.w, this.h, false);
    this.inst.update(this.t, progresso(this.cena.TIMELINE, this.t), this);
    this.enquadra();
    // compila os shaders sem travar a página quando o navegador permite; senão, compila no primeiro quadro
    if (r.extensions.has('KHR_parallel_shader_compile')) {
      try { await r.compileAsync(this.scene, this.cam); } catch (e) { /* idem */ }
    }
    if (this.cancelado || dono !== this || R !== r) return;
    this.el.prepend(r.domElement);
    this.ligado = true;
    this.dormindo = false;
    this.sujo = true;
    // o palco pode ter se afastado enquanto os shaders compilavam
    if (!this._perto && !this._vis) this.dorme(); else pede();
  }

  // outro palco pegou o renderer
  solta() {
    if (dono !== this) return;
    dono = null; this.ligado = false; this.dormindo = false; this.pronto = false;
    this.el.classList.remove('ready');
    if (R) { R.domElement.remove(); R.setSize(1, 1, false); }
    const sh = this.sol.shadow; sh.dispose(); sh.map = null; sh.mapPass = null;
  }

  // longe da tela: libera o buffer de desenho e o mapa de sombra, mantendo o contexto
  dorme() {
    if (!this.r || this.dormindo) return;
    this.dormindo = true;
    R.setSize(1, 1, false);
    const sh = this.sol.shadow;
    sh.dispose(); sh.map = null; sh.mapPass = null;
  }

  // a cena sai da página: devolve à GPU tudo o que ela usou e solta o renderer
  destroi() {
    if (this.morto) return;
    this.morto = true;
    this.tocando = false;
    palcos.delete(this);
    if (this.ro) this.ro.disconnect();
    if (dono === this) {
      dono = null;
      if (R) { R.domElement.remove(); R.setSize(1, 1, false); R.renderLists.dispose(); }
    }
    this.ligado = false;
    if (this.sol) this.sol.shadow.dispose();
    if (this.scene) libera(this.scene);
    if (this.l2) this.l2.domElement.remove();
    // só tira o "pronto" se foi este palco que o pôs: uma montagem cancelada que termina depois
    // da seguinte, no mesmo elemento, não pode esconder a cena nova atrás do esqueleto
    if (this.pronto) { this.pronto = false; this.el.classList.remove('ready'); }
  }

  mede(forca) {
    const b = this.el.getBoundingClientRect();
    const w = Math.max(2, Math.round(b.width)), h = Math.max(2, Math.round(b.height));
    if (!forca && w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    this.cache.clear();
    if (this.r && !this.dormindo) R.setSize(w, h, false);
    this.l2.setSize(w, h);
    this.estreito = w < 480;
    this.sujo = true; pede();
  }

  // se o aparelho não sustenta ~30 fps, reduz a densidade de pixels aos poucos e depois a sombra
  medeFps(dt) {
    if (!dt) return;
    const f = this.fps;
    f.acc += dt; f.n++;
    if (f.acc < 2) return;
    const media = f.acc / f.n;
    f.acc = 0; f.n = 0;
    if (media <= 1 / 28) return;
    if (PR > 1) {
      PR = Math.max(1, PR - .25);
      if (R) { R.setPixelRatio(PR); if (this.r && !this.dormindo) R.setSize(this.w, this.h, false); }
    } else alterna = true;
  }

  set visivel(v) { this._vis = v; if (v) { this.sujo = true; pede(); } else if (!this._perto) this.dorme(); }
  get visivel() { return this._vis; }
  set perto(v) { this._perto = v; if (v) this.acorda(); else if (!this._vis) this.dorme(); }
  tocar() { this.tocando = true; this.sujo = true; pede(); }
  pausar() { this.tocando = false; }
  vaiPara(t) { this.t = ((t % this.dur) + this.dur) % this.dur; this.sujo = true; pede(); }
  idioma(lang, textos) { this.inst.lang(lang, textos); this.sujo = true; pede(); }

  retangulo(nome) {
    let q = this.cache.get(nome);
    if (q) return q;
    const inv = this.cam.matrixWorldInverse, v = new THREE.Vector3();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of cantos(this.inst.vistas[nome])) {
      v.copy(p).applyMatrix4(inv);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    let w = x1 - x0, h = y1 - y0;
    const a = this.w / this.h;
    if (w / h > a) h = w / a; else w = h * a;
    const m = 1 + (this.cena.MARGEM ?? .06);
    q = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: w * m, h: h * m };
    this.cache.set(nome, q);
    return q;
  }

  enquadra() {
    const [a, b, k] = this.inst.vista || ['geral', 'geral', 0];
    const A = this.retangulo(a), B = this.retangulo(b);
    let x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k), w = lerp(A.w, B.w, k), h = lerp(A.h, B.h, k);
    // movimento lento de câmera: aproxima 3% e desliza um pouco, voltando ao início no fim do loop
    const f = this.t / this.dur * Math.PI * 2;
    const z = 1 - .03 * (.5 - .5 * Math.cos(f));
    w *= z; h *= z;
    x += .012 * w * Math.sin(f);
    // no celular a câmera recua um pouco para a cena caber com os rótulos
    if (this.w < 520) { w *= 1.06; h *= 1.06; }
    const c = this.cam;
    c.left = x - w / 2; c.right = x + w / 2; c.top = y + h / 2; c.bottom = y - h / 2;
    c.updateProjectionMatrix();
  }

  desenha() {
    const s = this.scene, r = this.r;
    this.inst.update(this.t, progresso(this.cena.TIMELINE, this.t), this);
    this.enquadra();
    s.updateMatrixWorld();
    for (const o of this.inst.encaram || []) {
      o.parent.getWorldQuaternion(this.qp);
      o.quaternion.copy(this.qp.invert().multiply(this.cam.quaternion));
    }
    if (alterna) { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = (this.nq = (this.nq || 0) + 1) % 2 === 0 || !this.sol.shadow.map; }
    r.render(s, this.cam);
    this.l2.render(s, this.cam);
    if (!this.pronto) { this.pronto = true; this.el.classList.add('ready'); if (this.opt.aoPronto) this.opt.aoPronto(this); }
  }
}

// Monta a cena no elemento e devolve o palco. Com opt.cancelado(), a montagem para no meio
// quando o visitante já trocou de aba (rejeita com 'cancelado').
export async function palco(el, cena, opt = {}) {
  await fontes();
  const p = new Palco(el, cena, opt);
  if (p.cancelado) throw new Error('cancelado');
  await p.monta();
  if (p.cancelado) { p.destroi(); throw new Error('cancelado'); }
  return p;
}

// para os testes: quantos contextos e programas estão vivos
export function estado() {
  return { renderer: !!R, dono: !!dono, palcos: palcos.size, programas: R ? R.info.programs.length : 0, geometrias: R ? R.info.memory.geometries : 0, texturas: R ? R.info.memory.textures : 0 };
}
