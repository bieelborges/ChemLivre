<script lang="ts">
  // FaixaEspectro.svelte — uma tira de espectro (400 a 780 nm): linhas finas, faixas largas ou o contínuo da fuligem.
  import { transmitancia, type Pico } from '../../../lab/modelos/espectro-chama';
  import { corDoComprimentoDeOnda, hex } from '../../../lab/modelos/cor';
  let { ps, vidro = false, continuo = false, alto = 34, rotulo }: { ps: Pico[]; vidro?: boolean; continuo?: boolean; alto?: number; rotulo: string } = $props();
  const id = $props.id();
  const x = (nm: number) => ((nm - 395) / 385) * 300;
  const luz = (nm: number) => hex(corDoComprimentoDeOnda(Math.min(645, Math.max(420, nm))));
  // brilho comprimido e separado por tipo: na escala real, as linhas fracas sumiriam da tela
  const vis = $derived.by(() => {
    const v = ps.map((p) => ({ ...p, I: p.I * (vidro ? transmitancia(p.nm) : 1) }));
    const cheio = { linha: Math.max(...ps.filter((p) => p.tipo === 'linha').map((p) => p.I), 1e-9), faixa: Math.max(...ps.filter((p) => p.tipo === 'faixa').map((p) => p.I), 1e-9) };
    return v.map((p) => ({ ...p, o: Math.max(p.tipo === 'linha' && (!vidro || transmitancia(p.nm) > 0.05) ? 0.42 : 0, Math.min(1, (p.I / cheio[p.tipo]) ** 0.4)) })).filter((p) => p.o > 0.06);
  });
  const arco = Array.from({ length: 24 }, (_, i) => 400 + i * 16);
</script>

<svg viewBox={`0 0 300 ${alto}`} role="img" aria-label={rotulo} preserveAspectRatio="none">
  <defs><linearGradient id={`${id}g`}>{#each arco as nm, i}<stop offset={i / 23} stop-color={luz(nm)} stop-opacity={vidro ? Math.min(1, transmitancia(nm) ** 0.4) : 1} />{/each}</linearGradient></defs>
  <rect width="300" height={alto} fill="#0b0e13" />
  {#if continuo}<rect width="300" height={alto} fill={`url(#${id}g)`} opacity="0.85" />{/if}
  {#each vis as p}
    {#if p.tipo === 'faixa'}
      {#each [[11, 0.25], [7, 0.35], [3.5, 0.5]] as [l, q]}<rect x={x(p.nm) - (l * 300) / 770} width={(l * 300) / 385} height={alto} fill={luz(p.nm)} opacity={q * p.o} />{/each}
    {:else}<rect x={x(p.nm) - 0.8} width="1.6" height={alto} fill={luz(p.nm)} opacity={p.o} />{/if}
  {/each}
</svg>

<style>
  svg { display: block; width: 100%; height: auto; border-radius: 4px; }
</style>
