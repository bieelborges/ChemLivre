<script lang="ts">
  // Cena 2: a pirâmide do nitrogênio vira como guarda-chuva ao vento; a do carbono não, porque teria de romper ligação.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { energia } from '../../lib/organica-12-aminas-diazonio-e-heterociclos';
  let { descricao }: { descricao: string } = $props();
  let u = $state(1), solto = $state(false), virou = $state(0), carb = $state(false), bateu = $state(false), lado = 1;
  const Y = (v: number) => 122 - v * 34, G = [{ x: 84, n: 'CH₃', c: 'a' }, { x: 226, n: 'C₂H₅', c: 'b' }, { x: 300, n: 'H', c: 'c' }];
  $effect(() => { if (solto) return animar((dt) => { const a = u >= 0 ? 1 : -1; u += (a - u) * Math.min(1, dt * 7); if (Math.abs(a - u) < 0.01) { u = a; solto = false; } }); });
  const poe = (v: number) => { solto = false; if (carb) { if (v < 0.45) bateu = true; u = lim(v, 0.45, 1); return; } u = lim(v, -1, 1); const l = u > 0.05 ? 1 : u < -0.05 ? -1 : lado; if (l !== lado) { lado = l; virou++; } };
  const EX = (v: number) => 180 + v * 110, EY = (v: number) => 296 - energia(v) * 2.2;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Guarda-chuva ao vento">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 40 122 H 320" class="guia-c" />{#each G as g, i (g.n)}<path d={`M 180 ${Y(u)} L ${g.x} ${122 + (i === 1 ? 26 : 0)}`} class={i === 1 ? 'cunha-l' : 'lig'} />{/each}
    {#if carb}<path d={`M 180 ${Y(u)} V ${Y(u) - 38}`} class="lig" /><circle cx="180" cy={Y(u) - 46} r="15" class="gg d" /><text x="180" y={Y(u) - 41} text-anchor="middle" class="bola-t">Cl</text>{:else}<ellipse cx="180" cy={Y(u) - (u >= 0 ? 1 : -1) * (14 + 14 * Math.abs(u))} rx={10} ry={8 + 12 * Math.abs(u)} class="par" />{#if Math.abs(u) < 0.5}<ellipse cx="180" cy={Y(u) + (u >= 0 ? 1 : -1) * 16} rx="10" ry={14 * (1 - Math.abs(u) * 2)} class="par" />{/if}{/if}
    <circle cx="180" cy={Y(u)} r="17" class="nn" class:car={carb} /><text x="180" y={Y(u) + 6} text-anchor="middle" class="simb">{carb ? 'C' : 'N'}</text>{#each G as g, i (g.n)}<circle cx={g.x} cy={122 + (i === 1 ? 26 : 0)} r="17" class={'gg ' + g.c} /><text x={g.x} y={126 + (i === 1 ? 26 : 0)} text-anchor="middle" class="bola-t">{g.n}</text>{/each}
    <Alca x={180} y={Y(u)} w={64} h={52} rotulo={carb ? 'Carbono' : 'Nitrogênio'} min={-10} max={10} valor={Math.round(u * 10)} texto={u > 0.1 ? 'acima do plano' : u < -0.1 ? 'abaixo do plano' : 'no plano'} aomover={(p) => poe((122 - p.y) / 34)} aoseta={(d) => poe(carb ? (d < 0 ? 0.3 : 1) : d * 0.1)} aosoltar={() => { if (!carb) solto = true; else u = 1; }} />
    {#if !carb}<polyline points={Array.from({ length: 41 }, (_, i) => { const v = -1.25 + i / 16; return `${EX(v)},${EY(v)}`; }).join(' ')} class="curva-e" /><circle cx={EX(u)} cy={EY(u) - 8} r="8" class="bo" /><text x="180" y="228" text-anchor="middle" class="rot">25 kJ/mol</text><text x="180" y="314" text-anchor="middle" class="rot">energia ao virar</text>{:else}<text x="180" y="270" text-anchor="middle" class="rot-b">quatro ligações: sem passagem</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if carb}{bateu ? 'Travou: o quarto grupo está no caminho. Só rompendo uma ligação, e por isso as duas mãos do carbono existem em frascos separados.' : 'Agora o centro é um carbono com quatro grupos. Tente virar.'}
    {:else if virou > 1}Virou de novo. A cada vez, a imagem no espelho. À temperatura ambiente isso ocorre sem parar, e ninguém separa as duas formas.
    {:else if virou}Virou: agora é a imagem no espelho da anterior. Custou pouco. Vire de volta.
    {:else}Um nitrogênio com três grupos diferentes e um par de elétrons em cima. Empurre-o para baixo, através do plano.{/if}
  </p>
  {#if virou}<button type="button" class="recomecar" onclick={() => { carb = !carb; u = 1; lado = 1; bateu = false; solto = false; if (!carb) virou = 0; }}>{carb ? 'Voltar ao nitrogênio' : 'E se fosse carbono?'}</button>{/if}
</section>

<style>
  .par { fill: var(--redox); fill-opacity: 0.5; } .nn { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.8; } .nn.car { fill: var(--superficie); stroke: var(--texto); } .gg { fill: var(--superficie); stroke-width: 2.4; } .a { stroke: var(--aviso); } .b { stroke: var(--destaque); } .c { stroke: var(--texto-secundario); } .d { stroke: var(--acidos); } .cunha-l { stroke: var(--texto); stroke-width: 6; stroke-linecap: round; } .bo { fill: var(--redox); }
</style>
