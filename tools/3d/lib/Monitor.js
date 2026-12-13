// Monitor: tela fina sobre uma haste e base. O conteúdo da tela é desenhado num canvas
// (textura), o que funciona igual em todos os navegadores. A tela fica de frente para +Z.
// o.desenho(c, largura, altura, ...args) pinta o conteúdo; a cena chama monitor.tex.desenha(...args).
import * as THREE from 'three';
import { COR, mat, mesh, rbox, textura } from './core.js';

export function Monitor(o = {}) {
  const w = o.w ?? 1.7, h = o.h ?? 1.05, alt = o.altura ?? .6;
  const g = new THREE.Group();
  const metal = mat(COR.aco, { metalness: .35, roughness: .45 });
  if (o.base !== false) {
    const base = mesh(rbox(.62, .05, .42, .02), metal);
    base.position.y = .025;
    const haste = mesh(new THREE.CylinderGeometry(.04, .05, alt, 14), metal);
    haste.position.y = alt / 2 + .05;
    g.add(base, haste);
  }
  const tela = new THREE.Group();
  tela.position.y = alt + h / 2;
  tela.rotation.x = o.inclina ?? -.08;
  g.add(tela);
  const moldura = mesh(rbox(w + .1, h + .1, .06, .035), mat('#0C1524', { roughness: .45 }));
  // px: largura do canvas; a altura acompanha a proporção da tela
  const px = o.px ?? 640, py = Math.round(px * h / w);
  const fundo = o.fundo ?? '#0F1B2E';
  const tex = textura(px, py, (c, W, H, ...a) => {
    c.fillStyle = fundo; c.fillRect(0, 0, W, H);
    if (o.desenho) o.desenho(c, W, H, ...a);
  });
  tex.desenha();
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  vidro.position.z = .031;
  tela.add(moldura, vidro);
  return Object.assign(g, { tela, tex, altura: alt + h });
}
