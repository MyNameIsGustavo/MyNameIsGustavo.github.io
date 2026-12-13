// DatabaseCylinder: três camadas empilhadas, faixa de rótulo e luzes de atividade por camada.
// variante "moderno" (fosco, com detalhe na cor de destaque) ou "legado"
// (metal escovado vermelho-terroso com rebites).
import * as THREE from 'three';
import { COR, AZ, mat, matU, mesh, pastilha, rotulo } from './core.js';

let escovado = null;
function texEscovado() {
  if (escovado) return escovado;
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 512;
  const c = cv.getContext('2d');
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#c8c8c8'; c.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y++) {
    const v = 150 + rnd() * 105 | 0;
    c.globalAlpha = .5; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(0, y, 64, 1);
  }
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const rough = new THREE.CanvasTexture(cv);
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;
  escovado = { map, rough };
  return escovado;
}

export function DatabaseCylinder(o = {}) {
  const legado = o.variante === 'legado';
  const R = o.raio ?? .8, H = o.altura ?? 1.5;
  const cor = o.cor ?? (legado ? COR.terra : COR.marinho2);
  const frente = o.frente ?? AZ;               // ângulo voltado para a câmera
  const gap = .07, lh = (H - 2 * gap) / 3, bev = Math.min(.09, lh * .22);
  const g = new THREE.Group();

  const geo = new THREE.LatheGeometry(pastilha(R, lh, bev), 56);
  let m;
  if (legado) {
    const t = texEscovado();
    m = new THREE.MeshStandardMaterial({ color: cor, metalness: .55, roughness: .4, map: t.map, roughnessMap: t.rough });
  } else m = mat(cor, { roughness: .55, metalness: .06 });

  const nucleo = mesh(new THREE.CylinderGeometry(R * .92, R * .92, H - .04, 48), mat('#08111E', { roughness: .9 }));
  nucleo.position.y = H / 2;
  g.add(nucleo);

  const leds = [];
  for (let i = 0; i < 3; i++) {
    const c = mesh(geo, m);
    c.position.y = i * (lh + gap);
    g.add(c);
    // três luzinhas de atividade por camada, à direita da faixa
    const fila = [];
    for (let j = 0; j < 3; j++) {
      const a = frente + .62 + j * .13;
      const l = new THREE.Mesh(new THREE.SphereGeometry(.032, 10, 8),
        matU('#1E2A3D', { emissive: o.luz ?? COR.ouro2, emissiveIntensity: 0, roughness: .4 }));
      l.position.set(Math.sin(a) * (R + .004), c.position.y + lh * .5, Math.cos(a) * (R + .004));
      g.add(l); fila.push(l);
    }
    leds.push(fila);
  }

  // faixa de rótulo na camada do meio, voltada para a câmera
  const fy = lh + gap + lh * .5;
  const faixa = mesh(new THREE.CylinderGeometry(R + .01, R + .01, lh * .46, 48, 1, true, frente - .5, 1.0),
    mat(o.faixa ?? (legado ? '#6E3A2F' : COR.ouro), { roughness: .5, metalness: legado ? .4 : .15 }), false);
  faixa.position.y = fy;
  g.add(faixa);

  if (legado) {
    // rebites em volta de cada camada
    const n = 30, rebite = new THREE.SphereGeometry(.026, 6, 4);
    const im = new THREE.InstancedMesh(rebite, mat('#D8C4B8', { metalness: .7, roughness: .3 }), n * 6);
    const M = new THREE.Matrix4();
    let k = 0;
    for (let i = 0; i < 3; i++) for (const yy of [bev + .05, lh - bev - .05]) for (let j = 0; j < n; j++) {
      const a = j / n * Math.PI * 2;
      M.makeTranslation(Math.sin(a) * (R + .006), i * (lh + gap) + yy, Math.cos(a) * (R + .006));
      im.setMatrixAt(k++, M);
    }
    im.castShadow = false;
    g.add(im);
  } else if (o.detalhe) {
    const anel = new THREE.Mesh(new THREE.TorusGeometry(R * .78, .018, 8, 64),
      matU(o.detalhe, { emissive: o.detalhe, emissiveIntensity: .6 }));
    anel.rotation.x = Math.PI / 2; anel.position.y = H + .002;
    g.add(anel);
  }

  let tag = null;
  if (o.rotulo) {
    tag = rotulo({ texto: o.rotulo, sub: o.sub, subSec: o.subSecundario ?? true, sec: o.secundario, cx: .5, cy: o.rotuloEm === 'faixa' ? .5 : 1 });
    if (o.rotuloEm === 'faixa') tag.position.set(Math.sin(frente) * (R + .05), fy, Math.cos(frente) * (R + .05));
    else tag.position.set(0, H + .28, 0);
    g.add(tag);
  }

  return Object.assign(g, {
    topo: H, raio: R, rotulo: tag,
    // acende as luzes de uma camada (0 = de baixo); v de 0 a 1
    atividade(i, v) { for (const l of leds[i]) l.material.emissiveIntensity = v * 2.4; },
    todas(v) { for (let i = 0; i < 3; i++) this.atividade(i, v); },
    // piscar discreto em repouso
    ocioso(t, f = 1) {
      for (let i = 0; i < 3; i++) leds[i].forEach((l, j) => {
        const on = Math.sin(t * (1.7 + i * .9 + j * .6) + i * 2 + j) > .55 ? .35 : .05;
        l.material.emissiveIntensity = Math.max(l.material.emissiveIntensity, on * 2.4 * f);
      });
    }
  });
}
