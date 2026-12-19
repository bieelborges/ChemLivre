<script lang="ts">
  // Cenas 5 e 6: inversão de cadeira (ring-flip). modo "mono": escolhe o grupo (valor-A); modo "di": predefinições dissubstituídas.
  import dados from '../../data/organica-02-alcanos-e-conformacao.json';
  import { avaliarCadeirasCicloexano, valorA, type Substituinte } from '../../lib/organica-02-alcanos-e-conformacao';

  let { descricao, modo = 'mono' }: { descricao: string; modo?: 'mono' | 'di' } = $props();
  const mono = modo === 'mono';
  const PRE = dados.predefinicoes_cicloexano.filter((p) => p.grupo_modo === 'di');
  const GRUPOS = dados.grupos;
  let grupo = $state('CH3');
  let pre = $state(0);
  let vista = $state<'A' | 'B'>('A');
  let previu = $state<'A' | 'B' | 'iguais' | null>(null);
  const subs = $derived<Substituinte[]>(mono ? [{ carbono: 1, face: 'acima', grupo }] : (PRE[pre].subs as Substituinte[]));
  const r = $derived(avaliarCadeirasCicloexano(subs));
  const cad = $derived(vista === 'A' ? r.cadeiraA : r.cadeiraB);
  const certo = $derived<'A' | 'B' | 'iguais'>(r.conformeroDominante === 'equivalentes' ? 'iguais' : r.conformeroDominante);
  const fmt = (x: number) => (Math.round(x * 10) / 10).toString().replace('.', ',');
  const txt = (g: string) => GRUPOS.find((x) => x.id === g)?.texto ?? g;
  const reinicia = () => { previu = null; vista = 'A'; };

  const ang = (i: number) => (-90 + 60 * (i - 1)) * (Math.PI / 180);
  const sobe = (i: number) => (i % 2 === 1) === (vista === 'A'); // átomo "alto": axial para cima
  const pos = (i: number) => [100 + 62 * Math.cos(ang(i)), 100 + 24 * Math.sin(ang(i)) + (sobe(i) ? -12 : 12)];
  const ordem = [1, 2, 3, 4, 5, 6];
  const eq = (i: number) => { const [x, y] = pos(i); return [x + 30 * Math.cos(ang(i)), y + 10 * Math.sin(ang(i)) + (sobe(i) ? 9 : -9)]; };
  const ax = (i: number) => { const [x, y] = pos(i); return [x, y + (sobe(i) ? -30 : 30)]; };
  const ring = $derived(ordem.map((i) => pos(i).join(',')).join(' '));
  const subDe = (i: number) => cad.posicoes.find((p) => p.carbono === i);
</script>

<section class="ci" data-area="estrutura" aria-label="Inversão de cadeira do ciclo-hexano">
  {#if mono}
    <div class="grupo" role="group" aria-label="Substituinte">
      {#each GRUPOS as g}<button type="button" class="botao botao-secundario" aria-pressed={grupo === g.id} onclick={() => { grupo = g.id; reinicia(); }}>{g.texto}</button>{/each}
    </div>
  {:else}
    <div class="grupo" role="group" aria-label="Isômero">
      {#each PRE as p, k}<button type="button" class="botao botao-secundario" aria-pressed={pre === k} onclick={() => { pre = k; reinicia(); }}>{p.texto}</button>{/each}
    </div>
  {/if}
  <div class="grupo" role="group" aria-label="Prever">
    <span>Antes de ver: qual cadeira predomina?</span>
    {#each [['A', 'Cadeira A'], ['B', 'Cadeira B'], ['iguais', 'Iguais']] as [k, t]}
      <button type="button" class="botao botao-secundario" aria-pressed={previu === k} onclick={() => (previu = k as 'A' | 'B' | 'iguais')}>{t}</button>
    {/each}
  </div>
  <svg viewBox="0 0 200 200" role="img" aria-label={`Cadeira ${vista}: ` + cad.posicoes.map((p) => `${txt(p.grupo)} em C${p.carbono} ${p.posicao}`).join('; ')}>
    <polygon points={ring} class="anel" />
    {#each ordem as i}
      {@const [ex, ey] = eq(i)}
      {@const [ax_, ay] = ax(i)}
      {@const [px, py] = pos(i)}
      <line x1={px} y1={py} x2={ex} y2={ey} class="h" />
      <line x1={px} y1={py} x2={ax_} y2={ay} class="h" />
      <text x={px} y={py + 3} class="n" text-anchor="middle">C{i}</text>
    {/each}
    {#each ordem as i}
      {@const s = subDe(i)}
      {#if s}
        {@const [tx, ty] = s.posicao === 'axial' ? ax(i) : eq(i)}
        <line x1={pos(i)[0]} y1={pos(i)[1]} x2={tx} y2={ty} class="sub" />
        <text x={tx} y={ty + (s.posicao === 'axial' ? (sobe(i) ? -5 : 13) : 4)} class="lab" text-anchor="middle">{txt(s.grupo).replace('–', '')}</text>
      {/if}
    {/each}
  </svg>
  <div class="grupo">
    <button type="button" class="botao" onclick={() => (vista = vista === 'A' ? 'B' : 'A')}>Inverter a cadeira (agora: {vista})</button>
    <span class="mini">{cad.posicoes.map((p) => `${txt(p.grupo)} em C${p.carbono}: ${p.posicao}`).join(' · ')}</span>
  </div>
  <div class="resultado" role="status" aria-live="polite">
    {#if previu === null}
      <span>Escolha uma previsão para ver as energias.</span>
    {:else}
      <strong>{previu === certo ? 'Acertou. ' : 'Não: '}{certo === 'iguais' ? 'as duas cadeiras têm a mesma energia' : `predomina a cadeira ${certo}`}.</strong>
      <span>Cadeira A: {fmt(r.cadeiraA.energia_kJmol)} kJ/mol · Cadeira B: {fmt(r.cadeiraB.energia_kJmol)} kJ/mol · ΔE = {fmt(r.deltaE_kJmol)} kJ/mol. A 298 K: {fmt(r.percentualDominante)}% na mais estável.</span>
      <span>Custo do grupo axial = 2 × valor da Tab. 4.1. {mono ? `${txt(grupo)}: 2 × ${fmt(valorA(grupo) / 2)} = ${fmt(valorA(grupo))}.` : 'Vizinhos CH₃ que não estão ambos axiais somam 3,8 (gauche).'} Inverter troca axial por equatorial e mantém a face: cis continua cis.</span>
    {/if}
  </div>
</section>

<style>
  .ci { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 280px; }
  .anel { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; stroke-linejoin: round; }
  .h { stroke: var(--texto-secundario); stroke-width: 1.5; opacity: 0.55; }
  .sub { stroke: var(--destaque); stroke-width: 4; stroke-linecap: round; }
  .n { font-size: 9px; fill: var(--texto); }
  .lab { font-size: 12px; font-weight: 700; fill: var(--texto); }
  .mini { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
