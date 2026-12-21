<script lang="ts">
  // ============================================================
  // BlindagemDo4f.svelte — cena "por que os 4f ficam escondidos": ESQUEMA QUALITATIVO, SEM ESCALA.
  //
  // Decisão (mapa de fontes, 13/12/2026): nenhum livro do acervo traz funções radiais tabeladas (Hartree–Fock)
  // de 4f, 5s e 5p de um Ln³⁺. O que tem página é a afirmação em palavras: os 4f ficam por dentro das camadas
  // 5s² 5p⁶ (Cotton p. 1059; Housecroft p. 743) e o 4f não tem nó radial (Housecroft p. 743).
  // Por isso as curvas são FORMAS hidrogenoides (src/lib/funcoes-radiais.ts) com cargas escolhidas SÓ para o
  // desenho (4f com Z = 1; 5s e 5p com Z = 1,6): elas mostram a ordem (o máximo do 4f por dentro do de 5s e 5p),
  // não distâncias. Os eixos não têm números e a figura diz "esquema, sem escala".
  //
  // Interação: tocar numa curva ou no botão dela (legenda) destaca a curva e abre o cartão colado; o
  // marcador "ligante" fica do lado de fora, onde chega pouco 4f. Teclado: os botões da legenda (Tab, Enter).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { probabilidadeRadial } from '../../lib/funcoes-radiais';
  import { DECLARACAO_RADIAIS } from '../../lib/lantanideos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  type Id = '4f' | '5s' | '5p' | 'lig';
  interface Curva {
    id: Exclude<Id, 'lig'>;
    n: number;
    l: number;
    Z: number;
    rotulo: string;
    traco: string;
    texto: string;
  }
  const CURVAS: Curva[] = [
    { id: '4f', n: 4, l: 3, Z: 1, rotulo: '4f', traco: '', texto: 'Sem nó radial: a densidade fica concentrada por dentro das camadas 5s e 5p, que no Ln³⁺ estão cheias (Housecroft p. 743; Cotton p. 1059).' },
    { id: '5s', n: 5, l: 0, Z: 1.6, rotulo: '5s²', traco: '8 5', texto: 'Camada cheia, com o máximo principal mais para fora que o do 4f: ela "cobre" os 4f (Cotton p. 1059).' },
    { id: '5p', n: 5, l: 1, Z: 1.6, rotulo: '5p⁶', traco: '2 4', texto: 'Também cheia e mais externa que o 4f; junto com o 5s, é ela que encosta nos ligantes (Cotton p. 1059).' },
  ];
  const TEXTO_LIG =
    'O ligante fica do lado de fora das camadas 5s e 5p. Os 4f quase não o sentem: o desdobramento pelo campo é pequeno, a ligação é sobretudo iônica e as bandas f–f são finas (Housecroft p. 743 e 745).';

  // ---------- geometria ----------
  const W = 600;
  const H = 260;
  const M = { e: 30, d: 20, t: 16, b: 34 };
  const RMAX = 50; // a₀ do desenho (não é escala de nenhum íon)
  const PASSOS = 250;
  const px = (r: number) => M.e + (r / RMAX) * (W - M.e - M.d);
  const amostras = CURVAS.map((c) => Array.from({ length: PASSOS + 1 }, (_, k) => probabilidadeRadial(c.n, c.l, c.Z, (k / PASSOS) * RMAX)));
  const MAXP = Math.max(...amostras.flat());
  const py = (p: number) => H - M.b - (p / MAXP) * (H - M.b - M.t);
  const caminhos = amostras.map((a) => 'M' + a.map((p, k) => `${px((k / PASSOS) * RMAX).toFixed(1)} ${py(p).toFixed(1)}`).join('L'));
  const R_LIG = 44;

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<Id | null>(null);
  function abrir(id: Id, alvo: Element) {
    sel = id;
    cartao?.abrir(alvo as HTMLElement);
  }
  const atual = $derived(CURVAS.find((c) => c.id === sel));
</script>

