<script lang="ts">
  // ============================================================
  // ComparadorEtapas.svelte — cena 2 do módulo 8: um ligante em 1, 2 ou 4 etapas, todos com β global 10²⁰ (Skoog et al., 8ª ed., Fig. 17.1, p. 463–464).
  // 60,0 mL de M 0,020 M com D 0,020 M (MD), B 0,040 M (MB₂) ou A 0,080 M (MA₄); a equivalência é em 60,0 mL nos três. Cargas omitidas, como no livro.
  // Química: pMEtapas/curvaEtapas (balanço de massa exato). Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { EXEMPLOS, curvaEtapas, pMEtapas, fmt } from '../../lib/analitica-volumetria-complexacao';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPM from './CurvaPM.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const F = EXEMPLOS.fig_17_1;
  const CASOS = [
    { id: 'A', ...F.A, traco: 'cheio' as const, nome: 'A: 1 etapa' },
    { id: 'B', ...F.B, traco: 'tracejado' as const, nome: 'B: 2 etapas' },
    { id: 'C', ...F.C, traco: 'pontilhado' as const, nome: 'C: 4 etapas' },
  ];
  const VMAX = 90;
  const VS = [0, 15, 30, 45, 50, 55, 58, 59, 59.9, 60, 60.1, 61, 62, 65, 70, 80, 90];
  let iV = $state(9);
  const v = $derived(VS[iV]);
  const curvas = $derived(CASOS.map((c) => ({ id: c.id, rotulo: c.nome, traco: c.traco, pontos: curvaEtapas(c, F.cM, F.vM, VMAX).map((p) => ({ x: p.v, y: p.pM })) })));
  const pms = $derived(CASOS.map((c) => {
    const vt = F.vM + v;
    return pMEtapas(c.betas, (F.cM * F.vM) / vt, (c.cL * v) / vt);
  }));
  const serie = $derived(curvas.map((c, i) => ({ ...c, marca: { x: v, y: pms[i] } })));
</script>

<section class="cmp" data-area="coordenacao" aria-label="Um ligante em uma, duas ou quatro etapas">
  <CurvaPM series={serie} xMax={VMAX} veqs={[60]} yMin={0} yMax={22} yRotuloEixo="pM" {descricao} altura={260} />
  <Passo rotulo="Volume de ligante" valor={`${fmt(v, 1)} mL`} indice={iV} total={VS.length} aoMudar={(i) => (iV = i)} />
  <ul class="leitura" aria-live="polite">
    {#each CASOS as c, i (c.id)}
      <li><strong>{c.nome}</strong> ({c.rotulo}): pM = {fmt(pms[i], 2)}</li>
    {/each}
  </ul>
  <p class="rodape">Todos têm a mesma constante global, 10²⁰; só muda o número de etapas (Fig. 17.1, p. 463–464). Curvas calculadas pelo balanço de massa exato.</p>
</section>

<style>
  .cmp { display: grid; gap: var(--espaco-3); min-width: 0; }
  .leitura { margin: 0; padding: 0; list-style: none; display: grid; gap: 2px; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
