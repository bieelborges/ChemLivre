<script lang="ts">
  // ============================================================
  // CarbonatacaoPadroes.svelte — cena 6 do módulo 7 da Analítica.
  // (1) NaOH 0,05118 M (o do Ex. 16.2, p. 440 do Skoog et al., 8ª ed.) com uma fração dos OH⁻ convertida em CO₃²⁻ pelo CO₂ do ar, titulado com HCl 0,1000 M:
  //     a curva sem carbonato (tracejada) e a com carbonato (cheia), a faixa do indicador e o erro de volume ao parar nela.
  // (2) Massa de padrão primário por mol de H⁺ (TRIS, KHP, Na₂CO₃; p. 437 e 441) e o peso da pesagem de 0,1 mg (Ex. 16.1, p. 438–439).
  // Química: src/lib/analitica-volumetria-acido-base.ts. A ebulição para expulsar o CO₂ não está no modelo (o H₂CO₃ fica na solução). Sem movimento.
  // Props: descricao (obrigatório)
  // ============================================================
  import { curvaTitulacaoExata, sistemaNaohCarbonatado, indicador, erroIndicador, PADROES, massaDePadrao, rsdDaPesagem, fmt } from '../../lib/analitica-volumetria-acido-base';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPH from './CurvaPH.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const C_NAOH = PADROES.ex_16_2.c_naoh;
  const V0 = 25;
  const CT = 0.1;
  const FRACOES = [0, 0.05, 0.1, 0.174]; // 17,4 % = Ex. 16.2 (0,1962 g de CO₂ em 1,000 L)
  const INDS = ['fenolftaleina', 'verde-de-bromocresol'];
  let iF = $state(3);
  let iI = $state(0);

  const f = $derived(FRACOES[iF]);
  const ind = $derived(indicador(INDS[iI]));
  const limpa = $derived(curvaTitulacaoExata(sistemaNaohCarbonatado(0), C_NAOH, V0, CT));
  const suja = $derived(curvaTitulacaoExata(sistemaNaohCarbonatado(f), C_NAOH, V0, CT));
  const veq = $derived((V0 * C_NAOH) / CT); // volume nominal: todo o OH⁻ original
  const erro = $derived(erroIndicador(suja, ind.faixa, suja.equivalencias.length - 1));
  const phMeio = $derived((ind.faixa[0] + ind.faixa[1]) / 2);
  const vParada = $derived(suja.volumeEmPh(phMeio));
  const sinal = (x: number) => `${x > 0 ? '+' : ''}${fmt(x, 2)} %`;

  const serie = $derived([
    { id: 'limpa', rotulo: 'NaOH sem carbonato', pontos: limpa.pontos.map((p) => ({ x: p.v, y: p.pH })), traco: 'tracejado' as const },
    { id: 'suja', rotulo: 'NaOH com carbonato', pontos: suja.pontos.map((p) => ({ x: p.v, y: p.pH })), marca: { x: vParada, y: phMeio } },
  ]);
  const itens = PADROES.itens;
  const maiorMassa = Math.max(...itens.map((p) => p.massa_por_proton));
  const leitura = $derived(
    `${fmt(f * 100, 1)} % dos OH⁻ viraram CO₃²⁻. Parando em ${ind.nome} (pH ${fmt(phMeio, 1)}), gastam-se ${fmt(vParada, 2)} mL em vez de ${fmt(veq, 2)} mL: erro ${sinal(erro.meio)}. ` +
      (iI === 0 ? 'O CO₃²⁻ só recebe 1 H⁺ até o rosa da fenolftaleína: falta ácido contado.' : 'O CO₃²⁻ recebe 2 H⁺ até a faixa ácida, devolvendo o que o CO₂ tirou: erro pequeno.')
  );
</script>

<section class="car" data-area="acidos" aria-label="Erro de carbonato e padrões primários">
  <div class="botoes" role="group" aria-label="Indicador">
    {#each INDS as id, i (id)}
      <button type="button" class="botao botao-secundario" aria-pressed={iI === i} onclick={() => (iI = i)}>{indicador(id).nome}</button>
    {/each}
  </div>
  <div class="controles">
    <Passo rotulo="OH⁻ convertido em CO₃²⁻" valor={`${fmt(f * 100, 1)} %`} indice={iF} total={FRACOES.length} aoMudar={(i) => (iF = i)} />
  </div>

  <CurvaPH
    series={serie}
    xMax={suja.vMax}
    faixas={[{ lo: ind.faixa[0], hi: ind.faixa[1], hex: ind.cor_basica.hex ?? '#808080', opacidade: 0.28, rotulo: ind.nome }]}
    verticais={[{ v: veq, rotulo: 'PE nominal' }]}
    yMin={0}
    yMax={14}
    yRotuloEixo="pH"
    xRotuloEixo="volume de HCl (mL)"
    descricao={`${descricao} Agora: ${leitura}`}
  />
  <p class="leitura" aria-live="polite">{leitura}</p>

  <div class="padroes" role="group" aria-label="Massa de padrão primário por mol de H⁺">
    {#each itens as p (p.id)}
      <div class="linha">
        <span class="nome">{p.rotulo}</span>
        <span class="trilho"><span class="cheio" style={`width:${(p.massa_por_proton / maiorMassa) * 100}%`}></span></span>
        <span class="valor">{fmt(p.massa_por_proton, 1)} g por mol de H⁺ · 20,00 mL de 0,020 M: {fmt(massaDePadrao(p.massa_por_proton, 20, 0.02), 3)} g, DPR {fmt(rsdDaPesagem(massaDePadrao(p.massa_por_proton, 20, 0.02)), 2)} %</span>
      </div>
    {/each}
  </div>
  <p class="rodape">
    Massas molares: Skoog, p. 437 e 441; conta do Ex. 16.1, p. 438–439 (a linha do KHP é nossa). A ebulição não está no modelo.
  </p>
</section>

<style>
  .car { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .controles { max-width: 34rem; }
  .padroes { display: grid; gap: var(--espaco-2); }
  .linha { display: grid; grid-template-columns: 4rem minmax(6rem, 14rem) minmax(0, 1fr); align-items: center; gap: var(--espaco-2); font-size: var(--tamanho-rotulo); }
  @media (max-width: 560px) { .linha { grid-template-columns: 4rem minmax(0, 1fr); } .valor { grid-column: 1 / -1; } }
  .trilho { display: block; height: 14px; border: 1px solid var(--texto-secundario); background: var(--superficie); }
  .cheio { display: block; height: 100%; background: var(--area); }
  .valor { font-family: var(--fonte-mono); }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 4.5em; }
  .rodape { color: var(--texto-secundario); }
</style>
