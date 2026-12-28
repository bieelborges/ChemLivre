<script lang="ts">
  // ============================================================
  // LupaCondutividade.svelte — lupa do béquer, dirigida pelo modelo: cada bolinha vale 0,1 mmol. À direita, quanto
  // cada íon contribui para a condutividade (a soma das barras é o que o aparelho lê).
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { parcelas, textoCondutividade, type Composicao, type Ion } from '../../../lab/modelos/condutividade-precipitacao';
  let { comp, volume }: { comp: Composicao | null; volume: number } = $props();

  const UN = 0.1; // mmol por bolinha
  const POS: Ion[] = ['Ba', 'H', 'K'];
  const NOME: Record<Ion, string> = { Ba: 'Ba²⁺', OH: 'OH⁻', H: 'H⁺', SO4: 'SO₄²⁻', HSO4: 'HSO₄⁻', K: 'K⁺', Cl: 'Cl⁻' };
  // vagas embaralhadas e fixas: um íon que some deixa o lugar, os outros não pulam
  const VAGAS = Array.from({ length: 36 }, (_, i) => { const k = (i * 13) % 36; return [17 + (k % 6) * 25 + ((k * 7) % 5) - 2, 18 + Math.floor(k / 6) * 20 + ((k * 3) % 5) - 2]; });
  const INICIO: Partial<Record<Ion, number>> = { Ba: 0, SO4: 0, HSO4: 23, OH: 10, H: 10, K: 32, Cl: 34 };
  const conta = (i: Ion) => (comp ? Math.round((comp.c[i] * volume) / UN) : 0);
  const bolas = $derived((Object.keys(INICIO) as Ion[]).flatMap((i) => Array.from({ length: Math.min(conta(i), 22) }, (_, k) => ({ i, p: VAGAS[INICIO[i]! + k] })).filter((o) => o.p)));
  const solidos = $derived(comp ? Math.round(comp.solido_mmol / UN) : 0);
  const par = $derived(comp ? parcelas(comp.c) : null);
  const total = $derived(par ? Object.values(par).reduce((a, x) => a + x, 0) : 0);
  const barras = $derived((['Ba', 'OH', 'H', 'SO4', 'HSO4', ...(comp && comp.c.K > 0 ? ['K', 'Cl'] : [])] as Ion[]).map((i) => ({ i, k: par?.[i] ?? 0, n: conta(i) })));
  const passo = $derived(barras.length > 5 ? 20 : 26);
  const resumo = $derived(comp ? `No béquer: ${barras.filter((o) => o.n).map((o) => `${o.n} ${NOME[o.i]}`).join(', ') || 'quase nenhum íon livre'} e ${solidos} de BaSO₄ sólido` : 'Béquer vazio');
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa: íons livres</strong>{comp ? ` · κ = ${textoCondutividade(total)}` : '. Ponha o Ba(OH)₂ para ver.'}</p>
  <svg viewBox="0 0 320 160" role="img" aria-label={resumo}>
    <rect class="agua" x="2" y="2" width="160" height="156" rx="10" />
    {#each bolas as o}
      <circle class={POS.includes(o.i) ? 'pos' : 'neg'} cx={o.p[0]} cy={o.p[1]} r={o.i === 'H' ? 6.5 : o.i === 'SO4' || o.i === 'HSO4' ? 11 : 8.5} />
      <text class="rot" x={o.p[0]} y={o.p[1] + 2.6} text-anchor="middle">{NOME[o.i]}</text>
    {/each}
    {#each Array(solidos) as _, k}
      <rect class="solido" x={8 + (k % 10) * 15} y={142} width="13" height="12" rx="2" />
    {/each}
    <text class="marca" x="82" y="137" text-anchor="middle">{solidos ? `BaSO₄(s): ${solidos}` : ''}</text>
    {#each barras as o, j}
      <text class="nome" x="172" y={18 + j * passo}>{NOME[o.i]}</text>
      <rect class={`barra ${POS.includes(o.i) ? 'pos' : 'neg'}`} x="212" y={8 + j * passo} width={(o.k / 4.2) * 78} height="12" rx="2" />
      <text class="marca" x="318" y={18 + j * passo} text-anchor="end">{comp ? o.n : '—'}</text>
    {/each}
    <text class="marca" x="172" y="154">barra: parte em κ</text>
  </svg>
  <p class="legenda">Cada bolinha: 0,1 mmol. A água formada não aparece.</p>
</div>

<style>
  .lupa { display: grid; gap: var(--espaco-1); }
  .lupa p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .agua { fill: var(--destaque-suave); stroke: var(--borda); }
  .pos { fill: var(--erro); }
  .neg { fill: var(--destaque); }
  .barra { transition: width 0.2s; }
  .rot { fill: var(--superficie); font-family: var(--fonte-texto); font-size: 6.5px; font-weight: 700; }
  .solido { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; }
  .nome { fill: var(--texto); font-family: var(--fonte-texto); font-size: 12px; font-weight: 600; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 11px; }
</style>
