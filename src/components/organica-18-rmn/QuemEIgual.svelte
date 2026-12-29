<script lang="ts">
  // Âncora: tocar num grupo de hidrogênios acende os equivalentes e levanta o sinal deles.
  import '../figura-viva/estilo.css';
  import { dados } from '../../lib/organica-18-rmn';
  let { descricao }: { descricao: string } = $props();
  const M = dados.sinais.moleculas, X = (d: number) => 330 - d * 66, br = (x: number) => String(x).replace('.', ',');
  // Grupos com hidrogênio: [índice do sinal, texto, x, y]. Traços e átomos sem hidrogênio à parte.
  const G: [number, string, number, number][][] = [
    [[0, 'CH₃', 44, 78], [0, 'CH₃', 104, 26], [0, 'CH₃', 104, 130], [1, 'CH₃', 312, 78]],
    [[0, 'CH₃', 100, 78], [1, 'CH₂', 178, 78]],
    [[1, 'CH₃', 60, 78], [1, 'CH₃', 128, 132], [3, 'OH', 128, 24], [2, 'CH₂', 206, 78], [0, 'CH₃', 286, 78]]
  ];
  const T = ['M 66 78 H 96 M 104 48 V 66 M 104 90 V 108 M 112 78 H 162 M 182 78 H 226 M 252 78 H 290 M 169 66 V 42 M 175 66 V 42', 'M 122 78 H 156 M 200 78 H 238', 'M 82 78 H 120 M 128 90 V 110 M 128 66 V 46 M 136 78 H 184 M 228 78 H 264'];
  const F: [string, number, number][][] = [[['C', 104, 78], ['C', 172, 78], ['O', 172, 30], ['O', 239, 78]], [['Br', 252, 78]], [['C', 128, 78]]];
  const COR = ['var(--destaque)', 'var(--erro)', 'var(--acidos)', 'var(--redox)'];
  let m = $state(0), vis = $state<number[]>([]), at = $state(-1);
  const gs = $derived(M[m].grupos), tudo = $derived(vis.length === gs.length);
  const toca = (g: number) => { at = g; if (!vis.includes(g)) vis = [...vis, g]; };
  const nH = $derived(gs.reduce((a, g) => a + g.n, 0));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quem é igual a quem">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d={T[m]} class="lig" />{#each F[m] as [t, x, y] (x + '-' + y)}<text {x} y={y + 6} text-anchor="middle" class="rot-b">{t}</text>{/each}
    {#each G[m] as [g, t, x, y], i (m + '-' + i)}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`${t}, grupo ${i + 1}`} onclick={() => toca(g)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(g); } }}><circle cx={x} cy={y} r="23" class="gr" class:vis={vis.includes(g)} class:at={at === g} style={`--c: ${COR[g]}`} /><text {x} y={y + 5} text-anchor="middle" class="rot-b">{t}</text></g>{/each}
    <path d="M 20 292 H 344" class="eixo" />{#each [0, 1, 2, 3, 4] as d (d)}<path d={`M ${X(d)} 288 v 8`} class="eixo" /><text x={X(d)} y="312" text-anchor="middle" class="rot">{d}</text>{/each}<text x="24" y="312" class="rot">δ</text>
    {#each gs as g, i (m + '-' + i)}{#if vis.includes(i)}<path d={`M ${X(g.d)} 292 V ${286 - g.n * 10}`} class="pico" class:at={at === i} style={`--c: ${COR[i]}`} /><text x={X(g.d) - (g.d === 1.64 ? 5 : 0)} y={280 - g.n * 10} text-anchor={g.d === 1.64 ? 'end' : 'middle'} class="rot-b">{g.n}H</text>{/if}{/each}
    <text x="20" y="176" class="rot">{vis.length} {vis.length === 1 ? 'sinal' : 'sinais'}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if tudo}{nH} hidrogênios, só {gs.length} sinais. {m === 0 ? 'Hidrogênios com a mesma vizinhança absorvem juntos.' : m === 1 ? 'O CH₂, perto do bromo, aparece mais à esquerda.' : 'Os dois CH₃ presos ao mesmo carbono são iguais; o terceiro não é.'}
    {:else if at >= 0}{gs[at].n === 1 ? 'Um hidrogênio, um sinal' : `${gs[at].n} hidrogênios num sinal só`}, em δ {br(gs[at].d)}. Falta algum grupo?
    {:else}{nH} hidrogênios nesta molécula. Quantos sinais? Aposte e toque nos grupos.{/if}
  </p>
  {#if tudo}<button type="button" class="recomecar" onclick={() => { m = (m + 1) % 3; vis = []; at = -1; }}>{m < 2 ? 'Próxima molécula' : 'Recomeçar'}</button>{/if}
</section>

<style>
  .gr { fill: var(--superficie); stroke: var(--borda); stroke-width: 2.4; } .gr.vis { stroke: var(--c); } .gr.at { stroke-width: 5; } .pico { stroke: var(--c); stroke-width: 4; opacity: 0.55; } .pico.at { opacity: 1; stroke-width: 6; }
</style>
