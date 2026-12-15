<script lang="ts">
  // ============================================================
  // TopoDaBanda.svelte — cena 2 do M14: por que medir no topo da banda e o teto da luz espúria.
  //   Banda real do [Co(acac)3] em etanol (Barnum 1961, Tab. 2, p. 223; curva lida da Fig. 3, p. 228, só ilustrativa) lida por um feixe
  //   triangular de largura de banda efetiva Δλ_ef (Inst5, Fig. 13-5, p. 281: sem desvio apreciável se Δλ_ef for menor que 1/10 da metade da
  //   largura a meia altura). Teto A = log(1 + P0/Ps): luz espúria p. 281 e Fig. 13-6, p. 282. c fixada (NOSSA): A = 1,0 no máximo.
  // Interação: dois passos (posição do feixe, largura de banda). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { DADOS, CO_ACAC3, fmt, epsilonCoAcac3, absorbanciaBandaLarga, absorbancia, tetoLuzEspuria } from '../../lib/instrumental-uv-vis';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const POS = [450, 500, 550, CO_ACAC3.lambdaMaxNm, 640];
  const LARG = DADOS.fenda_e_banda.larguras_nm;
  const FRACOES = DADOS.modelo_didatico.espuria.fracoes;
  const C = 1 / CO_ACAC3.epsilon; // mol/L: A = 1,0 no máximo, b = 1 cm
  let iPos = $state(3);
  let iLarg = $state(1);
  const l0 = $derived(POS[iPos]);
  const dl = $derived(LARG[iLarg]);
  const aIdeal = $derived(absorbancia(epsilonCoAcac3(l0), 1, C));
  const aLida = $derived(absorbanciaBandaLarga(epsilonCoAcac3, l0, dl, C, 1));
  const queda = $derived(aIdeal > 0 ? (aIdeal - aLida) / aIdeal : 0);

  const W = 330, H = 200, X0 = 40, X1 = 322, YT = 14, YB = 160;
  const LN = Array.from({ length: 76 }, (_, i) => 400 + i * 4);
  const xl = escala(400, 700, X0, X1), ye = escala(0, 160, YB, YT);
  const curva = LN.map((l, i) => `${i === 0 ? 'M' : 'L'}${xl(l).toFixed(1)},${ye(epsilonCoAcac3(l)).toFixed(1)}`).join(' ');
  const triangulo = $derived(`M${xl(Math.max(400, l0 - dl)).toFixed(1)},${YB} L${xl(l0).toFixed(1)},${YB - 52} L${xl(Math.min(700, l0 + dl)).toFixed(1)},${YB} Z`);
  const leitura = $derived(
    `Feixe em ${l0} nm, largura de banda efetiva ${dl} nm: ε ${fmt(epsilonCoAcac3(l0), 0)} no centro; com c de ${fmt(C * 1000, 1)} mmol/L, A seria ${fmt(aIdeal, 3)} e o instrumento lê ${fmt(aLida, 3)}, ${fmt(100 * queda, queda < 0.01 ? 2 : 1)} % abaixo.` +
      (l0 === CO_ACAC3.lambdaMaxNm ? ' No topo, o desvio fica pequeno até para uma banda larga.' : ' Fora do topo, a banda larga mistura ε diferentes e o desvio cresce.'),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Banda de absorção, largura de banda efetiva e teto da luz espúria" aria-describedby={`${uid}-d`}>
  <div class="controles">
    <Passo rotulo="Posição do feixe" valor={`${l0} nm${l0 === CO_ACAC3.lambdaMaxNm ? ' (topo)' : ''}`} indice={iPos} total={POS.length} aoMudar={(i) => (iPos = i)} />
    <Passo rotulo="Largura de banda efetiva" valor={`${dl} nm`} indice={iLarg} total={LARG.length} aoMudar={(i) => (iLarg = i)} />
  </div>
  <div class="duas">
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Banda de absorção do cobalto acetilacetonato entre 400 e 700 nanômetros, com máximo em 595. Um triângulo na base mostra o feixe centrado em ${l0} nanômetros, com largura de banda efetiva de ${dl} nanômetros.`}>
        <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
        {#each [400, 500, 600, 700] as l (l)}<line x1={xl(l)} x2={xl(l)} y1={YB} y2={YB + 4} class="eixo" /><text x={xl(l)} y={YB + 16} text-anchor="middle" class="t">{l}</text>{/each}
        {#each marcas(0, 160, 4) as v (v)}<line x1={X0 - 4} x2={X0} y1={ye(v)} y2={ye(v)} class="eixo" /><text x={X0 - 7} y={ye(v) + 4} text-anchor="end" class="t">{v}</text>{/each}
        <path d={curva} class="linha" />
        <path d={triangulo} class="feixe" />
        <line x1={xl(l0)} x2={xl(l0)} y1={YT} y2={YB} class="marca" />
        <text x={X1} y={H - 4} text-anchor="end" class="t">λ (nm) →</text><text x={X0 + 4} y={H - 4} class="t">ε (L mol⁻¹ cm⁻¹) ↑</text>
      </svg>
      <figcaption>Curva: banda d–d do [Co(acac)₃]. Triângulo: faixa de comprimentos de onda que a fenda deixa passar.</figcaption>
    </figure>
    <figure>
      <svg viewBox="0 0 330 150" role="img" aria-label={`Absorbância máxima que a luz espúria permite: ${FRACOES.map((f) => `${fmt(100 * f, 1)} por cento limita em ${fmt(tetoLuzEspuria(f), 2)}`).join('; ')}.`}>
        {#each FRACOES as f, i (f)}
          <text x="6" y={34 + i * 40} class="t">{fmt(100 * f, 1)} % espúria</text>
          <rect x="100" y={20 + i * 40} width={(tetoLuzEspuria(f) / 3.2) * 170} height="22" class="barra" />
          <text x={104 + (tetoLuzEspuria(f) / 3.2) * 170} y={36 + i * 40} class="t">A ≤ {fmt(tetoLuzEspuria(f), 2)}</text>
        {/each}
      </svg>
      <figcaption>Teto de absorbância: com luz espúria, a curva de calibração achata neste valor.</figcaption>
    </figure>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Curva lida do gráfico de Barnum (1961): ilustra a forma, não serve para medida. Teto: A = log(1 + P₀/Ps) (Inst5, p. 281–282).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 48rem; }
  .controles { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .controles :global(.passo) { flex: 1 1 18rem; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: var(--espaco-3); }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .linha { fill: none; stroke: var(--area); stroke-width: 3; }
  .feixe { fill: var(--area-suave); stroke: var(--texto); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .marca { stroke: var(--texto); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .barra { fill: var(--area); }
  .leitura { margin: 0; min-height: 5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
