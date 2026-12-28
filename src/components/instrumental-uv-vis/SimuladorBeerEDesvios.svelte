<script lang="ts">
  // ============================================================
  // SimuladorBeerEDesvios.svelte — âncora do M14: feixe atravessando a cubeta (T → A, logaritmo ao vivo) acoplado à curva A × c.
  //   Três desvios da lei de Beer: luz espúria (Fig. 13-6, p. 282), banda larga com ε1 ≠ ε2 (Fig. 13-4 e 13-5, p. 280–281) e
  //   equilíbrio do indicador HIn sem tampão (Ex. 13-1 e Fig. 13-3, p. 279–280). Os ε e as faixas de c dos dois primeiros são exemplo NOSSO.
  // Interação: botões de desvio, um passo de concentração, um passo do parâmetro do desvio e (no químico) o tampão. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { DADOS, fmt, absorbancia, absorbanciaComDesvios, absorbanciaIndicador, concentracaoLidaPorReta, tetoLuzEspuria } from '../../lib/instrumental-uv-vis';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const M = DADOS.modelo_didatico;
  const B = M.caminho_cm;
  type Modo = 'ideal' | 'espuria' | 'larga' | 'quimico';
  const MODOS: { id: Modo; rotulo: string }[] = [
    { id: 'ideal', rotulo: 'Reta de Beer' },
    { id: 'espuria', rotulo: 'Luz espúria' },
    { id: 'larga', rotulo: 'Banda larga' },
    { id: 'quimico', rotulo: 'Equilíbrio sem tampão' },
  ];
  const GRADE_MM = Array.from({ length: 16 }, (_, i) => (i * M.espuria.c_max_mmol_L) / 15); // 0 a 1,5 mmol/L
  const GRADE_Q = DADOS.indicador_hin.tabela_24_4.map((l) => l.c_total);
  const ESPURIA = M.espuria.fracoes.map((f) => Math.round(f * 1000) / 10); // em %: 0,1; 1; 5
  const RAZOES = M.policromatico.razoes_epsilon_2;
  const LAMBDAS_Q = [430, 570] as const;

  let modo = $state<Modo>('espuria');
  let iC = $state(10);
  let iP = $state(1);
  let tampao = $state(false);

  const nPassosC = $derived(modo === 'quimico' ? GRADE_Q.length : GRADE_MM.length);
  const nPassosP = $derived(modo === 'espuria' ? ESPURIA.length : modo === 'larga' ? RAZOES.length : modo === 'quimico' ? LAMBDAS_Q.length : 0);
  const iCok = $derived(Math.min(iC, nPassosC - 1));
  const iPok = $derived(Math.min(iP, Math.max(0, nPassosP - 1)));
  const c = $derived(modo === 'quimico' ? GRADE_Q[iCok] : GRADE_MM[iCok] * 1e-3);
  const lamQ = $derived(LAMBDAS_Q[iPok] ?? 430);
  const eps = M.espuria.epsilon;

  // A medida e a "de referência" (Beer ideal, ou a reta tamponada no caso químico), para qualquer c
  function aMedida(x: number): number {
    if (modo === 'espuria') return absorbanciaComDesvios({ c: x, b: B, eps1: eps, fracaoLuzEspuria: ESPURIA[iPok] / 100 });
    if (modo === 'larga') return absorbanciaComDesvios({ c: x, b: B, eps1: M.policromatico.epsilon_1, eps2: M.policromatico.epsilon_1 * RAZOES[iPok], p1: 0.5, p2: 0.5 });
    if (modo === 'quimico') { const r = absorbanciaIndicador(x, lamQ, B); return tampao ? r.absorbanciaTamponada : r.absorbancia; }
    return absorbancia(eps, B, x);
  }
  function aReferencia(x: number): number {
    if (modo === 'larga') return absorbancia(M.policromatico.epsilon_1, B, x) * (1 + RAZOES[iPok]) / 2; // média das duas absorbâncias: a reta que um feixe monocromático em ε médio daria
    if (modo === 'quimico') return absorbanciaIndicador(x, lamQ, B).absorbanciaTamponada;
    return absorbancia(eps, B, x);
  }
  const cMax = $derived(modo === 'quimico' ? GRADE_Q[GRADE_Q.length - 1] : M.espuria.c_max_mmol_L * 1e-3);
  const FP = Array.from({ length: 61 }, (_, i) => i / 60);
  const yMax = $derived(Math.max(0.5, Math.ceil(Math.max(...FP.map((f) => Math.max(aMedida(f * cMax), aReferencia(f * cMax)))) * 2) / 2));

  const W = 330, H = 230, X0 = 44, X1 = 318, YT = 14, YB = 188;
  const xs = $derived(escala(0, cMax, X0, X1));
  const ys = $derived(escala(0, yMax, YB, YT));
  const trilha = (g: (x: number) => number) => FP.map((f, i) => `${i === 0 ? 'M' : 'L'}${xs(f * cMax).toFixed(1)},${ys(g(f * cMax)).toFixed(1)}`).join(' ');
  const dMedida = $derived(trilha(aMedida));
  const dRef = $derived(trilha(aReferencia));
  const unidade = $derived(modo === 'quimico' ? 1e-5 : 1e-3);
  const marcasX = $derived(marcas(0, cMax / unidade, 4));
  const marcasY = $derived(marcas(0, yMax, 4));
  const rotC = (v: number) => fmt(v, v % 1 === 0 ? 0 : 1);

  const A = $derived(aMedida(c));
  const Aref = $derived(aReferencia(c));
  const T = $derived(10 ** -A);
  const padroes = $derived(modo === 'quimico' ? GRADE_Q.slice(0, 3) : GRADE_MM.slice(1, 4).map((v) => v * 1e-3));
  const calib = $derived(c > 0 ? concentracaoLidaPorReta(aMedida, padroes, c) : null);
  // geometria do feixe: espessura de saída proporcional a T
  const espessuraSaida = $derived(Math.max(1.5, 36 * T));
  const nome = $derived(
    modo === 'espuria' ? `${fmt(ESPURIA[iPok], ESPURIA[iPok] < 1 ? 1 : 0)} % de luz espúria`
    : modo === 'larga' ? `ε₂ = ${fmt(RAZOES[iPok], 1)}·ε₁`
    : modo === 'quimico' ? `${lamQ} nm${tampao ? ', com tampão' : ''}`
    : 'sem desvio',
  );
  const leitura = $derived.by(() => {
    const base = `Concentração ${fmt(c / unidade, 1)} × ${modo === 'quimico' ? '10⁻⁵' : '10⁻³'} mol/L, caminho ${fmt(B, 1)} cm: sai ${fmt(100 * T, T < 0.1 ? 2 : 1)} % da luz (T), logo A = −log T = ${fmt(A, 3)}; a reta de referência daria ${fmt(Aref, 3)}.`;
    const teto = modo === 'espuria' ? ` Com ${nome}, A nunca passa de ${fmt(tetoLuzEspuria(ESPURIA[iPok] / 100), 2)}, por maior que seja c.` : '';
    const cal = calib && modo !== 'ideal' && !tampao ? ` Uma reta ajustada nos três primeiros padrões leria esta amostra com erro de ${fmt(100 * calib.erroRelativo, 1)} %.` : '';
    return base + teto + cal;
  });
