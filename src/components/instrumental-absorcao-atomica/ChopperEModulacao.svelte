<script lang="ts">
  // ============================================================
  // ChopperEModulacao.svelte — cena 2 do M17: modular a lâmpada (chopper) para separar a luz dela da emissão contínua da chama
  //   (Inst5, Seção 9B-1, p. 202–203; Fig. 9-13, p. 203): o detector recebe um sinal alternado da fonte e um contínuo da chama; filtro
  //   passa-alta ou lock-in guarda só o alternado. A emissão relativa da chama e as absorbâncias do painel são exemplos nossos.
  // Interação: botão liga/desliga o chopper e dois passos. Sem formulário. Props: descricao.
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { DADOS, fmt, escala, absorbanciaSemModulacao, absorbanciaModulada } from '../../lib/instrumental-absorcao-atomica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const M = DADOS.modulacao;
  let chopper = $state(true);
  let ie = $state(2);
  let ia = $state(1);
  const E = $derived(M.emissoes_relativas[ie]);
  const aReal = $derived(M.absorbancias_reais[ia]);
  const T = $derived(10 ** -aReal);
  const aLida = $derived(chopper ? absorbanciaModulada(aReal, E) : absorbanciaSemModulacao(aReal, E));

  const W = 330, H = 214, X0 = 74, X1 = 322, NPER = 3;
  const xs = escala(0, NPER, X0, X1);
  const LINHAS = [{ y: 18, nome: 'Lâmpada' }, { y: 84, nome: 'Chama' }, { y: 150, nome: 'Detector' }];
  const ALT = 46, VMAX = 1.4;
  const yv = (linha: number, v: number) => LINHAS[linha].y + ALT - (v / VMAX) * ALT;
  const aberto = (t: number) => (chopper ? ((t % 1) < 0.5 ? 1 : 0) : 1);
  const pts = Array.from({ length: 361 }, (_, k) => (k * NPER) / 360);
  const trilha = (linha: number, f: (t: number) => number) => pts.map((t, k) => `${k === 0 ? 'M' : 'L'}${xs(t).toFixed(1)},${yv(linha, f(t)).toFixed(1)}`).join(' ');
  const lampada = $derived(trilha(0, (t) => aberto(t)));
  const chama = $derived(trilha(1, () => E));
  const detector = $derived(trilha(2, (t) => aberto(t) * T + E));
  const leitura = $derived(
    `Absorbância real: ${fmt(aReal, 2)} (T = ${fmt(T, 3)}). Emissão da chama: ${fmt(E, 2)} da luz da lâmpada. ${chopper ? `Com o chopper, o detector vê a lâmpada pulsando por cima do patamar contínuo da chama; o filtro passa-alta guarda só a parte alternada, de altura ${fmt(T, 3)}, e a absorbância lida é ${fmt(aLida, 3)}, igual à real.` : `Sem o chopper, o detector soma a luz transmitida (${fmt(T, 3)}) e a emissão da chama (${fmt(E, 2)}): ${fmt(T + E, 3)}. A absorbância lida é ${fmt(aLida, 3)}, ${E === 0 ? 'igual à real porque a chama não emite' : `${fmt(100 * (1 - aLida / aReal), 0)} % abaixo da real`}.`}`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Modulação da lâmpada com chopper" aria-describedby={`${uid}-d`}>
  <div><span class="rot-regua">{'Emissão da chama'}: <strong>{fmt(E, 2)}</strong></span>
    <Regua rotulo={'Emissão da chama'} min={0} max={M.emissoes_relativas.length - 1} marcas={Array.from({ length: M.emissoes_relativas.length }, (_, i) => i)} valor={ie} onmudou={(v) => (ie = v)} /></div>
  <div><span class="rot-regua">{'Absorbância real'}: <strong>{fmt(aReal, 1)}</strong></span>
    <Regua rotulo={'Absorbância real'} min={0} max={M.absorbancias_reais.length - 1} marcas={Array.from({ length: M.absorbancias_reais.length }, (_, i) => i)} valor={ia} onmudou={(v) => (ia = v)} /></div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H + 36}`} role="group" aria-label={`Três sinais no tempo. Lâmpada: ${chopper ? 'pulsos de liga e desliga feitos pelo chopper' : 'nível constante, sem chopper'}. Chama: nível contínuo de emissão, ${fmt(E, 2)}. Detector: soma dos dois; ${chopper ? `a parte alternada tem altura ${fmt(T, 3)} e dá a absorbância correta` : `um nível constante de ${fmt(T + E, 3)}, em que a emissão da chama esconde parte da absorção`}.`}>
      <FichaSvg x={2} y={2} w={150} h={28} rotulo="Com chopper" ativa={chopper} aria="Com chopper" onescolher={() => (chopper = true)} fonte={10} />
      <FichaSvg x={158} y={2} w={150} h={28} rotulo="Sem chopper" ativa={!chopper} aria="Sem chopper" onescolher={() => (chopper = false)} fonte={10} />
      <g transform="translate(0,36)">
      {#each LINHAS as l, i (l.nome)}
        <line x1={X0} x2={X1} y1={yv(i, 0)} y2={yv(i, 0)} class="eixo" /><line x1={X0} x2={X0} y1={l.y} y2={yv(i, 0)} class="eixo" />
        <text x={X0 - 8} y={l.y + ALT / 2 + 4} text-anchor="end" class="t">{l.nome}</text>
      {/each}
      <path d={lampada} class="linha" />
      <path d={chama} class="linha tracejada" />
      <path d={detector} class="linha forte" />
      {#if chopper}
        <line x1={X0} x2={X1} y1={yv(2, E)} y2={yv(2, E)} class="ref" />
        <text x={X1} y={yv(2, E) + 14} text-anchor="end" class="t">patamar da chama (cortado pelo filtro)</text>
      {/if}
      <text x={X1} y={H - 4} text-anchor="end" class="t">tempo →</text>
          </g>
    </svg>
    <figcaption>Linha de cima: lâmpada. Tracejada: emissão contínua da chama. De baixo: o que o detector soma.</figcaption>
  </figure>
  <p class="leitura" role="status">{leitura}</p>
  <p class="rodape">Livro: lâmpada modulada por disco com quadrantes removidos (chopper) ou alimentação pulsada; filtro passa-alta ou lock-in guarda o sinal alternado (p. 202–204). No feixe duplo o feixe de referência passa por fora da chama e não corrige a perda dentro dela (p. 204). A emissão relativa da chama e as absorbâncias são exemplo nosso; a frequência do chopper não está no livro.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .linha { fill: none; stroke: var(--texto); stroke-width: 2; }
  .tracejada { stroke: var(--texto-secundario); stroke-dasharray: 6 4; }
  .forte { stroke: var(--area); stroke-width: 2.8; }
  .ref { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 3; }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
</style>
