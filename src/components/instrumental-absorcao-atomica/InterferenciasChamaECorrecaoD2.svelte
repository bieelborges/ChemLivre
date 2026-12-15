<script lang="ts">
  // ============================================================
  // InterferenciasChamaECorrecaoD2.svelte — cena 6 do M17: interferências químicas (fosfato no Ca, agente liberador La³⁺) e ionização
  //   (supressor K⁺). Inst5, Seção 9C-2, p. 206–209: composto pouco volátil reduz o Ca a 30–50 % (p. 206); liberador Sr²⁺ ou La³⁺ (p. 206);
  //   ionização M ⇌ M⁺ + e⁻ (Eq. 9-1, p. 208), supressor K⁺ (Fig. 9-17, p. 209). MODELO QUALITATIVO: só o patamar e o sentido dos efeitos
  //   são do livro; os demais números são ilustração nossa (Tab. 9-2: [PENDENTE_FONTE]). O nome do arquivo segue o contrato do módulo.
  // Interação: botões de elemento, de chama e dois interruptores, mais um passo. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, interferenciaQuimicaEIonizacao, type ElementoInterf, type MisturaChama } from '../../lib/instrumental-absorcao-atomica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const RAZOES = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.75];
  let elemento = $state<ElementoInterf>('Ca');
  let chama = $state<MisturaChama>('ar-acetileno');
  let la = $state(false);
  let k = $state(false);
  let ir = $state(5);
  const razao = $derived(RAZOES[ir]);
  const atual = $derived(interferenciaQuimicaEIonizacao(elemento, chama, la, k, razao));
  const base = $derived(interferenciaQuimicaEIonizacao(elemento, chama, false, false, razao));

  const W = 330, X0 = 14, LARG = 302;
  const segmentos = (r: typeof atual) => [
    { nome: 'livre', v: r.fracaoLivre, cls: 'livre' },
    { nome: 'ionizado', v: r.fracaoIonizada, cls: 'ion' },
    { nome: 'em composto', v: r.fracaoEmComposto, cls: 'comp' },
  ];
  const barras = $derived([{ rotulo: 'Sem aditivos', y: 30, r: base }, { rotulo: 'Com a sua escolha', y: 104, r: atual }]);
  const pct = (v: number) => `${fmt(100 * v, 0)} %`;
  const leitura = $derived(
    `${elemento} em chama ${chama === 'ar-acetileno' ? 'ar–acetileno' : 'N₂O–acetileno'}${elemento === 'Ca' ? `, fosfato/Ca = ${fmt(razao, 2)}` : ', sem fosfato no modelo'}. Sem aditivos, ${pct(base.fracaoLivre)} dos átomos ficam livres (${pct(base.fracaoEmComposto)} presos em composto pouco volátil; ${pct(base.fracaoIonizada)} ionizados). Com ${la ? 'La³⁺' : 'nenhum liberador'} e ${k ? 'K⁺' : 'nenhum supressor'}: ${pct(atual.fracaoLivre)} livres. Números de ilustração; só o patamar de 30 a 50 % do Ca com fosfato é do livro.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Interferências químicas e ionização na chama" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Elemento">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={elemento === 'Ca'} onclick={() => (elemento = 'Ca')}>Ca (com fosfato)</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={elemento === 'Sr'} onclick={() => (elemento = 'Sr')}>Sr (ionização)</button>
  </div>
  <div class="grupo" role="group" aria-label="Chama">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={chama === 'ar-acetileno'} onclick={() => (chama = 'ar-acetileno')}>Ar–acetileno</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={chama === 'n2o-acetileno'} onclick={() => (chama = 'n2o-acetileno')}>N₂O–acetileno</button>
  </div>
  <div class="grupo" role="group" aria-label="Aditivos">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={la} onclick={() => (la = !la)}>Adicionar La³⁺ (liberador)</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={k} onclick={() => (k = !k)}>Adicionar K⁺ (supressor)</button>
  </div>
  <Passo rotulo="Razão fosfato/Ca" valor={fmt(razao, 2)} indice={ir} total={RAZOES.length} aoMudar={(i) => (ir = i)} desativado={elemento === 'Sr'} />
  <figure>
    <svg viewBox={`0 0 ${W} 170`} role="img" aria-label={`Duas barras que somam 100 por cento dos átomos do analito. Sem aditivos: ${pct(base.fracaoLivre)} livres, ${pct(base.fracaoIonizada)} ionizados, ${pct(base.fracaoEmComposto)} presos em composto pouco volátil. Com a sua escolha: ${pct(atual.fracaoLivre)} livres, ${pct(atual.fracaoIonizada)} ionizados, ${pct(atual.fracaoEmComposto)} em composto.`}>
      <defs>
        <pattern id={`${uid}-h`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" class="listra" /></pattern>
        <pattern id={`${uid}-p`} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" class="bola" /></pattern>
      </defs>
      {#each barras as b (b.rotulo)}
        <text x={X0} y={b.y - 8} class="t">{b.rotulo}</text>
        {#each segmentos(b.r).reduce((acc: { nome: string; v: number; cls: string; x: number }[], s) => [...acc, { ...s, x: acc.length ? acc[acc.length - 1].x + acc[acc.length - 1].v * LARG : X0 }], []) as s (s.nome)}
          {#if s.v > 0.0005}
            <rect x={s.x} y={b.y} width={s.v * LARG} height="34" class={`seg ${s.cls}`} style={s.cls === 'comp' ? `fill: url(#${uid}-h)` : s.cls === 'ion' ? `fill: url(#${uid}-p)` : undefined} />
            {#if s.v > 0.12}<text x={s.x + (s.v * LARG) / 2} y={b.y + 21} text-anchor="middle" class="t forte">{pct(s.v)}</text>{/if}
          {/if}
        {/each}
      {/each}
      <rect x={X0} y="150" width="14" height="12" class="seg livre" /><text x={X0 + 19} y="160" class="t">M⁰ livre (mede)</text>
      <rect x="130" y="150" width="14" height="12" class="seg ion" style={`fill: url(#${uid}-p)`} /><text x="149" y="160" class="t">M⁺ ionizado</text>
      <rect x="230" y="150" width="14" height="12" class="seg comp" style={`fill: url(#${uid}-h)`} /><text x="249" y="160" class="t">em composto</text>
    </svg>
    <figcaption>Cada barra é 100 % do analito: só os átomos livres absorvem.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Livro: fosfato e sulfato formam composto de baixa volatilidade com o Ca; Sr²⁺ ou La³⁺ em excesso o prendem no lugar do Ca (p. 206); com N₂O a ionização passa a importar e o K⁺ a suprime (p. 208–209). O livro não nomeia o composto de fosfato. Frações ionizadas: Tab. 9-2, [PENDENTE_FONTE].</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .forte { font-weight: 700; }
  .seg { stroke: var(--texto); stroke-width: 1.4; fill: var(--superficie); }
  .livre { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .listra { stroke: var(--texto-secundario); stroke-width: 1.6; }
  .bola { fill: var(--texto-secundario); }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
