<script lang="ts">
  // Cena 4: por que o anel plano de Baeyer falha — tensão total medida × ângulo do polígono plano.
  import dados from '../../data/organica-02-alcanos-e-conformacao.json';
  import { desvioAngularPlano } from '../../lib/organica-02-alcanos-e-conformacao';

  let { descricao }: { descricao: string } = $props();
  const ANEIS = dados.aneis;
  let a = $state(0);
  let previu = $state<string | null>(null);
  const anel = $derived(ANEIS[a]);
  const MAX = Math.max(...ANEIS.map((x) => x.tensao_total_kJ_mol));
  const maior = ANEIS.reduce((p, q) => (q.tensao_total_kJ_mol > p.tensao_total_kJ_mol ? q : p));
  const pontos = (n: number) => Array.from({ length: n }, (_, k) => { const t = (2 * Math.PI * k) / n - Math.PI / 2; return `${(60 + 40 * Math.cos(t)).toFixed(1)},${(60 + 40 * Math.sin(t)).toFixed(1)}`; }).join(' ');
  const d = $derived(desvioAngularPlano(anel.angulo_planar_graus));
  const fmt = (x: number) => String(x).replace('.', ',');
</script>

<section class="ta" data-area="estrutura" aria-label="Tensão de anel nos cicloalcanos">
  <div class="grupo" role="group" aria-label="Prever">
    <span>Antes de ver: qual anel tem a maior tensão total?</span>
    {#each ANEIS as x}<button type="button" class="botao botao-secundario" aria-pressed={previu === x.id} onclick={() => (previu = x.id)}>{x.texto.split(' ')[0]}</button>{/each}
  </div>
  {#if previu}
    <p class="msg" role="status" aria-live="polite">{previu === maior.id ? 'Acertou: ' : 'Não: '}o maior valor medido é o do {maior.texto.toLowerCase()} ({maior.tensao_total_kJ_mol} kJ/mol). Ciclopropano e ciclobutano ficam bem próximos um do outro.</p>
    <div class="grupo" role="group" aria-label="Escolher o anel">
      {#each ANEIS as x, k}<button type="button" class="botao botao-secundario" aria-pressed={a === k} onclick={() => (a = k)}>{x.texto}</button>{/each}
    </div>
    <div class="figuras">
      <svg viewBox="0 0 120 120" role="img" aria-label={`${anel.texto}: polígono plano com ângulo interno de ${anel.angulo_planar_graus} graus`}>
        <polygon points={pontos(anel.n)} class="poli" />
        <text x="60" y="64" text-anchor="middle" class="ang">{anel.angulo_planar_graus}°</text>
      </svg>
      <svg viewBox="0 0 300 130" role="img" aria-label="Tensão total de cada anel, em quilojoules por mol">
        {#each ANEIS as x, k}
          <rect x={20 + k * 70} y={105 - (x.tensao_total_kJ_mol / MAX) * 85} width="50" height={Math.max(2, (x.tensao_total_kJ_mol / MAX) * 85)} class:atual={k === a} class="barra" />
          <text x={45 + k * 70} y={102 - (x.tensao_total_kJ_mol / MAX) * 85} text-anchor="middle" class="val">{x.tensao_total_kJ_mol === 0 ? '≈ 0' : x.tensao_total_kJ_mol}</text>
          <text x={45 + k * 70} y="122" text-anchor="middle" class="val">C{x.n}</text>
        {/each}
      </svg>
    </div>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{anel.texto}: tensão {anel.tensao_predominante}.</strong>
      <span>Polígono plano: {anel.angulo_planar_graus}°, {d >= 0 ? `${fmt(Math.abs(d))}° abaixo` : `${fmt(Math.abs(d))}° acima`} dos 109,5° do tetraedro. Tensão total: {anel.tensao_total_kJ_mol === 0 ? 'praticamente nula' : `${anel.tensao_total_kJ_mol} kJ/mol`}.
        {anel.n === 6 ? 'A cadeira dobra o anel e não é plana, por isso a conta de Baeyer não vale.' : anel.n === 5 ? 'O ângulo plano quase serve, mas os hidrogênios ficam eclipsados: o anel se torce.' : 'Ângulo apertado e ligações eclipsadas, os dois juntos.'}</span>
    </div>
  {/if}
</section>

<style>
  .ta { display: grid; gap: var(--espaco-3); min-width: 0; }
  .figuras { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: var(--espaco-3); align-items: center; }
  @media (max-width: 560px) { .figuras { grid-template-columns: minmax(0, 1fr); } }
  svg { width: 100%; height: auto; max-height: 240px; }
  .poli { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .ang { font-size: 14px; fill: var(--texto); font-weight: 600; }
  .barra { fill: var(--texto-secundario); }
  .barra.atual { fill: var(--area); }
  .val { font-size: 11px; fill: var(--texto); }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
