<script lang="ts">
  // Cena 3: pingue um indicador no frasco e percorra a curva; ele muda de cor no potencial dele, dentro ou fora do salto.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { lim } from '../figura-viva/gesto';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { erroDeViragem, INDICADORES, indicadorServe, potencialEmVolume, saltoDePotencial, volumesDaCurva } from '../../lib/analitica-volumetria-redox';
  let { descricao }: { descricao: string } = $props();
  const e = { analito: 'fe', titulante: 'ce', cAnalito: 0.05, vAnalito: 50, cTitulante: 0.1, meio: 'H2SO4', ph: 0 }, SA = saltoDePotencial(e), VS = volumesDaCurva(25, 70, 1.6);
  const I = [{ id: 'azul-de-metileno', n: 'azul de metileno', r: '#f4f5f6', o: '#2a62c9' }, { id: 'difenilamina', n: 'difenilamina', r: '#f4f5f6', o: '#7d3fae' }, { id: 'ferroina', n: 'ferroína', r: '#c0392b', o: '#b9d3ea' }, { id: 'nitroferroina', n: 'nitroferroína', r: '#b03a7a', o: '#b9d3ea' }].map((a) => ({ ...a, E: INDICADORES.find((x) => x.id === a.id)!.e_transicao }));
  let k = $state<number | null>(null), v = $state(5), viu = $state<number[]>([]);
  const a = $derived(k === null ? null : I[k]!), E = $derived(potencialEmVolume(e, v)!), ox = $derived(a ? 1 / (1 + 10 ** ((a.E - E) / 0.02958)) : 0), cor = $derived(a ? `color-mix(in srgb, ${a.o} ${Math.round(ox * 100)}%, ${a.r})` : 'var(--destaque-suave)');
  const ver = $derived(a ? indicadorServe(a.E, SA) : 'fora'), er = $derived(a ? erroDeViragem(e, a.E) : 0), virou = $derived(ox > 0.9);
  const fx = linear(0, 40, 176, 384), fy = linear(0.4, 1.5, 210, 20), pts = VS.map((q) => `${fx(q).toFixed(1)},${fy(potencialEmVolume(e, q)!).toFixed(1)}`).join(' ');
  const mv = (q: number) => { v = lim(q, 0.5, 40); if (k !== null && 1 / (1 + 10 ** ((I[k]!.E - potencialEmVolume(e, v)!) / 0.02958)) > 0.9 && !viu.includes(k)) viu = [...viu, k]; };
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Pingar o indicador">
  <svg viewBox="0 0 400 326" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 52 128 L 24 196 Q 20 210 34 210 H 106 Q 120 210 116 196 L 88 128 Z" fill={cor} opacity="0.85" /><path d="M 52 66 V 128 L 24 196 Q 20 210 34 210 H 106 Q 120 210 116 196 L 88 128 V 66 M 47 66 H 93" class="vidro-c" /><text x="70" y="40" text-anchor="middle" class="rot-b">Fe²⁺ + Ce⁴⁺</text><text x="70" y="228" text-anchor="middle" class="rot">{a ? a.n : 'sem indicador'}</text>
    <rect x="176" y={fy(SA.depois)} width="208" height={fy(SA.antes) - fy(SA.depois)} class="salto" /><text x="182" y={fy(SA.depois) + 15} class="rot">salto</text>
    <path d="M 176 14 V 210 H 388" class="eixo" />{#each [0.4, 0.8, 1.2] as q (q)}<text x="170" y={fy(q) + 4} text-anchor="end" class="rot">{fmt(q, 1)}</text>{/each}<text x="182" y="14" class="rot">E / V</text><text x={fx(25)} y="227" text-anchor="middle" class="rot">25</text><text x="386" y="227" text-anchor="end" class="rot">mL</text>
    {#if a}<path d={`M 176 ${fy(a.E)} H 384`} stroke={a.o} class="lin" /><text x="384" y={fy(a.E) - 5} text-anchor="end" class="rot-b">vira em {fmt(a.E)}</text>{/if}
    <polyline points={pts} class="curva-e" /><circle cx={fx(v)} cy={fy(E)} r="11" class="alca" /><Alca x={fx(v)} y={fy(E)} rotulo="Volume de Ce⁴⁺" min={0.5} max={40} valor={Math.round(v * 10) / 10} texto={`${fmt(v, 1)} mililitros, ${fmt(E)} volts`} cursor="ew-resize" aomover={(q) => mv(((q.x - 176) / 208) * 40)} aoseta={(d) => mv(v + d)} />
    {#each I as q, i (q.id)}<text x={52 + i * 98} y="312" text-anchor="middle" class="rot">{q.n}</text><Peca casa={{ x: 52 + i * 98, y: 268 }} alvos={[{ id: 'f', x: 70, y: 150, nome: 'erlenmeyer' }]} raio={80} rotulo={`Gota de ${q.n}`} mostrarLugares={false} aoencaixar={() => { k = i; v = 5; }}>{#snippet children()}<path d="M 0 -24 C 8 -8 15 -1 15 9 A 15 15 0 1 1 -15 9 C -15 -1 -8 -8 0 -24 Z" class="gota" fill={i > 1 ? q.r : q.o} />{/snippet}</Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !a}Pingue uma gota no frasco e depois arraste o ponto pela curva.
    {:else if !virou}{a.n}: {v < 24.9 ? 'ainda na cor da forma reduzida. Avance pela curva.' : v < 25.1 ? 'na equivalência, e a cor não acompanhou.' : 'passou da equivalência. Continue.'}
    {:else if ver === 'dentro'}Virou dentro do salto. Erro de volume {Math.abs(er) < 0.1 ? 'menor que 0,1' : fmt(Math.abs(er), 1)} %: serve.
    {:else}Virou em {fmt(a.E)} V, {er < 0 ? 'antes' : 'depois'} do salto: erro de {fmt(er, Math.abs(er) < 5 ? 1 : 0)} %. {k === 0 ? 'Já estaria azul no começo.' : 'Não serve aqui.'}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { k = null; v = 5; viu = []; }}>Recomeçar</button>
</section>

<style>.salto { fill: var(--redox); opacity: 0.12; } .lin { stroke-width: 3; stroke-dasharray: 7 4; } .gota { stroke: var(--texto); stroke-width: 1.8; }</style>
