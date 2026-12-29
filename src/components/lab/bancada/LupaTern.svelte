<script lang="ts">
  // LupaTern.svelte — as moléculas no frasco: espalhadas com o ácido por perto, ou juntas numa gota quando turva. Esquema, fora de escala.
  import type { BancadaTernario } from '../../../lab/motor/diagrama-ternario.svelte';
  let { b }: { b: BancadaTernario } = $props();
  const N = 66, casa = (i: number) => ({ x: 18 + (i % 11) * 24.6 + (Math.floor(i / 11) % 2) * 12, y: 16 + Math.floor(i / 11) * 21 });
  const ordem = Array.from({ length: N }, (_, i) => i).sort((a, c) => ((a * 37) % N) - ((c * 37) % N)); // espalhada
  const doCentro = Array.from({ length: N }, (_, i) => i).sort((a, c) => { const d = (i: number) => Math.hypot(casa(i).x - 150, (casa(i).y - 68) * 1.3); return d(a) - d(c); });
  const mols = $derived.by(() => {
    const ramoAgua = b.frasco.ramo === 'aq', c = b.comp;
    const nA = Math.round(c[0] * N), nX = Math.max(b.V > 0 ? 2 : 0, Math.round((ramoAgua ? c[2] : c[1]) * N)); // soluto disperso
    const usa = b.persiste ? doCentro : ordem, tipo = Array<string>(N).fill(ramoAgua ? 'agua' : 'ester');
    usa.slice(0, nX).forEach((i) => (tipo[i] = ramoAgua ? 'ester' : 'agua'));
    usa.slice(nX, nX + nA).forEach((i) => (tipo[i] = 'acido')); // o ácido fica na fronteira
    return tipo;
  });
</script>

<figure>
  <p><strong>Lupa: {b.persiste ? 'duas fases' : 'uma fase só'}</strong></p>
  <svg viewBox="0 0 300 138" role="img" aria-label={b.persiste ? 'Moléculas do líquido adicionado juntas numa gota, com ácido em volta' : 'Moléculas misturadas, com ácido entre água e acetato'}>
    {#each mols as t, i}{@const p = casa(i)}<circle class={t} cx={p.x} cy={p.y} r={t === 'agua' ? 6 : t === 'acido' ? 8 : 10} />{/each}
  </svg>
  <p class="chave"><span><i class="agua"></i>água</span><span><i class="acido"></i>ácido</span><span><i class="ester"></i>acetato</span></p>
  <figcaption class="legenda">{b.persiste ? 'Sobrou mais do que cabe: o excesso se junta em gotas, e elas espalham a luz.' : b.frasco.acido ? 'O ácido se liga à água por um lado e agrada ao acetato pelo outro.' : 'Sem ácido, cabe muito pouco.'} Esquema, fora de escala.</figcaption>
</figure>

<style>
  figure { margin: 0; display: grid; gap: var(--espaco-1); }
  figure p { margin: 0; }
  svg { display: block; width: 100%; max-width: 24rem; height: auto; background: var(--fundo); border-radius: 8px; }
  circle { transition: r 0.3s, fill 0.3s; }
  circle.agua { fill: #4b8fd6; } circle.acido { fill: #a05bc0; } circle.ester { fill: #d79a2b; }
  i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 4px; }
  i.agua { background: #4b8fd6; } i.acido { background: #a05bc0; } i.ester { background: #d79a2b; }
  .chave { display: flex; gap: var(--espaco-2); font-size: 0.8rem; }
  @media (prefers-reduced-motion: reduce) { circle { transition: none; } }
</style>
