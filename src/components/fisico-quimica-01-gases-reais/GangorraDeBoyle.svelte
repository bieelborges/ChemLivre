<script lang="ts">
  // Cena 4: B = b − a/RT como gangorra. O lado do tamanho (b) pesa sempre igual; o da atração (a/RT) alivia ao esquentar.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { num as fmt } from '../figura-viva/num';
  import Termometro from '../figura-viva/Termometro.svelte';
  import { constantesCriticasVdw, gasPorId, segundoViriaisVdw, R } from '../../lib/fisico-quimica-01-gases-reais';
  let { descricao }: { descricao: string } = $props();
  const GS = ['Ar', 'N2', 'He'];
  let gi = $state(0), T = $state(200), nivel = $state<string[]>([]);
  const g = $derived(gasPorId(GS[gi]!)), TB = $derived(constantesCriticasVdw(g.a, g.b).TB), Tm = $derived(TB * 1.9), B = $derived(segundoViriaisVdw(T, g.a, g.b) * 1e6), b = $derived(g.b * 1e6), at = $derived((g.a / (R * T)) * 1e6);
  const ang = $derived(lim((-B / b) * 16, -20, 20)), reto = $derived(T === TB), fT = $derived(T / Tm);
  const lado = (v: number) => 12 + 26 * Math.sqrt(v / b); // tamanho do saco: área proporcional
  function ir(t: number) { T = lim(t, TB * 0.3, Tm); if (Math.abs(T / TB - 1) < 0.022) { T = TB; if (!nivel.includes(g.id)) nivel = [...nivel, g.id]; } }
  // reta de Z a baixa pressão, com a inclinação de B
  const inc = $derived(lim((B / b) * 30, -44, 30));
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Gangorra de Boyle">
  <svg viewBox="0 0 400 326" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 160 246 L 186 196 L 212 246 Z" class="apoio" /><path d="M 60 246 H 300" class="eixo" />
    <g transform={`rotate(${ang > 0 ? -ang : -ang} 186 194)`}><rect x="66" y="188" width="240" height="11" rx="4" class="tabua" class:reto />
      {#key g.id}{@const l = Math.min(66, lado(at))}<rect x={110 - l / 2} y={188 - l} width={l} height={l} rx="8" class="atr" /><text x="110" y={188 - l / 2 + 5} text-anchor="middle" class="rot-b">a/RT</text>{@const m = lado(b)}<rect x={262 - m / 2} y={188 - m} width={m} height={m} rx="8" class="tam" /><text x="262" y={188 - m / 2 + 5} text-anchor="middle" class="rot-b">b</text>{/key}</g>
    <text x="110" y="264" text-anchor="middle" class="rot">atração</text><text x="262" y="264" text-anchor="middle" class="rot">tamanho</text><text x="186" y="290" text-anchor="middle" class="simb">B = {fmt(B, 1)} cm³/mol</text>
    <!-- Z perto de p = 0 -->
    <path d="M 40 20 V 96 H 180" class="eixo" /><path d="M 40 56 H 176" class="guia-c" /><path d={`M 40 56 L 172 ${56 - inc}`} class="curva-e" /><text x="46" y="18" class="rot">Z</text><text x="180" y="112" text-anchor="end" class="rot">pressão baixa</text><text x="34" y="60" text-anchor="end" class="rot">1</text>
    <Termometro x={350} y={246} h={196} f={fT} marcas={nivel.includes(g.id) && g.TB ? [{ f: g.TB / Tm, t: 'real' }] : []} /><circle cx="350" cy={238 - 188 * fT} r="11" class="alca" /><Alca x={350} y={238 - 188 * fT} rotulo="Temperatura" min={Math.round(TB * 0.3)} max={Math.round(Tm)} valor={Math.round(T)} texto={`${fmt(T, 0)} kelvin, B ${fmt(B, 1)}`} cursor="ns-resize" aomover={(q) => ir(((238 - q.y) / 188) * Tm)} aoseta={(d) => ir(T * (1 + d * 0.04))} /><text x="350" y="284" text-anchor="middle" class="rot-b">{fmt(T, 0)} K</text><text x="350" y="304" text-anchor="middle" class="rot">{g.nome.toLowerCase()}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if reto}Nivelada a {fmt(TB, 0)} K, a temperatura de Boyle deste modelo: Z sai de 1 na horizontal e o gás parece ideal. O valor medido é {fmt(g.TB ?? 0, 1)} K, a marca “real”. {nivel.length < 3 ? 'Troque o gás.' : ''}
    {:else if B < 0}A atração pesa mais, B é negativo e Z começa descendo. Esquente até nivelar a gangorra.
    {:else}Passou: agora o tamanho pesa mais e Z já começa subindo.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { gi = 0; T = 200; nivel = []; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { gi = (gi + 1) % 3; const k = gasPorId(GS[gi]!); T = constantesCriticasVdw(k.a, k.b).TB * 0.4; }}>Trocar o gás</button></div>
</section>

<style>.apoio { fill: var(--texto-secundario); } .tabua { fill: var(--elementos); stroke: var(--texto); stroke-width: 1.4; } .tabua.reto { fill: var(--acidos); } .atr { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.2; } .tam { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2.2; }</style>
