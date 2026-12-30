<script lang="ts">
  // Cena 3: Zn²⁺ em pH 9. Sem NH₃ precipita Zn(OH)₂; com NH₃ demais, o EDTA precisa arrancar o zinco e o salto encolhe.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Edta from './Edta.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { alfaMNh3, BETAS_ZN_NH3, constanteCondicional, kmy, pMEmVolume, razaoHidroxido, volumesDaCurva } from '../../lib/analitica-volumetria-complexacao';
  import { fracoes } from '../../lib/equilibrio-complexos';
  let { descricao }: { descricao: string } = $props();
  const N = [0, 0.01, 0.1, 0.5];
  let k = $state(0), feitas = $state<number[]>([]);
  const aM = (i: number) => alfaMNh3('Zn', N[i]!), pZ = (i: number, v: number) => pMEmVolume(0.005, 50, 0.01, constanteCondicional(kmy('Zn'), 9, aM(i)), v, aM(i));
  const preci = $derived((razaoHidroxido('Zn', 9, 0.005, aM(k)) ?? 0) > 1), nh = $derived(k ? Math.round(fracoes(BETAS_ZN_NH3, N[k]!).reduce((s, f, j) => s + f * j, 0)) : 0), feita = $derived(feitas.includes(k)), salto = (i: number) => pZ(i, 25.5) - pZ(i, 24.5);
  const fx = linear(0, 40, 32, 214), fy = linear(0, 16, 176, 14), linha = (i: number) => volumesDaCurva(25, 40, 90).map((q) => `${fx(q).toFixed(1)},${fy(pZ(i, q)).toFixed(1)}`).join(' ');
  const L = [[0, -34], [34, 0], [0, 34], [-34, 0]], SOLTO = [[-88, -46], [88, -40], [92, 40], [-90, 44]];
  let msg = $state('');
  function levar(q: string) { if (q === 'n') { k++; msg = ''; } else if (preci) msg = 'O zinco está preso no sólido Zn(OH)₂. Leve NH₃ primeiro.'; else { feitas = [...feitas, k]; msg = ''; } }
</script>

<section role="group" class="bloco fv" data-area="coordenacao" aria-label="A amônia segura o zinco">
  <div class="par">
    <svg viewBox="0 0 260 300" class="cena-svg" role="group" aria-label={descricao}>
      <rect x="8" y="14" width="244" height="180" rx="12" class="sol" />
      {#if preci}<path d="M 60 190 Q 130 160 200 190 Z" class="ppt" /><circle cx="130" cy="166" r="17" class="me" /><text x="130" y="170" text-anchor="middle" class="bola-t">Zn²⁺</text><text x="130" y="140" text-anchor="middle" class="rot-b">Zn(OH)₂ sólido</text>
      {:else if feita}<g transform="translate(130 122)"><Edta fechado={1} metal="Zn²⁺" e={1.15} /></g>{:else}<circle cx="130" cy="104" r="20" class="me" /><text x="130" y="108" text-anchor="middle" class="bola-t">Zn²⁺</text>{/if}
      {#if !preci}{#each L as l, i (i)}{#if i < nh}{@const q = feita ? SOLTO[i]! : l}<g class="nh" style={`transform: translate(${130 + q[0]!}px, ${104 + q[1]!}px)`}><circle r="14" class="nc" /><text y="4" text-anchor="middle" class="bola-t">NH₃</text></g>{/if}{/each}{/if}
      <text x="20" y="34" class="rot-b">pH 9</text><text x="240" y="34" text-anchor="end" class="rot-b">NH₃ {fmt(N[k]!, k === 0 ? 0 : k === 1 ? 2 : 1)} mol/L</text>
      {#if !feita}<Peca casa={{ x: 190, y: 246 }} alvos={[{ id: 'e', x: 130, y: 110, nome: 'zinco' }]} raio={110} w={70} h={62} rotulo="EDTA" mostrarLugares={false} aoencaixar={levar}>{#snippet children()}<g transform="translate(0 8)"><Edta e={0.62} /></g>{/snippet}</Peca><text x="190" y="292" text-anchor="middle" class="rot">EDTA</text>{/if}
      {#if k < 3}<Peca casa={{ x: 70, y: 246 }} alvos={[{ id: 'n', x: 130, y: 110, nome: 'zinco' }]} raio={110} rotulo="Mais NH₃" mostrarLugares={false} aoencaixar={levar}>{#snippet children()}<circle r="18" class="nc" /><text y="5" text-anchor="middle" class="rot-b">NH₃</text>{/snippet}</Peca><text x="70" y="292" text-anchor="middle" class="rot">mais amônia</text>{/if}
    </svg>
    <svg viewBox="0 0 230 206" class="grafico cena-svg" role="img" aria-label="pZn por volume de EDTA para cada concentração de amônia testada">
      <path d="M 32 8 V 176 H 216" class="eixo" />{#each [0, 8, 16] as q (q)}<text x="27" y={fy(q) + 4} text-anchor="end" class="rot">{q}</text>{/each}<text x="38" y="14" class="rot">pZn</text><path d={`M ${fx(25)} 176 V 14`} class="guia-c" /><text x={fx(25)} y="193" text-anchor="middle" class="rot">25</text><text x="216" y="193" text-anchor="end" class="rot">mL</text>
      {#each feitas as i (i)}<polyline points={linha(i)} class={i === k ? 'curva-e' : 'velha'} /><text x="38" y={fy(pZ(i, 3)) - 4} class="rot">{fmt(N[i]!, i === 1 ? 2 : 1)}</text>{/each}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if msg}{msg}{:else if preci && k}Pouca amônia: ainda sobra Zn²⁺ livre para o hidróxido. Leve mais.
    {:else if preci}Em pH 9 o zinco cai como hidróxido, e o EDTA não o alcança. Leve NH₃ para dissolvê-lo.
    {:else if feita}O EDTA arrancou o zinco. Salto de {fmt(salto(k), 1)} unidades de pZn. {k < 3 ? 'E com mais amônia?' : 'Quanto mais NH₃, menor o salto; depois da equivalência as curvas se juntam.'}
    {:else}{nh} NH₃ em cada zinco, em média. Dissolveu. Agora leve o EDTA.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { k = 0; feitas = []; msg = ''; }}>Recomeçar</button>
</section>

<style>.sol { fill: var(--destaque-suave); stroke: var(--borda); stroke-width: 2; } .ppt { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; } .me { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2.4; } .nc { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.2; } .nh { transition: transform 0.6s; } .velha { fill: none; stroke: var(--coordenacao); stroke-width: 2; opacity: 0.65; } @media (prefers-reduced-motion: reduce) { .nh { transition: none; } }</style>
