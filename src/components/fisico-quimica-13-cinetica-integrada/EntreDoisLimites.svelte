<script lang="ts">
  // Cena 5: H₂ + O₂ quente: radicais se multiplicam ou somem, conforme a pressão. Achar a faixa explosiva.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { explode, saldo } from '../../lib/fisico-quimica-13-cinetica-integrada';
  let { descricao }: { descricao: string } = $props();
  let g = $state(0), n = $state(0), t = $state(-1), test = $state<{ g: number; e: boolean }[]>([]);
  const p = $derived(10 ** g), Y = (v: number) => 268 - v * 118, corre = $derived(t >= 0), u = $derived(test[test.length - 1]);
  $effect(() => { if (t >= 0) return animar((dt) => { t += dt; n = lim(n * Math.exp(saldo(p) * 1.9 * dt), 0, 150); if (n >= 150 || n < 0.5 || t > 6) { const e = explode(p); if (!e) n = 0; test = [...test.filter((x) => Math.abs(x.g - g) > 0.04), { g, e }]; t = -1; } }); });
  const poe = (v: number) => { if (t >= 0) return; g = lim(Math.round(v * 10) / 10, 0, 2); n = 0; };
  const D = Array.from({ length: 150 }, (_, i) => { const a = i * 2.4, r = 8 + 88 * Math.sqrt(((i * 47) % 150) / 150); return { x: 122 + r * Math.cos(a), y: 140 + r * Math.sin(a) }; });
  const tem = $derived([test.some((x) => !x.e && x.g < 0.8), test.some((x) => x.e), test.some((x) => !x.e && x.g > 1.2)]);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Entre dois limites">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx="122" cy="140" r="110" class="vaso" class:boom={n >= 150} />{#if n >= 150}<path d={Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12, r = i % 2 ? 62 : 106; return `${i ? 'L' : 'M'} ${122 + r * Math.cos(a)} ${140 + r * Math.sin(a)}`; }).join(' ') + ' Z'} class="est" />{/if}
    {#each D.slice(0, Math.round(n)) as d, i (i)}<circle cx={d.x} cy={d.y} r="5" class="rad" />{/each}<text x="122" y="276" text-anchor="middle" class="rot-b">{Math.round(n)} {Math.round(n) === 1 ? 'radical' : 'radicais'}{n >= 150 ? ' e subindo' : ''}</text>
    <text x="300" y="20" text-anchor="middle" class="rot">pressão</text><path d="M 290 32 V 268" class="eixo" />{#each test as x (x.g)}<rect x="276" y={Y(x.g) - 5} width="28" height="10" rx="5" class={x.e ? 'ex' : 'ca'} />{/each}<circle cx="290" cy={Y(g)} r="13" class="pu" />
    <circle cx="252" cy="288" r="5" class="ca" /><text x="262" y="292" class="mini">calma</text><circle cx="304" cy="288" r="5" class="ex" /><text x="314" y="292" class="mini">explode</text>
    <Alca x={290} y={Y(g)} w={56} h={50} rotulo="Pressão" min={0} max={20} valor={Math.round(g * 10)} texto={`nível ${Math.round(g * 10)} de 20`} aomover={(q) => poe((268 - q.y) / 118)} aoseta={(d) => poe(g + d * 0.1)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if corre}{explode(p) ? 'Cada radical gera mais de um…' : 'Os radicais somem mais depressa do que nascem…'}
    {:else if tem[0] && tem[1] && tem[2]}Faixa achada: embaixo a parede apaga os radicais; no meio eles se ramificam livres; em cima, batidas com outra molécula os transformam em HO₂, pouco reativo.
    {:else if n >= 150}Explodiu: a ramificação venceu. Acharia o ponto calmo acima e abaixo daqui?
    {:else if u && Math.abs(u.g - g) < 0.05}Calma: {g < 0.8 ? 'com pouco gás, os radicais chegam à parede e se apagam.' : 'com tanto gás em volta, viram HO₂ antes de se ramificar.'} Tente outra pressão.
    {:else if g || test.length}Pressão no nível {Math.round(g * 10)} de 20. Solte a faísca.
    {:else}H₂ e O₂ a mais de 730 K. Mais pressão é sempre mais perigo? Escolha uma e solte seis radicais.{/if}
  </p>
  {#if !corre}<button type="button" class="recomecar" onclick={() => { n = 6; t = 0; }}>Soltar a faísca</button>{/if}
</section>

<style>
  .vaso { fill: var(--destaque); fill-opacity: 0.08; stroke: var(--texto); stroke-width: 3; } .vaso.boom { stroke: var(--erro); stroke-dasharray: 14 8; } .est { fill: var(--erro); fill-opacity: 0.25; } .rad { fill: var(--aviso); } .pu { fill: var(--destaque); } .ex { fill: var(--erro); } .ca { fill: var(--acidos); } .mini { font-size: 11px; fill: var(--texto-secundario); }
</style>
