<script lang="ts">
  // ============================================================
  // WalshCatodoOcoEChama.svelte — âncora do M17: por que a absorção atômica precisa de uma fonte de LINHA (princípio de Walsh).
  //   Linha de absorção atômica 0,002–0,005 nm (Inst5, p. 201; Fund8, p. 871); fenda de monocromador comum muito mais larga (0,1 nm em
  //   bons aparelhos, p. 202); a lâmpada de cátodo oco emite linha ainda mais estreita (Fig. 9-10, p. 201). Larguras do painel: exemplos nossos.
  // Interação: dois botões de fonte, três de escala, dois passos (fenda e A real). Sem formulário. Props: descricao.
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { DADOS, fmt, escala, marcas, perfilDaLinha, absorbanciaAparenteFonteContinuaVsHCL, curvaDeCalibracaoAparente } from '../../lib/instrumental-absorcao-atomica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const L = DADOS.larguras_de_linha;
  const wLinha = L.linha_atomica_exemplo_nm;
  const aReais = [0.1, 0.3, 0.6, 1.0];
  const ESCALAS = [{ rotulo: 'Ampla (± 0,6 nm)', m: 0.6 }, { rotulo: 'Média (± 0,02 nm)', m: 0.02 }, { rotulo: 'Fina (± 0,006 nm)', m: 0.006 }];
  let fonte = $state<'continua' | 'hcl'>('continua');
  let ifenda = $state(1);
  let ia = $state(2);
  let ie = $state(0);

  const fenda = $derived(L.fendas_nm[ifenda]);
  const aReal = $derived(aReais[ia]);
  const janela = $derived(fonte === 'continua' ? fenda : L.linha_hcl_exemplo_nm);
  const r = $derived(absorbanciaAparenteFonteContinuaVsHCL(wLinha, janela, aReal));
  const m = $derived(ESCALAS[ie].m);

  const W = 330, H = 190, X0 = 38, X1 = 320, YT = 14, YB = 150;
  const xs = $derived(escala(-m, m, X0, X1));
  const ys = escala(0, 1, YB, YT);
  const N = 240;
  const xsAmostra = $derived(Array.from({ length: N + 1 }, (_, k) => -m + (2 * m * k) / N));
  const caminho = (f: (x: number) => number) => xsAmostra.map((x, k) => `${k === 0 ? 'M' : 'L'}${xs(x).toFixed(1)},${ys(f(x)).toFixed(1)}`).join(' ');
  const absorvida = $derived(caminho((x) => 1 - 10 ** (-aReal * perfilDaLinha(x, wLinha))));
  const emissaoHcl = $derived(caminho((x) => 0.9 * perfilDaLinha(x, L.linha_hcl_exemplo_nm)));
  const xa = $derived(Math.max(-m, -janela / 2)), xb = $derived(Math.min(m, janela / 2));
  const casas = $derived(m < 0.1 ? 3 : 1);

  // curva de calibração (A aparente × A real)
  const CW = 200, CH = 190, CX0 = 38, CX1 = 190, CYT = 14, CYB = 150;
  const AMAX = 1.5;
  const pontos = Array.from({ length: 16 }, (_, k) => (k * AMAX) / 15);
  const curva = $derived(curvaDeCalibracaoAparente(wLinha, janela, pontos.slice(1)));
  const cx = escala(0, AMAX, CX0, CX1), cy = escala(0, AMAX, CYB, CYT);
  const trilha = $derived(`M${cx(0)},${cy(0)} ` + curva.aReais.map((a, k) => `L${cx(a).toFixed(1)},${cy(curva.aparentes[k]).toFixed(1)}`).join(' '));
  const leitura = $derived(
    `${fonte === 'continua' ? `Lâmpada contínua e monocromador com fenda de ${fmt(fenda, 1)} nm` : `Lâmpada de cátodo oco, linha de ${fmt(L.linha_hcl_exemplo_nm, 3)} nm`}; linha atômica de ${fmt(wLinha, 3)} nm. Absorbância real no pico: ${fmt(aReal, 2)}. Absorbância aparente: ${fmt(r.aparente, r.aparente < 0.1 ? 4 : 3)}, ${fmt(100 * r.razao, 1)} % do valor real. Fração da luz da janela que os átomos absorvem: ${fmt(100 * r.fracaoAbsorvida, 1)} %.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Princípio de Walsh: fonte contínua contra lâmpada de cátodo oco" aria-describedby={`${uid}-d`}>
  <div><span class="rot-regua">{'Fenda do monocromador'}: <strong>{`${fmt(fenda, 1)} nm`}</strong></span>
    <Regua rotulo={'Fenda do monocromador'} min={0} max={L.fendas_nm.length - 1} marcas={Array.from({ length: L.fendas_nm.length }, (_, i) => i)} valor={ifenda} onmudou={(v) => (ifenda = v)} desativado={fonte === 'hcl'} /></div>
  <div><span class="rot-regua">{'Absorbância real no pico'}: <strong>{fmt(aReal, 1)}</strong></span>
    <Regua rotulo={'Absorbância real no pico'} min={0} max={aReais.length - 1} marcas={Array.from({ length: aReais.length }, (_, i) => i)} valor={ia} onmudou={(v) => (ia = v)} /></div>

  <div class="duas">
    <figure>
      <svg viewBox={`0 0 ${W} ${H + 68}`} role="group" aria-label={`Espectro ao redor da linha atômica. A área sombreada é a luz que os átomos absorvem. ${fonte === 'continua' ? `A faixa retangular é a luz da lâmpada contínua que passa pela fenda de ${fmt(fenda, 1)} nanômetros: bem mais larga que a linha, só uma fração mínima é absorvida.` : 'A linha estreita é a emissão da lâmpada de cátodo oco, mais fina que a linha de absorção: quase toda a luz dela cai dentro da absorção.'}`}>
      <FichaSvg x={2} y={2} w={150} h={28} rotulo="Lâmp. contínua" ativa={fonte === 'continua'} aria="Lâmpada contínua com monocromador" onescolher={() => (fonte = 'continua')} fonte={10} />
      <FichaSvg x={158} y={2} w={150} h={28} rotulo="Cátodo oco" ativa={fonte === 'hcl'} aria="Lâmpada de cátodo oco" onescolher={() => (fonte = 'hcl')} fonte={10} />
      {#each ESCALAS as e, k (e.rotulo)}
        <FichaSvg x={2 + k * 110} y={34} w={106} h={28} rotulo={e.rotulo} ativa={ie === k} aria="Escala do eixo" onescolher={() => (ie = k)} fonte={10} />
      {/each}
      <g transform="translate(0,68)">
        <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
        {#each marcas(-m, m, 5) as t (t)}<line x1={xs(t)} x2={xs(t)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(t)} y={YB + 17} text-anchor="middle" class="t">{fmt(t, casas)}</text>{/each}
        {#if fonte === 'continua'}
          <rect x={xs(xa)} y={ys(0.9)} width={Math.max(0, xs(xb) - xs(xa))} height={YB - ys(0.9)} class="faixa" />
          <text x={xs(xa) + 6} y={ys(0.9) - 4} class="t">luz da fenda ({fmt(fenda, 1)} nm)</text>
        {:else}
          <path d={emissaoHcl} class="hcl" />
          <text x={xs(0) + 8} y={ys(0.9) - 2} class="t">lâmpada de cátodo oco</text>
        {/if}
        <path d={absorvida} class="abs" />
        <text x={X1} y={H - 4} text-anchor="end" class="t">λ − λ₀ (nm) →</text><text x={X0 + 4} y={H - 4} class="t">fração absorvida ↑</text>
            </g>
    </svg>
      <figcaption>Curva cheia: fração da luz que os átomos absorvem em cada λ (linha de {fmt(wLinha, 3)} nm).</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label={`Curva de calibração: absorbância aparente contra absorbância real, de 0 a ${fmt(AMAX, 1)}. A reta tracejada é o ideal da lei de Beer. ${fonte === 'continua' ? 'Com a lâmpada contínua a curva fica quase deitada sobre o eixo: sensibilidade perdida.' : 'Com a lâmpada de cátodo oco a curva segue perto da reta ideal.'}`}>
        <line x1={CX0} x2={CX1} y1={CYB} y2={CYB} class="eixo" /><line x1={CX0} x2={CX0} y1={CYT} y2={CYB} class="eixo" />
        {#each [0, 0.5, 1, 1.5] as t (t)}<line x1={cx(t)} x2={cx(t)} y1={CYB} y2={CYB + 4} class="eixo" /><text x={cx(t)} y={CYB + 17} text-anchor="middle" class="t">{fmt(t, 1)}</text>{/each}
        <line x1={cx(0)} y1={cy(0)} x2={cx(AMAX)} y2={cy(AMAX)} class="ideal" />
        <path d={trilha} class="linha" />
        <circle cx={cx(aReal)} cy={cy(r.aparente)} r="5" class="ponto" />
        <text x={CX1} y={CH - 4} text-anchor="end" class="t">A real →</text><text x={CX0 + 4} y={CH - 4} class="t">A aparente ↑</text>
      </svg>
      <figcaption>Tracejada: lei de Beer ideal. Cheia: o que o aparelho lê.</figcaption>
    </figure>
  </div>
  <p class="leitura" role="status">{leitura}</p>
  <p class="rodape">Livro: linhas de absorção atômica de 0,002 a 0,005 nm; a lâmpada opera mais fria que o atomizador e por isso tem linha mais estreita (p. 201). Fenda de 0,2 e 1 nm e linha da lâmpada de 0,001 nm: exemplo nosso. A integral da luz absorvida é cálculo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: var(--espaco-3); min-width: 0; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .faixa { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 5 3; }
  .hcl { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .abs { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.4; }
  .ideal { stroke: var(--texto-secundario); stroke-width: 1.6; stroke-dasharray: 6 4; }
  .linha { fill: none; stroke: var(--texto); stroke-width: 2.6; }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 2; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
</style>
