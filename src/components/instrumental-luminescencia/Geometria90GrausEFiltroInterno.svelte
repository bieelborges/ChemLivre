<script lang="ts">
  // ============================================================
  // Geometria90GrausEFiltroInterno.svelte — cena 5 do M15: cubeta vista de cima, detector a 90° e efeito de filtro interno.
  //   Livro: Eq. 15-4 a 15-7, p. 329–330 (reta só para A baixo; "um gráfico de F contra c pode exibir um máximo"); Fund8, Seção 27B, p. 841–842, Fig. 27.7, p. 842.
  //   A "janela central" (detector que vê só o meio da cubeta) e ε_em/ε_exc = 0,1 são modelo NOSSO. Geometria: Fig. 15-4 e 15-7 (p. 330 e 333).
  // Interação: um passo de absorbância. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, intensidadeFluorescenciaReal, fluorescenciaJanela90, erroDaAproximacaoLinear, concentracaoDoMaximo, concentracaoGemea } from '../../lib/instrumental-luminescencia';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const FI = DADOS.filtro_interno;
  const eExc = FI.eps_exc_L_mol_cm, eEm = eExc * FI.razao_eps_em, b = FI.caminho_cm;
  const AS = FI.absorbancias_do_passo;
  let i = $state(4);
  const A = $derived(AS[i]);
  const c = $derived(A / (eExc * b));
  const f90 = (cc: number) => fluorescenciaJanela90(1, 1, eExc, eEm, b, cc);
  const real = $derived(intensidadeFluorescenciaReal(1, 1, eExc, b, c));
  const lido = $derived(f90(c));
  const cMax = concentracaoDoMaximo(eExc, eEm, b);
  const gemea = $derived(concentracaoGemea(eExc, eEm, b, c));
  const aMax = eExc * b * cMax;

  // cubeta vista de cima
  const feixe = $derived(10 ** -A); // fração da excitação que chega ao fim da cubeta
  // gráfico
  const W = 330, H = 190, X0 = 40, X1 = 318, YT = 12, YB = 158;
  const xs = escala(0, 3, X0, X1), ys = escala(0, 1.1, YB, YT);
  const NA = Array.from({ length: 120 }, (_, k) => (k * 3) / 119 + 1e-6);
  const caminho = (f: (a: number) => number) => NA.map((a, k) => `${k === 0 ? 'M' : 'L'}${xs(a).toFixed(1)},${ys(Math.min(1.1, f(a))).toFixed(1)}`).join(' ');
  const leitura = $derived(
    `A = ${fmt(A, 3)}: a reta da Eq. 15-6 erra ${fmt(100 * erroDaAproximacaoLinear(A), A < 0.1 ? 1 : 0)} % em relação à Eq. 15-4. O feixe chega ao fim da cubeta com ${fmt(100 * feixe, A < 0.1 ? 0 : 1)} % da potência. A leitura do detector a 90° é ${fmt(lido, 3)} (unidades relativas), ${lido > 0.99 * f90(cMax) ? 'perto do máximo' : A > aMax ? 'depois do máximo: a curva já está caindo' : 'antes do máximo'}.` +
      (gemea ? ` Outra amostra, de A = ${fmt(eExc * b * gemea, 2)}, daria a mesma leitura. Diluir a amostra mostra qual das duas é: a diluída sobe ao diluir; a concentrada cai.` : ' Não existe outra concentração com a mesma leitura.'),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Detector a 90 graus e efeito de filtro interno" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Absorbância da amostra" valor={fmt(A, A < 0.1 ? 3 : 2)} indice={i} total={AS.length} aoMudar={(k) => (i = k)} />
  <div class="duas">
    <figure>
      <svg viewBox="0 0 330 190" role="img" aria-label={`Vista de cima da cubeta: o feixe de excitação entra pela esquerda e vai enfraquecendo; chega ao fim com ${fmt(100 * feixe, 0)} por cento da potência. O detector, abaixo, olha a janela central a 90 graus do feixe.`}>
        <rect x="70" y="40" width="190" height="100" class="cubeta" />
        <rect x="70" y="40" width="190" height="100" class="soluto" style={`opacity:${Math.min(0.75, 0.08 + 0.17 * A)}`} />
        <rect x="140" y="40" width="50" height="100" class="janela" />
        <!-- feixe: espessura proporcional à potência restante, em 3 trechos -->
        {#each [0, 1, 2] as k (k)}
          <line x1={70 + k * 63.3} x2={70 + (k + 1) * 63.3} y1="90" y2="90" class="feixe" stroke-width={(1 + 9 * 10 ** (-A * (k + 0.5) / 3)).toFixed(1)} />
        {/each}
        <line x1="8" x2="68" y1="90" y2="90" class="feixe" stroke-width="10" />
        <text x="8" y="76" class="t">excitação</text>
        <line x1="165" x2="165" y1="142" y2="172" class="seta" />
        <polygon points="165,178 159,168 171,168" class="ponta" />
        <text x="175" y="176" class="t">detector a 90°</text>
        <text x="165" y="34" text-anchor="middle" class="t">janela vista pelo detector</text>
      </svg>
      <figcaption>Espessura do feixe = potência de excitação restante. A solução concentrada absorve o feixe antes da janela (absorção primária).</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Gráfico da fluorescência contra a absorbância, de 0 a 3: a reta da Eq. 15-6 sobe sem parar, a Eq. 15-4 satura em 1, e a leitura do detector a 90 graus passa por um máximo perto de A = ${fmt(aMax, 2)} e cai. Marcador em A = ${fmt(A, 3)}.`}>
        <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
        {#each [0, 1, 2, 3] as a (a)}<line x1={xs(a)} x2={xs(a)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(a)} y={YB + 17} text-anchor="middle" class="t">{a}</text>{/each}
        <path d={caminho((a) => Math.LN10 * a)} class="curva pont" />
        <path d={caminho((a) => 1 - 10 ** -a)} class="curva trac" />
        <path d={caminho((a) => f90(a / (eExc * b)))} class="curva" />
        <line x1={xs(A)} x2={xs(A)} y1={YT} y2={YB} class="marca" />
        <circle cx={xs(A)} cy={ys(Math.min(1.1, lido))} r="5.5" class="ponto" />
        <text x={xs(0.15)} y={ys(1.05)} class="t">reta (15-6)</text>
        <text x={xs(1.7)} y={ys(0.97)} class="t">Eq. 15-4</text>
        <text x={xs(1.5)} y={ys(0.27)} class="t">janela a 90°</text>
        <text x={X1} y={H - 6} text-anchor="end" class="t">A = ε·b·c →</text><text x={X0 + 4} y={H - 6} class="t">F relativo ↑</text>
      </svg>
      <figcaption>Pontilhada: reta. Tracejada: Eq. 15-4. Cheia: o que o detector a 90° lê.</figcaption>
    </figure>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">O livro dá a Eq. 15-4 e diz que F pode passar por um máximo (p. 329–330; Fund8, p. 841–842). A curva a 90° (janela central, ε_em = 0,1·ε_exc) é cálculo nosso. Atenção: o erro da reta em A = 0,05 sai de 5,9 % na conta exata, e não 0,13 % como no texto (p. 329).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: var(--espaco-3); min-width: 0; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .cubeta { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .soluto { fill: var(--area); }
  .janela { fill: none; stroke: var(--texto); stroke-width: 2; stroke-dasharray: 5 3; }
  .feixe { stroke: var(--texto); fill: none; }
  .seta { stroke: var(--texto); stroke-width: 2; }
  .ponta { fill: var(--texto); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .curva { fill: none; stroke: var(--texto); stroke-width: 2.6; }
  .trac { stroke-width: 2; stroke-dasharray: 7 4; }
  .pont { stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 2 3; }
  .marca { stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 2; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
