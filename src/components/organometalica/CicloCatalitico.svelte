<script lang="ts">
  // ============================================================
  // CicloCatalitico.svelte — âncora do módulo 14b: um ciclo catalítico desenhado como ANEL.
  //
  // Cada círculo é uma espécie do metal; cada seta, uma etapa elementar. As etapas de ativação do precatalisador
  // (antes do anel) ficam numa coluna à esquerda. O aluno percorre o ciclo uma etapa por vez e, ANTES de ver a
  // etapa, prevê o tipo (adição oxidativa, inserção migratória, eliminação redutiva...). Depois vê a espécie nova
  // com a contagem de elétrons (CE), o estado de oxidação (EO) e o número de coordenação (NC).
  //
  // Química fora da tela: nós, setas e conferência vêm de `percursoDoCiclo` (src/lib/organometalica.ts), que aplica
  // o Δ de cada tipo (`etapa`, Miessler p. 535, 540, 544, 547) ao passo anterior. A conta linha a linha do cartão vem
  // de `contaDoPasso` (método A, Tab. 13.1, p. 473–474). Método iônico (A) nos ciclos: é ele que dá o EO.
  // Marcas na tela: "livro" quando a caixa 16e⁻/18e⁻ está desenhada no livro; "calculado" para o resto (o livro
  // nunca rotula EO nem NC nos ciclos). Wacker: só os passos 0–3 têm números; o passo 4 é esquema. Metátese e
  // Ziegler–Natta: qualitativos, "não conferido pelo modelo".
  //
  // Teclado: os ciclos são um grupo de opções (← →); os tipos previstos são botões; as espécies já visitadas são
  // botões no desenho (Tab, Enter abre o cartão colado, Esc fecha); ← e → sobre o desenho voltam/avançam.
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    CICLOS,
    SIGLA_DO_TIPO,
    TIPOS_DE_ETAPA,
    contaDoPasso,
    formulaLegivel,
    percursoDoCiclo,
    romano,
    sinal,
    type NoDoCiclo,
    type TransicaoDoCiclo,
  } from '../../lib/organometalica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  // ordem e nomes curtos dos ciclos no seletor (os nomes longos vêm do JSON)
  const OPCOES: { id: string; curto: string }[] = [
    { id: 'wilkinson_Rh', curto: 'Wilkinson' },
    { id: 'monsanto_Rh', curto: 'Monsanto' },
    { id: 'hidroformilacao_Co', curto: 'Hidroformilação' },
    { id: 'deuteracao_Ta', curto: 'Deuteração (Ta)' },
    { id: 'wacker_Pd', curto: 'Wacker' },
    { id: 'metatese_Chauvin', curto: 'Metátese' },
    { id: 'ziegler_natta_Cossee', curto: 'Ziegler–Natta' },
  ];

  let cicloId = $state('wilkinson_Rh');
  const c = $derived(CICLOS.find((x) => x.id === cicloId)!);
  const perc = $derived(percursoDoCiclo(c));
  /** quantas etapas já foram percorridas */
  let k = $state(0);
  /** retorno da última previsão (null = a etapa foi mostrada sem prever) */
  let previsao = $state<{ escolhido: string; certo: boolean } | null>(null);

  const total = $derived(perc.transicoes.length);
  const atual = $derived(k === 0 ? perc.nos[0].chave : perc.transicoes[k - 1].para);
  const noAtual = $derived(perc.nos.find((n) => n.chave === atual)!);
  const ultima = $derived<TransicaoDoCiclo | null>(k > 0 ? perc.transicoes[k - 1] : null);
  const pendente = $derived<TransicaoDoCiclo | null>(k < total ? perc.transicoes[k] : null);
  /** a próxima etapa pode ser prevista? (tipo com Δ no modelo) */
  const podePrever = $derived(!!pendente && pendente.verificavel);
  const visitados = $derived(new Set([perc.nos[0].chave, ...perc.transicoes.slice(0, k).map((t) => t.para)]));
  const qualitativo = $derived(perc.nos.every((n) => n.estado === null || n.detalhe));

  function escolherCiclo(id: string) {
    cicloId = id;
    k = 0;
    previsao = null;
    cartao?.fechar();
  }
  function teclaCiclo(ev: KeyboardEvent) {
    const i = OPCOES.findIndex((o) => o.id === cicloId);
    let j = i;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') j = (i + 1) % OPCOES.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') j = (i - 1 + OPCOES.length) % OPCOES.length;
    else return;
    ev.preventDefault();
    escolherCiclo(OPCOES[j].id);
    (ev.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('[role="radio"]')[j]?.focus();
  }

  function prever(tipo: string) {
    if (!pendente) return;
    previsao = { escolhido: tipo, certo: tipo === pendente.tipo };
    k += 1;
  }
  function avancar() {
    if (!pendente) return;
    previsao = null;
    k += 1;
  }
  function voltar() {
    if (k === 0) return;
    k -= 1;
    previsao = null;
  }
  function recomecar() {
    k = 0;
    previsao = null;
  }
  function teclaDesenho(ev: KeyboardEvent) {
    if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      voltar();
    } else if (ev.key === 'ArrowRight' && pendente && !podePrever) {
      ev.preventDefault();
      avancar();
    }
  }

  // ---------------------------------------------------------------- geometria do desenho (viewBox 420 × 340)
  const CX = 262;
  const CY = 172;
  const R = 118;
  const RN = 25; // raio do nó
  const entrada = $derived(perc.nos.filter((n) => !n.noAnel));
  const anel = $derived(perc.nos.filter((n) => n.noAnel));
  const angulo = (i: number, m: number) => -Math.PI / 2 + (2 * Math.PI * i) / m;
  const pos = $derived.by(() => {
    const p = new Map<string, { x: number; y: number; a?: number }>();
    const passo = entrada.length > 1 ? Math.min(78, 240 / (entrada.length - 1)) : 0;
    entrada.forEach((n, i) => p.set(n.chave, { x: 46, y: 60 + i * passo }));
    anel.forEach((n, i) => {
      const a = angulo(i, anel.length);
      p.set(n.chave, { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a), a });
    });
    return p;
  });

  /** Caminho de uma seta: arco do anel entre dois nós do anel; reta nos demais casos. */
  function caminho(t: TransicaoDoCiclo): { d: string; lx: number; ly: number } {
    const a = pos.get(t.de)!;
    const b = pos.get(t.para)!;
    if (a.a !== undefined && b.a !== undefined) {
      const folga = Math.asin((RN + 5) / R);
      let a1 = a.a + folga;
      let a2 = b.a - folga;
      if (a2 <= a1) a2 += 2 * Math.PI; // arco sempre no sentido horário
      const p1 = { x: CX + R * Math.cos(a1), y: CY + R * Math.sin(a1) };
      const p2 = { x: CX + R * Math.cos(a2), y: CY + R * Math.sin(a2) };
      const grande = a2 - a1 > Math.PI ? 1 : 0;
      const am = (a1 + a2) / 2;
      return {
        d: `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${R} ${R} 0 ${grande} 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
        lx: CX + (R + 21) * Math.cos(am),
        ly: CY + (R + 21) * Math.sin(am),
      };
    }
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;
    const x1 = a.x + ux * (RN + 3);
    const y1 = a.y + uy * (RN + 3);
    const x2 = b.x - ux * (RN + 6);
    const y2 = b.y - uy * (RN + 6);
    // rótulo ao lado do meio da reta (perpendicular)
    return { d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`, lx: (x1 + x2) / 2 + uy * 16, ly: (y1 + y2) / 2 - ux * 16 };
  }

  const nomeDoTipo = (tipo: string | null) => {
    if (!tipo) return 'etapa sem nome no livro';
    return TIPOS_DE_ETAPA.find((t) => t.tipo === tipo)?.nome ?? NOMES_FORA[tipo] ?? tipo;
  };
  // tipos sem Δ no modelo: nomes para a tela (os de metátese são rótulos nossos, ver o JSON)
  const NOMES_FORA: Record<string, string> = {
    substituicao_de_ligante: 'substituição de ligante',
    ataque_de_H2O_ao_etileno_coordenado: 'ataque da água ao etileno coordenado',
    nao_nomeado_no_livro: 'etapa não nomeada no livro (mais complexa que o esquema)',
    cicloadicao_2_2: 'formação do metalociclobutano',
    retro_cicloadicao_2_2: 'abertura do metalociclobutano',
  };
  const sigla = (t: TransicaoDoCiclo) => (t.tipo && SIGLA_DO_TIPO[t.tipo]) || (t.tipo === null ? '…' : '·');
  const marca = (doLivro: boolean) => (doLivro ? 'livro' : 'calculado');
  const delta = (v: number) => (v === 0 ? '0' : sinal(v));

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<NoDoCiclo | null>(null);
  function abrirNo(ev: Event, n: NoDoCiclo) {
    sel = n;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
  function teclaNo(ev: KeyboardEvent, n: NoDoCiclo) {
    teclaDesenho(ev); // ← e → voltam e avançam com o foco num nó
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrirNo(ev, n);
    }
  }
  const rotuloNo = (n: NoDoCiclo) =>
    `Espécie ${n.chave === 'R' ? 'do retorno' : n.chave}: ${n.especie}` +
    (n.estado ? `, ${n.estado.CE} elétrons, estado de oxidação ${sinal(n.estado.EO)}, NC ${n.estado.NC}` : ', sem números no livro') +
    (n.chave === atual ? ' (espécie atual)' : '');
</script>

<section class="ciclo cartao" data-area="elementos" aria-label={descricao}>
  <div class="seletor" role="radiogroup" aria-label="Ciclo catalítico">
    {#each OPCOES as o}
      <button
        type="button"
        role="radio"
        aria-checked={cicloId === o.id}
        tabindex={cicloId === o.id ? 0 : -1}
        onclick={() => escolherCiclo(o.id)}
        onkeydown={teclaCiclo}>{o.curto}</button
      >
    {/each}
  </div>
  <p class="sec global"><strong>{c.nome}.</strong> {formulaLegivel(c.reacao_global)}</p>

  <div class="corpo">
    <div class="desenho">
      <svg viewBox="0 0 420 340" role="group" aria-label={`Ciclo ${c.nome}: ${k} de ${total} etapas percorridas; espécie atual ${noAtual.especie}`}>
        <defs>
          <marker id="ponta-ciclo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" class="ponta" />
          </marker>
        </defs>
        {#if entrada.length > 0}
          <text x="46" y="22" class="rot-sec" text-anchor="middle">ativação</text>
        {/if}
        <circle cx={CX} cy={CY} r={R} class="trilho" />

        {#each perc.transicoes as t, i (i)}
          {@const g = caminho(t)}
          {@const feita = i < k}
          {@const proxima = i === k}
          <path
            d={g.d}
            class="seta"
            class:feita
            class:proxima
            class:fora={!t.verificavel || t.situacao === 'sem_numeros'}
            marker-end="url(#ponta-ciclo)"
          />
          {#if feita}
            <text x={g.lx} y={g.ly + 4} class="sigla" text-anchor="middle">{sigla(t)}</text>
          {:else if proxima}
            <text x={g.lx} y={g.ly + 4} class="sigla proxima" text-anchor="middle">?</text>
          {/if}
        {/each}

        {#each perc.nos as n (n.chave)}
          {@const p = pos.get(n.chave)!}
          {@const vis = visitados.has(n.chave)}
          {@const agora = n.chave === atual}
          {#if vis}
            <g
              class="no"
              class:agora
              role="button"
              tabindex="0"
              aria-label={rotuloNo(n)}
              transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
              onclick={(e) => abrirNo(e, n)}
              onkeydown={(e) => teclaNo(e, n)}
            >
              {#if agora}<circle r={RN + 5} class="anel-agora" />{/if}
              <circle r={RN} class="disco" />
              {#if n.estado}
                <text y="-2" class="ce" text-anchor="middle">{n.estado.CE}</text>
                <text y="12" class="ce-un" text-anchor="middle">e⁻</text>
              {:else}
                <text y="5" class="ce-un" text-anchor="middle">{n.detalhe ? 'Pd(0)' : 'sem nº'}</text>
              {/if}
              <text x={-RN + 2} y={-RN + 4} class="num" text-anchor="middle">{n.chave}</text>
            </g>
          {:else}
            <g class="no oculto" transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`} aria-hidden="true">
              <circle r={RN} class="disco" />
              <text y="5" class="ce-un" text-anchor="middle">?</text>
            </g>
          {/if}
        {/each}
      </svg>
      <p class="sec legenda-des">Dentro do círculo: elétrons de valência do metal. Dupla moldura: espécie atual. Tracejado: etapa fora do modelo.</p>
    </div>

    <div class="painel">
      <div class="especie" aria-live="polite">
        <span class="sec">Espécie {noAtual.chave === 'R' ? 'do retorno' : noAtual.chave}{noAtual.noAnel ? '' : ' (ativação)'}</span>
        <strong class="formula">{formulaLegivel(noAtual.especie)}</strong>
        {#if noAtual.estado}
          <dl class="fichas">
            <div><dt>elétrons</dt><dd>{noAtual.estado.CE} e⁻</dd><dd class="marca" class:livro={noAtual.CE_do_livro}>{marca(noAtual.CE_do_livro)}</dd></div>
            <div><dt>EO do metal</dt><dd>{romano(noAtual.estado.EO)}</dd><dd class="marca">calculado</dd></div>
            <div><dt>NC</dt><dd>{noAtual.estado.NC}</dd><dd class="marca">calculado</dd></div>
          </dl>
        {:else}
          <p class="sec">{noAtual.detalhe ? 'Passo esquemático: o livro diz que é mais complexo; sem NC nem contagem.' : 'O livro não dá NC, EO nem contagem para este ciclo: não conferido pelo modelo.'}</p>
        {/if}
      </div>

      <div class="ultima" aria-live="polite">
        {#if ultima}
          {#if previsao}
            <p class:certo={previsao.certo} class="retorno">
              {previsao.certo ? '✓ Previsão certa:' : `✗ Você previu ${nomeDoTipo(previsao.escolhido)}; foi`}
              <strong>{nomeDoTipo(ultima.tipo)}</strong>.
            </p>
          {:else}
            <p class="retorno">Etapa: <strong>{nomeDoTipo(ultima.tipo)}</strong>.</p>
          {/if}
          {#if ultima.situacao === 'confere' && ultima.previsto}
            {@const t = TIPOS_DE_ETAPA.find((x) => x.tipo === ultima.tipo)!}
            <p class="sec">Δ: NC {delta(t.d_NC)} · EO {delta(t.d_EO)} · elétrons {delta(t.d_CE)}. Confere com o modelo.</p>
          {:else if ultima.situacao === 'sem_numeros'}
            <p class="sec">Tipo do livro, mas sem números: não conferido pelo modelo.</p>
          {:else if ultima.situacao === 'fora_do_modelo'}
            <p class="sec">Sem Δ no modelo: não conferido pelo modelo.</p>
          {:else if ultima.situacao === 'nao_confere'}
            <p class="sec">Não confere com o modelo (avise pelo rodapé).</p>
          {/if}
          {#if ultima.produto}<p class="sec">Sai {formulaLegivel(ultima.produto)}.</p>{/if}
        {:else}
          <p class="sec">Comece pela primeira etapa: preveja o tipo antes de ver.</p>
        {/if}
        {#if k === total}
          <p class="retorno"><strong>Volta completa:</strong> o metal está pronto para outra volta.</p>
        {/if}
      </div>

      <div class="prever" role="group" aria-label="Prever o tipo da próxima etapa">
        <span class="sec">{podePrever ? 'Qual é a próxima etapa?' : pendente ? 'Esta etapa não tem tipo previsível no modelo.' : 'Fim da volta.'}</span>
        <div class="tipos">
          {#each TIPOS_DE_ETAPA as t}
            <button type="button" class="tipo" disabled={!podePrever} onclick={() => prever(t.tipo)}>
              <span class="mono">{SIGLA_DO_TIPO[t.tipo]}</span>
              {t.nome.replace(/ \(.*\)$/, '')}
            </button>
          {/each}
        </div>
      </div>

      <div class="acoes">
        <button type="button" onclick={voltar} disabled={k === 0}>← Voltar</button>
        <button type="button" onclick={avancar} disabled={!pendente}>{podePrever ? 'Mostrar sem prever' : 'Avançar →'}</button>
        <button type="button" onclick={recomecar} disabled={k === 0}>Recomeçar</button>
        <span class="sec contador mono">{k}/{total}</span>
      </div>
    </div>
  </div>
  <p class="sec">
    {qualitativo ? 'Ciclo qualitativo: não conferido pelo modelo. ' : 'Método iônico (A). "livro": caixa de elétrons desenhada no livro; "calculado": obtido aqui. '}Fonte: {c.fonte}.
  </p>

  <CartaoItem bind:this={cartao} rotulo={sel ? `Espécie: ${sel.especie}` : 'Espécie'} titulo={sel ? formulaLegivel(sel.especie) : ''}>
    {#if sel}
      {@const conta = sel.estado ? contaDoPasso(c.id, sel.chave) : null}
      <p class="sec">No livro: {formulaLegivel(sel.rotulo_livro)}</p>
      {#if sel.estado}
        <p>
          <strong class="mono">{sel.estado.CE} e⁻</strong> ({marca(sel.CE_do_livro)}) · EO <strong class="mono">{sinal(sel.estado.EO)}</strong>
          (calculado) · NC <strong class="mono">{sel.estado.NC}</strong> (calculado)
        </p>
        {#if conta}
          <ul class="conta">
            {#each conta.parcelas as p}<li><span>{p.rotulo}</span><span class="mono">{p.valor}</span></li>{/each}
            <li class="soma"><span>total (método A)</span><span class="mono">{conta.total}</span></li>
          </ul>
          {#if conta.aproximacao}<p class="sec">Na conta: {conta.aproximacao}.</p>{/if}
        {:else}
          <p class="sec">Tem ligante fora da Tab. 13.1 (acila ou fenila): o número de coordenação e o estado de oxidação vêm do Δ da etapa anterior (conta nossa); os elétrons marcados "livro" são os da figura do livro.</p>
        {/if}
        {#if c.id === 'deuteracao_Ta'}<p class="sec">NC: cada Cp ocupa 3 sítios (convenção da p. 512).</p>{/if}
      {:else}
        <p class="sec">Sem números: não conferido pelo modelo.</p>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .ciclo {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .seletor {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .seletor button,
  .acoes button {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .seletor button {
    min-width: 7.5rem;
  }
  .seletor button[aria-checked='true'] {
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--area);
  }
  .corpo {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: var(--espaco-4);
    align-items: start;
  }
  @media (max-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .desenho,
  .painel {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  svg {
    width: 100%;
    height: auto;
    max-width: 34rem;
  }
  .trilho {
    fill: none;
    stroke: var(--borda);
    stroke-width: 1;
  }
  .seta {
    fill: none;
    stroke: var(--borda);
    stroke-width: 2;
  }
  .seta.feita {
    stroke: var(--area);
    stroke-width: 2.5;
  }
  .seta.proxima {
    stroke: var(--texto);
    stroke-dasharray: 2 4;
  }
  .seta.fora {
    stroke-dasharray: 6 4;
  }
  .ponta {
    fill: var(--texto-secundario);
  }
  .sigla {
    font-family: var(--fonte-mono);
    font-size: 13px;
    font-weight: 700;
    fill: var(--texto);
  }
  .sigla.proxima {
    fill: var(--texto-secundario);
  }
  .rot-sec {
    font-size: 12px;
    fill: var(--texto-secundario);
  }
  .no .disco {
    fill: var(--superficie);
    stroke: var(--area);
    stroke-width: 2;
  }
  .no.oculto .disco {
    stroke: var(--borda);
    stroke-dasharray: 3 3;
  }
  .no.agora .disco {
    fill: var(--area-suave);
    stroke-width: 3;
  }
  .anel-agora {
    fill: none;
    stroke: var(--area);
    stroke-width: 2;
  }
  .no[role='button'] {
    cursor: pointer;
  }
  .no:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .ce {
    font-family: var(--fonte-mono);
    font-size: 16px;
    font-weight: 700;
    fill: var(--texto);
  }
  .ce-un {
    font-size: 12px;
    fill: var(--texto-secundario);
  }
  .num {
    font-family: var(--fonte-mono);
    font-size: 12px;
    font-weight: 700;
    fill: var(--texto);
  }
  .especie {
    display: grid;
    gap: var(--espaco-1);
    padding: var(--espaco-3);
    background: var(--fundo);
    border-radius: var(--raio-sm);
    min-height: 9.5rem; /* reserva de espaço: os controles abaixo não pulam */
  }
  .formula {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-corpo);
    overflow-wrap: anywhere;
  }
  .fichas {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--espaco-2);
    margin: 0;
  }
  .fichas div {
    display: grid;
    gap: 2px;
  }
  .fichas dt {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .fichas dd {
    margin: 0;
    font-family: var(--fonte-mono);
    font-weight: 700;
  }
  .fichas dd.marca {
    font-family: var(--fonte-texto);
    font-weight: 400;
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .fichas dd.marca.livro {
    color: var(--area);
    font-weight: 700;
  }
  .ultima {
    display: grid;
    gap: var(--espaco-1);
    min-height: 4.5rem;
  }
  .retorno {
    margin: 0;
    font-size: var(--tamanho-rotulo);
  }
  .prever {
    display: grid;
    gap: var(--espaco-1);
  }
  .tipos {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 10.5rem), 1fr));
    gap: var(--espaco-1);
  }
  .tipo {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
    min-height: var(--altura-toque);
    min-width: 0;
    padding: var(--espaco-1) var(--espaco-2);
    font: inherit;
    font-size: var(--tamanho-legenda);
    text-align: left;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .tipo .mono {
    flex: none;
    min-width: 2.6rem;
    font-weight: 700;
    color: var(--area);
  }
  .tipo:hover:not(:disabled) {
    border-color: var(--area);
  }
  button:disabled {
    cursor: default;
    opacity: 0.55;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .acoes button {
    min-width: 7rem;
  }
  .contador {
    margin-left: auto;
  }
  .seletor button:focus-visible,
  .acoes button:focus-visible,
  .tipo:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .conta {
    display: grid;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .conta li {
    display: flex;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .conta .soma {
    border-top: var(--borda-fina) solid var(--borda);
    font-weight: 700;
  }
  @media (prefers-reduced-motion: no-preference) {
    .seta,
    .no .disco {
      transition:
        stroke 0.2s,
        fill 0.2s;
    }
  }
</style>
