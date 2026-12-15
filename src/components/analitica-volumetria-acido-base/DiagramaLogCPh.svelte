<script lang="ts">
  // ============================================================
  // DiagramaLogCPh.svelte — cena 5 do módulo 7 da Analítica.
  // Diagrama de concentração logarítmico (Recuadro 15.4, p. 428–430 do Skoog et al., 8ª ed.) e frações αᵢ (Eqs. 15.22–15.24, p. 426) de ácido maleico,
  // H₃PO₄ ou H₂CO₃. Os botões escolhem a solução (ácido puro, NaHA, …) e marcam o cruzamento que lê o pH; um controle em passos varre o pH.
  // Química: src/lib/analitica-volumetria-acido-base.ts (balanço de carga exato; o cruzamento é a leitura gráfica). Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import {
    familia, pKa, diagramaLogConcentracao, alfasEmPh, phDeSolucao, cruzamento, condicoesProtonicas, logConcentracao, cientifico, fmt,
  } from '../../lib/analitica-volumetria-acido-base';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPH from './CurvaPH.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const SISTEMAS = [
    { id: 'maleico', nome: 'Ácido maleico', especies: ['H₂M', 'HM⁻', 'M²⁻'], solucoes: ['H₂M puro', 'NaHM', 'Na₂M'] },
    { id: 'fosforico', nome: 'H₃PO₄', especies: ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'], solucoes: ['H₃PO₄ puro', 'NaH₂PO₄', 'Na₂HPO₄', 'Na₃PO₄'] },
    { id: 'carbonico', nome: 'H₂CO₃', especies: ['H₂CO₃', 'HCO₃⁻', 'CO₃²⁻'], solucoes: ['H₂CO₃ puro', 'NaHCO₃', 'Na₂CO₃'] },
  ];
  const NIVEIS = [0.1, 0.01, 0.001];
  const TRACOS = ['cheio', 'tracejado', 'pontilhado', 'misto'] as const;
  const PHS = Array.from({ length: 29 }, (_, i) => i * 0.5);
  let iSis = $state(0);
  let iConc = $state(0);
  let iCond = $state(0);
  let alfa = $state(false);
  let phSel = $state(7);

  const sis = $derived(SISTEMAS[iSis]);
  const kas = $derived(familia(sis.id).kas);
  const n = $derived(kas.length);
  const cT = $derived(NIVEIS[iConc]);
  const conds = $derived(condicoesProtonicas(n));
  const cond = $derived(conds[Math.min(iCond, n)]);
  const nome = (j: number) => (j === -1 ? 'H₃O⁺' : j === n + 1 ? 'OH⁻' : sis.especies[j]);
  const phExato = $derived(phDeSolucao(kas, cT, cond.cNaPorCt * cT));
  const phCruz = $derived(cruzamento(kas, cT, cond.j1, cond.j2));

  const diag = $derived(diagramaLogConcentracao(kas, cT, sis.especies));
  const centros = $derived(sis.especies.map((_, j) => {
    const lo = j === 0 ? 0 : pKa(kas[j - 1]);
    const hi = j === n ? 14 : pKa(kas[j]);
    return (lo + hi) / 2;
  }));
  const serieLog = $derived(
    diag.series.map((s, k) => {
      const j = s.id === 'h' ? -1 : s.id === 'oh' ? n + 1 : k;
      const cr = phCruz !== null && (j === cond.j1 || j === cond.j2) ? { x: phCruz, y: logConcentracao(kas, cT, phCruz, j) } : null;
      const em = s.id === 'h' ? 1.0 : s.id === 'oh' ? 13.0 : centros[k];
      return { id: s.id, rotulo: s.rotulo, pontos: diag.ph.map((p, i) => ({ x: p, y: s.log[i] })), traco: s.id === 'h' ? ('tracejado' as const) : s.id === 'oh' ? ('misto' as const) : TRACOS[Math.min(k, 3)], marca: cr, rotuloEm: em };
    })
  );
  const serieAlfa = $derived(
    sis.especies.map((r, j) => ({
      id: `a${j}`, rotulo: r, pontos: diag.ph.map((p) => ({ x: p, y: alfasEmPh(kas, p)[j] })), traco: TRACOS[Math.min(j, 3)], rotuloEm: centros[j],
      marca: phCruz !== null && (j === cond.j1 || j === cond.j2) ? { x: phCruz, y: alfasEmPh(kas, phCruz)[j] } : null,
    }))
  );
  const alfasSel = $derived(alfasEmPh(kas, phSel));
  const iPhSel = $derived(PHS.reduce((m, p, i) => (Math.abs(p - phSel) < Math.abs(PHS[m] - phSel) ? i : m), 0));
  const eq = $derived(`[${nome(cond.j1)}] = [${nome(cond.j2)}]`);
  const leitura = $derived(
    `${sis.solucoes[cond.k]} ${cientifico(cT, 1)} M: o cruzamento ${eq} lê pH ≈ ${phCruz === null ? '—' : fmt(phCruz, 2)}; o balanço de carga exato dá ${fmt(phExato, 2)}. ` +
      `Em pH ${fmt(phSel, 2)}: ` + sis.especies.map((r, j) => `${r} ${cientifico(cT * alfasSel[j], 1)} M`).join('; ') + '.'
  );
  const phExatoDe = (k: number) => phDeSolucao(kas, cT, k * cT);
  const reiniciar = (fn: () => void) => () => { fn(); iCond = 0; };
</script>

<section class="dia" data-area="acidos" aria-label="Diagrama log C–pH">
  <div class="botoes" role="group" aria-label="Ácido">
    {#each SISTEMAS as s, i (s.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={iSis === i} onclick={reiniciar(() => (iSis = i))}>{s.nome}</button>
    {/each}
  </div>
  <div class="botoes" role="group" aria-label="Solução cujo pH será lido no cruzamento">
    {#each sis.solucoes as r, k (r)}
      <button type="button" class="botao botao-secundario" aria-pressed={iCond === k} onclick={() => { iCond = k; phSel = phExatoDe(k); }}>{r}</button>
    {/each}
    <button type="button" class="botao botao-secundario" aria-pressed={alfa} onclick={() => (alfa = !alfa)}>{alfa ? 'Ver log C' : 'Ver frações α'}</button>
  </div>
  <div class="controles">
    <Passo rotulo="Concentração total" valor={`${fmt(cT, cT < 0.01 ? 4 : 3)} M`} indice={iConc} total={NIVEIS.length} aoMudar={(i) => (iConc = i)} />
    <Passo rotulo="pH" valor={fmt(phSel, 2)} indice={iPhSel} total={PHS.length} aoMudar={(i) => (phSel = PHS[i])} />
  </div>

  <CurvaPH
    series={alfa ? serieAlfa : serieLog}
    xMax={14}
    verticais={[{ v: phSel, rotulo: `pH ${fmt(phSel, 1)}` }]}
    yMin={alfa ? 0 : -8}
    yMax={alfa ? 1 : 0}
    yRotuloEixo={alfa ? 'fração α' : 'log C (mol/L)'}
    xRotuloEixo="pH"
    casasY={alfa ? 1 : 0}
    altura={300}
    chave={false}
    descricao={`${descricao} Agora: ${leitura}`}
  />

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">
    Ka: Apêndice 3 do Skoog (p. A-9). Cruzamento = leitura gráfica (p. 429–430); exato = balanço de carga completo. Concentrações: exemplos nossos.
  </p>
</section>

<style>
  .dia { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 6em; }
  .rodape { color: var(--texto-secundario); }
</style>
