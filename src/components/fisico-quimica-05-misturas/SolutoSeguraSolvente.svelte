<script lang="ts">
  // Cena 1 (âncora): soluto no líquido. A pressão de vapor cai (Raoult), a linha de μ do líquido desce e os dois cruzamentos se afastam.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { raoult } from '../../lib/fisico-quimica-05-misturas';
  import { andar, criar, sorte } from './particulas.svelte';
  let { descricao }: { descricao: string } = $props();

  const MAX = 5, N = 60, NV = 15;
  let n = $state(0); // partículas de soluto: cada uma vale 0,04 em fração molar
  let chE = $state(0), chF = $state(0); // previsão: +1 sobe, −1 desce, 0 sem resposta
  let aviso = $state('');
  const x = $derived(n * 0.04);
  const rel = $derived(raoult(1 - x, 1));
  const LIQ = { x0: 44, x1: 206, y0: 172, y1: 252 }, VAP = { x0: 44, x1: 206, y0: 74, y1: 154 };
  let ps = $state(criar(N, (i) => (i < NV ? 'v' : 'l'), (i) => (i < NV ? VAP : LIQ)));
  const alvoV = $derived(Math.round(NV * rel));
  function troca() {
    // evapora uma e condensa outra; o saldo segue a pressão de equilíbrio
    const v = ps.filter((p) => p.tipo === 'v'), l = ps.filter((p) => p.tipo === 'l'), r = sorte(performance.now() | 0);
    if (v.length >= alvoV) v[Math.floor(r * v.length)].tipo = 'l';
    if (v.length <= alvoV) l[Math.floor(r * l.length)].tipo = 'v';
  }
  let rel0 = 0;
  $effect(() => andar(ps, (p) => (p.tipo === 'v' ? VAP : LIQ), (p) => (p.tipo === 'v' ? 46 : 14), (dt) => { rel0 += dt; if (rel0 > 0.45) { rel0 = 0; troca(); } }));
  $effect(() => { for (let k = 0; k < NV; k++) if (ps.filter((p) => p.tipo === 'v').length > alvoV) { const q = ps.find((p) => p.tipo === 'v'); if (q) q.tipo = 'l'; } });
  const lugar = (k: number) => ({ x: 62 + ((k * 37) % 130), y: 190 + ((k * 23) % 52) });

  function por() { if (!chE || !chF) { aviso = 'Primeiro a previsão: no gráfico, puxe as duas setas para cima ou para baixo.'; return; } if (n < MAX) n++; aviso = ''; }
  function recomecar() { n = 0; chE = 0; chF = 0; aviso = ''; }

  // três retas de μ(T), sem escala: só a do líquido desce
  const TF = 66, TE = 146, SS = 0.16, SL = 0.5, SV = 1.7, Y0 = 60;
  const d = $derived((x / 0.2) * 10);
  const muS = (t: number) => Y0 + SS * (t - TF), muL = (t: number, q = 0) => Y0 + SL * (t - TF) + q, muV = (t: number) => muL(TE) + SV * (t - TE);
  const tf = $derived(TF - d / (SL - SS)), te = $derived(TE + d / (SV - SL));
  const gx = (t: number) => 16 + t;
  const certo = $derived(chE === 1 && chF === -1);
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="O soluto e a pressão de vapor">
  <div class="par">
    <svg viewBox="0 0 330 280" class="cena-svg" role="group" aria-label={descricao}>
      <path d="M 36 44 V 246 q 0 14 14 14 H 200 q 14 0 14 -14 V 44 Z" class="gasoso" />
      <path d="M 37 164 H 213 V 246 q 0 13 -13 13 H 50 q -13 0 -13 -13 Z" class="liquido" />
      <line x1="37" y1="164" x2="213" y2="164" class="superf" />
      {#each ps as p (p.id)}<circle cx={p.x} cy={p.y} r="4.6" class="solv" />{/each}
      <path d="M 36 44 V 246 q 0 14 14 14 H 200 q 14 0 14 -14 V 44 Z" class="vidro" />
      <rect x="28" y="34" width="194" height="11" rx="3" class="tampa" />
      <!-- manômetro: a coluna segue p/p* -->
      <path d="M 214 84 H 236 V 190 q 0 14 14 14 t 14 -14 V 48" class="tubo" /><path d={`M 236 ${150 + 40 * rel - 20} V 190 q 0 14 14 14 t 14 -14 V ${170 - 92 * rel}`} class="fluido" />
      <text x="276" y={174 - 92 * rel} class="rot-b">{fmt(rel, 2)}</text><text x="276" y={188 - 92 * rel} class="rot">× p*</text>
      <line x1="258" y1="78" x2="272" y2="78" class="marca" /><text x="270" y="222" text-anchor="middle" class="rot">manômetro</text>
      <!-- pote de soluto -->
      <path d="M 268 238 h 52 v 30 q 0 6 -6 6 h -40 q -6 0 -6 -6 z" class="pote" /><text x="294" y="268" text-anchor="middle" class="rot">soluto</text>
      {#each Array(Math.max(0, n - 1)) as _, k (k)}<circle cx={lugar(k).x} cy={lugar(k).y} r="9" class="solu" />{/each}
      {#if n > 0}<Peca casa={lugar(n - 1)} alvos={[{ id: 'pote', x: 294, y: 240, nome: 'pote' }]} w={44} h={44} rotulo="Partícula de soluto no líquido, para devolver ao pote" aoencaixar={() => { n--; aviso = ''; }}><circle r="9" class="solu" /></Peca>{/if}
      {#if n < MAX}<Peca casa={{ x: 294, y: 236 }} alvos={[{ id: 'liq', x: 125, y: 208, nome: 'líquido' }]} raio={84} rotulo="Partícula de soluto do pote" aoencaixar={por}><circle r="9" class="solu" /></Peca>{/if}
    </svg>
    <svg viewBox="0 0 220 236" class="cena-svg grafico" role="group" aria-label="Potencial químico do sólido, do líquido e do vapor contra a temperatura">
      <path d="M 16 14 V 176 H 212" class="eixo" /><text x="20" y="12" class="rot">μ do solvente</text><text x="212" y="190" text-anchor="end" class="rot">T</text>
      <line x1={gx(0)} y1={muS(0)} x2={gx(130)} y2={muS(130)} class="mu sol" /><line x1={gx(110)} y1={muV(110)} x2={gx(182)} y2={muV(182)} class="mu vap" />
      {#if n}<line x1={gx(10)} y1={muL(10)} x2={gx(186)} y2={muL(186)} class="mu liq puro" />{/if}
      <line x1={gx(10)} y1={muL(10, d)} x2={gx(186)} y2={muL(186, d)} class="mu liq" />
      <text x={gx(4)} y={muS(0) + 20} class="rot">sólido</text><text x={gx(100)} y={muL(100, d) + 20} text-anchor="end" class="rot">líquido</text><text x={gx(108)} y={muV(110) + 4} text-anchor="end" class="rot vapt">vapor</text>
      {#each [[tf, muS(tf)], [te, muV(te)]] as [t, y], k (k)}<line x1={gx(t)} y1={y} x2={gx(t)} y2="176" class="cai" /><circle cx={gx(t)} cy={y} r="4.5" class="cruz" />{/each}
      {#if n}{#each [TF, TE] as t (t)}<line x1={gx(t)} y1="172" x2={gx(t)} y2="180" class="marca" />{/each}{/if}
      {#each [[TF, chF, 'fusão'], [TE, chE, 'ebulição']] as [t, c, r], k (k)}
        <text x={gx(t as number)} y="232" text-anchor="middle" class="rot">{r}</text>
        <circle cx={gx(t as number)} cy="206" r="12" class="alca" class:vazia={!c} />
        <path d={c === 0 ? `M ${gx(t as number) - 4} 206 h 8` : `M ${gx(t as number)} ${206 + (c as number) * 6} v ${-(c as number) * 12} m -5 ${(c as number) * 5} l 5 ${-(c as number) * 5} l 5 ${(c as number) * 5}`} class="bico" class:claro={!c} />
      {/each}
      <Alca x={gx(TF)} y={206} w={60} h={48} rotulo="Previsão para o ponto de fusão (seta para cima ou para baixo)" min={-1} max={1} valor={chF} texto={chF > 0 ? 'sobe' : chF < 0 ? 'desce' : 'sem previsão'} cursor="ns-resize" aomover={(q) => { const v = q.y - 206; if (Math.abs(v) > 6 && !n) { chF = v < 0 ? 1 : -1; aviso = ''; } }} aoseta={(s) => { if (!n) { chF = s; aviso = ''; } }} />
      <Alca x={gx(TE)} y={206} w={60} h={48} rotulo="Previsão para o ponto de ebulição (seta para cima ou para baixo)" min={-1} max={1} valor={chE} texto={chE > 0 ? 'sobe' : chE < 0 ? 'desce' : 'sem previsão'} cursor="ns-resize" aomover={(q) => { const v = q.y - 206; if (Math.abs(v) > 6 && !n) { chE = v < 0 ? 1 : -1; aviso = ''; } }} aoseta={(s) => { if (!n) { chE = s; aviso = ''; } }} />
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !n && !(chE && chF)}Puro, o líquido troca moléculas com o vapor sem parar. Com soluto, o que acontece com o ponto de fusão e o de ebulição? Puxe as setas do gráfico e depois arraste soluto para o líquido.
    {:else if !n}Previsão feita. Arraste partículas de soluto do pote para o líquido.
    {:else}Fração de soluto {fmt(x, 2)}: a pressão de vapor caiu para {fmt(rel * 100, 0)} % da do líquido puro. Só a linha do líquido desceu, e por isso a fusão desce e a ebulição sobe. {certo ? 'Você previu os dois.' : 'Compare com as suas setas.'} {n === MAX ? 'Paramos aqui: a lei vale para solução diluída.' : ''}{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .gasoso { fill: var(--superficie); }
  .liquido { fill: var(--destaque-suave); }
  .superf { stroke: var(--destaque); stroke-width: 1.4; }
  .vidro { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .tampa { fill: var(--texto-secundario); }
  .solv { fill: var(--destaque); }
  .solu { fill: var(--redox); stroke: var(--superficie); stroke-width: 1.2; }
  .tubo { fill: none; stroke: var(--texto-secundario); stroke-width: 10; stroke-linecap: butt; opacity: 0.3; }
  .fluido { fill: none; stroke: var(--erro); stroke-width: 5; }
  .marca { stroke: var(--texto); stroke-width: 1.6; }
  .pote { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .mu { stroke-width: 2.6; } .sol { stroke: var(--quimiometria); } .liq { stroke: var(--destaque); } .vap { stroke: var(--elementos); }
  .puro { stroke-dasharray: 4 4; opacity: 0.45; stroke-width: 1.8; }
  .cai { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .cruz { fill: var(--texto); }
  .bico { fill: none; stroke: var(--superficie); stroke-width: 2.4; pointer-events: none; }
  .bico.claro { stroke: var(--destaque); }
</style>
