<script lang="ts">
  // ============================================================
  // FundoDeuterioEZeeman.svelte — cena 5 do M17: fumaça e bandas moleculares (fundo) e sua correção.
  //   D₂: lâmpada contínua pela fenda larga mede só o fundo; A_atômica = A_HCL − A_D₂ (Fig. 9-14, p. 205; vale até cerca de 350 nm).
  //   Zeeman: campo de cerca de 10 kG desdobra a linha em três (≈ 0,01 nm; central com o dobro de cada satélite; soma = linha original);
  //   o meio-ciclo paralelo mede átomos + fundo, o perpendicular só o fundo (Fig. 9-15, p. 205–206). Valores do painel: exemplos nossos.
  // Interação: dois botões de método e três passos. Sem formulário. Props: descricao.
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { DADOS, fmt, escala, marcas, perfilDaLinha, sinaisDeCorrecaoD2, absorbanciaZeeman, pesosZeeman } from '../../lib/instrumental-absorcao-atomica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const FU = DADOS.fundo;
  const wLinha = DADOS.larguras_de_linha.linha_atomica_exemplo_nm;
  let modo = $state<'d2' | 'zeeman'>('d2');
  let ifu = $state(2);
  let ian = $state(1);
  let ic = $state(0); // 0 = paralelo, 1 = perpendicular
  const aFundo = $derived(FU.fundos[ifu]);
  const aAtomo = $derived(FU.atomicas[ian]);
  const d2 = $derived(sinaisDeCorrecaoD2(aAtomo, aFundo));
  const z = $derived(absorbanciaZeeman(aAtomo, aFundo));

  const W = 330, H = 200, X0 = 38, X1 = 322, YT = 14, YB = 160, M = 0.02, YMAX = 1.8;
  const xs = escala(-M, M, X0, X1), ys = escala(0, YMAX, YB, YT);
  const SEP = FU.zeeman_separacao_nm;
  const N = 300;
  const amostra = Array.from({ length: N + 1 }, (_, k) => -M + (2 * M * k) / N);
  const caminho = (f: (x: number) => number) => amostra.map((x, k) => `${k === 0 ? 'M' : 'L'}${xs(x).toFixed(1)},${ys(f(x)).toFixed(1)}`).join(' ');
  const linhaD2 = $derived(caminho((x) => aFundo + aAtomo * perfilDaLinha(x, wLinha)));
  const satelites = $derived(caminho((x) => aFundo + aAtomo * (pesosZeeman[0] * perfilDaLinha(x + SEP, wLinha) + pesosZeeman[2] * perfilDaLinha(x - SEP, wLinha))));
  const central = $derived(caminho((x) => aFundo + aAtomo * pesosZeeman[1] * perfilDaLinha(x, wLinha)));
  const fundoReta = $derived(caminho(() => aFundo));
  const leitura = $derived(
    modo === 'd2'
      ? `Fundo de absorbância ${fmt(aFundo, 1)} e átomos com ${fmt(aAtomo, 1)}. A lâmpada de cátodo oco, de linha estreita, lê ${fmt(d2.hcl, 3)} (átomos mais fundo). A lâmpada de D₂, de banda larga, lê ${fmt(d2.d2, 3)}: quase só o fundo, porque a linha atômica é só uma fração mínima da fenda. Diferença: ${fmt(d2.corrigida, 3)}, contra ${fmt(aAtomo, 1)} real (erro ${fmt(d2.erro, 3)}). Sem correção o erro seria ${fmt(aFundo, 1)}.`
      : `Fundo ${fmt(aFundo, 1)} e átomos ${fmt(aAtomo, 1)}. Meio-ciclo paralelo: a lâmpada atravessa a linha central e lê ${fmt(z.paralelo, 3)} (átomos mais fundo). Meio-ciclo perpendicular: a central não absorve essa polarização e os satélites estão deslocados 0,01 nm da linha da lâmpada, então lê ${fmt(z.perpendicular, 3)}, só o fundo. A diferença é ${fmt(z.corrigida, 3)}, exatamente a absorbância dos átomos; as alturas 1 : 2 : 1 somam a da linha original.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Correção de fundo por deutério e por efeito Zeeman" aria-describedby={`${uid}-d`}>
  <div><span class="rot-regua">{'Fundo (A)'}: <strong>{fmt(aFundo, 1)}</strong></span>
    <Regua rotulo={'Fundo (A)'} min={0} max={FU.fundos.length - 1} marcas={Array.from({ length: FU.fundos.length }, (_, i) => i)} valor={ifu} onmudou={(v) => (ifu = v)} /></div>
  <div><span class="rot-regua">{'Átomos (A)'}: <strong>{fmt(aAtomo, 1)}</strong></span>
    <Regua rotulo={'Átomos (A)'} min={0} max={FU.atomicas.length - 1} marcas={Array.from({ length: FU.atomicas.length }, (_, i) => i)} valor={ian} onmudou={(v) => (ian = v)} /></div>
  <div><span class="rot-regua">{'Meio-ciclo (Zeeman)'}: <strong>{ic === 0 ? 'paralelo' : 'perpendicular'}</strong></span>
    <Regua rotulo={'Meio-ciclo (Zeeman)'} min={0} max={2 - 1} marcas={Array.from({ length: 2 }, (_, i) => i)} valor={ic} onmudou={(v) => (ic = v)} desativado={modo === 'd2'} /></div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H + 36}`} role="group" aria-label={modo === 'd2' ? `Absorbância contra comprimento de onda: um fundo plano de ${fmt(aFundo, 1)} com a linha atômica estreita, de altura ${fmt(aAtomo, 1)}, por cima. A lâmpada de cátodo oco lê no pico, átomos mais fundo; a faixa larga da lâmpada de deutério cobre todo o quadro e lê o fundo.` : `Absorbância contra comprimento de onda com campo magnético: a linha atômica se desdobra em três, a central com o dobro da altura de cada satélite, separadas por 0,01 nanômetro, sobre um fundo plano de ${fmt(aFundo, 1)}. No meio-ciclo ${ic === 0 ? 'paralelo, só a linha central absorve a luz da lâmpada' : 'perpendicular, só os satélites absorvem e estão fora da linha da lâmpada'}.`}>
      <FichaSvg x={2} y={2} w={150} h={28} rotulo="Lâmpada de D₂" ativa={modo === 'd2'} aria="Correção por lâmpada de deutério" onescolher={() => (modo = 'd2')} fonte={10} />
      <FichaSvg x={158} y={2} w={150} h={28} rotulo="Efeito Zeeman" ativa={modo === 'zeeman'} aria="Correção por efeito Zeeman" onescolher={() => (modo = 'zeeman')} fonte={10} />
      <g transform="translate(0,36)">
      <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
      {#each marcas(-M, M, 5) as t (t)}<line x1={xs(t)} x2={xs(t)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(t)} y={YB + 17} text-anchor="middle" class="t">{fmt(t, 3)}</text>{/each}
      <path d={fundoReta} class="fundo" />
      {#if modo === 'd2'}
        <rect x={X0} y={ys(aFundo) - 5} width={X1 - X0} height="10" class="faixa" />
        <path d={linhaD2} class="linha" />
        <rect x={xs(-0.0005)} y={YT} width={xs(0.0005) - xs(-0.0005)} height={YB - YT} class="hcl" />
        <text x={xs(0) + 8} y={YT + 12} class="t">lâmpada de cátodo oco</text>
        <text x={X0 + 6} y={ys(aFundo) - 10} class="t">faixa da lâmpada de D₂ (fenda larga)</text>
      {:else}
        <path d={ic === 0 ? central : satelites} class="linha" />
        <path d={ic === 0 ? satelites : central} class="linha esmaecida" />
        <line x1={xs(0)} x2={xs(0)} y1={YT} y2={YB} class="hcl-linha" />
        <text x={xs(0) + 6} y={YT + 12} class="t">linha da lâmpada</text>
      {/if}
      <text x={X1} y={H - 4} text-anchor="end" class="t">λ − λ₀ (nm) →</text><text x={X0 + 4} y={H - 4} class="t">absorbância ↑</text>
          </g>
    </svg>
    <figcaption>{modo === 'd2' ? 'Faixa cinza: a fenda larga da lâmpada de D₂; barra: a linha da lâmpada de cátodo oco.' : 'Cheia: o que absorve neste meio-ciclo. Pontilhada: a outra componente.'}</figcaption>
  </figure>
  <p class="leitura" role="status">{leitura}</p>
  <p class="rodape">Livro: a correção com D₂ falha acima de cerca de 350 nm, e o desalinhamento das duas lâmpadas dá erro para mais ou para menos; o Zeeman corrige melhor e serve ao forno com amostras como urina e sangue, com fundo perto de A = 1 (p. 205–206). As absorbâncias do painel e o fundo plano são exemplo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .fundo { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 6 4; }
  .linha { fill: none; stroke: var(--texto); stroke-width: 2.6; }
  .esmaecida { stroke: var(--texto-secundario); stroke-dasharray: 2 3; stroke-width: 1.8; }
  .faixa { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; }
  .hcl { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.6; }
  .hcl-linha { stroke: var(--area); stroke-width: 2.6; }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
</style>
