<script lang="ts">
  // ============================================================
  // ComparadorOxidantesPadrao.svelte — cena 5 do módulo 9: os cinco oxidantes da Tab. 20.3 contra o Fe²⁺.
  // Cada linha vai do E°′ do Fe³⁺/Fe²⁺ em H₂SO₄ 1 M (0,68 V) ao potencial do oxidante; log K = n·ΔE/0,05916 (Eq. 19.10, p. 544), n = mmc dos elétrons.
  // Dados: Tab. 20.3 (Skoog et al., 8ª ed., p. 575) e Seções 20C.1–20C.3. Misturar E° e E°′ é simplificação NOSSA, declarada.
  // Segurança: nota lateral p. 575 (KMnO₄), Recuadro 20.1 p. 577 e nota p. 583 (Cr(VI)), p. 585 (iodo). Resíduos: [PENDENTE_FONTE]. Sem movimento.
  // Props: descricao (obrigatório)
  // ============================================================
  import { OXIDANTES, SEGURANCA, potencialEfetivo, constanteEquilibrioRedox, mmc, fmt } from '../../lib/analitica-volumetria-redox';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const N: Record<string, number> = { kmno4: 5, kbro3: 6, ce4: 1, k2cr2o7: 6, i2: 2 };
  const CURTO: Record<string, string> = { kmno4: 'KMnO₄', kbro3: 'KBrO₃', ce4: 'Ce⁴⁺', k2cr2o7: 'K₂Cr₂O₇', i2: 'I₂ (I₃⁻)' };
  const ESTAB: Record<string, string> = { a: 'indefinidamente estável', b: 'moderadamente estável', c: 'algo instável' };
  const AVISO: Record<string, string> = {
    kmno4: 'Segurança: o KMnO₄ sólido reage violentamente com matéria orgânica (nota da p. 575). Tratamento do resíduo: [PENDENTE_FONTE].',
    k2cr2o7: 'Segurança: Cr(VI) é carcinógeno conhecido (Recuadro 20.1, p. 577); leia a ficha de segurança e siga as precauções (p. 583). Tratamento do resíduo de Cr(VI): [PENDENTE_FONTE].',
    i2: 'Cuidado: o frasco de iodo nunca leva rolha de cortiça ou de borracha (p. 585). Perigo do vapor e descarte: [PENDENTE_FONTE].',
  };
  const E_FE = potencialEfetivo('fe', 0, 'H2SO4')!;
  const E0 = 0.3, E1 = 1.7;
  const pos = (e: number) => ((e - E0) / (E1 - E0)) * 100;
  const linhas = OXIDANTES.map((o) => ({ ...o, curto: CURTO[o.id], logK: constanteEquilibrioRedox(o.e, E_FE, mmc(N[o.id], 1)) }));

  let sel = $state('kmno4');
  const o = $derived(linhas.find((x) => x.id === sel)!);
  const completa = (lk: number) => lk >= 6 * 1; // limiar didático nosso: K ≥ 10⁶
  const leitura = $derived(
    `${o.nome}: E = ${fmt(o.e, o.e < 1 ? 3 : 2)} V (${o.tipo_e}); produto ${o.produto}; padrão primário: ${o.padrao_primario}; indicador: ${o.indicador}; solução ${ESTAB[o.estabilidade]}. ` +
      `Contra o Fe²⁺ (E°′ ${fmt(E_FE, 2)} V): log K = ${fmt(o.logK, 1)}${completa(o.logK) ? '' : ' (reação incompleta: não serve para titular Fe²⁺)'}. ${o.nota}`
  );
</script>

<section class="fig" data-area="redox" aria-label="Oxidantes volumétricos padrão">
  <div class="quadro" role="group" aria-label={descricao}>
    <div class="topo" aria-hidden="true">
      <span></span>
      <div class="escala">{#each [0.5, 1.0, 1.5] as t (t)}<span style={`left:${pos(t)}%`}>{fmt(t, 1)} V</span>{/each}</div>
      <span></span>
    </div>
    {#each linhas as l (l.id)}
      <button type="button" class="linha" aria-pressed={sel === l.id} aria-label={`${l.curto}: ${fmt(l.e, 2)} V, log K contra Fe²⁺ ${fmt(l.logK, 1)}`} onclick={() => (sel = l.id)}>
        <span class="nome">{l.curto}</span>
        <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true">
          <line x1={pos(E_FE)} x2={pos(E_FE)} y1="0" y2="26" class="fe" />
          <rect x={Math.min(pos(E_FE), pos(l.e))} y="9" width={Math.max(1.2, Math.abs(pos(l.e) - pos(E_FE)))} height="8" class={completa(l.logK) ? 'barra' : 'barra fraca'} />
          <rect x={pos(l.e) - 1.2} y="3" width="2.4" height="20" class="ponta" />
        </svg>
        <span class="num">log K {fmt(l.logK, 0)}</span>
      </button>
    {/each}
    <p class="legenda"><span class="amostra fe-a"></span> E°′ do Fe³⁺/Fe²⁺ em H₂SO₄ 1 M (0,68 V) · barra cheia: log K ≥ 6 · barra vazada: reação incompleta</p>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="aviso" aria-live="polite">{AVISO[sel] ?? ''}</p>
  <p class="rodape">Tab. 20.3 (p. 575); mistura de E° e E°′ e o limiar K ≥ 10⁶ são nossos. {SEGURANCA.pendente}</p>
</section>

<style>
  .fig { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .quadro { display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; max-width: 46rem; }
  .topo { display: grid; grid-template-columns: minmax(5.5rem, 8rem) minmax(0, 1fr) 5.5rem; gap: var(--espaco-2); font-size: 12px; font-family: var(--fonte-mono); color: var(--texto-secundario); }
  .escala { position: relative; height: 1.4rem; }
  .escala span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
  .linha { all: unset; display: grid; grid-template-columns: minmax(5.5rem, 8rem) minmax(0, 1fr) 5.5rem; align-items: center; gap: var(--espaco-2); min-height: var(--altura-toque); border-bottom: 1px solid var(--borda); cursor: pointer; font-size: var(--tamanho-rotulo); color: var(--texto); box-sizing: border-box; }
  .linha[aria-pressed='true'] { background: var(--area-suave); outline: 2px solid var(--area); outline-offset: -2px; }
  .linha:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 1px; }
  .nome { padding-left: var(--espaco-2); }
  svg { width: 100%; height: 26px; display: block; }
  .fe { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 3 2; vector-effect: non-scaling-stroke; }
  .barra { fill: var(--area); }
  .barra.fraca { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; vector-effect: non-scaling-stroke; }
  .ponta { fill: var(--texto); }
  .num { font-family: var(--fonte-mono); font-size: 12px; white-space: nowrap; }
  .legenda { margin: var(--espaco-2) 0 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .amostra { display: inline-block; width: 1.4rem; border-top: 2px dashed var(--texto-secundario); }
  .leitura, .aviso, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 9em; }
  .aviso { min-height: 3.5em; color: var(--aviso); font-weight: 600; }
  .rodape { color: var(--texto-secundario); }
</style>
