<script lang="ts">
  // SegregacaoDeResiduos.svelte — cena 6: escolha o resíduo e o frasco; o modelo diz se é compatível e por quê.
  // Regras de segregação: sem fonte conferida (regra institucional; ABNT NBR 14725). Esquemático.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { avaliarSegregacaoResiduo } from '../../lib/quimica-geral-01-materia-medidas-ghs';

  let { descricao }: { descricao: string } = $props();
  let a = $state('diclorometano');
  let b = $state('cu-aquoso');
  let frasco = $state<string | null>(null);
  let vez = $state<0 | 1>(0); // qual béquer recebe o próximo reagente
  const R = dados.reagentes_residuo, F = dados.frascos_residuo;
  const CURTO: Record<string, string> = { diclorometano: 'CH₂Cl₂', etanol: 'Etanol', 'cu-aquoso': 'Cu²⁺(aq)', 'hno3-diluido': 'HNO₃ dil.', 'hcl-diluido': 'HCl dil.', 'naoh-diluido': 'NaOH dil.' };
  const CURTOF: Record<string, string> = { 'organico-halogenado': 'Org. halog.', 'organico-nao-halogenado': 'Org. não hal.', 'metais-pesados': 'Metais pes.', 'aquoso-acido': 'Aq. ácido', 'aquoso-oxidante': 'Aq. oxidante', 'aquoso-base': 'Aq. básico', pia: 'Pia' };
  const nomeR = (id: string) => R.find((x) => x.id === id)!.nome;
  function encher(id: string) { if (vez === 0) a = id; else b = id; vez = vez === 0 ? 1 : 0; frasco = null; }
  const ativar = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
  const r = $derived(frasco ? avaliarSegregacaoResiduo(a, b, frasco) : null);
  const nomeF = $derived(frasco ? F.find((f) => f.id === frasco)!.nome : '');
</script>

<section role="group" class="seg" data-area="solidos" aria-label="Segregação de resíduos">
  <svg viewBox="0 0 360 250" width="100%" role="group" aria-label={descricao} class="fig">
    <text x="6" y="14" class="rot">prateleira: toque num reagente para pô-lo no béquer marcado</text>
    {#each R as x, k (x.id)}
      <FichaSvg x={6 + k * 59} y={20} w={55} h={26} rotulo={CURTO[x.id] ?? x.nome} fonte={9.5} aria={`Pôr ${x.nome} no béquer ${vez + 1}`} onescolher={() => encher(x.id)} />
    {/each}
    {#each [a, b] as cont, j}
      {@const cx = 110 + j * 140}
      <g class:proximo={vez === j}>
        <path d={`M${cx - 30} 64 L${cx - 26} 126 Q${cx} 132 ${cx + 26} 126 L${cx + 30} 64`} class="bequer" />
        <path d={`M${cx - 28} 92 L${cx - 26} 126 Q${cx} 132 ${cx + 26} 126 L${cx + 28} 92 Z`} class="conteudo" />
        <text x={cx} y="114" text-anchor="middle" class="rot forte">{CURTO[cont]}</text>
        <text x={cx} y="146" text-anchor="middle" class="rot">béquer {j + 1}{vez === j ? ' (próximo)' : ''}</text>
      </g>
      <rect x={cx - 34} y="60" width="68" height="92" class="toque" role="button" tabindex="0" aria-label={`Béquer ${j + 1}: ${nomeR(cont)}. Marcar para receber o próximo reagente`} onclick={() => (vez = j as 0 | 1)} onkeydown={(e) => ativar(e, () => (vez = j as 0 | 1))} />
    {/each}
    <text x="180" y="98" text-anchor="middle" class="mais">+</text>
    <text x="6" y="170" class="rot">frascos de resíduo: toque onde despejar os dois</text>
    {#each F as f, k (f.id)}
      {@const x0 = 6 + k * 50.5}
      <g class:marcada={frasco === f.id} class:certo={frasco === f.id && r?.compativel} class:errado={frasco === f.id && r && !r.compativel}>
        <rect x={x0 + 14} y="178" width="18" height="10" class="tampa" />
        <rect x={x0 + 4} y="188" width="38" height="54" rx="6" class="frasco" />
        <text x={x0 + 23} y="212" text-anchor="middle" class="mini">{CURTOF[f.id].split(' ')[0]}</text>
        <text x={x0 + 23} y="224" text-anchor="middle" class="mini">{CURTOF[f.id].split(' ').slice(1).join(' ')}</text>
      </g>
      <rect x={x0 + 2} y="176" width="44" height="70" class="toque" role="button" tabindex="0" aria-label={`Despejar no frasco ${f.nome}`} aria-pressed={frasco === f.id} onclick={() => (frasco = f.id)} onkeydown={(e) => ativar(e, () => (frasco = f.id))} />
    {/each}
  </svg>
  <div class="resultado" class:ok={r?.compativel} role="status" aria-live="polite">
    {#if r}
      <strong>{r.compativel ? 'Pode ir junto' : 'Não pode'}: frasco "{nomeF}"</strong>
      <span>{r.risco}</span>
      <span class="orient">{r.orientacao}</span>
    {:else}
      <span>Béquer 1: {nomeR(a)}. Béquer 2: {nomeR(b)}. Toque no frasco onde despejar os dois juntos.</span>
    {/if}
  </div>
</section>

<style>
  .seg { display: grid; gap: var(--espaco-3); min-width: 0; }
.fig { width: 100%; height: auto; user-select: none; }
  .rot { font-size: 9px; fill: var(--texto-secundario); pointer-events: none; }
  .mini { font-size: 8.5px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .forte { font-weight: 600; fill: var(--texto); }
  .mais { font-size: 22px; fill: var(--texto-secundario); }
  .bequer { fill: none; stroke: var(--texto); stroke-width: 2; }
  .proximo .bequer { stroke: var(--area); stroke-width: 3; }
  .conteudo { fill: var(--area-suave); }
  .tampa { fill: var(--texto-secundario); }
  .frasco { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marcada .frasco { stroke-width: 3; stroke: var(--texto); }
  .certo .frasco { stroke: var(--area); fill: var(--area-suave); }
  .errado .frasco { stroke-dasharray: 4 2; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px dashed var(--texto-secundario); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .resultado.ok { border: 2px solid var(--area); background: var(--area-suave); }
  .orient { color: var(--texto-secundario); }
</style>
