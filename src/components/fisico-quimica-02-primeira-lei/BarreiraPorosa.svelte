<script lang="ts">
  // Cena 6: empurre o gás pela barreira porosa e compare os dois termômetros; procure a temperatura em que o efeito troca de sinal.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Termometro from '../figura-viva/Termometro.svelte';
  import { sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { GASES_JT, filtro } from '../../lib/fisico-quimica-02-figuras';
  import { num as fmt } from '../figura-viva/num';
  let { descricao }: { descricao: string } = $props();
  let g = $state(0), T = $state(298), u = $state(0), t = $state(0), marcas = $state<{ g: number; T: number; dT: number }[]>([]);
  $effect(() => animar((dt) => (t += dt)));
  const r = $derived(filtro(g, T)), dT = $derived(u > 0.15 ? r.dT : 0), xE = $derived(36 + u * 108), xD = $derived(222 + u * 140), N = 36;
  const T1 = 1000, f = (v: number) => v / T1, meus = $derived(marcas.filter((m) => m.g === g).sort((a, b) => a.T - b.T));
  const esfria = $derived(meus.some((m) => m.dT < -0.05)), aquece = $derived(meus.some((m) => m.dT > 0.05));
  function empurrar(v: number) { u = lim(v, 0, 1); if (u > 0.95 && !marcas.some((m) => m.g === g && Math.abs(m.T - T) < 6)) marcas = [...marcas, { g, T, dT: r.dT }]; }
  const mudarT = (v: number) => { T = lim(v, 60, 960); if (Math.abs(T - 298) < 9) T = 298; u = 0; };
  // moléculas: as primeiras a passar são as mais próximas da barreira
  const mol = $derived(Array.from({ length: N }, (_, i) => { const passou = i / N < u * 0.97, a = sorte(i), b = sorte(i, 2), dx = 3 * Math.sin(t * 5 + i), dy = 3 * Math.cos(t * 4 + i * 2); return passou ? { x: 226 + a * Math.max(4, xD - 236) + dx, y: 148 + b * 52 + dy, d: true } : { x: xE + 16 + a * Math.max(3, 164 - xE) + dx, y: 148 + b * 52 + dy, d: false }; }));
  const cor = (v: number) => `color-mix(in srgb, var(--erro) ${Math.round(lim(50 + v * 8, 0, 100))}%, var(--destaque))`;
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Gás pela barreira porosa">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    <text x="106" y="20" text-anchor="middle" class="rot">pressão alta</text><text x="296" y="20" text-anchor="middle" class="rot">10 bar a menos</text>
    <!-- tubo -->
    <rect x={xE + 8} y="140" width={Math.max(0, 188 - xE - 8)} height="68" style={`fill:${cor(0)};opacity:.16`} /><rect x="212" y="140" width={Math.max(0, xD - 212)} height="68" style={`fill:${cor(dT)};opacity:.22`} />
    {#each mol as m, i (i)}<circle cx={m.x} cy={m.y} r="3.600" style={`fill:${cor(m.d ? dT : 0)}`} />{/each}
    <rect x="188" y="138" width="24" height="72" class="poro" />{#each Array(18) as _, i (i)}<circle cx={193 + (i % 3) * 7} cy={146 + Math.floor(i / 3) * 11.4} r="2" class="furo" />{/each}
    <path d="M 20 138 H 384 M 20 210 H 384" class="tubo" /><path d={`M ${xE + 2} 141 V 207`} class="emb" /><path d={`M ${xE - 2} 174 H ${xE - 30}`} class="haste" /><path d={`M ${xD} 141 V 207`} class="emb" />
    <circle cx={xE - 14} cy="174" r="11" class="alca" /><Alca x={xE - 14} y={174} rotulo="Empurrar o gás pela barreira" min={0} max={100} valor={Math.round(u * 100)} texto={u > 0.15 ? `saiu a ${fmt(T + r.dT, 1)} kelvin` : 'gás ainda do lado de cá'} cursor="ew-resize" aomover={(q) => empurrar((q.x + 14 - 36) / 108)} aoseta={(d) => empurrar(u + d * 0.25)} />
    <!-- termômetros -->
    <Termometro x={106} y={128} h={94} f={f(T)} /><circle cx="106" cy={120 - 86 * f(T)} r="10" class="alca vazia" /><Alca x={106} y={120 - 86 * f(T)} rotulo="Temperatura do gás que entra" min={60} max={960} valor={Math.round(T)} texto={`${fmt(T, 0)} kelvin`} cursor="ns-resize" aomover={(q) => mudarT(((120 - q.y) / 86) * T1)} aoseta={(d) => mudarT(T + d * 40)} /><text x="124" y="124" class="rot-b">{fmt(T, 0)} K</text>
    <Termometro x={296} y={128} h={94} f={f(T + dT * 6)} /><text x="314" y="124" class="rot-b">{fmt(T + dT, 1)} K</text>{#if u > 0.15}<text x="314" y="104" class="simb" style={`fill:${dT < 0 ? 'var(--destaque)' : 'var(--erro)'}`}>{dT > 0 ? '+' : '−'}{fmt(Math.abs(dT), 1)} K</text>{/if}
    <!-- faixa das medidas -->
    <path d="M 40 268 H 370" class="eixo" /><text x="40" y="240" class="rot-b">{GASES_JT[g]!.nome}</text>{#each [100, 300, 500, 700, 900] as v (v)}<path d={`M ${40 + (v / T1) * 330} 264 v 8`} class="eixo" /><text x={40 + (v / T1) * 330} y="288" text-anchor="middle" class="rot">{v} K</text>{/each}
    {#each meus as m, i (i)}{@const x = 40 + (m.T / T1) * 330}<path d={m.dT < 0 ? `M ${x} 246 v 14 m -5 -6 l 5 6 l 5 -6` : `M ${x} 260 v -14 m -5 6 l 5 -6 l 5 6`} class={m.dT < 0 ? 'frio' : 'quente'} />{/each}
    {#if esfria && aquece}{@const x = 40 + (r.Tinv / T1) * 330}<path d={`M ${x} 234 V 274`} class="inv" /><text x={x} y="312" text-anchor="middle" class="rot-b">inversão: {fmt(r.Tinv, 0)} K</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !meus.length}Empurre o {GASES_JT[g]!.nome} pela barreira porosa e compare os dois termômetros.
    {:else if u < 0.15}Agora com o gás a {fmt(T, 0)} K. Empurre.
    {:else if esfria && aquece}O sinal troca a {fmt(r.Tinv, 0)} K neste modelo. Abaixo, as moléculas se afastam e gastam energia para se soltar umas das outras; acima, o choque entre elas pesa mais.
    {:else if g === 0}{r.dT < 0 ? 'Saiu mais frio, sem perder calor para ninguém. Puxe a coluna do termômetro para cima e procure onde ele deixa de esfriar.' : 'Agora saiu mais quente.'}
    {:else}{r.dT > 0 ? `O ${GASES_JT[g]!.nome} saiu mais quente. Baixe a temperatura de entrada e procure onde ele passa a esfriar.` : 'Agora saiu mais frio: é assim que se consegue liquefazer.'}{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { g = 0; T = 298; u = 0; marcas = []; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { g = (g + 1) % 3; T = 298; u = 0; }}>Trocar o gás</button></div>
</section>

<style>
  .tubo { stroke: var(--texto); stroke-width: 4; } .poro { fill: var(--elementos-suave); stroke: var(--elementos); stroke-width: 1.6; } .furo { fill: var(--superficie); stroke: var(--elementos); stroke-width: 0.8; } .emb { stroke: var(--texto-secundario); stroke-width: 9; } .haste { stroke: var(--texto-secundario); stroke-width: 7; }
  .frio { fill: none; stroke: var(--destaque); stroke-width: 2.6; } .quente { fill: none; stroke: var(--erro); stroke-width: 2.6; } .inv { stroke: var(--solidos); stroke-width: 2; stroke-dasharray: 4 3; }
</style>
