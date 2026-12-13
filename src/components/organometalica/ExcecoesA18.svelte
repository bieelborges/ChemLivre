<script lang="ts">
  // ============================================================
  // ExcecoesA18.svelte — cena "quando não dá 18": uma grade larga de 12 a 22 elétrons com os complexos do livro.
  //
  // Cada coluna é uma contagem; o 18 tem moldura e nome (não só cor). Os complexos são os do JSON, contados pelo
  // modelo (A e B dão o mesmo total): [TiF₆]²⁻ 12, Wilkinson e Vaska 16 (quadrado plano d⁸), V(CO)₆ 17,
  // Cr(CO)₆ e ferroceno 18, cobaltoceno 19, niqueloceno 20, [Zn(en)₃]²⁺ 22 (Miessler p. 472–478, 482, 497).
  // Tocar num complexo abre o cartão colado com o porquê (palavras próprias, página do livro).
  // Embaixo, o cartão NO linear × angular (p. 485–486, Fig. 13.19): o mesmo NO conta 3 ou 1 elétron no método B
  // (2 como NO⁺ ou NO⁻ no A), com ângulo e ν(NO) do livro; os exemplos são contagens "calculadas" (marcadas).
  // O ângulo do desenho angular é 130°, dentro da faixa 119–140° do livro (a tela diz).
  //
  // Teclado: tudo são botões (Tab, Enter abre o cartão, Esc fecha).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    METALOCENOS,
    NO_GEOMETRIAS,
    complexo,
    configuracaoD,
    estadoDeOxidacao,
    formulaLegivel,
    romano,
    totalDeEletrons,
    type ComplexoDoLivro,
  } from '../../lib/organometalica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const IDS = ['TiF6', 'Wilkinson', 'Vaska', 'VCO6', 'CrCO6', 'Cp2Fe', 'Cp2Co', 'Cp2Ni', 'Znen3'];
  const itens = IDS.map((id) => complexo(id));
  const COLUNAS = Array.from({ length: 11 }, (_, i) => 12 + i);
  const curto = (c: ComplexoDoLivro) => formulaLegivel(c.formula.replace(/ \(.*\)$/, ''));

  // o porquê de cada um, em palavras próprias, com a página (o resto vem da `nota` do JSON)
  const PORQUE: Record<string, string> = {
    Wilkinson: 'Quadrado plano d⁸: o orbital dx²−y² é fortemente antiligante e fica vazio, então 16 e⁻ é a configuração estável. Aceita um ou dois ligantes axiais e chega a 18, o que o torna catalisador (p. 477–478).',
    Vaska: 'Quadrado plano d⁸, como o de Wilkinson: 16 e⁻ estável; Ir(I) aceita ligantes e vai a 18 (p. 477–478).',
    Cp2Fe: 'O metaloceno de 18 e⁻ é o mais estável dos três: menor distância M–C e maior ΔH de dissociação (Tab. 13.4, p. 497).',
    Cp2Co: 'O 19º elétron vai a um orbital levemente antiligante (caráter dxz, dyz): a distância M–C cresce. Perde o elétron fácil: com I₂ dá o cobalticínio, de 18 e⁻ (p. 497).',
    Cp2Ni: 'O 19º e o 20º elétrons ocupam orbitais levemente antiligantes. Com PF₃ dá Ni(PF₃)₄, de 18 e⁻ (p. 497).',
  };
  const metaloceno = (c: ComplexoDoLivro) => METALOCENOS.itens.find((m) => c.formula.startsWith(m.complexo));
  const num = (v: number) => String(v).replace('.', ',');

  let cartao: CartaoItem | undefined = $state();
  type Sel = { tipo: 'complexo'; c: ComplexoDoLivro } | { tipo: 'no'; g: 'linear' | 'angular' };
  let sel = $state<Sel | null>(null);
  function abrirComplexo(ev: MouseEvent, c: ComplexoDoLivro) {
    sel = { tipo: 'complexo', c };
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
  function abrirNO(ev: MouseEvent, g: 'linear' | 'angular') {
    sel = { tipo: 'no', g };
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
  const GEOS = ['linear', 'angular'] as const;
  const EX_NO = { linear: complexo('CpNiNO'), angular: complexo('IrNOang') };
  const tituloCartao = $derived(
    sel === null ? '' : sel.tipo === 'complexo' ? curto(sel.c) : sel.g === 'linear' ? 'NO linear' : 'NO angular',
  );

  // desenho do NO: M em (20, 40); N a 34 px; O a 30 px do N
  const ANG = (130 * Math.PI) / 180; // ângulo M–N–O do desenho angular
  const N = { x: 54, y: 40 };
  const O_LIN = { x: 86, y: 40 };
  const O_ANG = { x: N.x - 30 * Math.cos(ANG), y: N.y - 30 * Math.sin(ANG) };
</script>

<section class="excecoes cartao" data-area="elementos" aria-label={descricao}>
  <div class="grade" role="list" aria-label="Complexos por contagem de elétrons, de 12 a 22">
    {#each COLUNAS as n}
      {@const daqui = itens.filter((c) => totalDeEletrons(c) === n)}
      <div class="col" class:dezoito={n === 18} role="listitem" aria-label={`${n} elétrons${n === 18 ? ', camada fechada' : ''}`}>
        <div class="cab">
          <span class="num">{n}</span>
          {#if n === 18}<span class="tag">regra dos 18</span>{/if}
        </div>
        {#each daqui as c (c.id)}
          <button type="button" class="cx" onclick={(ev) => abrirComplexo(ev, c)}>{curto(c)}</button>
        {/each}
      </div>
    {/each}
  </div>

  <div class="no">
    <span class="rot">NO: o mesmo ligante, duas contagens</span>
    <div class="nos">
      {#each GEOS as g}
        {@const d = NO_GEOMETRIAS[g]}
        {@const o = g === 'linear' ? O_LIN : O_ANG}
        <button type="button" class="no-btn" aria-label={`NO ${g}: abrir ficha`} onclick={(ev) => abrirNO(ev, g)}>
          <svg viewBox="0 0 110 70" aria-hidden="true">
            <line class="lig" x1="20" y1="40" x2={N.x} y2={N.y} />
            <line class="lig" x1={N.x} y1={N.y} x2={o.x} y2={o.y} />
            <circle class="at metal" cx="20" cy="40" r="11" /><text class="sim" x="20" y="44">M</text>
            <circle class="at" cx={N.x} cy={N.y} r="9" /><text class="sim" x={N.x} y={N.y + 4}>N</text>
            <circle class="at" cx={o.x} cy={o.y} r="9" /><text class="sim" x={o.x} y={o.y + 4}>O</text>
          </svg>
          <span><strong>{g === 'linear' ? 'Linear' : 'Angular'}</strong>: B {d.doador_B.split(' ')[0]} e⁻ · A {d.doador_A.split(' ')[0]} e⁻ ({g === 'linear' ? 'NO⁺' : 'NO⁻'})</span>
        </button>
      {/each}
    </div>
  </div>

  <CartaoItem bind:this={cartao} rotulo={tituloCartao || 'Ficha'} titulo={tituloCartao}>
    {#if sel?.tipo === 'complexo'}
      {@const c = sel.c}
      {@const mc = metaloceno(c)}
      <p>
        <strong class="mono">{totalDeEletrons(c, 'A')} e⁻</strong> nos dois métodos · {c.metal}({romano(estadoDeOxidacao(c))}), d<sup>{configuracaoD(c)}</sup>
      </p>
      {#if PORQUE[c.id]}<p>{PORQUE[c.id]}</p>{/if}
      {#if c.nota}<p>{c.nota}</p>{/if}
      {#if mc}
        <p class="sec">M–C {num(mc.d_MC_pm)} pm · ΔH (M²⁺ + 2 C₅H₅⁻) {mc.dH_dissociacao_kJ_mol} kJ mol⁻¹ (Tab. 13.4)</p>
      {/if}
      <p class="sec">Miessler 5ª ed., p. {c.pagina}{c.no_livro === 'calculado' ? ' · total calculado aqui' : ''}.</p>
    {:else if sel?.tipo === 'no'}
      {@const d = NO_GEOMETRIAS[sel.g]}
      {@const ex = EX_NO[sel.g]}
      <p>Ângulo M–N–O: {d.angulo_MNO_graus[0]}–{d.angulo_MNO_graus[1]}° · ν(NO): {d.nu_NO[0]}–{d.nu_NO[1]} cm⁻¹ (moléculas neutras).</p>
      <p>Método A: {d.doador_A} · método B: {d.doador_B}.</p>
      <p>
        Exemplo: {formulaLegivel(ex.formula.replace(/ com NO .*$/, ''))}, {totalDeEletrons(ex, 'A')} e⁻ nos dois métodos
        <span class="selo">calculado aqui</span>
      </p>
      <p class="sec">
        As faixas de ν(NO) se sobrepõem: o IV sozinho nem sempre decide a geometria. {sel.g === 'angular' ? 'Desenho a 130°, dentro da faixa do livro. ' : ''}{NO_GEOMETRIAS.fonte}.
      </p>
    {/if}
  </CartaoItem>
</section>

<style>
  .excecoes {
    display: grid;
    gap: var(--espaco-4);
    min-width: 0;
  }
  .grade {
    display: grid;
    grid-template-columns: repeat(11, minmax(4.5rem, 1fr));
    gap: var(--espaco-1);
    overflow-x: auto;
    padding-bottom: var(--espaco-1);
  }
  @media (max-width: 640px) {
    /* celular: só as contagens com complexo, em grade de 3 */
    .grade {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      overflow-x: visible;
    }
    .col:not(:has(.cx)) {
      display: none;
    }
  }
  .col {
    display: grid;
    gap: var(--espaco-1);
    align-content: start;
    min-height: 7rem;
    padding: var(--espaco-1);
    background: var(--fundo);
    border: 2px solid transparent;
    border-radius: var(--raio-sm);
  }
  .col.dezoito {
    background: var(--area-suave);
    border-color: var(--area);
  }
  .cab {
    display: grid;
    justify-items: center;
  }
  .num {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-h3);
    color: var(--texto);
  }
  .tag {
    font-size: var(--tamanho-legenda);
    font-weight: 700;
    color: var(--area);
    text-align: center;
  }
  .cx {
    min-height: var(--altura-toque);
    padding: var(--espaco-1);
    font: inherit;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
    overflow-wrap: anywhere;
  }
  .cx:hover,
  .no-btn:hover {
    border-color: var(--area);
  }
  .cx:focus-visible,
  .no-btn:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .no {
    display: grid;
    gap: var(--espaco-2);
  }
  .rot {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
  }
  .nos {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
  }
  .no-btn {
    display: flex;
    align-items: center;
    gap: var(--espaco-3);
    min-width: 16rem;
    padding: var(--espaco-2) var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
    text-align: left;
  }
  .no-btn svg {
    width: 96px;
    flex: none;
  }
  .lig {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .at {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .at.metal {
    stroke: var(--area);
    stroke-width: 2.5;
  }
  .sim {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-size: 14px;
    font-weight: 700;
    text-anchor: middle;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .selo {
    padding: 0 var(--espaco-1);
    border-radius: var(--raio-pilula);
    background: var(--aviso-suave);
    color: var(--aviso);
    font-size: var(--tamanho-legenda);
    font-weight: 600;
  }
</style>
