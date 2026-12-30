<script lang="ts">
  // Cena 5: leve o sangue do pulmão ao músculo. Cem lugares de Hb e cem de Mb, cheios segundo θ; as duas curvas saem do caminho.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Tetramero from './Tetramero.svelte';
  import { lim } from '../figura-viva/gesto';
  import { HB, MB, OX, saturacaoHill } from '../../lib/bioquimica-02-estrutura-proteinas';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const PM = OX.pO2_pulmoes_kPa, PT = OX.pO2_tecidos_kPa;
  let p = $state<number>(PM), menor = $state<number>(PM);
  const th = (q: number) => saturacaoHill(q, HB.P50_kPa, HB.nH), tm = (q: number) => saturacaoHill(q, MB.P50_kPa, MB.nH);
  const xs = $derived(330 - ((p - 0.2) / (PM - 0.2)) * 300), xt = 330 - ((PT - 0.2) / (PM - 0.2)) * 300;
  const nH = $derived(Math.round(th(p) * 100)), nM = $derived(Math.round(tm(p) * 100)), foiH = $derived(Math.round(th(PM) * 100) - nH), foiM = $derived(Math.round(tm(PM) * 100) - nM);
  const gx = (v: number) => 40 + (v / 14) * 226, gy = (v: number) => 216 - v * 190;
  const curva = (f: (q: number) => number) => Array.from({ length: 81 }, (_, i) => { const q = menor + ((PM - menor) * i) / 80; return `${gx(q)},${gy(f(q))}`; }).join(' ');
  const ir = (v: number) => { p = lim(v, 0.2, PM); menor = Math.min(menor, p); };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Viagem do oxigênio">
  <div class="par">
    <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
      {#each [{ x: 18, n: nH, nome: 'hemoglobina', foi: foiH }, { x: 196, n: nM, nome: 'mioglobina', foi: foiM }] as g (g.nome)}
        <text x={g.x} y="14" class="rot-b">{g.nome}</text>{#each Array(100) as _, i (i)}<circle cx={g.x + 6 + (i % 10) * 14} cy={30 + Math.floor(i / 10) * 14} r="5" class="sitio" class:cheio={i < g.n} />{/each}
        <text x={g.x} y="180" class="rot">{g.n} cheios, {g.foi} entregues</text>
      {/each}
      <!-- vaso: pulmão → tecido → músculo -->
      <path d="M 28 246 H 332" class="vaso" /><path d="M 28 246 H 332" class="vaso dentro" />
      <text x="30" y="206" text-anchor="middle" class="rot">pulmão</text><text x={xt - 6} y="206" text-anchor="middle" class="rot">tecido em repouso</text><path d={`M ${xt} 211 v 10`} class="eixo" /><text x="356" y="206" text-anchor="end" class="rot">em esforço</text>
      <Tetramero x={xs} y={246} r={13} cheios={Math.round(th(p) * 4)} aberta={1 - th(p)} />
      <circle cx={xs} cy={246} r="30" class="hemacia" /><path d={`M ${xs} 276 v 12`} class="cabo" /><circle cx={xs} cy="298" r="11" class="alca" />
      <text x={lim(xs, 60, 300)} y="328" text-anchor="middle" class="rot-b">pO₂ {fmt(p, 1)} kPa</text>
      <Alca x={xs} y={270} w={66} h={92} rotulo="Hemácia no vaso, do pulmão ao músculo" min={0} max={14} valor={+p.toFixed(1)} texto={`${fmt(p, 1)} quilopascals; hemoglobina ${nH} por cento, mioglobina ${nM} por cento`} cursor="ew-resize" aomover={(q) => ir(0.2 + ((330 - q.x) / 300) * (PM - 0.2))} aoseta={(d) => ir(p - d * 0.5)} />
    </svg>
    <svg viewBox="0 0 280 256" class="cena-svg grafico" role="img" aria-label="Fração de lugares cheios contra a pressão de oxigênio, desenhada pelo caminho da hemácia">
      <path d="M 40 18 V 216 H 270" class="eixo" /><text x="46" y="16" class="rot">lugares cheios (%)</text><text x="270" y="250" text-anchor="end" class="rot">pO₂ (kPa)</text>
      {#each [0, 50, 100] as v (v)}<text x="35" y={gy(v / 100) + 4} text-anchor="end" class="rot">{v}</text>{/each}{#each [0, 4, 8, 12] as v (v)}<text x={gx(v)} y="232" text-anchor="middle" class="rot">{v}</text>{/each}
      <path d={`M ${gx(PT)} 26 V 216`} class="guia-c" />
      <polyline points={curva(tm)} class="mb" /><polyline points={curva(th)} class="hb" />
      <circle cx={gx(p)} cy={gy(tm(p))} r="5" class="pmb" /><circle cx={gx(p)} cy={gy(th(p))} r="6" class="ponto" />
      {#if menor < 9}<text x={gx(9)} y={gy(tm(9)) + 18} class="rot">mioglobina</text>{/if}{#if menor < 5}<text x={gx(5.2)} y={gy(0.56)} class="rot">hemoglobina</text>{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if menor > 11}No pulmão, as duas estão quase cheias. Arraste a hemácia pelo vaso. Qual delas solta mais oxigênio no caminho?
    {:else if p > 4.6}A mioglobina segue cheia. A hemoglobina começou a esvaziar: quando um lugar perde o O₂, os vizinhos também soltam com mais facilidade.
    {:else if p > 2.5}No tecido em repouso, a hemoglobina entregou {foiH} de cada 100 lugares, e a mioglobina, {foiM}. Continue até o músculo.
    {:else}No esforço, a hemoglobina entrega quase tudo. A mioglobina só solta aqui, com pO₂ perto de zero: por isso ela guarda, e a hemoglobina transporta.{/if}
  </p>
</section>

<style>
  .sitio { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .sitio.cheio { fill: var(--erro); stroke: var(--erro); }
  .vaso { stroke: var(--erro); stroke-width: 46; stroke-linecap: round; } .vaso.dentro { stroke: var(--erro-suave); stroke-width: 41; } .hemacia { fill: none; stroke: var(--erro); stroke-width: 2.4; pointer-events: none; } .cabo { stroke: var(--destaque); stroke-width: 3; }
  .hb { fill: none; stroke: var(--erro); stroke-width: 3; } .mb { fill: none; stroke: var(--texto-secundario); stroke-width: 2.6; } .pmb { fill: var(--texto-secundario); }
</style>
