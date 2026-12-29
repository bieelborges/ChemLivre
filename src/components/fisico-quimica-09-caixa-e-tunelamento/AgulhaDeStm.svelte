<script lang="ts">
  // Cena 6: varrer uma superfície com a ponta de um microscópio de tunelamento; a corrente revela os átomos.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, kappa } from '../../lib/fisico-quimica-09-caixa-e-tunelamento';
  let { descricao }: { descricao: string } = $props();
  // átomos a cada 40 px; 1 nm = 160 px; o 3º falta e há um átomo extra sobre o 6º
  const AT = [30, 70, 150, 190, 230, 270, 310], EX = { x: 230, y: 176 }, R = 20, YA = 210, NM = 160, K = kappa(dados.stm.V_menos_E_eV);
  let x = $state(20), y = $state(112), tr = $state<Record<number, number>>({}), bateu = $state(false);
  const topo = (v: number) => { let t = 232; for (const a of AT) if (Math.abs(v - a) < R) t = Math.min(t, YA - Math.sqrt(R * R - (v - a) ** 2)); if (Math.abs(v - EX.x) < R) t = Math.min(t, EX.y - Math.sqrt(R * R - (v - EX.x) ** 2)); return t; };
  // a ponta soma o que escapa por uma janela estreita ao redor
  const corr = (v: number, h: number) => { let s = 0; for (let i = -6; i <= 6; i++) { const w = v + i * 2; s += Math.exp((-2 * K * Math.max(0, topo(w) - h)) / NM); } return s / 13; };
  const REF = Math.exp((-2 * K * 30) / NM), I = $derived(corr(x, y) / REF), yc = (i: number) => 316 - lim(i, 0, 1.6) * 44;
  function anda(nx: number) { const a = x; x = lim(nx, 14, 326); const p = Math.sign(x - a) || 1, novo = { ...tr }; for (let v = Math.round(a / 3); p > 0 ? v <= Math.round(x / 3) : v >= Math.round(x / 3); v += p) { if (topo(v * 3) - y < 3) { bateu = true; x = lim(v * 3 - p * 6, 14, 326); break; } bateu = false; novo[v] = corr(v * 3, y) / REF; } tr = novo; }
  function altura(ny: number) { y = lim(ny, 60, Math.min(topo(x) - 4, 176)); tr = {}; bateu = false; }
  const linha = $derived(Object.keys(tr).map(Number).sort((a, b) => a - b).map((v) => `${v * 3},${yc(tr[v])}`).join(' ')), pico = $derived(Math.max(0, ...Object.values(tr))), cob = $derived(Object.keys(tr).length);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A agulha que vê átomos">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each AT as a (a)}<circle cx={a} cy={YA} r={R} class="at" />{/each}<circle cx={EX.x} cy={EX.y} r={R} class="at ex" /><path d="M 6 232 H 334" class="eixo" />
    <path d={`M ${x} ${y} l -16 -40 h 32 Z`} class="agulha" /><path d={`M ${x} ${y} V ${topo(x)}`} class="feixe" style={`stroke-width:${lim(I * 4, 0.3, 7)}`} />
    <circle cx="346" cy={y - 20} r="9" class="alca" /><path d={`M 346 40 V 170`} class="guia-c" />
    <path d="M 6 316 H 334" class="eixo" /><text x="8" y="329" class="rot">corrente</text>{#if cob > 1}<polyline points={linha} class="curva-e" />{/if}
    <Alca x={x} y={y - 22} w={46} h={52} rotulo="Agulha: posição" min={14} max={326} valor={Math.round(x)} texto={`corrente ${I.toFixed(2).replace('.', ',')}`} cursor="ew-resize" aomover={(p) => anda(p.x)} aoseta={(d) => anda(x + d * 12)} />
    <Alca x={346} y={y - 20} w={28} h={56} rotulo="Agulha: altura" min={60} max={176} valor={Math.round(236 - y)} texto={`${((topo(x) - y) / NM).toFixed(2).replace('.', ',')} nanômetro acima da superfície`} cursor="ns-resize" aomover={(p) => altura(p.y + 20)} aoseta={(d) => altura(y - d * 8)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if bateu}A ponta bateu num átomo! Levante a agulha pela alça da direita.
    {:else if cob > 90}{pico < 0.35 ? 'Alto demais: a corrente quase some e os átomos se borram. Abaixe a agulha.' : 'A corrente desenhou a superfície: há um átomo sobrando num lugar e outro faltando. Achou os dois?'}
    {:else if cob > 8}Passe por toda a superfície, sem pressa. A corrente sobe perto de um átomo e despenca longe dele.
    {:else}Elétrons saltam o vazio de {((topo(x) - y) / NM).toFixed(2).replace('.', ',')} nm entre a ponta e a superfície. Acerte a altura pela alça da direita e arraste a agulha.{/if}
  </p>
</section>

<style>
  .at { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.2; } .at.ex { fill: var(--aviso-suave); stroke: var(--aviso); } .agulha { fill: var(--borda); stroke: var(--texto); stroke-width: 2.2; stroke-linejoin: round; } .feixe { stroke: var(--destaque); }
</style>
