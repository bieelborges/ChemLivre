<script lang="ts">
  // Cena 6b: a folha transparente tem as isotermas de um gás. Puxe o canto até ela cair sobre as do CO₂: os fatores são Vc/Vc e pc/pc.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { num as fmt } from '../figura-viva/num';
  import { constantesCriticasVdw, gasPorId, pressaoVanDerWaals, ATM } from '../../lib/fisico-quimica-01-gases-reais';
  import { fatores } from '../../lib/fisico-quimica-01-figuras';
  let { descricao }: { descricao: string } = $props();
  const GS = ['Ar', 'H2O', 'N2'], alvo = gasPorId('CO2'), cA = constantesCriticasVdw(alvo.a, alvo.b), X0 = 40, Y0 = 250, TR = [1, 1.15, 1.35];
  const KX = 230 / 0.8, KY = 190 / 220; // px por dm³ e por atm: CO₂ vai até 0,8 dm³ e 220 atm
  let gi = $state(0), sx = $state(1), sy = $state(1), certos = $state<string[]>([]);
  const g = $derived(gasPorId(GS[gi]!)), c = $derived(constantesCriticasVdw(g.a, g.b)), f = $derived(fatores(g, alvo)), ok = $derived(sx === f.x && sy === f.y);
  const linhas = (q: typeof alvo, k: typeof cA, ex: number, ey: number) => TR.map((tr) => Array.from({ length: 70 }, (_, i) => { const v = 0.72 * (6 / 0.72) ** (i / 69) * k.Vc; return { x: X0 + v * 1000 * KX * ex, y: Y0 - (pressaoVanDerWaals(v, tr * k.Tc, q.a, q.b) / ATM) * KY * ey }; }).filter((p) => p.y > Y0 - 3 * (k.pc / ATM) * KY * ey).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
  // o canto da folha marca 6 Vc por 3 pc do gás de cima
  const canto = $derived({ x: X0 + 6 * c.Vc * 1000 * KX * sx, y: Y0 - ((3 * c.pc) / ATM) * KY * sy });
  function ir(x: number, y: number) { sx = lim(x, 0.3, 2.6); sy = lim(y, 0.2, 3); if (Math.abs(sx / f.x - 1) < 0.05 && Math.abs(sy / f.y - 1) < 0.05) { sx = f.x; sy = f.y; if (!certos.includes(g.id)) certos = [...certos, g.id]; } }
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Esticar a folha">
  <svg viewBox="0 0 400 296" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 40 16 V 250 H 384" class="eixo" /><text x="384" y="270" text-anchor="end" class="rot">volume molar</text><text x="34" y="10" class="rot">pressão</text>
    {#each linhas(alvo, cA, 1, 1) as l, i (i)}<polyline points={l} class="fixa" />{/each}<text x="318" y="228" class="rot-b fx">CO₂</text>
    <path d={`M ${X0} ${canto.y} H ${canto.x} V ${Y0} H ${X0} Z`} class="folha" class:ok />{#each linhas(g, c, sx, sy) as l, i (i)}<polyline points={l} class="movel" class:ok />{/each}
    <text x={canto.x - 8} y={canto.y + 34} text-anchor="end" class="rot-b mv">{g.formula}</text>
    <circle cx={canto.x} cy={canto.y} r="11" class="alca" /><Alca x={canto.x} y={canto.y} rotulo="Canto da folha: largura e altura" min={0} max={100} valor={Math.round(100 - Math.min(100, 100 * (Math.abs(sx / f.x - 1) + Math.abs(sy / f.y - 1))))} texto={`largura vezes ${fmt(sx, 2)}, altura vezes ${fmt(sy, 2)}`} cursor="nwse-resize" aomover={(q) => ir((q.x - X0) / (6 * c.Vc * 1000 * KX), (Y0 - q.y) / (((3 * c.pc) / ATM) * KY))} aoseta={(d) => { if (d > 0) ir(sx + (f.x - sx) * 0.4, sy + (f.y - sy) * 0.4); else ir(1, 1); }} />
    <text x="40" y="290" class="rot-b">largura × {fmt(sx, 2)}</text><text x="160" y="290" class="rot-b">altura × {fmt(sy, 2)}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}Encaixou, as três curvas de uma vez. A largura é a razão dos volumes críticos, e a altura, a das pressões críticas. Medidos por V<sub>c</sub>, p<sub>c</sub> e T<sub>c</sub>, os gases são quase o mesmo gás. {certos.length < 3 ? 'Troque o gás da folha.' : ''}
    {:else}Curvas do {g.formula} numa folha transparente que estica. Puxe o canto até elas caírem sobre as do CO₂.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { gi = 0; sx = sy = 1; certos = []; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { gi = (gi + 1) % 3; sx = GS[gi] === 'H2O' ? 2.1 : 1; sy = GS[gi] === 'H2O' ? 0.14 : 1; }}>Trocar o gás</button></div>
</section>

<style>.fixa { fill: none; stroke: var(--redox); stroke-width: 5; opacity: 0.35; } .fx { fill: var(--redox); } .mv { fill: var(--destaque); } .movel { fill: none; stroke: var(--destaque); stroke-width: 2; } .movel.ok { stroke: var(--acidos); } .folha { fill: var(--destaque); fill-opacity: 0.05; stroke: var(--destaque); stroke-width: 1.2; stroke-dasharray: 5 4; } .folha.ok { stroke: var(--acidos); }</style>
