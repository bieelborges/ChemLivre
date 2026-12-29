// zonasPrego.ts — desenho das três placas em cm (centro da placa em 0,0; y para o fundo da bancada).
// O 3D e o painel plano usam os mesmos traços: `riscos` é onde a cor nasce, `marca` é onde se toca.
import type { Placa, Zona } from '../modelos/corrosao-galvanica';
export const R_PLACA = 4.4, X_DOBRA = 1.5, Y_DOBRA = 1.3, BRACO = 3.4;
type P = [number, number];
export interface ZonaDesenho { id: Zona; nome: string; marca: P; riscos: [P, P][] }
const reto: ZonaDesenho[] = [
  { id: 'cabeca', nome: 'cabeça do prego', marca: [-2.5, 0], riscos: [[[-3.3, 0], [-1.3, 0]]] },
  { id: 'metal', nome: 'metal enrolado', marca: [0, 0], riscos: [[[-0.6, 0], [0.6, 0]]] },
  { id: 'ponta', nome: 'ponta do prego', marca: [2.5, 0], riscos: [[[1.3, 0], [3.3, 0]]] },
];
export const ZONAS: Record<Placa, ZonaDesenho[]> = {
  dobrado: [
    { id: 'cabeca', nome: 'cabeça', marca: [-1.9, Y_DOBRA], riscos: [[[-2, Y_DOBRA], [-1.8, Y_DOBRA]]] },
    { id: 'haste', nome: 'haste lisa', marca: [-0.2, Y_DOBRA], riscos: [[[-0.8, Y_DOBRA], [0.4, Y_DOBRA]], [[X_DOBRA, 0.2], [X_DOBRA, -0.9]]] },
    { id: 'dobra', nome: 'dobra', marca: [X_DOBRA, Y_DOBRA], riscos: [[[X_DOBRA, Y_DOBRA], [X_DOBRA, Y_DOBRA]]] },
    { id: 'ponta', nome: 'ponta', marca: [X_DOBRA, -2], riscos: [[[X_DOBRA, -1.9], [X_DOBRA, -2.1]]] },
  ],
  cobre: reto, zinco: reto,
};
export const CORES = { azul: '#123f9e', rosa: '#e0348c' } as const;
