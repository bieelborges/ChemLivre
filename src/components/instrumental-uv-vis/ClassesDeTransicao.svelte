<script lang="ts">
  // ============================================================
  // ClassesDeTransicao.svelte — cena 4 do M14: quanto cada tipo de absorção "rende" (ε em escala logarítmica) e a janela de cada solvente.
  //   n→π* (ε 10–100) e π→π* (1000–10000): Inst5, p. 302; transferência de carga (ε máx > 10 000): p. 308; d–d: [Co(acac)3] em etanol,
  //   595 nm, ε = 126 (Barnum 1961, Tab. 2, p. 223; a cor vem da curva da Bancada 1). Solventes: Tab. 14-6, p. 310.
  //   [Fe(phen)3]2+ (510 nm, p. 319): ε [PENDENTE_FONTE], por isso aparece sem número.
  // Interação: quatro botões (classe) e um passo de concentração do [Co(acac)3]. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';
  import { DADOS, CO_ACAC3, fmt, absorbancia, corCoAcac3 } from '../../lib/instrumental-uv-vis';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const ITENS = DADOS.transicoes.itens;
  const SOLV = DADOS.solventes_corte_uv.itens;
  const CONC = [0.002, 0.01, 0.05]; // mol/L (nossas)
  let sel = $state('d-d');
  let iC = $state(1);
  const it = $derived(ITENS.find((x) => x.id === sel)!);
  const c = $derived(CONC[iC]);

  const W = 330, H = 170, X0 = 100, X1 = 318;
  const xl = escala(0.5, 5, X0, X1);
  const lg = Math.log10;
  const linhaY = (k: number) => 30 + k * 30;
  const ate = (x: { eps_max: number | null }) => (x.eps_max === null ? 10 ** 5 : x.eps_max);
  const largura = (x: { eps_min: number; eps_max: number | null }) => Math.max(5, xl(lg(ate(x))) - xl(lg(x.eps_min)));
  const texto = $derived(
    sel === 'd-d'
      ? `[Co(acac)₃] em etanol: um máximo em ${CO_ACAC3.lambdaMaxNm} nm, ε = ${CO_ACAC3.epsilon}. Com ${fmt(c * 1000, 0)} mmol/L e cubeta de 1 cm, A = ${fmt(absorbancia(CO_ACAC3.epsilon, 1, c), 2)}. A absorção é fraca: o complexo precisa estar concentrado para dar cor forte.`
      : sel === 'tc'
        ? `Complexos de transferência de carga têm ε máximo acima de 10 000: um traço do analito já dá A mensurável. Exemplo: Fe(II)–fenantrolina, λ máx = ${DADOS.especies_modelo.fe_phen3.lambda_max_nm} nm; o valor de ε do complexo está pendente de fonte (não aparece aqui).`
        : `${it.rotulo}: ε típico de ${fmt(it.eps_min, 0)} a ${fmt(it.eps_max ?? 0, 0)}. ${it.nota}`,
  );
  const XS = escala(180, 340, 60, 318);
</script>

<section class="painel" data-area="elementos" aria-label="Tipos de absorção e absortividade molar, e janela dos solventes" aria-describedby={`${uid}-d`}>
  <div class="escolha" role="group" aria-label="Tipo de absorção">
    {#each ITENS as x (x.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={sel === x.id} onclick={() => (sel = x.id)}>{x.rotulo}</button>
    {/each}
  </div>
  <div class="duas">
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Faixas de absortividade molar em escala logarítmica, de 3 a 100 mil: n para pi estrela de 10 a 100; pi para pi estrela de mil a 10 mil; d d, um ponto em 126; transferência de carga, acima de 10 mil.">
        <line x1={X0} x2={X1} y1={H - 30} y2={H - 30} class="eixo" />
        {#each [1, 2, 3, 4, 5] as e (e)}<line x1={xl(e)} x2={xl(e)} y1={H - 30} y2={H - 26} class="eixo" /><text x={xl(e)} y={H - 14} text-anchor="middle" class="t">{e === 1 ? '10' : e === 2 ? '100' : e === 3 ? '10³' : e === 4 ? '10⁴' : '10⁵'}</text>{/each}
        {#each ITENS as x, k (x.id)}
          <text x="4" y={linhaY(k) + 4} class="t">{x.rotulo}</text>
          {#if x.id === 'd-d'}<circle cx={xl(lg(x.eps_min))} cy={linhaY(k)} r="6" class={sel === x.id ? 'barra sel' : 'barra'} />
          {:else}<rect x={xl(lg(x.eps_min))} y={linhaY(k) - 8} width={largura(x)} height="16" class={sel === x.id ? 'barra sel' : 'barra'} />{/if}
          {#if x.id === 'tc'}<path d={`M${X1 - 2},${linhaY(k) - 8} L${X1 + 6},${linhaY(k)} L${X1 - 2},${linhaY(k) + 8} Z`} class="barra" />{/if}
        {/each}
        <text x={X1} y={H - 2} text-anchor="end" class="t">ε (L mol⁻¹ cm⁻¹) →</text>
      </svg>
      <figcaption>Cada barra é a faixa típica de ε; a selecionada tem contorno grosso.</figcaption>
    </figure>
    <figure>
      <svg viewBox="0 0 330 170" role="img" aria-label={`Janela de transparência de cada solvente em células de 1 centímetro, de 180 a 340 nanômetros: ${SOLV.map((s) => `${s.solvente} a partir de ${s.nm}`).join('; ')}.`}>
        <line x1="60" x2="318" y1="150" y2="150" class="eixo" />
        {#each [200, 250, 300] as l (l)}<line x1={XS(l)} x2={XS(l)} y1="150" y2="154" class="eixo" /><text x={XS(l)} y="166" text-anchor="middle" class="t">{l}</text>{/each}
        {#each SOLV as s, k (s.solvente)}
          <text x="2" y={19 + k * 17} class="t">{s.solvente}</text>
          <rect x={XS(s.nm)} y={9 + k * 17} width={318 - XS(s.nm)} height="11" class="janela" />
          <text x={XS(s.nm) + 3} y={18 + k * 17} class="t2">{s.nm}</text>
        {/each}
      </svg>
      <figcaption>Barra: região em que o solvente é transparente (corte em nm, célula de 1 cm).</figcaption>
    </figure>
  </div>
  {#if sel === 'd-d'}
    <div class="amostra">
      <span class="gota" style={`background:${corCoAcac3(c, 1)}`} aria-hidden="true"></span>
      <Passo rotulo="[Co(acac)₃]" valor={`${fmt(c * 1000, 0)} mmol/L`} indice={iC} total={CONC.length} aoMudar={(i) => (iC = i)} />
    </div>
  {/if}
  <p class="leitura" aria-live="polite">{texto}</p>
  <p class="rodape">Faixas de ε: Inst5, p. 302 e 308. [Co(acac)₃]: Barnum (1961), Tab. 2, p. 223; a cor da gota é calculada da curva da Bancada 1 (aproximada). Solventes: Tab. 14-6, p. 310.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 48rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: var(--espaco-3); }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .t2 { font-size: 10.5px; fill: var(--texto); }
  .barra { fill: var(--area); opacity: 0.55; stroke: none; }
  .barra.sel { opacity: 1; stroke: var(--texto); stroke-width: 2.5; }
  .janela { fill: var(--area-suave); stroke: var(--area); stroke-width: 1; }
  .amostra { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-3); }
  .amostra :global(.passo) { flex: 1 1 16rem; }
  .gota { width: 3rem; height: 3rem; border-radius: 50%; border: 2px solid var(--texto); flex: none; }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
