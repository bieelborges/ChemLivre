// ============================================================
// pecasChama.ts — peças do teste de chama: bico de Bunsen com anel de ar, chama em camadas, fio de níquel-cromo,
// espectroscópio de mão no suporte, vidro azul de cobalto e anteparo preto. Unidade: cm. Proporções aproximadas.
// ============================================================
import * as THREE from 'three';
import { caixaArred, cilindroEntre, fosco, metal } from './base';

const v = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
/** boca do tubo do bico e ponto onde a argola encosta (borda da chama, meia altura) */
export const Y_BOCA = 15, ARGOLA = new THREE.Vector3(-0.9, 19.2, 0.5);

/** gota alongada: larga embaixo, ponta em cima */
function corpo(r: number, h: number) {
  const p = Array.from({ length: 22 }, (_, i) => { const u = i / 21; return new THREE.Vector2(Math.max(0.001, r * (0.55 + 1.35 * u) * (1 - u) ** 0.75 * 1.25), u * h); });
  return new THREE.LatheGeometry(p, 28);
}
const luzMat = (cor: string, opacity: number) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });

export function bicoDeBunsen() {
  const grupo = new THREE.Group();
  const base = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [4.4, 0], [4.4, 0.6], [2.2, 1.3], [1.3, 2.2], [0.001, 2.2]].map(([a, b]) => new THREE.Vector2(a, b)), 40), metal('#59626d', 0.45));
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, Y_BOCA - 2, 28, 1, true), metal('#c3cad2', 0.25)); tubo.position.y = 2 + (Y_BOCA - 2) / 2; (tubo.material as THREE.Material).side = THREE.DoubleSide;
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.1, 10, 28).rotateX(Math.PI / 2), metal('#e3e8ee', 0.25)); aro.position.y = Y_BOCA;
  const bicoGas = cilindroEntre(v(1, 1.7), v(5, 1.7), 0.42, metal('#c79a4b', 0.35));
  const manga = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v(4.2, 1.7), v(7, 1.6), v(10, 0.6, -3), v(12, 0.6, -10), v(11, 0.6, -22)]), 40, 0.6, 12), fosco('#b8562f', 0.8));
  grupo.add(base, tubo, aro, bicoGas);

  // furos de ar do tubo e o anel que os tampa ao girar
  const furo = () => new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 18).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0b0e13' }));
  const furos = [0, 1].map((i) => { const m = furo(); m.position.set(0, 3.9, i ? -0.86 : 0.86); grupo.add(m); return m; });
  const anel = new THREE.Group(); anel.position.y = 3.9;
  const colar = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 1.9, 36), metal('#8d97a3', 0.35)), serrilha = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.12, 8, 40).rotateX(Math.PI / 2), metal('#626c78', 0.4)); serrilha.position.y = -0.85;
  const janelas = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.12, 20).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0b0e13' })); m.position.z = i ? -1.1 : 1.1; anel.add(m); return m; });
  const pega = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 3.4, 16), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  anel.add(colar, serrilha, pega); grupo.add(anel);

  // ---------------- chama ----------------
  const chama = new THREE.Group(); chama.position.y = Y_BOCA; chama.visible = false; grupo.add(chama);
  const camada = (r: number, h: number, cor: string, op: number, y = 0) => { const m = new THREE.Mesh(corpo(r, h), luzMat(cor, op)); m.position.y = y; m.renderOrder = 6; chama.add(m); return m; };
  const fora = camada(1.35, 11.5, '#2f6bff', 0.3), meio = camada(1.05, 9, '#3f8bff', 0.3), dentro = camada(0.62, 4.4, '#9fe3ff', 0.8);
  const am = [camada(1.7, 14.5, '#ff8a1e', 0.75), camada(1.2, 11.5, '#ffc24a', 0.8), camada(0.75, 7.5, '#fff0b0', 0.7, 0.8)];
  const sal = [camada(1.75, 12.5, '#ffffff', 0.55, 2.6), camada(1.25, 10.2, '#ffffff', 0.6, 3), camada(0.7, 6.6, '#ffffff', 0.45, 3.2)];
  const luz = new THREE.PointLight('#3f8bff', 0, 60, 1.6); luz.position.set(0, 6, 3); chama.add(luz);

  let t = 0, alvo = 0, atual = 0;
  const branco = new THREE.Color('#ffffff');
  return {
    grupo, manga, alvos: { bunsen: grupo, anel } as Record<string, THREE.Object3D>,
    setAr(ar: number) {
      anel.rotation.y = (1 - ar) * 1.25; furos.forEach((f) => (f.visible = true)); janelas.forEach((j) => j.scale.set(1, 1, 1));
      alvo = Math.min(1, Math.max(0, 1 - ar / 0.7));
    },
    /** forca: 0 = só o azul do bico; 1 = o sal domina */
    setChama(ligada: boolean, cor: string, forca: number, vidro: boolean) {
      chama.visible = ligada;
      sal.forEach((m, i) => { m.visible = forca > 0.02; (m.material as THREE.MeshBasicMaterial).color.set(cor).lerp(branco, i * 0.12); (m.material as THREE.MeshBasicMaterial).opacity = [0.55, 0.45, 0.22][i] * Math.min(1, 0.45 + forca * 0.6); });
      for (const m of [fora, meio, dentro]) m.visible = true;
      am.forEach((m, i) => (m.material as THREE.MeshBasicMaterial).color.set(vidro ? ['#5a3cff', '#8a5cff', '#c9b4ff'][i] : ['#ff7a10', '#ff9a2a', '#ffd27a'][i]));
      luz.color.set(forca > 0.3 ? cor : alvo > 0.3 ? '#ffb45a' : '#5b9dff');
    },
    animar(dt: number) {
      if (!chama.visible) { luz.intensity = 0; return; }
      t += dt; atual += (alvo - atual) * Math.min(1, dt * 5);
      const o = Math.sin(t * 15) * 0.03 + Math.sin(t * 27 + 1) * 0.02, b = Math.sin(t * 6) * 0.07 + Math.sin(t * 9.3) * 0.05;
      [fora, meio].forEach((m, i) => { m.scale.set(1 + o, 1 + o * 1.5, 1 + o); (m.material as THREE.MeshBasicMaterial).opacity = (i ? 0.34 : 0.3) * (1 - atual * 0.9); });
      (dentro.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - atual);
      am.forEach((m, i) => { m.visible = atual > 0.02; (m.material as THREE.MeshBasicMaterial).opacity = [0.6, 0.5, 0.4][i] * Math.min(1, atual * 1.6); m.scale.set(1 + b * 0.5, 0.75 + 0.3 * atual + b, 1 + b * 0.5); m.position.x = b * 1.2; });
      sal.forEach((m, i) => m.scale.set(1 + o, 1 + o * (2 + i) + Math.sin(t * 7 + i) * 0.03, 1 + o));
      luz.intensity = 260 + atual * 500;
    },
  };
}

