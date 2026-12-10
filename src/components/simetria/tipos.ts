// tipos.ts — o que as vistas 2D e 3D recebem para desenhar (as mesmas peças nas duas).
import type { Operacao, Vec } from '../../lib/simetria';

export interface AtomoDesenho {
  el: string;
  pos: Vec;
  /** número mostrado junto ao átomo (o "nome" que viaja com ele durante as operações) */
  rotulo?: string;
}
export interface ElementoDesenho {
  op: Operacao;
  /** nome como o livro escreve: C3, σv, σd, C2′, S4, i… */
  nome: string;
  destaque?: boolean;
  /** cor do elemento (nome de token, ex.: "--elementos"); sem ela, a cor padrão (destaque/secundário) */
  cor?: string;
}
