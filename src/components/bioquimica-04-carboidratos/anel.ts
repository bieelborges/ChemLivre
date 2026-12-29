// Anéis de Haworth em miniatura, centrados em (0, 0). Convenção: C1 à direita, O atrás à direita, lado de baixo mais perto do leitor.
export type P = [number, number];
export const PIRANOSE: Record<string, P> = { C1: [38, 0], O: [19, -17], C5: [-19, -17], C4: [-38, 0], C3: [-20, 17], C2: [20, 17] };
/** β-D-frutofuranose girada de 180° no papel, como na sacarose: C2 à esquerda, de cabeça para baixo. */
export const FURANOSE: Record<string, P> = { C2: [-32, -2], O: [0, -22], C5: [32, -2], C4: [19, 18], C3: [-19, 18] };
export const VARA = 19;
