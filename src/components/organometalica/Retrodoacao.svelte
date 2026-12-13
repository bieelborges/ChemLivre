<script lang="ts">
  // ============================================================
  // Retrodoacao.svelte — cena "CO: doação σ e retrodoação π" (Miessler 5ª ed., p. 478–480, Fig. 13.12 e 13.13).
  //
  // Dois painéis com o eixo da ligação M–C–O em z, na VERTICAL (regra 8 do UX_VISUAL): o metal embaixo.
  //  σ: o HOMO do CO, com lóbulo maior no C, doa um par a um orbital vazio do metal (contorno tracejado = vazio).
  //  π: um orbital d cheio do metal (dxz, no plano xz) doa aos π* vazios do CO, também maiores no C (p. 479).
  // A fase de cada lóbulo está ESCRITA (+/−) e marcada pelo preenchimento (cheio × hachurado): a cor nunca é a única
  // pista. O dxz e o π* do C têm a mesma fase do lado que se sobrepõe (interação ligante); o π* troca de fase do C
  // para o O (nó entre eles, antiligante C–O).
  // Embaixo, as cinco hexacarbonilas isoeletrônicas da p. 480: escolher uma muda a espessura da seta de
  // retrodoação, que é QUALITATIVA (proporcional à queda do ν(CO) em relação ao CO livre; a tela avisa). Os
  // números de ν são os do livro.
  // Tocar num painel abre o cartão colado com a explicação.
  //
  // Teclado: as hexacarbonilas formam um grupo de rádio (← →); os painéis são botões (Enter abre o cartão).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { CO_LIVRE, HEXACARBONILAS, NU_CO, formulaLegivel, quedaDoNu, romano } from '../../lib/organometalica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let idx = $state(2); // Cr(CO)6
  const h = $derived(HEXACARBONILAS[idx]);
  const queda = $derived(quedaDoNu(h.nu));
  const QUEDA_MAX = Math.max(...HEXACARBONILAS.map((x) => quedaDoNu(x.nu)));
  // espessura qualitativa da seta π: de 1,5 a 9 px conforme a queda; sem queda (Fe²⁺) fica fina e tracejada
  const larguraPi = $derived(queda <= 0 ? 1.5 : 1.5 + 7.5 * (queda / QUEDA_MAX));

  let cartao: CartaoItem | undefined = $state();
  let painel = $state<'sigma' | 'pi' | null>(null);
  function abrir(ev: Event, p: 'sigma' | 'pi') {
    painel = p;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
  function tecla(ev: KeyboardEvent) {
    const n = HEXACARBONILAS.length;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') idx = (idx + 1) % n;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') idx = (idx - 1 + n) % n;
    else return;
    ev.preventDefault();
    queueMicrotask(() => (ev.currentTarget as HTMLElement | null)?.parentElement?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
  }

  // ---------- geometria dos painéis (coordenadas do SVG, 200 × 260) ----------
  const CX = 100;
  const YM = 220; // metal
  const YC = 140; // carbono
  const YO = 82; // oxigênio
  // um lóbulo como elipse girada: centro (x, y), semieixos, ângulo
  const lobo = (x: number, y: number, rx: number, ry: number, ang = 0) => ({ x, y, rx, ry, ang });
  // dxz: quatro lóbulos a 45°; sinal = sinal de x·z (z para cima)
  const DXZ = [
    { ...lobo(CX + 24, YM - 24, 26, 12, -45), fase: '+' },
    { ...lobo(CX - 24, YM - 24, 26, 12, 45), fase: '−' },
    { ...lobo(CX + 24, YM + 24, 26, 12, 45), fase: '−' },
    { ...lobo(CX - 24, YM + 24, 26, 12, -45), fase: '+' },
  ];
  // π* (px) do CO: lóbulo maior no C; fase troca do C para o O
  const PI_C = [
    { ...lobo(CX + 22, YC, 20, 13), fase: '+' },
    { ...lobo(CX - 22, YC, 20, 13), fase: '−' },
  ];
  const PI_O = [
    { ...lobo(CX + 15, YO, 12, 8), fase: '−' },
    { ...lobo(CX - 15, YO, 12, 8), fase: '+' },
  ];
</script>

<section class="retro cartao" data-area="elementos" aria-label={descricao}>
  <svg width="0" height="0" aria-hidden="true" class="defs">
    <defs>
      <pattern id="rd-hach" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="5" class="hach" />
      </pattern>
      <marker id="rd-seta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" class="ponta" />
      </marker>
    </defs>
  </svg>

  <div class="paineis">
    <!-- ======== σ ======== -->
    <button type="button" class="painel" aria-label="Doação σ do CO ao metal: abrir explicação" onclick={(e) => abrir(e, 'sigma')}>
      <span class="ptit">Doação σ: C → M</span>
      <svg viewBox="0 0 200 260" aria-hidden="true">
        <text class="eixo" x="12" y="20">z</text>
        <line class="eixo-l" x1="20" y1="250" x2="20" y2="28" marker-end="url(#rd-seta)" />
        <!-- orbital vazio do metal (tipo dz², ao longo de z): só contorno tracejado -->
        <ellipse class="vazio" cx={CX} cy={YM - 22} rx="12" ry="22" />
        <ellipse class="vazio" cx={CX} cy={YM + 22} rx="12" ry="22" />
        <ellipse class="vazio" cx={CX} cy={YM} rx="20" ry="7" />
        <!-- par do HOMO do CO, maior no C, apontando para o metal -->
        <ellipse class="cheio" cx={CX} cy={YC + 24} rx="15" ry="24" />
        <circle class="eletron" cx={CX - 5} cy={YC + 30} r="2.6" />
        <circle class="eletron" cx={CX + 5} cy={YC + 30} r="2.6" />
        <line class="seta" x1={CX + 34} y1={YC + 20} x2={CX + 34} y2={YM - 26} marker-end="url(#rd-seta)" />
        <!-- C≡O -->
        <line class="lig" x1={CX - 3} y1={YC} x2={CX - 3} y2={YO} />
        <line class="lig" x1={CX} y1={YC} x2={CX} y2={YO} />
        <line class="lig" x1={CX + 3} y1={YC} x2={CX + 3} y2={YO} />
        <circle class="atomo" cx={CX} cy={YC} r="11" /><text class="sim" x={CX} y={YC + 4}>C</text>
        <circle class="atomo" cx={CX} cy={YO} r="11" /><text class="sim" x={CX} y={YO + 4}>O</text>
        <circle class="atomo metal" cx={CX} cy={YM} r="12" /><text class="sim" x={CX} y={YM + 4}>M</text>
      </svg>
    </button>

    <!-- ======== π ======== -->
    <button type="button" class="painel" aria-label="Retrodoação π do metal ao CO: abrir explicação" onclick={(e) => abrir(e, 'pi')}>
      <span class="ptit">Retrodoação π: M → CO</span>
      <svg viewBox="0 0 200 260" aria-hidden="true">
        <text class="eixo" x="12" y="20">z</text>
        <line class="eixo-l" x1="20" y1="250" x2="20" y2="28" marker-end="url(#rd-seta)" />
        <text class="eixo" x="178" y="254">x</text>
        {#each DXZ as l}
          <ellipse class={l.fase === '+' ? 'cheio' : 'cheio neg'} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} transform={`rotate(${l.ang} ${l.x} ${l.y})`} />
          <text class="fase" x={l.x} y={l.y + 4}>{l.fase}</text>
        {/each}
        {#each [...PI_C, ...PI_O] as l}
          <ellipse class={l.fase === '+' ? 'vazio' : 'vazio neg'} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} />
          <text class="fase" x={l.x} y={l.y + 4}>{l.fase}</text>
        {/each}
        <line class="lig" x1={CX - 3} y1={YC} x2={CX - 3} y2={YO} />
        <line class="lig" x1={CX} y1={YC} x2={CX} y2={YO} />
        <line class="lig" x1={CX + 3} y1={YC} x2={CX + 3} y2={YO} />
        <circle class="atomo" cx={CX} cy={YC} r="9" /><text class="sim" x={CX} y={YC + 4}>C</text>
        <circle class="atomo" cx={CX} cy={YO} r="9" /><text class="sim" x={CX} y={YO + 4}>O</text>
        <circle class="atomo metal" cx={CX} cy={YM} r="10" /><text class="sim" x={CX} y={YM + 4}>M</text>
        <!-- seta de retrodoação: do lóbulo + do dxz ao lóbulo + do π* no C; espessura qualitativa -->
        <path
          class="seta pi"
          class:fraca={queda <= 0}
          style:stroke-width={larguraPi}
          d={`M${CX + 52} ${YM - 30} Q ${CX + 78} ${YC + 30} ${CX + 46} ${YC + 6}`}
          marker-end="url(#rd-seta)"
        />
      </svg>
    </button>
  </div>

  <ul class="chave">
    <li><svg width="22" height="14" aria-hidden="true"><ellipse cx="11" cy="7" rx="9" ry="5" class="cheio" /></svg> cheio, fase +</li>
    <li><svg width="22" height="14" aria-hidden="true"><ellipse cx="11" cy="7" rx="9" ry="5" class="cheio neg" /></svg> cheio, fase −</li>
    <li><svg width="22" height="14" aria-hidden="true"><ellipse cx="11" cy="7" rx="9" ry="5" class="vazio" /></svg> vazio (tracejado)</li>
  </ul>

  <!-- ======== as cinco hexacarbonilas isoeletrônicas (p. 480) ======== -->
  <div class="hexa">
    <span class="rot" id="rd-hexa">Mesma contagem (18 e⁻), carga diferente</span>
    <div class="opcoes" role="radiogroup" aria-labelledby="rd-hexa">
      {#each HEXACARBONILAS as x, i}
        <button type="button" role="radio" aria-checked={idx === i} tabindex={idx === i ? 0 : -1} onclick={() => (idx = i)} onkeydown={tecla}>
          {formulaLegivel(x.complexo)}
        </button>
      {/each}
    </div>
    <p class="leitura" aria-live="polite">
      Metal {romano(h.carga_formal_metal)} · ν(CO) = <strong class="mono">{h.nu} cm⁻¹</strong>
      {#if queda > 0}
        , {queda} abaixo do CO livre ({CO_LIVRE}): retrodoação {queda === QUEDA_MAX ? 'mais forte da série' : 'menor que no Ti(−II)'}.
      {:else}
        , {-queda} acima do CO livre ({CO_LIVRE}): quase sem retrodoação; o cátion polariza o CO (p. 480).
      {/if}
    </p>
    <p class="sec">Espessura da seta π: qualitativa, proporcional à queda do ν(CO). {NU_CO.hexacarbonilas_isoeletronicas.fonte}; o livro avisa que solvente e contra-íon deslocam os valores.</p>
  </div>

  <CartaoItem bind:this={cartao} rotulo={painel === 'pi' ? 'Retrodoação π' : 'Doação σ'} titulo={painel === 'pi' ? 'Retrodoação π' : 'Doação σ'}>
    {#if painel === 'sigma'}
      <p>O HOMO do CO tem o lóbulo maior no carbono; por ele o CO doa um par direto a um orbital vazio do metal. Por isso o CO se liga pelo C.</p>
      <p class="sec">Miessler 5ª ed., p. 478–479 (Fig. 13.12 e 13.13).</p>
    {:else if painel === 'pi'}
      <p>Um orbital d cheio do metal, de simetria π, doa aos dois π* vazios do CO, também maiores no carbono. Quanto mais densidade no metal, mais retrodoação: o efeito é sinérgico com a doação σ.</p>
      <p>Pôr elétrons num π* (antiligante) enfraquece a ligação C–O: o ν(CO) cai e a distância C–O sobe de 112,8 pm (CO livre) para ≈ 115 pm em muitas carbonilas.</p>
      <p class="sec">Miessler 5ª ed., p. 479–480.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .retro {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .defs {
    position: absolute;
  }
  .paineis {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--espaco-3);
  }
  @media (max-width: 460px) {
    .paineis {
      grid-template-columns: 1fr;
    }
  }
  .painel {
    display: grid;
    gap: var(--espaco-1);
    justify-items: center;
    padding: var(--espaco-2);
    font: inherit;
    color: var(--texto);
    background: var(--fundo);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .painel:hover {
    border-color: var(--area);
  }
  .painel:focus-visible,
  .opcoes button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .painel svg {
    width: 100%;
    max-width: 220px;
    height: auto;
  }
  .ptit,
  .rot {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
  }
  .cheio {
    fill: var(--area);
    fill-opacity: 0.55;
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .cheio.neg {
    fill: url(#rd-hach);
    fill-opacity: 1;
  }
  .vazio {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
  }
  .vazio.neg {
    fill: url(#rd-hach);
  }
  .hach {
    stroke: var(--texto-secundario);
    stroke-width: 1.4;
  }
  .atomo {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .atomo.metal {
    stroke-width: 2.5;
  }
  .sim,
  .fase {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-size: 14px;
    font-weight: 700;
    text-anchor: middle;
  }
  .fase {
    font-size: 15px;
  }
  .lig {
    stroke: var(--texto);
    stroke-width: 1.2;
  }
  .eletron {
    fill: var(--texto);
  }
  .seta {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2;
  }
  .seta.fraca {
    stroke-dasharray: 3 3;
  }
  .ponta {
    fill: var(--texto);
  }
  .eixo {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 15px;
    font-style: italic;
  }
  .eixo-l {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .chave {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-4);
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
  .chave li {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .hexa {
    display: grid;
    gap: var(--espaco-2);
  }
  .opcoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .opcoes button {
    min-height: var(--altura-toque);
    min-width: 7.5rem;
    padding: 0 var(--espaco-3);
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .opcoes button[aria-checked='true'] {
    background: var(--area-suave);
    border: 2px solid var(--area);
    font-weight: 700;
  }
  .leitura {
    margin: 0;
    min-height: 3rem; /* reserva: o texto muda, os controles não pulam */
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  @media (prefers-reduced-motion: no-preference) {
    .seta.pi {
      transition: stroke-width 0.25s ease;
    }
  }
</style>
