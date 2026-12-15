<script lang="ts">
  // ============================================================
  // PrecipitacaoHomogenea.svelte — cena 4 do módulo 5 da Analítica.
  // Dois béqueres com Al³⁺ ou Fe³⁺: adição direta de base (excesso local de OH⁻, massa gelatinosa) × hidrólise lenta da ureia perto de 100 °C
  // (OH⁻ gerado em todo o volume, massa densa) — Skoog et al., 8ª ed., Seção 12A.6, p. 327, Fig. 12.5. Tab. 12.1 (p. 328): outros geradores.
  // Os desenhos são esquemáticos (número de pontos e tamanho dos sólidos são ilustração, não medida). Sem movimento.
  // Props: descricao (obrigatório)
  // ============================================================
  import { TAB_12_1 } from '../../lib/analitica-gravimetria';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const TEMPOS = ['início', 'logo depois', 'meio', 'quase no fim', 'fim'];
  let t = $state(0);
  let iLinha = $state(0);
  const linha = $derived(TAB_12_1[iLinha]);

  function gera(n: number, x0: number, x1: number, y0: number, y1: number, semente: number) {
    let a = semente;
    const rnd = () => {
      a = (a + 0x6d2b79f5) | 0;
      let u = Math.imul(a ^ (a >>> 15), 1 | a);
      u = (u + Math.imul(u ^ (u >>> 7), 61 | u)) ^ u;
      return ((u ^ (u >>> 14)) >>> 0) / 4294967296;
    };
    return Array.from({ length: n }, () => ({ x: x0 + rnd() * (x1 - x0), y: y0 + rnd() * (y1 - y0) }));
  }
  const LOCAL = gera(16, 28, 64, 70, 104, 7);
  const UNIFORME = gera(40, 214, 326, 72, 176, 11);
  const dotsLocal = $derived(LOCAL.slice(0, t === 0 ? 0 : 16));
  const dotsUnif = $derived(UNIFORME.slice(0, 6 + t * 8));

  const leitura = $derived(
    `Tempo: ${TEMPOS[t]}. À esquerda, adição direta de base: o OH⁻ se concentra no ponto onde cai (Q alto, sobresaturação alta) e forma massa gelatinosa, volumosa e suja. ` +
      `À direita, ureia a quase 100 °C: o OH⁻ aparece aos poucos em todo o volume e o sólido fica denso e fácil de filtrar. ` +
      `Tabela 12.1, linha escolhida: ${linha.reagente} gera ${linha.precipitante} (${linha.reacao}) para ${linha.elementos}.`
  );
</script>

<section class="hom" data-area="solidos" aria-label="Precipitação homogênea com ureia e Tabela 12.1">
  <div class="controles"><Passo rotulo="Tempo" valor={TEMPOS[t]} indice={t} total={TEMPOS.length} aoMudar={(i) => (t = i)} /></div>

  <svg viewBox="0 0 360 230" width="100%" role="img" aria-label={`${descricao} Agora: ${leitura}`} class="fig">
    <!-- adição direta -->
    <path d="M 12 40 L 12 196 Q 12 204 20 204 L 156 204 Q 164 204 164 196 L 164 40" class="vidro" />
    <rect x="13" y="56" width="150" height="147" class="liquido" />
    <path d="M 46 8 L 46 38" class="gota" />
    <path d="M 40 36 L 46 46 L 52 36 Z" class="gota-ponta" />
    <text x="46" y="24" class="rotulo">NH₃ (aq)</text>
    {#each dotsLocal as p, k (k)}
      <text x={p.x} y={p.y} class="oh">OH⁻</text>
    {/each}
    {#each Array.from({ length: t }, (_, k) => k) as k (k)}
      <path d={`M ${28 + k * 28} 200 q 4 -${22 + k * 6} 16 -${14 + k * 4} q 10 -${8 + k * 3} 14 ${16 + k * 2} z`} class="gel" />
    {/each}
    <text x="88" y="222" text-anchor="middle" class="legenda">adição direta: excesso local</text>

    <!-- ureia -->
    <path d="M 196 40 L 196 196 Q 196 204 204 204 L 340 204 Q 348 204 348 196 L 348 40" class="vidro" />
    <rect x="197" y="56" width="150" height="147" class="liquido" />
    <text x="272" y="28" text-anchor="middle" class="rotulo">ureia + H₂O, ≈ 100 °C</text>
    {#each dotsUnif as p, k (k)}
      <circle cx={p.x} cy={p.y} r="2.2" class="uni" />
    {/each}
    {#each Array.from({ length: t }, (_, k) => k) as k (k)}
      <rect x={236 + k * 16} y={196 - 3 * (k + 1)} width="12" height={3 * (k + 1) + 4} class="denso" />
    {/each}
    <text x="272" y="222" text-anchor="middle" class="legenda">OH⁻ gerado em todo o volume</text>
  </svg>

  <div class="botoes" role="group" aria-label="Gerador homogêneo da Tabela 12.1">
    {#each TAB_12_1 as l, i (l.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={iLinha === i} onclick={() => (iLinha = i)}>{l.reagente}</button>
    {/each}
  </div>
  <p class="nota">
    <strong>{linha.reagente}</strong> libera <strong>{linha.precipitante}</strong>: {linha.reacao}. Precipita: {linha.elementos}.
  </p>
  <p class="leitura" aria-live="polite">{t === 0 ? 'Início: ainda sem sólido nos dois béqueres.' : t === TEMPOS.length - 1 ? 'Fim: à esquerda, gel volumoso e suja; à direita, sólido denso e fácil de filtrar.' : 'O sólido vai se formando; compare a forma nos dois béqueres.'}</p>
</section>

<style>
  .hom {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .controles {
    max-width: 34rem;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .fig {
    max-width: 34rem;
    height: auto;
    overflow: visible;
  }
  .vidro {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .liquido {
    fill: var(--area-suave);
  }
  .gota {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .gota-ponta {
    fill: var(--texto);
  }
  .oh {
    font-size: 8px;
    font-weight: 700;
    fill: var(--texto);
  }
  .uni {
    fill: var(--area);
  }
  .gel {
    fill: var(--texto-secundario);
    fill-opacity: 0.45;
    stroke: var(--texto-secundario);
    stroke-dasharray: 3 2;
  }
  .denso {
    fill: var(--area);
    stroke: var(--texto);
    stroke-width: 1;
  }
  .rotulo,
  .legenda {
    font-size: 11px;
    fill: var(--texto-secundario);
  }
  .nota,
  .leitura {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
  .leitura {
    min-height: 2.5em;
  }
</style>
