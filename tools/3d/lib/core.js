// Núcleo das cenas 3D: paleta, matemática, materiais, geometrias,
// texturas de texto e rótulos em HTML. Tudo procedural.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

export { RoundedBoxGeometry, CSS2DObject };

// Paleta: tokens de styles.css (:root) e as cores de status aprovadas.
// Os tons "derivados" são misturas dos tokens do site para as superfícies 3D.
export const COR = {
  bg: '#0B1424', bg2: '#111C2F', bg3: '#08101C', land: '#1B2537',
  ouro: '#C9A96E', ouro2: '#DCC28F',            // --gold, --gold-2 (fluxo de dados)
  marfim: '#ECE8E1', prata: '#AFB4BD', cinza: '#8E96A4',
  terra: '#AB5A48', mostarda: '#BA9649', petroleo: '#249F9C', violeta: '#7469AE',
  ok: '#5FBF8A', alerta: '#E89B3C', erro: '#E0574A',
  // derivados
  marinho: '#1D2F4D', marinho2: '#2B4268', piso: '#152238', piso2: '#1A2A44',
  borda: '#24365A', papel: '#F2EEE6', osso: '#D9D3C8', aco: '#7C8698'
};

// Câmera padrão: ortográfica, 45° de azimute e 30° de elevação.
export const AZ = Math.PI / 4;
export const EL = Math.PI / 6;

// ---------- matemática ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const saida = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
export const volta = x => { x = clamp(x); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
// fração de p dentro da janela [a, b]
export const sub = (p, a, b) => clamp((p - a) / (b - a));
// sobe em [a, a+r], fica em 1 e desce em [b-r, b]
export const janela = (t, a, b, r = .25) => ss((t - a) / r) * (1 - ss((t - (b - r)) / r));
export const onda = (t, hz = 1) => .5 - .5 * Math.cos(t * hz * Math.PI * 2);

// Posição no chão alinhada à tela: s anda para a direita, q vem na direção de quem olha.
export const P = (s, q, y = 0, az = AZ) => new THREE.Vector3(
  s * Math.cos(az) + q * Math.sin(az), y, -s * Math.sin(az) + q * Math.cos(az));

// Vista alinhada à tela: faixa de s, q e y. Devolve os 8 cantos, para enquadrar a câmera.
export function vista(s0, s1, q0, q1, y0, y1, az = AZ) {
  const v = [];
  for (const s of [s0, s1]) for (const q of [q0, q1]) for (const y of [y0, y1]) v.push(P(s, q, y, az));
  return v;
}

// ---------- timeline ----------
// Cada etapa é { inicio, duracao, acao }. progresso() devolve o avanço (0 a 1) de cada ação.
export function progresso(timeline, t) {
  const p = {};
  for (const e of timeline) p[e.acao] = clamp((t - e.inicio) / e.duracao);
  return p;
}

// ---------- materiais e geometrias ----------
const MATS = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  let m = MATS.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: .82, metalness: 0, ...o }); MATS.set(k, m); }
  return m;
}
// material exclusivo, para o que muda de cor ou brilho na animação
export const matU = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, metalness: 0, ...o });
export const vidro = (o = {}) => new THREE.MeshStandardMaterial({
  color: '#C9DBF2', roughness: .12, metalness: 0, transparent: true, opacity: .16, depthWrite: false, ...o });
