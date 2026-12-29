<script lang="ts">
  // Cena 2: cor e intensidade da luz sobre um metal; a cor decide se sai elétron, a intensidade decide quantos.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { cinetica, dados, energiaFoton } from '../../lib/fisico-quimica-08-origens-quanticas';
  import { corDoComprimentoDeOnda } from '../../lab/modelos/cor';
  let { descricao }: { descricao: string } = $props();
  const M = dados.metais.itens, L0 = 250, L1 = 750;
  let m = $state('Na'), l = $state(650), i = $state(0.4), t = $state(0), feitos = $state<Record<string, number>>({}), forte = $state(false);
  const metal = $derived(M.find((x) => x.id === m)!), ek = $derived(cinetica(l, metal.phi_eV)), sai = $derived(ek > 0), n = $derived(sai ? Math.max(1, Math.round(i * 8)) : 0);
  const cor = $derived(l < 390 ? 'var(--redox)' : `rgb(${corDoComprimentoDeOnda(Math.min(l, 700)).join(' ')})`);
  $effect(() => animar((dt) => { t += dt; }));
  $effect(() => { if (sai && ek > (feitos[m] ?? 0)) feitos = { ...feitos, [m]: ek }; if (!sai && i > 0.9) forte = true; });
  const EL = $derived(Array.from({ length: n }, (_, k) => { const v = 0.22 + 0.42 * Math.sqrt(Math.max(0, ek)), u = (t * v + k / n) % 1; return { x: 92 + u * 110 + k * 1.5, y: 128 - u * (22 + (k * 37) % 70) }; }));
  const gx = (E: number) => 236 + ((E - 1.6) / 3.4) * 112, gy = (E: number) => 146 - (E / 3.2) * 104, xl = $derived(24 + ((l - L0) / (L1 - L0)) * 312);
  const n1 = (v: number) => v.toFixed(2).replace('.', ',');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Luz na placa">
  <svg viewBox="0 0 360 350" class="cena-svg" role="group" aria-label={descricao}>
    <defs><linearGradient id="fq8luz">{#each [400, 450, 490, 530, 580, 640, 700] as c (c)}<stop offset={(c - 400) / 300} stop-color={`rgb(${corDoComprimentoDeOnda(c).join(' ')})`} />{/each}</linearGradient></defs>
    <!-- lanterna, feixe, placa -->
    <path d="M 46 40 L 60 26 L 148 124 L 76 124 Z" style={`fill:${cor};opacity:${0.12 + i * 0.5}`} /><path d="M 16 30 L 40 6 L 64 30 L 44 50 Z" class="lamp" />
    <rect x="56" y="126" width="110" height="20" rx="4" class="placa" /><text x="111" y="141" text-anchor="middle" class="bola-t">{metal.nome}</text>
    {#each EL as q, k (k)}<circle cx={q.x} cy={q.y} r="4.5" class="ele" />{/each}
    <!-- gráfico -->
    <path d="M 236 34 V 146 H 352" class="eixo" /><text x="352" y="26" text-anchor="end" class="rot">energia do elétron, eV</text><text x="352" y="162" text-anchor="end" class="rot">energia da luz</text>
    {#each M as q (q.id)}{#if feitos[q.id]}<line x1={gx(q.phi_eV)} y1={gy(0)} x2={gx(q.phi_eV + feitos[q.id])} y2={gy(feitos[q.id])} class="reta" class:on={q.id === m} /><text x={gx(q.phi_eV + feitos[q.id])} y={gy(feitos[q.id]) - 7} text-anchor="middle" class="rot-b">{q.id}</text>{/if}{/each}
    <circle cx={gx(energiaFoton(l))} cy={gy(Math.max(0, ek))} r="5" class="ponto" />
    <!-- cor -->
    <rect x="24" y="190" width="312" height="12" rx="6" class="uv" /><rect x={24 + (150 / 500) * 312} y="190" width={(300 / 500) * 312} height="12" fill="url(#fq8luz)" /><circle cx={xl} cy="196" r="10" class="alca" />
    <text x="24" y="222" class="rot">ultravioleta</text><text x="336" y="222" text-anchor="end" class="rot-b">{Math.round(l)} nm, {n1(energiaFoton(l))} eV</text>
    <Alca x={xl} y={196} w={48} h={44} rotulo="Cor da luz" min={L0} max={L1} valor={Math.round(l)} texto={`${Math.round(l)} nanômetros`} cursor="ew-resize" aomover={(p) => (l = lim(L0 + ((p.x - 24) / 312) * 500, L0, L1))} aoseta={(d) => (l = lim(l + d * 10, L0, L1))} />
    <rect x="130" y="246" width="206" height="7" rx="3.5" class="trilho" /><rect x="130" y="246" width={i * 206} height="7" rx="3.5" class="forca" /><circle cx={130 + i * 206} cy="249.5" r="9" class="alca" /><text x="24" y="254" class="rot">intensidade</text>
    <Alca x={130 + i * 206} y={249.5} w={48} h={42} rotulo="Intensidade da luz" min={0} max={100} valor={Math.round(i * 100)} texto={`${Math.round(i * 100)}%`} cursor="ew-resize" aomover={(p) => (i = lim((p.x - 130) / 206, 0.05, 1))} aoseta={(d) => (i = lim(i + d * 0.1, 0.05, 1))} />
    {#each M as q, k (q.id)}{#if q.id !== m}<Peca casa={{ x: 52 + k * 86, y: 314 }} w={80} h={46} raio={70} alvos={[{ id: q.id, x: 111, y: 130, nome: 'lugar da placa' }]} rotulo={`Placa de ${q.nome}`} aoencaixar={(x) => (m = x)}><rect x="-37" y="-12" width="74" height="24" rx="4" class="placa" /><text y="4" text-anchor="middle" class="bola-t">{q.nome}</text></Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if Object.keys(feitos).length >= 3}Retas paralelas: a inclinação é h em qualquer metal. O que muda é o preço de saída.
    {:else if sai}Saiu! Cada fóton traz {n1(energiaFoton(l))} eV; {n1(metal.phi_eV)} pagam a saída, e sobram {n1(ek)}. {i > 0.7 ? 'Mais intensidade: mais elétrons, com a mesma energia.' : 'Mude a intensidade e depois troque a placa.'}
    {:else if forte}Luz forte, e nenhum elétron. Cada fóton de {n1(energiaFoton(l))} eV é fraco demais, e eles não se somam. Mude a cor.
    {:else}Luz vermelha sobre {metal.nome}, e nada sai. O que resolve: mais intensidade ou outra cor?{/if}
  </p>
</section>

<style>
  .lamp { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; } .placa { fill: var(--borda); stroke: var(--texto); stroke-width: 1.6; } .ele { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1; } .uv { fill: var(--redox-suave); stroke: var(--texto-secundario); stroke-width: 1; }
  .reta { stroke: var(--texto-secundario); stroke-width: 2; } .reta.on { stroke: var(--destaque); stroke-width: 3; } .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .forca { fill: var(--aviso); }
</style>
