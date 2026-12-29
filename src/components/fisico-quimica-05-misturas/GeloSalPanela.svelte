<script lang="ts">
  // Cena 5: um líquido entre o congelamento e a fervura. Soluto desloca as duas marcas; o tamanho do efeito depende do solvente (K_f e K_b).
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import FrascoReagenteSvg from '../visuais/FrascoReagenteSvg.svelte';
  import { lim } from '../figura-viva/gesto';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { dados } from '../../lib/fisico-quimica-05-misturas';
  import { sorte } from './particulas.svelte';
  let { descricao }: { descricao: string } = $props();

  const SOLV = ['água', 'benzeno', 'cânfora'] as const;
  let qual = $state<(typeof SOLV)[number]>('água');
  const s = $derived(dados.crioebulio.find((c) => c.solvente === qual)!);
  let mol = $state(0), sal = $state(0), aviso = $state(''); // doses de 0,1 mol/kg
  let vistos = $state<string[]>([]);
  const b = $derived((mol + 2 * sal) * 0.1);
  const dF = $derived(s.Kf * b), dE = $derived(s.Kb === null ? null : s.Kb * b);
  // termômetro com duas janelas ampliadas: perto da fusão (−21 a +2 K) e perto da ebulição (−1 a +3 K), sempre em relação ao solvente puro
  let pos = $state(0.665); // 0 a 1 ao longo do tubo
  const Y = (v: number) => 238 - v * 200;
  const yF = (k: number) => 222 - ((k + 21) / 23) * 104, yE = (k: number) => 92 - ((k + 1) / 4) * 48;
  const yT = $derived(Y(pos));
  const solido = $derived(yT > yF(-dF)), ferve = $derived(dE !== null && yT < yE(dE));
  const leitura = $derived.by(() => { if (yT >= yF(2)) return `${fmt(((222 - yT) / 104) * 23 - 21, 1)} K da fusão do puro`; if (yT <= yE(-1)) return s.Kb === null ? 'sem dado de ebulição' : `${fmt(((92 - yT) / 48) * 4 - 1, 1)} K da ebulição do puro`; return 'entre as duas marcas'; });
  const total = $derived(mol + sal);
  function dose(tipo: 'mol' | 'sal') {
    if (total >= 5) { aviso = 'Paramos em cinco doses: as fórmulas valem para solução diluída.'; return; }
    if (tipo === 'sal' && qual !== 'água') { aviso = `O sal não se dissolve em ${qual}: fica no fundo e não muda nada.`; return; }
    if (tipo === 'mol') mol++; else sal++;
    aviso = '';
  }
  function trocar(n: string) { qual = n as typeof qual; mol = 0; sal = 0; aviso = ''; if (!vistos.includes(n)) vistos = [...vistos, n]; }
  const pt = (i: number, k: number) => ({ x: 62 + sorte(i, k) * 116, y: 128 + sorte(i, k + 1) * 84 });
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Fusão, ebulição e soluto">
  <svg viewBox="0 0 400 352" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 50 108 H 190 V 214 q 0 10 -10 10 H 60 q -10 0 -10 -10 Z" class="liq" class:solido />
    {#if solido}{#each Array(35) as _, i (i)}<path d={`M ${66 + (i % 7) * 18} ${118 + Math.floor(i / 7) * 20} l 7 4 v 8 l -7 4 l -7 -4 v -8 z`} class="gelo" />{/each}{/if}
    {#each Array(mol) as _, i (i)}{@const q = pt(i, 11)}<circle cx={q.x} cy={q.y} r="8" class="molec" />{/each}
    {#each Array(sal) as _, i (i)}{@const q = pt(i, 21)}{@const r = pt(i, 31)}<circle cx={q.x} cy={q.y} r="7.5" class="cat" /><text x={q.x} y={q.y + 4} text-anchor="middle" class="sinal">+</text><circle cx={r.x} cy={r.y} r="7.5" class="ani" /><text x={r.x} y={r.y + 4} text-anchor="middle" class="sinal">−</text>{/each}
    {#if ferve}{#each Array(12) as _, i (i)}<circle cx={60 + sorte(i, 3) * 120} cy="214" r={3 + sorte(i, 4) * 4} class="vap" style={`animation-delay:${-sorte(i, 5) * 1.4}s; --s:${-60 - sorte(i, 6) * 45}px`} />{/each}{/if}
    <path d="M 42 74 L 50 82 V 214 q 0 10 10 10 H 180 q 10 0 10 -10 V 82 L 198 74" class="vidro" />
    <text x="120" y="66" text-anchor="middle" class="rot-b">{qual}</text>
    <text x="120" y="244" text-anchor="middle" class="rot">{solido ? 'sólido' : ferve ? 'fervendo' : 'líquido'}{total ? `, ${fmt(b, 1)} mol/kg de partículas` : ', puro'}</text>

    <!-- termômetro -->
    <rect x="252" y={yE(3)} width="26" height={yE(-1) - yE(3)} class="jan" class:vazia={s.Kb === null} /><rect x="252" y={yF(2)} width="26" height={yF(-21) - yF(2)} class="jan" />
    <rect x="258" y="30" width="14" height="206" rx="7" class="tubo" /><rect x="261" y={yT} width="8" height={246 - yT} class="merc" /><circle cx="265" cy="244" r="13" class="merc" />
    {#each [0, -5, -10, -15, -20] as k (k)}<line x1="278" y1={yF(k)} x2="284" y2={yF(k)} class="eixo" />{#if k % 10 === 0 || k === -5}<text x="288" y={yF(k) + 4} class="rot">{k === 0 ? 'fusão do puro' : `${String(k).replace('-', '−')} K`}</text>{/if}{/each}
    {#if s.Kb !== null}{#each [0, 1, 2, 3] as k (k)}<line x1="278" y1={yE(k)} x2="284" y2={yE(k)} class="eixo" />{#if k !== 2}<text x="288" y={yE(k) + 4} class="rot">{k ? `+${k} K` : 'ebulição do puro'}</text>{/if}{/each}{:else}<text x="288" y="72" class="rot">sem Kb na tabela</text>{/if}
    <path d={`M 252 ${yF(-dF)} l -10 -6 v 12 z`} class="mf" /><text x="238" y={yF(-dF) + 4} text-anchor="end" class="rot-b">{dF ? `−${fmt(dF, 2)}` : ''}</text>
    {#if dE !== null}<path d={`M 252 ${yE(dE)} l -10 -6 v 12 z`} class="me" /><text x="238" y={yE(dE) + 4} text-anchor="end" class="rot-b">{dE ? `+${fmt(dE, 2)}` : ''}</text>{/if}
    <circle cx="265" cy={yT} r="9" class="alca" />
    <Alca x={265} y={yT} w={60} rotulo="Temperatura: puxe a coluna do termômetro" min={0} max={100} valor={Math.round(pos * 100)} texto={`${leitura}, ${solido ? 'sólido' : ferve ? 'fervendo' : 'líquido'}`} cursor="ns-resize" aomover={(q) => (pos = lim((238 - q.y) / 200, 0.02, 1))} aoseta={(d) => (pos = lim(pos + d * 0.03, 0.02, 1))} />

    <!-- prateleira: solventes e solutos -->
    {#each SOLV as n, i (n)}
      {#if n !== qual}<Peca casa={{ x: 40 + i * 74, y: 304 }} w={58} h={88} raio={84} mostrarLugares={false} alvos={[{ id: 'copo', x: 120, y: 160, nome: 'recipiente' }]} rotulo={`Frasco de ${n}: trocar o solvente`} aoencaixar={() => trocar(n)}><FrascoReagenteSvg altura={84} titulo={n} letra={8} cor={i === 0 ? 'var(--destaque-suave)' : i === 1 ? 'var(--solidos-suave)' : 'var(--borda)'} /></Peca>{/if}
    {/each}
    <text x="272" y="338" text-anchor="middle" class="rot">molécula</text><text x="352" y="338" text-anchor="middle" class="rot">sal (NaCl)</text>
    <Peca casa={{ x: 272, y: 304 }} raio={84} mostrarLugares={false} alvos={[{ id: 'copo', x: 120, y: 160, nome: 'recipiente' }]} rotulo="Dose de soluto molecular" aoencaixar={() => dose('mol')}><circle r="11" class="molec" /></Peca>
    <Peca casa={{ x: 352, y: 304 }} raio={84} mostrarLugares={false} alvos={[{ id: 'copo', x: 120, y: 160, nome: 'recipiente' }]} rotulo="Dose de sal" aoencaixar={() => dose('sal')}><circle cx="-7" r="9" class="cat" /><circle cx="8" r="9" class="ani" /><text x="-7" y="4" text-anchor="middle" class="sinal">+</text><text x="8" y="4" text-anchor="middle" class="sinal">−</text></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !total}Puxe a coluna do termômetro para congelar ou ferver. Depois solte soluto no recipiente e veja as marcas mudarem de lugar. {vistos.length ? '' : 'Os frascos trocam o solvente.'}
    {:else if sal && !mol}Cada NaCl vira duas partículas, então conta em dobro. Fusão {fmt(dF, 2)} K abaixo, ebulição {fmt(dE ?? 0, 2)} K acima: {solido ? 'nesta temperatura, ainda é sólido.' : ferve ? 'nesta temperatura, já ferve.' : 'entre as duas, é líquido.'}
    {:else if qual === 'cânfora'}A mesma dose que mal mexe na água baixa a fusão da cânfora em {fmt(dF, 0)} K. Com K_f = 40, dá para medir a massa molar com um termômetro comum.
    {:else}Fusão {fmt(dF, 2)} K abaixo da do puro{dE !== null ? ` e ebulição ${fmt(dE, 2)} K acima` : ''}. K_f = {fmt(s.Kf, 2)} e K_b = {fmt(s.Kb ?? 0, 2)} K kg/mol para {qual === 'água' ? 'a água' : `o ${qual}`}. {qual === 'água' ? 'Compare com o benzeno e a cânfora.' : ''}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { trocar('água'); vistos = []; pos = 0.665; }}>Recomeçar</button>
</section>

<style>
  .liq { fill: var(--destaque-suave); transition: fill 0.3s; } .liq.solido { fill: var(--quimiometria-suave); }
  .gelo { fill: var(--superficie); fill-opacity: 0.6; stroke: var(--quimiometria); stroke-width: 1.2; }
  .vidro { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .molec { fill: var(--redox); stroke: var(--superficie); } .cat { fill: var(--elementos); stroke: var(--superficie); } .ani { fill: var(--acidos); stroke: var(--superficie); }
  .sinal { font-size: 11px; font-weight: 700; fill: var(--superficie); pointer-events: none; }
  .vap { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.2; animation: sobe 1.4s linear infinite; }
  @keyframes sobe { to { transform: translateY(var(--s)); opacity: 0.4; } }
  .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .merc { fill: var(--erro); }
  .jan { fill: var(--destaque-suave); } .jan.vazia { fill: var(--borda); }
  .mf { fill: var(--quimiometria); } .me { fill: var(--elementos); }
  @media (prefers-reduced-motion: reduce) { .vap { animation: none; } .liq { transition: none; } }
</style>
