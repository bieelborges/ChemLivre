<script lang="ts">
  // ============================================================
  // MapaFrequenciaRuido.svelte — cena 2 do M13: os quatro tipos de ruído no espectro de frequência e por que modular o feixe.
  //   Térmico (Eq. 5-3, p. 101) e shot (Eq. 5-5, p. 102) são ruído branco; flicker 1/f pesa abaixo de ~100 Hz (p. 102); ruído ambiental,
  //   com faixa estreita de 60 Hz (Fig. 5-3, p. 103); modulação com chopper (400 Hz no exemplo, Fig. 5-6, p. 105) e amplificador lock-in (p. 106).
  //   A FORMA da curva é esquemática e NOSSA (escala log–log relativa ao piso branco); só os fatos acima vêm do livro.
  // Interação: quatro botões de tipo de ruído e um passo de frequência de modulação; sem formulário. Props: descricao (obrigatório).
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';
  import { DADOS, fmt, densidadeDeRuido, razaoSRNaFrequencia, ganhoDeModular } from '../../lib/instrumental-sinais-optica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const R = DADOS.ruido;
  const TIPOS = R.tipos;
  const FREQS = R.espectro.frequencias_chopper_Hz;

  let tipo = $state('flicker');
  let iF = $state(3);
  const t = $derived(TIPOS.find((x) => x.id === tipo)!);
  const f = $derived(FREQS[iF]);
  const d = $derived(densidadeDeRuido(f));
  const ganho = $derived(ganhoDeModular(f));
  const nomeF = (x: number) => (x === R.espectro.f_cc_efetiva_Hz ? 'cc (≈ 0,1 Hz)' : x >= 1000 ? `${fmt(x / 1000, 0)} kHz` : `${fmt(x, x < 1 ? 1 : 0)} Hz`);

  const W = 330, H = 230, X0 = 42, X1 = 322, YT = 16, YB = 186;
  const xl = escala(-1, 5, X0, X1), yl = escala(-0.2, 3.2, YB, YT);
  const FP = Array.from({ length: 181 }, (_, i) => 10 ** (-1 + (6 * i) / 180));
  const trilha = (g: (x: number) => number) => FP.map((x, i) => `${i === 0 ? 'M' : 'L'}${xl(Math.log10(x)).toFixed(1)},${yl(Math.log10(g(x))).toFixed(1)}`).join(' ');
  const dTotal = trilha((x) => densidadeDeRuido(x).total);
  const dBranco = trilha((x) => densidadeDeRuido(x).branco);
  const dFlicker = trilha((x) => densidadeDeRuido(x).flicker);
  const dAmbiental = trilha((x) => Math.max(0.6, densidadeDeRuido(x).ambiental + 0.6));
  const destaque = (id: string) => (id === 'termico' || id === 'shot' ? tipo === 'termico' || tipo === 'shot' : tipo === id);
  const DECADAS = [-1, 0, 1, 2, 3, 4, 5];
  const rotX = (e: number) => (e === -1 ? '0,1' : e < 3 ? `${10 ** e}` : `${10 ** (e - 3)}k`);
  const leitura = $derived(
    `${t.rotulo}: ${t.descricao} (${t.equacao}; ${t.fonte_eq}). Medir em ${nomeF(f)}: o ruído vale ${fmt(d.total, d.total < 10 ? 1 : 0)} vezes o piso branco${d.ambiental > 20 ? ', e aqui há o pico da rede elétrica' : ''}; a S/R relativa é ${fmt(razaoSRNaFrequencia(f), 2)}${f === R.espectro.frequencias_chopper_Hz[0] ? ' (referência)' : `, ${fmt(ganho, ganho < 10 ? 1 : 0)} vezes a do sinal em cc`}.`
  );
</script>

<section class="painel" data-area="elementos" aria-label="Espectro de potência do ruído e modulação do feixe" aria-describedby={`${uid}-d`}>
  <div class="escolha" role="group" aria-label="Tipo de ruído">
    {#each TIPOS as x (x.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={tipo === x.id} onclick={() => (tipo = x.id)}>{x.rotulo}</button>
    {/each}
  </div>
  <Passo rotulo="Frequência em que o sinal é medido" valor={nomeF(f)} indice={iF} total={FREQS.length} aoMudar={(i) => (iF = i)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Potência do ruído contra a frequência, em escala logarítmica: o ruído flicker sobe para a esquerda, perto de zero hertz; há um pico estreito em 60 hertz; à direita fica o piso plano do ruído branco. Marcador em ${nomeF(f)}, onde o ruído vale ${fmt(d.total, 1)} vezes o piso.`}>
      <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
      {#each DECADAS as e (e)}<line x1={xl(e)} x2={xl(e)} y1={YB} y2={YB + 4} class="eixo" /><text x={xl(e)} y={YB + 16} text-anchor="middle" class="t">{rotX(e)}</text>{/each}
      {#each [0, 1, 2, 3] as e (e)}<line x1={X0 - 4} x2={X0} y1={yl(e)} y2={yl(e)} class="eixo" /><text x={X0 - 7} y={yl(e) + 4} text-anchor="end" class="t">{10 ** e}</text>{/each}
      <path d={dFlicker} class={destaque('flicker') ? 'linha' : 'outra'} />
      <path d={dBranco} class={destaque('termico') ? 'linha' : 'outra'} />
      <path d={dAmbiental} class={destaque('ambiental') ? 'linha' : 'outra'} />
      <path d={dTotal} class="total" />
      <line x1={xl(Math.log10(f))} x2={xl(Math.log10(f))} y1={YT} y2={YB} class="marca" />
      <circle cx={xl(Math.log10(f))} cy={yl(Math.log10(d.total))} r="5.5" class="ponto" />
      <text x={X1} y={H - 4} text-anchor="end" class="t">frequência (Hz) →</text>
      <text x={X0 + 4} y={H - 4} class="t">potência do ruído ↑ (× piso branco)</text>
    </svg>
    <figcaption>Linha grossa: ruído total. Destaque na componente escolhida; térmico e shot são o mesmo piso plano.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Forma esquemática nossa; do livro vêm os fatos: flicker abaixo de ~100 Hz, rede perto de 60 Hz, chopper de 400 Hz no exemplo (Inst5, p. 102–105).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .linha { fill: none; stroke: var(--area); stroke-width: 3; }
  .outra { fill: none; stroke: var(--texto-secundario); stroke-width: 1.3; stroke-dasharray: 2 3; }
  .total { fill: none; stroke: var(--texto); stroke-width: 1.4; opacity: 0.75; }
  .marca { stroke: var(--texto); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .ponto { fill: var(--texto); stroke: var(--superficie); stroke-width: 2; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
