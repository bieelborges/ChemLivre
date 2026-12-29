<script lang="ts">
  // LupaChama.svelte — dentro da chama: o elétron sobe com o calor e desce soltando um fóton; na molécula, muitos degraus dão uma faixa.
  import Regua from '../../visuais/Regua.svelte';
  import { fmt } from '../../../lab/formato';
  import { corDoComprimentoDeOnda, hex } from '../../../lab/modelos/cor';
  import { energiaFoton } from '../../../lab/modelos/espectro-chama';
  type Id = 'li' | 'na' | 'k' | 'caoh';
  let par = $state<Id>('na');
  let k = $state(0);
  const QUEM: Record<Id, { nome: string; baixo: string; alto: string; nm: number; raio: number }> = {
    li: { nome: 'Li', baixo: '2s', alto: '2p', nm: 670.78, raio: 15 }, na: { nome: 'Na', baixo: '3s', alto: '3p', nm: 589, raio: 18 }, k: { nome: 'K', baixo: '4s', alto: '4p', nm: 766.49, raio: 22 }, caoh: { nome: 'CaOH', baixo: 'fundamental', alto: 'excitado', nm: 625, raio: 18 },
  };
  const p = $derived(QUEM[par]), ev = $derived(energiaFoton(p.nm).eV), cor = $derived(hex(corDoComprimentoDeOnda(Math.min(645, p.nm))));
  const f = (a: number, z: number) => Math.min(1, Math.max(0, (k - a) / (z - a)));
  const sobe = $derived(f(0.1, 0.4)), desce = $derived(f(0.55, 0.75)), sai = $derived(f(0.62, 1));
  /** alturas proporcionais à energia do salto */
  const Y0 = 118, yAlto = $derived(Y0 - ev * 38), y = $derived(Y0 + (yAlto - Y0) * (sobe - desce));
  const degraus = $derived(par === 'caoh' ? [0, 5, 10, 15] : [0]);
  const frase = $derived(k < 0.1 ? 'Elétron no nível de baixo.' : k < 0.5 ? 'Uma pancada da chama leva o elétron para cima.' : k < 0.62 ? 'Ele não fica: vai cair.' : par === 'caoh' ? 'A molécula vibra: há muitos degraus, e a luz sai numa faixa.' : `Ele cai e solta um fóton de ${fmt(ev, 2)} eV: ${fmt(p.nm, 0)} nm.`);
  const onda = (x: number, yy: number) => `M${x} ${yy}${Array.from({ length: 5 }, () => 'q4 -9 8 0t8 0').join('')}`;
</script>

<figure>
  <p><strong>Lupa: de onde sai a luz?</strong></p>
  <svg viewBox="0 0 300 140" role="img" aria-label={frase}>
    <rect width="300" height="140" rx="8" fill="#0f1622" />
    <circle cx="58" cy="74" r={30 + 14 * (sobe - desce)} fill="none" stroke="#7d8ba0" stroke-dasharray="3 4" /><circle cx="58" cy="74" r={p.raio} fill={par === 'caoh' ? '#8fb7d8' : '#c9a4e8'} /><text x="58" y="78" text-anchor="middle" class="esc">{p.nome}</text>
    {#if par === 'caoh'}<circle cx="82" cy="74" r="10" fill="#e25b4a" /><circle cx="94" cy="67" r="6" fill="#f2f4f7" />{/if}
    <circle cx={58 + (30 + 14 * (sobe - desce)) * Math.cos(k * 12)} cy={74 + (30 + 14 * (sobe - desce)) * Math.sin(k * 12)} r="4" fill="#ffd23f" />
    {#each degraus as d}<line x1="140" x2="200" y1={Y0 + d / 2.5} y2={Y0 + d / 2.5} class="nivel" /><line x1="140" x2="200" y1={yAlto - d} y2={yAlto - d} class="nivel" />{/each}
    <text x="135" y={Y0 + 4} text-anchor="end">{par === 'caoh' ? '' : p.baixo}</text><text x="135" y={yAlto + 4} text-anchor="end">{par === 'caoh' ? '' : p.alto}</text>
    <circle cx="170" cy={y} r="6" fill="#ffd23f" stroke="#1d2430" />
    {#if sai > 0}{#each degraus as d, i}<path d={onda(196 + sai * 26, 82 + (i - (degraus.length - 1) / 2) * 14)} fill="none" stroke={par === 'caoh' ? hex(corDoComprimentoDeOnda(600 + i * 16)) : cor} stroke-width="2.4" opacity={sai} />{/each}{/if}
  </svg>
  <div class="pares" role="group" aria-label="Quem está na chama">{#each Object.entries(QUEM) as [id, q]}<button type="button" class="mini" aria-pressed={par === id} onclick={() => { par = id as Id; k = 0; }}>{q.nome}</button>{/each}</div>
  <Regua valor={k} min={0} max={1} passo={0.05} rotulo="Acompanhar o elétron" falado={() => frase} onmudou={(v) => (k = v)} />
  <figcaption class="legenda">{frase} Só a altura do salto está em escala.</figcaption>
</figure>

<style>
  figure { margin: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); } figure p { margin: 0; }
  svg { display: block; width: 100%; max-width: 24rem; height: auto; }
  text { font-family: var(--fonte-texto); font-size: 12px; font-weight: 700; fill: #e8edf4; } .esc { fill: #1d2430; } .nivel { stroke: #aab6c6; stroke-width: 2; }
  .pares { display: flex; flex-wrap: wrap; gap: 4px; } .mini { padding: 4px 10px; min-height: 32px; border: var(--borda-fina) solid var(--borda); border-radius: 999px; background: var(--superficie); color: var(--texto); font: inherit; font-size: 0.85rem; cursor: pointer; } .mini[aria-pressed='true'] { border-color: var(--destaque); color: var(--destaque-texto); }
</style>
