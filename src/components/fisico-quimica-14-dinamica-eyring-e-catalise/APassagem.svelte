<script lang="ts">
  // Cena 4: equação de Eyring. A altura da passagem é ΔH‡, a largura é ΔS‡; juntas dão a reta medida.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { ativacao, dados, lnkT } from '../../lib/fisico-quimica-14-dinamica-eyring-e-catalise';
  let { descricao }: { descricao: string } = $props();
  let i = $state(0), dH = $state(140), dS = $state(-80), mexeu = $state(false);
  const q = $derived(dados.eyring.reacoes[i]), Tm = $derived((q.T1 + q.T2) / 2), al = $derived(ativacao(q.A, q.Ea_kJ, q.ordem, Tm)), meio = $derived(lnkT(al.dH, al.dS, Tm));
  const X = (T: number) => 216 + ((1 / T - 1 / q.T2) / (1 / q.T1 - 1 / q.T2)) * 128, Y = (v: number) => 142 - (v - meio) * 7;
  const reta = (h: number, s: number) => `M 216 ${Y(lnkT(h, s, q.T2))} L 344 ${Y(lnkT(h, s, q.T1))}`;
  const okH = $derived(Math.abs(dH - al.dH) <= 4), okS = $derived(Math.abs(dS - al.dS) <= 11), ok = $derived(okH && okS), dif = $derived(lnkT(dH, dS, Tm) - meio);
  const yp = $derived(262 - ((dH - 60) / 140) * 170), w = $derived(5 + ((dS + 200) / 250) * 40);
  const poeH = (v: number) => { dH = lim(Math.round(v / 2) * 2, 60, 200); mexeu = true; }, poeS = (v: number) => { dS = lim(Math.round(v / 5) * 5, -200, 50); mexeu = true; };
  const TT = $derived([0, 1, 2, 3, 4].map((k) => q.T1 + (k * (q.T2 - q.T1)) / 4));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A passagem">
  <svg viewBox="0 0 360 320" class="cena-svg" role="group" aria-label={descricao}>
    <defs><clipPath id="jan-eyr"><rect x="208" y="36" width="144" height="212" /></clipPath></defs>
    <path d={`M 8 282 V 92 L 30 60 L 52 84 L 74 48 L ${92 - w} ${yp - 22} L ${92 - w} ${yp} H ${92 + w} L ${92 + w} ${yp - 22} L 112 48 L 134 80 L 154 56 L 176 96 V 282 Z`} class="mont" class:ok />{#each [70, 92, 114] as x, k (k)}<circle cx={x} cy={k % 2 ? 292 : 300} r="6" class="mol" />{/each}<path d={`M 92 282 V ${yp + 8}`} class="guia-c" />
    <circle cx="92" cy={yp} r="11" class="pega" /><circle cx={92 + w + 14} cy={yp - 16} r="9" class="pega s" /><text x="8" y="20" class="rot">altura {dH} kJ/mol</text><text x="8" y="37" class="rot">largura {String(dS).replace('-', '−')} J/(K·mol)</text>
    <text x="352" y="20" text-anchor="end" class="rot-b">{q.nome}</text><path d="M 208 36 V 248 H 352" class="eixo" /><g clip-path="url(#jan-eyr)"><path d={reta(dH, dS)} class="curva-e" />{#each TT as T (T)}<circle cx={X(T)} cy={Y(lnkT(al.dH, al.dS, T))} r="5.5" class="med" class:ok />{/each}</g><text x="214" y="50" class="rot">ln(k/T)</text><text x="352" y="284" text-anchor="end" class="rot">1/T</text><text x="216" y="266" text-anchor="middle" class="rot">{q.T2} K</text><text x="336" y="266" text-anchor="middle" class="rot">{q.T1} K</text>
    <Alca x={92 + w + 26} y={yp - 34} w={46} h={44} rotulo="Largura da passagem" min={-200} max={50} valor={dS} texto={`${dS} joules por kelvin mol`} cursor="ew-resize" aomover={(p) => poeS(((p.x - 26 - 92 - 5) / 40) * 250 - 200)} aoseta={(d) => poeS(dS + d * 5)} />
    <Alca x={92} y={yp + 8} w={50} h={44} rotulo="Altura da passagem" min={60} max={200} valor={dH} texto={`${dH} quilojoules por mol`} cursor="ns-resize" aomover={(p) => poeH(60 + ((262 - (p.y - 8)) / 170) * 140)} aoseta={(d) => poeH(dH + d * 2)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok && i}Bateu: passagem alta e estreitíssima. Duas moléculas livres viram uma só, bem alinhada, e a entropia despenca. Por isso a reação é rara mesmo a quente.
    {:else if ok}Bateu: a inclinação deu a altura, e a posição deu a largura. Uma molécula sozinha, que só afrouxa, quase não perde entropia. E quando são duas?
    {:else if okH && mexeu}A inclinação está certa. A reta passa {dif > 0 ? 'acima' : 'abaixo'} dos pontos: ajuste a largura.
    {:else if mexeu}{Math.abs(dif) > 14 ? 'A reta saiu do quadro. ' : ''}A reta está {dH > al.dH ? 'inclinada demais: abaixe' : 'deitada demais: suba'} a passagem.
    {:else}Os pontos são o que se mede. Ajuste a altura e a largura da passagem até a sua reta cair sobre eles. O que muda a inclinação?{/if}
  </p>
  {#if ok}<button type="button" class="recomecar" onclick={() => { i = 1 - i; dH = 140; dS = -80; mexeu = false; }}>{i ? 'Voltar à primeira' : 'Duas moléculas'}</button>{/if}
</section>

<style>
  .mont { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.6; stroke-linejoin: round; } .mont.ok { fill: var(--acidos-suave); stroke: var(--acidos); } .mol { fill: var(--destaque); } .pega { fill: var(--destaque); } .pega.s { fill: var(--superficie); stroke: var(--destaque); stroke-width: 4; } .med { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .med.ok { fill: var(--acidos); }
</style>
