<script lang="ts">
  // ============================================================
  // EscalaDeLabilidade.svelte — cena "lábil × inerte": a troca de água de [M(H₂O)₆]ⁿ⁺ numa régua logarítmica.
  //
  // Dados: Tab. 12.1 do Miessler 5ª ed., p. 432 (11 íons, 298 K), lidos de src/data/mecanismos.json.
  // A fronteira é a de Taube (t½ ≤ 1 min = lábil, p. 432), convertida em k = ln 2 / 60 s pelo modelo
  // (conversão DERIVADA, 1ª ordem; a tela avisa). Os limites "> k" do livro (Cr²⁺, Zn²⁺) aparecem como
  // seta para a direita a partir do limite: nunca como ponto exato.
  // A forma do marcador diz a classe da grade por dⁿ (p. 433): quadrado = lenta, losango = moderada,
  // círculo = rápida. Assim a cor nunca é a única pista. Tocar num íon abre o cartão colado a ele.
  //
  // Teclado: os íons formam um grupo com foco itinerante (← → em ordem de log k; Home/End; Enter abre).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    FONTE_TROCA,
    K_FRONTEIRA,
    TROCA_DE_AGUA,
    classeDaGrade,
    configuracao,
    faixasSemSobreposicao,
    labilidade,
    num,
    quimico,
    spinBaixoDaConfiguracao,
    tempoLegivel,
    valorDaTabela,
    type TrocaDeAgua,
  } from '../../lib/mecanismos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  // íons em ordem de log k (a ordem do teclado é a da régua)
  const ions = [...TROCA_DE_AGUA].sort((a, b) => a.k - b.k);
  const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰'];
  const curto = (t: TrocaDeAgua) => `${t.metal}${SUP[t.ox]}⁺`;
  const classe = (t: TrocaDeAgua) => classeDaGrade(t.d, { spinBaixo: spinBaixoDaConfiguracao(t) });
  const NOME_CLASSE = { lenta: 'lenta (inerte)', moderada: 'moderada', rapida: 'rápida (lábil)' } as const;

  // ---------- escala ----------
  const X_MIN = -7;
  const X_MAX = 11;
  const M = { esq: 16, dir: 16 };
  const Y_EIXO_BASE = 40; // distância do eixo até o pé do SVG
  const FAIXA = 22; // altura de cada faixa de rótulos
  let largura = $state(0);
  const W = $derived(Math.max(320, largura));
  const gx = (v: number) => M.esq + ((v - X_MIN) / (X_MAX - X_MIN)) * (W - M.esq - M.dir);
  const faixas = $derived(faixasSemSobreposicao(ions.map((t) => gx(Math.log10(t.k))), 44));
  const nFaixas = $derived(Math.max(1, ...faixas.map((f) => f + 1)));
  const ALT = $derived(nFaixas * FAIXA + 30 + Y_EIXO_BASE);
  const yEixo = $derived(ALT - Y_EIXO_BASE);
  const xFront = $derived(gx(Math.log10(K_FRONTEIRA)));

  let foco = $state(0);
  let escolhido = $state<number | null>(null);
  let cartao: CartaoItem | undefined = $state();
  const alvos: SVGGElement[] = $state([]);

  function abrir(i: number) {
    foco = i;
    escolhido = i;
    cartao?.abrir(alvos[i] as unknown as HTMLElement);
  }
  function tecla(ev: KeyboardEvent, i: number) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(i);
      return;
    }
    let n = i;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') n = Math.min(ions.length - 1, i + 1);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') n = Math.max(0, i - 1);
    else if (ev.key === 'Home') n = 0;
    else if (ev.key === 'End') n = ions.length - 1;
    else return;
    ev.preventDefault();
    foco = n;
    alvos[n]?.focus();
  }
  const sel = $derived(escolhido === null ? null : ions[escolhido]);
  const lab = $derived(sel ? labilidade(sel.k, sel.maior_que) : null);
</script>

