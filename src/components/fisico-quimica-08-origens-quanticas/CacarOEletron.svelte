<script lang="ts">
  // Cena 4: pôr um detector sobre a onda e medir 300 vezes; o que conta é o quadrado de ψ, não o sinal.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { prob, psi, sortear } from '../../lib/fisico-quimica-08-origens-quanticas';
  let { descricao }: { descricao: string } = $props();
  const W = 0.16, TOT = 300, gx = (x: number) => 24 + x * 312;
  let c = $state(0.52), n = $state(0), indo = $state(false), semente = $state(7), tent = $state(0);
  const med = $derived(sortear(TOT, semente)), vistos = $derived(med.slice(0, Math.floor(n))), dentro = $derived(vistos.filter((x) => Math.abs(x - c) < W / 2).length), p = $derived(prob(c - W / 2, c + W / 2));
  $effect(() => { if (indo) return animar((dt) => { n = Math.min(TOT, n + dt * 170); if (n >= TOT) indo = false; }); });
  const medir = () => { semente += 11; tent++; if (semMovimento()) n = TOT; else { n = 0; indo = true; } };
  const curva = Array.from({ length: 105 }, (_, i) => i / 104), onda = curva.map((x) => `${gx(x)},${84 - psi(x) * 56}`).join(' '), quad = curva.map((x) => `${gx(x)},${84 - psi(x) ** 2 * 56}`).join(' ');
  // cada medida empilha na sua coluna
  const pilha = $derived.by(() => { const h: number[] = Array(52).fill(0); return vistos.map((x) => { const k = Math.min(51, Math.floor(x * 52)); return { x: gx((k + 0.5) / 52), y: 268 - h[k]++ * 3.9 }; }); });
  const muda = (v: number) => { c = lim(v, W / 2, 1 - W / 2); n = 0; indo = false; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Caçar o elétron">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <rect x={gx(c - W / 2)} y="16" width={W * 312} height="256" class="janela" />
    <path d="M 24 84 H 336 M 24 272 H 336" class="eixo" /><polyline points={onda} class="curva-e" />{#if tent > 0 && !indo}<polyline points={quad} class="quad" /><text x="334" y="20" text-anchor="end" class="rot">tracejado: ψ²</text>{/if}<text x="24" y="20" class="rot-b">ψ</text><text x="334" y="104" text-anchor="end" class="rot">posição</text>
    {#each pilha as q, i (i)}<circle cx={q.x} cy={q.y} r="2.3" class="med" class:in={Math.abs((q.x - 24) / 312 - c) < W / 2 + 0.004} />{/each}
    <text x="24" y="122" class="rot">onde o elétron apareceu</text>
    <rect x={gx(c) - 22} y="284" width="44" height="22" rx="11" class="pega" /><path d={`M ${gx(c) - 8} 295 h 16 m -4 -4 l 4 4 l -4 4 M ${gx(c) - 4} 291 l -4 4 l 4 4`} class="setas" />
    <Alca x={gx(c)} y={290} w={56} h={46} rotulo="Detector" min={8} max={92} valor={Math.round(c * 100)} texto={`centro em ${Math.round(c * 100)}% da largura`} cursor="ew-resize" aomover={(q) => muda((q.x - 24) / 312)} aoseta={(d) => muda(c + d * 0.03)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if indo}Medindo… {Math.floor(n)} de {TOT}.
    {:else if n >= TOT}O detector pegou {dentro} de {TOT}; ψ² prevê {Math.round(p * TOT)}. {p > 0.5 ? 'Bom lugar! Tente agora o vale, onde ψ é negativa.' : c > 0.55 && p > 0.15 ? 'ψ é negativa aqui, e mesmo assim ele aparece: o sinal some ao elevar ao quadrado.' : 'Procure um lugar melhor.'}
    {:else}Uma só medida é imprevisível. O detector está {c > 0.24 && c < 0.42 ? 'no morro' : c > 0.6 && c < 0.8 ? 'no vale' : 'fora do morro e do vale'}, a {Math.round(c * 100)}% da largura. Leve-o aonde você acha que o elétron mais aparece e meça {TOT} vezes.{/if}
  </p>
  <button type="button" class="recomecar" onclick={medir} disabled={indo}>Medir {TOT} vezes</button>
</section>

<style>
  .janela { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 1.4; } .quad { fill: none; stroke: var(--erro); stroke-width: 2; stroke-dasharray: 5 4; } .med { fill: var(--texto-secundario); } .med.in { fill: var(--destaque); } .pega { fill: var(--destaque); } .setas { fill: none; stroke: var(--superficie); stroke-width: 2; }
</style>
