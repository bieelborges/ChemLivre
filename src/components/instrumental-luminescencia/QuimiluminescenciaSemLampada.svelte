<script lang="ts">
  // ============================================================
  // QuimiluminescenciaSemLampada.svelte — cena 6 do M15: reação que emite luz, sem lâmpada nem monocromador (Inst5, Seção 15D, p. 337–339; Fig. 15-11, p. 338).
  //   I_QL = Φ_QL · dC/dt; Φ_QL de 0,01 a 0,2 (p. 338). NO + O₃ (p. 338) e luminol (p. 338–339). O modelo da curva (mistura + consumo) e as constantes de tempo são NOSSOS.
  // Interação: dois botões de sistema e dois passos (concentração relativa e Φ_QL). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, intensidadeQL, fotonsIntegradosQL, instanteDoMaximoQL } from '../../lib/instrumental-luminescencia';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const Q = DADOS.quimiluminescencia;
  let sis = $state(0);
  let ic = $state(1);
  let ip = $state(1);
  const s = $derived(Q.sistemas[sis]);
  const c0 = $derived(Q.concentracoes_relativas[ic]);
  const phi = $derived(Q.phi_ql[ip]);
  const T = 30;
  const total = $derived(fotonsIntegradosQL(T, c0, phi, Q.k_reacao_s, Q.tempo_mistura_s));
  const tmax = instanteDoMaximoQL(Q.k_reacao_s, Q.tempo_mistura_s);
  const pico = $derived(intensidadeQL(tmax, c0, phi, Q.k_reacao_s, Q.tempo_mistura_s));

  const W = 330, H = 190, X0 = 40, X1 = 318, YT = 12, YB = 156;
  const YMAX = 0.2 * 8 * 0.3 * 0.9; // folga p/ o maior caso (c = 8, Φ = 0,2)
  const xs = escala(0, T, X0, X1), ys = escala(0, YMAX, YB, YT);
  const TS = Array.from({ length: 150 }, (_, k) => (k * T) / 149);
  const curva = $derived(TS.map((t, k) => `${k === 0 ? 'M' : 'L'}${xs(t).toFixed(1)},${ys(intensidadeQL(t, c0, phi, Q.k_reacao_s, Q.tempo_mistura_s)).toFixed(1)}`).join(' '));
  const area = $derived(`${curva} L${xs(T)},${YB} L${xs(0)},${YB} Z`);
  const leitura = $derived(
    `${s.rotulo}: ${s.reacao}. Emissão em ${s.lambda_nm} nm. Com concentração relativa ${c0} e Φ_QL = ${fmt(phi, 2)}, o sinal sobe até um máximo em ${fmt(tmax, 1)} s (mistura completa) e decai; a área sob a curva, o total de fótons, vale ${fmt(total, 3)} (unidades relativas) e é proporcional a C e a Φ_QL. ${s.faixa}.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Quimiluminescência: emissão sem fonte de luz" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Sistema">
    {#each Q.sistemas as x, k (x.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={sis === k} onclick={() => (sis = k)}>{x.rotulo}</button>
    {/each}
  </div>
  <Passo rotulo="Concentração do analito (relativa)" valor={`${c0}×`} indice={ic} total={Q.concentracoes_relativas.length} aoMudar={(k) => (ic = k)} />
  <Passo rotulo="Rendimento Φ_QL" valor={fmt(phi, 2)} indice={ip} total={Q.phi_ql.length} aoMudar={(k) => (ip = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Intensidade de quimiluminescência contra o tempo: sobe rapidamente até um máximo em ${fmt(tmax, 1)} segundos e decai de forma aproximadamente exponencial; a área sombreada é o sinal integrado, ${fmt(total, 3)} unidades relativas. Não há lâmpada nem monocromador: só o recipiente da reação e o detector.`}>
      <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
      {#each [0, 10, 20, 30] as t (t)}<line x1={xs(t)} x2={xs(t)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(t)} y={YB + 17} text-anchor="middle" class="t">{t}</text>{/each}
      <path d={area} class="area" />
      <path d={curva} class="linha" />
      <circle cx={xs(tmax)} cy={ys(pico)} r="5" class="ponto" />
      <text x={xs(tmax) + 9} y={ys(pico) + 4} class="t">máximo</text>
      <text x={X1} y={H - 6} text-anchor="end" class="t">tempo após misturar (s) →</text><text x={X0 + 4} y={H - 6} class="t">fótons/s ↑</text>
    </svg>
    <figcaption>Reação → fotomultiplicadora: sem lâmpada e sem seletor de comprimento de onda. Área = sinal integrado (Fig. 15-11).</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Livro: I_QL = Φ_QL·dC/dt, Φ_QL de 0,01 a 0,2, sinal integrado por tempo fixo (p. 338). A forma da curva e os tempos (mistura 0,5 s; reação 0,3 s⁻¹) são exemplo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .area { fill: var(--area-suave); }
  .linha { fill: none; stroke: var(--texto); stroke-width: 2.6; }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 2; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
