<script lang="ts">
  // ============================================================
  // BandasDeOrbitais.svelte — de orbitais a BANDA: uma cadeia de N átomos iguais (modelo de Hückel).
  //
  // O aluno troca N com os botões ‹ › (1, 2, 4, 8, 16, 32, 64): N orbitais atômicos dão N níveis, que se apertam
  // até virar uma faixa quase contínua de largura → 4|β| (o retângulo tracejado é esse limite).
  // Outro par de botões põe 1 ou 2 elétrons por átomo: com 1, metade da banda fica cheia e há nível vazio colado ao
  // último ocupado (conduz); com 2, a banda enche e o próximo vazio está em OUTRA banda, acima de uma lacuna
  // (isolante ou semicondutor). Miessler, 5ª ed., 7.3, p. 227–228 (Fig. 7.14).
  //
  // Sem valor inventado: a escala é em |β| (a energia de interação entre vizinhos), e o eixo diz α + 2β, α, α − 2β.
  // Com β < 0, o nível mais LIGANTE (α + 2β) fica embaixo. A próxima banda NÃO é desenhada: este modelo tem um
  // orbital por átomo e não sabe onde ela está.
  // Opcional (comMateriais): uma régua com as lacunas reais da Tab. 7.3 (p. 229), cada material com ficha (CartaoItem).
  //
  // Toda a química vem do modelo (bandasDeHuckel, ocupacaoDaBanda, classeDoSolido em src/lib/solidos-ionicos.ts).
  // Desenho medido em px (bind:clientWidth): o texto nunca fica menor que 12 px.
  // Teclado: tudo são botões; ← → também trocam N quando o foco está em ‹ ou ›. Sem animação (a troca é na hora).
  //
  // Props:
  //   descricao     (obrigatório) frase para leitor de tela
  //   n             (opcional) N inicial, um de 1, 2, 4, 8, 16, 32, 64 (padrão 4)
  //   eletrons      (opcional) 1 (padrão) ou 2 elétrons por átomo
  //   comMateriais  (opcional, false) mostra a régua de lacunas reais (Si, Ge, GaAs...)
  // ============================================================
  import { untrack } from 'svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    LACUNAS,
    LACUNAS_COM_FONTE,
    LIMITE_SEMICONDUTOR_EV,
    bandasDeHuckel,
    classeDoSolido,
    ocupacaoDaBanda,
  } from '../../lib/solidos-ionicos';

  interface Props {
    descricao: string;
    n?: number;
    eletrons?: 1 | 2;
    comMateriais?: boolean;
  }
  let { descricao, n: nInicial = 4, eletrons: eInicial = 1, comMateriais = false }: Props = $props();

  const VALORES_N = [1, 2, 4, 8, 16, 32, 64];
  let indice = $state(untrack(() => Math.max(0, VALORES_N.indexOf(nInicial))));
  let eletrons = $state<1 | 2>(untrack(() => eInicial));
  const n = $derived(VALORES_N[indice]);
  const bandas = $derived(bandasDeHuckel(n));
  const ocup = $derived(ocupacaoDaBanda(bandas, eletrons));

  function mudarN(passo: number) {
    indice = Math.max(0, Math.min(VALORES_N.length - 1, indice + passo));
  }
  function teclaN(ev: KeyboardEvent) {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') mudarN(1);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') mudarN(-1);
    else return;
    ev.preventDefault();
  }

  // ---------- geometria ----------
  let largura = $state(0);
  const ALTURA = 300;
  const M_TOPO = 28;
  const M_BASE = 28;
  const M_ESQ = 64; // rótulos α + 2β...
  const y = (e: number) => M_TOPO + ((2.2 - e) / 4.4) * (ALTURA - M_TOPO - M_BASE); // eixo de −2,2 a +2,2 |β|
  const xNiveis = $derived({ de: M_ESQ + 12, ate: M_ESQ + Math.max(80, (largura - M_ESQ) * 0.45) });
  const xLimite = $derived({ de: xNiveis.ate + 24, ate: Math.min(largura - 40, xNiveis.ate + 24 + Math.max(50, (largura - M_ESQ) * 0.2)) });

  // espessura do traço: com muitos níveis, linhas finas (senão viram um borrão antes da hora)
  const traco = $derived(n <= 8 ? 3 : n <= 16 ? 2 : 1.2);
  const ocupado = (i: number) => i < ocup.cheios + (ocup.meioCheio ? 1 : 0);
  const setas = (i: number) => (i < ocup.cheios ? '↑↓' : ocup.meioCheio && i === ocup.cheios ? '↑' : '');

  const fmt = (v: number, c = 2) => v.toFixed(c).replace('.', ',').replace('-', '−');
  const situacao = $derived(
    ocup.bandaCheia
      ? 'Banda cheia: o nível vazio mais próximo está em outra banda, acima de uma lacuna (não desenhada aqui). Isolante ou semicondutor, conforme a lacuna.'
      : `Banda pela metade: há nível vazio a ${fmt(ocup.distanciaAoVazio ?? 0)} |β| do último ocupado${n >= 16 ? ', quase colado' : ''}. Um empurrão pequeno move os elétrons: condutor.`,
  );
  const descricaoDesenho = $derived(
    `Cadeia de ${n} átomo(s): ${n} nível(is) de energia entre α + 2β (embaixo) e α − 2β (em cima); largura ${fmt(bandas.largura)} |β|, ` +
      `o limite para muitos átomos é 4 |β|. Com ${eletrons} elétron(s) por átomo, ${ocup.cheios} nível(is) cheio(s)` +
      `${ocup.meioCheio ? ' e um com um elétron só' : ''}. ${ocup.bandaCheia ? 'A banda está cheia.' : 'A banda está pela metade; o nível de Fermi fica no meio.'}`,
  );

  // ---------- cadeia de átomos (desenho de cima) ----------
  const atomos = $derived(Array.from({ length: n }, (_, i) => i));

  // ---------- régua de materiais ----------
  const MAX_EV = 4;
  const pct = (v: number) => Math.min(100, (v / MAX_EV) * 100);
  const pendentes = LACUNAS.filter((l) => typeof l.lacuna_ev !== 'number');
  let cartao: CartaoItem | undefined = $state();
  let material = $state<string | null>(null);
  const info = $derived(material ? classeDoSolido(material) : null);
  function abrirMaterial(m: string, el: HTMLElement) {
    material = m;
    cartao?.abrir(el);
  }
