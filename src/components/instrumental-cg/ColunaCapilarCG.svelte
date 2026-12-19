<script lang="ts">
  // ============================================================
  // ColunaCapilarCG.svelte — cena 4 do M20: corte de um capilar de sílica fundida (parede, filme da fase estacionária, gás), espessura do filme e polaridade da fase.
  //   Fases e T máx.: Inst5, Tab. 27-2, p. 632 (ordem crescente de polaridade, p. 631); filmes de 0,1 a 5 µm e 0,26 µm padrão: p. 633; tipos de coluna: Tab. 27-1, p. 630.
  //   Retenção ∝ espessura (k = K·V_S/V_M, Eq. 26-5, p. 602): dedução nossa; k de referência 2,0 em 0,26 µm: exemplo nosso. O desenho NÃO está em escala.
  // Interação: seis botões de fase e um passo de espessura. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, kComFilme, tempoComFilme } from '../../lib/instrumental-cg';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const FASES = DADOS.colunas.fases.lista;
  const CURTO: Record<string, string> = { pdms: 'PDMS', fenil10: '10 % fenil', fenil50: '50 % fenil', trifluor: 'Trifluorpropil', peg: 'PEG', dicianoalil: 'Dicianoalil' };
  const FILME = DADOS.colunas.filme;
  let iFase = $state(0);
  let iFilme = $state(FILME.passos_um.indexOf(FILME.padrao_um));
  const fase = $derived(FASES[iFase]);
  const df = $derived(FILME.passos_um[iFilme]);
  const k = $derived(kComFilme(FILME.k_ref, FILME.padrao_um, df));
  const tR = $derived(tempoComFilme(1, k));

  const W = 330, H = 292, CX = 76, CY = 76;
  const R_COB = 66, R_PAREDE = 60, R_FILME = 50;
  const espessuraPx = $derived(2 + 14 * (Math.log10(df / 0.1) / Math.log10(50)));
  const rLume = $derived(R_FILME - espessuraPx);
  const kx = escala(Math.log10(0.5), Math.log10(50), 24, 306);
  const KY = 188;
  const px = (n: number) => 24 + (n / (FASES.length - 1)) * 282;
  const leitura = $derived(
    `${fase.nome} (${fase.polaridade}, temperatura máxima ${fase.t_max_c} °C), filme de ${fmt(df, 2)} µm. Usos citados no livro: ${fase.aplicacoes} ` +
      `No exemplo, k = ${fmt(k, k < 10 ? 1 : 0)} e o soluto sai em ${fmt(tR, tR < 10 ? 1 : 0)} vezes o tempo morto. ` +
      (df >= 1 ? 'Filme espesso: retém bem os muito voláteis, mas demora para eluir os pesados.' : df <= 0.1 ? 'Filme fino: eluição rápida de espécies pouco voláteis, mas os voláteis passam quase sem reter.' : 'Filme padrão de colunas de 0,26 a 0,32 mm.'),
  );
</script>

