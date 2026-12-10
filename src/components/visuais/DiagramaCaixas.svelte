<script module lang="ts">
  // ============================================================
  // DiagramaCaixas.svelte — orbitais em CAIXAS e elétrons como setas ↑ ↓ (Aufbau, Hund, Pauli).
  // GENÉRICO: módulo 1 (configuração eletrônica), 4 (OM por caixas), 10 (d no campo cristalino), 11 (configurações dⁿ).
  // Usa o mesmo tipo de ocupação do DiagramaEnergia (src/lib/diagrama-energia.ts: Vaga = 0 | 1 | −1).
  // O componente só DESENHA e AVISA; quem diz se está certo é o modelo do módulo (no módulo 1:
  // src/lib/estrutura-atomica-caixas.ts → conferirCaixas, proximoEletron).
  //
  // ---------- PROPS ----------
  //   subniveis   (obrigatório) [{ id, rotulo, orbitais, nota? }] na ordem de ENERGIA CRESCENTE (o primeiro fica embaixo)
  //   ocupacao    (obrigatório) Ocupacao: para cada id, a lista de caixas, cada uma [vaga, vaga]
  //   aoMudar     (opcional) (nova, onde) => void. Sem ele, o diagrama é só de leitura
  //   descricao   (obrigatório) frase para leitor de tela
  //   disposicao  'escada' (padrão: energia de baixo para cima, com a seta "energia") | 'linha' (fila horizontal, compacta)
  //   marcas      (opcional) { [id]: { texto, titulo?, tipo?: 'erro'|'aviso'|'info' } }: um "!" junto do subnível; tocar abre
  //               o cartão COLADO a ele (CartaoItem). Use bind:this e chame abrirMarca(id) para abrir sozinho (depois de "Conferir").
  //   destaque    (opcional) { subnivel, orbital, vaga }: a vaga sugerida (modo guiado) ganha contorno
  //   pequeno     (opcional) caixas menores, para caber num cartão (ex.: comparar Be e B)
  //   mostrarContagem (opcional, true) escreve "2p³" ao lado das caixas
  //   area        família de cor (data-area), padrão 'estrutura'
  //
  // ---------- INTERAÇÃO (quando editável) ----------
  //   · ARRASTAR uma seta da bandeja (↑ ou ↓) até uma caixa; arrastar uma seta já colocada para outra caixa (move) ou
  //     para fora do diagrama (tira).
  //   · TOCAR numa metade da caixa: vazia → ↑ → ↓ → vazia.
  //   · TECLADO: Tab entra (uma vaga só recebe Tab); ← → andam pelas vagas; ↑ ↓ trocam de subnível; Enter ou espaço
  //     alternam (vazia → ↑ → ↓); Backspace ou Delete esvaziam.
  // ============================================================
  import type { Ocupacao, Vaga } from '../../lib/diagrama-energia';
  export interface SubnivelCaixa {
    id: string;
    rotulo: string;
    orbitais: number;
    nota?: string;
  }
  export interface LocalCaixa {
    subnivel: string;
    orbital: number;
    vaga: number;
  }
  export interface MarcaCaixa {
    texto: string;
    titulo?: string;
    tipo?: 'erro' | 'aviso' | 'info';
  }
  export type { Ocupacao, Vaga };
</script>

