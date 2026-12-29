<script lang="ts">
  // Cena 3: o carbono positivo ao lado de grupos que podem pular com seu par de elétrons. O modelo decide se o cátion novo compensa.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { alceno, migrar } from '../../lib/organica-05-alquenos';
  let { descricao }: { descricao: string } = $props();

  type Caso = '3-metil-1-buteno' | '3,3-dimetil-1-buteno';
  let caso = $state<Caso>('3-metil-1-buteno');
  let cation = $state(2);
  let pronto = $state(false);
  let feitos = $state<Record<Caso, string[]>>({ '3-metil-1-buteno': [], '3,3-dimetil-1-buteno': [] });
  let aviso = $state('');
  let seta = $state<{ x: number; y: number } | null>(null);
  const a = $derived(alceno(caso));
  const nomes = $derived(a.produtos_hcl as Record<string, string | undefined>);
  const topo = $derived(caso === '3-metil-1-buteno' ? 'H' : 'CH3');
  const C = { 1: { x: 76, y: 150 }, 2: { x: 164, y: 120 }, 3: { x: 252, y: 150 } } as Record<number, { x: number; y: number }>;
  const POS = { h1: { x: 48, y: 110 }, topo: { x: 262, y: 88 }, m1: { x: 316, y: 132 }, m2: { x: 280, y: 208 } };
  const vazio = $derived({ x: C[cation].x, y: C[cation].y - 46 });

  function pular(de: number, grupo: 'H' | 'CH3') {
    seta = null;
    const r = migrar(a, 2, de, grupo);
    if (r.melhora) { cation = de; aviso = ''; return; }
    aviso = r.depois === 'primário'
      ? 'Voltou: o cátion ficaria primário, pior que o secundário de agora.'
      : `Voltou: a carga iria para um carbono ${r.depois}, sem ganho. ${grupo === 'CH3' ? 'Procure um grupo que deixe três carbonos em volta da carga.' : ''}`;
  }
  function cloro() { pronto = true; aviso = ''; const n = nomes[cation]!; if (!feitos[caso].includes(n)) feitos[caso] = [...feitos[caso], n]; }
  const outra = () => { cation = 2; pronto = false; aviso = ''; };
  function trocarCaso() { caso = '3,3-dimetil-1-buteno'; outra(); }
  function recomecar() { caso = '3-metil-1-buteno'; feitos = { '3-metil-1-buteno': [], '3,3-dimetil-1-buteno': [] }; outra(); }
  const pulou = $derived(cation === 3);
  const mover = (q: { x: number; y: number } | null) => (seta = q);
</script>

