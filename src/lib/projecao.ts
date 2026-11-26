// ============================================================
// projecao.ts — transforma coordenadas 3D (Å) num desenho 2D.
// Gira a molécula para uma "vista de três quartos" e projeta no
// plano da tela, como uma foto. Usada para a imagem estática do
// Molecula3D (o que o aluno vê antes de ativar o 3D).
// ============================================================

export interface Atomo3D {
  el: string;
  x: number;
  y: number;
  z: number;
}

export interface Projetado {
  /** índice original do átomo */
  i: number;
  el: string;
  x: number;
  y: number;
  /** profundidade: maior = mais perto de quem olha */
  z: number;
}

/**
 * Gira em torno de Y (giroY graus) e depois de X (giroX graus),
 * e converte Å em pixels, centralizando no quadro.
 */
export function projetar(
  atomos: Atomo3D[],
  { giroX = 25, giroY = 20, pxPorAngstrom = 55, largura = 320, altura = 220 } = {},
): Projetado[] {
  const ry = (giroY * Math.PI) / 180;
  const rx = (giroX * Math.PI) / 180;
  const girados = atomos.map((a, i) => {
    // rotação em torno de Y
    const x1 = a.x * Math.cos(ry) + a.z * Math.sin(ry);
    const z1 = -a.x * Math.sin(ry) + a.z * Math.cos(ry);
    // rotação em torno de X
    const y2 = a.y * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = a.y * Math.sin(rx) + z1 * Math.cos(rx);
    return { i, el: a.el, x: x1, y: y2, z: z2 };
  });
  // Centraliza: o centro do quadro fica no meio da molécula.
  const xs = girados.map((p) => p.x);
  const ys = girados.map((p) => p.y);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  return girados.map((p) => ({
    ...p,
    x: largura / 2 + (p.x - cx) * pxPorAngstrom,
    // no SVG o eixo y cresce para baixo, por isso o sinal de menos
    y: altura / 2 - (p.y - cy) * pxPorAngstrom,
  }));
}
