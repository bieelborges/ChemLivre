<script lang="ts">
  // LupaCorrosao.svelte — dentro do metal: dois átomos saem, quatro elétrons correm, um O₂ vira quatro OH⁻.
  import Regua from '../../visuais/Regua.svelte';
  import type { Placa } from '../../../lab/modelos/corrosao-galvanica';
  let par = $state<Placa>('dobrado');
  let k = $state(0);
  const PAR: Record<Placa, { nome: string; sai: string; esq: string; dir: string; corE: string; corD: string; halo: string | null }> = {
    dobrado: { nome: 'Só ferro', sai: 'Fe', esq: 'dobra', dir: 'haste', corE: '#8b95a1', corD: '#8b95a1', halo: '#123f9e' },
    cobre: { nome: 'Com cobre', sai: 'Fe', esq: 'ferro', dir: 'cobre', corE: '#8b95a1', corD: '#c8703f', halo: '#123f9e' },
    zinco: { nome: 'Com zinco', sai: 'Zn', esq: 'zinco', dir: 'ferro', corE: '#c6d0db', corD: '#8b95a1', halo: null },
  };
  const p = $derived(PAR[par]);
  const f = (a: number, z: number) => Math.min(1, Math.max(0, (k - a) / (z - a)));
  const sobe = $derived(f(0, 0.35)), corre = $derived(f(0.2, 0.7)), vira = $derived(f(0.65, 1));
  const frase = $derived(k < 0.2 ? `Metal inteiro, com ${p.sai} na superfície.` : k < 0.6 ? `Dois átomos saem como ${p.sai}²⁺ e deixam quatro elétrons.` : k < 0.9 ? 'Os elétrons correm por dentro do metal.' : 'Do outro lado, O₂ e água viram quatro OH⁻.');
</script>

<figure>
  <p><strong>Lupa: por onde vão os elétrons?</strong></p>
  <svg viewBox="0 0 300 132" role="img" aria-label={frase}>
    {#if p.halo}<ellipse cx="68" cy="52" rx="56" ry="38" fill={p.halo} opacity={0.5 * sobe} />{/if}
    <ellipse cx="226" cy="50" rx="60" ry="40" fill="#e0348c" opacity={0.42 * vira} />
    <rect x="6" y="84" width="144" height="42" fill={p.corE} /><rect x="150" y="84" width="144" height="42" fill={p.corD} />
    {#each [0, 1] as i}<g transform={`translate(${48 + i * 40} ${84 - sobe * (30 + i * 12)})`}><circle r="12" fill={p.corE} stroke="#1d2430" /><text y="4" text-anchor="middle">{p.sai}{sobe > 0.5 ? '²⁺' : ''}</text></g>{/each}
    {#each [0, 1, 2, 3] as i}<g opacity={sobe * (1 - vira)} transform={`translate(${44 + i * 16 + corre * 146} ${104 - vira * 26})`}><circle r="6" fill="#ffd23f" stroke="#1d2430" stroke-width="0.8" /><text class="e" y="3" text-anchor="middle">−</text></g>{/each}
    <g opacity={1 - vira} transform="translate(226 46)"><circle cx="-8" r="10" class="o" /><circle cx="8" r="10" class="o" /><text class="claro" y="4" text-anchor="middle">O₂</text></g>
    {#each [0, 1, 2, 3] as i}<g opacity={vira} transform={`translate(${184 + i * 28} ${i % 2 ? 58 : 38})`}><circle r="9" class="o" /><circle cx="9" cy="-6" r="5" class="h" /><text class="claro" y="4" text-anchor="middle">−</text></g>{/each}
    <text x="78" y="122" text-anchor="middle">{p.esq}</text><text x="222" y="122" text-anchor="middle">{p.dir}</text>
  </svg>
  <div class="pares" role="group" aria-label="Qual placa">{#each Object.entries(PAR) as [id, x]}<button type="button" class="mini" aria-pressed={par === id} onclick={() => { par = id as Placa; k = 0; }}>{x.nome}</button>{/each}</div>
  <Regua valor={k} min={0} max={1} passo={0.05} rotulo="Acompanhar os elétrons" falado={() => frase} onmudou={(v) => (k = v)} />
  <figcaption class="legenda">{frase} Fora de escala.</figcaption>
</figure>

<style>
  figure { margin: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); } figure p { margin: 0; }
  svg { display: block; width: 100%; max-width: 24rem; height: auto; background: #f7f2cf; border-radius: 8px; }
  text { font-family: var(--fonte-texto); font-size: 11px; font-weight: 700; fill: #1d2430; } .claro { fill: #ffffff; } .e { font-size: 10px; }
  .o { fill: #d0402f; } .h { fill: #f2f4f7; stroke: #7d8791; stroke-width: 0.6; }
  .pares { display: flex; flex-wrap: wrap; gap: 4px; } .mini { padding: 4px 10px; min-height: 32px; border: var(--borda-fina) solid var(--borda); border-radius: 999px; background: var(--superficie); color: var(--texto); font: inherit; font-size: 0.85rem; cursor: pointer; } .mini[aria-pressed='true'] { border-color: var(--destaque); color: var(--destaque-texto); }
</style>
