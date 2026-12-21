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
  const pontos = (n: number, cx: number, cy: number, r: number) => Array.from({ length: n }, (_, k) => { const t = (2 * Math.PI * k) / n - Math.PI / 2; return `${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)}`; }).join(' ');
  const CX = (k: number) => 170 + (k - (ANEIS.length - 1) / 2) * 80;
  const escolher = (k: number, id: string) => { if (!previu) previu = id; a = k; };
  const d = $derived(desvioAngularPlano(anel.angulo_planar_graus));
  const fmt = (x: number) => String(x).replace('.', ',');
</script>

<section role="group" class="ta" data-area="estrutura" aria-label="Tensão de anel nos cicloalcanos">
  <p class="msg" role="status" aria-live="polite">
    {#if !previu}Antes de ver: toque no anel que você acha ter a maior tensão total.
    {:else}{previu === maior.id ? 'Acertou: ' : 'Não: '}o maior valor medido é o do {maior.texto.toLowerCase()} ({maior.tensao_total_kJ_mol} kJ/mol). Toque noutro anel para ver os detalhes.{/if}
  </p>
  <svg viewBox="0 0 340 180" role="group" aria-label="Cicloalcanos de 3 a 7 carbonos">
    {#each ANEIS as x, k}
      {@const cx = CX(k)}
      {@const h = (x.tensao_total_kJ_mol / MAX) * 80}
      <polygon points={pontos(x.n, cx, 30, 20)} class="poli" class:atual={previu && k === a} />
      {#if previu}
        <rect x={cx - 24} y={148 - Math.max(2, h)} width="48" height={Math.max(2, h)} class="barra" class:atual={k === a} />
        <text x={cx} y={144 - Math.max(2, h)} text-anchor="middle" class="val">{x.tensao_total_kJ_mol === 0 ? '≈ 0' : x.tensao_total_kJ_mol}</text>
      {:else}
        <rect x={cx - 24} y="68" width="48" height="80" class="oculta" />
        <text x={cx} y="112" text-anchor="middle" class="val">?</text>
      {/if}
      <text x={cx} y="166" text-anchor="middle" class="val">C{x.n}</text>
    {/each}
    {#each ANEIS as x, k}
      <rect
        x={CX(k) - 36} y="4" width="72" height="170" class="toque" role="button" tabindex="0"
        aria-label={previu ? `${x.texto}: ver detalhes` : `Prever: ${x.texto} tem a maior tensão`} aria-pressed={previu ? a === k : undefined}
        onclick={() => escolher(k, x.id)}
        onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(k, x.id); } }}
      />
    {/each}
  </svg>
  {#if previu}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{anel.texto}: tensão {anel.tensao_predominante}.</strong>
      <span>Polígono plano: {anel.angulo_planar_graus}°, {d >= 0 ? `${fmt(Math.abs(d))}° abaixo` : `${fmt(Math.abs(d))}° acima`} dos 109,5° do tetraedro. Tensão total: {anel.tensao_total_kJ_mol === 0 ? 'praticamente nula' : `${anel.tensao_total_kJ_mol} kJ/mol`}.
        {anel.n === 6 ? 'A cadeira dobra o anel e não é plana, por isso a conta de Baeyer não vale.' : anel.n === 5 ? 'O ângulo plano quase serve, mas os hidrogênios ficam eclipsados: o anel se torce.' : 'Ângulo apertado e ligações eclipsadas, os dois juntos.'}</span>
    </div>
  {/if}
</section>

<style>
  .ta { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 300px; }
  .poli { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.5; }
  .poli.atual { fill: var(--area-suave); stroke: var(--area); }
  .barra { fill: var(--texto-secundario); }
  .barra.atual { fill: var(--area); }
  .oculta { fill: none; stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .val { font-size: 11px; fill: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
