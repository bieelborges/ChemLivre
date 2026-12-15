<script lang="ts">
  // ============================================================
  // SingletoTripletoETempos.svelte — cena 2 do M15: spins do singleto e do tripleto e as escalas de tempo dos processos (Inst5, Cap. 15, p. 323–326; Fund8, Fig. 27.1, p. 838).
  //   Os tempos vêm de src/data/instrumental-luminescencia.json (processos_jablonski); o cruzamento intersistemas fica sem barra: [PENDENTE_FONTE].
  // Interação: um passo percorre os seis processos. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, cientifico, escala } from '../../lib/instrumental-luminescencia';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const P = DADOS.processos_jablonski.itens;
  // configurações de dois elétrons em dois orbitais: [orbital baixo, orbital alto]
  const CONF = [
    { id: 'S0', rotulo: 'S₀ fundamental', baixo: '↑↓', alto: '' },
    { id: 'S1', rotulo: 'S₁ singleto', baixo: '↑', alto: '↓' },
    { id: 'T1', rotulo: 'T₁ tripleto', baixo: '↑', alto: '↑' },
  ];
  const PAR: Record<string, [string, string]> = {
    absorcao: ['S0', 'S1'], 'relaxacao-vibracional': ['S1', 'S1'], 'conversao-interna': ['S1', 'S1'], fluorescencia: ['S1', 'S0'], 'cruzamento-intersistemas': ['S1', 'T1'], fosforescencia: ['T1', 'S0'],
  };
  let i = $state(3);
  const p = $derived(P[i]);
  const par = $derived(PAR[p.id]);

  const W = 330, H = 170, X0 = 8, X1 = 318, LX = 160;
  const xs = escala(-15, 1, LX, X1);
  const lg = (v: number) => Math.log10(v);
  const faixa = (q: (typeof P)[number]) => (q.tempo_min_s == null || q.tempo_max_s == null ? null : { de: xs(lg(q.tempo_min_s)), ate: Math.max(xs(lg(q.tempo_max_s)), xs(lg(q.tempo_min_s)) + 6) });
  const textoTempo = $derived(
    p.tempo_min_s == null ? 'tempo sem fonte conferida nos livros do acervo [PENDENTE_FONTE]' : p.tempo_min_s === p.tempo_max_s ? `cerca de ${cientifico(p.tempo_min_s, 0)} s` : `de ${cientifico(p.tempo_min_s, 0)} a ${cientifico(p.tempo_max_s!, 0)} s`,
  );
  const leitura = $derived(
    `${p.rotulo} (${p.de} → ${p.para}): ${textoTempo}. ` +
      (p.muda_spin ? 'Muda a multiplicidade de spin: transição proibida, pouco provável, por isso lenta.' : 'Os spins continuam emparelhados: transição permitida.') +
      (p.emite ? ' Emite um fóton.' : ' Não emite luz: a energia vai para vibração e calor.'),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Singleto, tripleto e escalas de tempo dos processos" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Processo" valor={p.rotulo} indice={i} total={P.length} aoMudar={(k) => (i = k)} />
  <div class="duas">
    <figure>
      <svg viewBox="0 0 330 150" role="img" aria-label={`Três configurações de dois elétrons: S0 com spins emparelhados no orbital baixo, S1 com um elétron em cada orbital e spins opostos, T1 com um elétron em cada orbital e spins paralelos. O processo escolhido, ${p.rotulo}, vai de ${par[0]} a ${par[1]}.`}>
        {#each CONF as c, k (c.id)}
          {@const x = 8 + k * 108}
          {@const de = par[0] === c.id}
          {@const para = par[1] === c.id}
          <rect x={x} y="16" width="96" height="118" rx="6" class="caixa" class:forte={de || para} />
          <line x1={x + 20} x2={x + 76} y1="52" y2="52" class="orb" /><line x1={x + 20} x2={x + 76} y1="104" y2="104" class="orb" />
          <text x={x + 48} y="46" text-anchor="middle" class="seta-spin">{c.alto}</text>
          <text x={x + 48} y="98" text-anchor="middle" class="seta-spin">{c.baixo}</text>
          <text x={x + 48} y="126" text-anchor="middle" class="t">{c.rotulo}</text>
          {#if de}<text x={x + 48} y="11" text-anchor="middle" class="tn">{para ? 'de e para' : 'de'}</text>{:else if para}<text x={x + 48} y="11" text-anchor="middle" class="tn">para</text>{/if}
        {/each}
      </svg>
      <figcaption>Orbital baixo e alto, dois elétrons. S₁: spins opostos (↑↓). T₁: spins paralelos (↑↑), energia menor que S₁ (Inst5, p. 323).</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Escala de tempo em potências de dez, de 10 elevado a menos 15 até 10 segundos, com uma barra para cada processo. A fosforescência, de 10 elevado a menos 4 a 10 segundos, é a mais lenta; a fluorescência fica em nanossegundos. O cruzamento intersistemas não tem barra por falta de fonte. Escolhido: ${p.rotulo}.`}>
        <line x1={LX} x2={X1} y1={H - 22} y2={H - 22} class="eixo" />
        {#each [[-15, '10⁻¹⁵'], [-12, '10⁻¹²'], [-9, '10⁻⁹'], [-6, '10⁻⁶'], [-3, '10⁻³'], [0, '1 s']] as [e, rot] (e)}<line x1={xs(Number(e))} x2={xs(Number(e))} y1={H - 22} y2={H - 18} class="eixo" /><text x={xs(Number(e))} y={H - 6} text-anchor="middle" class="t">{rot}</text>{/each}
        {#each P as q, k (q.id)}
          {@const y = 8 + k * 23}
          {@const f = faixa(q)}
          <text x={X0} y={y + 13} class="t" class:negrito={k === i}>{q.rotulo}</text>
          {#if f}
            <rect x={f.de} y={y + 2} width={f.ate - f.de} height="15" class="barra" class:emite={q.emite} class:forte={k === i} />
          {:else}
            <rect x={xs(-9)} y={y + 2} width={xs(-4) - xs(-9)} height="15" class="vazia" class:forte={k === i} /><text x={xs(-6.5)} y={y + 14} text-anchor="middle" class="t">sem fonte</text>
          {/if}
        {/each}
      </svg>
      <figcaption>Barra cheia: emite luz. Barra vazada: não emite. Tracejada: sem tempo tabelado.</figcaption>
    </figure>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Tempos: Inst5, p. 324–326 e Fund8, Fig. 27.1, p. 838. A relaxação vibracional usa a faixa do Fund8 (10⁻¹¹ a 10⁻¹⁰ s); o Inst5 (p. 324) diz 10⁻¹⁵ s ou menos. O desenho dos orbitais é esquemático.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: var(--espaco-3); min-width: 0; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .caixa { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1; }
  .caixa.forte { stroke: var(--area); stroke-width: 3; }
  .orb { stroke: var(--texto); stroke-width: 2; }
  .seta-spin { font-size: 24px; fill: var(--texto); }
  .t { font-size: 11.5px; fill: var(--texto); }
  .negrito { font-weight: 700; }
  .tn { font-size: 11.5px; font-weight: 700; fill: var(--texto); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .barra { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .barra.emite { fill: var(--area); }
  .barra.forte, .vazia.forte { stroke: var(--texto); stroke-width: 3; }
  .vazia { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 4 3; }
  .leitura { margin: 0; min-height: 5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
