<script lang="ts">
  // ============================================================
  // VidroHidratadoEErros.svelte — cena 3 do M10: a membrana de vidro hidratada, o erro alcalino e o erro ácido.
  // Fonte: Skoog, Holler e Nieman, Princípios de Análise Instrumental, 5ª ed.: hidratação e gel (p. 532), condução (p. 532–533), Eq. 23-15 (p. 534),
  // pH 12 → 11,3 em Na⁺ 1 M (p. 534), erro ácido abaixo de pH 0,5 e causa pouco compreendida (p. 535), vidro responde ao pH até cerca de pH 9 (p. 531).
  // O erro alcalino com Na⁺ 0,1 M usa o mesmo k (aproximação; o livro lê 11,7 no gráfico, o modelo dá 11,85). Sem valores para o erro ácido.
  // Cálculo: phLidoNoVidro e pesoDoInterferente em src/lib/instrumental-potenciometria.ts. Props: descricao (obrigatório)
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, K_H_NA, fmt, pesoDoInterferente, phLidoNoVidro } from '../../lib/instrumental-potenciometria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const PHS = [0, 2, 4, 7, 9, 10, 11, 12, 13, 14];
  const NAS = [0, 0.1, 1];
  let iPh = $state(7);
  let iNa = $state(2);
  let seco = $state(false);
  const ph = $derived(PHS[iPh]);
  const aNa = $derived(NAS[iNa]);
  const rotNa = (a: number) => (a === 0 ? 'ausente' : `${fmt(a, 1)} M`);
  const lido = $derived(phLidoNoVidro(ph, aNa));
  const peso = $derived(pesoDoInterferente(10 ** -ph, 1, [{ aB: aNa, zB: 1, kAB: K_H_NA }]));
  const nNa = $derived(Math.round(peso * 20));
  const zona = $derived(ph < DADOS.vidro_ph.acido_abaixo_de_ph ? 'acido' : ph > DADOS.vidro_ph.resposta_ao_ph_ate ? 'alcalino' : 'linear');
  const leitura = $derived(
    seco
      ? 'Eletrodo seco: sem a camada de gel hidratado o vidro não responde ao pH (p. 532). O efeito é reversível: basta mergulhar em água.'
      : zona === 'acido'
        ? `pH ${ph}: abaixo de 0,5 o vidro típico dá leitura alta (erro ácido). O livro diz que o tamanho depende de vários fatores, não é muito reprodutível e a causa não é bem compreendida (p. 535); por isso não há número aqui.`
        : `pH ${ph}${aNa === 0 ? ', sem Na⁺' : `, Na⁺ ${rotNa(aNa)}`}: o eletrodo lê pH ${fmt(lido, 2)} (erro de ${fmt(lido - ph, 2)} unidade${Math.abs(lido - ph) < 0.005 ? '' : 's'}). ${aNa > 0 && peso > 0.005 ? `O Na⁺ responde por ${fmt(peso * 100, 0)}% do sinal: erro alcalino, sempre para baixo.` : 'Sem erro mensurável: a superfície do gel está toda como H⁺.'}`
  );

  let largura = $state(520);
  const W = $derived(Math.max(280, largura));
  const x1 = $derived(Math.round(W * 0.3));
  const wGel = 30;
  const wSeco = $derived(Math.round(W * 0.12));
  const xInt = $derived(x1 + wGel * 2 + wSeco);
  const posPh = (v: number) => 14 + (v / 14) * (W - 28);
</script>