<section class="blindagem cartao" data-area="elementos" aria-label={descricao}>
  <div class="legenda" role="group" aria-label="Curvas">
    {#each CURVAS as c, i}
      <button type="button" class="item" class:ativo={sel === c.id} onclick={(ev) => abrir(c.id, ev.currentTarget)}>
        <svg viewBox="0 0 36 10" width="36" height="10" aria-hidden="true"><line x1="2" x2="34" y1="5" y2="5" class="c{i}" stroke-dasharray={c.traco} /></svg>
        {c.rotulo}
      </button>
    {/each}
    <button type="button" class="item" class:ativo={sel === 'lig'} onclick={(ev) => abrir('lig', ev.currentTarget)}>
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" class="lig" /></svg>
      ligante
    </button>
    <span class="selo">esquema, sem escala</span>
  </div>

  <svg class="grafico" viewBox="0 0 {W} {H}" role="group" aria-label="Esquema: probabilidade radial de 4f, 5s e 5p; o máximo do 4f fica por dentro dos de 5s e 5p, e o ligante fica do lado de fora.">
    <line class="eixo" x1={M.e} x2={W - M.d} y1={H - M.b} y2={H - M.b} />
    <line class="eixo" x1={M.e} x2={M.e} y1={M.t} y2={H - M.b} />
    <text class="rot-eixo" x={W - M.d} y={H - 10} text-anchor="end">distância do núcleo →</text>
    <text class="rot-eixo" x={M.e - 8} y={M.t + 4} text-anchor="end">P</text>
    <circle class="nucleo" cx={M.e} cy={H - M.b} r="5" />
    {#each CURVAS as c, i}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <path
        class="curva c{i}"
        class:apagada={sel !== null && sel !== 'lig' && sel !== c.id}
        d={caminhos[i]}
        stroke-dasharray={c.traco}
        onclick={(ev) => abrir(c.id, ev.currentTarget)}
      />
    {/each}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <g class="ligante" onclick={(ev) => abrir('lig', ev.currentTarget)}>
      <line x1={px(R_LIG)} x2={px(R_LIG)} y1={M.t} y2={H - M.b} />
      <circle cx={px(R_LIG)} cy={H - M.b - 22} r="12" class="lig" />
      <text x={px(R_LIG)} y={H - M.b - 18} text-anchor="middle">L</text>
    </g>
  </svg>
  <p class="sec">Formas hidrogenoides com cargas escolhidas só para o desenho; mostram a ordem, não distâncias.</p>

  <CartaoItem bind:this={cartao} rotulo={sel === 'lig' ? 'Ligante' : `Orbital ${atual?.rotulo ?? ''}`} titulo={sel === 'lig' ? 'Ligante' : (atual?.rotulo ?? '')}>
    {#if sel === 'lig'}
      <p>{TEXTO_LIG}</p>
    {:else if atual}
      <p>{atual.texto}</p>
    {/if}
    <p class="sec">{DECLARACAO_RADIAIS.split('.')[0]}.</p>
  </CartaoItem>
</section>

<style>
  .blindagem {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .legenda {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .item {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-2);
    min-height: var(--altura-toque);
    min-width: 6.5rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .item.ativo,
  .item:hover {
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .item:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .selo {
    margin-left: auto;
    padding: 2px var(--espaco-2);
    font-size: var(--tamanho-rotulo);
    font-weight: 700;
    color: var(--texto);
    border: var(--borda-fina) dashed var(--texto-secundario);
    border-radius: var(--raio-pilula);
  }
  .grafico {
    display: block;
    width: 100%;
    height: auto;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .rot-eixo {
    font-family: var(--fonte-texto);
    font-size: 13px;
    fill: var(--texto-secundario);
  }
  .nucleo {
    fill: var(--texto);
  }
  .curva {
    fill: none;
    stroke-width: 3;
    cursor: pointer;
  }
  .curva.apagada {
    opacity: 0.3;
  }
  .c0 {
    stroke: var(--area);
    stroke-width: 3;
  }
  .c1 {
    stroke: var(--texto);
    stroke-width: 2.5;
  }
  .c2 {
    stroke: var(--texto-secundario);
    stroke-width: 2.5;
  }
  .ligante {
    cursor: pointer;
  }
  .ligante line {
    stroke: var(--texto-secundario);
    stroke-dasharray: 3 5;
  }
  .lig {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .ligante text {
    font-family: var(--fonte-mono);
    font-size: 13px;
    font-weight: 700;
    fill: var(--texto);
  }
</style>
