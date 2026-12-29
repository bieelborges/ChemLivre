<script lang="ts">
  // Cena 7: UV distingue isômeros C6H8. Tocar na aresta para onde vai a segunda dupla.
  import '../figura-viva/estilo.css';
  import { dados } from '../../lib/organica-17-uv-iv-e-massas';
  let { descricao }: { descricao: string } = $props();
  const V = (k: number, r = 56) => [180 + r * Math.cos((k * 60 - 90) * Math.PI / 180), 84 + r * Math.sin((k * 60 - 90) * Math.PI / 180)], X = (l: number) => 40 + ((l - 200) / 200) * 300;
  let p = $state(-1), k = $state(0), feito = $state(false), viu = $state('');
  const conj = $derived(p === 2 || p === 4), alvoConj = $derived(k === 0);
  const toca = (i: number) => { if (feito) return; viu = ''; if (i === 0) { viu = 'mesma'; return; } if (i === 1 || i === 5) { viu = 'colada'; return; } p = i; if ((i === 2 || i === 4) === alvoConj) feito = true; };
  const banda = (l: number, h: number) => Array.from({ length: 61 }, (_, i) => 200 + i * (200 / 60)).map((q) => `${X(q)},${252 - h * Math.exp(-(((q - l) / 18) ** 2))}`).join(' ');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Duplas juntas ou separadas">
  <svg viewBox="0 0 360 292" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="22" class="rot-b">frasco {k + 1} de 2</text>
    {#each [0, 1, 2, 3, 4, 5] as i (i)}{@const a = V(i)}{@const b = V((i + 1) % 6)}{@const c = V(i, 44)}{@const d = V((i + 1) % 6, 44)}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Dupla no lado ${i + 1}`} onclick={() => toca(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(i); } }}><circle cx={(a[0] + b[0]) / 2} cy={(a[1] + b[1]) / 2} r="23" fill="transparent" /><path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} class="li" />{#if i === 0 || i === p}<path d={`M ${c[0]} ${c[1]} L ${d[0]} ${d[1]}`} class="li du" />{/if}</g>{/each}
    <path d="M 40 160 V 252 H 344" class="eixo" /><polyline points={banda(dados.uv.conjugado, alvoConj ? 78 : 0)} class="alvo" />{#if p >= 0}<polyline points={banda(dados.uv.conjugado, conj ? 78 : 0)} class="meu" class:ok={feito} />{/if}{#each [200, 256, 300, 400] as q (q)}<text x={X(q)} y="270" text-anchor="middle" class="rot">{q}</text>{/each}<text x="344" y="288" text-anchor="end" class="rot">nm</text><text x="48" y="162" class="rot">absorbância</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if feito && k}Linha reta: duplas separadas por um CH₂ de cada lado não conversam, e nada aparece acima de 200 nm.
    {:else if feito}Banda em 256 nm: duplas vizinhas formam um sistema só, e basta luz de menos energia.
    {:else if viu === 'colada'}Aí as duas duplas dividiriam o mesmo carbono, e um anel de seis não aguenta. Tente outro lado.
    {:else if viu}Aí já há uma dupla. Escolha outro lado.
    {:else if p >= 0}{conj ? 'Esta molécula absorve em 256 nm, e o frasco não absorve nada.' : 'Esta molécula não absorve aqui, e o frasco absorve.'} Mude a dupla de lugar.
    {:else}{k ? 'Outro frasco com a mesma fórmula. Este não absorve nada entre 200 e 400 nm.' : 'Um frasco de C₆H₈ tem o espectro tracejado. A molécula tem um anel e duas duplas.'} Toque no lado onde vai a segunda dupla.{/if}
  </p>
  {#if feito}<button type="button" class="recomecar" onclick={() => { k = 1 - k; p = -1; feito = false; viu = ''; }}>{k ? 'Recomeçar' : 'Outro frasco'}</button>{/if}
</section>

<style>
  .li { stroke: var(--texto); stroke-width: 3.4; stroke-linecap: round; } .li.du { stroke: var(--redox); stroke-width: 4; } .alvo { fill: none; stroke: var(--texto-secundario); stroke-width: 2.4; stroke-dasharray: 5 5; } .meu { fill: none; stroke: var(--erro); stroke-width: 3; } .meu.ok { stroke: var(--acidos); }
</style>
