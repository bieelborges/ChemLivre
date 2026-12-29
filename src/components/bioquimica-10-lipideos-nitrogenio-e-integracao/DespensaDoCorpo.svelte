<script lang="ts">
  // Cena 6: três despensas esvaziam conforme passam os dias sem comer; o cérebro troca parte da glicose por corpos cetônicos.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, reservas } from '../../lib/bioquimica-10-lipideos-nitrogenio-e-integracao';
  let { descricao }: { descricao: string } = $props();
  // escala de tempo: 0 a 90 dias, com o começo esticado
  const DIAS = [0, 0.25, 0.5, 1, 2, 4, 7, 14, 30, 60, 90], X = (i: number) => 34 + i * 29.2, R = dados.reservas, tot = { glicogenio: R.glicogenio_Mcal, gordura: R.gordura_Mcal, proteina: R.proteina_Mcal };
  let i = $state(0);
  const d = $derived(DIAS[i]), r = $derived(reservas(d)), cet = $derived(d < 1 ? 0 : d < 2 ? 0.1 : d < 4 ? 0.3 : 0.6);
  const Q = [{ k: 'glicogenio', n: 'glicogênio', x: 14, w: 62 }, { k: 'proteina', n: 'proteína', x: 96, w: 72 }, { k: 'gordura', n: 'gordura', x: 188, w: 158 }] as const, txt = $derived(d === 0 ? 'última refeição' : d < 1 ? `${d * 24} horas` : d === 1 ? '1 dia' : `${d} dias`);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="A despensa do corpo">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    {#each Q as q (q.k)}{@const f = r[q.k] / tot[q.k]}<rect x={q.x} y="34" width={q.w} height="92" rx="9" class="pote" /><rect x={q.x + 3} y={123 - 86 * f} width={q.w - 6} height={86 * f} rx="6" class={q.k} /><text x={q.x + q.w / 2} y="24" text-anchor="middle" class="rot-b">{q.n}</text><text x={q.x + q.w / 2} y="144" text-anchor="middle" class="rot">{(r[q.k] * 1000 < 1000 ? Math.round(r[q.k] * 10) * 100 : Math.round(r[q.k]) * 1000).toLocaleString('pt-BR')}</text>{/each}<text x="346" y="161" text-anchor="end" class="rot">kcal que restam (potes fora de escala)</text>
    <!-- cérebro -->
    <path d="M 146 196 Q 146 172 172 174 Q 186 162 202 174 Q 226 172 224 196 Q 230 218 204 220 Q 186 228 170 220 Q 144 220 146 196 Z" class="cer" /><text x="185" y="202" text-anchor="middle" class="rot-b">cérebro</text><path d="M 60 197 H 138" class="gli" style={`stroke-width:${12 - cet * 12}`} /><text x="52" y="184" class="rot">glicose</text>{#if cet}<path d="M 312 197 H 232" class="cet" style={`stroke-width:${cet * 16}`} />{/if}<text x="352" y="180" text-anchor="end" class="rot">{cet ? 'corpos cetônicos' : ''}</text>
    <path d={`M ${X(0)} 268 H ${X(10)}`} class="eixo" />{#each DIAS as _, k (k)}<path d={`M ${X(k)} 262 v 12`} class="eixo" />{/each}<circle cx={X(i)} cy="268" r="15" class="sol" /><path d={`M ${X(i)} 268 v -9 M ${X(i)} 268 l 7 4`} class="lig" /><Alca x={X(i)} y={268} rotulo="Tempo sem comer" min={0} max={10} valor={i} texto={txt} aomover={(p) => (i = lim(Math.round((p.x - 34) / 29.2), 0, 10))} aoseta={(k) => (i = lim(i + k, 0, 10))} /><text x="180" y="310" text-anchor="middle" class="rot-b">{txt}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if i === 0}Antes de mexer: qual despensa acaba primeiro? Arraste o relógio e confira.
    {:else if d < 1}O fígado solta glicogênio para o cérebro. {r.glicogenio ? 'É pouco: menos de mil kcal.' : 'E já acabou.'}
    {:else if d < 4}Sem glicogênio, o fígado faz glicose de aminoácidos, e a gordura vira o combustível principal. Surgem os corpos cetônicos.
    {:else if d < 60}O cérebro passou a usar corpos cetônicos, feitos de gordura. Isso poupa glicose e, portanto, músculo.
    {:else if d < 90}A gordura segura quase tudo sozinha. Note quanto da proteína já se foi.
    {:else}Perto de três meses, a gordura termina. Resta a proteína, e queimá-la destrói coração e fígado.{/if}
  </p>
</section>

<style>
  .pote { fill: none; stroke: var(--texto-secundario); stroke-width: 2.4; } .glicogenio { fill: var(--destaque); } .proteina { fill: var(--redox); } .gordura { fill: var(--aviso); } .cer { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .gli { stroke: var(--destaque); } .cet { stroke: var(--aviso); } .sol { fill: var(--superficie); stroke: var(--destaque); stroke-width: 3; }
</style>