<script lang="ts">
  import CartaoItem from './CartaoItem.svelte';
  import { copiarOcupacao, eletronsNoNivel, proximaVaga } from '../../lib/diagrama-energia';

  interface Props {
    subniveis: SubnivelCaixa[];
    ocupacao: Ocupacao;
    aoMudar?: (nova: Ocupacao, onde: LocalCaixa) => void;
    descricao: string;
    disposicao?: 'escada' | 'linha';
    marcas?: Record<string, MarcaCaixa>;
    destaque?: LocalCaixa | null;
    pequeno?: boolean;
    mostrarContagem?: boolean;
    area?: string;
  }
  let {
    subniveis,
    ocupacao,
    aoMudar,
    descricao,
    disposicao = 'escada',
    marcas = {},
    destaque = null,
    pequeno = false,
    mostrarContagem = true,
    area = 'estrutura',
  }: Props = $props();
  const uid = $props.id();
  const editavel = $derived(!!aoMudar);

  const SOBRESCRITOS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sobrescrito = (k: number) => String(k).replace(/\d/g, (d) => SOBRESCRITOS[Number(d)]);
  const seta = (v: Vaga) => (v === 1 ? '↑' : v === -1 ? '↓' : '');
  const nomeVaga = (v: Vaga) => (v === 1 ? 'elétron spin para cima' : v === -1 ? 'elétron spin para baixo' : 'vazia');

  // ---------- todas as vagas em ordem de leitura (para o teclado) ----------
  const vagas = $derived(subniveis.flatMap((s) => Array.from({ length: s.orbitais }, (_, o) => [0, 1].map((v) => ({ subnivel: s.id, orbital: o, vaga: v }))).flat()));
  let foco = $state<LocalCaixa | null>(null);
  const focoAtual = $derived(foco ?? vagas[0]);
  const mesmo = (a: LocalCaixa | null | undefined, b: LocalCaixa) => !!a && a.subnivel === b.subnivel && a.orbital === b.orbital && a.vaga === b.vaga;
  const botoes: Record<string, HTMLButtonElement> = $state({});
  const chave = (l: LocalCaixa) => `${l.subnivel}|${l.orbital}|${l.vaga}`;
  const valor = (l: LocalCaixa): Vaga => (ocupacao[l.subnivel]?.[l.orbital]?.[l.vaga] ?? 0) as Vaga;

  function mudar(l: LocalCaixa, v: Vaga) {
    if (!aoMudar) return;
    const nova = copiarOcupacao(ocupacao);
    if (!nova[l.subnivel]) return;
    nova[l.subnivel][l.orbital][l.vaga] = v;
    aoMudar(nova, l);
  }
  function focar(l: LocalCaixa) {
    foco = l;
    botoes[chave(l)]?.focus();
  }
  function tecla(ev: KeyboardEvent, l: LocalCaixa) {
    const i = vagas.findIndex((x) => mesmo(x, l));
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      mudar(l, proximaVaga(valor(l)));
    } else if (ev.key === 'Backspace' || ev.key === 'Delete') {
      ev.preventDefault();
      mudar(l, 0);
    } else if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      ev.preventDefault();
      const j = Math.min(vagas.length - 1, Math.max(0, i + (ev.key === 'ArrowRight' ? 1 : -1)));
      focar(vagas[j]);
    } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      // ↑ = subnível de energia maior (o próximo da lista), ↓ = o anterior
      const k = subniveis.findIndex((s) => s.id === l.subnivel) + (ev.key === 'ArrowUp' ? 1 : -1);
      const s = subniveis[Math.min(subniveis.length - 1, Math.max(0, k))];
      focar({ subnivel: s.id, orbital: Math.min(l.orbital, s.orbitais - 1), vaga: l.vaga });
    }
  }

  // ---------- arrastar (mouse, toque, caneta) ----------
  type Origem = { tipo: 'bandeja'; spin: Vaga } | { tipo: 'vaga'; de: LocalCaixa; spin: Vaga };
  let arrasto = $state<{ origem: Origem; x: number; y: number; x0: number; y0: number; moveu: boolean } | null>(null);
  let raiz: HTMLElement | undefined = $state();

  function apertar(ev: PointerEvent, origem: Origem) {
    if (!editavel || ev.button !== 0) return;
    arrasto = { origem, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, moveu: false };
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  }
  function mover(ev: PointerEvent) {
    if (!arrasto) return;
    arrasto.x = ev.clientX;
    arrasto.y = ev.clientY;
    if (Math.hypot(ev.clientX - arrasto.x0, ev.clientY - arrasto.y0) > 6) arrasto.moveu = true;
  }
  /** Onde a seta foi solta: a vaga embaixo do dedo (ou a outra metade da mesma caixa, se aquela estiver ocupada). */
  function destinoEm(x: number, y: number): LocalCaixa | null {
    const el = document.elementsFromPoint(x, y).find((n) => (n as HTMLElement).dataset?.vaga !== undefined) as HTMLElement | undefined;
    if (!el || !raiz?.contains(el)) return null;
    const [subnivel, orbital, vaga] = el.dataset.vaga!.split('|');
    const l = { subnivel, orbital: Number(orbital), vaga: Number(vaga) };
    const outra = { ...l, vaga: 1 - l.vaga };
    return valor(l) !== 0 && valor(outra) === 0 ? outra : l;
  }
  function soltar(ev: PointerEvent) {
    if (!arrasto) return;
    const { origem, moveu } = arrasto;
    arrasto = null;
    if (origem.tipo === 'vaga' && !moveu) {
      mudar(origem.de, proximaVaga(valor(origem.de))); // foi um toque: alterna
      focar(origem.de);
      return;
    }
    if (!moveu || !aoMudar) return;
    const destino = destinoEm(ev.clientX, ev.clientY);
    const nova = copiarOcupacao(ocupacao);
    if (origem.tipo === 'vaga') nova[origem.de.subnivel][origem.de.orbital][origem.de.vaga] = 0; // sai de onde estava
    if (destino && nova[destino.subnivel]) nova[destino.subnivel][destino.orbital][destino.vaga] = origem.spin;
    aoMudar(nova, destino ?? (origem.tipo === 'vaga' ? origem.de : { subnivel: subniveis[0].id, orbital: 0, vaga: 0 }));
    if (destino) foco = destino;
  }

  // ---------- marcas (cartão colado ao subnível) ----------
  let cartao: CartaoItem | undefined = $state();
  let marcaAberta = $state<string | null>(null);
  const botoesMarca: Record<string, HTMLButtonElement> = $state({});
  /** Abre o cartão da marca do subnível `id` (chamado pelo componente da cena depois de "Conferir"). */
  export function abrirMarca(id: string) {
    if (!marcas[id]) return;
    marcaAberta = id;
    queueMicrotask(() => botoesMarca[id] && cartao?.abrir(botoesMarca[id]));
  }

  const totalEletrons = $derived(subniveis.reduce((t, s) => t + eletronsNoNivel(ocupacao[s.id]), 0));
  // na escada, a energia cresce para cima: desenha do último (mais alto) para o primeiro
  const ordemNaTela = $derived(disposicao === 'escada' ? [...subniveis].reverse() : subniveis);
