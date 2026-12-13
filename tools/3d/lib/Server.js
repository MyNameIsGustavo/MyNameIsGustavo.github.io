// Server: bloco vertical com luzes de status. Com { vidro: true }, a lateral +X é de vidro
// e g.interior recebe o conteúdo de dentro. A frente (+Z) tem as luzes e a ventilação.
import * as THREE from 'three';
import { COR, mat, matU, mesh, rbox, vidro } from './core.js';

export function Server(o = {}) {
  const w = o.w ?? .9, h = o.h ?? 1.9, d = o.d ?? 1.0, t = .07;
  const m = mat(o.cor ?? COR.marinho2, { roughness: .6, metalness: .1 });
  const g = new THREE.Group();
  const add = (W, H, D, x, y, z, mm = m) => { const p = mesh(rbox(W, H, D, .03), mm); p.position.set(x, y, z); g.add(p); return p; };
  if (!o.vidro) add(w, h, d, 0, h / 2, 0, m);
  else {
    add(t, h, d, -w / 2 + t / 2, h / 2, 0);
    add(w, t, d, 0, h - t / 2, 0);
    add(w, t, d, 0, t / 2, 0);
    add(w, h, t, 0, h / 2, -d / 2 + t / 2);
    add(w, h, t, 0, h / 2, d / 2 - t / 2);
    const v = new THREE.Mesh(new THREE.BoxGeometry(.02, h - 2 * t, d - 2 * t), vidro({ opacity: .18 }));
    v.position.set(w / 2 - .02, h / 2, 0); v.renderOrder = 3;
    g.add(v);
    const fr = mat(COR.aco, { metalness: .4, roughness: .4 });
    add(.04, h, .05, w / 2 - .02, h / 2, d / 2 - .025, fr);
    add(.04, h, .05, w / 2 - .02, h / 2, -d / 2 + .025, fr);
    g.interior = new THREE.Group();
    g.interior.position.set(.04, h / 2, 0);
    g.add(g.interior);
  }
  const leds = [];
  const n = o.luzes ?? 5;
  for (let i = 0; i < n; i++) {
    const l = new THREE.Mesh(rbox(.1, .04, .02, .008), matU('#223047', { emissive: i % 3 === 2 ? COR.ouro2 : COR.ok, emissiveIntensity: 0 }));
    l.position.set(-w / 2 + .2, h - .28 - i * .12, d / 2 + .004);
    g.add(l); leds.push(l);
  }
  for (let i = 0; i < 6; i++) {
    const r = mesh(rbox(w * .42, .024, .012, .005), mat('#0A1220'), false);
    r.position.set(.1, .32 + i * .08, d / 2 + .003);
    g.add(r);
  }
  return Object.assign(g, {
    altura: h,
    luzes(tt, f = 1) {
      leds.forEach((l, i) => { l.material.emissiveIntensity = (Math.sin(tt * (2.3 + i * .8) + i * 1.7) > .15 ? 1.8 : .12) * f; });
    }
  });
}
