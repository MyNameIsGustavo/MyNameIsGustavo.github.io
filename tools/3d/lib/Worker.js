// Worker: pessoa estilizada sem rosto (cápsula + esfera), de frente para +Z.
// variante 'analista' (camisa e crachá) ou 'operario' (avental e boné).
import * as THREE from 'three';
import { COR, mat, mesh, rbox } from './core.js';

export function Worker(o = {}) {
  const op = o.variante === 'operario';
  const roupa = o.cor ?? (op ? '#56657D' : '#34496D');
  const g = new THREE.Group();
  const corpo = mesh(new THREE.CapsuleGeometry(.19, .6, 6, 16), mat(roupa, { roughness: .85 }));
  corpo.position.y = .49;
  const cabeca = mesh(new THREE.SphereGeometry(.165, 22, 16), mat(o.pele ?? COR.osso, { roughness: .7 }));
  cabeca.position.y = 1.17;
  g.add(corpo, cabeca);
  const bracos = [-1, 1].map(lado => {
    const piv = new THREE.Group();
    piv.position.set(lado * .235, .8, 0);
    const b = mesh(new THREE.CapsuleGeometry(.055, .34, 4, 10), mat(roupa, { roughness: .85 }));
    b.position.y = -.2;
    piv.add(b);
    g.add(piv);
    return piv;
  });
  if (op) {
    const avental = mesh(rbox(.3, .52, .05, .02), mat('#C9C1B2', { roughness: .9 }));
    avental.position.set(0, .48, .175);
    avental.rotation.x = -.05;
    const bone = mesh(new THREE.CylinderGeometry(.17, .17, .07, 22), mat('#3B4A63', { roughness: .8 }));
    bone.position.y = 1.29;
    const aba = mesh(rbox(.2, .025, .14, .01), mat('#3B4A63', { roughness: .8 }));
    aba.position.set(0, 1.27, .17);
    g.add(avental, bone, aba);
  } else {
    const cracha = mesh(rbox(.08, .11, .02, .01), mat(COR.marfim, { roughness: .6 }), false);
    cracha.position.set(.08, .72, .19);
    g.add(cracha);
  }
  return Object.assign(g, {
    bracos,
    // levanta os braços para a frente (radianos)
    pose(e = 0, d = 0) { bracos[0].rotation.x = -e; bracos[1].rotation.x = -d; }
  });
}
