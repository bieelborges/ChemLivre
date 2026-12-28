<script lang="ts">
  // ============================================================
  // FitaGlicina.svelte — a fita de papel entre os dois eletrodos, vista de cima. O aluno ARRASTA a mancha
  // para onde acha que ela vai (ou usa as setas) e liga a fonte; a mancha volta à origem e anda pelo modelo.
  // ============================================================
  import type { Migracao } from '../../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { paraOndeAnda, posicaoNaFita } from '../../../lab/modelos/titulacao-glicina';
  interface Props { pH: number; previsao: Migracao | null; feita: Migracao | null; aoPrever: (m: Migracao) => void }
  let { pH, previsao, feita, aoPrever }: Props = $props();

  const POS: Record<Migracao, number> = { catodo: -1, parado: 0, anodo: 1 };
  const NOME: Record<Migracao, string> = { catodo: 'para o eletrodo negativo', parado: 'fica na origem', anodo: 'para o eletrodo positivo' };
  const X = (p: number) => 160 + p * 92;
  let svg: SVGSVGElement;
  let arrasto = $state<number | null>(null); // −1…1 enquanto o dedo está na mancha
  const mostrada = $derived(feita ? posicaoNaFita(pH) : (arrasto ?? (previsao ? POS[previsao] : 0)));
  const perto = (p: number): Migracao => (p < -0.35 ? 'catodo' : p > 0.35 ? 'anodo' : 'parado');
  const ler = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    return Math.max(-1, Math.min(1, (((e.clientX - r.left) / r.width) * 320 - 160) / 92));
  };
  function tecla(e: KeyboardEvent) {
    if (feita) return;
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const agora = previsao ? POS[previsao] : 0;
    const novo = Math.max(-1, Math.min(1, agora + d));
    aoPrever(novo < 0 ? 'catodo' : novo > 0 ? 'anodo' : 'parado');
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<svg bind:this={svg} viewBox="0 0 320 92" role="slider" tabindex={feita ? -1 : 0} aria-label={`Mancha de glicina na fita, em pH ${pH}`}
  aria-valuemin="-1" aria-valuemax="1" aria-valuenow={previsao ? POS[previsao] : 0} aria-valuetext={feita ? NOME[paraOndeAnda(pH)] : previsao ? NOME[previsao] : 'na origem, sem previsão'} aria-disabled={!!feita}
  onkeydown={tecla}
  onpointerdown={(e) => { if (feita) return; svg.setPointerCapture(e.pointerId); arrasto = ler(e); }}
  onpointermove={(e) => { if (arrasto !== null) arrasto = ler(e); }}
  onpointerup={() => { if (arrasto !== null) { aoPrever(perto(arrasto)); arrasto = null; } }}
  onpointercancel={() => (arrasto = null)}>
  <rect class="eletrodo neg" x="4" y="14" width="34" height="50" rx="6" />
  <rect class="eletrodo pos" x="282" y="14" width="34" height="50" rx="6" />
  <text class="sinal" x="21" y="47" text-anchor="middle">−</text>
  <text class="sinal" x="299" y="47" text-anchor="middle">+</text>
  <rect class="papel" x="38" y="20" width="244" height="38" />
  <line class="origem" x1="160" y1="22" x2="160" y2="56" />
  {#each [-1, 0, 1] as p}<circle class="vaga" cx={X(p)} cy="39" r="14" />{/each}
  {#if feita}<circle class="prevista" cx={X(POS[feita])} cy="39" r="14" />{/if}
  <circle class="mancha" class:solta={arrasto === null} style={`transform: translateX(${X(mostrada) - 160}px)`} cx="160" cy="39" r="11" />
  <text class="marca" x="21" y="80" text-anchor="middle">cátodo</text>
  <text class="marca" x="160" y="80" text-anchor="middle">{feita ? 'anel: sua previsão' : 'arraste a mancha'}</text>
  <text class="marca" x="299" y="80" text-anchor="middle">ânodo</text>
</svg>

<style>
  svg { display: block; width: 100%; min-width: 17rem; height: auto; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; border-radius: var(--raio-sm); }
  svg[aria-disabled='true'] { cursor: default; }
  svg:focus-visible { outline: var(--contorno-foco) solid var(--destaque); }
  .eletrodo.neg { fill: var(--texto); }
  .eletrodo.pos { fill: var(--erro); }
  .sinal { fill: var(--superficie); font-size: 24px; font-weight: 700; }
  .papel { fill: var(--fundo); stroke: var(--borda); }
  .origem { stroke: var(--texto-secundario); stroke-dasharray: 3 3; }
  .vaga { fill: none; stroke: var(--borda); stroke-dasharray: 2 3; }
  .prevista { fill: none; stroke: var(--texto); stroke-width: 2; }
  .mancha { fill: var(--destaque); }
  .mancha.solta { transition: transform 1.6s ease-in-out; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-texto); font-size: 11px; }
  @media (prefers-reduced-motion: reduce) { .mancha.solta { transition: none; } }
</style>
