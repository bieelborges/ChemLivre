<script lang="ts">
  // Cena 6: o par do N entra ou não na conta? Depois, um H⁺ tenta pegá-lo.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { classe, contarN } from '../../lib/organica-07-aromaticidade';
  let { descricao }: { descricao: string } = $props();

  type A = 'piridina' | 'pirrol';
  let dentro = $state<Record<A, boolean>>({ piridina: false, pirrol: false }), h = $state<A | null>(null), aviso = $state('');
  const AN: { id: A; x: number; n: number }[] = [{ id: 'piridina', x: 92, n: 6 }, { id: 'pirrol', x: 268, n: 5 }];
  const Y = 128, R = 50;
  const v = (a: (typeof AN)[number], k: number, r = R) => { const t = (2 * Math.PI * k) / a.n + Math.PI / 2; return { x: a.x + r * Math.cos(t), y: Y + r * Math.sin(t) }; }; // k = 0: N, embaixo
  const pt = (a: (typeof AN)[number]) => Array.from({ length: a.n }, (_, k) => { const p = v(a, k); return `${p.x},${p.y}`; }).join(' ');
  const DUP = { piridina: [0, 2, 4], pirrol: [1, 3] } as Record<A, number[]>;
  const total = (a: A) => contarN(a, dentro[a]);
  const ok = $derived(total('piridina') === 6 && total('pirrol') === 6);
  const mover = (a: A) => { dentro = { ...dentro, [a]: !dentro[a] }; h = null; aviso = ''; };
  function proton(a: string) {
    if (!ok) { aviso = 'Antes, acerte a conta dos dois anéis: 6 elétrons π em cada um.'; return; }
    if (a === 'piridina') { h = 'piridina'; aviso = ''; } else aviso = 'O par do pirrol já trabalha no anel. Se o H⁺ o levasse, sobrariam 4 elétrons e a aromaticidade acabaria. Tente a piridina.';
  }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O par do nitrogênio">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    {#each AN as a (a.id)}{@const N = v(a, 0)}
      <polygon points={pt(a)} class="anel" class:bom={classe(total(a.id)) === 'aromático'} />
      {#each DUP[a.id] as k (k)}{@const p = v(a, k, R - 9)}{@const q = v(a, k + 1, R - 9)}<line x1={p.x} y1={p.y} x2={q.x} y2={q.y} class="lig" />{/each}
      {#if a.id === 'pirrol'}<line x1={N.x} y1={N.y} x2={N.x + 24} y2={N.y + 18} class="lig" /><circle cx={N.x + 30} cy={N.y + 22} r="9" class="hh" /><text x={N.x + 30} y={N.y + 26} text-anchor="middle" class="bola-t">H</text>{/if}
      {#if h === a.id}<line x1={N.x} y1={N.y} x2={N.x} y2={N.y + 34} class="lig" /><circle cx={N.x} cy={N.y + 38} r="11" class="prot" /><text x={N.x} y={N.y + 42} text-anchor="middle" class="bola-t">H</text>{/if}
      <circle cx={N.x} cy={N.y} r="14" class="nit" /><text x={N.x} y={N.y + 5} text-anchor="middle" class="bola-t claro">N{h === a.id ? '⁺' : ''}</text>
      <text x={a.x} y="30" text-anchor="middle" class="rot-b">{a.id}</text><text x={a.x} y="50" text-anchor="middle" class="rot">{total(a.id)} elétrons π: {classe(total(a.id))}</text>
      {#if h !== a.id}<Peca casa={dentro[a.id] ? { x: a.x, y: Y } : { x: N.x, y: N.y + 34 }} raio={40} alvos={[dentro[a.id] ? { id: 'f', x: N.x, y: N.y + 34, nome: 'fora do anel' } : { id: 'd', x: a.x, y: Y, nome: 'dentro do anel' }]} rotulo={`Par de elétrons do nitrogênio, ${a.id}`} aoencaixar={() => mover(a.id)}><ellipse rx="17" ry="12" class="par-e" /><circle cx="-5" r="3" class="pt" /><circle cx="5" r="3" class="pt" /></Peca>{/if}
    {/each}
    <Peca casa={{ x: 180, y: 262 }} raio={56} alvos={[{ id: 'piridina', x: 92, y: 212, nome: 'nitrogênio da piridina' }, { id: 'pirrol', x: 268, y: 212, nome: 'nitrogênio do pirrol' }]} rotulo="Próton" aoencaixar={proton}><circle r="16" class="prot" /><text y="5" text-anchor="middle" class="bola-t">H⁺</text></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if h}A piridina prendeu o H⁺ com o par que sobrava, e o anel continua com 6. Por isso ela é base e o pirrol, quase não.
    {:else if ok}Seis e seis: os dois são aromáticos, com o par em papéis diferentes. Leve o H⁺ a um dos nitrogênios.
    {:else if total('piridina') === 8}Na piridina, as três duplas já somam 6. Com o par, seriam 8. Puxe-o para fora.
    {:else}Cada dupla dá 2 elétrons ao anel. Conte: em qual dos dois o par do N precisa entrar para dar 6? Arraste o par.{/if}
  </p>
</section>

<style>
  .anel { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .bom { fill: var(--acidos-suave); } .nit { fill: var(--destaque); } .claro { fill: var(--superficie); } .hh { fill: var(--superficie); stroke: var(--texto); }
  .prot { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.8; } .par-e { fill: var(--quimiometria-suave); stroke: var(--quimiometria); stroke-width: 1.8; } .pt { fill: var(--texto); }
</style>
