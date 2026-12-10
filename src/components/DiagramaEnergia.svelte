<script lang="ts">
  // ============================================================
  // DiagramaEnergia.svelte — componente GENÉRICO de diagrama de energia.
  // Usado pelo DiagramaOM (módulo 4) e, depois, pelos módulos 6, 10 e 11.
  //
  // Ele só DESENHA e AVISA: recebe os níveis e a ocupação e, quando o aluno
  // toca numa vaga, chama aoMudar(novaOcupacao). Quem decide se está certo
  // é o modelo de cada módulo (ex.: src/lib/tom.ts). Nada de química aqui.
  //
  // API principal: niveis, ocupacao, aoMudar (+ descricao, obrigatória pela
  // regra de acessibilidade; destaque e alertas são opcionais).
  //
  // Opcionais da biblioteca visual (09/12/2026), todos sem efeito se ausentes:
  //  - aoTocarRotulo(id, elemento): o RÓTULO do nível vira botão (abre o cartão colado ao nível, CartaoItem);
  //  - marcas: etiqueta curta por nível (ex.: { '3σ': 'HOMO' });
  //  - realce: ids de níveis a realçar (ex.: a fórmula da ordem de ligação aponta os ligantes);
  //  - quando a ordem dos níveis muda (mistura s–p), eles DESLIZAM até o novo lugar em 400 ms
  //    (quem pediu menos movimento vê a troca na hora).
  //
  // Teclado: Tab entra no diagrama; ↑ e ↓ trocam de nível; ← e → trocam de
  // vaga no mesmo nível; Espaço ou Enter coloca/troca/tira o elétron
  // (vazia → ↑ → ↓ → vazia).
  // ============================================================
  import { tick } from 'svelte';
  import {
    type NivelDiagrama,
    type Ocupacao,
    type Vaga,
    copiarOcupacao,
    proximaVaga,
    eletronsNoNivel,
  } from '../lib/diagrama-energia';

  interface Local {
    nivel: string;
    orbital: number;
    vaga: number;
  }
  interface Props {
    niveis: NivelDiagrama[];
    ocupacao: Ocupacao;
    aoMudar?: (nova: Ocupacao, onde: Local) => void;
    /** frase que descreve o diagrama para quem usa leitor de tela */
    descricao: string;
    /** vaga a destacar (ex.: o próximo passo do modo guiado) */
    destaque?: Local | null;
    /** ids dos níveis com problema (ganham contorno e a palavra "confira") */
    alertas?: string[];
    /** clicar (ou Enter) no rótulo de um nível: recebe o id e o elemento clicado (para ancorar um cartão) */
    aoTocarRotulo?: (id: string, el: HTMLElement) => void;
    /** etiqueta curta escrita junto do nível (ex.: HOMO, LUMO) */
    marcas?: Record<string, string>;
    /** ids dos níveis em realce (contorno grosso); os outros ficam um pouco apagados */
    realce?: string[] | null;
  }
  let { niveis, ocupacao, aoMudar, descricao, destaque = null, alertas = [], aoTocarRotulo, marcas = {}, realce = null }: Props = $props();

  // ---------- medidas (em px) ----------
  let largura = $state(0); // largura do quadro, medida pelo navegador
  const ALTURA_DA_LINHA = 72; // px por unidade de "energia"
  const MARGEM = 40;
  const VAGA_GRANDE = 44; // toque com o dedo (vagas editáveis)
  const VAGA_PEQUENA = 24; // colunas só de leitura
  const ESPACO = 6;

  // As colunas laterais só aparecem se couberem (tela larga).
  const temLaterais = $derived(niveis.some((n) => (n.coluna ?? 1) !== 1));
  const largo = $derived(largura >= 640);
  const visiveis = $derived(niveis.filter((n) => largo || (n.coluna ?? 1) === 1));
  const escondidos = $derived(niveis.filter((n) => !largo && (n.coluna ?? 1) !== 1));

  const energias = $derived(visiveis.map((n) => n.energia));
  // Lista vazia (tela estreita, antes de medir a largura): Math.min() daria Infinity e a altura do SVG, -Infinity.
  const eMin = $derived(energias.length ? Math.min(...energias) : 0);
  const eMax = $derived(energias.length ? Math.max(...energias) : 0);
  const altura = $derived((eMax - eMin) * ALTURA_DA_LINHA + 2 * MARGEM);
  const y = (e: number) => MARGEM + (eMax - e) * ALTURA_DA_LINHA;
  const xColuna = (c: number) => (c === 0 ? largura * 0.12 : c === 2 ? largura * 0.88 : (largo ? largura / 2 : 20 + largura * 0.38)); // estreito: mais à esquerda, para caber o rótulo
  const tamVaga = (n: NivelDiagrama) => (n.editavel === false ? VAGA_PEQUENA : VAGA_GRANDE);
  const larguraGrupo = (n: NivelDiagrama) => n.degenerescencia * 2 * tamVaga(n) + (n.degenerescencia - 1) * ESPACO;

  // linhas tracejadas de correlação (do orbital lateral ao nível do centro)
  const linhas = $derived.by(() => {
    if (!largo) return [];
    const out: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (const a of visiveis) {
      for (const id of a.ligadoA ?? []) {
        const b = visiveis.find((n) => n.id === id);
        if (!b) continue;
        const ca = a.coluna ?? 1;
        const lado = ca === 0 ? 1 : -1; // a esquerda liga pela direita do grupo, e vice-versa
        out.push({
          x1: xColuna(ca) + (lado * larguraGrupo(a)) / 2,
          y1: y(a.energia),
          x2: xColuna(b.coluna ?? 1) - (lado * larguraGrupo(b)) / 2,
          y2: y(b.energia),
        });
      }
    }
    return out;
  });

  // ---------- texto para cada vaga ----------
  const seta = (v: Vaga | undefined) => (v === 1 ? '↑' : v === -1 ? '↓' : '');
  const nomeVaga = (v: Vaga | undefined) => (v === 1 ? 'elétron com spin para cima' : v === -1 ? 'elétron com spin para baixo' : 'vazia');
  const rotuloVaga = (n: NivelDiagrama, k: number, v: number) =>
    `${n.rotulo}${n.nota ? ` (${n.nota})` : ''}${n.degenerescencia > 1 ? `, orbital ${k + 1} de ${n.degenerescencia}` : ''}, vaga ${v + 1}: ${nomeVaga(ocupacao[n.id]?.[k]?.[v])}`;
  const resumoNivel = (n: NivelDiagrama) =>
    (ocupacao[n.id] ?? []).map((o) => o.map(seta).join('') || '·').join(' ');

  // ---------- mudar uma vaga ----------
  function tocar(n: NivelDiagrama, k: number, v: number) {
    if (!aoMudar || n.editavel === false) return;
    const nova = copiarOcupacao(ocupacao);
    if (!nova[n.id]) nova[n.id] = Array.from({ length: n.degenerescencia }, () => [0, 0]);
    nova[n.id][k][v] = proximaVaga(nova[n.id][k][v] ?? 0);
    foco = { nivel: n.id, orbital: k, vaga: v };
    aoMudar(nova, { nivel: n.id, orbital: k, vaga: v });
  }

  // ---------- teclado: um só ponto de parada no Tab ("tabindex móvel") ----------
  // ---------- rótulos-botão: UMA parada no Tab (tabindex móvel) ----------
  // Com 8 ou 10 níveis, cada rótulo como parada própria obrigava a 10 Tabs para atravessar o diagrama (revisão do
  // módulo 4, achado 18). Agora só um rótulo fica no Tab; ↑ ↓ andam entre eles (de baixo para cima em energia), Home/End
  // vão aos extremos. Mesmo padrão das vagas e da grade de diatômicas.
  const rotulosClicaveis = $derived(visiveis.filter((n) => (n.coluna ?? 1) === 1).sort((a, b) => a.energia - b.energia));
  let focoRotulo = $state<string | null>(null);
  const rotuloComTab = $derived(
    focoRotulo && rotulosClicaveis.some((n) => n.id === focoRotulo) ? focoRotulo : (rotulosClicaveis[0]?.id ?? null),
  );
  // (usa o `quadro` declarado abaixo: o mesmo div que contém vagas e rótulos)
  function teclaRotulo(e: KeyboardEvent, id: string) {
    const i = rotulosClicaveis.findIndex((n) => n.id === id);
    let j: number | null = null;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') j = Math.min(rotulosClicaveis.length - 1, i + 1);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') j = Math.max(0, i - 1);
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = rotulosClicaveis.length - 1;
    if (j === null) return;
    e.preventDefault();
    focoRotulo = rotulosClicaveis[j]!.id;
    quadro?.querySelector<HTMLButtonElement>(`[data-rotulo="${CSS.escape(focoRotulo)}"]`)?.focus();
  }

  const editaveis = $derived(visiveis.filter((n) => n.editavel !== false).sort((a, b) => a.energia - b.energia));
  let foco = $state<Local | null>(null);
  const focoAtual = $derived(
    foco && editaveis.some((n) => n.id === foco!.nivel) ? foco : editaveis[0] ? { nivel: editaveis[0].id, orbital: 0, vaga: 0 } : null,
  );
  const ehFoco = (n: NivelDiagrama, k: number, v: number) => focoAtual?.nivel === n.id && focoAtual.orbital === k && focoAtual.vaga === v;
  let quadro: HTMLDivElement;

  async function mover(para: Local) {
    foco = para;
    await tick();
    quadro?.querySelector<HTMLButtonElement>(`[data-nivel="${CSS.escape(para.nivel)}"][data-orbital="${para.orbital}"][data-vaga="${para.vaga}"]`)?.focus();
  }
  function tecla(e: KeyboardEvent, n: NivelDiagrama, k: number, v: number) {
    const i = editaveis.findIndex((x) => x.id === n.id);
    const indiceVaga = k * 2 + v; // posição da vaga dentro do nível, da esquerda para a direita
    const irPara = (alvo: NivelDiagrama, pos: number) => {
      const p = Math.max(0, Math.min(pos, alvo.degenerescencia * 2 - 1));
      mover({ nivel: alvo.id, orbital: Math.floor(p / 2), vaga: p % 2 });
    };
    if (e.key === 'ArrowUp' && i < editaveis.length - 1) irPara(editaveis[i + 1], indiceVaga);
    else if (e.key === 'ArrowDown' && i > 0) irPara(editaveis[i - 1], indiceVaga);
    else if (e.key === 'ArrowRight') irPara(n, indiceVaga + 1);
    else if (e.key === 'ArrowLeft') irPara(n, indiceVaga - 1);
    else if (e.key === 'Home') irPara(editaveis[0], 0);
    else if (e.key === 'End') irPara(editaveis[editaveis.length - 1], 0);
    else return;
    e.preventDefault();
  }
