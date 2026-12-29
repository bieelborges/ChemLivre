<script lang="ts">
  // Cena 6: o alceno no centro e dez caminhos. Arrastar até um reagente mostra o produto montado pelo modelo; tocar no produto abre os detalhes.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import AnelTopo from './AnelTopo.svelte';
  import { dados, produtoNoAnel, reacao } from '../../lib/organica-05-alquenos';
  let { descricao }: { descricao: string } = $props();
  let feitos = $state<string[]>([]);
  let atual = $state<string | null>(null);
  // três em cima, dois de cada lado, três embaixo
  const LUGAR = [[70, 62], [200, 62], [330, 62], [330, 178], [330, 294], [330, 410], [200, 410], [70, 410], [70, 294], [70, 178]];
  const nos = dados.reacoes.map((r, i) => ({ ...r, x: LUGAR[i][0], y: LUGAR[i][1] }));
  const CX = 200, CY = 236;
  const REGIO: Record<string, string> = { markovnikov: 'o grupo que não é H vai para o carbono com CH₃', 'anti-markovnikov': 'o OH vai para o carbono com menos grupos', sem: 'os dois carbonos recebem o mesmo tipo de grupo' };
  const ESTEREO: Record<string, string> = { sin: 'mesma face (sin)', anti: 'faces opostas (anti)', sem: 'sem face preferida', quebra: 'a ligação C=C se rompe' };
  const r = $derived(atual ? reacao(atual) : null);
  function levar(id: string) { atual = id; if (!feitos.includes(id)) feitos = [...feitos, id]; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Mapa de reações dos alcenos">
  <svg viewBox="0 0 400 472" class="cena-svg mapa" role="group" aria-label={descricao}>
    {#each nos as n (n.id)}
      {@const d = Math.hypot(n.x - CX, n.y - CY)}
      <line x1={CX + ((n.x - CX) / d) * 46} y1={CY + ((n.y - CY) / d) * 40} x2={n.x} y2={n.y} class="via" class:feita={feitos.includes(n.id)} />
    {/each}
    {#each nos as n (n.id)}
      {@const ok = feitos.includes(n.id)}
      <rect x={n.x - 62} y={n.y - 54} width="124" height="108" rx="12" class="no" class:ok class:sel={atual === n.id} />
      {#if n.reagentes.length > 1}
        <text x={n.x} y={n.y - (ok ? 41 : 4)} text-anchor="middle" class="bola-t"><tspan>{n.rotulo.split('; ')[0]}</tspan><tspan x={n.x} dy="13">{n.rotulo.split('; ')[1]}</tspan></text>
      {:else}<text x={n.x} y={n.y - (ok ? 38 : -4)} text-anchor="middle" class="bola-t">{n.rotulo}</text>{/if}
      {#if ok}<g transform={`translate(${n.x - 10} ${n.y + 16})`} class="chega"><AnelTopo r={20} letra={11.5} {...produtoNoAnel(n.id)} /></g>
        <rect x={n.x - 62} y={n.y - 54} width="124" height="108" class="toque ver" role="button" tabindex="0" aria-label={`Produto: ${n.produto_do_1_metilciclopenteno}. Ver detalhes`} onclick={() => (atual = n.id)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); atual = n.id; } }} />{/if}
    {/each}
    <Peca casa={{ x: CX, y: CY }} w={92} h={84} raio={62} mostrarLugares={false} rotulo="1-metilciclopenteno" alvos={nos.map((n) => ({ id: n.id, x: n.x, y: n.y, nome: n.rotulo }))} aoencaixar={levar}>
      <circle r="44" class="centro" /><g transform="translate(-15 5)"><AnelTopo r={20} letra={11.5} dupla c1={{ plano: 'CH₃' }} /></g>
    </Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if r}<strong>{r.produto_do_1_metilciclopenteno}.</strong> {r.estereo === 'quebra' ? 'Cada carbono da dupla vira C=O e o anel se abre' : `Onde: ${REGIO[r.regio]}`}. Faces: {ESTEREO[r.estereo]}. Intermediário: {r.intermediario}{r.rearranja ? ', que pode rearranjar' : ''}. Exemplo do livro: {r.exemplo}{r.rendimento_pct ? ` (${r.rendimento_pct} %)` : ''} <span class="pag">({r.fonte.split('7ª ed., ')[1]})</span>.
    {:else}Arraste o alceno do centro até um reagente. Antes de soltar, diga para si: o que entra em cada carbono, e por qual face?{/if}
    {feitos.length ? ` ${feitos.length} de ${nos.length} caminhos vistos.` : ''}
  </p>
  <button type="button" class="recomecar" onclick={() => { feitos = []; atual = null; }}>Recomeçar</button>
</section>

<style>
  .fv .mapa { max-width: 38rem; }
  .via { stroke: var(--borda); stroke-width: 3; }
  .via.feita { stroke: var(--destaque); }
  .no { fill: var(--superficie); stroke: var(--borda); stroke-width: 1.5; }
  .no.ok { stroke: var(--texto-secundario); }
  .no.sel { stroke: var(--destaque); stroke-width: 2.5; }
  .centro { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; }
  .ver { cursor: pointer; }
  .pag { color: var(--texto-secundario); }
  .chega { animation: chega 0.35s ease-out; }
  @keyframes chega { from { opacity: 0; } to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .chega { animation: none; } }
</style>
