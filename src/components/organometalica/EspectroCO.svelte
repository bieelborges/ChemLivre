<script lang="ts">
  // ============================================================
  // EspectroCO.svelte — cena "ν(CO) lê o ambiente": frequências do livro numa régua, ligante a ligante.
  //
  // Uma régua de número de onda (cm⁻¹, crescente para a direita) com uma linha por complexo e a linha tracejada
  // do CO livre (2143 cm⁻¹, p. 479). Séries (dados de src/data/organometalica.json, cada uma com a sua página):
  //   • fosfinas: fac-Mo(CO)₃L₃, Tab. 13.11 (p. 516): L mais doador σ e pior aceitador π → ν(CO) menor;
  //   • modo de ligação: faixas da Tab. 13.2 (p. 481) e as bandas do Fe₂(CO)₉ (Fig. 13.14);
  //   • ordem da ligação Mo–Mo: dímeros [CpMo(CO)ₓ]₂ (p. 482);
  //   • CO, CS, CSe, CTe em Ru (Tab. 13.3, p. 485): aqui a régua é de ν(C–E), e o livro diz que a queda vem
  //     sobretudo da MASSA do heteroátomo (a tela diz isso, para não induzir a leitura "só retrodoação").
  // As hexacarbonilas ficam na cena da retrodoação (sem recurso repetido, regra 4).
  // Tocar numa marca abre o cartão colado a ela.
  //
  // Teclado: o seletor de série usa ← →; as marcas são focáveis (Tab) e Enter abre o cartão.
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { CO_LIVRE, NU_CO, formulaLegivel, modosCompativeis } from '../../lib/organometalica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  interface Marca {
    nu: number;
    rotulo: string;
    forma: 'circulo' | 'quadrado';
  }
  interface Linha {
    rotulo: string;
    marcas: Marca[];
    faixa?: [number, number];
    faixaAberta?: boolean;
  }
  interface Serie {
    id: string;
    titulo: string;
    grandeza: string;
    eixo: [number, number];
    linhas: Linha[];
    leitura: string;
    fonte: string;
  }

  const fe2 = NU_CO.modos_de_ponte.exemplo_Fe2CO9;
  const SERIES: Serie[] = [
    {
      id: 'fosfinas',
      titulo: 'Fosfinas em Mo',
      grandeza: 'ν(CO)',
      eixo: [1800, 2200],
      linhas: NU_CO.fosfinas_em_Mo.itens.map((x) => ({
        rotulo: formulaLegivel(x.complexo.replace('fac-Mo(CO)3', 'L = ').replace(/^L = \((.*)\)3$/, 'L = $1')),
        marcas: x.nu.map((n, i) => ({ nu: n, rotulo: `banda ${i + 1}`, forma: i === 0 ? 'circulo' : 'quadrado' }) as Marca),
      })),
      leitura: 'O mesmo Mo(CO)₃ com outros três ligantes L. PF₃ quase não doa e aceita π; PMe₃ doa bem e não aceita: sobra mais densidade para os CO, e o ν(CO) cai.',
      fonte: NU_CO.fosfinas_em_Mo.fonte,
    },
    {
      id: 'modos',
      titulo: 'Terminal ou em ponte',
      grandeza: 'ν(CO)',
      eixo: [1550, 2200],
      linhas: [
        ...NU_CO.modos_de_ponte.itens
          .filter((m) => m.modo !== 'CO livre')
          .map((m) => ({
            rotulo: m.modo.replace('μ2', 'μ₂').replace('μ3', 'μ₃').replace('μ4', 'μ₄'),
            marcas: [],
            faixa: [m.faixa[0] ?? 1550, m.faixa[1]] as [number, number],
            faixaAberta: m.faixa[0] === null,
          })),
        {
          rotulo: 'Fe₂(CO)₉',
          marcas: [
            ...fe2.nu_terminal.map((n) => ({ nu: n, rotulo: 'CO terminal', forma: 'circulo' }) as Marca),
            { nu: fe2.nu_ponte, rotulo: 'CO em ponte', forma: 'quadrado' } as Marca,
          ],
        },
      ],
      leitura: 'Um CO entre dois ou três metais recebe retrodoação de todos: o ν(CO) cai mais que no CO terminal. As faixas se tocam; leia-as como aproximadas.',
      fonte: `${NU_CO.modos_de_ponte.fonte}; Fe₂(CO)₉: Fig. 13.14`,
    },
    {
      id: 'dimeros',
      titulo: 'Ligação Mo–Mo',
      grandeza: 'ν(CO)',
      eixo: [1800, 2200],
      linhas: NU_CO.dimeros_CpMo.itens.map((x, j) => ({
        rotulo: j === 0 ? '[CpMo(CO)₃]₂, Mo–Mo simples' : '[CpMo(CO)₂]₂, Mo≡Mo',
        marcas: x.nu.map((n, i) => ({ nu: n, rotulo: `banda ${i + 1}`, forma: i === 0 ? 'circulo' : 'quadrado' }) as Marca),
      })),
      leitura: 'Ao perder 2 CO, a ligação Mo–Mo passa de simples a tripla e os CO restantes ficam quase lineares em ponte: o ν(CO) cai.',
      fonte: NU_CO.dimeros_CpMo.fonte,
    },
    {
      id: 'calcogenios',
      titulo: 'CO, CS, CSe, CTe',
      grandeza: 'ν(C–E)',
      eixo: [950, 2200],
      linhas: NU_CO.CO_CS_CSe_CTe.itens.map((x) => ({
        rotulo: `Ru–C≡${x.E.slice(1)}`,
        marcas: [{ nu: x.nu, rotulo: `ν(C–${x.E.slice(1)})`, forma: 'circulo' } as Marca],
      })),
      leitura: 'Aqui a régua é ν(C–E), não ν(CO). A queda vem sobretudo da massa maior do heteroátomo, mais do que do aumento do caráter aceitador π (p. 485).',
      fonte: NU_CO.CO_CS_CSe_CTe.fonte,
    },
  ];

  let si = $state(0);
  const s = $derived(SERIES[si]);

  // ---------- régua ----------
  let largura = $state(0);
  const W = $derived(Math.max(320, largura));
  const ESQ = 210; // coluna dos rótulos
  const DIR = 20;
  const LIN = 40;
  const TOPO = 18;
  const ALT = $derived(TOPO + s.linhas.length * LIN + 46);
  const yEixo = $derived(TOPO + s.linhas.length * LIN + 6);
  const gx = (v: number) => ESQ + ((v - s.eixo[0]) / (s.eixo[1] - s.eixo[0])) * (W - ESQ - DIR);
  const tiques = $derived.by(() => {
    const passo = s.eixo[1] - s.eixo[0] > 800 ? 200 : 100;
    const out: number[] = [];
    for (let v = Math.ceil(s.eixo[0] / passo) * passo; v <= s.eixo[1]; v += passo) out.push(v);
    return out;
  });
  const estreita = $derived(W < 560);

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<{ linha: Linha; marca: Marca } | null>(null);
  function abrir(el: Element, linha: Linha, marca: Marca) {
    sel = { linha, marca };
    cartao?.abrir(el as HTMLElement);
  }
  function teclaMarca(ev: KeyboardEvent, linha: Linha, marca: Marca) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(ev.currentTarget as Element, linha, marca);
    }
  }
  function teclaSerie(ev: KeyboardEvent) {
    const n = SERIES.length;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') si = (si + 1) % n;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') si = (si - 1 + n) % n;
    else return;
    ev.preventDefault();
    const grupo = (ev.currentTarget as HTMLElement).parentElement;
    queueMicrotask(() => grupo?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
  }
