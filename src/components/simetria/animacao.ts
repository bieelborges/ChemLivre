// animacao.ts — ajudantes de animação das figuras do módulo 3 (sem Svelte, sem química).
// A química do movimento vem de posicoesIntermediarias (src/lib/simetria.ts); aqui só se conta o tempo.
import { posicoesIntermediarias, type Molecula, type Operacao, type Vec } from '../../lib/simetria';

/** O usuário pediu menos movimento? Então a figura mostra o antes e o depois, sem animar. */
export function movimentoReduzido(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Roda t de 0 a 1 em `duracao` ms (acelera e desacelera) e chama aoQuadro(t) a cada quadro.
 * Devolve a função que cancela. Com movimento reduzido, pula direto para o fim.
 */
export function animar(duracao: number, aoQuadro: (t: number) => void, aoFim: () => void): () => void {
  if (movimentoReduzido()) {
    aoFim();
    return () => {};
  }
  let quadro = 0;
  const t0 = performance.now();
  const passo = (agora: number) => {
    const x = Math.min((agora - t0) / duracao, 1);
    const t = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    aoQuadro(t);
    if (x < 1) quadro = requestAnimationFrame(passo);
    else aoFim();
  };
  quadro = requestAnimationFrame(passo);
  return () => cancelAnimationFrame(quadro);
}

/**
 * O caminho de cada átomo durante a operação (pontos 3D), só dos que se movem.
 * É o desenho da OPERAÇÃO (a ação), separado do ELEMENTO (eixo, plano, ponto), que fica parado.
 */
export function trilhasDaOperacao(base: Molecula, op: Operacao, passos = 18): Vec[][] {
  // a trilha para em 86% do caminho: assim a ponta da seta fica à vista, antes do átomo que chega
  const FIM = 0.86;
  const quadros = Array.from({ length: passos + 1 }, (_, k) => posicoesIntermediarias(base, op, (k / passos) * FIM));
  return base.atomos
    .map((_, i) => quadros.map((q) => q[i]))
    .filter((t) => Math.hypot(t[0][0] - t[t.length - 1][0], t[0][1] - t[t.length - 1][1], t[0][2] - t[t.length - 1][2]) > 0.05);
}
