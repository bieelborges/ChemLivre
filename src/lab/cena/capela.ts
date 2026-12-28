// ============================================================
// capela.ts — capela de exaustão de bancada: laterais e janela de vidro (erguida), fundo com defletor, coifa e luz.
// Só cenário: não é tocável. Forma genérica, em escala aproximada. Unidade: cm; base em y = 0; frente = +z.
// ============================================================
import * as THREE from 'three';
import { caixaArred, fosco, metal, vidro } from './base';
import type { Peca } from './fabrica';

export function capela(d: { largura_cm: number; profundidade_cm: number; altura_cm: number }): Peca {
  const { largura_cm: L, profundidade_cm: P, altura_cm: H } = d;
  const grupo = new THREE.Group();
  const corpo = fosco('#c3ccd6', 0.55);
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(L, H, 0.8), corpo);
  fundo.position.set(0, H / 2, -P / 2);
  // defletor com duas fendas, por onde o ar é puxado
  const defletor = new THREE.Mesh(new THREE.BoxGeometry(L - 5, H - 12, 0.4), fosco('#8fa0b1', 0.65));
  defletor.position.set(0, H / 2 - 1, -P / 2 + 1.4);
  const piso = new THREE.Mesh(caixaArred(L, 0.5, P, 0.6, 0.12), fosco('#aab5c0', 0.45));
  piso.position.y = -0.35;
  grupo.add(fundo, defletor, piso);
  for (const x of [-L / 2, L / 2]) {
    const lado = new THREE.Mesh(new THREE.BoxGeometry(0.4, H, P), new THREE.MeshStandardMaterial({ color: '#b9d3e6', transparent: true, opacity: 0.22, roughness: 0.15, depthWrite: false }));
    lado.position.set(x, H / 2, 0);
    const montante = new THREE.Mesh(new THREE.BoxGeometry(1.4, H, 1.6), corpo);
    montante.position.set(x, H / 2, P / 2 - 0.8);
    grupo.add(lado, montante);
  }
  const coifa = new THREE.Mesh(caixaArred(L + 1.4, 5, P + 0.6, 0.8, 0.2), corpo);
  coifa.position.y = H - 0.5;
  const luz = new THREE.Mesh(new THREE.BoxGeometry(L * 0.55, 0.3, 2), new THREE.MeshBasicMaterial({ color: '#fff8e2' }));
  luz.position.set(0, H - 0.8, 2);
  grupo.add(coifa, luz);
  // janela de guilhotina, erguida até o alto
  const janela = vidro(new THREE.BoxGeometry(L - 1.6, 10, 0.4), { opacity: 0.14 });
  janela.position.set(0, H - 6, P / 2 - 0.6);
  const puxador = new THREE.Mesh(new THREE.BoxGeometry(L - 1.6, 0.9, 1.1), metal('#aeb7c1', 0.35));
  puxador.position.set(0, H - 11.2, P / 2 - 0.4);
  grupo.add(janela, puxador);
  return { grupo, alvos: {} };
}
