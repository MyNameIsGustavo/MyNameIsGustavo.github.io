// DataTube: tubo de vidro por uma CatmullRomCurve3, com carga luminosa percorrendo o caminho.
// carga: 'particula' | 'cubo' | 'cartao'. fluxo(k) liga e desliga a carga (0 a 1).
import * as THREE from 'three';
import { COR, mat, mesh, vidro, brilho, halo } from './core.js';

export function DataTube(pontos, o = {}) {
  const curva = new THREE.CatmullRomCurve3(pontos.map(p => Array.isArray(p) ? new THREE.Vector3(...p) : p), false, 'centripetal');
  const R = o.raio ?? .12, cor = o.cor ?? COR.ouro2;
  const g = new THREE.Group();
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 120, R, 14, false), vidro({ opacity: o.opacidade ?? .2 }));
  tubo.renderOrder = 4;
  const fio = new THREE.Mesh(new THREE.TubeGeometry(curva, 120, R * .14, 5, false), halo(cor, 0));
  fio.renderOrder = 5;
  g.add(tubo, fio);
  const anel = mat(COR.prata, { metalness: .5, roughness: .35 });
  for (const u of [0, 1]) {
    const a = mesh(new THREE.TorusGeometry(R * 1.06, .03, 8, 28), anel, false);
    a.position.copy(curva.getPointAt(u));
    a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), curva.getTangentAt(u));
    g.add(a);
  }
  const n = o.qtd ?? 9, tipo = o.carga ?? 'particula';
  const geo = tipo === 'cubo' ? new THREE.BoxGeometry(.09, .09, .09)
    : tipo === 'cartao' ? new THREE.BoxGeometry(.16, .11, .015) : new THREE.SphereGeometry(.045, 10, 8);
  const nucleo = new THREE.InstancedMesh(geo, brilho(cor), n);
  const aura = new THREE.InstancedMesh(new THREE.SphereGeometry(.1, 10, 8), halo(cor, .26), n);
  nucleo.frustumCulled = aura.frustumCulled = false;
  aura.renderOrder = 6;
  g.add(nucleo, aura);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), z = new THREE.Vector3(0, 0, 1);
  const vel = o.velocidade ?? .22;
  let fluxo = 0, sentido = 1;
  return Object.assign(g, {
    curva,
    // k: intensidade (0 a 1); s: 1 do início ao fim da curva, -1 no sentido contrário
    fluxo(k, s = 1) { fluxo = k; sentido = s; fio.material.opacity = .22 * k; },
    ponto: (u, alvo = new THREE.Vector3()) => curva.getPointAt(Math.min(1, Math.max(0, u)), alvo),
    tangente: u => curva.getTangentAt(Math.min(1, Math.max(0, u))),
    update(t) {
      nucleo.visible = aura.visible = fluxo > .01;
      if (!nucleo.visible) return;
      for (let i = 0; i < n; i++) {
        const u0 = ((i / n) + t * vel) % 1, u = sentido < 0 ? 1 - u0 : u0;
        const s = fluxo * Math.min(1, u * 8, (1 - u) * 8);
        curva.getPointAt(u, pos);
        q.setFromUnitVectors(z, curva.getTangentAt(u));
        sc.setScalar(Math.max(1e-4, s));
        M.compose(pos, q, sc);
        nucleo.setMatrixAt(i, M); aura.setMatrixAt(i, M);
      }
      nucleo.instanceMatrix.needsUpdate = aura.instanceMatrix.needsUpdate = true;
    }
  });
}