</script>

<section class="painel" data-area="elementos" aria-label="Lei de Beer e seus desvios: feixe na cubeta e curva de absorbância" aria-describedby={`${uid}-d`}>
  <div class="escolha" role="group" aria-label="Desvio da lei de Beer">
    {#each MODOS as m (m.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={modo === m.id} onclick={() => { modo = m.id; iC = Math.min(iC, (m.id === 'quimico' ? GRADE_Q.length : GRADE_MM.length) - 1); iP = Math.min(iP, 1); }}>{m.rotulo}</button>
    {/each}
  </div>
  <div class="controles">
    <Passo rotulo="Concentração" valor={`${rotC(c / unidade)} × ${modo === 'quimico' ? '10⁻⁵' : '10⁻³'} M`} indice={iCok} total={nPassosC} aoMudar={(i) => (iC = i)} />
    {#if modo === 'espuria'}
      <Passo rotulo="Luz espúria" valor={`${fmt(ESPURIA[iPok], ESPURIA[iPok] < 1 ? 1 : 0)} %`} indice={iPok} total={ESPURIA.length} aoMudar={(i) => (iP = i)} />
    {:else if modo === 'larga'}
      <Passo rotulo="Razão ε₂/ε₁ na banda" valor={fmt(RAZOES[iPok], 1)} indice={iPok} total={RAZOES.length} aoMudar={(i) => (iP = i)} />
    {:else if modo === 'quimico'}
      <Passo rotulo="Comprimento de onda" valor={`${lamQ} nm`} indice={iPok} total={LAMBDAS_Q.length} aoMudar={(i) => (iP = i)} />
      <button type="button" class="botao botao-secundario opcao" aria-pressed={tampao} onclick={() => (tampao = !tampao)}>{tampao ? 'Com tampão (pH = pKa)' : 'Sem tampão'}</button>
    {/if}
  </div>
  <div class="duas">
    <figure>
      <svg viewBox="0 0 330 150" role="img" aria-label={`Feixe de luz atravessando a cubeta: entra com 100 por cento e sai com ${fmt(100 * T, 1)} por cento; absorbância ${fmt(A, 2)}.`}>
        <rect x="8" y={75 - 18} width="120" height="36" class="entra" /><text x="56" y="30" text-anchor="middle" class="t">P₀ (100 %)</text>
        <!-- cubeta de quartzo: a cor escurece com a absorbância, o nível não muda -->
        <path d="M128 24 L138 17 H202 V115 L192 122 H128 Z" class="quartzo" />
        <path d="M134 44 L143 38 H195 V112 L186 118 H134 Z" class="liquido" style={`opacity:${0.15 + 0.65 * (1 - T)}`} />
        <path d="M134 24 V118 H186 V24" class="parede" />
        <path d="M128 24 H192 V122 H128 Z M128 24 L138 17 H202 V115 L192 122 M192 24 L202 17" class="cubeta" />
        <text x="159" y="140" text-anchor="middle" class="t">cubeta, b = {fmt(B, 1)} cm</text>
        <rect x="202" y={75 - espessuraSaida / 2} width="120" height={espessuraSaida} class="sai" /><text x="268" y="30" text-anchor="middle" class="t">P = {fmt(100 * T, T < 0.1 ? 2 : 0)} %</text>
        <text x="268" y="138" text-anchor="middle" class="t">A = −log T = {fmt(A, 2)}</text>
      </svg>
      <figcaption>A espessura do feixe que sai é a transmitância T; a absorbância é o logaritmo dela com sinal trocado.</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Absorbância contra concentração, ${nome}. Linha tracejada: ${modo === 'quimico' ? 'reta com tampão' : modo === 'larga' ? 'reta com a absorbância média' : 'lei de Beer ideal'}. Linha cheia: o que o instrumento mede. No ponto marcado, A = ${fmt(A, 2)}.`}>
        <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
        {#each marcasX as v (v)}<line x1={xs(v * unidade)} x2={xs(v * unidade)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(v * unidade)} y={YB + 16} text-anchor="middle" class="t">{rotC(v)}</text>{/each}
        {#each marcasY as v (v)}<line x1={X0 - 4} x2={X0} y1={ys(v)} y2={ys(v)} class="eixo" /><text x={X0 - 7} y={ys(v) + 4} text-anchor="end" class="t">{fmt(v, 1)}</text>{/each}
        {#if !(modo === 'ideal' || (modo === 'quimico' && tampao))}<path d={dRef} class="ref" />{/if}
        <path d={dMedida} class="linha" />
        <line x1={xs(c)} x2={xs(c)} y1={YT} y2={YB} class="marca" />
        <circle cx={xs(c)} cy={ys(A)} r="6" class="ponto" />
        <text x={X1} y={H - 4} text-anchor="end" class="t">c ({modo === 'quimico' ? '10⁻⁵' : '10⁻³'} mol/L) →</text>
        <text x={X0 + 4} y={H - 4} class="t">A ↑</text>
      </svg>
      <figcaption>Tracejada: a reta esperada. Cheia: o que se mede, {nome}.</figcaption>
    </figure>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">{modo === 'quimico' ? 'Indicador HIn do Exemplo 13-1 (Ka, ε e c do livro, p. 279–280); tampão em pH = pKa é exemplo nosso.' : 'ε e faixas de c são exemplo nosso; a forma das curvas vem das Fig. 13-4 a 13-6 (p. 280–282).'}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 48rem; }
  .escolha, .controles { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .controles :global(.passo) { flex: 1 1 18rem; }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: var(--espaco-3); }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .entra { fill: var(--texto-secundario); opacity: 0.55; }
  .sai { fill: var(--area); }
  .cubeta { fill: none; stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; }
  .quartzo { fill: var(--destaque-suave); fill-opacity: 0.35; }
  .parede { fill: none; stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 2; }
  .liquido { fill: var(--area); }
  .linha { fill: none; stroke: var(--area); stroke-width: 3; }
  .ref { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; stroke-dasharray: 5 4; }
  .marca { stroke: var(--texto); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .ponto { fill: var(--texto); stroke: var(--superficie); stroke-width: 2; }
  .leitura { margin: 0; min-height: 6.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
