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

  const PREV: [string, string][] = [['A', 'Cadeira A'], ['B', 'Cadeira B'], ['iguais', 'Iguais']];
  const CURTO: Record<string, string> = { 'cis-1,2-dimetil': 'cis-1,2', 'trans-1,2-dimetil': 'trans-1,2', 'cis-1,3-dimetil': 'cis-1,3', 'trans-1,3-dimetil': 'trans-1,3', 'cis-1,4-dimetil': 'cis-1,4', 'trans-1,4-dimetil': 'trans-1,4', 'trans-1-isopropil-3-metil': 'iPr/Me' };
  const fichas = $derived(
    mono
      ? GRUPOS.map((g) => ({ curto: g.texto, rotulo: `Substituinte ${g.texto}`, ativa: grupo === g.id, escolhe: () => { grupo = g.id; reinicia(); } }))
      : PRE.map((p, k) => ({ curto: CURTO[p.texto] ?? p.texto, rotulo: `Isômero ${p.texto}`, ativa: pre === k, escolhe: () => { pre = k; reinicia(); } })),
  );
  const inverte = () => (vista = vista === 'A' ? 'B' : 'A');
  const tecla = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };

  const ang = (i: number) => (-90 + 60 * (i - 1)) * (Math.PI / 180);
  const sobe = (i: number) => (i % 2 === 1) === (vista === 'A'); // átomo "alto": axial para cima
  const pos = (i: number) => [100 + 62 * Math.cos(ang(i)), 100 + 24 * Math.sin(ang(i)) + (sobe(i) ? -12 : 12)];
  const ordem = [1, 2, 3, 4, 5, 6];
  const eq = (i: number) => { const [x, y] = pos(i); return [x + 30 * Math.cos(ang(i)), y + 10 * Math.sin(ang(i)) + (sobe(i) ? 9 : -9)]; };
  const ax = (i: number) => { const [x, y] = pos(i); return [x, y + (sobe(i) ? -30 : 30)]; };
  const ring = $derived(ordem.map((i) => pos(i).join(',')).join(' '));
  const subDe = (i: number) => cad.posicoes.find((p) => p.carbono === i);
</script>

<section role="group" class="ci" data-area="estrutura" aria-label="Inversão de cadeira do ciclo-hexano">
  <svg viewBox="0 0 360 252" role="group" aria-label={`Cadeira ${vista}: ` + cad.posicoes.map((p) => `${txt(p.grupo)} em C${p.carbono} ${p.posicao}`).join('; ')}>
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
    <text x="100" y="194" class="dica" text-anchor="middle">cadeira {vista} · toque para inverter</text>

    <text x="283" y="16" class="dica" text-anchor="middle">Antes de ver: qual predomina?</text>
    {#each PREV as [k, t], j}
      <rect x="215" y={24 + j * 50} width="136" height="44" rx="8" class="ficha" class:marcada={previu === k} />
      <text x="283" y={51 + j * 50} class="ft" text-anchor="middle">{t}</text>
    {/each}

    {#each fichas as f, k}
      <rect x={4 + k * 51} y="204" width="48" height="44" rx="8" class="ficha" class:marcada={f.ativa} />
      <text x={28 + k * 51} y="230" class="ft peq" text-anchor="middle">{f.curto}</text>
    {/each}

    <!-- áreas de toque por último, acima das peças visíveis -->
    <rect x="0" y="0" width="205" height="198" class="toque" role="button" tabindex="0" aria-label={`Inverter a cadeira (agora: ${vista})`} onclick={inverte} onkeydown={(e) => tecla(e, inverte)} />
    {#each PREV as [k, t], j}
      <rect x="215" y={24 + j * 50} width="136" height="44" class="toque" role="button" tabindex="0" aria-label={`Prever: ${t}`} aria-pressed={previu === k} onclick={() => (previu = k)} onkeydown={(e) => tecla(e, () => (previu = k))} />
    {/each}
    {#each fichas as f, k}
      <rect x={4 + k * 51} y="204" width="48" height="44" class="toque" role="button" tabindex="0" aria-label={f.rotulo} aria-pressed={f.ativa} onclick={f.escolhe} onkeydown={(e) => tecla(e, f.escolhe)} />
    {/each}
  </svg>
  <p class="mini">{cad.posicoes.map((p) => `${txt(p.grupo)} em C${p.carbono}: ${p.posicao}`).join(' · ')}</p>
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
  svg { width: 100%; height: auto; max-height: 420px; }
  .anel { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; stroke-linejoin: round; }
  .h { stroke: var(--texto-secundario); stroke-width: 1.5; opacity: 0.55; }
  .sub { stroke: var(--destaque); stroke-width: 4; stroke-linecap: round; }
  .n { font-size: 9px; fill: var(--texto); }
  .lab { font-size: 12px; font-weight: 700; fill: var(--texto); }
  .dica { font-size: 10px; fill: var(--texto-secundario); }
  .ficha { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .ficha.marcada { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .ft { font-size: 13px; font-weight: 600; fill: var(--texto); }
  .ft.peq { font-size: 10px; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .mini { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
