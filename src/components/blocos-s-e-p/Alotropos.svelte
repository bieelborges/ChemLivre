<script lang="ts">
  // ============================================================
  // Alotropos.svelte — cena "alótropos": C, P, O e S, cada forma num cartão com um ESQUEMA SVG desenhado pelo
  // código (src/lib/blocos-s-e-p-b-figuras.ts) e uma frase. Tocar no cartão abre a ficha colada a ele
  // (CartaoItem) com 2–4 propriedades do livro e a página de cada uma.
  //
  // Os esquemas usam os números do JSON onde a forma depende deles: ângulo do O₃ (116,8°), razão entre camadas
  // e C–C do grafite (335,4/141,5 pm), razão 218/120 pm do O₈. A "bacia" do C₆₀ é um pentágono com cinco
  // hexágonos: no plano sobra uma fresta, e é isso que obriga a folha a curvar (Miessler, p. 273).
  // Fósforo vermelho e preto, enxofre em cadeias: esquemas qualitativos (a legenda do cartão diz).
  //
  // Teclado: elemento com ← → (radiogroup); cada forma é um botão (Enter abre a ficha, Esc fecha).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { ALOTROPOS, alotroposDe, type FormaAlotropica } from '../../lib/blocos-s-e-p-b';
  import {
    aglomeradoDiamante,
    angular,
    baciaC60,
    camadaEnrugada,
    coroaS8,
    pontosSvg,
    redeHexagonal,
    separacaoDoGrafite,
    tetraedroP4,
    unidadeO8,
    zigueZague,
    type P2,
  } from '../../lib/blocos-s-e-p-b-figuras';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const ELEMENTOS = ALOTROPOS.map((a) => ({ el: a.elemento, nome: a.nome }));
  let elemento = $state('C');
  const formas = $derived(alotroposDe(elemento));

  function teclaEl(ev: KeyboardEvent) {
    const k = ELEMENTOS.findIndex((e) => e.el === elemento);
    let n = k;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') n = Math.min(ELEMENTOS.length - 1, k + 1);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') n = Math.max(0, k - 1);
    else return;
    ev.preventDefault();
    elemento = ELEMENTOS[n].el;
    cartao?.fechar();
    (ev.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  }

  let cartao: CartaoItem | undefined = $state();
  let ficha = $state.raw<FormaAlotropica | null>(null);
  function abrir(ev: MouseEvent, f: FormaAlotropica) {
    ficha = f;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }

  // ---------- geometria dos esquemas (viewBox 160 × 110) ----------
  const CX = 80;
  const CY = 55;
  const mover = (ps: P2[], dx: number, dy: number, sy = 1) => ps.map((p) => ({ x: p.x + dx, y: p.y * sy + dy }));
  const diamante = aglomeradoDiamante(24);
  const ordemDiamante = diamante.atomos.map((a, i) => ({ a, i })).sort((u, w) => u.a.prof - w.a.prof);
  const A = 8; // lado do hexágono nos esquemas de carbono
  const SEP = separacaoDoGrafite(A); // razão da Tabela 8.8, sem ajuste
  const camada = (dx: number) => redeHexagonal(5, 2, A, 0, 0).map((h) => mover(h, dx, 0, 0.42));
  const grafite = { baixo: camada(30 + A * 0.87), cima: camada(30) };
  const grafeno = redeHexagonal(7, 5, A, 22, 18);
  const nano = redeHexagonal(9, 4, A * 0.8, 24, 36);
  const c60 = baciaC60(15, CX, CY + 2);
  const p4 = tetraedroP4(62).map((p) => ({ x: CX + p.x, y: CY + p.y, prof: p.prof }));
  const o3 = angular(42).map((p) => ({ x: CX + p.x, y: 34 + p.y }));
  const o8 = unidadeO8(26);
  const s8 = coroaS8(46, 9).map((p) => ({ x: CX + p.x, y: CY + p.y, prof: p.prof }));
  const sCadeia = zigueZague(10, 14, 9, 17, CY);
  const pPreto = [camadaEnrugada(4, 12, 34, 38), camadaEnrugada(4, 12, 34, 74)];
  const pVermelho = [zigueZague(8, 17, 7, 20, 34), zigueZague(8, 17, 7, 28, 78)];
  const arestas = (n: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n - i - 1 }, (_, j) => [i, i + j + 1] as const)).flat();
</script>

