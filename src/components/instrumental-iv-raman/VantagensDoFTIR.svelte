<script lang="ts">
  // ============================================================
  // VantagensDoFTIR.svelte — cena 2 do M16: as três vantagens do FTIR sobre o dispersivo, em três abas.
  //  · Fellgett (multiplex): Inst5 p. 174–175 (1500 elementos, 0,5 s cada, 750 s; S/N × √1500 ≈ 39). σ do FTIR = 0,02: exemplo NOSSO.
  //  · Jacquinot (sem fendas): Inst5 p. 356 (transporte de energia 1 a 2 ordens de grandeza maior). O nome do epônimo não está no livro.
  //  · Connes (laser He–Ne): Inst5 p. 354–355 (cada cruzamento por zero do laser marca uma amostra; também controla a velocidade do espelho).
  // Interação: três botões de aba e um passo (elementos de resolução). Sem formulário; sem animação. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, ganhoFellgett, tempoPorElementoDispersivo, ruidoDispersivo, comRuido, espectroDidatico, intervaloAmostragemLaserNm } from '../../lib/instrumental-iv-raman';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const V = DADOS.vantagens_ftir;
  const ABAS = [
    { id: 'fellgett', rotulo: 'Fellgett: todos de uma vez' },
    { id: 'jacquinot', rotulo: 'Jacquinot: sem fendas' },
    { id: 'connes', rotulo: 'Connes: laser como régua' },
  ] as const;
  let aba = $state<(typeof ABAS)[number]['id']>('fellgett');
  let iM = $state(3);
  const M = $derived(V.elementos_exemplo[iM]);
  const T_TOTAL = V.exemplo_livro.tempo_total_s;

  const NP = 160;
  const base = espectroDidatico(NP);
  const W = 330;
  const xe = escala(0, NP - 1, 12, W - 10);
  const ye = escala(-1, 2.4, 70, 6);
  const tracado = (y: number[]) => y.map((v, i) => `${i ? 'L' : 'M'}${xe(i).toFixed(1)},${ye(Math.max(-1, Math.min(2.4, v))).toFixed(1)}`).join('');
  const sFT = V.ruido_ftir_exemplo;
  const ftir = $derived(tracado(comRuido(base, sFT, 11)));
  const disp = $derived(tracado(comRuido(base, ruidoDispersivo(sFT, M), 12)));

  // Jacquinot: barras em escala log (1 → 100)
  const xl = escala(0, 2, 70, W - 14);
  // Connes: cosseno do laser e interferograma de IV amostrado nos cruzamentos por zero
  const xc = escala(0, 6, 14, W - 12);
  const cos = (f: number, a: number) => Array.from({ length: 241 }, (_, i) => `${i ? 'L' : 'M'}${xc((i / 240) * 6).toFixed(1)},${(a - 24 * Math.cos(2 * Math.PI * f * (i / 240) * 6)).toFixed(1)}`).join('');
  const cruzamentos = Array.from({ length: 12 }, (_, k) => 0.25 + 0.5 * k);
  const leitura = $derived(
    aba === 'fellgett'
      ? `${M} elementos de resolução em ${T_TOTAL} s: o espectrômetro dispersivo gasta ${fmt(tempoPorElementoDispersivo(T_TOTAL, M), 2)} s em cada elemento; o FTIR mede todos durante os ${T_TOTAL} s. A relação sinal/ruído melhora ≈ √${M} = ${fmt(ganhoFellgett(M), 0)} vezes (teórico: o livro avisa que raramente se atinge por inteiro).`
      : aba === 'jacquinot'
        ? 'Sem fendas estreitas, o interferômetro deixa passar de uma a duas ordens de grandeza mais energia (10 a 100 vezes). O ganho pode ser reduzido em parte pelo detector rápido, menos sensível, que a medida exige; e o interferômetro não tem luz espúria.'
        : `Um laser He–Ne (632,8 nm) corre junto: seu sinal é um cosseno e cada cruzamento por zero marca uma amostra do interferograma de IV, a cada ${fmt(intervaloAmostragemLaserNm(632.8), 1)} nm de atraso. A posição do espelho fica conhecida com precisão e o mesmo sinal controla a velocidade do espelho.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Vantagens do FTIR sobre o espectrômetro dispersivo" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Vantagem">
    {#each ABAS as a (a.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={aba === a.id} onclick={() => (aba = a.id)}>{a.rotulo}</button>
    {/each}
  </div>
  <Passo rotulo="Elementos de resolução" valor={String(M)} indice={iM} total={V.elementos_exemplo.length} aoMudar={(k) => (iM = k)} desativado={aba !== 'fellgett'} />
  <figure>
    {#if aba === 'fellgett'}
      <svg viewBox={`0 0 ${W} 150`} role="img" aria-label={`Dois espectros do mesmo sinal, com três picos e o mesmo tempo total. Em cima, o dispersivo, com ruído ${fmt(ganhoFellgett(M), 0)} vezes maior; embaixo, o FTIR, com ruído baixo.`}>
        <text x="12" y="10" class="t">dispersivo (ruído σ·√M)</text>
        <g transform="translate(0,6)"><path d={disp} class="traco" /></g>
        <text x="12" y="88" class="t">FTIR (ruído σ)</text>
        <g transform="translate(0,82)"><path d={ftir} class="traco forte" /></g>
      </svg>
    {:else if aba === 'jacquinot'}
      <svg viewBox={`0 0 ${W} 110`} role="img" aria-label="Barras em escala logarítmica da energia que chega ao detector: o dispersivo vale 1 e o FTIR, de 10 a 100.">
        <text x="12" y="30" class="t">dispersivo</text><rect x={xl(0)} y="16" width="4" height="20" class="barra" /><text x={xl(0) + 10} y="30" class="t">1 (fendas estreitas)</text>
        <text x="12" y="76" class="t">FTIR</text><rect x={xl(0)} y="62" width={xl(1) - xl(0)} height="20" class="barra fraca" /><rect x={xl(1)} y="62" width={xl(2) - xl(1)} height="20" class="barra" />
        <text x={xl(1) + 6} y="76" class="t">10 a 100</text>
        <line x1={xl(0)} x2={xl(0)} y1="12" y2="92" class="eixo" />
        {#each [0, 1, 2] as p (p)}<line x1={xl(p)} x2={xl(p)} y1="92" y2="96" class="eixo" /><text x={xl(p)} y="108" text-anchor="middle" class="t">{10 ** p}</text>{/each}
      </svg>
    {:else}
      <svg viewBox={`0 0 ${W} 130`} role="img" aria-label="Em cima, o cosseno do laser; embaixo, o interferograma de infravermelho, lido nos pontos onde o cosseno do laser cruza o zero.">
        <text x="14" y="10" class="t">laser He–Ne: cosseno puro</text>
        <path d={cos(1, 36)} class="traco" />
        <line x1="14" x2={W - 12} y1="36" y2="36" class="eixo" />
        {#each cruzamentos as c (c)}<line x1={xc(c)} x2={xc(c)} y1="36" y2="112" class="marca" />{/each}
        <text x="14" y="76" class="t">interferograma de IV (fora de escala)</text>
        <path d={cos(0.4, 100)} class="traco forte" />
        {#each cruzamentos as c (c)}<circle cx={xc(c)} cy={100 - 24 * Math.cos(2 * Math.PI * 0.4 * c)} r="3.2" class="ponto" />{/each}
      </svg>
    {/if}
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Fonte: Inst5, p. 174–175 e 354–356. σ do FTIR (0,02) e os desenhos são exemplo nosso. {aba === 'connes' ? 'Os nomes Jacquinot e Connes não aparecem no livro (as ideias, sim).' : ''}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .traco { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; }
  .traco.forte { stroke: var(--texto); stroke-width: 2; }
  .barra { fill: var(--area); stroke: var(--texto); stroke-width: 1.5; }
  .barra.fraca { fill: var(--area-suave); }
  .marca { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 1.5; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