</script>

<section class="bandas cartao" data-area="solidos" aria-label={descricao}>
  <div class="controles">
    <div class="grupo-n" role="group" aria-label="Número de átomos na cadeia">
      <button type="button" class="botao seta" aria-label="Menos átomos" disabled={indice === 0} onclick={() => mudarN(-1)} onkeydown={teclaN}>‹</button>
      <span class="n mono" aria-live="polite">N = {n}</span>
      <button type="button" class="botao seta" aria-label="Mais átomos" disabled={indice === VALORES_N.length - 1} onclick={() => mudarN(1)} onkeydown={teclaN}>›</button>
    </div>
    <div class="grupo-e" role="group" aria-label="Elétrons por átomo">
      <button type="button" class="botao opcao" aria-pressed={eletrons === 1} onclick={() => (eletrons = 1)}>1 elétron por átomo</button>
      <button type="button" class="botao opcao" aria-pressed={eletrons === 2} onclick={() => (eletrons = 2)}>2 elétrons por átomo</button>
    </div>
  </div>

  <div class="quadro" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={largura} height={ALTURA + 30} viewBox={`0 0 ${largura} ${ALTURA + 30}`} role="img" aria-label={descricaoDesenho}>
        <!-- a cadeia de átomos (em cima) -->
        {#each atomos as i (i)}
          {@const passo = (xNiveis.ate - xNiveis.de) / Math.max(1, n)}
          <circle cx={xNiveis.de + (i + 0.5) * passo} cy={12} r={Math.max(1.5, Math.min(7, passo * 0.35))} class="atomo" />
        {/each}
        <g transform="translate(0 22)">
          <!-- eixo -->
          {#each [{ e: -2, t: 'α + 2β' }, { e: 0, t: 'α' }, { e: 2, t: 'α − 2β' }] as m (m.e)}
            <line x1={M_ESQ} x2={largura - 4} y1={y(m.e)} y2={y(m.e)} class="guia" />
            <text x={M_ESQ - 6} y={y(m.e) + 4} class="eixo" text-anchor="end">{m.t}</text>
          {/each}
          <line x1={M_ESQ} x2={M_ESQ} y1={M_TOPO - 8} y2={ALTURA - M_BASE + 8} class="eixo-linha" />
          <text x={M_ESQ + 6} y={M_TOPO - 12} class="eixo">energia ↑</text>

          <!-- limite N → ∞: banda de largura 4|β| -->
          {#if eletrons === 1}
            <rect x={xLimite.de} y={y(0)} width={Math.max(0, xLimite.ate - xLimite.de)} height={y(-2) - y(0)} class="limite-cheio" />
          {:else}
            <rect x={xLimite.de} y={y(2)} width={Math.max(0, xLimite.ate - xLimite.de)} height={y(-2) - y(2)} class="limite-cheio" />
          {/if}
          <rect x={xLimite.de} y={y(2)} width={Math.max(0, xLimite.ate - xLimite.de)} height={y(-2) - y(2)} class="limite" />
          <text x={(xLimite.de + xLimite.ate) / 2} y={y(-2) + 18} class="eixo" text-anchor="middle">N → ∞</text>

          <!-- os N níveis -->
          {#each bandas.energias as e, i (i)}
            <line x1={xNiveis.de} x2={xNiveis.ate} y1={y(e)} y2={y(e)} class="nivel" class:ocupado={ocupado(i)} style={`stroke-width: ${traco}px`} />
            {#if n <= 8 && setas(i)}
              <text x={xNiveis.ate + 4} y={y(e) + 4} class="setas">{setas(i)}</text>
            {/if}
          {/each}

          <!-- nível de Fermi -->
          <line x1={xNiveis.de - 8} x2={xLimite.ate} y1={y(ocup.fermi)} y2={y(ocup.fermi)} class="fermi" />
          <text x={xLimite.ate + 4} y={y(ocup.fermi) + 4} class="eixo fermi-texto">E_F</text>
        </g>
      </svg>
    {/if}
    <p class="nota">
      <span class="chave"><span class="amostra cheia" aria-hidden="true"></span>nível ocupado</span>
      <span class="chave"><span class="amostra vazia" aria-hidden="true"></span>nível vazio</span>
      <span class="chave"><span class="amostra tracejada" aria-hidden="true"></span>E_F: nível de Fermi</span>
      <span>Escala em |β|; β &lt; 0, então o nível mais ligante fica embaixo.</span>
    </p>
  </div>

  <div class="leitura" aria-live="polite">
    <p><span class="mono">largura = 4 cos(π/(N+1)) |β| = {fmt(bandas.largura)} |β|</span> · limite: 4 |β|</p>
    <p>{situacao}</p>
  </div>

  {#if comMateriais}
    <div class="materiais">
      <p class="titulo-reg">Lacunas reais (Miessler, Tab. 7.3, p. 229). Toque num material.</p>
      <div class="linhas" role="group" aria-label="Lacuna de banda de materiais reais, em eV">
        {#each LACUNAS_COM_FONTE as l (l.material)}
          <button type="button" class="linha" aria-label={`${l.material}: lacuna de ${fmt(l.lacuna_ev, 3)} eV`} onclick={(ev) => abrirMaterial(l.material, ev.currentTarget)}>
            <span class="rotulo mono">{l.material}</span>
            <span class="faixa" aria-hidden="true">
              <span class="zona" style={`width: ${pct(LIMITE_SEMICONDUTOR_EV)}%`}></span>
              <span class="ponto" style={`left: ${pct(l.lacuna_ev)}%`}></span>
            </span>
            <span class="valor mono">{fmt(l.lacuna_ev, l.lacuna_ev < 1 ? 3 : 2)} eV</span>
          </button>
        {/each}
      </div>
      <p class="nota">
        Faixa hachurada: até ≈ {LIMITE_SEMICONDUTOR_EV} eV, que o livro chama de semicondutor (p. 227–228).
        {#if pendentes.length > 0}Sem valor com fonte, fora da régua: {pendentes.map((p) => p.material).join(', ')}.{/if}
      </p>
      <CartaoItem bind:this={cartao} rotulo={`Ficha: ${material ?? ''}`} titulo={material ?? ''}>
        {#if info && info.lacuna !== null && 'rotulo' in info}
          <p>Lacuna: <span class="mono">{fmt(info.lacuna, 3)} eV</span> → {info.rotulo}.</p>
          <p>Na tabela do livro: {info.classeDoLivro}.</p>
          <p class="fonte">{info.fonte}</p>
        {/if}
      </CartaoItem>
    </div>
  {/if}
</section>

<style>
  .bandas {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
    align-items: center;
  }
  .grupo-n,
  .grupo-e {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .seta {
    min-width: var(--altura-toque);
    padding: 0;
    font-size: var(--tamanho-h3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .seta:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .n {
    min-width: 4.5rem; /* largura fixa: os botões não andam quando N muda de 8 para 16 */
    text-align: center;
    color: var(--texto);
  }
  .opcao {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .quadro {
    min-width: 0;
  }
  .quadro svg {
    display: block;
  }
  .atomo {
    fill: var(--texto-secundario);
  }
  .guia {
    stroke: var(--borda);
    stroke-width: 1;
  }
  .eixo-linha {
    stroke: var(--texto-secundario);
  }
  .eixo,
  .setas {
    font-family: var(--fonte-mono);
    font-size: 12px;
    fill: var(--texto);
  }
  .nivel {
    stroke: var(--texto-secundario);
  }
  .nivel.ocupado {
    stroke: var(--area);
  }
  .limite {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-dasharray: 5 4;
  }
  .limite-cheio {
    fill: var(--area-suave);
    stroke: none;
  }
  .fermi {
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 2 3;
  }
  .fermi-texto {
    font-weight: 600;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 4px;
  }
  .nota,
  .fonte,
  .titulo-reg {
    margin: var(--espaco-1) 0 0;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .nota {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-3);
    align-items: center;
  }
  .chave {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .amostra {
    display: inline-block;
    width: 1.25rem;
    height: 0;
    border-top: 3px solid var(--texto-secundario);
  }
  .amostra.cheia {
    border-top-color: var(--area);
  }
  .amostra.tracejada {
    border-top: 2px dashed var(--texto);
  }
  .leitura p {
    margin: 0;
    color: var(--texto-corpo);
  }
  .leitura {
    display: grid;
    gap: var(--espaco-1);
    min-height: 4.5em; /* reserva espaço: a frase muda de tamanho, os controles não pulam */
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .materiais {
    display: grid;
    gap: var(--espaco-2);
  }
  .linhas {
    display: grid;
  }
  .linha {
    display: grid;
    grid-template-columns: 6rem 1fr 5rem;
    align-items: center;
    gap: var(--espaco-2);
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    font: inherit;
    text-align: left;
    color: var(--texto);
    background: none;
    border: var(--borda-fina) solid transparent;
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .linha:hover {
    background: var(--area-suave);
  }
  .faixa {
    position: relative;
    height: 1.25rem;
    border-bottom: var(--borda-fina) solid var(--borda);
  }
  .zona {
    position: absolute;
    inset-block: 0;
    left: 0;
    background: repeating-linear-gradient(135deg, var(--area-suave) 0 4px, transparent 4px 8px);
    border-right: 2px dashed var(--area);
  }
  .ponto {
    position: absolute;
    top: 50%;
    width: 0.8rem;
    height: 0.8rem;
    transform: translate(-50%, -50%);
    background: var(--area);
    border-radius: 50%;
  }
  .valor {
    font-size: var(--tamanho-legenda);
    text-align: right;
  }
  .seta:focus-visible,
  .opcao:focus-visible,
  .linha:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
</style>
