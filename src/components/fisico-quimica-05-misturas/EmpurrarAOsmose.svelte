<script lang="ts">
  // Cena 6: tubo em U com membrana. O êmbolo do lado da solução reduz o saldo de água até zero: essa pressão é Π. Depois, a reta do PVC dá a massa molar.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { dados, desvioPVC, massaMolarOsmometria, pressaoOsmotica, PVC } from '../../lib/fisico-quimica-05-misturas';
  import { sorte } from './particulas.svelte';
  let { descricao }: { descricao: string } = $props();

  let pvc = $state(false);
  let doses = $state(2), P = $state(0), h = $state(0); // h: desnível em unidades de desenho
  const PMAX = 450, T = 298.15;
  const PI = $derived(pressaoOsmotica(doses * 0.05, T));
  const saldo = $derived((PI - P) / 250); // >0: água entra na solução
  const parou = $derived(Math.abs(PI - P) < 6);
  let fluxo = $state(0), achou = $state(false);
  $effect(() => { if (parou) achou = true; });
  $effect(() => { if (semMovimento()) h = parou ? h : saldo > 0 ? 34 : -34; });
  $effect(() => animar((dt) => { if (!parou) h = lim(h + saldo * 14 * dt, -34, 34); fluxo = (fluxo + dt * 0.7) % 1; }));
  const yE = $derived(118 + h), yD = $derived(118 - h);
  const yEmb = $derived(yD - 2); // o êmbolo encosta na solução
  const FUNDO = 236;
  // reta do PVC
  let a0 = $state(0.42), a10 = $state(0.62);
  const px = (c: number) => 56 + c * 30, py = (v: number) => 246 - v * 210;
  const inc = $derived((a10 - a0) / 10), rms = $derived(desvioPVC(a0, inc)), encaixou = $derived(rms < 0.014);
  const M = $derived(massaMolarOsmometria(a0, dados.pvc_ciclohexanona.T_K, dados.pvc_ciclohexanona.rho_g_cm3));
  // gotas que cruzam a membrana nos dois sentidos
  const gotas = $derived(Array.from({ length: 9 }, (_, i) => { const dir = i < 9 * lim(0.5 + saldo * 0.45, 0.05, 0.95) ? 1 : -1, f = (fluxo + sorte(i, 7)) % 1; return { x: 160 + dir * (f - 0.5) * 84, y: 196 + sorte(i, 8) * 34, dir }; }));
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Osmose e pressão osmótica">
  {#if !pvc}
    <svg viewBox="0 0 400 300" class="cena-svg" role="group" aria-label={descricao}>
      <path d={`M 62 ${yE} V 200 q 0 36 36 36 H 160 V 182 H 122 q -6 0 -6 -6 V ${yE} Z`} class="agua" />
      <path d={`M 258 ${yD} V 200 q 0 36 -36 36 H 160 V 182 H 198 q 6 0 6 -6 V ${yD} Z`} class="soluc" />
      {#each Array(doses * 6) as _, i (i)}{@const k = i % 3}<circle cx={k === 0 ? 178 + sorte(i, 2) * 40 : 213 + sorte(i, 2) * 36} cy={k === 0 ? 194 + sorte(i) * 32 : yD + 12 + sorte(i) * (196 - yD)} r="5.500" class="solu" />{/each}
      {#each gotas as g, i (i)}<circle cx={g.x} cy={g.y} r="3.6" class="gota" class:volta={g.dir < 0} />{/each}
      <line x1="160" y1="180" x2="160" y2="238" class="membrana" /><text x="160" y="256" text-anchor="middle" class="rot">membrana</text>
      <path d="M 62 40 V 200 q 0 36 36 36 H 222 q 36 0 36 -36 V 40 M 116 40 V 176 q 0 6 6 6 H 198 q 6 0 6 -6 V 40" class="vidro" />
      <text x="89" y="28" text-anchor="middle" class="rot-b">água</text><text x="231" y="276" text-anchor="middle" class="rot-b">solução, {fmt(doses * 0.05, 2)} mol/L</text>
      <!-- saldo -->
      {#if !parou}<path d={saldo > 0 ? `M ${160 - 10 - 34 * Math.min(1, saldo)} 166 H ${170 + 20 * Math.min(1, saldo)} m -7 -6 l 7 6 l -7 6` : `M ${160 + 10 + 34 * Math.min(1, -saldo)} 166 H ${150 - 20 * Math.min(1, -saldo)} m 7 -6 l -7 6 l 7 6`} class="saldo" />{:else}<path d="M 152 162 h 16 M 152 170 h 16" class="saldo" />{/if}
      <!-- êmbolo e manômetro -->
      <rect x="205.500" y={yEmb - 8} width="51" height="10" rx="2" class="pistao" /><line x1="231" y1={yEmb - 8} x2="231" y2="26" class="haste" />
      <line x1="320" y1="40" x2="320" y2="236" class="trilho" /><rect x="315" y={40} width="10" height={(P / PMAX) * 196} rx="5" class="pressao" />
      <path d={`M 231 26 H 300 V ${40 + (P / PMAX) * 196} H 320`} class="haste fina" />
      {#if achou}<line x1="306" y1={40 + (PI / PMAX) * 196} x2="336" y2={40 + (PI / PMAX) * 196} class="marca" /><text x="342" y={44 + (PI / PMAX) * 196} class="rot-b">Π = {fmt(PI, 0)}</text>{/if}
      <circle cx="320" cy={40 + (P / PMAX) * 196} r="12" class="alca" /><path d={`M 315 ${37 + (P / PMAX) * 196} l 5 6 l 5 -6`} class="bico" />
      <text x="320" y="256" text-anchor="middle" class="rot-b">{fmt(P, 0)} kPa</text><text x="320" y="16" text-anchor="middle" class="rot">empurrar</text>
      <Alca x={320} y={40 + (P / PMAX) * 196} rotulo="Pressão extra no êmbolo da solução: seta para baixo empurra" min={0} max={PMAX} valor={Math.round(P)} texto={`${Math.round(P)} quilopascals, ${parou ? 'sem saldo de água' : saldo > 0 ? 'água entra na solução' : 'água sai da solução'}`} cursor="ns-resize" aomover={(q) => { P = lim(((q.y - 40) / 196) * PMAX, 0, PMAX); if (Math.abs(P - PI) < 9) P = PI; }} aoseta={(d) => { P = lim(P - d * 20, 0, PMAX); if (Math.abs(P - PI) < 10) P = PI; }} />
      {#if doses < 3}<Peca casa={{ x: 372, y: 276 }} raio={70} alvos={[{ id: 's', x: 231, y: 150, nome: 'solução' }]} rotulo="Mais soluto" aoencaixar={() => { doses++; achou = false; }}><circle cx="-7" cy="3" r="6" class="solu" /><circle cx="7" cy="4" r="6" class="solu" /><circle cy="-7" r="6" class="solu" /></Peca>{/if}
    </svg>
  {:else}
    <svg viewBox="0 0 400 290" class="cena-svg" role="group" aria-label="Altura dividida pela concentração contra a concentração, para o PVC em ciclo-hexanona. Duas alças movem as pontas da reta; o ponto em que ela cruza a concentração zero dá a massa molar.">
      <path d="M 56 20 V 246 H 372" class="eixo" /><text x="56" y="13" class="rot">h/c, em cm g⁻¹ dm³</text><text x="366" y="280" text-anchor="end" class="rot">c, em g/dm³</text>
      {#each [0, 2, 4, 6, 8, 10] as t (t)}<text x={px(t)} y="261" text-anchor="middle" class="rot">{t}</text>{/each}{#each [0.2, 0.4, 0.6, 0.8, 1] as t (t)}<text x="36" y={py(t) + 4} text-anchor="end" class="rot">{fmt(t, 1)}</text>{/each}
      {#each PVC as p (p.x)}<line x1={px(p.x)} y1={py(p.y)} x2={px(p.x)} y2={py(a0 + inc * p.x)} class="erro" />{/each}
      <line x1={px(0)} y1={py(a0)} x2={px(10)} y2={py(a10)} class="reta" class:ok={encaixou} />
      {#each PVC as p (p.x)}<circle cx={px(p.x)} cy={py(p.y)} r="5.500" class="dado" />{/each}
      <circle cx={px(0)} cy={py(a0)} r="10" class="alca" /><circle cx={px(10)} cy={py(a10)} r="10" class="alca" />
      <text x={px(0) + 16} y={py(a0) + (a0 < 0.3 ? 20 : -10)} class="rot-b">M = {fmt(M, 0)} kg/mol</text>
      <Alca x={px(0)} y={py(a0)} rotulo="Ponta da reta em c = 0, o intercepto" min={5} max={100} valor={Math.round(a0 * 100)} texto={fmt(a0, 3)} cursor="ns-resize" aomover={(q) => (a0 = lim((246 - q.y) / 210, 0.05, 1))} aoseta={(d) => (a0 = lim(a0 + d * 0.01, 0.05, 1))} />
      <Alca x={px(10)} y={py(a10)} rotulo="Ponta da reta em c = 10" min={5} max={106} valor={Math.round(a10 * 100)} texto={fmt(a10, 3)} cursor="ns-resize" aomover={(q) => (a10 = lim((246 - q.y) / 210, 0.05, 1.06))} aoseta={(d) => (a10 = lim(a10 + d * 0.01, 0.05, 1.06))} />
    </svg>
  {/if}
  <p class="msg" role="status" aria-live="polite">
    {#if pvc}
      {#if encaixou}Encaixou: a reta corta o eixo em {fmt(a0, 2)} e dá M ≈ {fmt(M, 0)} kg/mol. O livro lê 0,21 no gráfico e chega a 120. A diferença mostra o quanto o resultado depende do intercepto.
      {:else}Osmometria do PVC: mova as duas pontas até a reta passar pelos cinco pontos. A massa molar sai do valor em c = 0, onde as moléculas não se atrapalham.{/if}
    {:else if parou}Saldo zero: a mesma água entra e sai. Essa pressão, {fmt(PI, 0)} kPa, é a pressão osmótica Π. Uma coluna de água teria de subir {fmt((PI * 1000) / (997 * 9.80665), 0)} m para fazer o mesmo. {doses < 3 ? 'Solte mais soluto na solução e procure de novo.' : ''}
    {:else if saldo < 0}Você passou de Π: agora a água sai da solução e o soluto fica. É a osmose reversa.
    {:else if P === 0}A água cruza nos dois sentidos, mas entra mais do que sai, e a coluna da solução sobe. Empurre o êmbolo até o saldo parar.
    {:else}O saldo diminuiu. Continue empurrando até as setas virarem um sinal de igual.{/if}
  </p>
  <div class="linha">
    <button type="button" class="recomecar" onclick={() => (pvc = !pvc)}>{pvc ? 'Voltar ao tubo' : 'Medir a massa do PVC'}</button>
    <button type="button" class="recomecar" onclick={() => { doses = 2; P = 0; h = 0; achou = false; a0 = 0.42; a10 = 0.62; }}>Recomeçar</button>
  </div>
</section>

<style>
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }
  .agua { fill: var(--destaque-suave); } .soluc { fill: var(--redox-suave); }
  .solu { fill: var(--redox); } .gota { fill: var(--destaque); } .gota.volta { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.4; }
  .membrana { stroke: var(--texto); stroke-width: 4; stroke-dasharray: 5 4; }
  .vidro { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .saldo { fill: none; stroke: var(--destaque); stroke-width: 3; }
  .pistao { fill: var(--texto-secundario); } .haste { fill: none; stroke: var(--texto-secundario); stroke-width: 5; } .haste.fina { stroke-width: 2; stroke-dasharray: 3 3; }
  .trilho { stroke: var(--borda); stroke-width: 10; stroke-linecap: round; } .pressao { fill: var(--erro); }
  .marca { stroke: var(--texto); stroke-width: 2; } .bico { fill: none; stroke: var(--superficie); stroke-width: 2.2; pointer-events: none; }
  .erro { stroke: var(--erro); stroke-width: 1.6; } .reta { stroke: var(--destaque); stroke-width: 2.4; stroke-dasharray: 6 4; } .reta.ok { stroke-dasharray: none; }
  .dado { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
</style>