/** a origem do grupo é a argola: o fio e o cabo saem para a esquerda */
export function fioNiquelCromo() {
  const grupo = new THREE.Group();
  const fio = cilindroEntre(v(-0.42, 0), v(-11.5, 0), 0.07, metal('#d5dbe2', 0.25), 8), cabo = cilindroEntre(v(-11, 0), v(-20, 0), 0.42, fosco('#2563a8', 0.5), 18), ponta = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), fosco('#2563a8', 0.5)); ponta.position.x = -20;
  const matArg = metal('#e6ebf0', 0.25), argola = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 10, 28), matArg);
  const gota = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 14), new THREE.MeshPhysicalMaterial({ color: '#e8f2ff', transparent: true, opacity: 0.75, roughness: 0.05 })); gota.scale.z = 0.45; gota.visible = false;
  const pega = cilindroEntre(v(0.8, 0), v(-20.4, 0), 1.5, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 8);
  grupo.add(fio, cabo, ponta, argola, gota, pega);
  return {
    grupo, alvos: { fio: grupo } as Record<string, THREE.Object3D>,
    setGota(cor: string | null) { gota.visible = !!cor; if (cor) (gota.material as THREE.MeshPhysicalMaterial).color.set(cor); },
    setBrasa(q: number) { matArg.emissive = new THREE.Color('#ff5a1a'); matArg.emissiveIntensity = q; },
  };
}
/** apoio alto para o fio: duas hastes com gancho em V; a origem é o pé, o fio fica em `altura` */
export function descanso(altura: number) {
  const grupo = new THREE.Group(), m = fosco('#5d6672', 0.5), pe = new THREE.Mesh(caixaArred(12, 0.7, 4, 0.5, 0.1), m); pe.position.x = 12; grupo.add(pe);
  for (const x of [8, 16]) grupo.add(cilindroEntre(v(x, 0.5), v(x, altura - 1), 0.24, m), cilindroEntre(v(x, altura - 1.1), v(x, altura + 0.5, 0.9), 0.17, m), cilindroEntre(v(x, altura - 1.1), v(x, altura + 0.5, -0.9), 0.17, m));
  return { grupo, alvos: {} as Record<string, THREE.Object3D> };
}

