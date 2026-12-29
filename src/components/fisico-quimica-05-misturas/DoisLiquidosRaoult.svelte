<script lang="ts">
  // Cena 2: dois líquidos e uma divisória. Ela muda a composição; ao subir, os dois se misturam e o vapor sai mais rico no volátil.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { dados, raoult, vaporA } from '../../lib/fisico-quimica-05-misturas';
  import { andar, criar } from './particulas.svelte';
  let { descricao }: { descricao: string } = $props();

  const { pA_kPa: PA, pB_kPa: PB } = dados.par_generico;
  const N = 40, NV = 20, X0 = 30, X1 = 270, YL0 = 162, YL1 = 236;
  let xA = $state(0.5), subiu = $state(0), misto = $state(false), chute = $state<number | null>(null);
  let rastro = $state<number[]>([]);
  let aviso = $state('');
  const xp = $derived(X0 + xA * (X1 - X0));
  const y = $derived(vaporA(xA, PA, PB)), pa = $derived(raoult(xA, PA)), pb = $derived(raoult(1 - xA, PB));
  const nA = $derived(Math.round(xA * N));
  const nVap = $derived(misto ? Math.round((NV * (pa + pb)) / PA) : 0), nVA = $derived(Math.round(nVap * y));
  let liq = $state(criar(N, () => '', () => ({ x0: X0 + 8, x1: X1 - 8, y0: YL0 + 8, y1: YL1 - 8 })));
  let vap = $state(criar(NV, () => '', () => ({ x0: X0 + 8, x1: X1 - 8, y0: 60, y1: 150 })));
  const cx = (i: number) => (misto ? { x0: X0 + 8, x1: X1 - 8, y0: YL0 + 8, y1: YL1 - 8 } : i < nA ? { x0: X0 + 8, x1: Math.max(X0 + 9, xp - 8), y0: YL0 + 8, y1: YL1 - 8 } : { x0: Math.min(X1 - 9, xp + 8), x1: X1 - 8, y0: YL0 + 8, y1: YL1 - 8 });
  $effect(() => andar(liq, (p) => cx(p.id), () => 26));
  $effect(() => andar(vap, () => ({ x0: X0 + 8, x1: X1 - 8, y0: 58, y1: 150 }), () => 48));
  // sem animação (movimento reduzido), a divisória ainda precisa separar as bolinhas
  $effect(() => { nA; misto; for (const p of liq) { const c = cx(p.id); if (p.x < c.x0 || p.x > c.x1) p.x = c.x0 + ((p.id * 37) % 100) / 100 * (c.x1 - c.x0); } });

  function mudar(v: number) { if (misto) { aviso = 'Já misturou: baixar a parede não separa de novo. Use “Outra mistura” para mudar a proporção.'; return; } xA = lim(Math.round(v * 20) / 20, 0.05, 0.95); aviso = ''; }
  function erguer(v: number) {
    if (misto) return;
    if (chute === null) { aviso = 'Antes de erguer a parede, leve o marcador da barra até a parte de A que você espera no vapor.'; subiu = 0; return; }
    subiu = lim(v, 0, 1);
    if (subiu > 0.7) { misto = true; subiu = 1; aviso = ''; if (!rastro.includes(xA)) rastro = [...rastro, xA]; }
  }
  function outra() { misto = false; subiu = 0; chute = null; aviso = ''; }
  const gx = (v: number) => 34 + v * 160, gy = (p: number) => 170 - (p / 45) * 140;
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Dois líquidos e a lei de Raoult">
  <div class="par">
    <svg viewBox="0 0 300 310" class="cena-svg" role="group" aria-label={descricao}>
      <rect x={X0} y={YL0} width={misto ? X1 - X0 : xp - X0} height={YL1 - YL0} class="la" class:mix={misto} />
      {#if !misto}<rect x={xp} y={YL0} width={X1 - xp} height={YL1 - YL0} class="lb" />{/if}
      {#each liq as p, i (p.id)}<circle cx={p.x} cy={p.y} r="5.4" class={i < nA ? 'a' : 'b'} />{/each}
      {#each vap.slice(0, nVap) as p, i (p.id)}<circle cx={p.x} cy={p.y} r="5.4" class={i < nVA ? 'a' : 'b'} />{/each}
      <path d={`M ${X0} 46 V ${YL1} H ${X1} V 46 Z`} class="vidro" /><rect x={X0 - 6} y="36" width={X1 - X0 + 12} height="11" rx="3" class="tampa" />
      {#if !misto}
        <rect x={xp - 3} y={48 - subiu * 60} width="6" height={YL1 - 48} class="parede" />
        <circle cx={xp} cy="199" r="10" class="alca" /><path d={`M ${xp - 3} 195 l -4 4 l 4 4 M ${xp + 3} 195 l 4 4 l -4 4`} class="bico" />
        <circle cx={xp} cy={84 - subiu * 60} r="10" class="alca" /><path d={`M ${xp - 4} ${86 - subiu * 60} l 4 -5 l 4 5`} class="bico" />
        <text x={xp + 16} y={88 - subiu * 60} class="rot">erguer</text>
      {/if}
      <text x={X0} y="24" class="rot-b">{nA} de A</text><text x={X1} y="24" text-anchor="end" class="rot-b">{N - nA} de B</text>
      <!-- barra do vapor -->
      <text x={X0} y="258" class="rot">parte de A no vapor</text>
      <rect x={X0} y="268" width={X1 - X0} height="16" rx="8" class="barra" />{#if misto}<rect x={X0} y="268" width={(X1 - X0) * y} height="16" rx="8" class="a" /><text x={X0 + (X1 - X0) * y} y="304" text-anchor="middle" class="rot-b">{fmt(y * 100, 0)} %</text>{/if}
      <circle cx={X0 + (chute ?? 0.5) * (X1 - X0)} cy="276" r="10" class="alca" class:vazia={chute === null} />
      <Alca x={X0 + (chute ?? 0.5) * (X1 - X0)} y={276} rotulo="Previsão: parte de A no vapor" min={0} max={100} valor={Math.round((chute ?? 0.5) * 100)} texto={chute === null ? 'sem previsão' : `${Math.round(chute * 100)} por cento`} cursor="ew-resize" aomover={(q) => { if (!misto) { chute = lim((q.x - X0) / (X1 - X0), 0, 1); aviso = ''; } }} aoseta={(s) => { if (!misto) { chute = lim((chute ?? 0.5) + s * 0.05, 0, 1); aviso = ''; } }} />
      {#if !misto}
        <Alca x={xp} y={199} w={54} h={70} rotulo="Divisória: proporção entre A e B" min={5} max={95} valor={Math.round(xA * 100)} texto={`${Math.round(xA * 100)} por cento de A`} cursor="ew-resize" aomover={(q) => mudar((q.x - X0) / (X1 - X0))} aoseta={(s) => mudar(xA + s * 0.05)} />
        <Alca x={xp} y={84 - subiu * 60} w={54} h={64} rotulo="Erguer a divisória (seta para cima)" min={0} max={1} valor={subiu} texto="abaixada" cursor="ns-resize" aomover={(q) => erguer((84 - q.y) / 60)} aoseta={(s) => erguer(s > 0 ? 1 : 0)} aosoltar={() => { if (!misto) subiu = 0; }} />
      {/if}
    </svg>
    <svg viewBox="0 0 220 206" class="cena-svg grafico" role="img" aria-label={`Pressões contra a fração de A. Em ${fmt(xA, 2)}: A ${fmt(pa, 1)}, B ${fmt(pb, 1)}, total ${fmt(pa + pb, 1)} quilopascals`}>
      <path d={`M 34 24 V 170 H 200`} class="eixo" /><text x="34" y="14" class="rot">p / kPa</text><text x="196" y="200" text-anchor="end" class="rot">fração de A no líquido</text>
      {#each [15, 40] as t (t)}<text x="29" y={gy(t) + 4} text-anchor="end" class="rot">{t}</text>{/each}<text x="34" y="185" text-anchor="middle" class="rot">0</text><text x="194" y="185" text-anchor="middle" class="rot">1</text>
      <line x1={gx(0)} y1={gy(0)} x2={gx(1)} y2={gy(PA)} class="r ra" /><line x1={gx(0)} y1={gy(PB)} x2={gx(1)} y2={gy(0)} class="r rb" /><line x1={gx(0)} y1={gy(PB)} x2={gx(1)} y2={gy(PA)} class="r rt" />
      <text x={gx(0.72)} y={gy(PB + 0.72 * (PA - PB)) - 14} text-anchor="end" class="rot-b">total</text>
      <line x1={gx(xA)} y1={gy(0)} x2={gx(xA)} y2={gy(pa + pb)} class="cai" />
      {#each rastro as r (r)}<circle cx={gx(r)} cy={gy(raoult(r, PA) + raoult(1 - r, PB))} r="3.5" class="ras" />{/each}
      <circle cx={gx(xA)} cy={gy(pa)} r="4.5" class="a" /><circle cx={gx(xA)} cy={gy(pb)} r="4.5" class="b" /><circle cx={gx(xA)} cy={gy(pa + pb)} r="6" class="ponto" class:oco={!misto} />
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !misto}Mova a parede para escolher a proporção ({fmt(xA * 100, 0)} % de A). Marque na barra quanto de A você espera no vapor e erga a parede.
    {:else}No líquido, {fmt(xA * 100, 0)} % de A; no vapor, {fmt(y * 100, 0)} % (você previu {fmt((chute ?? 0) * 100, 0)} %). A escapa com mais facilidade, então o vapor sai mais rico em A. Pressão total: {fmt(pa, 1)} + {fmt(pb, 1)} = {fmt(pa + pb, 1)} kPa.{/if}
  </p>
  {#if misto}<button type="button" class="recomecar" onclick={outra}>Outra mistura</button>{:else}<button type="button" class="recomecar" onclick={() => { xA = 0.5; rastro = []; outra(); }}>Recomeçar</button>{/if}
</section>

<style>
  .la { fill: var(--redox-suave); } .lb { fill: var(--solidos-suave); } .la.mix { fill: var(--borda); opacity: 0.6; }
  .a { fill: var(--redox); } .b { fill: var(--solidos); }
  .vidro { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .tampa, .parede { fill: var(--texto-secundario); }
  .bico { fill: none; stroke: var(--superficie); stroke-width: 1.8; pointer-events: none; }
  .barra { fill: var(--borda); }
  .r { stroke-width: 2.2; } .ra { stroke: var(--redox); } .rb { stroke: var(--solidos); } .rt { stroke: var(--texto); }
  .cai { stroke: var(--texto-secundario); stroke-dasharray: 3 3; }
  .ponto { fill: var(--destaque); stroke: var(--destaque); stroke-width: 2; } .ponto.oco { fill: var(--superficie); }
  .ras { fill: var(--destaque); opacity: 0.45; }
</style>