{#snippet grupo(g: string)}<circle r={g === 'H' ? 12 : 17} class="bola" class:metil={g !== 'H'} /><text y="4" text-anchor="middle" class="bola-t">{g}</text>{/snippet}

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Rearranjo do carbocátion">
  <svg viewBox="0 0 400 290" class="cena-svg" role="group" aria-label={descricao}>
    <text x="8" y="18" class="rot-b">{pronto ? nomes[cation] : `cátion ${pulou ? 'terciário' : 'secundário'}, vindo do ${a.nome}`}</text>
    <!-- cadeia -->
    <path d={`M ${C[1].x} ${C[1].y} L ${C[2].x} ${C[2].y} L ${C[3].x} ${C[3].y}`} class="lig" />
    {#each [[1, POS.h1], [1, { x: 36, y: 168 }], [1, { x: 84, y: 198 }], [2, { x: 164, y: 176 }], [3, POS.m1], [3, POS.m2]] as [c, q], k (k)}
      <line x1={C[c as number].x} y1={C[c as number].y} x2={(q as { x: number }).x} y2={(q as { y: number }).y} class="lig" />
    {/each}
    {#if !pulou}<line x1={C[3].x} y1={C[3].y} x2={POS.topo.x} y2={POS.topo.y} class="lig" />{:else}<line x1={C[2].x} y1={C[2].y} x2={C[2].x} y2="72" class="lig" />{/if}
    {#each [{ x: 36, y: 168 }, { x: 84, y: 198 }, { x: 164, y: 176 }] as q, k (k)}<g transform={`translate(${q.x} ${q.y})`}>{@render grupo('H')}</g>{/each}
    <!-- p vazio e seta do par de elétrons -->
    {#if !pronto}
      <path d={`M ${C[cation].x} ${C[cation].y} c -24 -30 -18 -56 0 -56 s 24 26 0 56`} class="vazio" />
    {:else}
      <line x1={C[cation].x} y1={C[cation].y} x2={vazio.x} y2={vazio.y - 10} class="lig" /><g transform={`translate(${vazio.x} ${vazio.y - 10})`}><circle r="17" class="bola cloro" /><text y="4" text-anchor="middle" class="bola-t">Cl</text></g>
    {/if}
    {#if seta}<path d={`M ${(C[3].x + POS.topo.x) / 2} ${(C[3].y + POS.topo.y) / 2} Q 212 60 ${C[2].x + 8} ${C[2].y - 22}`} class="curva-e" /><circle cx={C[2].x + 8} cy={C[2].y - 22} r="4" class="ponta" />{/if}
    {#each [1, 2, 3] as c (c)}<circle cx={C[c].x} cy={C[c].y} r="15" class="bola carb" class:pos={c === cation && !pronto} /><text x={C[c].x} y={C[c].y + 4} text-anchor="middle" class="bola-t claro">{c === cation && !pronto ? 'C⁺' : 'C'}</text>{/each}

    <!-- produtos já obtidos -->
    <text x="8" y="244" class="rot">produtos deste cátion:</text>
    {#each [0, 1] as k (k)}
      <rect x={8 + k * 194} y="252" width="188" height="30" rx="8" class="vaga" class:cheia={feitos[caso][k]} />
      <text x={102 + k * 194} y="272" text-anchor="middle" class="rot-b nomep">{feitos[caso][k] ?? '?'}</text>
    {/each}

    <!-- grupos que podem pular -->
    {#if !pulou && !pronto}
      {@const alvo = [{ id: 'p', x: C[2].x, y: C[2].y - 40, nome: 'p vazio do carbono positivo' }]}
      <Peca casa={POS.h1} alvos={alvo} raio={46} w={44} h={44} rotulo="H do carbono da ponta" aoencaixar={() => pular(1, 'H')}>{@render grupo('H')}</Peca>
      <Peca casa={POS.m2} alvos={alvo} raio={46} w={44} h={44} rotulo="CH₃ de baixo, do carbono vizinho" aoencaixar={() => pular(3, 'CH3')}>{@render grupo('CH₃')}</Peca>
      <Peca casa={POS.m1} alvos={alvo} raio={46} w={44} h={44} rotulo="CH₃ da direita, do carbono vizinho" aoencaixar={() => pular(3, 'CH3')}>{@render grupo('CH₃')}</Peca>
      <Peca casa={POS.topo} alvos={alvo} raio={46} w={44} h={44} rotulo={`${topo === 'H' ? 'H' : 'CH₃'} de cima, do carbono vizinho`} aomover={mover} aoencaixar={() => pular(3, topo)}>{@render grupo(topo === 'H' ? 'H' : 'CH₃')}</Peca>
    {:else}
      {#each [POS.h1, POS.m1, POS.m2] as q, k (k)}<g transform={`translate(${q.x} ${q.y})`}>{@render grupo(k ? 'CH₃' : 'H')}</g>{/each}
      <g transform={pulou ? `translate(${C[2].x} 68)` : `translate(${POS.topo.x} ${POS.topo.y})`} class="pulo">{@render grupo(topo === 'H' ? 'H' : 'CH₃')}</g>
    {/if}
    {#if !pronto}
      <Peca casa={{ x: 372, y: 40 }} alvos={[{ id: 'p', x: vazio.x, y: vazio.y, nome: 'p vazio do carbono positivo' }]} raio={44} rotulo="Cloreto Cl⁻" aoencaixar={cloro}><circle r="17" class="bola cloro" /><text y="4" text-anchor="middle" class="bola-t">Cl⁻</text></Peca>
    {:else if caso === '3-metil-1-buteno' && feitos[caso].length === 2 && !pulou}
      <Peca casa={{ x: 372, y: 200 }} alvos={[{ id: 'h', ...POS.topo, nome: 'H do carbono vizinho' }]} rotulo="CH₃, para trocar pelo H e repetir com outro alceno" aoencaixar={trocarCaso}>{@render grupo('CH₃')}</Peca>
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !pronto && !pulou}A carga está num carbono secundário. Puxe um grupo vizinho para o p vazio, ou solte o Cl⁻ direto.
    {:else if !pronto}O grupo pulou com o par de elétrons, e a carga ficou no carbono de onde ele saiu: agora o cátion é terciário. Solte o Cl⁻.
    {:else if feitos[caso].length < 2}{nomes[cation]} {pulou ? 'é o produto rearranjado' : 'é o produto da captura direta'}. Use “Outro caminho” para achar o segundo cloreto.
    {:else if 'proporcao' in a}Os dois se formam, {a.proporcao}: captura e salto disputam o mesmo cátion. {pulou ? 'Recomece para repetir.' : 'Agora troque o H de cima pelo CH₃ solto e repita.'}
    {:else}Sem H no carbono vizinho, quem pula é o CH₃. O resultado é o mesmo: um cátion terciário e dois cloretos.{/if}
  </p>
  <div class="linha">
    {#if pronto}<button type="button" class="recomecar" onclick={outra}>Outro caminho</button>{/if}
    {#if feitos['3-metil-1-buteno'].length === 2 && caso === '3-metil-1-buteno'}<button type="button" class="recomecar" onclick={trocarCaso}>Repetir com CH₃</button>{/if}
    <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
  </div>
</section>

<style>
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }
  .bola { fill: var(--superficie); }
  .carb { fill: var(--texto-secundario); }
  .carb.pos { fill: var(--erro); }
  .claro { fill: var(--superficie); }
  .metil { fill: var(--borda); }
  .cloro { fill: var(--acidos-suave); stroke: var(--acidos); }
  .vazio { fill: none; stroke: var(--erro); stroke-width: 1.8; stroke-dasharray: 4 3; }
  .ponta { fill: var(--destaque); }
  .vaga { fill: none; stroke: var(--borda); stroke-width: 1.4; stroke-dasharray: 4 3; }
  .vaga.cheia { fill: var(--acidos-suave); stroke: var(--acidos); stroke-dasharray: none; }
  .fv .nomep { font-size: 11.5px; }
</style>