</script>

<div class="diagrama-energia" role="group" aria-label={descricao} bind:clientWidth={largura}>
  {#if escondidos.length}
    <!-- tela estreita: as colunas laterais viram uma linha de texto -->
    <p class="legenda laterais">
      {#each escondidos as n, i}{i ? ' · ' : ''}<span class="mono">{n.rotulo}</span>{n.nota ? ` (${n.nota})` : ''}: {resumoNivel(n)}{/each}
    </p>
  {/if}

  <div class="quadro" bind:this={quadro} style:height={`${altura}px`}>
    {#if largura > 0}
      <svg class="fundo" width={largura} height={altura} aria-hidden="true">
        <!-- eixo de energia -->
        <line x1="10" y1={altura - 12} x2="10" y2="14" class="eixo" />
        <path d={`M4 22 L10 10 L16 22`} class="eixo" fill="none" />
        <text x="18" y="20" class="texto-eixo">energia</text>
        {#each linhas as l}
          <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} class="correlacao" />
        {/each}
      </svg>

      {#each visiveis as n (n.id)}
        {@const col = n.coluna ?? 1}
        {@const alerta = alertas.includes(n.id)}
        <div
          class="nivel"
          class:lateral={col !== 1}
          class:alerta
          class:realcado={realce?.includes(n.id)}
          class:apagado={realce !== null && realce.length > 0 && !realce.includes(n.id) && col === 1}
          data-classe={n.classe ?? 'neutro'}
          style:left={`${xColuna(col)}px`}
          style:top={`${y(n.energia)}px`}
          style:--vaga={`${tamVaga(n)}px`}
        >
          <div class="orbitais" style:gap={`${ESPACO}px`}>
            {#each Array(n.degenerescencia) as _, k}
              <div class="caixa">
                {#each [0, 1] as v}
                  {#if n.editavel === false || !aoMudar}
                    <span class="vaga" aria-hidden="true">{seta(ocupacao[n.id]?.[k]?.[v])}</span>
                  {:else}
                    <button
                      type="button"
                      class="vaga"
                      class:destaque={destaque?.nivel === n.id && destaque.orbital === k && destaque.vaga === v}
                      data-nivel={n.id}
                      data-orbital={k}
                      data-vaga={v}
                      tabindex={ehFoco(n, k, v) ? 0 : -1}
                      aria-label={rotuloVaga(n, k, v)}
                      onclick={() => tocar(n, k, v)}
                      onkeydown={(e) => tecla(e, n, k, v)}
                    >{seta(ocupacao[n.id]?.[k]?.[v])}</button>
                  {/if}
                {/each}
              </div>
            {/each}
          </div>
          {#if aoTocarRotulo && col === 1}
            <!-- rótulo clicável: abre o cartão do nível (quem desenha o cartão é o componente que usa este) -->
            <button
              type="button"
              class="rotulo-nivel botao-rotulo"
              data-rotulo={n.id}
              tabindex={rotuloComTab === n.id ? 0 : -1}
              aria-haspopup="dialog"
              aria-label={`${n.rotulo}${n.nota ? `, ${n.nota}` : ''}${marcas[n.id] ? `, ${marcas[n.id]}` : ''}: o que é este orbital. Setas para cima e para baixo trocam de orbital.`}
              onclick={(e) => aoTocarRotulo(n.id, e.currentTarget)}
              onkeydown={(e) => teclaRotulo(e, n.id)}
              onfocus={() => (focoRotulo = n.id)}
            >
              <span class="mono">{n.rotulo}{#if marcas[n.id]}<span class="marca">{marcas[n.id]}</span>{/if}</span>
              {#if n.nota}<span class="nota">{n.nota}</span>{/if}
              {#if alerta}<span class="confira">confira</span>{/if}
            </button>
          {:else}
            <span class="rotulo-nivel" class:abaixo={col !== 1}>
              <span class="mono">{n.rotulo}{#if marcas[n.id]}<span class="marca">{marcas[n.id]}</span>{/if}</span>
              {#if n.nota}<span class="nota">{n.nota}</span>{/if}
              {#if alerta}<span class="confira">confira</span>{/if}
            </span>
          {/if}
        </div>
      {/each}
    {/if}
  </div>

  <!-- para o leitor de tela: o estado inteiro, em texto -->
  <ul class="so-leitor">
    {#each [...niveis].sort((a, b) => b.energia - a.energia) as n}
      <li>{n.rotulo}{n.nota ? `, ${n.nota}` : ''}{marcas[n.id] ? ` (${marcas[n.id]})` : ''}: {eletronsNoNivel(ocupacao[n.id])} elétron(s) {resumoNivel(n)}</li>
    {/each}
  </ul>
</div>

<style>
  .diagrama-energia {
    display: grid;
    gap: var(--espaco-2);
    width: 100%;
  }
  .laterais {
    margin: 0;
  }
  .quadro {
    position: relative;
    width: 100%;
  }
  .fundo {
    position: absolute;
    inset: 0;
    overflow: visible;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .texto-eixo {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: var(--tamanho-legenda);
  }
  .correlacao {
    stroke: var(--texto-secundario);
    stroke-width: 1;
    stroke-dasharray: 4 4;
  }
  .nivel {
    position: absolute;
    transform: translate(-50%, -50%);
  }
  /* a troca de ordem (mistura s–p) desliza; com "reduzir movimento" a troca é imediata */
  @media (prefers-reduced-motion: no-preference) {
    .nivel {
      transition: top 400ms ease;
    }
  }
  .realcado .caixa {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: var(--contorno-foco);
  }
  /* só a caixa apaga: o rótulo continua opaco (com fundo), para as linhas de correlação não o atravessarem */
  .apagado .caixa {
    opacity: 0.4;
  }
  .orbitais {
    display: flex;
  }
  .caixa {
    display: flex;
    border: var(--contorno-foco) solid var(--texto);
    border-radius: var(--raio-sm);
    overflow: hidden;
    background: var(--superficie);
  }
  /* o tipo do nível muda o traço da caixa (e o texto ao lado diz o tipo: a cor nunca é a única pista) */
  [data-classe='ligante'] .caixa {
    background: var(--destaque-suave);
  }
  [data-classe='antiligante'] .caixa {
    border-style: dashed;
  }
  [data-classe='nao-ligante'] .caixa {
    border-style: dotted;
  }
  [data-classe='atomico'] .caixa {
    border-color: var(--texto-secundario);
    border-width: var(--borda-fina);
  }
  .alerta .caixa {
    outline: var(--contorno-foco) solid var(--erro);
    outline-offset: var(--contorno-foco);
  }
  .vaga {
    display: grid;
    place-items: center;
    width: var(--vaga);
    height: var(--vaga);
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--texto);
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-h3);
    line-height: 1;
  }
  .lateral .vaga {
    font-size: var(--tamanho-legenda);
  }
  button.vaga {
    cursor: pointer;
  }
  button.vaga:hover {
    background: var(--destaque-suave);
  }
  .vaga + .vaga {
    border-left: var(--borda-fina) solid var(--borda);
  }
  .vaga:focus-visible {
    outline-offset: calc(-1 * var(--contorno-foco));
  }
  /* modo guiado: a vaga do próximo passo pisca devagar (quem pediu menos movimento vê só o contorno) */
  .vaga.destaque {
    box-shadow: inset 0 0 0 var(--contorno-foco) var(--destaque);
    animation: pulso 1.6s ease-in-out infinite;
  }
  @keyframes pulso {
    50% {
      background: var(--destaque-suave);
    }
  }
  .rotulo-nivel {
    position: absolute;
    left: calc(100% + var(--espaco-2));
    top: 50%;
    transform: translateY(-50%);
    display: grid;
    white-space: nowrap;
    line-height: 1.1;
    /* fundo da superfície: as linhas de correlação passam POR TRÁS do rótulo */
    padding: 0 var(--espaco-1);
    background: var(--superficie);
  }
  .rotulo-nivel.abaixo {
    left: 50%;
    top: calc(100% + var(--espaco-1));
    transform: translateX(-50%);
    text-align: center;
  }
  .rotulo-nivel .mono {
    color: var(--texto);
  }
  /* o rótulo-botão parece o rótulo de sempre, com sublinhado pontilhado (é clicável) e área de toque maior */
  .botao-rotulo {
    min-height: var(--altura-toque);
    align-content: center;
    border: 0;
    border-radius: var(--raio-sm);
    font: inherit;
    text-align: left;
    color: inherit;
    cursor: pointer;
  }
  .botao-rotulo .mono {
    text-decoration: underline dotted;
    text-underline-offset: 3px;
  }
  .botao-rotulo:hover {
    background: var(--destaque-suave);
  }
  .marca {
    margin-left: var(--espaco-1);
    padding: 0 var(--espaco-1);
    border-radius: var(--raio-pilula);
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    font-family: var(--fonte-texto);
    font-size: var(--tamanho-legenda);
    font-weight: 600;
  }
  .lateral .rotulo-nivel .mono {
    font-size: var(--tamanho-legenda);
  }
  .nota {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .confira {
    font-size: var(--tamanho-legenda);
    font-weight: 600;
    color: var(--erro);
  }
</style>