export const brilho = (color, o = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...o });
export const halo = (color, opacity = .3) => new THREE.MeshBasicMaterial({
  color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

const GEOS = new Map();
// cantos pequenos não precisam de muitos segmentos: na tela eles têm poucos pixels
export function rbox(w, h, d, r = .05, seg) {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  seg = seg ?? (r < .025 ? 1 : r < .07 ? 2 : 3);
  const k = [w, h, d, r, seg].join();
  let g = GEOS.get(k);
  if (!g) { g = new RoundedBoxGeometry(w, h, d, seg, r); GEOS.set(k, g); }
  return g;
}
export function mesh(geo, material, sombra = true) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = sombra; m.receiveShadow = true;
  return m;
}
// caixa arredondada apoiada no chão (y da base = 0)
export function bloco(w, h, d, color, o = {}, r = .05) {
  const m = mesh(rbox(w, h, d, r), typeof color === 'string' ? mat(color, o) : color);
  m.position.y = h / 2;
  return m;
}
export function grupo(...filhos) { const g = new THREE.Group(); filhos.forEach(f => f && g.add(f)); return g; }

// perfil de "pastilha" com cantos arredondados, para LatheGeometry
export function pastilha(R, h, b, n = 5) {
  const v = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; v.push(new THREE.Vector2(R - b + Math.cos(a) * b, b + Math.sin(a) * b)); }
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; v.push(new THREE.Vector2(R - b + Math.cos(a) * b, h - b + Math.sin(a) * b)); }
  v.push(new THREE.Vector2(0, h));
  return v;
}

// chão que só recebe sombra: o fundo em gradiente vem do CSS, sem horizonte
export function chao(tam = 60, opacity = .34) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.ShadowMaterial({ opacity, color: '#02060D' }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.renderOrder = -1;
  return m;
}

// ---------- texto ----------
export const FONTE = '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
let fontesP = null;
export function fontes() {
  if (!fontesP) fontesP = (document.fonts && document.fonts.load
    ? Promise.all(['500 40px "IBM Plex Sans"', '600 40px "IBM Plex Sans"', '400 40px "IBM Plex Sans"'].map(f => document.fonts.load(f)))
      .then(() => document.fonts.ready) : Promise.resolve()).catch(() => {});
  return fontesP;
}
export function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
// escreve uma linha, reduzindo a fonte até caber em maxW
export function linha(c, txt, x, y, maxW, px, peso = 600, cor = COR.marfim, alinha = 'left') {
  let s = px;
  c.font = `${peso} ${s}px ${FONTE}`;
  while (s > 8 && c.measureText(txt).width > maxW) { s -= 1; c.font = `${peso} ${s}px ${FONTE}`; }
  c.fillStyle = cor; c.textAlign = alinha; c.textBaseline = 'middle';
  c.fillText(txt, x, y);
  return s;
}
// textura desenhada em canvas; redesenhe com tex.desenha(...)
export function textura(w, h, desenho) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  tex.desenha = (...a) => { c.clearRect(0, 0, w, h); desenho(c, w, h, ...a); tex.needsUpdate = true; };
  return tex;
}
// plano com textura que fica de frente (+Z)
export function placaTex(w, h, tex, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, ...o }));
  return m;
}

// ---------- rótulos em HTML ----------
// tipo: '' | 'ok' | 'alerta' | 'erro' | 'fluxo'; sec: rótulo secundário (some abaixo de 480 px)
export function rotulo(o = {}) {
  const el = document.createElement('div');
  const b = document.createElement('b'); el.append(b);
  let sm = null;
  if (o.sub !== undefined) { sm = document.createElement('small'); if (o.subSec) sm.className = 'ap-sec'; el.append(sm); }
  const obj = new CSS2DObject(el);
  obj.center.set(o.cx ?? .5, o.cy ?? 1);
  const cls = tp => { el.className = 'ap-tag' + (tp ? ' ' + tp : '') + (o.sec ? ' ap-sec' : '') + (o.cls ? ' ' + o.cls : ''); };
  cls(o.tipo);
  obj.tipo = cls;
  obj.texto = (t, s) => { b.textContent = t; if (sm && s !== undefined) sm.textContent = s; };
  obj.op = v => { obj.visible = v > .02; if (obj.visible) el.style.opacity = Math.min(1, v).toFixed(3); };
  obj.texto(o.texto || '', o.sub);
  if (o.pos) obj.position.copy(o.pos);
  return obj;
}
