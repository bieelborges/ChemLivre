<script lang="ts">
  // ============================================================
  // InjetorSplitSplitless.svelte — cena 3 do M20: injetor com divisor de amostra (split). A amostra vaporiza instantaneamente (porta ~50 °C acima do ponto de ebulição
  //   do componente menos volátil) e só uma fração conhecida entra no capilar (Inst5, Seção 27B-2, p. 622, Fig. 27-3; Fund8, p. 961: 1:100 a 1:500).
  //   Splitless e on-column: Shimadzu Nexis GC-2030 Manual, p. 305 e 307. Volume injetado (1 µL) e vazão da coluna (1,0 mL/min): exemplo nosso.
  // Interação: um passo com a vazão de ventilação do divisor. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, razaoSplit, termoDaRazao, volumeNaColuna, posicaoNaFaixaDoLivro, sobrecargaDoCapilar } from '../../lib/instrumental-cg';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const I = DADOS.injetor;
  const PASSOS = I.passos_f_split_ml_min;
  let i = $state(I.padrao_indice);
  const fSplit = $derived(PASSOS[i]);
  const fCol = I.f_coluna_ml_min;
  const n = $derived(termoDaRazao(fCol, fSplit));
  const fracao = $derived(razaoSplit(fCol, fSplit));
  const vCol = $derived(volumeNaColuna(I.v_injetado_ul, fCol, fSplit));
  const sobre = $derived(sobrecargaDoCapilar(vCol));
  const faixa = $derived(posicaoNaFaixaDoLivro(Math.round(n)));
  const rotulo = $derived(fSplit === 0 ? 'sem divisão (1:1)' : `1:${fmt(n, 0)}`);
  const pos = $derived(faixa === 'dentro' ? 'dentro da faixa de 1:100 a 1:500 do livro' : faixa === 'abaixo' ? 'abaixo de 1:100: divide pouco para um capilar' : 'acima de 1:500');

  const W = 330, H = 262;
  // régua logarítmica do volume que chega à coluna (µL), de 10⁻³ a 1
  const RX0 = 24, RX1 = 306, RY = 214;
  const rx = escala(-3, 0, RX0, RX1);
  const px = $derived(rx(Math.log10(Math.max(vCol, 1e-3))));
  const larguraVent = $derived(2 + 12 * (Math.log10(1 + fSplit) / Math.log10(500)));
  const leitura = $derived(
    `Razão ${rotulo}: ${fmt(fCol, 1)} mL/min seguem para a coluna e ${fmt(fSplit, 0)} mL/min saem pela ventilação do divisor. Entra ${fmt(fracao * 100, fracao < 0.1 ? 1 : 0)} % da amostra: de 1 µL injetado, ${fmt(vCol, vCol < 0.01 ? 3 : 2)} µL chegam à coluna, ` +
      (sobre <= 1.01 ? 'quase o volume que um capilar comporta (da ordem de 10⁻³ µL).' : `cerca de ${fmt(sobre, sobre < 10 ? 1 : 0)} vezes o que um capilar comporta (da ordem de 10⁻³ µL), então o pico alarga e a resolução cai.`) + ` A razão está ${pos}.`,
  );
</script>

<section class="painel" data-area="solidos" aria-label="Injetor com divisor de amostra" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Ventilação do divisor" valor={`${fmt(fSplit, 0)} mL/min · ${rotulo}`} indice={i} total={PASSOS.length} aoMudar={(k) => (i = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Corte do injetor: a seringa fura o septo e deposita a amostra na câmara aquecida; o gás de arraste leva o vapor, e a divisão manda uma fração para a coluna e o resto para a ventilação. Régua do volume que chega à coluna. ${leitura}`}>
      <!-- seringa e septo -->
      <rect x="88" y="6" width="16" height="30" class="metal" /><line x1="96" x2="96" y1="36" y2="66" class="agulha" />
      <rect x="70" y="36" width="52" height="8" class="septo" /><text x="128" y="43" class="rot">septo</text>
      <!-- câmara de vaporização -->
      <rect x="70" y="44" width="52" height="86" class="camara" />
      <text x="128" y="62" class="rot">câmara aquecida</text><text x="128" y="75" class="rot">(~50 °C acima do ponto</text><text x="128" y="88" class="rot">de ebulição do menos volátil)</text>
      <!-- gás de arraste entra pela esquerda -->
      <line x1="10" x2="70" y1="58" y2="58" class="seta" /><polygon points="70,58 62,54 62,62" class="ponta" /><text x="8" y="50" class="rot">gás de arraste</text>
      <!-- saídas: coluna (abaixo) e ventilação (direita) -->
      <line x1="96" x2="96" y1="130" y2="168" class="seta col" /><polygon points="96,174 91,164 101,164" class="ponta" />
      <text x="106" y="156" class="rot forte">coluna: {fmt(fCol, 1)} mL/min</text>
      <line x1="122" x2="228" y1="122" y2="122" style={`stroke-width:${larguraVent.toFixed(1)}`} class="seta" /><polygon points="236,122 226,115 226,129" class="ponta" />
      <text x="140" y={112 - larguraVent / 2} class="rot forte">ventilação: {fmt(fSplit, 0)} mL/min</text>
      <!-- régua do volume na coluna -->
      <text x="8" y="188" class="rot">volume que chega à coluna (µL, escala log)</text>
      <rect x={rx(Math.log10(0.002))} y={RY - 14} width={rx(Math.log10(0.01)) - rx(Math.log10(0.002))} height="14" class="faixa" />
      <line x1={RX0} x2={RX1} y1={RY} y2={RY} class="eixo" />
      {#each [-3, -2, -1, 0] as e (e)}<line x1={rx(e)} x2={rx(e)} y1={RY} y2={RY + 4} class="eixo" /><text x={rx(e)} y={RY + 17} text-anchor="middle" class="rot">{e === 0 ? '1' : e === -1 ? '0,1' : e === -2 ? '0,01' : '0,001'}</text>{/each}
      <line x1={rx(-3)} x2={rx(-3)} y1={RY - 22} y2={RY} class="alvo" /><text x={rx(-3) + 4} y={RY - 24} class="rot">capilar: ~10⁻³</text>
      <text x={(rx(Math.log10(0.002)) + rx(Math.log10(0.01))) / 2} y={RY - 18} text-anchor="middle" class="rot">1:100 a 1:500</text>
      <polygon points={`${px},${RY} ${px - 6},${RY - 12} ${px + 6},${RY - 12}`} class="marca" />
    </svg>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Esquema fora de escala. Volume injetado de 1 µL e vazão de 1,0 mL/min na coluna: exemplo nosso. Divisão 1:n = fração 1/n da amostra entra (leitura do Fund8, p. 961). Injeção sem divisão (splitless) e direta na coluna (on-column): sem fonte no acervo, não simuladas.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .metal { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.4; }
  .agulha { stroke: var(--texto); stroke-width: 2; }
  .septo { fill: var(--area-suave); stroke: var(--texto); stroke-width: 1.4; }
  .camara { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; }
  .seta { stroke: var(--area); stroke-width: 3; fill: none; }
  .seta.col { stroke-width: 3; }
  .ponta { fill: var(--area); }
  .faixa { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.2; }
  .alvo { stroke: var(--texto); stroke-width: 1.4; stroke-dasharray: 3 2; }
  .marca { fill: var(--fundo); stroke: var(--texto); stroke-width: 2; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
