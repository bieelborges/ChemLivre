<script lang="ts">
  // Cena 5: afinar o muro e trocar a partícula; a onda morre dentro dele, e o que sobra do outro lado é a chance de atravessar.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { dados, kappa, logT, massa } from '../../lib/fisico-quimica-09-caixa-e-tunelamento';
  let { descricao }: { descricao: string } = $props();
  const E = 1, V = 3, P = dados.particulas.itens;
  let id = $state('e'), L = $state(0.6), t = $state(0), vistas = $state<string[]>(['e']);
  $effect(() => animar((dt) => { t += dt; }));
  const m = $derived(massa(id)), lg = $derived(logT(E, V, L, m)), T = $derived(10 ** lg), k = $derived(kappa(V - E, m)), part = $derived(P.find((p) => p.id === id)!);
  const W = $derived(L * 120), X0 = 150, Y = 118, amp = 34, lam = 26;
  const esq = $derived(Array.from({ length: 74 }, (_, i) => 4 + i * 2).map((x) => `${x},${Y - amp * Math.cos(((x - X0) / lam) * 2 * Math.PI - t * 5)}`).join(' '));
  const dentro = $derived(Array.from({ length: 31 }, (_, i) => (i / 30) * L).map((d) => `${X0 + d * 120},${Y - amp * Math.cos(t * 5) * Math.exp(-k * d)}`).join(' '));
  const dir = $derived(Array.from({ length: Math.max(2, Math.ceil((354 - X0 - W) / 2)) }, (_, i) => X0 + W + i * 2).map((x) => `${x},${Y - amp * Math.sqrt(T) * Math.cos(((x - X0 - W) / lam) * 2 * Math.PI - t * 5)}`).join(' '));
  const sup = (n: number) => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
  const frase = $derived(T > 0.0095 ? `${(T * 100).toFixed(T > 0.1 ? 0 : 1).replace('.', ',')}% passam` : `1 em 10${sup(Math.round(-lg))} passa`);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Atravessar o muro">
  <svg viewBox="0 0 360 320" class="cena-svg" role="group" aria-label={descricao}>
    <rect x={X0} y="34" width={W} height="160" class="muro" /><path d={`M 4 ${Y} H 356`} class="guia-c" /><polyline points={esq} class="curva-e" /><polyline points={dentro} class="curva-e morre" /><polyline points={dir} class="curva-e" />
    <text x="12" y="24" class="rot">chega: {part.nome}</text><text x="352" y="24" text-anchor="end" class="rot-b">{frase}</text>
    <circle cx={X0 + W} cy="194" r="10" class="alca" /><text x={X0} y="226" class="rot-b">muro de {L.toFixed(2).replace('.', ',')} nm</text>
    <Alca x={X0 + W} y={194} w={50} h={56} rotulo="Espessura do muro" min={2} max={100} valor={Math.round(L * 100)} texto={`${L.toFixed(2).replace('.', ',')} nanômetro; ${frase}`} cursor="ew-resize" aomover={(p) => (L = lim((p.x - X0) / 120, 0.02, 1))} aoseta={(d) => (L = lim(L + d * 0.05, 0.02, 1))} />
    {#each P as p, i (p.id)}{#if p.id !== id}<Peca casa={{ x: 70 + i * 110, y: 276 }} w={86} h={56} raio={80} alvos={[{ id: p.id, x: 76, y: 118, nome: 'feixe que chega' }]} rotulo={p.nome[0].toUpperCase() + p.nome.slice(1)} aoencaixar={(x) => { id = x; if (!vistas.includes(x)) vistas = [...vistas, x]; }}><circle r={[12, 18, 22][i]} class="pt" /><text y="5" text-anchor="middle" class="bola-t">{p.sigla}</text></Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if id === 'e' && L > 0.5}O elétron tem um terço da energia para pular o muro. Uma bola voltaria sempre; dele, {frase}. Afine o muro.
    {:else if id === 'e'}Muro mais fino, muito mais elétrons do outro lado: a queda é exponencial. {vistas.length < 2 ? 'Agora troque a partícula pelo próton.' : ''}
    {:else if vistas.length === 3}{part.nome === 'próton' ? 'O próton' : 'O dêuteron'}: {frase}. Dobrar a massa pesa muito. Reações com H que ficam bem mais lentas com D podem denunciar o túnel.
    {:else}Mesmo muro, mesma energia, partícula 1800 vezes mais pesada: {frase}. {L > 0.06 ? 'Afine bem o muro.' : 'Em distâncias assim, o próton também passa.'}{/if}
  </p>
</section>

<style>
  .muro { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.2; } .morre { stroke: var(--erro); } .pt { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.2; }
</style>