<section class="alot cartao" data-area="elementos" aria-label={descricao}>
  <div class="topo">
    <span class="rot" id="alo-rot">Elemento</span>
    <div class="seletor" role="radiogroup" aria-labelledby="alo-rot">
      {#each ELEMENTOS as e (e.el)}
        <button
          type="button"
          role="radio"
          aria-checked={elemento === e.el}
          tabindex={elemento === e.el ? 0 : -1}
          onclick={() => {
            elemento = e.el;
            cartao?.fechar();
          }}
          onkeydown={teclaEl}>{e.el} <span class="nome">{e.nome}</span></button
        >
      {/each}
    </div>
  </div>

  <div class="formas" role="list" aria-label={`Alótropos do ${ALOTROPOS.find((a) => a.elemento === elemento)?.nome}`}>
    {#each formas as f (f.id)}
      <div role="listitem" class="item">
        <button type="button" class="forma" onclick={(ev) => abrir(ev, f)}>
          <svg viewBox="0 0 160 110" aria-hidden="true" class="esq">
            {#if f.desenho === 'diamante'}
              {#each diamante.ligacoes as [i, j] (`${i}-${j}`)}
                <line class="lig" x1={CX + diamante.atomos[i].x} y1={CY + diamante.atomos[i].y} x2={CX + diamante.atomos[j].x} y2={CY + diamante.atomos[j].y} />
              {/each}
              {#each ordemDiamante as { a, i } (i)}
                <circle class="at" class:dest={i === 0} cx={CX + a.x} cy={CY + a.y} r={4 + 0.6 * a.prof / 24} />
              {/each}
            {:else if f.desenho === 'grafite'}
              {#each grafite.baixo as h, k (k)}<polygon class="hex fundo-h" points={pontosSvg(mover(h, 0, 30 + SEP))} />{/each}
              {#each grafite.cima as h, k (k)}<polygon class="hex" points={pontosSvg(mover(h, 0, 30))} />{/each}
              <line class="cota" x1="150" y1="30" x2="150" y2={30 + SEP} />
            {:else if f.desenho === 'grafeno'}
              {#each grafeno as h, k (k)}<polygon class="hex" points={pontosSvg(h)} />{/each}
            {:else if f.desenho === 'nanotubo'}
              <rect class="tubo" x="18" y="28" width="124" height="54" rx="4" />
              {#each nano as h, k (k)}<polygon class="hex" points={pontosSvg(h)} />{/each}
              <ellipse class="boca" cx="18" cy="55" rx="9" ry="27" />
              <ellipse class="boca" cx="142" cy="55" rx="9" ry="27" />
            {:else if f.desenho === 'c60'}
              {#each c60.hexagonos as h, k (k)}<polygon class="hex" points={pontosSvg(h)} />{/each}
              <polygon class="pent" points={pontosSvg(c60.pentagono)} />
            {:else if f.desenho === 'p4'}
              {#each arestas(4) as [i, j] (`${i}-${j}`)}<line class="lig" x1={p4[i].x} y1={p4[i].y} x2={p4[j].x} y2={p4[j].y} />{/each}
              {#each [...p4].sort((u, w) => u.prof - w.prof) as a, k (k)}<circle class="at" cx={a.x} cy={a.y} r="6" />{/each}
            {:else if f.desenho === 'p-vermelho'}
              {#each pVermelho as cad, c (c)}
                <polyline class="cad" points={pontosSvg(cad)} />
                {#each cad as a, k (k)}<circle class="at" cx={a.x} cy={a.y} r="4" />{/each}
              {/each}
              {#each [1, 4, 6] as k (k)}<line class="lig tr" x1={pVermelho[0][k].x} y1={pVermelho[0][k].y} x2={pVermelho[1][k].x} y2={pVermelho[1][k].y} />{/each}
            {:else if f.desenho === 'p-preto'}
              {#each pPreto as cam, c (c)}
                {#each cam as h, k (k)}<polygon class="hex" points={pontosSvg(h)} />{/each}
              {/each}
            {:else if f.desenho === 'o2'}
              <line class="lig" x1="52" y1="52" x2="88" y2="52" /><line class="lig" x1="52" y1="60" x2="88" y2="60" />
              <circle class="at" cx="50" cy="56" r="11" /><circle class="at" cx="90" cy="56" r="11" />
              <rect class="caixa" x="112" y="38" width="16" height="18" /><rect class="caixa" x="130" y="38" width="16" height="18" />
              <path class="spin" d="M120 53 V41 M116 45 L120 41 L124 45 M138 53 V41 M134 45 L138 41 L142 45" />
              <text class="txt" x="129" y="70">π*</text>
            {:else if f.desenho === 'o3'}
              <polyline class="cad" points={pontosSvg(o3)} />
              {#each o3 as a, k (k)}<circle class="at" cx={a.x} cy={a.y} r="10" />{/each}
            {:else if f.desenho === 'o8'}
              {#each o8.o2 as [a, b], k (k)}
                <line class="lig grossa" x1={44 + a.x} y1={42 + a.y} x2={44 + b.x} y2={42 + b.y} />
                <circle class="at" cx={44 + a.x} cy={42 + a.y} r="6" /><circle class="at" cx={44 + b.x} cy={42 + b.y} r="6" />
              {/each}
              <polygon class="tr-q" points={pontosSvg(o8.o2.map(([a]) => ({ x: 44 + a.x, y: 42 + a.y })))} />
            {:else if f.desenho === 's8'}
              <polygon class="cad" points={pontosSvg(s8)} />
              {#each [...s8].sort((u, w) => u.prof - w.prof) as a, k (k)}<circle class="at" cx={a.x} cy={a.y} r={5 + a.prof / 25} />{/each}
            {:else if f.desenho === 's-cadeia'}
              <polyline class="cad" points={pontosSvg(sCadeia)} />
              {#each sCadeia as a, k (k)}<circle class="at" cx={a.x} cy={a.y} r="5" />{/each}
              <text class="txt" x="152" y="60">…</text>
            {/if}
          </svg>
          <span class="nome-f">{f.nome}</span>
          <span class="resumo">{f.resumo}</span>
        </button>
      </div>
    {/each}
  </div>
  <p class="sec legenda">Esquemas desenhados a partir do texto do livro, fora de escala salvo onde a ficha indica. Toque numa forma para as propriedades.</p>

  <CartaoItem bind:this={cartao} rotulo={ficha ? `Ficha: ${ficha.nome}` : 'Ficha'} titulo={ficha?.nome ?? ''}>
    {#if ficha}
      <dl>
        {#each ficha.propriedades as p (p.rotulo)}
          <dt>{p.rotulo}</dt>
          <dd>{p.valor} <span class="sec">({p.fonte})</span></dd>
        {/each}
      </dl>
      {#if ficha.desenho === 'c60'}<p class="sec">Pentágono (cheio) cercado por 5 hexágonos: no plano sobra uma fresta de 12°, por isso a folha curva.</p>{/if}
      {#if ficha.desenho === 'grafite'}<p class="sec">No desenho, a distância entre as camadas guarda a razão 335,4 / 141,5 da Tabela 8.8.</p>{/if}
      {#if ['p-vermelho', 'p-preto', 's-cadeia'].includes(ficha.desenho)}<p class="sec">Esquema qualitativo, sem escala.</p>{/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .alot {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2) var(--espaco-3);
  }
  .rot {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
  }
  .seletor {
    display: inline-flex;
    flex-wrap: wrap;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    padding: 2px;
  }
  .seletor button {
    min-height: var(--altura-toque);
    min-width: 7.5rem; /* largura fixa: os botões não pulam (regra 5) */
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: none;
    border: 0;
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .seletor button[aria-checked='true'] {
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--area);
  }
  @media (max-width: 640px) {
    .seletor button {
      min-width: 3.5rem;
    }
    .seletor .nome {
      display: none;
    }
  }
  .formas {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
    gap: var(--espaco-2);
    min-width: 0;
  }
  .item {
    min-width: 0;
    display: grid;
  }
  .forma {
    display: grid;
    align-content: start;
    gap: var(--espaco-1);
    padding: var(--espaco-2);
    font: inherit;
    color: var(--texto);
    text-align: left;
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
    min-width: 0;
  }
  .forma:hover {
    border-color: var(--area);
  }
  .forma:focus-visible,
  .seletor button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .esq {
    width: 100%;
    height: auto;
    background: var(--fundo);
    border-radius: var(--raio-sm);
  }
  .nome-f {
    font-weight: 700;
  }
  .resumo {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
  .lig {
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .lig.grossa {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .lig.tr,
  .cota,
  .tr-q {
    stroke: var(--area);
    stroke-width: 1.5;
    stroke-dasharray: 3 3;
    fill: none;
  }
  .at {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .at.dest {
    fill: var(--area-suave);
    stroke: var(--area);
  }
  .hex {
    fill: none;
    stroke: var(--texto);
    stroke-width: 1.3;
  }
  .fundo-h {
    stroke: var(--texto-secundario);
    stroke-dasharray: 2 2;
  }
  .pent {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
  }
  .tubo {
    fill: var(--superficie);
    stroke: none;
  }
  .boca {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.3;
  }
  .cad {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .caixa {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .spin {
    fill: none;
    stroke: var(--area);
    stroke-width: 1.8;
  }
  .txt {
    font-family: var(--fonte-mono);
    font-size: 13px;
    text-anchor: middle;
    fill: var(--texto);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .legenda {
    margin: 0;
  }
  dl {
    margin: 0;
    display: grid;
    gap: 2px;
  }
  dt {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
  }
  dd {
    margin: 0 0 var(--espaco-1);
  }
  @media (prefers-reduced-motion: no-preference) {
    .forma {
      transition: border-color 0.15s;
    }
  }
</style>