</script>

<section class="espectro cartao" data-area="elementos" aria-label={descricao}>
  <div class="series" role="radiogroup" aria-label="Série de complexos">
    {#each SERIES as x, i}
      <button type="button" role="radio" aria-checked={si === i} tabindex={si === i ? 0 : -1} onclick={() => (si = i)} onkeydown={teclaSerie}>{x.titulo}</button>
    {/each}
  </div>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={W} height={ALT} viewBox={`0 0 ${W} ${ALT}`} role="group" aria-label={`Régua de ${s.grandeza} em cm⁻¹: ${s.titulo}`}>
        <!-- CO livre -->
        <line class="livre" x1={gx(CO_LIVRE)} x2={gx(CO_LIVRE)} y1={4} y2={yEixo} />
        <text class="livre-txt" x={gx(CO_LIVRE) - 4} y={12} text-anchor="end">CO livre {CO_LIVRE}</text>

        {#each s.linhas as linha, j}
          {@const y = TOPO + j * LIN + LIN / 2}
          <text class="rot-linha" x={ESQ - 10} y={y + 4} text-anchor="end">{estreita ? linha.rotulo.replace(/,.*$/, '') : linha.rotulo}</text>
          <line class="guia" x1={ESQ} x2={W - DIR} y1={y} y2={y} />
          {#if linha.faixa}
            <rect class="faixa" class:aberta={linha.faixaAberta} x={gx(linha.faixa[0])} y={y - 9} width={Math.max(3, gx(linha.faixa[1]) - gx(linha.faixa[0]))} height="18" rx="3" />
            <text class="faixa-txt" x={(gx(linha.faixa[0]) + gx(linha.faixa[1])) / 2} y={y + 4} text-anchor="middle">{linha.faixaAberta ? `< ${linha.faixa[1]}` : `${linha.faixa[0]}–${linha.faixa[1]}`}</text>
          {/if}
          {#each linha.marcas as m}
            {@const x = gx(m.nu)}
            <g
              class="marca"
              role="button"
              tabindex="0"
              aria-label={`${linha.rotulo}, ${m.rotulo}: ${m.nu} cm⁻¹`}
              onclick={(ev) => abrir(ev.currentTarget, linha, m)}
              onkeydown={(ev) => teclaMarca(ev, linha, m)}
            >
              <rect class="alvo" x={x - 14} y={y - 16} width="28" height="32" />
              {#if m.forma === 'circulo'}
                <circle class="ponto" cx={x} cy={y} r="7" />
              {:else}
                <rect class="ponto alt" x={x - 6.5} y={y - 6.5} width="13" height="13" />
              {/if}
            </g>
          {/each}
        {/each}

        <line class="eixo" x1={ESQ} x2={W - DIR} y1={yEixo} y2={yEixo} />
        {#each tiques as v}
          <line class="tique" x1={gx(v)} x2={gx(v)} y1={yEixo} y2={yEixo + 5} />
          <text class="marca-txt" x={gx(v)} y={yEixo + 18} text-anchor="middle">{v}</text>
        {/each}
        <text class="marca-txt" x={(ESQ + W - DIR) / 2} y={yEixo + 36} text-anchor="middle">{s.grandeza} / cm⁻¹ (ligação C–O mais forte para a direita)</text>
      </svg>
    {/if}
  </div>
  <p class="leitura">{s.leitura}</p>
  <p class="sec">
    {#if s.id === 'fosfinas' || s.id === 'dimeros'}● e ■: as duas bandas de cada complexo. {:else if s.id === 'modos'}● terminal, ■ ponte. {/if}{s.fonte}.
  </p>

  <CartaoItem bind:this={cartao} rotulo={sel ? `${sel.linha.rotulo}, ${sel.marca.rotulo}` : 'Banda'} titulo={sel?.linha.rotulo ?? ''}>
    {#if sel}
      <p>{sel.marca.rotulo}: <strong class="mono">{sel.marca.nu} cm⁻¹</strong>{s.grandeza === 'ν(CO)' ? `, ${CO_LIVRE - sel.marca.nu} abaixo do CO livre` : ''}.</p>
      {#if s.grandeza === 'ν(CO)'}
        <p class="sec">Pela Tab. 13.2 (p. 481), cai na faixa de: {modosCompativeis(sel.marca.nu).join(', ') || 'nenhuma faixa tabelada'}.</p>
      {:else}
        <!-- A distância Ru–C da Tab. 13.3 não é mostrada: o livro escreve "nm" com valores ≈ 1,8, que só fazem
             sentido em ångström (pendência para o Gabriel conferir na edição original). -->
        <p class="sec">Mesmo complexo de Ru, só o calcogênio muda; a massa reduzida C–E cresce de O a Te.</p>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .espectro {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .series {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .series button {
    min-height: var(--altura-toque);
    min-width: 10rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .series button[aria-checked='true'] {
    background: var(--area-suave);
    border: 2px solid var(--area);
    font-weight: 700;
  }
  .series button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
  }
  .livre {
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 5 3;
  }
  .faixa-txt {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .livre-txt,
  .marca-txt {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .rot-linha {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-size: 13px;
    font-weight: 600;
  }
  .guia {
    stroke: var(--borda);
  }
  .faixa {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .faixa.aberta {
    stroke-dasharray: 4 3;
  }
  .eixo {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .tique {
    stroke: var(--texto-secundario);
  }
  .ponto {
    fill: var(--area);
    stroke: var(--texto);
    stroke-width: 1.2;
  }
  .ponto.alt {
    fill: var(--superficie);
    stroke: var(--area);
    stroke-width: 2.5;
  }
  .alvo {
    fill: transparent;
  }
  .marca {
    cursor: pointer;
    outline: none;
  }
  .marca:focus-visible .alvo {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .leitura {
    margin: 0;
    min-height: 3rem;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
</style>
