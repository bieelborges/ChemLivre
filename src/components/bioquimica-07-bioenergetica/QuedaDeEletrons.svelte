<script lang="ts">
  // Cena 6: levar dois elétrons do NADH ao oxigênio; direto dá um clarão, em degraus a energia sai em porções.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados, queda } from '../../lib/bioquimica-07-bioenergetica';
  let { descricao }: { descricao: string } = $props();
  const X: Record<string, number> = { nad: 62, lac: 188, uq: 96, cit: 196, o2: 150 }, yy = (E: number) => 38 + ((E + 0.32) / 1.136) * 232;
  const T = dados.redox.itens.map((r) => ({ ...r, x: X[r.id], y: yy(r.E) }));
  let em = $state('nad'), partes = $state<number[]>([]), sobe = $state(''), direto = $state(false);
  const at = $derived(T.find((t) => t.id === em)!), total = $derived(partes.reduce((s, x) => s + x, 0)), maior = $derived(Math.max(0, ...partes));
  function vai(id: string) {
    const a = T.find((t) => t.id === id)!, d = -queda(at.E, a.E);
    if (d < 0) { sobe = id; return; }
    sobe = ''; if (em === 'nad' && id === 'o2') direto = true; partes = [...partes, d]; em = id;
  }
  const blocos = $derived(partes.map((d, i) => ({ d, y: 38 + (partes.slice(0, i).reduce((s, x) => s + x, 0) / 219.2) * 232, h: (d / 219.2) * 232 })));
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="A queda dos elétrons">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    {#each T as t (t.id)}<rect x={t.x - 50} y={t.y + 14} width="100" height="7" rx="3" class="deg" class:fim={t.id === 'o2'} /><text x={t.x} y={t.y + 36} text-anchor="middle" class="rot-b">{t.sigla}</text>{#if em !== t.id}<circle cx={t.x - 30} cy={t.y} r="9" class="vaga" />{/if}<text x={t.x + 50} y={t.y + 8} text-anchor="end" class="rot">{t.E < 0 ? '−' : '+'}{Math.abs(t.E).toFixed(3).replace('.', ',')}</text>{/each}
    <!-- energia que saiu -->
    <rect x="286" y="38" width="44" height="232" rx="4" class="tubo" />{#each blocos as b, i (i)}<rect x="286" y={b.y} width="44" height={b.h} class="bloco-e" class:clarao={b.d > 150} />{#if b.h > 18}<text x="308" y={b.y + b.h / 2 + 5} text-anchor="middle" class="num">{Math.round(b.d)}</text>{/if}{/each}<text x="308" y="26" text-anchor="middle" class="rot">energia, kJ</text><text x="308" y="292" text-anchor="middle" class="rot-b">{Math.round(total)}</text>
    {#if em === 'o2' && direto && partes.length === 1}<path d={[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = (k * Math.PI) / 4; return `M ${120 + 20 * Math.cos(a)} ${at.y + 20 * Math.sin(a)} L ${120 + 34 * Math.cos(a)} ${at.y + 34 * Math.sin(a)}`; }).join(' ')} class="luz" />{/if}
    {#if em !== 'o2'}<Peca casa={{ x: at.x - 30, y: at.y }} w={54} h={48} raio={42} alvos={T.filter((t) => t.id !== em).map((t) => ({ id: t.id, x: t.x - 30, y: t.y, nome: t.sigla }))} rotulo="Par de elétrons" mostrarLugares={false} aoencaixar={vai}><circle cx="-7" r="8" class="ele" /><circle cx="8" r="8" class="ele" /></Peca>{:else}<circle cx={at.x - 37} cy={at.y} r="8" class="ele" /><circle cx={at.x - 22} cy={at.y} r="8" class="ele" />{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if sobe}Os elétrons não sobem sozinhos: {T.find((t) => t.id === sobe)?.sigla} os segura com menos força. Desça.
    {:else if em === 'o2' && partes.length === 1}Um tombo só: 219 kJ/mol de uma vez, quase tudo em calor. Recomece e use os degraus.
    {:else if em === 'o2'}O total é o mesmo, 219, mas a maior porção foi {Math.round(maior)}. Porções pequenas cabem em máquinas; na mitocôndria, elas bombeiam prótons.
    {:else if em === 'lac'}O piruvato aceitou os elétrons e virou lactato: a saída do músculo quando falta oxigênio. Ainda dá para descer muito.
    {:else if partes.length}Os elétrons estão com {at.sigla === 'ubiquinona' ? 'a ubiquinona' : 'o citocromo c'}. Já saíram {Math.round(total)} kJ/mol.
    {:else}Quanto mais embaixo, maior a força para segurar elétrons. Leve o par do NADH ao O₂. De uma vez ou por degraus?{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { em = 'nad'; partes = []; sobe = ''; direto = false; }}>Recomeçar</button>
</section>

<style>
  .deg { fill: var(--redox); } .deg.fim { fill: var(--erro); } .vaga { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; stroke-dasharray: 4 4; } .ele { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1.4; } .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .bloco-e { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.8; } .bloco-e.clarao { fill: var(--erro-suave); stroke: var(--erro); } .num { fill: var(--texto); font-size: 13px; font-weight: 700; } .luz { stroke: var(--erro); stroke-width: 3; stroke-linecap: round; }
</style>
