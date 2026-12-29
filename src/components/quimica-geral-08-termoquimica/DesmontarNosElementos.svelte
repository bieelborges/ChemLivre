<script lang="ts">
  // Cena 5: erguer CH₄ até os elementos (nível zero) e descer cada pedaço até CO₂ e H₂O; a altura final menos a inicial é ΔH.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados } from '../../lib/quimica-geral-08-termoquimica';
  let { descricao }: { descricao: string } = $props();
  const f = dados.formacao, S = 0.232, Y0 = 62, YM = Y0 - f.CH4 * S + 26;
  let dedo = false;
  let u = $state(0), quebrou = $state(false), postos = $state<string[]>([]), erro = $state('');
  const PEC = [{ id: 'c', t: 'C', q: 'co2', x: 48 }, { id: 'h1', t: 'H₂', q: 'h2o', x: 112 }, { id: 'h2', t: 'H₂', q: 'h2o', x: 176 }];
  const nivel = $derived((quebrou ? 0 : f.CH4 * (1 - u)) + postos.reduce((s, p) => s + (p === 'c' ? f.CO2 : f.H2O), 0)), fim = $derived(postos.length === 3), nw = $derived(postos.filter((p) => p !== 'c').length);
  const larga = (p: (typeof PEC)[number], onde: string) => { if (onde !== p.q) { erro = p.t; return; } erro = ''; postos = [...postos, p.id]; };
  const sobe = (v: number) => { u = lim(v, 0, 1); if (u > 0.95) quebrou = true; }, yl = (v: number) => Y0 - v * S;
  const n1 = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(1).replace('.', ',')}`;
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Voltar aos elementos">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`M 14 ${Y0} H 344`} class="zero" /><text x="14" y="20" class="rot-b">elementos: zero</text>
    <!-- medidor -->
    <rect x="296" y={Y0} width="20" height={965.2 * S} class="tubo" /><path d={`M 290 ${yl(f.CH4)} H 322`} class="marca" /><path d={`M 290 ${yl(nivel)} l -12 -7 v 14 Z`} class="pont" /><text x="272" y={yl(nivel) + (nivel > -20 ? 20 : 5)} text-anchor="end" class="rot-b">{n1(nivel)}</text>
    {#if fim}<path d={`M 306 ${yl(f.CH4)} V ${yl(nivel) - 4} m -6 -9 l 6 9 l 6 -9`} class="queda" /><text x="272" y="190" text-anchor="end" class="rot-b">ΔH = −890,3</text>{/if}
    <text x="344" y="312" text-anchor="end" class="rot">kJ</text>
    <!-- caixas dos produtos -->
    <g><rect x="16" y="226" width="96" height="76" rx="10" class="caixa" class:ok={postos.includes('c')} /><text x="64" y="294" text-anchor="middle" class="rot-b">CO₂</text>{#if postos.includes('c')}<circle cx="64" cy="254" r="13" class="cc" /><circle cx="44" cy="254" r="12" class="oo" /><circle cx="84" cy="254" r="12" class="oo" />{:else}<text x="64" y="258" text-anchor="middle" class="rot">+ O₂</text>{/if}</g>
    <g><rect x="122" y="226" width="96" height="76" rx="10" class="caixa" class:ok={nw === 2} /><text x="170" y="294" text-anchor="middle" class="rot-b">2 H₂O</text>{#each [0, 1] as i (i)}{#if i < nw}<g transform={`translate(${148 + i * 44} 252)`}><circle cx="-10" cy="9" r="7" class="hh" /><circle cx="10" cy="9" r="7" class="hh" /><circle r="12" class="oo" /></g>{/if}{/each}{#if nw === 0}<text x="170" y="258" text-anchor="middle" class="rot">+ ½ O₂ cada</text>{/if}</g>
    {#if !quebrou}{@const y = YM - u * (YM - Y0)}<g transform={`translate(76 ${y})`}>{#each [[-15, -13], [15, -13], [-15, 13], [15, 13]] as [a, b], i (i)}<circle cx={a} cy={b} r="8" class="hh" />{/each}<circle r="14" class="cc" /><text y="5" text-anchor="middle" class="bola-t">C</text></g><text x="112" y={y + 5} class="rot-b">CH₄</text>
      <Alca x={76} {y} w={70} h={58} rotulo="Molécula de metano" min={0} max={100} valor={Math.round(u * 100)} texto={`${n1(nivel)} quilojoules`} cursor="grab" aomover={(p) => { dedo = true; sobe((YM - p.y) / (YM - Y0)); }} aoseta={(d) => sobe(u + d * 0.25)} aosoltar={() => { if (dedo && !quebrou) u = 0; dedo = false; }} />
    {:else}{#each PEC as p (p.id)}{#if !postos.includes(p.id)}<Peca casa={{ x: p.x, y: 92 }} w={54} h={50} raio={60} alvos={[{ id: 'co2', x: 64, y: 254, nome: 'caixa do CO₂' }, { id: 'h2o', x: 170, y: 254, nome: 'caixa da água' }]} rotulo={p.id === 'c' ? 'Carbono' : `Hidrogênio ${p.id === 'h1' ? 1 : 2}`} aoencaixar={(o) => larga(p, o)}>{#if p.id === 'c'}<circle r="15" class="cc" />{:else}<circle cx="-7" r="10" class="hh" /><circle cx="7" r="10" class="hh" />{/if}<text y="5" text-anchor="middle" class="bola-t">{p.t}</text></Peca>{/if}{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim}De −74,8 até −965,2: a queima libera 890,3 kJ. Produtos menos reagentes, sempre a partir do mesmo zero.
    {:else if erro}{erro} não entra aí. {erro === 'C' ? 'Carbono queimado vira CO₂.' : 'Hidrogênio queimado vira água.'}
    {:else if quebrou}{postos.length ? `Já desceu a ${n1(nivel)} kJ` : 'Tudo em elementos: nível zero'}. Leve cada pedaço à caixa do produto. O O₂ já é elemento e não custa nada.
    {:else if u > 0.05}Subindo: {n1(nivel)} kJ. Separar o metano custa energia. Continue até a linha do zero.
    {:else}Para queimar CH₄ no papel, volte aos elementos. Puxe a molécula até a linha do zero: isso custa ou libera energia?{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { u = 0; quebrou = false; postos = []; erro = ''; }}>Recomeçar</button>
</section>

<style>
  .zero { stroke: var(--texto); stroke-width: 3; } .tubo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.8; } .marca { stroke: var(--texto); stroke-width: 2.4; } .pont { fill: var(--destaque); } .queda { fill: none; stroke: var(--erro); stroke-width: 3.4; } .caixa { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 6 4; } .caixa.ok { stroke: var(--acidos); fill: var(--acidos-suave); stroke-dasharray: none; }
  .cc { fill: var(--borda); stroke: var(--texto); stroke-width: 2; } .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2; } .hh { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; }
</style>