<section class="painel" data-area="solidos" aria-label="Coluna capilar, filme e fase estacionária" aria-describedby={`${uid}-d`}>
  <div class="bloco">
    <span class="titulo-grupo" id={`${uid}-g`}>Fase estacionária, da menos para a mais polar</span>
    <div class="grupo" role="group" aria-labelledby={`${uid}-g`}>
      {#each FASES as f, i (f.id)}
        <button type="button" class="botao botao-secundario opcao" aria-pressed={iFase === i} onclick={() => (iFase = i)}>{CURTO[f.id]}</button>
      {/each}
    </div>
  </div>
  <Passo rotulo="Espessura do filme" valor={`${fmt(df, 2)} µm`} indice={iFilme} total={FILME.passos_um.length} aoMudar={(i) => (iFilme = i)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Corte de um capilar de sílica fundida com filme de ${fmt(df, 2)} micrômetro da fase ${fase.nome}, a barra da retenção relativa e a régua de polaridade. ${leitura}`}>
      <!-- corte (fora de escala): recobrimento, parede de sílica, filme e gás -->
      <circle cx={CX} cy={CY} r={R_COB} class="cob" />
      <circle cx={CX} cy={CY} r={R_PAREDE} class="parede" />
      <circle cx={CX} cy={CY} r={R_FILME} class="filme" />
      <circle cx={CX} cy={CY} r={rLume} class="lume" />
      <text x={CX} y={CY + 4} text-anchor="middle" class="rot">gás</text>
      <g class="guia">
        <line x1={CX + R_COB - 4} x2="170" y1={CY - 36} y2={CY - 48} /><line x1={CX + R_PAREDE - 3} x2="170" y1={CY - 14} y2={CY - 20} />
        <line x1={CX + (R_FILME + rLume) / 2} x2="170" y1={CY + 4} y2={CY + 10} />
      </g>
      <text x="174" y={CY - 44} class="rot">recobrimento de poliimida</text>
      <text x="174" y={CY - 17} class="rot">parede de sílica fundida</text>
      <text x="174" y={CY + 14} class="rot forte">filme: {fmt(df, 2)} µm</text>
      <text x="174" y={CY + 28} class="rot">{CURTO[fase.id]} ({fase.polaridade})</text>
      <text x="174" y={CY + 44} class="rot">T máx. {fase.t_max_c} °C</text>
      <text x="8" y={CY + R_COB + 16} class="rot">fora de escala: o filme real é fino, de 0,1 a 5 µm</text>
      <!-- retenção -->
      <text x="8" y={KY - 12} class="rot">retenção relativa k (escala log; k = 2 no filme de 0,26 µm)</text>
      <rect x="24" y={KY - 6} width="282" height="14" class="trilho" />
      <rect x="24" y={KY - 6} width={Math.max(3, kx(Math.log10(Math.max(k, 0.5))) - 24)} height="14" class="barra" />
      {#each [1, 10] as v (v)}<line x1={kx(Math.log10(v))} x2={kx(Math.log10(v))} y1={KY + 8} y2={KY + 13} class="eixo" /><text x={kx(Math.log10(v))} y={KY + 26} text-anchor="middle" class="rot">{v}</text>{/each}
      <text x="306" y={KY + 26} text-anchor="end" class="rot forte">k = {fmt(k, k < 10 ? 1 : 0)}</text>
      <!-- régua de polaridade -->
      <text x="8" y="244" class="rot">polaridade da fase (Tab. 27-2: ordem crescente)</text>
      <line x1="24" x2="306" y1="258" y2="258" class="eixo" />
      {#each FASES as f, i (f.id)}
        <line x1={px(i)} x2={px(i)} y1="254" y2="262" class="eixo" />
      {/each}
      <polygon points={`${px(iFase)},258 ${px(iFase) - 7},246 ${px(iFase) + 7},246`} class="marca" />
      <text x="24" y="280" class="rot">apolar</text><text x="306" y="280" text-anchor="end" class="rot">polar</text>
    </svg>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">As fases são as seis da Tab. 27-2 (Inst5, p. 632); os rótulos de polaridade seguem só a ordem da tabela. A proporção entre k e a espessura é dedução nossa; k = 2 é exemplo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .bloco { display: grid; gap: var(--espaco-2); min-width: 0; }
  .titulo-grupo { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .grupo { display: grid; grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr)); gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); min-width: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .cob { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.4; stroke-dasharray: 4 2; }
  .parede { fill: var(--borda); stroke: var(--texto); stroke-width: 1.4; }
  .filme { fill: var(--area); stroke: var(--texto); stroke-width: 1.4; }
  .lume { fill: var(--fundo); stroke: var(--texto); stroke-width: 1.2; }
  .guia line { stroke: var(--texto-secundario); stroke-width: 1; }
  .trilho { fill: var(--superficie); stroke: var(--borda); stroke-width: 1; }
  .barra { fill: var(--area); stroke: var(--texto); stroke-width: 1.2; }
  .marca { fill: var(--fundo); stroke: var(--texto); stroke-width: 2; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
