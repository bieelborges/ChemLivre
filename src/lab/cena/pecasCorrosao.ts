// ============================================================
// pecasCorrosao.ts — peças da corrosão em gel: placa de Petri com gel e halos, prego que se dobra, fio de cobre,
// tira de zinco e marcadores da previsão. Unidade: cm. Traços em zonasPrego.ts.
// ============================================================
import * as THREE from 'three';
import { canvasTex, fosco, liquidoMat, metal, vidro } from './base';
import { BRACO, CORES, R_PLACA, X_DOBRA, Y_DOBRA, ZONAS } from './zonasPrego';
import type { Cor, Placa, Zona } from '../modelos/corrosao-galvanica';

const Y_PREGO = 0.55, H_GEL = 0.9, FERRUGEM = new THREE.Color('#6f5140'), ACO = new THREE.Color('#a9b2bc');
export function enrolado(tipo: 'cobre' | 'zinco') {
  const g = new THREE.Group();
  if (tipo === 'cobre') {
    const pts = Array.from({ length: 60 }, (_, i) => new THREE.Vector3(-0.65 + (i / 59) * 1.3, Math.sin(i * 0.64) * 0.33, Math.cos(i * 0.64) * 0.33));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.1, 8), metal('#c8703f', 0.35)));
  } else {
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.3, 28, 1, true).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b9c9dc', roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide })));
    const aba = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.7), new THREE.MeshStandardMaterial({ color: '#a9bbd0', roughness: 0.4, metalness: 0.6 })); aba.position.set(0, -0.3, 0.4); g.add(aba);
  }
  return g;
}

/** placa com o seu prego; a origem é o centro do fundo */
export function placaPetri(id: Placa) {
  const grupo = new THREE.Group(), prego = new THREE.Group();
  const perfil = [[0.001, 0], [4.5, 0], [4.5, 1.5], [R_PLACA, 1.5], [R_PLACA, 0.15], [0.001, 0.15]].map(([x, y]) => new THREE.Vector2(x, y));
  grupo.add(vidro(new THREE.LatheGeometry(perfil, 64), { opacity: 0.16 }));
  const folha = new THREE.Mesh(new THREE.CylinderGeometry(4.35, 4.35, 0.04, 56), fosco('#f4f1e2', 0.9)); folha.position.y = 0.17; grupo.add(folha);
  const aco = new THREE.MeshStandardMaterial({ color: FERRUGEM.clone(), roughness: 0.85, metalness: 0.35 });
  const barra = (L: number) => new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, L, 18).rotateZ(Math.PI / 2).translate(L / 2, 0, 0), aco);
  const cabeca = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 24).rotateZ(Math.PI / 2), aco), bico = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.6, 18).rotateZ(-Math.PI / 2), aco);
  prego.position.y = Y_PREGO; grupo.add(prego);
  const braco = new THREE.Group(); let metalG: THREE.Group | null = null;
  if (id === 'dobrado') {
    cabeca.position.set(-2, 0, -Y_DOBRA); const h = barra(X_DOBRA + 2); h.position.set(-2, 0, -Y_DOBRA);
    braco.position.set(X_DOBRA, 0, -Y_DOBRA); const b2 = barra(BRACO - 0.6); bico.position.x = BRACO - 0.3; braco.add(new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 12), aco), b2, bico);
    prego.add(cabeca, h, braco);
  } else {
    cabeca.position.x = -3.3; const h = barra(6); h.position.x = -3.3; bico.position.x = 3; prego.add(cabeca, h, bico);
    metalG = enrolado(id); metalG.visible = false; prego.add(metalG);
  }
  const gel = new THREE.Mesh(new THREE.CylinderGeometry(R_PLACA - 0.03, R_PLACA - 0.03, 1, 56).translate(0, 0.5, 0), liquidoMat('#ecd96a', 0.42)); gel.position.y = 0.18; gel.visible = false; gel.renderOrder = 3; grupo.add(gel);
  // halos: um desenho visto de cima, dentro do gel
  const { tex, ctx, canvas } = canvasTex(512, 512, () => {}), px = (v: number) => 256 + (v / R_PLACA) * 256;
  const halos = new THREE.Mesh(new THREE.CircleGeometry(R_PLACA - 0.05, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); halos.position.y = 0.24; halos.renderOrder = 2; halos.visible = false; grupo.add(halos);
  // marcadores da previsão, flutuando sobre cada região
  const marcas = Object.fromEntries(ZONAS[id].map((z) => {
    const m = new THREE.Group(), bola = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), new THREE.MeshStandardMaterial({ color: '#c9d0d8', roughness: 0.9 })), toque = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    m.add(bola, toque); m.position.set(z.marca[0], 2.1, -z.marca[1]); m.visible = false; grupo.add(m); return [z.id, { m, bola }];
  })) as unknown as Record<Zona, { m: THREE.Group; bola: THREE.Mesh }>;
  let chave = '';
  return {
    grupo, prego, metal: metalG, marcas,
    setLixado(b: boolean) { aco.color.copy(b ? ACO : FERRUGEM); aco.roughness = b ? 0.35 : 0.85; aco.metalness = b ? 0.8 : 0.35; },
    /** 0 = reto; 1 = dobrado a 90° */
    setDobra(k: number) { braco.rotation.y = -k * (Math.PI / 2); prego.position.x = -1.3 * (1 - k); },
    setGel(f: number) { gel.visible = f > 0.01; gel.scale.y = Math.max(0.01, f * H_GEL); },
    setPrevisao(p: Partial<Record<Zona, Cor>> | null) {
      for (const z of ZONAS[id]) { const { m, bola } = marcas[z.id], c = p?.[z.id]; m.visible = !!p; (bola.material as THREE.MeshStandardMaterial).color.set(!c ? '#8d97a3' : c === 'nada' ? '#ffffff' : CORES[c]); }
    },
    setHalos(k: number, cores: Partial<Record<Zona, Cor>>, misturado: boolean) {
      const nova = `${k.toFixed(2)}|${JSON.stringify(cores)}|${misturado}`; if (nova === chave) return; chave = nova;
      halos.visible = k > 0.01; ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (misturado) { ctx.globalAlpha = 0.6 * k; ctx.fillStyle = '#7b5aa6'; ctx.fillRect(0, 0, 512, 512); }
      else for (const cor of ['rosa', 'azul'] as const) for (const z of ZONAS[id]) {
        if (cores[z.id] !== cor) continue;
        for (const [a, b] of z.riscos) {
          const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.15)), r = (0.35 + 0.95 * k) * 58;
          for (let i = 0; i <= n; i++) {
            const x = px(a[0] + ((b[0] - a[0]) * i) / n), y = px(-(a[1] + ((b[1] - a[1]) * i) / n)), g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, CORES[cor] + 'ff'); g.addColorStop(0.45, CORES[cor] + 'aa'); g.addColorStop(1, CORES[cor] + '00');
            ctx.globalAlpha = Math.min(1, k * (n > 2 ? 0.34 : 0.62)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
          }
        }
      }
      ctx.globalAlpha = 1; tex.needsUpdate = true;
    },
  };
}
