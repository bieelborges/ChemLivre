<script lang="ts">
  // Cena 2: projeção de Fischer com os quatro OH móveis. O nome acompanha o arranjo; a L-glicose só aparece com os quatro trocados.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { nomeAldohexose } from '../../lib/bioquimica-04-carboidratos';
  let { descricao }: { descricao: string } = $props();

  const GLI = ['D', 'E', 'D', 'D'], METAS = ['D-galactose', 'D-manose', 'L-glicose'];
  let lados = $state([...GLI]), feitas = $state<string[]>([]), jogadas = $state(0);
  const nome = $derived(nomeAldohexose(lados));
  const dif = $derived(lados.flatMap((l, i) => (l !== GLI[i] ? [i + 2] : [])));
  const meta = $derived(METAS.find((m) => !feitas.includes(m)));
  const Y = (i: number) => 74 + i * 50, X = 116;
  function vira(i: number) { lados[i] = lados[i] === 'D' ? 'E' : 'D'; jogadas++; const n = nomeAldohexose(lados).completo; if (n === meta) feitas = [...feitas, n]; }
</script>

{#snippet fischer(x: number, k: number, ls: readonly string[], letras: boolean)}
  <g transform={`translate(${x} 0)`}>
    <line x1="0" y1="34" x2="0" y2="268" class="lig" />
    {#each ls as l, i (i)}{@const s = l === 'D' ? 1 : -1}<line x1={-s * 30 * k} y1={Y(i)} x2={s * 44 * k} y2={Y(i)} class="lig" />{#if letras}<text x={-s * 38} y={Y(i) + 4} text-anchor="middle" class="rot">H</text>{:else}<text x={s * (44 * k + 11)} y={Y(i) + 4} text-anchor="middle" class="ox p">OH</text>{/if}{/each}
    <rect x="-20" y="14" width="40" height="20" class="fundo" /><text y="29" text-anchor="middle" class="ponta">CHO</text><rect x="-26" y="262" width="52" height="20" class="fundo" /><text y="277" text-anchor="middle" class="ponta">CH₂OH</text>
  </g>
{/snippet}

<section role="group" class="bloco fv" data-area="acidos" aria-label="Trocar o lado de um OH">
  <svg viewBox="0 0 400 300" class="cena-svg" role="group" aria-label={descricao}>
    {@render fischer(X, 1, lados, true)}
    {#each lados as _, i (i)}<circle cx={X} cy={Y(i)} r="10.500" class="c" class:mudou={dif.includes(i + 2)} /><text x={X} y={Y(i) + 4} text-anchor="middle" class="num">{i + 2}</text>{/each}
    <line x1="222" y1="14" x2="222" y2="282" class="espelho" />
    <!-- à direita: a D-glicose de referência; vira a imagem no espelho quando os quatro mudam -->
    {@render fischer(308, 0.62, GLI, false)}
    <text x="308" y="298" text-anchor="middle" class="rot">D-glicose, para comparar</text>
    {#each lados as l, i (i)}{@const s = l === 'D' ? 1 : -1}
      <Peca casa={{ x: X + s * 58, y: Y(i) }} w={58} h={46} raio={62} alvos={[{ id: 'x', x: X - s * 58, y: Y(i), nome: 'o outro lado' }]} rotulo={`OH do C${i + 2}, à ${s > 0 ? 'direita' : 'esquerda'}`} aoencaixar={() => vira(i)}><rect x="-17" y="-13" width="34" height="26" rx="13" class="oh" /><text y="4.500" text-anchor="middle" class="ox">OH</text></Peca>
    {/each}
  </svg>
  <p class="nome" class:l={nome.serie === 'L'}>{nome.completo}</p>
  <p class="msg" role="status" aria-live="polite">
    {#if nome.completo === 'L-glicose'}Os quatro centros trocados: é a imagem da D-glicose no espelho, o enantiômero dela.
    {:else if dif.length === 1 && dif[0] === 5}Virar só o C5 troca a série, mas não dá L-glicose: os outros três centros ficaram como estavam. Esta é a L-idose.
    {:else if dif.length === 1}{nome.completo} difere da D-glicose só no C{dif[0]}: as duas são epímeros.
    {:else if dif.length}{nome.completo}: difere da D-glicose em C{dif.join(', C')}. São diastereoisômeros.
    {:else if jogadas}De volta à D-glicose.
    {:else}Passe um OH para o outro lado do eixo e o açúcar muda de nome.{/if}
    {#if meta}<strong>{feitas.length ? `Agora` : 'Desafio'}: a partir da D-glicose, chegue à {meta}.</strong>{:else}<strong>Os três desafios feitos.</strong>{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { lados = [...GLI]; jogadas = 0; }}>Voltar à D-glicose</button>
</section>

<style>
  .lig { stroke: var(--texto); stroke-width: 2.2; }
  .c { fill: var(--texto-secundario); stroke: var(--superficie); } .c.mudou { fill: var(--destaque); } .num { font-size: 12px; font-weight: 700; fill: var(--superficie); }
  .fundo { fill: var(--fundo); } .ponta { font-size: 13px; font-weight: 600; fill: var(--texto); }
  .oh { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.2; } .ox { font-size: 13px; font-weight: 700; fill: var(--erro); } .ox.p { font-size: 11px; }
  .espelho { stroke: var(--borda); stroke-width: 2; stroke-dasharray: 6 5; }
  .nome { margin: 0; text-align: center; font-size: var(--texto-xl, 1.5rem); font-weight: 700; color: var(--texto); } .nome.l { color: var(--redox); }
</style>
