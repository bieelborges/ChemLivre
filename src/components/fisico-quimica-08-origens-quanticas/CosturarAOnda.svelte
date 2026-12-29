<script lang="ts">
  // Cena 6: consertar uma função até ela servir como função de onda: sem salto, sem quina e com área de ψ² igual a 1.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();
  // trecho esquerdo fixo: sobe do zero até a emenda (x = 0,45); direito: cúbica de Hermite até zero
  const XJ = 0.45, VJ = 0.8, MJ = 1.1, esqF = (x: number) => { const u = x / XJ; return VJ * (3 * u * u - 2 * u ** 3) + MJ * XJ * (u ** 3 - u * u); };
  let h = $state(0.25), s = $state(-3), A = $state(1.6);
  const L = 1 - XJ, dir = (x: number) => { const u = (x - XJ) / L; return h * (1 - 3 * u * u + 2 * u ** 3) + s * L * (u - 2 * u * u + u ** 3); };
  const junto = $derived(Math.abs(h - VJ) < 0.001), liso = $derived(junto && Math.abs(s - MJ) < 0.001);
  const area = $derived.by(() => { let q = 0; for (let i = 0; i < 200; i++) { const x = (i + 0.5) / 200, v = A * (x < XJ ? esqF(x) : dir(x)); q += (v * v) / 200; } return q; }), certo = $derived(liso && Math.abs(area - 1) < 0.02);
  const gx = (x: number) => 30 + x * 300, gy = (v: number) => 176 - v * (liso ? 66 * A : 106);
  const eC = $derived(Array.from({ length: 31 }, (_, i) => (i / 30) * XJ).map((x) => `${gx(x)},${gy(esqF(x))}`).join(' ')), dC = $derived(Array.from({ length: 41 }, (_, i) => XJ + (i / 40) * L).map((x) => `${gx(x)},${gy(dir(x))}`).join(' '));
  const mH = (v: number) => { h = lim(v, 0, 1.15); if (Math.abs(h - VJ) < 0.035) h = VJ; }, mS = (v: number) => { s = lim(v, -5, 4); if (Math.abs(s - MJ) < 0.28) s = MJ; }, mA = (v: number) => (A = lim(v, 0.5, 2.1));
  const ang = $derived(Math.atan2(-s * 106, 300)), px = $derived(gx(XJ) + 58 * Math.cos(ang)), py = $derived(gy(VJ) + 58 * Math.sin(ang));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Costurar a onda">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 30 24 V 190 M 30 176 H 340" class="eixo" /><text x="36" y="28" class="rot-b">ψ</text><text x="338" y="194" text-anchor="end" class="rot">posição</text>
    {#if liso}<path d={`M ${eC} L ${dC} L 330 176 L 30 176 Z`} class="cheia" class:ok={certo} />{/if}
    <polyline points={eC} class="esq" /><polyline points={dC} class="curva-e" />
    {#if !junto}<path d={`M ${gx(XJ)} ${gy(VJ)} V ${gy(h)}`} class="falha" /><circle cx={gx(XJ)} cy={gy(VJ)} r="6" class="fim-e" /><circle cx={gx(XJ)} cy={gy(h)} r="9" class="alca" />
      <Alca x={gx(XJ)} y={gy(h)} w={56} h={52} rotulo="Ponta solta: altura" min={0} max={115} valor={Math.round(h * 100)} texto={`altura ${Math.round(h * 100)}, a outra ponta está em 80`} cursor="ns-resize" aomover={(p) => mH((176 - p.y) / 106)} aoseta={(d) => mH(h + d * 0.06)} />
    {:else if !liso}<line x1={gx(XJ)} y1={gy(VJ)} x2={px} y2={py} class="tang" /><circle cx={gx(XJ)} cy={gy(VJ)} r="5" class="fim-e" /><circle cx={px} cy={py} r="9" class="alca" />
      <Alca x={px} y={py} w={52} h={52} rotulo="Inclinação do trecho da direita" min={-50} max={40} valor={Math.round(s * 10)} texto={`inclinação ${s.toFixed(1).replace('.', ',')}; a da esquerda é 1,1`} cursor="ns-resize" aomover={(p) => mS(((gy(VJ) - p.y) / Math.max(12, p.x - gx(XJ))) * (300 / 106))} aoseta={(d) => mS(s + d * 0.4)} />
    {:else}<circle cx="300" cy={gy(0.95)} r="9" class="alca" /><path d={`M 300 176 V ${gy(0.95)}`} class="guia-c" />
      <Alca x={300} y={gy(0.95)} w={50} h={48} rotulo="Tamanho da onda inteira" min={50} max={210} valor={Math.round(A * 100)} texto={`área de psi ao quadrado: ${area.toFixed(2).replace('.', ',')}`} cursor="ns-resize" aomover={(p) => mA((176 - p.y) / (0.95 * 66))} aoseta={(d) => mA(A + d * 0.05)} />{/if}
    {#each [['sem salto', junto], ['sem quina', liso], ['área de ψ² = 1', certo]] as [t, ok], k (k)}<g transform={`translate(${40 + [0, 104, 208][k]} 228)`}><circle r="10" class="caixa" class:ok={ok} />{#if ok}<path d="M -5 0 l 4 5 l 7 -9" class="visto" />{/if}<text x="0" y="28" dx="-10" class="rot">{t}</text></g>{/each}
    {#if liso}<rect x="40" y="280" width="280" height="12" rx="6" class="trilho" /><rect x="40" y="280" width={lim(area / 2, 0, 1) * 280} height="12" rx="6" class="enche" class:ok={certo} /><path d="M 180 274 V 298" class="marca" /><text x="188" y="276" class="rot-b">1</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if certo}Aprovada: contínua, lisa e com probabilidade total 1. Exigir isso de toda solução é o que deixa passar só certas energias.
    {:else if liso}Costura perfeita. A área de ψ² é {area.toFixed(2).replace('.', ',')}, mas a chance de o elétron estar em algum lugar é 1. Mude o tamanho.
    {:else if junto}Sem salto, mas com uma quina: ali a inclinação muda de repente. Gire a haste até alisar.
    {:else}Esta função tem um salto: no mesmo ponto, dois valores, {VJ.toFixed(2).replace('.', ',')} e {h.toFixed(2).replace('.', ',')}. Puxe a ponta solta até a outra.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { h = 0.25; s = -3; A = 1.6; }}>Recomeçar</button>
</section>

<style>
  .esq { fill: none; stroke: var(--texto); stroke-width: 2.6; } .falha { stroke: var(--erro); stroke-width: 2; stroke-dasharray: 4 4; } .fim-e { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .tang { stroke: var(--destaque); stroke-width: 2.4; } .cheia { fill: var(--destaque-suave); } .cheia.ok { fill: var(--acidos-suave); }
  .caixa { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; } .caixa.ok { fill: var(--acidos); stroke: var(--acidos); } .visto { fill: none; stroke: var(--superficie); stroke-width: 3; } .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .enche { fill: var(--destaque); } .enche.ok { fill: var(--acidos); } .marca { stroke: var(--texto); stroke-width: 2.4; }
</style>