/** espectroscópio de mão num suporte; a fenda olha para a esquerda, na altura da chama */
export function espectroscopio() {
  const grupo = new THREE.Group(), Y = 21, preto = fosco('#20262f', 0.5), aco = metal('#aeb7c1', 0.3);
  const pe = new THREE.Mesh(caixaArred(9, 0.9, 7, 0.6, 0.15), fosco('#3a424d', 0.5)); pe.position.x = 5;
  grupo.add(pe, cilindroEntre(v(5, 0.8), v(5, Y - 1.4), 0.42, aco), cilindroEntre(v(-1, Y), v(10, Y), 1.5, preto, 28), cilindroEntre(v(10, Y), v(13.5, Y), 1.15, metal('#7c8794', 0.35), 28), cilindroEntre(v(13.5, Y), v(14.1, Y), 1.4, preto, 28), cilindroEntre(v(-1.5, Y), v(-0.9, Y), 1.62, metal('#8d97a3', 0.3), 28));
  const fenda = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.7, 0.22), new THREE.MeshBasicMaterial({ color: '#f4f7fb' })); fenda.position.set(-1.55, Y, 0); grupo.add(fenda);
  const abra = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.18, 8, 28).rotateY(Math.PI / 2), aco); abra.position.set(5, Y, 0); grupo.add(abra);
  return { grupo, alvos: { espectroscopio: grupo } as Record<string, THREE.Object3D> };
}

/** vidro azul num suporte, de frente para quem olha */
export function vidroAzul() {
  const grupo = new THREE.Group(), m = fosco('#5d6672', 0.5);
  const pe = new THREE.Mesh(caixaArred(9, 0.7, 4, 0.5, 0.1), m); grupo.add(pe, cilindroEntre(v(-4, 0.5), v(-4, 28.5), 0.25, m), cilindroEntre(v(4, 0.5), v(4, 28.5), 0.25, m));
  const vidro = new THREE.Mesh(new THREE.BoxGeometry(7.6, 15.5, 0.3), new THREE.MeshPhysicalMaterial({ color: '#1b3fc4', transparent: true, opacity: 0.42, roughness: 0.05, depthWrite: false })); vidro.position.y = 20.8; vidro.renderOrder = 4; grupo.add(vidro);
  return { grupo, alvos: { vidro: grupo } as Record<string, THREE.Object3D> };
}

/** anteparo preto fosco: sem ele a chama some contra a parede clara */
export function anteparo() {
  const grupo = new THREE.Group(), placa = new THREE.Mesh(caixaArred(44, 38, 0.8, 0.5, 0.05), fosco('#0d1016', 0.95));
  const pe = (x: number) => { const p = new THREE.Mesh(caixaArred(1.4, 0.8, 9, 0.3, 0.08), fosco('#3a424d', 0.5)); p.position.x = x; return p; };
  grupo.add(placa, pe(-17), pe(17));
  return { grupo, placa, alvos: {} as Record<string, THREE.Object3D> };
}
