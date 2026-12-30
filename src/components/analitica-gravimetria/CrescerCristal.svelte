<script lang="ts">
  // Cena 1 (âncora): esquente ou esfrie, dilua, escolha como juntar o reagente; depois passe tudo pelo filtro.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import ContaGotas from '../figura-viva/ContaGotas.svelte';
  import { correr } from '../figura-viva/animar';
  import { num as fmt } from '../figura-viva/num';
  import { sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  import { NIVEIS_Q, NIVEIS_S, particulasDoDesenho, ssrDoExperimento } from '../../lib/analitica-gravimetria';
  let { descricao }: { descricao: string } = $props();
  const LUG = [{ id: 'fria', x: 70, n: 'gelo' }, { id: 'ambiente', x: 200, n: 'bancada' }, { id: 'quente', x: 330, n: 'chapa quente' }];
  let s = $state('ambiente'), q = $state(2), modo = $state<string | null>(null), t = $state(0), hist = $state<{ r: string }[]>([]);
  const L = $derived(LUG.find((l) => l.id === s)!), ex = $derived(modo ? ssrDoExperimento(NIVEIS_Q[q]!.id, s, modo) : null), d = $derived(ex ? particulasDoDesenho(ex.ssr) : null), pronto = $derived(t >= 1), passa = $derived(!!d && d.raio < 4);
  $effect(() => { if (modo && t < 1) return correr((dt) => { t = Math.min(1, t + dt * 0.5); if (t >= 1 && ex) hist = [...hist, { r: ex.regime }].slice(-4); }); });
  const agua = $derived([150, 138, 126][2 - q]!), larg = 62;
  function por(id: string) { if (!modo) { modo = id; t = 0; } }
  const NOME: Record<string, string> = { jato: 'jato', gotejamento: 'gotas', homogenea: 'ureia' };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Crescer cristal ou fazer coloide">
  <svg viewBox="0 0 400 384" class="cena-svg" role="group" aria-label={descricao}>
    <!-- lugares -->
    <path d="M 22 206 Q 22 196 34 196 H 106 Q 118 196 118 206 V 224 H 22 Z" class="gelo" />{#each [30, 52, 74, 96] as x, i (x)}<rect {x} y={200 + (i % 2) * 5} width="15" height="13" rx="2" class="cubo" />{/each}<path d="M 148 204 H 252" class="banc" /><path d="M 280 200 H 380 V 224 H 280 Z" class="chapa" /><path d="M 290 200 H 370" class="quente" /><circle cx="368" cy="213" r="4" class="led" />
    {#each LUG as l (l.id)}<text x={l.x} y="242" text-anchor="middle" class="rot">{l.n}</text>{/each}
    <!-- béquer -->
    <path d={`M ${L.x - 45} ${agua} H ${L.x + 45} V 188 Q ${L.x + 45} 196 ${L.x + 37} 196 H ${L.x - 37} Q ${L.x - 45} 196 ${L.x - 45} 188 Z`} class="liq" style={`opacity:${0.3 + q * 0.25}`} /><path d={`M ${L.x - 46} 96 V 188 Q ${L.x - 46} 197 ${L.x - 37} 197 H ${L.x + 37} Q ${L.x + 46} 197 ${L.x + 46} 188 V 96`} class="vidro-c" />
    {#if d}{#each Array(Math.min(80, d.n)) as _, i (i)}{@const r = d.raio * Math.min(1, t * 1.2)}{@const x = L.x + (sorte(i, 1) - 0.5) * (84 - 2 * d.raio)}{@const y = passa ? agua + 5 + sorte(i, 2) * (186 - agua) : Math.min(194 - r, agua + 4 + t * (150 + sorte(i, 4) * 40) - (i % 3) * r * 1.3)}{#if passa}<circle cx={x} cy={y} r={Math.max(1.4, r * 0.8)} class="cr" />{:else}<path d={`M ${x} ${y - r} L ${x + r} ${y} L ${x} ${y + r} L ${x - r} ${y} Z`} class="cr" />{/if}{/each}{/if}
    {#if modo === 'jato' && t < 0.5}<path d={`M ${L.x} 60 V ${agua}`} class="jato" />{:else if modo === 'gotejamento' && t < 1}<circle cx={L.x} cy={70 + ((t * 9) % 1) * (agua - 70)} r="4" class="gota" />{/if}
    <!-- filtro -->
    {#if pronto && d}<g><path d="M 158 262 L 194 306 V 322 M 242 262 L 206 306 V 322" class="vidro-c" /><path d="M 164 266 L 200 308 L 236 266" class="papel" />{#each Array(passa ? 22 : 6) as _, i (i)}{#if passa}<circle cx={172 + sorte(i, 6) * 56} cy={i % 2 ? 340 + sorte(i, 7) * 30 : 270 + sorte(i, 8) * 12} r="1.800" class="cr" />{:else}<path d={`M ${184 + (i % 3) * 16} ${274 + Math.floor(i / 3) * 14} l 6 6 l -6 6 l -6 -6 Z`} class="cr" />{/if}{/each}<path d="M 164 330 V 372 Q 164 378 170 378 H 230 Q 236 378 236 372 V 330" class="vidro-c" /><rect x="165" y="344" width="70" height="33" class={passa ? 'liq turvo' : 'liq'} /><text x="248" y="364" class="rot-b">{passa ? 'filtrado turvo' : 'filtrado límpido'}</text></g>{/if}
    <!-- ferramentas -->
    {#if !modo}{#each [{ id: 'jato', x: 46 }, { id: 'gotejamento', x: 124 }, { id: 'homogenea', x: 202 }] as f (f.id)}<text x={f.x} y="354" text-anchor="middle" class="rot-b">{NOME[f.id]}</text><Peca casa={{ x: f.x, y: 306 }} alvos={[{ id: f.id, x: L.x, y: 120, nome: 'béquer' }]} raio={76} h={64} rotulo={`Reagente em ${NOME[f.id]}`} mostrarLugares={false} aoencaixar={por}>{#snippet children()}{#if f.id === 'gotejamento'}<ContaGotas cor="var(--solidos-suave)" />{:else if f.id === 'jato'}<path d="M -20 -20 L -16 24 H 16 L 20 -20 Z" class="fr" /><path d="M -18 0 L -16 23 H 16 L 18 0 Z" class="reag" />{:else}<path d="M -20 -10 Q -20 -16 -9 -18 V -26 H 9 V -18 Q 20 -16 20 -10 V 26 H -20 Z" class="fr" /><path d="M -18 10 Q 0 0 18 10 V 25 H -18 Z" class="ure" />{/if}{/snippet}</Peca>{/each}
      {#if q > 0}<text x="286" y="354" text-anchor="middle" class="rot-b">água</text><Peca casa={{ x: 286, y: 306 }} alvos={[{ id: 'a', x: L.x, y: 120, nome: 'béquer' }]} raio={76} rotulo="Água para diluir" mostrarLugares={false} aoencaixar={() => q--}>{#snippet children()}<path d="M 0 -24 C 9 -8 17 -1 17 9 A 17 17 0 1 1 -17 9 C -17 -1 -9 -8 0 -24 Z" class="ag" />{/snippet}</Peca>{/if}
      <Peca casa={{ x: L.x, y: 78 }} alvos={LUG.filter((l) => l.id !== s).map((l) => ({ id: l.id, x: l.x, y: 78, nome: l.n }))} raio={60} rotulo="Mudar o béquer de lugar" aoencaixar={(id) => (s = id)}>{#snippet children()}<path d="M -14 0 H 14 M -8 -6 L -15 0 L -8 6 M 8 -6 L 15 0 L 8 6" class="mover" />{/snippet}</Peca>{/if}
    {#each hist as h, i (i)}<path d={h.r === 'coloidal' ? `M ${330 + (i % 2) * 34} ${286 + Math.floor(i / 2) * 30} h 1 m 6 4 h 1 m -14 4 h 1 m 9 5 h 1` : `M ${331 + (i % 2) * 34} ${282 + Math.floor(i / 2) * 30} l 9 9 l -9 9 l -9 -9 Z`} class={h.r === 'coloidal' ? 'mini po' : 'mini'} />{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !modo}Solução {NIVEIS_Q[q]!.rotulo}, {NIVEIS_S.find((n) => n.id === s)!.rotulo}. Mude o béquer de lugar, dilua se quiser e junte o reagente.
    {:else if !pronto}{modo === 'jato' ? 'Todo o excesso chega de uma vez.' : modo === 'homogenea' ? 'O reagente nasce em toda a solução.' : 'Gota a gota, com agitação.'}
    {:else}{passa ? 'Muitos núcleos, nenhum cresceu: o coloide passa pelo papel.' : d!.raio > 7 ? 'Poucos cristais grandes: o papel segura todos.' : 'Cristais médios: o papel segura, mas devagar.'} Sobresaturação (escala de desenho): {fmt(ex!.ssr, ex!.ssr < 10 ? 1 : 0)}.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { modo = null; t = 0; q = 2; }}>{modo ? 'Outra solução' : 'Recomeçar'}</button>
</section>

<style>.gelo { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.6; } .cubo { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.2; } .banc { stroke: var(--texto-secundario); stroke-width: 6; } .chapa { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 1.8; } .quente { stroke: var(--erro); stroke-width: 5; } .led { fill: var(--erro); } .liq { fill: var(--destaque-suave); } .turvo { fill: var(--solidos-suave); } .cr { fill: var(--solidos); stroke: var(--superficie); stroke-width: 0.6; } .jato { stroke: var(--solidos); stroke-width: 7; } .gota { fill: var(--solidos); } .papel { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .fr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; } .reag, .ure { fill: var(--solidos-suave); } .ure { fill: var(--borda); } .ag { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; } .mover { fill: none; stroke: var(--destaque); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; } .mini { fill: var(--solidos); stroke: var(--solidos); stroke-width: 1; } .po { stroke-width: 3; stroke-linecap: round; }</style>
