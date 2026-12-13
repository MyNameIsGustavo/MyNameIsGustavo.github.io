// LabelPlate: plaquinha 3D com texto desenhado em canvas, presa a um objeto.
// Para textos que precisam ser lidos no celular, a cena também pode criar um rótulo
// em HTML só para telas estreitas (classe "est").
import * as THREE from 'three';
import { COR, mat, mesh, rbox, textura, placaTex, linha } from './core.js';

export function LabelPlate(texto, o = {}) {
  const w = o.w ?? 1.8, h = o.h ?? .4, d = o.d ?? .05;
  const g = new THREE.Group();
  const placa = mesh(rbox(w, h, d, Math.min(.06, h * .24)), mat(o.fundo ?? COR.marinho, { roughness: .6 }));
  g.add(placa);
  const PX = 320;
  const tex = textura(Math.min(2048, Math.round(w * PX)), Math.round(h * PX), (c, W, H, t) => {
    if (o.borda) { c.strokeStyle = o.borda; c.lineWidth = Math.max(2, H * .05); c.strokeRect(H * .1, H * .1, W - H * .2, H - H * .2); }
    linha(c, t, W / 2, H * .53, W * .88, Math.round(H * (o.escala ?? .5)), o.peso ?? 600, o.cor ?? COR.marfim, 'center');
  });
  const face = placaTex(w * .97, h * .92, tex);
  face.position.z = d / 2 + .003;
  g.add(face);
  if (o.haste) {
    const hs = mesh(new THREE.CylinderGeometry(.025, .025, o.haste, 8), mat(COR.aco, { metalness: .4, roughness: .4 }));
    hs.position.y = -h / 2 - o.haste / 2;
    g.add(hs);
  }
  return Object.assign(g, { texto: t => tex.desenha(t) }).texto(texto) || g;
}
