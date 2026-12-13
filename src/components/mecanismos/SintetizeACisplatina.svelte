<script lang="ts">
  // ============================================================
  // SintetizeACisplatina.svelte — ÂNCORA do módulo 13: o efeito trans decide o isômero.
  //
  // O aluno parte de [PtCl₄]²⁻ ou de [Pt(NH₃)₄]²⁺ e escolhe a ORDEM de adição (+ NH₃ / + Cl⁻).
  // Prever antes de ver: quando a regra do efeito trans decide (os ligantes que podem sair não são
  // equivalentes), o aluno toca no ligante que acha que sai; depois vê a resposta e o porquê
  // (o ligante trans ao de maior efeito trans sai; Cl⁻ > NH₃, série de Chernyaev, Miessler p. 452).
  // A sequência fica numa faixa horizontal, como a Fig. 12.13 do livro (redesenhada com código).
  //
  // Química toda em src/lib/mecanismos.ts (o produto cis/trans é conferido com isomeria.ts, módulo 9).
  // Efeito trans (cinético) × influência trans (termodinâmica): distinção declarada no cartão "Série trans".
  //
  // Teclado: botões comuns; na previsão, os ligantes candidatos entram na ordem do Tab (Enter/espaço escolhem).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { url as caminho } from '../../lib/caminhos';
  import {
    ACEITACAO_PI,
    FONTE_SERIE,
    INFLUENCIA_TRANS,
    SERIE_TRANS_TEXTO,
    formula,
    lerPartida,
    passo,
    quimico,
    transDe,
    type Passo,
    type Plano,
  } from '../../lib/mecanismos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const PARTIDAS = ['[PtCl4]2-', '[Pt(NH3)4]2+'] as const;
  const REAGENTES = ['NH3', 'Cl-'] as const;

  let partida = $state<(typeof PARTIDAS)[number]>('[PtCl4]2-');
  let atual = $state<Plano>(lerPartida('[PtCl4]2-'));
  let historico = $state<Passo[]>([]);
  /** passo à espera da previsão do aluno */
  let pendente = $state<Passo | null>(null);
  /** último passo aplicado (para desenhar a seta "trans") */
  let ultimo = $state<Passo | null>(null);
  let retorno = $state('Escolha o primeiro reagente.');
  let acerto = $state<boolean | null>(null);
  let cartao: CartaoItem | undefined = $state();

  const nome = (l: string) => quimico(l);
  const iso = $derived(formula(atual));

  function recomecar(p: (typeof PARTIDAS)[number] = partida) {
    partida = p;
    atual = lerPartida(p);
    historico = [];
    pendente = null;
    ultimo = null;
    acerto = null;
    retorno = 'Escolha o primeiro reagente.';
  }

  function adicionar(entra: string) {
    if (pendente) return;
    const ps = passo(atual, entra);
    acerto = null;
    if (!ps) {
      retorno = `Nada muda: todos os ligantes já são ${nome(entra)}.`;
      return;
    }
    if (!ps.dirigido) {
      aplicar(ps);
      retorno = `Os ligantes que podem sair são equivalentes: o ${nome(entra)} entra em qualquer um deles.`;
      return;
    }
    pendente = ps;
    retorno = `Entra ${nome(entra)}. Qual ligante sai? Toque nele (os candidatos têm contorno tracejado).`;
  }

  function prever(i: number) {
    const ps = pendente;
    if (!ps || !ps.candidatos.includes(i)) return;
    const certo = ps.vencedores.includes(i);
    acerto = certo;
    const forte = nome(ps.diretor);
    const fraco = nome(ps.antes[transDe(i)]);
    retorno = certo
      ? `Isso. Sai o ${nome(ps.ligSai)} que está trans a ${forte}: ${forte} tem efeito trans maior.`
      : `Não: esse ${nome(ps.antes[i])} está trans a ${fraco}. Sai o que está trans a ${forte}, de efeito trans maior.`;
    pendente = null;
    aplicar(ps);
  }

  function aplicar(ps: Passo) {
    historico = [...historico, ps];
    atual = ps.depois;
    ultimo = ps;
  }

  // ---------- desenho do quadrado plano ----------
  // sítios em ordem cíclica: 0 em cima, 1 à direita, 2 embaixo, 3 à esquerda (trans = 0–2 e 1–3)
  const POS = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ] as const;
  const R_GRANDE = 62;
  const ehCl = (l: string) => l === 'Cl-';

  const produtoFinal = $derived(historico.length > 0 && /^(cis|trans)-\[PtCl2\(NH3\)2\]$/.test(iso) ? iso : null);
</script>

