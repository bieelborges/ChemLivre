<script lang="ts">
  import Regua from '../visuais/Regua.svelte';
  // Cenas 1 e 2: projeção de Newman + curva E(θ). modo "etano" ou "butano".
  import dados from '../../data/organica-02-alcanos-e-conformacao.json';
  import { energiaPotencialEtano, energiaPotencialButano, nomeConformacaoButano } from '../../lib/organica-02-alcanos-e-conformacao';

  let { descricao, modo = 'butano' }: { descricao: string; modo?: 'etano' | 'butano' } = $props();
  const butano = modo === 'butano';
  let theta = $state(butano ? 180 : 60);
  const E = (t: number) => (butano ? energiaPotencialButano(t) : energiaPotencialEtano(t));
  const EMAX = butano ? 20 : 13;
  const fmt = (x: number) => (Math.round(x * 10) / 10).toString().replace('.', ',');
  const energia = $derived(E(theta));
  const nome = $derived(
    butano ? nomeConformacaoButano(theta) : Math.abs(((theta % 120) + 120) % 120 - 60) <= 7.5 ? 'alternada' : ((theta % 120) + 120) % 120 <= 7.5 || ((theta % 120) + 120) % 120 >= 112.5 ? 'eclipsada' : 'intermediária',
  );
  const pol = (a: number, r: number) => [100 + r * Math.cos((a * Math.PI) / 180), 100 + r * Math.sin((a * Math.PI) / 180)];
  const FRENTE = [-90, 30, 150];
  const rot = (i: number) => FRENTE[i] + theta;
  const rotulo = (frente: boolean, i: number) => (butano && i === 0 ? 'CH₃' : 'H');
  const X = (t: number) => 20 + (t / 360) * 270;
  const Y = (e: number) => 140 - (Math.max(0, e) / EMAX) * 120;
  const curva = Array.from({ length: 73 }, (_, k) => `${k ? 'L' : 'M'}${X(k * 5).toFixed(1)},${Y(E(k * 5)).toFixed(1)}`).join('');
  const SALTOS = butano
    ? [{ t: 180, n: 'anti' }, { t: 60, n: 'gauche' }, { t: 120, n: 'eclipsada CH₃/H' }, { t: 0, n: 'eclipsada CH₃/CH₃' }]
    : [{ t: 60, n: 'alternada' }, { t: 0, n: 'eclipsada' }];
</script>

<section class="ne" data-area="estrutura" aria-label={butano ? 'Rotação em torno da ligação C2–C3 do butano' : 'Rotação em torno da ligação C–C do etano'}>
  <div class="figuras">
    <svg viewBox="0 0 200 200" role="img" aria-label={`Projeção de Newman, diedro de ${theta} graus: ${nome}`}>
      {#each [0, 1, 2] as i}
        {@const [x1, y1] = pol(rot(i), 50)}
        {@const [x2, y2] = pol(rot(i), 78)}
        {@const [lx, ly] = pol(rot(i), 91)}
        <line {x1} {y1} {x2} {y2} class="tras" />
        <text x={lx} y={ly} class="rot tras-t" text-anchor="middle" dominant-baseline="middle">{rotulo(false, i)}</text>
      {/each}
      <circle cx="100" cy="100" r="50" class="circ" />
      {#each [0, 1, 2] as i}
        {@const [x2, y2] = pol(FRENTE[i], 78)}
        {@const [lx, ly] = pol(FRENTE[i], 91)}
        <line x1="100" y1="100" {x2} {y2} class="frente" />
        <text x={lx} y={ly} class="rot" text-anchor="middle" dominant-baseline="middle">{rotulo(true, i)}</text>
      {/each}
    </svg>
    <svg viewBox="0 0 300 170" role="img" aria-label={`Energia potencial em função do diedro: ${fmt(energia)} quilojoules por mol`}>
      <line x1="20" y1="140" x2="290" y2="140" class="eixo" />
      <line x1="20" y1="20" x2="20" y2="140" class="eixo" />
      {#each [0, 60, 120, 180, 240, 300, 360] as t}
        <text x={X(t)} y="158" class="tick" text-anchor="middle">{t}°</text>
      {/each}
      <text x="24" y="16" class="tick">E (kJ/mol)</text>
      <path d={curva} class="curva" />
      <line x1={X(theta)} y1="20" x2={X(theta)} y2="140" class="guia" />
      <circle cx={X(theta)} cy={Y(energia)} r="6" class="ponto" />
    </svg>
  </div>
  <div class="desliza">Diedro {theta}°
    <Regua bind:valor={theta} min={0} max={360} passo={15} marcas={[0, 60, 120, 180, 240, 300, 360]} rotulo="Ângulo diedro, de 0 a 360 graus" falado={(v) => `${v} graus`} />
  </div>
  <div class="grupo" role="group" aria-label="Ir para uma conformação">
    {#each SALTOS as s}<button type="button" class="botao botao-secundario" aria-pressed={theta === s.t} onclick={() => (theta = s.t)}>{s.n}</button>{/each}
  </div>
  <div class="resultado" role="status" aria-live="polite">
    <strong>{nome} · θ = {theta}° · E = {fmt(energia)} kJ/mol</strong>
    <span>
      {#if butano}
        {#if nome === 'anti'}Referência: os dois CH₃ o mais longe possível.{:else if nome === 'gauche'}+{fmt(dados.butano_pontos_criticos[1].energia_kJ_mol)}: os CH₃ ficam próximos (tensão estérica).{:else if nome === 'eclipsada CH₃/CH₃'}Máximo: 11 de CH₃/CH₃ + 2 × 4,0 de H/H (tensão torsional e estérica).{:else if nome === 'eclipsada CH₃/H'}2 × 6,0 de CH₃/H + 4,0 de H/H, sobretudo tensão torsional.{:else}Entre dois pontos de referência; a curva é interpolada.{/if}
      {:else}
        {nome === 'eclipsada' ? '12 kJ/mol = 3 interações H/H de 4,0 cada.' : nome === 'alternada' ? 'Mínimo: seis C–H o mais afastados possível.' : 'Entre mínimo e máximo; a curva é um modelo simples de três barreiras.'}
      {/if}
    </span>
  </div>
</section>

<style>
  .ne { display: grid; gap: var(--espaco-3); min-width: 0; }
  .figuras { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: var(--espaco-3); align-items: center; }
  @media (max-width: 560px) { .figuras { grid-template-columns: minmax(0, 1fr); } }
  svg { width: 100%; height: auto; max-height: 300px; }
  .circ { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .frente { stroke: var(--area); stroke-width: 4; stroke-linecap: round; }
  .tras { stroke: var(--texto-secundario); stroke-width: 4; stroke-linecap: round; }
  .rot { font-size: 13px; fill: var(--texto); font-weight: 600; }
  .tras-t { fill: var(--texto-secundario); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .tick { font-size: 10px; fill: var(--texto-secundario); }
  .curva { fill: none; stroke: var(--area); stroke-width: 3; }
  .guia { stroke: var(--texto-secundario); stroke-dasharray: 3 3; }
  .ponto { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
  .desliza { display: grid; gap: 4px; font-size: var(--tamanho-rotulo); }
  .desliza input { width: 100%; accent-color: var(--destaque); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible, input:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
