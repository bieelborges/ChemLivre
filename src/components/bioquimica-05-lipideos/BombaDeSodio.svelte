<script lang="ts">
  // Cena 5: um ciclo da bomba montado peça a peça. E1 aberta para dentro (3 Na⁺), ATP vira a proteína, E2 aberta para fora (2 K⁺).
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { concentracoes } from '../../lib/bioquimica-05-lipideos';
  let { descricao }: { descricao: string } = $props();

  let na = $state(0), k = $state(0), fora = $state(false), v = $state(0), aviso = $state('');
  // fora = false: E1 (aberta para dentro); true: E2 (aberta para fora)
  const c = $derived(concentracoes(v));
  function pegar(q: string) {
    aviso = '';
    if (q === 'Na') { if (fora) aviso = 'Virada para fora, a bomba perdeu a afinidade pelo Na⁺. Agora ela quer K⁺.'; else if (na < 3) na++; else aviso = 'Os três lugares do Na⁺ estão cheios. Falta o ATP.'; }
    if (q === 'ATP') { if (fora) aviso = 'Ela já usou o ATP desta volta.'; else if (na < 3) aviso = `Ainda faltam ${3 - na} Na⁺: sem eles, a bomba não aceita o fosfato.`; else { fora = true; na = 0; } }
    if (q === 'K') { if (!fora) aviso = 'Virada para dentro, a bomba prende Na⁺, não K⁺.'; else { k++; if (k === 2) { k = 0; fora = false; v++; } } }
  }
  const M = 150, bar = (x: number) => (x / M) * 78;
  const recomecar = () => { na = 0; k = 0; fora = false; v = 0; aviso = ''; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A bomba de sódio e potássio">
  <svg viewBox="0 0 360 320" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="0" y="0" width="360" height="118" class="agua" /><rect x="0" y="196" width="360" height="124" class="dentro" />
    <rect x="0" y="118" width="360" height="78" class="oleo" /><path d="M 0 122 H 360 M 0 192 H 360" class="cabecas" />
    <text x="8" y="16" class="rot">fora</text><text x="8" y="312" class="rot">dentro da célula</text>
    <!-- barras de concentração -->
    {#each [{ x: 296, n: c.NaF, i: 'Na', y: 96 }, { x: 326, n: c.KF, i: 'K', y: 96 }, { x: 296, n: c.NaD, i: 'Na', y: 296 }, { x: 326, n: c.KD, i: 'K', y: 296 }] as b (`${b.x}${b.y}`)}<rect x={b.x} y={b.y - bar(b.n)} width="22" height={bar(b.n)} class={b.i} /><text x={b.x + 11} y={b.y - bar(b.n) - 4} text-anchor="middle" class="rot">{Math.round(b.n)}</text><text x={b.x + 11} y={b.y + 13} text-anchor="middle" class="rot">{b.i}⁺</text>{/each}
    <text x="286" y="152" text-anchor="middle" class="rot-b">{v ? `−${Math.round(-c.V)}` : 0} mV</text><text x="286" y="172" text-anchor="middle" class="rot">dentro − fora</text>
    <!-- proteína -->
    <path d={fora ? 'M 118 88 Q 134 94 146 150 Q 158 188 170 188 Q 182 188 194 150 Q 206 94 222 88 Q 250 150 222 226 H 118 Q 90 150 118 88 Z' : 'M 118 88 H 222 Q 250 150 222 226 Q 206 220 194 164 Q 182 126 170 126 Q 158 126 146 164 Q 134 220 118 226 Q 90 150 118 88 Z'} class="prot" />
    {#if !fora}{#each Array(3) as _, j (j)}{@const p = [[156, 196], [184, 196], [170, 168]][j]}<circle cx={p[0]} cy={p[1]} r="12" class={j < na ? 'Na ion' : 'vaga'} />{#if j < na}<text x={p[0]} y={p[1] + 4} text-anchor="middle" class="bola-t claro">Na⁺</text>{/if}{/each}
    {:else}{#each Array(2) as _, j (j)}{@const p = [[158, 124], [182, 124]][j]}<circle cx={p[0]} cy={p[1]} r="12" class={j < k ? 'K ion' : 'vaga'} />{#if j < k}<text x={p[0]} y={p[1] + 4} text-anchor="middle" class="bola-t claro">K⁺</text>{/if}{/each}<circle cx="226" cy="214" r="11" class="fosfato" /><text x="226" y="218" text-anchor="middle" class="bola-t">P</text>{#each [[134, 60], [170, 48], [206, 60]] as [x, y] (x)}<circle cx={x} cy={y} r="11" class="Na ion" /><text {x} y={y + 4} text-anchor="middle" class="bola-t claro">Na⁺</text>{/each}{/if}
    <Peca casa={{ x: 54, y: 246 }} raio={62} alvos={[{ id: 'Na', x: 170, y: fora ? 226 : 190, nome: 'bomba' }]} rotulo="Sódio de dentro" aoencaixar={pegar}><circle r="14" class="Na ion" /><text y="4" text-anchor="middle" class="bola-t claro">Na⁺</text></Peca>
    <Peca casa={{ x: 200, y: 286 }} w={64} raio={70} alvos={[{ id: 'ATP', x: 200, y: 226, nome: 'bomba' }]} rotulo="ATP" aoencaixar={pegar}><rect x="-25" y="-14" width="50" height="28" rx="14" class="fosfato" /><text y="5" text-anchor="middle" class="bola-t">ATP</text></Peca>
    <Peca casa={{ x: 54, y: 62 }} raio={62} alvos={[{ id: 'K', x: 170, y: fora ? 124 : 88, nome: 'bomba' }]} rotulo="Potássio de fora" aoencaixar={pegar}><circle r="14" class="K ion" /><text y="4" text-anchor="middle" class="bola-t claro">K⁺</text></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !fora && na < 3}{v ? `${v} ${v === 1 ? 'volta' : 'voltas'}: saíram ${3 * v} Na⁺ e entraram ${2 * v} K⁺. Como sai mais carga do que entra, o interior fica negativo. ` : 'A bomba está aberta para dentro. '}{na ? `Faltam ${3 - na} Na⁺.` : 'Leve três Na⁺.'}
    {:else if !fora}Cheia de Na⁺. Leve o ATP: o fosfato dele prende na proteína.
    {:else}O fosfato virou a bomba para fora, e ela soltou os três Na⁺. {k ? 'Mais um K⁺.' : 'Leve dois K⁺.'}{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .agua { fill: var(--destaque-suave); } .dentro { fill: var(--superficie); } .oleo { fill: var(--solidos-suave); } .cabecas { stroke: var(--redox); stroke-width: 9; stroke-dasharray: 0.1 11; stroke-linecap: round; }
  .prot { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; } .vaga { fill: var(--superficie); stroke: var(--texto-secundario); stroke-dasharray: 3 3; } .ion { stroke: var(--superficie); stroke-width: 1.4; }
  .Na { fill: var(--solidos); } .K { fill: var(--quimiometria); } .claro { fill: var(--superficie); } .fosfato { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.8; }
</style>
