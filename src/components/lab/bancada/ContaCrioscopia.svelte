<script lang="ts">
  // ============================================================
  // ContaCrioscopia.svelte — a fração da massa molar montada com as grandezas medidas: tocar numa ficha passa ela para
  // cima ou para baixo, e a unidade muda junto. Depois, a régua de massas molares para reconhecer o desconhecido.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { KF } from '../../../lab/modelos/crioscopia';
  import { CANDIDATOS, type BancadaCrioscopia, type Parcela } from '../../../lab/motor/crioscopia.svelte';
  let { b }: { b: BancadaCrioscopia } = $props();
  const e = $derived(b.ensaios.naftaleno);
  const dT = $derived(b.dT('naftaleno'));
  const FICHAS: { id: Parcela; nome: string; valor: string }[] = $derived(e && dT !== null ? [
    { id: 'kf', nome: 'Kf do solvente', valor: `${fmt(KF, 1)} K·kg/mol` },
    { id: 'soluto', nome: 'naftaleno', valor: `${fmt(e.mSoluto, 2)} g` },
    { id: 'dT', nome: 'queda ΔT', valor: `${fmt(dT, 2)} K` },
    { id: 'solvente', nome: 'cicloexano', valor: `${fmt(e.mSolvente / 1000, 4)} kg` },
  ] : []);
  const expo = (n: number) => (n === 1 ? '' : n === 2 ? '²' : String(n));
  const unidade = $derived.by(() => {
    const m = b.montada;
    if (!m) return '';
    const lista = (['g', 'K', 'kg', 'mol'] as const).map((u) => [u, m[u]] as const);
    const cima = lista.filter(([, n]) => n > 0).map(([u, n]) => u + expo(n)).join('·') || '1';
    const baixo = lista.filter(([, n]) => n < 0).map(([u, n]) => u + expo(-n));
    return baixo.length ? `${cima}/${baixo.length > 1 ? `(${baixo.join('·')})` : baixo[0]}` : cima;
  });
  const num = (v: number) => (v >= 1000 || v < 0.01 ? v.toExponential(1).replace('.', ',') : fmt(v, v >= 100 ? 0 : 3));
  // régua do desconhecido
  const M = $derived(b.M('desconhecido'));
  const px = (g: number) => Math.max(16, Math.min(304, 14 + ((g - 118) / 70) * 290));
  const escolher = (id: string) => ({
    onclick: () => b.identificar(id),
    onkeydown: (ev: KeyboardEvent) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); b.identificar(id); } },
  });
</script>

{#if M !== null}
  <div class="conta">
    <p><strong>O seu desconhecido: {fmt(M, 0)} g/mol</strong></p>
    <svg viewBox="0 0 320 128" role="group" aria-label="Régua de massas molares">
      <line class="eixo" x1="14" x2="306" y1="86" y2="86" />
      {#each [120, 140, 160, 180] as v}<line class="eixo" x1={px(v)} x2={px(v)} y1="86" y2="91" /><text class="t" x={px(v)} y="104" text-anchor="middle">{v}</text>{/each}
      <text class="t" x="160" y="122" text-anchor="middle">massa molar (g/mol)</text>
      <path class="seta" d={`M${px(M)},84 l-6,-12 h12 z`} />
      {#each CANDIDATOS as c}
        <g class="cand" class:sim={b.identificado && c.id === 'bifenila'} role="button" tabindex="0" aria-label={`${c.nome}, ${fmt(c.M_g_mol, 1)} gramas por mol`} {...escolher(c.id)}>
          <rect x={px(c.M_g_mol) - 40} y="8" width="80" height="40" rx="8" />
          <text class="n" x={px(c.M_g_mol)} y="25" text-anchor="middle">{c.nome}</text>
          <text class="t" x={px(c.M_g_mol)} y="40" text-anchor="middle">{fmt(c.M_g_mol, 1)}</text>
          <line x1={px(c.M_g_mol)} x2={px(c.M_g_mol)} y1="48" y2="86" />
        </g>
      {/each}
    </svg>
    {#if !b.identificado}<p class="legenda">Toque no candidato mais perto da seta.</p>{/if}
  </div>
{:else if !b.montada}
  <p class="legenda">A conta abre quando você achar a quebra da curva com naftaleno.</p>
{:else}
  <div class="conta">
    <p class="legenda">Toque numa ficha para trocá-la de lado.</p>
    <div class="fracao">
      {#each [true, false] as cima}
        <div class="lado" class:baixo={!cima}>
          {#each FICHAS.filter((f) => b.lados[f.id] === cima) as f (f.id)}
            <button type="button" class="ficha" disabled={b.contaFeita} aria-label={`${f.nome}, ${f.valor}, ${cima ? 'em cima' : 'embaixo'}; tocar troca de lado`} onclick={() => b.virar(f.id)}>
              <span class="legenda">{#if f.id === 'kf'}K<sub>f</sub> do solvente{:else}{f.nome}{/if}</span>{f.valor}
            </button>
          {:else}<span class="mono">1</span>{/each}
        </div>
      {/each}
    </div>
    <p class="mono" role="status">= {num(b.montada.valor)} <strong class:certa={unidade === 'g/mol'}>{unidade}</strong></p>
    {#if !b.contaFeita}<button type="button" class="botao botao-principal" onclick={() => b.fecharConta()}>É a massa molar</button>{/if}
  </div>
{/if}

<style>
  .conta { display: grid; gap: var(--espaco-1); justify-items: start; }
  .conta p { margin: 0; }
  .fracao { width: 100%; display: grid; }
  .lado { display: flex; flex-wrap: wrap; gap: var(--espaco-1); justify-content: center; align-items: end; min-height: 3.4rem; padding-bottom: var(--espaco-1); }
  .lado.baixo { align-items: start; padding: var(--espaco-1) 0 0; border-top: 2px solid var(--texto); }
  .ficha { display: grid; justify-items: start; min-height: var(--altura-toque); padding: var(--espaco-1) var(--espaco-2); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-sm); background: var(--destaque-suave); color: var(--texto); font-family: var(--fonte-mono); font-size: var(--tamanho-rotulo); cursor: pointer; }
  .ficha:disabled { cursor: default; border-color: var(--borda); }
  .certa { color: var(--destaque-texto); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.4; }
  .t, .n { fill: var(--texto); font-family: var(--fonte-mono); font-size: 11px; }
  .n { font-family: var(--fonte-texto); font-size: 12px; font-weight: 600; }
  .seta { fill: var(--destaque); }
  .cand { cursor: pointer; }
  .cand rect { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; }
  .cand line { stroke: var(--texto-secundario); stroke-dasharray: 3 3; }
  .cand.sim rect { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; }
  .cand:focus, .cand:focus-visible { outline: none !important; }
  .cand:focus-visible rect { stroke: var(--destaque); stroke-width: 3.4; }
</style>
