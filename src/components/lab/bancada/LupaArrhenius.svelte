<script lang="ts">
  // LupaArrhenius.svelte — dentro do béquer: o iodo que se forma é recolhido pelo tiossulfato até este acabar.
  // Ao lado, quantas colisões passam da barreira na temperatura do banho e a 22 °C.
  import { fmt } from '../../../lab/formato';
  import { EA, K, R } from '../../../lab/modelos/cineticaArrhenius';
  import { SIM, type BancadaArrhenius } from '../../../lab/motor/cinetica-arrhenius.svelte';
  let { b }: { b: BancadaArrhenius } = $props();
  const N = 6;
  /** fração do tiossulfato já gasta */
  const gasto = $derived(b.azul ? 1 : b.corrida ? Math.min(1, b.corrida.t / b.corrida.dt) : 0);
  const restam = $derived(b.azul ? 0 : Math.max(b.corrida ? 1 : 0, Math.ceil(N * (1 - gasto))));
  const misturado = $derived(b.vertido);
  const boltz = (T: number) => Math.exp((-EA * 1000) / (R * K(T)));
  const razao = $derived(boltz(b.Tbanho) / boltz(SIM.T_sala_C));
  // curva de energia das colisões (esquema): x·exp(−x/w), com w proporcional a T e exagerado para a diferença aparecer
  const w = (T: number) => 0.9 + (T - SIM.T_sala_C) * 0.018;
  const curva = (T: number, de = 0) => {
    const p = Array.from({ length: 41 }, (_, i) => { const e = de + ((7 - de) * i) / 40, q = w(T); return `${(184 + e * 16).toFixed(1)},${(112 - ((e / q) * Math.exp(-e / q) / q) * 210).toFixed(1)}`; });
    return p;
  };
  const BAR = 4.2;
  const area = (T: number) => `M${184 + BAR * 16},112 L${curva(T, BAR).join(' L')} L296,112 Z`;
  const POS = [[24, 26], [70, 18], [120, 34], [40, 56], [96, 58], [142, 66], [22, 110], [72, 112], [122, 110]];
</script>

<div class="lupa-c">
  <p><strong>Lupa: dentro do béquer</strong> · {b.Tbanho} °C</p>
  <svg viewBox="0 0 304 142" role="img" aria-label={`${misturado ? `${restam} de ${N} tiossulfatos restantes; ${b.azul ? 'o iodo sobra e entra na hélice do amido, que fica azul' : 'todo iodo formado é recolhido'}` : 'soluções ainda separadas'}. Ao lado, a parte das colisões que passa da barreira é ${fmt(razao, 1)} vezes a de 22 graus.`}>
    <rect class="meio" class:azul={b.azul} x="2" y="4" width="160" height="120" rx="8" />
    {#if misturado}
      {#each { length: N } as _, i}
        {@const p = POS[i]}
        {#if i < restam}<g class="tio"><circle cx={p[0]} cy={p[1]} r="7" /><circle cx={p[0] + 9} cy={p[1] - 3} r="4.5" /></g>
        {:else}<g class="i"><circle cx={p[0]} cy={p[1]} r="5" /></g>{/if}
      {/each}
    {/if}
    {#each b.noBanho ? POS.slice(6) : [] as p}<g class="per"><circle cx={p[0]} cy={p[1]} r="7" /><circle cx={p[0] + 12} cy={p[1]} r="7" /></g>{/each}
    {#if b.azul}
      <path class="helice" d="M20,82 q10,-22 20,0 t20,0 t20,0 t20,0 t20,0 t20,0" />
      {#each [0, 1, 2] as i}<circle class="i2" cx={66 + i * 13} cy="82" r="5.6" />{/each}
    {/if}
    <text class="t" x="4" y="138">{b.azul ? 'iodo dentro do amido' : misturado ? 'tiossulfato recolhe o iodo' : b.noBanho ? 'persulfato, ainda sozinho' : 'béquer vazio'}</text>
    <!-- energia das colisões -->
    <line class="eixo" x1="184" x2="300" y1="112" y2="112" /><line class="eixo" x1="184" x2="184" y1="12" y2="112" />
    <path class="area" d={area(b.Tbanho)} />
    <polyline class="fria" points={curva(SIM.T_sala_C).join(' ')} />
    <polyline class="quente" points={curva(b.Tbanho).join(' ')} />
    <line class="barreira" x1={184 + BAR * 16} x2={184 + BAR * 16} y1="22" y2="112" />
    <text class="t" x={184 + BAR * 16} y="17" text-anchor="middle">barreira</text>
    <text class="t" x="300" y="126" text-anchor="end">energia da colisão</text>
    <text class="t forte" x="300" y="60" text-anchor="end">{fmt(razao, 1)}×</text>
  </svg>
  <p class="legenda">
    {#if b.Tbanho === SIM.T_sala_C}Só as colisões à direita da barreira reagem. Gire o botão do banho e veja essa parte crescer.
    {:else}A curva anda pouco (aqui, exagerado), mas a parte além da barreira fica {fmt(razao, 1)} vezes a de {SIM.T_sala_C} °C, pontilhada.{/if}
    Desenho fora de escala.
  </p>
</div>

<style>
  .lupa-c { display: grid; gap: var(--espaco-1); }
  .lupa-c p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .t { fill: var(--texto); font-family: var(--fonte-texto); font-size: 11px; }
  .forte { font-weight: 600; font-size: 14px; }
  .meio { fill: var(--fundo); stroke: var(--borda); }
  .meio.azul { fill: var(--destaque-suave); }
  .tio circle { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; }
  .per circle { fill: var(--aviso); stroke: var(--texto); }
  .i circle { fill: var(--texto-secundario); }
  .i2 { fill: var(--destaque); stroke: var(--texto); }
  .helice { fill: none; stroke: var(--texto); stroke-width: 2.6; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .fria { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; stroke-dasharray: 2 4; }
  .quente { fill: none; stroke: var(--destaque); stroke-width: 2.4; }
  .area { fill: var(--destaque); opacity: 0.45; }
  .barreira { stroke: var(--texto); stroke-width: 1.8; }
</style>
