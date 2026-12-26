<script lang="ts">
  // ============================================================
  // TituladorCondicionalEdta.svelte — âncora do módulo 8 (titulação com EDTA).
  // O aluno escolhe o cátion (Fe³⁺, Zn²⁺, Ca²⁺, Mg²⁺), o pH e o NH₃ do tampão e vê α4, K' (K'' com NH₃) e o salto de pM × V.
  // Exemplo do livro: 50,0 mL de M 0,00500 M com EDTA 0,0100 M (Skoog et al., 8ª ed., Ex. 17.4, p. 475–477; Recuadro 17.5, p. 481–483).
  // Química: src/lib/analitica-volumetria-complexacao.ts. Só o Zn²⁺ tem constantes de NH₃ no livro (Apêndice 4): nos outros, αM = 1.
  // Alerta K'' < 10⁶: critério do contrato; o limiar do livro é sem fonte conferida. Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import {
    cation, kmy, alfa4Edta, alfaMNh3, constanteCondicional, curvaTitulacaoEdta, pMEmVolume, saltoDePM, nitidezDoSalto, razaoHidroxido, vEquivalencia,
    volumesDaCurva, fmt, cientifico,
  } from '../../lib/analitica-volumetria-complexacao';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPM from './CurvaPM.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const IDS = ['Fe3', 'Zn', 'Ca', 'Mg'];
  const PHS = Array.from({ length: 23 }, (_, i) => 1 + i * 0.5);
  const NH3S = [0, 0.01, 0.05, 0.1, 0.25, 0.5];
  const C = 0.005, V0 = 50, CY = 0.01;

  let id = $state('Ca');
  let iPh = $state(18); // pH 10
  let iNh3 = $state(0);
  let iV = $state(0);

  const cat = $derived(cation(id));
  const ph = $derived(PHS[iPh]);
  const nh3 = $derived(NH3S[iNh3]);
  const temNh3 = $derived(id === 'Zn');
  const alfaM = $derived(alfaMNh3(id, nh3));
  const a4 = $derived(alfa4Edta(ph));
  const kCond = $derived(constanteCondicional(kmy(id), ph, alfaM));
  const vEq = $derived(vEquivalencia(C, V0, CY));
  const curva = $derived(curvaTitulacaoEdta(C, V0, CY, kCond, alfaM));
  const salto = $derived(saltoDePM(C, V0, CY, kCond, alfaM));
  const nit = $derived(nitidezDoSalto(salto));
  const volumes = $derived(volumesDaCurva(vEq, 1.6 * vEq, 32));
  const vIdx = $derived(Math.min(iV, volumes.length - 1));
  const v = $derived(volumes[vIdx]);
  const pM = $derived(pMEmVolume(C, V0, CY, kCond, v, alfaM));
  const hid = $derived(razaoHidroxido(id, ph, C, alfaM));
  const precipita = $derived(hid !== null && hid > 1);
  const fraco = $derived(kCond < 1e6);
  const serie = $derived([{ id: 'c', rotulo: `pM do ${cat.simbolo}`, pontos: curva.map((p) => ({ x: p.v, y: p.pM })), marca: { x: v, y: pM } }]);
  const NOME_NIT = { nitido: 'salto nítido', marginal: 'salto marginal', ausente: 'sem salto útil' } as const;

  const barra = (x: number, lo: number, hi: number) => Math.max(0, Math.min(100, ((x - lo) / (hi - lo)) * 100));
  const leitura = $derived(
    `${cat.simbolo}, pH ${fmt(ph, 1)}${temNh3 ? `, NH₃ ${fmt(nh3, 2)} M` : ''}: α4 = ${cientifico(a4, 2)}; ` +
      `${temNh3 && nh3 > 0 ? "K'' " : "K' "}= ${cientifico(kCond, 2)}; ${NOME_NIT[nit]} (${fmt(salto, 1)} unidades de pM em ±0,1 % do ponto de equivalência). ` +
      `Com ${fmt(v, 2)} mL de EDTA: p${cat.simbolo.replace(/[⁰¹²³⁴⁺]/g, '')} = ${fmt(pM, 2)}.` +
      (fraco ? " K' abaixo de 10⁶: a reação não é completa." : '') +
      (precipita ? ` Pelo Kps (Apêndice 2) o hidróxido já precipitaria (Q/Kps = ${cientifico(hid ?? 0, 1)}).` : '')
  );
  const escolher = (fn: () => void) => () => { fn(); iV = 0; };
