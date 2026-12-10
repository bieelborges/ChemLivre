<script lang="ts">
  // ============================================================
  // BornHaber.svelte — o ciclo de Born–Haber montado PASSO A PASSO, como uma escada de energia.
  //
  // O aluno escolhe a próxima etapa (sublimar, dissociar, ionizar, capturar o elétron, formar a rede) e a escada cresce:
  // cada degrau é uma seta para cima (custa energia) ou para baixo (libera). Se escolher uma etapa que ainda não pode
  // acontecer (ionizar um metal que ainda é sólido), a tela diz por quê e não desenha nada (o erro também se ensina).
  // A linha tracejada da ΔfH (medida) aparece desde o começo: o aluno PREVÊ o tamanho do último degrau antes de vê-lo.
  // No NaCl e no CaF₂ a etapa da rede não tem valor medido: ela FECHA o ciclo (ΔH_rede = ΔfH − soma das outras) e é
  // comparada com o U do CRC (p. 12-24). No LiF, todos os números são os do livro (Miessler, p. 223).
  //
  // Toda a química vem do modelo (cicloBornHaber, podeFazerEtapa em src/lib/solidos-ionicos.ts).
  // Por que não usa o DiagramaEnergia: aquele componente desenha ORBITAIS com vagas para elétrons; aqui os "níveis" são
  // estados do sistema (Na(g) + Cl(g)...) ligados por setas de ΔH, então o desenho é próprio (mesmo traço e tokens).
  //
  // Desenho medido em px (bind:clientWidth), para o texto nunca ficar menor que 12 px no celular.
  // Teclado: tudo são botões (Tab, Enter). Movimento: o degrau novo aparece com esmaecimento curto (desligado com
  // "reduzir movimento").
  //
  // Props:
  //   descricao  (obrigatório) frase para leitor de tela
  //   sal        (opcional) 'NaCl' (padrão) | 'CaF2' | 'LiF-miessler'
  // ============================================================
  import { untrack } from 'svelte';
  import { SAIS_BORN_HABER, cicloBornHaber, podeFazerEtapa } from '../../lib/solidos-ionicos';

  interface Props {
    descricao: string;
    sal?: string;
  }
  let { descricao, sal: inicial = 'NaCl' }: Props = $props();
  const uid = $props.id(); // ids únicos dos marcadores de seta (pode haver duas escadas na página)

  const ROTULO: Record<string, string> = { NaCl: 'NaCl', CaF2: 'CaF₂', 'LiF-miessler': 'LiF (livro)' };
  const IDS = SAIS_BORN_HABER.map((s) => s.id).filter((id) => id in ROTULO);
  let idSal = $state(untrack(() => (IDS.includes(inicial) ? inicial : 'NaCl')));
  const ciclo = $derived(cicloBornHaber(idSal));
  const salJson = $derived(SAIS_BORN_HABER.find((s) => s.id === idSal)!);

  let feitas = $state<number[]>([]);
  let mensagem = $state('Escolha a primeira etapa: o que precisa acontecer com os elementos para virarem íons gasosos?');
  const completo = $derived(feitas.length === ciclo.etapas.length);

  // botões das etapas numa ordem embaralhada FIXA (a ordem certa é o aluno quem acha)
  const EMBARALHO = [3, 5, 1, 4, 2];
  const etapasEmBotao = $derived(
    [...ciclo.etapas].sort((a, b) => EMBARALHO.indexOf(a.ordem) - EMBARALHO.indexOf(b.ordem)),
  );

  /** "Na(s) → Na(g), sublimação" → { eq: "Na(s) → Na(g)", nome: "sublimação" } */
  function partes(texto: string) {
    const i = texto.indexOf(', ');
    const eq = i < 0 ? texto : texto.slice(0, i);
    const nome = i < 0 ? '' : texto.slice(i + 2).replace(/\s*\(.*\)$/, ''); // tira o parêntese explicativo do JSON
    return { eq: subscritos(eq), nome };
  }
  /** "Cl2" → "Cl₂", "CaF2" → "CaF₂"; o coeficiente "2 F(g)" (número depois de espaço) fica como está. */
  const subscritos = (t: string) => t.replace(/([A-Za-z)])(\d+)/g, (_, a: string, d: string) => a + d.replace(/\d/g, (x) => '₀₁₂₃₄₅₆₇₈₉'[Number(x)]));
  const kj = (v: number, casas = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(casas).replace('.', ',')}`;

  function trocarSal(id: string) {
    if (id === idSal) return;
    idSal = id;
    feitas = [];
    mensagem = `${ROTULO[id]}: escolha a primeira etapa.`;
  }
  function escolher(ordem: number) {
    const r = podeFazerEtapa(ordem, feitas);
    const e = ciclo.etapas.find((x) => x.ordem === ordem)!;
    if (!r.pode) {
      mensagem = r.motivo;
      return;
    }
    feitas = [...feitas, ordem];
    const { nome } = partes(e.etapa);
    if (e.calculada) {
      mensagem = `A ${nome} fecha o ciclo: ΔH = ΔfH − (soma das outras) = ${kj(e.dh)} kJ/mol.`;
    } else {
      mensagem = `${nome[0].toUpperCase() + nome.slice(1)}: ${kj(e.dh)} kJ/mol (${e.dh > 0 ? 'custa energia, seta para cima' : 'libera energia, seta para baixo'}).`;
    }
  }
  function desfazer() {
    feitas = feitas.slice(0, -1);
    mensagem = 'Última etapa desfeita.';
  }
  function recomecar() {
    feitas = [];
    mensagem = 'Escada zerada: escolha a primeira etapa.';
  }

  // ---------- geometria ----------
  let largura = $state(0);
  const ALTURA = 380;
  const M_TOPO = 24;
  const M_BASE = 24;
  const M_ESQ = 44; // espaço para o "0" e a escala
  const M_DIR = 12;

  // degraus na ordem escolhida pelo aluno (lei de Hess: a soma final é a mesma)
  const degraus = $derived.by(() => {
    let nivel = 0;
    return feitas.map((ordem, i) => {
      const e = ciclo.etapas.find((x) => x.ordem === ordem)!;
      const de = nivel;
      nivel += e.dh;
      return { ...e, de, ate: nivel, coluna: i };
    });
  });
  // a escala usa TODOS os níveis do ciclo completo (não pula quando o aluno avança)
  const faixa = $derived.by(() => {
    const valores = [0, ciclo.dhf, ...ciclo.etapas.map((e) => e.ate), ...degraus.map((d) => d.ate)];
    const min = Math.min(...valores);
    const max = Math.max(...valores);
    return { min, max: max > min ? max : min + 1 };
  });
  const y = (h: number) => M_TOPO + ((faixa.max - h) / (faixa.max - faixa.min)) * (ALTURA - M_TOPO - M_BASE);
  const nColunas = $derived(ciclo.etapas.length);
  const larguraColuna = $derived(Math.max(1, (largura - M_ESQ - M_DIR) / nColunas));
  const xColuna = (i: number) => M_ESQ + (i + 0.5) * larguraColuna;

  /** Altura do número da seta: no meio; se cair perto da linha do zero ou da ΔfH, sobe/desce até ficar legível. */
  function posValor(de: number, ate: number) {
    let v = (y(de) + y(ate)) / 2 + 4;
    for (const linha of [y(0), y(ciclo.dhf)]) if (Math.abs(v - linha) < 14) v = linha + (y(ate) > y(de) ? -14 : 18);
    return v;
  }
  const descricaoDesenho = $derived(
    `Escada de energia do ciclo de Born–Haber de ${ROTULO[idSal]}, em kJ/mol, a partir dos elementos (zero). ` +
      (degraus.length === 0
        ? 'Nenhuma etapa ainda.'
        : degraus.map((d) => `${partes(d.etapa).nome}: ${kj(d.dh)}`).join('; ') + `; nível atual ${kj(degraus[degraus.length - 1].ate)} kJ/mol.`) +
      ` Linha tracejada: ΔfH medida, ${kj(ciclo.dhf)} kJ/mol.`,
  );
</script>

<section class="bh cartao" data-area="solidos" aria-label={descricao}>
  <div class="sais" role="group" aria-label="Sal">
    {#each IDS as id (id)}
      <button type="button" class="botao opcao" aria-pressed={idSal === id} onclick={() => trocarSal(id)}>{ROTULO[id]}</button>
    {/each}
  </div>

  <div class="corpo">
    <div class="quadro" bind:clientWidth={largura}>
      {#if largura > 0}
        <svg width={largura} height={ALTURA} viewBox={`0 0 ${largura} ${ALTURA}`} role="img" aria-label={descricaoDesenho}>
          <defs>
            <marker id={`${uid}-sobe`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" class="ponta-sobe" />
            </marker>
            <marker id={`${uid}-desce`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" class="ponta-desce" />
            </marker>
          </defs>
          <!-- zero: os elementos no estado padrão -->
          <line x1={M_ESQ} x2={largura - M_DIR} y1={y(0)} y2={y(0)} class="zero" />
          <text x={M_ESQ - 6} y={y(0) + 4} class="eixo" text-anchor="end">0</text>
          <!-- alvo: a ΔfH medida (tracejada desde o início, para prever o último degrau) -->
          <line x1={M_ESQ} x2={largura - M_DIR} y1={y(ciclo.dhf)} y2={y(ciclo.dhf)} class="alvo" />
          <text x={M_ESQ - 6} y={y(ciclo.dhf) + 4} class="eixo" text-anchor="end">{Math.round(ciclo.dhf)}</text>
          <text x={largura - M_DIR} y={y(ciclo.dhf) - 6} class="rotulo-alvo" text-anchor="end">{subscritos(ciclo.formula)}(s): ΔfH medida</text>
          <text x={largura - M_DIR} y={y(0) - 6} class="rotulo-alvo" text-anchor="end">elementos</text>

          {#each degraus as d (d.ordem)}
            {@const x = xColuna(d.coluna)}
            {@const sobe = d.dh > 0}
            {@const ultima = d.coluna === nColunas - 1}<!-- na última coluna o número vai à esquerda da seta, para não sair do quadro no celular -->
            <g class="degrau" class:sobe class:desce={!sobe}>
              <!-- patamar de chegada -->
              <line x1={x - larguraColuna / 2 + 3} x2={x + larguraColuna / 2 - 3} y1={y(d.ate)} y2={y(d.ate)} class="patamar" />
              <!-- ligação horizontal com o patamar anterior -->
              <line x1={x - larguraColuna / 2} x2={x} y1={y(d.de)} y2={y(d.de)} class="ponte" />
              <line x1={x} x2={x} y1={y(d.de)} y2={y(d.ate)} class="seta" marker-end={`url(#${uid}-${sobe ? 'sobe' : 'desce'})`} />
              <text x={ultima ? x - 4 : x + 4} y={posValor(d.de, d.ate)} class="valor" class:calc={d.calculada} text-anchor={ultima ? 'end' : 'start'}>{kj(d.dh, 0)}</text>
              <text x={x} y={y(d.ate) + (sobe ? -6 : 15)} class="numero" text-anchor="middle">{d.ordem}</text>
            </g>
          {/each}
        </svg>
      {/if}
      <p class="nota">Setas para cima custam energia; para baixo, liberam. Números em kJ/mol; o número pequeno em cada patamar é o da etapa.</p>
    </div>

    <div class="lado">
      <div class="etapas" role="group" aria-label="Próxima etapa do ciclo">
        {#each etapasEmBotao as e (e.ordem)}
          {@const p = partes(e.etapa)}
          {@const feita = feitas.includes(e.ordem)}
          <button type="button" class="etapa" class:feita disabled={feita || completo} onclick={() => escolher(e.ordem)}>
            <span class="nome">{p.nome}</span>
            <span class="eq">{p.eq}</span>
          </button>
        {/each}
      </div>
      <p class="mensagem" aria-live="polite">{mensagem}</p>

      {#if degraus.length > 0}
        <ol class="lista">
          {#each degraus as d (d.ordem)}
            <li><span class="eq">{partes(d.etapa).eq}</span> <span class="mono">{kj(d.dh)}{d.calculada ? ' (pelo ciclo)' : ''}</span></li>
          {/each}
        </ol>
      {/if}

      {#if completo}
        <div class="fecho" aria-live="polite">
          <p>Soma das etapas = <span class="mono">{kj(degraus[degraus.length - 1].ate)}</span> kJ/mol = ΔfH de {ciclo.formula}.</p>
          <p>
            Energia de rede (liberada ao formar o sólido a partir dos íons gasosos): <strong class="mono">{ciclo.energiaDeRede.toFixed(0)} kJ/mol</strong>.
          </p>
          {#if ciclo.uCrc !== null && ciclo.uEquivalente !== null}
            <p class="fonte">
              Com a correção de RT do CRC, {ciclo.uEquivalente.toFixed(1).replace('.', ',')} kJ/mol; o CRC tabela {ciclo.uCrc} kJ/mol pelo mesmo ciclo (diferença
              {ciclo.diferenca.toFixed(1).replace('.', ',')}, dentro dos {ciclo.tolerancia} kJ/mol declarados). Fonte: {salJson.fonte}.
            </p>
          {:else}
            <p class="fonte">Todos os valores: {salJson.fonte}.</p>
          {/if}
        </div>
      {/if}

      <div class="acoes">
        <button type="button" class="botao botao-area" onclick={desfazer} disabled={feitas.length === 0}>Desfazer</button>
        <button type="button" class="botao botao-area" onclick={recomecar} disabled={feitas.length === 0}>Recomeçar</button>
      </div>
    </div>
  </div>
</section>

<style>
  .bh {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .sais,
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .opcao {
    min-width: 5.5rem;
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  .quadro {
    min-width: 0;
  }
  .quadro svg {
    display: block;
    overflow: visible;
  }
  .zero {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .alvo {
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 6 5;
  }
  .eixo,
  .valor,
  .numero,
  .rotulo-alvo {
    font-family: var(--fonte-mono);
    font-size: 12px;
    fill: var(--texto);
  }
  .rotulo-alvo {
    font-family: var(--fonte-texto);
    fill: var(--texto-secundario);
  }
  .valor {
    font-weight: 600;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 4px;
  }
  .valor.calc {
    text-decoration: underline;
  }
  .patamar {
    stroke: var(--texto);
    stroke-width: 2.5;
  }
  .ponte {
    stroke: var(--texto-secundario);
    stroke-width: 1;
    stroke-dasharray: 2 3;
  }
  .seta {
    stroke-width: 2.5;
  }
  .sobe .seta {
    stroke: var(--texto);
  }
  .desce .seta {
    stroke: var(--area);
  }
  .ponta-sobe {
    fill: var(--texto);
  }
  .ponta-desce {
    fill: var(--area);
  }
  .degrau {
    animation: surgir 250ms ease-out;
  }
  @keyframes surgir {
    from {
      opacity: 0;
    }
  }
  .nota,
  .fonte {
    margin: var(--espaco-1) 0 0;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .lado {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .etapas {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
    gap: var(--espaco-2);
  }
  .etapa {
    display: grid;
    justify-items: start;
    gap: 2px;
    min-height: var(--altura-toque);
    padding: var(--espaco-2) var(--espaco-3);
    font: inherit;
    text-align: left;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .etapa:hover:not(:disabled) {
    background: var(--area-suave);
  }
  .etapa.feita {
    border-style: dashed;
    color: var(--texto-secundario);
    cursor: default;
  }
  .etapa:disabled:not(.feita) {
    cursor: default;
  }
  .nome {
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
  }
  .eq,
  .mono {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
  }
  .mensagem {
    margin: 0;
    min-height: 3em;
    color: var(--texto-corpo);
  }
  .lista {
    margin: 0;
    padding-left: 1.25rem;
    display: grid;
    gap: 2px;
    color: var(--texto);
  }
  .fecho {
    display: grid;
    gap: var(--espaco-1);
    padding: var(--espaco-3);
    background: var(--area-suave);
    border-radius: var(--raio-sm);
    color: var(--texto);
  }
  .fecho p {
    margin: 0;
  }
  .botao:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .opcao:focus-visible,
  .etapa:focus-visible,
  .acoes .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .degrau {
      animation: none;
    }
  }
</style>
