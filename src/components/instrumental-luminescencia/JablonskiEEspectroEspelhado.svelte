<script lang="ts">
  // ============================================================
  // JablonskiEEspectroEspelhado.svelte — cena 1 (âncora) do M15: diagrama de Jablonski + espectros em imagem especular (Inst5, Cap. 15, p. 323–330; Fig. 15-1 e 15-5).
  //   A espessura de cada seta é proporcional à fração das moléculas excitadas que tomam aquele caminho (Eq. 15-1, p. 326). As constantes de velocidade, o fator do átomo
  //   pesado, o O₂ e o 77 K são exemplo NOSSO (src/data/instrumental-luminescencia.json); o sentido de cada efeito vem do livro (p. 325–329).
  // Interação: dois botões de molécula e três chaves (aria-pressed). Sem formulário. Props: descricao.
  // ============================================================
  import { DADOS, fmt, escala, marcas, resultadoDoCenario, excitacaoLambda, fluorescenciaLambda, fosforescenciaLambda, lambda00, deslocamentoDeStokesNm, type MoleculaId } from '../../lib/instrumental-luminescencia';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const MOLS = DADOS.moleculas_modelo.itens;
  let molecula = $state<MoleculaId>('bifenila');
  let atomoPesado = $state(false);
  let oxigenio = $state(false);
  let frio = $state(false);
  const mol = $derived(MOLS.find((m) => m.id === molecula)!);
  const r = $derived(resultadoDoCenario({ molecula, atomoPesado, oxigenio, frio }));
  const phiTnr = $derived(Math.max(0, r.phiISC - r.phiP));
  const lw = (frac: number) => (1 + 9 * Math.min(1, frac)).toFixed(1);

  // seta ondulada (processo sem emissão) entre dois pontos
  function onda(x1: number, y1: number, x2: number, y2: number, amp = 3.5, n = 7): string {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    let d = `M${x1},${y1}`;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) / n, e = (i + 1) / n, sg = i % 2 ? -1 : 1;
      d += ` Q${(x1 + dx * s + nx * amp * 2 * sg).toFixed(1)},${(y1 + dy * s + ny * amp * 2 * sg).toFixed(1)} ${(x1 + dx * e).toFixed(1)},${(y1 + dy * e).toFixed(1)}`;
    }
    return d;
  }

  // ----- espectros (λ em nm) -----
  const W = 330, H = 220, X0 = 34, X1 = 322, YT = 16, YB = 178;
  const L0 = 290, L1 = 520;
  const xs = escala(L0, L1, X0, X1);
  const ys = escala(0, 1.1, YB, YT);
  const LS = Array.from({ length: 116 }, (_, k) => L0 + (k * (L1 - L0)) / 115);
  const trilha = (f: (nm: number) => number, alt: number) => LS.map((l, k) => `${k === 0 ? 'M' : 'L'}${xs(l).toFixed(1)},${ys(alt * f(l)).toFixed(1)}`).join(' ');
  const stokes = deslocamentoDeStokesNm();
  const mostraP = $derived(r.phiP > 0.005);
  const leitura = $derived(
    `${mol.rotulo}: de cada 100 moléculas excitadas, ${fmt(100 * r.phiF, 0)} emitem fluorescência (Φ = ${fmt(r.phiF, 2)}) e ${fmt(100 * r.phiISC, 1)} cruzam para o tripleto; o tempo de vida do singleto é de ${fmt(r.tauFNs, 1)} ns. ` +
      (mostraP ? `A fosforescência acende: Φ de fosforescência = ${fmt(r.phiP, 2)}, com tempo de vida de ${fmt(r.tauPS, 2)} s (faixa do livro: 10⁻⁴ a 10 s). ` : `A fosforescência é desprezível (${fmt(100 * r.phiP, 3)} % das moléculas): o tripleto perde a energia por colisões antes de emitir. `) +
      (atomoPesado ? 'Átomo pesado aumenta o cruzamento intersistemas. ' : '') + (oxigenio ? (frio ? 'O₂ não se move na matriz rígida a 77 K. ' : 'O₂ paramagnético suprime a fluorescência. ') : '') + (frio ? 'A 77 K há menos colisões.' : ''),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Diagrama de Jablonski e espectros de excitação e emissão" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Molécula">
    {#each MOLS as m (m.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={molecula === m.id} onclick={() => (molecula = m.id as MoleculaId)}>{m.rotulo}</button>
    {/each}
  </div>
  <div class="grupo" role="group" aria-label="Ambiente">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={atomoPesado} onclick={() => (atomoPesado = !atomoPesado)}>Átomo pesado (Br, I)</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={oxigenio} onclick={() => (oxigenio = !oxigenio)}>O₂ dissolvido</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={frio} onclick={() => (frio = !frio)}>Resfriar a 77 K</button>
  </div>

  <div class="duas">
    <figure>
      <svg viewBox="0 0 330 250" role="img" aria-label={`Diagrama de Jablonski com os níveis S0, S1, S2 e tripleto T1 e as setas dos processos, mais espessas quanto maior a fração de moléculas que as seguem. Fluorescência: ${fmt(100 * r.phiF, 0)} por cento. Cruzamento intersistemas: ${fmt(100 * r.phiISC, 1)} por cento. Fosforescência: ${fmt(100 * r.phiP, 1)} por cento.`}>
        <defs><marker id={`${uid}-s`} markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L9,4.5 L0,9 Z" class="ponta" /></marker></defs>
        <!-- níveis eletrônicos (cada um com linhas vibracionais finas) -->
        {#snippet nivel(x0: number, x1: number, y: number, nome: string, spin: string)}
          <line x1={x0} x2={x1} y1={y} y2={y} class="nivel" />
          {#each [5, 10, 15] as dy (dy)}<line x1={x0} x2={x1 - 40} y1={y - dy} y2={y - dy} class="vib" />{/each}
          <text x={x0} y={y + 14} class="t">{nome} {spin}</text>
        {/snippet}
        {@render nivel(8, 150, 222, 'S₀', '↑↓')}
        {@render nivel(8, 150, 100, 'S₁', '↑↓')}
        {@render nivel(8, 150, 40, 'S₂', '↑↓')}
        {@render nivel(200, 322, 128, 'T₁', '↑↑')}
        <!-- absorção: sobe de S0 a S1 -->
        <line x1="24" x2="24" y1="219" y2="105" class="seta" stroke-width="2.4" marker-end={`url(#${uid}-s)`} />
        <line x1="40" x2="40" y1="219" y2="45" class="seta" stroke-width="2.4" stroke-dasharray="5 3" marker-end={`url(#${uid}-s)`} />
        <!-- 1 fluorescência (reta: emite) -->
        <line x1="62" x2="62" y1="102" y2="217" class="seta" stroke-width={lw(r.phiF)} marker-end={`url(#${uid}-s)`} />
        <!-- 2 conversão interna e 3 externa (onduladas) -->
        <path d={onda(88, 102, 88, 217)} class="seta ond" stroke-width={lw(r.fracoes.interna)} marker-end={`url(#${uid}-s)`} />
        <path d={onda(110, 102, 110, 217)} class="seta ond" stroke-width={lw(r.fracoes.externa + r.fracoes.supressao)} marker-end={`url(#${uid}-s)`} />
        <!-- 4 cruzamento intersistemas S1 -> T1 -->
        <path d={onda(150, 100, 205, 126, 3, 5)} class="seta ond" stroke-width={lw(r.phiISC)} marker-end={`url(#${uid}-s)`} />
        <!-- 5 fosforescência (reta) e 6 relaxação do tripleto (ondulada) -->
        <line x1="232" x2="232" y1="132" y2="217" class="seta" stroke-width={lw(r.phiP)} marker-end={`url(#${uid}-s)`} />
        <path d={onda(268, 132, 268, 217)} class="seta ond" stroke-width={lw(phiTnr)} marker-end={`url(#${uid}-s)`} />
        {#each [[62, 94, '1'], [88, 94, '2'], [110, 94, '3'], [176, 100, '4'], [232, 124, '5'], [268, 124, '6']] as [x, y, n] (n)}
          <circle cx={x} cy={y} r="8" class="num" /><text x={x} y={Number(y) + 4} text-anchor="middle" class="tn">{n}</text>
        {/each}
      </svg>
      <figcaption>Reta = emite luz; ondulada = sem luz. Espessura = fração das moléculas excitadas. Esquema da Fig. 15-1 (Inst5, p. 323).</figcaption>
    </figure>

    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Espectros esquemáticos: a excitação (linha cheia) tem o pico 0–0 em ${fmt(lambda00.excitacao, 0)} nanômetros; a fluorescência (tracejada) é a imagem especular, deslocada ${fmt(stokes, 0)} nanômetros para o vermelho (deslocamento de Stokes), com altura proporcional a ${fmt(r.phiF, 2)}. ${mostraP ? 'A fosforescência (pontilhada) aparece em comprimento de onda ainda maior.' : 'A fosforescência é invisível neste cenário.'}`}>
        <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
        {#each marcas(L0, L1, 5) as l (l)}<line x1={xs(l)} x2={xs(l)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(l)} y={YB + 17} text-anchor="middle" class="t">{fmt(l, 0)}</text>{/each}
        <path d={trilha(excitacaoLambda, 1)} class="curva" />
        <path d={trilha(fluorescenciaLambda, r.phiF)} class="curva trac" />
        {#if mostraP}<path d={trilha(fosforescenciaLambda, r.phiP)} class="curva pont" />{/if}
        <!-- deslocamento de Stokes entre os picos 0–0 -->
        <line x1={xs(lambda00.excitacao)} x2={xs(lambda00.fluorescencia)} y1={ys(1.07)} y2={ys(1.07)} class="seta" stroke-width="1.6" marker-end={`url(#${uid}-s)`} />
        <text x={xs(lambda00.fluorescencia) + 6} y={ys(1.07) + 4} class="t">Stokes {fmt(stokes, 0)} nm</text>
        <text x={xs(lambda00.excitacao) - 6} y={ys(0.62)} text-anchor="end" class="t">excitação</text>
        <text x={xs(lambda00.fluorescencia + 55)} y={ys(Math.max(0.25, r.phiF * 0.55)) - 4} class="t">fluorescência</text>
        {#if mostraP}<text x={xs(lambda00.fosforescencia + 40)} y={ys(r.phiP * 0.9) - 4} class="t">fosforescência</text>{/if}
        <text x={X1} y={H - 4} text-anchor="end" class="t">λ (nm) →</text><text x={X0 + 4} y={H - 4} class="t">intensidade relativa ↑</text>
      </svg>
      <figcaption>Linha cheia: excitação. Tracejada: fluorescência. Pontilhada: fosforescência. Forma esquemática nossa; só o espelho e o sentido do deslocamento são do livro (p. 324 e 330).</figcaption>
    </figure>
  </div>

  <ol class="canais">
    <li><strong>Setas à esquerda</strong>: absorção (S₀ → S₁ e S₂)</li>
    <li><strong>1 Fluorescência</strong>: {fmt(100 * r.phiF, 1)} %</li>
    <li><strong>2 Conversão interna</strong>: {fmt(100 * r.fracoes.interna, 1)} %</li>
    <li><strong>3 Conversão externa e supressão</strong>: {fmt(100 * (r.fracoes.externa + r.fracoes.supressao), 1)} %</li>
    <li><strong>4 Cruzamento intersistemas</strong>: {fmt(100 * r.phiISC, 1)} %</li>
    <li><strong>5 Fosforescência</strong>: {fmt(100 * r.phiP, 2)} %</li>
    <li><strong>6 Relaxação sem luz do tripleto</strong>: {fmt(100 * phiTnr, 1)} %</li>
  </ol>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">As constantes de velocidade do modelo são exemplo nosso, calibradas para Φ ≈ 0,2 (bifenila) e ≈ 1,0 (fluoreno), p. 328; o efeito de cada chave segue o texto do livro (p. 325–329).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: var(--espaco-3); min-width: 0; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .nivel { stroke: var(--texto); stroke-width: 2.4; }
  .vib { stroke: var(--texto-secundario); stroke-width: 0.8; }
  .seta { stroke: var(--texto); fill: none; }
  .ond { stroke: var(--area); }
  .ponta { fill: var(--texto); }
  .num { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.2; }
  .tn { font-size: 11px; font-weight: 700; fill: var(--texto); }
  .t { font-size: 11.5px; fill: var(--texto); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .curva { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .trac { stroke: var(--area); stroke-dasharray: 7 4; }
  .pont { stroke: var(--texto-secundario); stroke-dasharray: 2 3; }
  .canais { margin: 0; padding-left: 0; list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: var(--espaco-1) var(--espaco-3); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