</script>

<section class="tit" data-area="coordenacao" aria-label="Titulador condicional com EDTA">
  <div class="botoes" role="group" aria-label="Cátion titulado">
    {#each IDS as i (i)}
      <button type="button" class="botao botao-secundario" aria-pressed={id === i} onclick={escolher(() => (id = i))}>{cation(i).simbolo}</button>
    {/each}
  </div>
  <div class="controles">
    <Passo rotulo="pH do tampão" valor={fmt(ph, 1)} indice={iPh} total={PHS.length} aoMudar={(i) => (iPh = i)} />
    <Passo rotulo="NH₃ livre (só Zn²⁺)" valor={temNh3 ? `${fmt(nh3, 2)} M` : 'sem dado'} indice={iNh3} total={NH3S.length} aoMudar={(i) => (iNh3 = i)} desativado={!temNh3} />
    <Passo rotulo="Volume de EDTA" valor={`${fmt(v, 2)} mL`} indice={vIdx} total={volumes.length} aoMudar={(i) => (iV = i)} />
  </div>

  <div class="medidas">
    <div class="medida">
      <span class="nome">α4 (fração Y⁴⁻), escala log</span>
      <svg viewBox="0 0 200 14" role="img" aria-label={`α4 = ${cientifico(a4, 2)}`}><rect x="0" y="3" width="200" height="8" class="trilho" /><rect x="0" y="3" width={2 * barra(Math.log10(a4), -18, 0)} height="8" class="barra" /></svg>
      <span class="num">{cientifico(a4, 2)}</span>
    </div>
    <div class="medida">
      <span class="nome">{temNh3 && nh3 > 0 ? "K'' " : "K' "}(log), traço em 10⁶</span>
      <svg viewBox="0 0 200 14" role="img" aria-label={`log K condicional = ${fmt(Math.log10(kCond), 1)}`}><rect x="0" y="3" width="200" height="8" class="trilho" /><rect x="0" y="3" width={2 * barra(Math.log10(kCond), 0, 26)} height="8" class="barra" /><line x1={2 * barra(6, 0, 26)} x2={2 * barra(6, 0, 26)} y1="0" y2="14" class="traco-limite" /></svg>
      <span class="num">{cientifico(kCond, 2)}</span>
    </div>
  </div>

  <CurvaPM series={serie} xMax={1.6 * vEq} veqs={[vEq]} yRotuloEixo={`p${cat.simbolo.replace(/[⁰¹²³⁴⁺]/g, '')}`} {descricao} />

  <p class="leitura" aria-live="polite">
    <strong class:alerta={fraco || precipita}>{fraco ? 'Atenção: K\' < 10⁶. ' : ''}{precipita ? 'Hidróxido tende a precipitar. ' : ''}</strong>{leitura}
  </p>
  <p class="rodape">Exemplo do livro: 50,0 mL a 0,00500 M, EDTA 0,0100 M (p. 475).</p>
</section>

<style>
  .tit { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .medidas { display: grid; gap: var(--espaco-2); grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
  .medida { display: grid; gap: 2px; font-size: var(--tamanho-rotulo); }
  .nome { color: var(--texto-secundario); }
  .num { font-family: var(--fonte-mono); }
  .trilho { fill: var(--superficie); stroke: var(--borda); }
  .barra { fill: var(--area); }
  .traco-limite { stroke: var(--texto); stroke-width: 2; }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 5.5em; }
  .alerta { color: var(--erro); }
  .rodape { color: var(--texto-secundario); }
</style>