</script>

<div
  class={`caixas ${disposicao}`}
  class:pequeno
  data-area={area}
  role="group"
  aria-label={`${descricao} Total: ${totalEletrons} elétron${totalEletrons === 1 ? '' : 's'}.`}
  bind:this={raiz}
>
  {#if editavel}
    <div class="bandeja" role="group" aria-label="Bandeja: arraste uma seta até uma caixa (ou toque na metade da caixa)">
      <span class="rotulo">Arraste:</span>
      {#each [1, -1] as spin}
        <button
          type="button"
          class="eletron-bandeja"
          aria-label={`Elétron ${spin === 1 ? 'spin para cima' : 'spin para baixo'}: arraste até uma caixa. Pelo teclado, use as caixas: Enter coloca.`}
          tabindex="-1"
          onpointerdown={(ev) => apertar(ev, { tipo: 'bandeja', spin: spin as Vaga })}
          onpointermove={mover}
          onpointerup={soltar}
          onpointercancel={() => (arrasto = null)}
        >{seta(spin as Vaga)}</button>
      {/each}
    </div>
  {/if}

  <div class="fileiras">
    {#if disposicao === 'escada'}<span class="seta-energia" aria-hidden="true">energia →</span>{/if}
    {#each ordemNaTela as s (s.id)}
      {@const n = eletronsNoNivel(ocupacao[s.id])}
      {@const marca = marcas[s.id]}
      <div class="fileira" class:marcada={!!marca} role="group" aria-label={`Subnível ${s.rotulo}: ${n} elétron${n === 1 ? '' : 's'}${marca ? '. Tem um aviso: toque no ponto de exclamação' : ''}`}>
        <span class="nome mono">{s.rotulo}</span>
        <span class="orbitais">
          {#each Array.from({ length: s.orbitais }) as _, o}
            <span class="caixa">
              {#each [0, 1] as v}
                {@const l = { subnivel: s.id, orbital: o, vaga: v }}
                {@const x = valor(l)}
                {#if editavel}
                  <button
                    type="button"
                    class="vaga"
                    class:cheia={x !== 0}
                    class:sugerida={mesmo(destaque, l)}
                    data-vaga={chave(l)}
                    tabindex={mesmo(focoAtual, l) ? 0 : -1}
                    aria-label={`${s.rotulo}, caixa ${o + 1}, ${v === 0 ? 'metade esquerda' : 'metade direita'}: ${nomeVaga(x)}`}
                    bind:this={botoes[chave(l)]}
                    onpointerdown={(ev) => (x !== 0 ? apertar(ev, { tipo: 'vaga', de: l, spin: x }) : undefined)}
                    onpointermove={mover}
                    onpointerup={(ev) => (arrasto ? soltar(ev) : (mudar(l, proximaVaga(x)), focar(l)))}
                    onpointercancel={() => (arrasto = null)}
                    onkeydown={(ev) => tecla(ev, l)}
                    onfocus={() => (foco = l)}
                  >{seta(x)}</button>
                {:else}
                  <span class="vaga" class:cheia={x !== 0} aria-hidden="true">{seta(x)}</span>
                {/if}
              {/each}
            </span>
          {/each}
        </span>
        {#if mostrarContagem}<span class="contagem mono" aria-hidden="true">{n > 0 ? `${s.rotulo}${sobrescrito(n)}` : ''}</span>{/if}
        {#if s.nota}<span class="nota legenda">{s.nota}</span>{/if}
        {#if marca}
          <button
            type="button"
            class={`marca ${marca.tipo ?? 'aviso'}`}
            aria-label={`Aviso sobre o ${s.rotulo}: ${marca.titulo ?? 'confira'}`}
            bind:this={botoesMarca[s.id]}
            onclick={(ev) => { marcaAberta = s.id; cartao?.abrir(ev.currentTarget); }}
          >!</button>
        {/if}
      </div>
    {/each}
  </div>

  {#if arrasto?.moveu}
    <span class="fantasma" aria-hidden="true" style={`left: ${arrasto.x}px; top: ${arrasto.y}px`}>{seta(arrasto.origem.spin)}</span>
  {/if}
  {#if editavel}<span id={`${uid}-total`} class="so-leitor" aria-live="polite">{totalEletrons} elétrons colocados</span>{/if}
</div>

<CartaoItem bind:this={cartao} rotulo={marcaAberta ? `Aviso: ${marcaAberta}` : 'Aviso'} titulo={marcaAberta ? (marcas[marcaAberta]?.titulo ?? `Confira o ${marcaAberta}`) : undefined}>
  {#if marcaAberta && marcas[marcaAberta]}<p>{marcas[marcaAberta].texto}</p>{/if}
</CartaoItem>

<style>
  .caixas {
    --vaga-l: 26px;
    --vaga-a: var(--altura-toque);
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .caixas.pequeno {
    --vaga-l: 16px;
    --vaga-a: 24px;
  }
  .bandeja {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  .eletron-bandeja {
    width: var(--altura-toque);
    height: var(--altura-toque);
    font: inherit;
    font-size: var(--tamanho-h3);
    font-weight: 700;
    color: var(--area);
    background: var(--area-suave);
    border: var(--borda-fina) solid var(--area);
    border-radius: var(--raio-pilula);
    cursor: grab;
    touch-action: none; /* arrastar a seta não rola a página */
  }
  .fileiras {
    position: relative;
    display: grid;
    gap: var(--espaco-1);
    padding-left: var(--espaco-4);
    overflow-x: auto;
  }
  .linha .fileiras {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2) var(--espaco-3);
    padding-left: 0;
  }
  .seta-energia {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: var(--espaco-3);
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    text-align: right;
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
    border-right: 2px solid var(--borda);
  }
  .fileira {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: var(--espaco-2);
    min-height: calc(var(--vaga-a) + 4px);
  }
  .nome {
    min-width: 2.2em;
    font-weight: 700;
    color: var(--texto);
  }
  .pequeno .nome {
    min-width: 1.8em;
    font-size: var(--tamanho-rotulo);
  }
  .orbitais {
    display: inline-flex;
    gap: 3px;
  }
  .caixa {
    display: inline-flex;
    border: 2px solid var(--texto-secundario);
    border-radius: 4px;
    background: var(--superficie);
  }
  .vaga {
    width: var(--vaga-l);
    height: var(--vaga-a);
    padding: 0;
    font: inherit;
    font-size: var(--tamanho-h3);
    font-weight: 700;
    line-height: var(--vaga-a);
    text-align: center;
    color: var(--area);
    background: transparent;
    border: 0;
    cursor: pointer;
    user-select: none;
    touch-action: none; /* só a caixa prende o dedo; o resto da figura deixa a página rolar */
  }
  .pequeno .vaga {
    font-size: var(--tamanho-rotulo);
    cursor: default;
  }
  .vaga + .vaga {
    border-left: 1px dashed var(--borda);
  }
  button.vaga:hover {
    background: var(--area-suave);
  }
  .vaga:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: -2px;
  }
  .vaga.sugerida {
    box-shadow: inset 0 0 0 2px var(--area);
    background: var(--area-suave);
  }
  .contagem {
    min-width: 2.5em;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .nota {
    margin: 0;
  }
  .marca {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    font: inherit;
    font-weight: 800;
    border: 2px solid currentColor;
    border-radius: var(--raio-pilula);
    background: var(--aviso-suave);
    color: var(--aviso);
    cursor: pointer;
  }
  .marca.erro {
    background: var(--erro-suave);
    color: var(--erro);
  }
  .marca.info {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
  .fileira.marcada .caixa {
    border-color: var(--aviso);
  }
  .fantasma {
    position: fixed;
    z-index: 10;
    transform: translate(-50%, -60%);
    font-size: var(--tamanho-h2);
    font-weight: 800;
    color: var(--area);
    pointer-events: none;
  }
</style>
