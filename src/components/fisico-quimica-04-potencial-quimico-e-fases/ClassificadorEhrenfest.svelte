<script lang="ts">
  // Cena 6: classificação de Ehrenfest — saltos em S e V (1ª ordem) ou só degrau em Cp (2ª ordem).
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  let { descricao }: { descricao: string } = $props();
  let ordem = $state<1 | 2>(1); let palpite = $state<string | null>(null);
  const W = 150, H = 100;
  // Curvas esquemáticas de T de 0 a 1 (transição em 0,5).
  const S1 = (t: number) => (t < 0.5 ? 20 + 30 * t : 55 + 30 * t);
  const S2 = (t: number) => (t < 0.5 ? 20 + 30 * t : 20 + 30 * t + 20 * (t - 0.5));
  const Cp1 = (t: number) => (t === 0.5 ? 0 : 30 + 10 * t);
  const Cp2 = (t: number) => (t < 0.5 ? 30 : 50);
  const N = 40;
  const seg = (f: (t: number) => number, a: number, b: number, escala: (v: number) => number) =>
    // ai-design-check-ignore-next-line locale-number-format -- coordenadas SVG, não texto
    Array.from({ length: N + 1 }, (_, i) => { const t = a + ((b - a) * i) / N; return `${(10 + t * (W - 20)).toFixed(1)},${escala(f(t)).toFixed(1)}`; }).join(' ');
  const ys = (v: number) => H - 8 - (v / 100) * (H - 20);
  const yc = (v: number) => H - 8 - (v / 80) * (H - 20);
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<!-- ai-design-check-ignore-next-line sentence-case -- Ehrenfest é nome próprio -->
<section role="group" class="bloco fq4" data-area="redox" aria-label="Classificação de Ehrenfest">
  <svg viewBox="0 0 400 {palpite === null ? 100 : 44}" width="100%" role="group" aria-label="Escolhas e previsão" class="palco">
    <FichaSvg x={4} y={4} w={190} h={30} rotulo="Fusão do gelo" ativa={ordem === 1} onescolher={() => mudar(() => (ordem = 1))} />
    <FichaSvg x={200} y={4} w={190} h={30} rotulo="Segunda ordem (esquemática)" ativa={ordem === 2} onescolher={() => mudar(() => (ordem = 2))} />
    {#if palpite === null}
      <text x="4" y="58" class="rot">Na transição escolhida, a entropia Sm…</text>
      <FichaSvg x={4} y={66} w={140} h={30} rotulo="dá um salto" onescolher={() => (palpite = 'salto')} />
      <FichaSvg x={150} y={66} w={140} h={30} rotulo="segue contínua" onescolher={() => (palpite = 'continua')} />
    {/if}
  </svg>
  {#if palpite !== null}
    <div class="painel2">
      <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
        <text x="12" y="10" class="rot">S<tspan baseline-shift="sub" font-size="7">m</tspan></text><line x1="10" y1={H - 8} x2={W - 6} y2={H - 8} class="eixo" /><line x1="10" y1="4" x2="10" y2={H - 8} class="eixo" />
        <polyline points={seg(ordem === 1 ? S1 : S2, 0, 0.5, ys)} class="curva" /><polyline points={seg(ordem === 1 ? S1 : S2, 0.5, 1, ys)} class="curva" />
        <text x={W - 8} y={H - 12} text-anchor="end" class="rot">T →</text>
      </svg>
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Capacidade calorífica contra temperatura">
        <text x="12" y="10" class="rot">C<tspan baseline-shift="sub" font-size="7">p,m</tspan></text><line x1="10" y1={H - 8} x2={W - 6} y2={H - 8} class="eixo" /><line x1="10" y1="4" x2="10" y2={H - 8} class="eixo" />
        {#if ordem === 1}
          <polyline points={seg(Cp1, 0, 0.495, yc)} class="curva" /><polyline points={seg(Cp1, 0.505, 1, yc)} class="curva" />
          <line x1={10 + 0.5 * (W - 20)} y1="6" x2={10 + 0.5 * (W - 20)} y2={H - 8} class="curva" /><text x={10 + 0.5 * (W - 20) + 4} y="16" class="rot">∞</text>
        {:else}
          <polyline points={seg(Cp2, 0, 0.5, yc)} class="curva" /><polyline points={seg(Cp2, 0.5, 1, yc)} class="curva" />
          <line x1={10 + 0.5 * (W - 20)} y1={yc(30)} x2={10 + 0.5 * (W - 20)} y2={yc(50)} class="ref" />
        {/if}
      </svg>
    </div>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === (ordem === 1 ? 'salto' : 'continua') ? 'Acertou. ' : 'Não era isso. '}{ordem === 1 ? 'Primeira ordem: S e V saltam (calor latente) e C_p diverge.' : 'Segunda ordem: S e V são contínuos e C_p tem só um degrau finito.'}</strong>
      <span>Como (∂μ/∂T) = −S<sub>m</sub> e (∂μ/∂p) = V<sub>m</sub>, a ordem é a da primeira derivada de μ que fica descontínua. Fusão e vaporização são de 1ª ordem; a transição λ do hélio-4 líquido (pico em C<sub>p</sub>, Fig. 4.17) é o exemplo do livro de ordem superior (Seção 4.7). Curvas esquemáticas, sem escala.</span>
    </div>
  {/if}
</section>