<section class="vidro" data-area="redox" aria-label="Membrana de vidro hidratada, erro alcalino e erro ácido">
  <div class="escolha">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={seco} onclick={() => (seco = !seco)}>{seco ? 'Eletrodo seco: mergulhar em água' : 'Deixar o eletrodo secar'}</button>
  </div>
  <div class="fig" bind:clientWidth={largura}>
    <svg width={W} height="206" viewBox={`0 0 ${W} 206`} role="img" aria-label={`${descricao} Agora: ${leitura}`}>
      <rect x="2" y="24" width={x1 - 6} height="96" class="sol" />
      <rect x={x1} y="16" width={wGel} height="112" class={seco ? 'gel seco' : 'gel'} />
      <rect x={x1 + wGel} y="16" width={wSeco} height="112" class="vidro-seco" />
      <rect x={x1 + wGel + wSeco} y="16" width={wGel} height="112" class={seco ? 'gel seco' : 'gel'} />
      <rect x={xInt + 4} y="24" width={Math.max(20, W - xInt - 6)} height="96" class="sol" />
      <text x={(x1 - 6) / 2} y="14" text-anchor="middle" class="rot">analito</text>
      <text x={x1 + wGel / 2} y="142" text-anchor="middle" class="rot">gel</text>
      <text x={x1 + wGel + wSeco / 2} y="142" text-anchor="middle" class="rot">vidro seco</text>
      <text x={x1 + wGel + wSeco / 2} y="156" text-anchor="middle" class="rot pequeno">Na⁺ conduz</text>
      <text x={x1 + 2 * wGel + wSeco + wGel / 2} y="142" text-anchor="middle" class="rot">gel</text>
      <text x={xInt + 4 + Math.max(20, W - xInt - 6) / 2} y="14" text-anchor="middle" class="rot">interna</text>
      {#if !seco}
        <!-- 20 sítios do gel externo: H⁺ (círculo) ou Na⁺ (quadrado) -->
        {#each Array.from({ length: 20 }, (_, k) => k) as k (k)}
          {#if k < nNa}
            <rect x={x1 + 10} y={20 + k * 5.4} width="5" height="5" class="sitio-b" />
          {:else}
            <circle cx={x1 + 12.5} cy={22.7 + k * 5.4} r="2.5" class="sitio-a" />
          {/if}
        {/each}
        {#each Array.from({ length: 20 }, (_, k) => k) as k (k)}
          <circle cx={x1 + 2 * wGel + wSeco + 15} cy={22.7 + k * 5.4} r="2.5" class="sitio-a" />
        {/each}
      {/if}
      <!-- faixa de pH 0–14: erro ácido, resposta linear, erro alcalino -->
      <rect x={posPh(0)} y="176" width={posPh(0.5) - posPh(0)} height="12" class="faixa-acido" />
      <rect x={posPh(0.5)} y="176" width={posPh(DADOS.vidro_ph.resposta_ao_ph_ate) - posPh(0.5)} height="12" class="faixa-linear" />
      <rect x={posPh(DADOS.vidro_ph.resposta_ao_ph_ate)} y="176" width={posPh(14) - posPh(DADOS.vidro_ph.resposta_ao_ph_ate)} height="12" class="faixa-alc" />
      {#each [0, 7, 14] as t (t)}<text x={posPh(t)} y="202" text-anchor="middle" class="rot">{t}</text>{/each}
      <path d={`M ${posPh(ph)} 172 l 6 -8 h -12 z`} class="marca"><title>pH verdadeiro</title></path>
      {#if !seco && zona !== 'acido'}<circle cx={posPh(Math.min(14, Math.max(0, lido)))} cy="168" r="4.5" class="marca-lida"><title>pH lido</title></circle>{/if}
    </svg>
    <p class="chave" aria-hidden="true">
      <span>Faixa: <b>ácido</b> (hachura) · <b>linear</b> (cheia, até pH 9) · <b>alcalino</b> (tracejada) · triângulo: pH real · círculo: pH lido</span>
    </p>
  </div>
  <div class="controles">
    <Passo rotulo="pH da amostra" valor={String(ph)} indice={iPh} total={PHS.length} aoMudar={(i) => (iPh = i)} />
    <Passo rotulo="Na⁺ na amostra" valor={rotNa(aNa)} indice={iNa} total={NAS.length} aoMudar={(i) => (iNa = i)} />
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Corning 015, a 25 °C (p. 531 e 534). O k do Na⁺ vem do ponto pH 12 → 11,3 em Na⁺ 1 M; com 0,1 M o livro lê 11,7 e o modelo, 11,85.</p>
</section>

<style>
  .vidro { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .fig { min-width: 0; }
  svg { display: block; overflow: visible; }
  .sol { fill: var(--superficie); stroke: var(--borda); stroke-width: 1; }
  .gel { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .gel.seco { fill: var(--superficie); stroke: var(--texto-secundario); stroke-dasharray: 4 3; }
  .vidro-seco { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .sitio-a { fill: var(--area); }
  .sitio-b { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .faixa-acido { fill: none; stroke: var(--texto); stroke-width: 1.5; stroke-dasharray: 2 2; }
  .faixa-linear { fill: var(--area); }
  .faixa-alc { fill: none; stroke: var(--area); stroke-width: 2; stroke-dasharray: 5 3; }
  .marca { fill: var(--texto); }
  .marca-lida { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.5; }
  .rot { font-size: 12px; fill: var(--texto); }
  .rot.pequeno { fill: var(--texto-secundario); }
  .chave { margin: var(--espaco-2) 0 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
