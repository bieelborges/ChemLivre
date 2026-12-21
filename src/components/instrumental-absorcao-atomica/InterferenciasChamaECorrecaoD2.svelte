<script lang="ts">
  // ============================================================
  // InterferenciasChamaECorrecaoD2.svelte — cena 6 do M17: interferências químicas (fosfato no Ca, agente liberador La³⁺) e ionização
  //   (supressor K⁺). Inst5, Seção 9C-2, p. 206–209: composto pouco volátil reduz o Ca a 30–50 % (p. 206); liberador Sr²⁺ ou La³⁺ (p. 206);
  //   ionização M ⇌ M⁺ + e⁻ (Eq. 9-1, p. 208), supressor K⁺ (Fig. 9-17, p. 209). MODELO QUALITATIVO: só o patamar e o sentido dos efeitos
  //   são do livro; os demais números são ilustração nossa (Tab. 9-2: Inst5, p. 209, PDF). O nome do arquivo segue o contrato do módulo.
  // Interação: botões de elemento, de chama e dois interruptores, mais um passo. Sem formulário. Props: descricao.
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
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
  <div><span class="rot-regua">{'Razão fosfato/Ca'}: <strong>{fmt(razao, 2)}</strong></span>
    <Regua rotulo={'Razão fosfato/Ca'} min={0} max={RAZOES.length - 1} marcas={Array.from({ length: RAZOES.length }, (_, i) => i)} valor={ir} onmudou={(v) => (ir = v)} desativado={elemento === 'Sr'} /></div>
  <figure>
    <svg viewBox={`0 0 ${W} ${170 + 68}`} role="group" aria-label={`Duas barras que somam 100 por cento dos átomos do analito. Sem aditivos: ${pct(base.fracaoLivre)} livres, ${pct(base.fracaoIonizada)} ionizados, ${pct(base.fracaoEmComposto)} presos em composto pouco volátil. Com a sua escolha: ${pct(atual.fracaoLivre)} livres, ${pct(atual.fracaoIonizada)} ionizados, ${pct(atual.fracaoEmComposto)} em composto.`}>
      <FichaSvg x={2} y={2} w={106} h={28} rotulo="Ca + fosfato" ativa={elemento === 'Ca'} aria="Elemento: cálcio com fosfato" onescolher={() => (elemento = 'Ca')} fonte={10} />
      <FichaSvg x={112} y={2} w={106} h={28} rotulo="Sr (ionização)" ativa={elemento === 'Sr'} aria="Elemento: estrôncio, ionização" onescolher={() => (elemento = 'Sr')} fonte={10} />
      <FichaSvg x={222} y={2} w={106} h={28} rotulo="Ar–acetileno" ativa={chama === 'ar-acetileno'} aria="Chama de ar e acetileno" onescolher={() => (chama = 'ar-acetileno')} fonte={10} />
      <FichaSvg x={2} y={34} w={106} h={28} rotulo="N₂O–acetileno" ativa={chama === 'n2o-acetileno'} aria="Chama de óxido nitroso e acetileno" onescolher={() => (chama = 'n2o-acetileno')} fonte={10} />
      <FichaSvg x={112} y={34} w={106} h={28} rotulo="+ La³⁺ (libera)" ativa={la} aria="Adicionar lantânio, liberador" onescolher={() => (la = !la)} fonte={10} />
      <FichaSvg x={222} y={34} w={106} h={28} rotulo="+ K⁺ (suprime)" ativa={k} aria="Adicionar potássio, supressor" onescolher={() => (k = !k)} fonte={10} />
      <g transform="translate(0,68)">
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
          </g>
    </svg>
    <figcaption>Cada barra é 100 % do analito: só os átomos livres absorvem.</figcaption>
  </figure>
  <p class="leitura" role="status">{leitura}</p>
  <p class="rodape">Livro: fosfato e sulfato formam composto de baixa volatilidade com o Ca; Sr²⁺ ou La³⁺ em excesso o prendem no lugar do Ca (p. 206); com N₂O a ionização passa a importar e o K⁺ a suprime (p. 208–209). O livro não nomeia o composto de fosfato. Frações ionizadas: Tab. 9-2 (Inst5, p. 209, PDF).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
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
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
</style>