<section class="ancora cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="barra">
    <span class="sec rotulo">Partida</span>
    {#each PARTIDAS as p}
      <button type="button" class="botao chip" aria-pressed={partida === p} onclick={() => recomecar(p)}>{quimico(p)}</button>
    {/each}
    <span class="divisor" aria-hidden="true"></span>
    {#each REAGENTES as r}
      <button type="button" class="botao botao-area reag" disabled={pendente !== null} onclick={() => adicionar(r)}>+ {nome(r)}</button>
    {/each}
    <button type="button" class="botao chip" onclick={() => recomecar()}>Recomeçar</button>
    <button type="button" class="botao chip" onclick={(e) => cartao?.abrir(e.currentTarget)}>Série trans</button>
  </div>

  <div class="palco">
    <svg viewBox="-110 -105 220 210" class="plano" role="group" aria-label={`Complexo atual: ${quimico(iso)}`}>
      <!-- seta do efeito trans do último passo: do ligante diretor até o sítio que trocou -->
      {#if ultimo && ultimo.dirigido && !pendente}
        {@const a = POS[transDe(ultimo.sai)]}
        {@const b = POS[ultimo.sai]}
        <line class="seta-trans" x1={a[0] * 40} y1={a[1] * 40} x2={b[0] * 40} y2={b[1] * 40} marker-end="url(#ponta-trans)" />
      {/if}
      <defs>
        <marker id="ponta-trans" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" class="ponta" />
        </marker>
      </defs>
      {#each POS as [x, y], i}
        <line class="lig" x1={x * 14} y1={y * 14} x2={x * (R_GRANDE - 20)} y2={y * (R_GRANDE - 20)} />
      {/each}
      <circle class="pt" r="18" />
      <text class="t-pt" text-anchor="middle" dominant-baseline="central">Pt</text>

      {#snippet forma(l: string, cand: boolean)}
        {#if cand}<circle class="anel" r="30" />{/if}
        <!-- forma também é pista: Cl⁻ círculo, NH₃ quadrado arredondado -->
        {#if ehCl(l)}
          <circle class="cl" r="21" />
        {:else}
          <rect class="nh3" x="-22" y="-17" width="44" height="34" rx="8" />
        {/if}
        <text class="t-lig" class:t-cl={ehCl(l)} text-anchor="middle" dominant-baseline="central">{nome(l)}</text>
      {/snippet}
      {#each atual as l, i}
        {@const [x, y] = POS[i]}
        {@const cand = pendente?.candidatos.includes(i) ?? false}
        {@const novo = !pendente && ultimo?.sai === i}
        {@const rotulo = `${nome(l)}, trans a ${nome(atual[transDe(i)])}${novo ? '. Acabou de entrar' : ''}`}
        {#if cand}
          <g
            transform={`translate(${x * R_GRANDE} ${y * R_GRANDE})`}
            class="ligante candidato"
            role="button"
            tabindex="0"
            aria-label={`${rotulo}. Pode sair: toque para prever`}
            onclick={() => prever(i)}
            onkeydown={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                prever(i);
              }
            }}
          >
            {@render forma(l, true)}
          </g>
        {:else}
          <g transform={`translate(${x * R_GRANDE} ${y * R_GRANDE})`} class="ligante" class:novo role="img" aria-label={rotulo}>
            {@render forma(l, false)}
          </g>
        {/if}
      {/each}
    </svg>

    <div class="lado">
      <p class="formula" aria-live="polite"><span class="sec">Agora:</span> <strong>{quimico(iso)}</strong></p>
      <p class="retorno" class:certo={acerto === true} class:errado={acerto === false} aria-live="polite">
        {#if acerto === true}<span class="marca-txt">Certo.</span>{:else if acerto === false}<span class="marca-txt">Quase.</span>{/if}
        {retorno}
      </p>
      {#if produtoFinal}
        <p class="resultado">
          {#if produtoFinal.startsWith('cis')}
            É a <strong>cisplatina</strong>, cis-[PtCl₂(NH₃)₂], o fármaco antitumoral (Miessler, p. 8).
            <a href={caminho('/inorganica/bioinorganica')}>Como ela age (módulo 16)</a>
          {:else}
            É o isômero <strong>trans</strong>-[PtCl₂(NH₃)₂]. Para obter o cis, mude a ordem: parta do outro complexo.
          {/if}
        </p>
      {/if}
    </div>
  </div>

  <!-- a sequência, lida da esquerda para a direita como na Fig. 12.13 -->
  {#if historico.length > 0}
    <ol class="sequencia" aria-label="Passos da síntese">
      <li class="no">{quimico(formula(historico[0].antes))}</li>
      {#each historico as h}
        <li class="seta" aria-label={`mais ${nome(h.entra)}, sai ${nome(h.ligSai)}`}>
          <span class="sobre">+ {nome(h.entra)}</span>
          <svg viewBox="0 0 48 10" width="48" height="10" aria-hidden="true"><line x1="0" y1="5" x2="40" y2="5" class="flecha" /><path d="M40 1 L48 5 L40 9 z" class="ponta" /></svg>
          <span class="sob">sai {nome(h.ligSai)}{h.dirigido ? ` (trans a ${nome(h.diretor)})` : ''}</span>
        </li>
        <li class="no">{quimico(h.formulaDepois)}</li>
      {/each}
    </ol>
  {/if}
  <p class="sec legenda-mini">Círculo: Cl⁻ · quadrado: NH₃ · seta: o ligante de maior efeito trans "empurra" para fora o que está à sua frente.</p>

  <CartaoItem bind:this={cartao} rotulo="Série do efeito trans" titulo="Efeito trans (cinético)">
    <p class="mono">{quimico(SERIE_TRANS_TEXTO)}</p>
    <p class="sec">Série de Chernyaev, a usada aqui ({FONTE_SERIE}). Mede a <strong>velocidade</strong>: soma da doação σ e da aceitação π do ligante.</p>
    <p><strong>Não confundir com a influência trans</strong> (termodinâmica, só σ, enfraquece a ligação no estado fundamental):</p>
    <p class="mono">{quimico(INFLUENCIA_TRANS.serie_sigma)}</p>
    <p class="sec">{INFLUENCIA_TRANS.difere_do_efeito_trans} Aceitação π: {quimico(ACEITACAO_PI.serie)} (Miessler, p. 453).</p>
  </CartaoItem>
</section>

<style>
  .ancora {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .barra {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .rotulo {
    font-weight: 600;
  }
  .divisor {
    width: 1px;
    align-self: stretch;
    background: var(--borda);
    margin: 0 var(--espaco-1);
  }
  .chip {
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  /* largura fixa: o botão não muda de lugar quando o texto muda (regra 5) */
  .reag {
    min-width: 6.5rem;
  }
  .reag:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .palco {
    display: grid;
    grid-template-columns: minmax(200px, 300px) 1fr;
    gap: var(--espaco-4);
    align-items: center;
  }
  @media (max-width: 640px) {
    .palco {
      grid-template-columns: 1fr;
    }
  }
  .plano {
    width: 100%;
    max-width: 300px;
    justify-self: center;
    overflow: visible;
  }
  .lig {
    stroke: var(--texto-secundario);
    stroke-width: 3;
  }
  .pt {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .t-pt {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-weight: 700;
    font-size: 15px;
  }
  .cl {
    fill: var(--area);
  }
  .nh3 {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .t-lig {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-weight: 600;
    font-size: 14px;
  }
  .t-lig.t-cl {
    fill: var(--superficie);
  }
  .ligante.candidato {
    cursor: pointer;
    outline: none;
  }
  .anel {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 2;
    stroke-dasharray: 5 3;
  }
  .ligante.candidato:focus-visible .anel,
  .ligante.candidato:hover .anel {
    stroke-width: 4;
    stroke-dasharray: none;
  }
  .ligante.novo .cl,
  .ligante.novo .nh3 {
    stroke: var(--destaque);
    stroke-width: 3;
  }
  .seta-trans {
    stroke: var(--destaque);
    stroke-width: 3;
    stroke-dasharray: 6 4;
  }
  .ponta {
    fill: var(--destaque);
  }
  .lado {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .formula,
  .retorno,
  .resultado {
    margin: 0;
  }
  /* reserva de altura: o texto troca sem empurrar a figura (regra 5) */
  .retorno {
    min-height: 4.5em;
  }
  .marca-txt {
    font-weight: 700;
  }
  .retorno.certo .marca-txt {
    color: var(--area);
  }
  .retorno.errado .marca-txt {
    color: var(--erro);
  }
  .resultado {
    padding: var(--espaco-2) var(--espaco-3);
    background: var(--area-suave);
    border-radius: var(--raio-sm);
  }
  .sequencia {
    list-style: none;
    margin: 0;
    padding: var(--espaco-2) 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
    border-top: var(--borda-fina) solid var(--borda);
  }
  .no {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-formula);
    padding: var(--espaco-1) var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
  }
  .seta {
    display: grid;
    justify-items: center;
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .flecha {
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .seta .ponta {
    fill: var(--texto-secundario);
  }
  .legenda-mini {
    margin: 0;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  @media (prefers-reduced-motion: no-preference) {
    .ligante :global(circle),
    .ligante :global(rect) {
      transition: stroke-width 120ms ease-out;
    }
  }
</style>
