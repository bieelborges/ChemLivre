// demonstracao.ts — passos do ReprodutorDemonstracao a partir do roteiro narrado do motor.
import type { Modo } from '../motor/base.svelte';

interface MotorNarrado {
  roteiroNarrado(): { id: string; executar: () => void }[];
  recomecar(): void;
  trocarModo(m: Modo): void;
}
export type Narracao = Record<string, { legenda: string; camera?: string; cam?: string }>;

export class Demonstracao {
  private maxFeito = -1;
  constructor(private b: MotorNarrado, private narracao: Narracao) {}
  /** Voltar ao passo 1 recomeça o experimento; nos demais, o que já foi feito não se desfaz. */
  passos() {
    return this.b.roteiroNarrado().map((g, k) => ({
      legenda: this.narracao[g.id]?.legenda ?? g.id,
      camera: this.narracao[g.id]?.camera ?? this.narracao[g.id]?.cam,
      executar: () => {
        if (k === 0 && this.maxFeito > 0) {
          this.b.recomecar();
          this.b.trocarModo('demonstracao');
          this.maxFeito = -1;
        }
        if (k > this.maxFeito) {
          this.maxFeito = k;
          g.executar();
        }
      },
    }));
  }
  /** ao sair do modo demonstração */
  zerar() { this.maxFeito = -1; }
}
