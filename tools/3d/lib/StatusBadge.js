// StatusBadge: selo de check verde, exclamação âmbar ou X vermelho, com animação de aparecer.
// O selo fica de frente para +Z; a cena o coloca na lista "encaram" para olhar para a câmera.
import * as THREE from 'three';
import { COR, brilho, volta } from './core.js';

function barra(g, m, x1, y1, x2, y2, esp) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(L + esp * .6, esp), m);
  b.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0);
  b.rotation.z = Math.atan2(dy, dx);
  g.add(b);
}

export function StatusBadge(tipo = 'ok', o = {}) {
  const r = o.raio ?? .2;
  const cor = { ok: COR.ok, alerta: COR.alerta, erro: COR.erro }[tipo] || COR.ok;
  const g = new THREE.Group();
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .05, 40),
    new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: .5, roughness: .45 }));
  disco.rotation.x = Math.PI / 2;
  disco.castShadow = true;
  const ic = new THREE.Group(), m = brilho('#FFFFFF');
  const e = r * .2;
  if (tipo === 'ok') { barra(ic, m, -r * .42, r * .02, -r * .12, -r * .3, e); barra(ic, m, -r * .12, -r * .3, r * .45, r * .3, e); }
  else if (tipo === 'erro') { barra(ic, m, -r * .36, -r * .36, r * .36, r * .36, e); barra(ic, m, -r * .36, r * .36, r * .36, -r * .36, e); }
  else {
    barra(ic, m, 0, -r * .06, 0, r * .5, e);
    const p = new THREE.Mesh(new THREE.CircleGeometry(e * .62, 16), m);
    p.position.y = -r * .38; ic.add(p);
  }
  ic.position.z = .028;
  g.add(disco, ic);
  return Object.assign(g, {
    // p de 0 a 1: cresce com um leve repique
    mostra(p) { g.visible = p > .002; g.scale.setScalar(Math.max(1e-4, volta(p))); return g; }
  }).mostra(0);
}
