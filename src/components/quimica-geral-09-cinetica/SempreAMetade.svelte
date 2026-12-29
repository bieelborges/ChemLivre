<script lang="ts">
  // Cena 4: mercúrio saindo do corpo. A cada 6 dias, metade do que resta; a tangente deita junto.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, resta } from '../../lib/quimica-geral-09-cinetica';
  let { descricao }: { descricao: string } = $props();
  const M = dados.mercurio.meia_vida_dias;
  let d = $state(0);
  const f = $derived(resta(d, M)), n = $derived(Math.round(64 * f));
  // ordem de saída fixa e espalhada: o passo 37 percorre os 64 pontos sem repetir
  const PT = Array.from({ length: 64 }, (_, i) => { const k = (i * 37) % 64; return { x: 46 + (k % 8) * 11.5 + ((k >> 3) % 2) * 5, y: 122 + (k >> 3) * 15.5 }; });
  const X = (t: number) => 188 + (t / 36) * 156, Y = (q: number) => 236 - q * 180;
  const curva = Array.from({ length: 73 }, (_, i) => `${X(i / 2)},${Y(resta(i / 2, M))}`).join(' ');
  const inc = $derived((-Math.LN2 / M) * f), a = $derived(Math.max(-d, -7)), b = $derived(Math.min(7, 36 - d, f / -inc));
  const muda = (v: number) => (d = lim(Math.round(v), 0, 36));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Sempre a metade">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx="90" cy="60" r="28" class="corpo" /><path d="M 46 96 H 134 Q 154 98 154 120 V 236 Q 154 256 134 256 H 46 Q 26 256 26 236 V 120 Q 26 98 46 96 Z" class="corpo" />{#each PT as p, i (i)}<circle cx={p.x} cy={p.y} r="4.4" class="hg" class:fora={i >= n} />{/each}<text x="90" y="284" text-anchor="middle" class="rot-b">resta {(f * 100).toFixed(f < 0.1 ? 1 : 0).replace('.', ',')}%</text>
    <path d={`M ${X(0)} 44 V 236 H 348`} class="eixo" /><polyline points={curva} class="curva-e" />{#each [0, 6, 12, 18, 24, 30, 36] as t (t)}<path d={`M ${X(t)} 236 V ${t <= d && t ? Y(resta(t, M)) : 241}`} class={t <= d && t ? 'guia-c' : 'eixo'} /><text x={X(t)} y="254" text-anchor="middle" class="rot">{t}</text>{/each}<text x="346" y="274" text-anchor="end" class="rot">dias</text>
    <path d={`M ${X(d + a)} ${Y(f + inc * a)} L ${X(d + b)} ${Y(f + inc * b)}`} class="tan" /><circle cx={X(d)} cy={Y(f)} r="10" class="alca" />
    <Alca x={X(d)} y={Y(f)} w={50} h={56} rotulo="Dias" min={0} max={36} valor={d} texto={`dia ${d}, restam ${Math.round(f * 100)}%`} cursor="ew-resize" aomover={(p) => muda(((p.x - 188) / 156) * 36)} aoseta={(k) => muda(d + k)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if d === 0}Metade do mercúrio sai em 6 dias. Em 12 dias sai tudo? Aposte e arraste o ponto.
    {:else if d === 6}Dia 6: metade. Agora a outra metade também leva 6 dias?
    {:else if d === 12}Dia 12: sobrou um quarto, não zero. A cada 6 dias sai metade do que ainda resta.
    {:else if d >= 30}Dia {d}: ainda há {(f * 100).toFixed(1).replace('.', ',')}%. A reta amarela quase deitou: pouco mercúrio, saída lenta.
    {:else}Dia {d}. A reta amarela mostra a velocidade neste instante. Ela deita à medida que resta menos.{/if}
  </p>
</section>

<style>
  .corpo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .hg { fill: var(--erro); transition: opacity 0.2s; } .hg.fora { opacity: 0.1; } .tan { stroke: var(--aviso); stroke-width: 3.4; stroke-linecap: round; }
</style>
