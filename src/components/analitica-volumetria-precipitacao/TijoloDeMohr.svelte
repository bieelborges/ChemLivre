<script lang="ts">
  // Cena 3: acerte o pH e titule até o tijolo do Ag₂CrO₄. Em pH baixo o cromato some; em pH alto a prata cai como óxido.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Titulador from '../figura-viva/Titulador.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { lim } from '../figura-viva/gesto';
  import { erroMetodoMohr, fracaoCromato, sal, MOHR } from '../../lib/analitica-volumetria-precipitacao';
  let { descricao }: { descricao: string } = $props();
  const MAX = 30, VE = 25, kC = sal('Ag2CrO4').ksp;
  let pH = $state(3), v = $state(0), viu = $state(false);
  const fr = $derived(fracaoCromato(pH)), ex = $derived(erroMetodoMohr(MOHR.cromato_exemplo_nosso_M, sal('AgCl').ksp, kC, 75, { fracaoLivre: fr, cAg: 0.1, nEqMmol: 2.5 }).excessoMl!), vF = $derived(VE + ex), alto = $derived(pH > 10);
  const tijolo = $derived(!alto && v >= vF), n = $derived(Math.round(fr * 8)), claro = $derived(`color-mix(in srgb, #f0b429 ${Math.round(100 * fr)}%, #ef8f1d)`);
  const px = $derived(28 + ((pH - 1) / 12) * 190), corA = $derived(alto && v > 0.5 ? 'color-mix(in srgb, #6b4a2b 45%, #f0b429)' : tijolo ? '#c4553b' : claro);
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="O tijolo do método de Mohr">
  <svg viewBox="0 0 400 376" class="cena-svg" role="group" aria-label={descricao}>
    <Titulador x={92} {v} vMax={MAX} nome="AgNO₃" para={tijolo || v >= MAX} cor={corA} opaco={0.7} solido={Math.min(1, v / VE) * 0.8} corSol={alto && v > 0.5 ? '#8a6d50' : tijolo ? '#d98a75' : 'var(--superficie)'} aogotejar={(d) => { v = Math.min(MAX, v + d); if (v >= vF) viu = true; }} />
    <text x="114" y="44" class="rot-b">AgNO₃ 0,10 mol/L</text><text x="92" y="318" text-anchor="middle" class="rot-b">Cl⁻ com cromato</text>
    <!-- lupa: cromato e hidrogenocromato -->
    <circle cx="292" cy="190" r="78" class="lupa" fill={claro} fill-opacity="0.22" /><path d="M 128 272 L 218 218" class="guia-c" />{#each Array(8) as _, i (i)}{@const a = (i / 8) * 6.283}{@const x = 292 + 59 * Math.cos(a)}{@const y = 190 + 59 * Math.sin(a)}<circle cx={x} cy={y} r="13" class={i < n ? 'cro' : 'hcro'} />{#if i >= n}<circle cx={x + 11} cy={y - 9} r="5" class="h" />{/if}{/each}<text x="292" y="187" text-anchor="middle" class="rot-b">CrO₄²⁻ livre</text><text x="292" y="203" text-anchor="middle" class="rot-b">{fmt(fr * 100, fr < 0.01 ? 2 : 0)} %</text>
    <!-- régua de pH -->
    <rect x="28" y="340" width="95" height="12" class="z0" /><rect x="123" y="340" width="47.500" height="12" class="z1" /><rect x="170.500" y="340" width="47.500" height="12" class="z2" />{#each [1, 7, 10, 13] as q (q)}<text x={28 + ((q - 1) / 12) * 190} y="372" text-anchor="middle" class="rot">{q}</text>{/each}<text x="236" y="352" class="rot-b">pH {fmt(pH, 1)}</text>
    <circle cx={px} cy="346" r="11" class="alca" /><Alca x={px} y={346} h={44} rotulo="pH da amostra" min={1} max={13} valor={Math.round(pH * 10) / 10} texto={`pH ${fmt(pH, 1)}, ${fmt(fr * 100, 0)} por cento de cromato livre`} cursor="ew-resize" aomover={(q) => { pH = lim(1 + ((q.x - 28) / 190) * 12, 1, 13); v = 0; }} aoseta={(d) => { pH = lim(pH + d * 0.5, 1, 13); v = 0; }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if alto}{v > 0.5 ? 'A prata caiu marrom, como óxido, antes de avisar qualquer coisa. Aqui o método não serve.' : 'Meio muito básico. Titule e veja a cor do sólido.'}
    {:else if tijolo}Apareceu o tijolo do Ag₂CrO₄ em {fmt(vF)} mL; o certo era {fmt(VE)}. {ex > 0.2 ? 'O cromato estava preso ao próton e chegou tarde. Suba o pH e repita.' : 'Sobra mínima: o pH está na janela de 7 a 10.'}
    {:else if v > 0.3}{v < VE ? 'Só cai AgCl branco: o cloreto pega a prata primeiro.' : 'O cloreto acabou, e nada de cor. Continue.'}
    {:else}{viu ? 'Titule de novo neste pH.' : `Arraste o pH se quiser e abra a torneira. Pare no vermelho-tijolo.`}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { pH = 3; v = 0; viu = false; }}>Recomeçar</button>
</section>

<style>.lupa { stroke: var(--texto); stroke-width: 2; } .cro { fill: #f0b429; stroke: var(--texto); stroke-width: 1.4; } .hcro { fill: #ef8f1d; stroke: var(--texto); stroke-width: 1.4; } .h { fill: var(--erro); } .z0 { fill: #ef8f1d; opacity: 0.6; } .z1 { fill: var(--acidos); opacity: 0.7; } .z2 { fill: #6b4a2b; opacity: 0.6; }</style>
