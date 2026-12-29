<script lang="ts">
  // Cena 4: o dieno só reage com as duas pontas do mesmo lado; o dienófilo guarda sua geometria no anel.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();

  type G = 'cis' | 'trans';
  let ang = $state(180), prod = $state<G | null>(null), aviso = $state(''), feitos = $state<G[]>([]);
  const L = 44, C2 = { x: 158, y: 92 }, C3 = { x: 202, y: 92 }, C1 = { x: 136, y: 130 };
  // C4 gira em torno da ligação C2–C3: 0 = s-cis (para baixo), 180 = s-trans (para cima); a projeção encolhe no meio
  const C4 = $derived({ x: 202 + 22, y: 92 + 38 * Math.cos((ang * Math.PI) / 180) });
  const cis = $derived(ang < 25);
  function encostar(g: string) {
    if (!cis) { aviso = 'As pontas do dieno estão longe demais: o dienófilo só alcança uma. Gire o dieno antes.'; return; }
    aviso = ''; ang = 0; prod = g as G; if (!feitos.includes(g as G)) feitos = [...feitos, g as G];
  }
  const deNovo = () => { prod = null; aviso = ''; };
</script>

{#snippet dienofilo(g: G)}<line x1="-18" x2="18" y1="-3" y2="-3" class="lig" /><line x1="-18" x2="18" y1="3" y2="3" class="lig" /><line x1="-18" y1="0" x2="-32" y2="22" class="lig" /><line x1="18" y1="0" x2="32" y2={g === 'cis' ? 22 : -22} class="lig" /><circle cx="-34" cy="26" r="11" class="gr" /><circle cx="34" cy={g === 'cis' ? 26 : -26} r="11" class="gr" /><text x="-34" y="30" text-anchor="middle" class="bola-t">R</text><text x="34" y={(g === 'cis' ? 26 : -26) + 4} text-anchor="middle" class="bola-t">R</text>{/snippet}

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Girar o dieno">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    {#if !prod}
      <line x1={C2.x} y1={C2.y} x2={C3.x} y2={C3.y} class="lig" />
      {#each [{ a: C2, b: C1 }, { a: C3, b: C4 }] as s, k (k)}{@const dx = s.b.x - s.a.x}{@const dy = s.b.y - s.a.y}{@const l = Math.hypot(dx, dy)}{#each [-3, 3] as o (o)}<line x1={s.a.x - (dy / l) * o} y1={s.a.y + (dx / l) * o} x2={s.b.x - (dy / l) * o} y2={s.b.y + (dx / l) * o} class="lig" />{/each}{/each}
      {#each [[C1, 1], [C2, 2], [C3, 3], [C4, 4]] as [p, i] (i)}{@const q = p as { x: number; y: number }}<circle cx={q.x} cy={q.y} r="10" class:ponta={i === 1 || i === 4} class="carb" /><text x={q.x} y={q.y + 4} text-anchor="middle" class="bola-t" class:claro={i === 2 || i === 3}>{i}</text>{/each}
      <path d="M 252 60 A 36 40 0 0 1 252 124" class="gira" /><path d="M 246 64 l 5 -6 l 5 6 M 246 120 l 5 6 l 5 -6" class="gira" />
      <text x="180" y="24" text-anchor="middle" class="rot-b">{cis ? 'dieno s-cis' : ang > 155 ? 'dieno s-trans' : 'girando…'}</text>
      <Alca x={C4.x} y={C4.y} rotulo="Ponta do dieno, carbono 4" min={0} max={180} valor={Math.round(ang)} texto={cis ? 's-cis' : `${Math.round(ang)} graus`} cursor="ns-resize" aomover={(p) => { ang = (Math.acos(lim((p.y - 92) / 38, -1, 1)) * 180) / Math.PI; aviso = ''; }} aoseta={(d) => { ang = lim(ang + d * 30, 0, 180); aviso = ''; }} />
      {#each ['cis', 'trans'] as g, k (g)}<Peca casa={{ x: k ? 270 : 90, y: 236 }} w={96} h={84} raio={64} alvos={[{ id: g, x: 180, y: 160, nome: 'entre as pontas do dieno' }]} rotulo={`Dienófilo ${g}`} aoencaixar={encostar}>{@render dienofilo(g as G)}</Peca><text x={k ? 270 : 90} y="300" text-anchor="middle" class="rot">R do {k ? 'lado oposto (trans)' : 'mesmo lado (cis)'}</text>{/each}
    {:else}
      <!-- ciclo-hexeno: dupla nova entre C2 e C3 -->
      <path d="M 154 84 H 206 L 232 129 L 206 174 H 154 L 128 129 Z" class="lig" /><line x1="158" x2="202" y1="92" y2="92" class="lig" />
      <path d="M 128 129 L 154 174 M 232 129 L 206 174" class="nova" />
      <path d="M 154 174 l -26 34 l 12 6 Z" class="cunha" /><circle cx="130" cy="220" r="12" class="gr" /><text x="130" y="224" text-anchor="middle" class="bola-t">R</text>
      {#if prod === 'cis'}<path d="M 206 174 l 26 34 l -12 6 Z" class="cunha" />{:else}<path d="M 206 174 L 226 211" class="traco" />{/if}<circle cx="230" cy="220" r="12" class="gr" /><text x="230" y="224" text-anchor="middle" class="bola-t">R</text>
      <text x="180" y="24" text-anchor="middle" class="rot-b">ciclo-hexeno {prod}</text><text x="180" y="62" text-anchor="middle" class="rot">dupla nova</text><text x="250" y="160" class="rot">ligações novas</text>
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if prod}{prod === 'cis' ? 'Os dois R ficaram do mesmo lado do anel (duas cunhas).' : 'Um R ficou para a frente e o outro, para trás.'} As duas ligações se formam de uma vez, sem tempo para girar. {feitos.length < 2 ? 'Volte e use o outro dienófilo.' : 'O que entra cis sai cis; o que entra trans sai trans.'}
    {:else if cis}As pontas 1 e 4 estão do mesmo lado. Escolha um dienófilo e encoste-o nelas. Os R ficarão do mesmo lado no produto?
    {:else}O dieno prefere ficar esticado (<em>s-trans</em>). Puxe o carbono 4 para baixo até a ponta ficar do lado do carbono 1.{/if}
  </p>
  {#if prod}<button type="button" class="recomecar" onclick={deNovo}>Voltar aos reagentes</button>{/if}
</section>

<style>
  .carb { fill: var(--texto-secundario); } .ponta { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; } .claro { fill: var(--superficie); } .gr { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.6; }
  .gira { fill: none; stroke: var(--destaque); stroke-width: 2; } .nova { stroke: var(--destaque); stroke-width: 5; stroke-linecap: round; }
</style>