<section class="escala cartao" data-area="coordenacao" aria-label={descricao}>
  <ul class="chave sec" aria-label="Forma do marcador: classe pela configuração dⁿ (Miessler, p. 433)">
    <li><svg width="14" height="14" aria-hidden="true"><rect x="2" y="2" width="10" height="10" class="m lenta" /></svg> dⁿ de troca lenta</li>
    <li><svg width="14" height="14" aria-hidden="true"><path d="M7 1 L13 7 L7 13 L1 7 z" class="m moderada" /></svg> moderada</li>
    <li><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="5" class="m rapida" /></svg> rápida</li>
    <li><svg width="22" height="14" aria-hidden="true"><line x1="2" y1="7" x2="16" y2="7" class="lim" /><path d="M14 3 L20 7 L14 11 z" class="m rapida" /></svg> o livro dá só "maior que"</li>
  </ul>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={W} height={ALT} viewBox={`0 0 ${W} ${ALT}`} role="group" aria-label="Régua de log k da troca de água">
        <!-- regiões com NOME escrito (não só cor) -->
        <rect class="reg-inerte" x={M.esq} y={0} width={xFront - M.esq} height={yEixo} />
        <text class="reg-txt" x={M.esq + 6} y={14}>inerte</text>
        <text class="reg-txt" x={W - M.dir - 6} y={14} text-anchor="end">lábil</text>
        <line class="fronteira" x1={xFront} x2={xFront} y1={4} y2={yEixo + 6} />
        <text class="front-txt" x={xFront + 4} y={30}>t½ = 1 min</text>

        <line class="eixo" x1={M.esq} x2={W - M.dir} y1={yEixo} y2={yEixo} />
        {#each Array.from({ length: (X_MAX - X_MIN) / 2 + 1 }, (_, j) => X_MIN + 2 * j) as v}
          <line class="tique" x1={gx(v)} x2={gx(v)} y1={yEixo} y2={yEixo + 5} />
          <text class="marca" x={gx(v)} y={yEixo + 18} text-anchor="middle">{v < 0 ? '−' + Math.abs(v) : v}</text>
        {/each}
        <text class="marca" x={W / 2} y={yEixo + 34} text-anchor="middle">log (k / s⁻¹), troca de água a 298 K</text>

        {#each ions as t, i}
          {@const x = gx(Math.log10(t.k))}
          {@const yR = yEixo - 14 - faixas[i] * FAIXA}
          {@const c = classe(t)}
          <g
            class="ion"
            role="button"
            tabindex={foco === i ? 0 : -1}
            aria-label={`${quimico(t.complexo)}: k ${valorDaTabela(t)} s⁻¹, d${SUP[t.d]}, troca ${NOME_CLASSE[c]}`}
            bind:this={alvos[i]}
            onclick={() => abrir(i)}
            onkeydown={(ev) => tecla(ev, i)}
            onfocus={() => (foco = i)}
          >
            <rect class="alvo" x={x - 20} y={yR - 14} width={40} height={yEixo - yR + 22} />
            <line class="haste" x1={x} x2={x} y1={yR + 4} y2={yEixo} />
            {#if t.maior_que}
              <line class="lim" x1={x} x2={x + 22} y1={yEixo} y2={yEixo} />
              <path d={`M${x + 20} ${yEixo - 5} L${x + 28} ${yEixo} L${x + 20} ${yEixo + 5} z`} class={`m ${c}`} />
            {/if}
            {#if c === 'lenta'}
              <rect x={x - 6} y={yEixo - 6} width="12" height="12" class={`m ${c}`} />
            {:else if c === 'moderada'}
              <path d={`M${x} ${yEixo - 7} L${x + 7} ${yEixo} L${x} ${yEixo + 7} L${x - 7} ${yEixo} z`} class={`m ${c}`} />
            {:else}
              <circle cx={x} cy={yEixo} r="6" class={`m ${c}`} />
            {/if}
            <text class="rot" x={x} y={yR} text-anchor="middle">{t.maior_que ? '>' : ''}{curto(t)}</text>
          </g>
        {/each}
      </svg>
    {/if}
  </div>
  <p class="sec legenda-mini">Tab. 12.1, Miessler, p. 432. Fronteira em k = ln 2 / 60 s ≈ {num(K_FRONTEIRA, 3)} s⁻¹ (conversão nossa, cinética de 1ª ordem).</p>

  <CartaoItem bind:this={cartao} rotulo={sel ? quimico(sel.complexo) : 'Íon'} titulo={sel ? quimico(sel.complexo) : ''}>
    {#if sel && lab}
      <p>k = <span class="mono">{valorDaTabela(sel)}</span> s⁻¹ · d{SUP[sel.d]} ({configuracao(sel.configuracao)})</p>
      <p>
        t½ {lab.tMeiaEhLimite ? '<' : '≈'} <span class="mono">{tempoLegivel(lab.tMeia_s)}</span>: <strong>{lab.classe === 'labil' ? 'lábil' : 'inerte'}</strong>
        pelo critério de Taube.
      </p>
      <p>Grade por dⁿ (p. 433): troca <strong>{NOME_CLASSE[classe(sel)]}</strong>.</p>
      {#if classe(sel) === 'lenta' && lab.classe === 'labil'}
        <p class="sec">A grade compara configurações entre si; o critério de 1 min é um limite de tempo. Aqui os dois não coincidem.</p>
      {/if}
      {#if sel.metal === 'Cr' || sel.metal === 'Cu'}
        <p class="sec">O livro usa a configuração do octaedro regular, embora este íon sofra distorção de Jahn–Teller.</p>
      {/if}
      <p class="sec">{FONTE_TROCA.split(';')[0]}.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .escala {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .chave {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-4);
  }
  .chave li {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .legenda-mini {
    margin: 0;
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
  }
  .reg-inerte {
    fill: var(--fundo);
  }
  .reg-txt {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
    font-weight: 600;
  }
  .fronteira {
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 5 3;
  }
  .front-txt,
  .marca {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .eixo {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .tique {
    stroke: var(--texto-secundario);
  }
  .haste {
    stroke: var(--borda);
    stroke-width: 1;
  }
  .m {
    stroke: var(--texto);
    stroke-width: 1.2;
  }
  .m.lenta {
    fill: var(--superficie);
    stroke-width: 2;
  }
  .m.moderada {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
  }
  .m.rapida {
    fill: var(--area);
  }
  .lim {
    stroke: var(--area);
    stroke-width: 2;
  }
  .rot {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-size: 13px;
    font-weight: 600;
  }
  .alvo {
    fill: transparent;
  }
  .ion {
    cursor: pointer;
    outline: none;
  }
  .ion:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque); /* anel no próprio elemento */
    outline-offset: 2px;
  }
  .ion:focus-visible .alvo {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .ion:hover .rot {
    text-decoration: underline;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
</style>
