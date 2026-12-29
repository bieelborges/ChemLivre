<script lang="ts">
  // Cena 6: juntar pedaços pelas pontas. Qualquer pedaço reage com qualquer outro de ponta complementar: crescimento em etapas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { junta, type U } from '../../lib/organica-11-acidos-carboxilicos-e-derivados';
  let { descricao }: { descricao: string } = $props();
  type F = { id: number; u: U[] };
  const INI: F[] = [['A'], ['D'], ['A'], ['D'], ['A'], ['D']].map((u, i) => ({ id: i, u: u as U[] }));
  let fs = $state<F[]>(INI), agua = $state(0), erro = $state(false);
  const W = 50, larg = (f: F) => f.u.length * W;
  // arruma os pedaços em linhas que cabem em 340
  const pos = $derived.by(() => { const o: Record<number, { x: number; y: number }> = {}; let linhas: F[][] = [[]], s = 0; for (const f of fs) { if (s + larg(f) + 24 > 350) { linhas.push([]); s = 0; } linhas[linhas.length - 1].push(f); s += larg(f) + 24; } linhas.forEach((l, k) => { const t = l.reduce((a, f) => a + larg(f) + 24, -24); let x = 180 - t / 2; for (const f of l) { o[f.id] = { x: x + larg(f) / 2, y: 84 + k * 74 }; x += larg(f) + 24; } }); return o; });
  function une(a: number, b: number) { const f = fs.find((q) => q.id === a)!, g = fs.find((q) => q.id === b)!, j = junta(f.u, g.u); if (!j) { erro = true; return; } erro = false; agua++; fs = fs.filter((q) => q.id !== a).map((q) => (q.id === b ? { id: b, u: j } : q)); }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O fio de náilon">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    <text x="12" y="22" class="rot">verde: diácido, 6 C</text><text x="348" y="22" text-anchor="end" class="rot">azul: diamina, 6 C</text>
    {#each fs as f (f.id)}{@const w = larg(f)}<Peca casa={pos[f.id]} w={w} h={50} raio={Math.max(44, w / 2 + 8)} mostrarLugares={false} alvos={fs.filter((g) => g.id !== f.id).map((g) => ({ id: String(g.id), ...pos[g.id], nome: `pedaço de ${g.u.length} ${g.u.length > 1 ? 'partes' : 'parte'}, ${g.u[0] === 'A' ? 'ácido' : 'amina'} na ponta` }))} rotulo={`Pedaço de ${f.u.length} ${f.u.length > 1 ? 'partes' : 'parte'}, pontas ${f.u[0] === 'A' ? 'ácido' : 'amina'} e ${f.u[f.u.length - 1] === 'A' ? 'ácido' : 'amina'}`} aoencaixar={(id) => une(f.id, +id)}>{#each f.u as u, i (i)}{@const x = -w / 2 + W * (i + 0.5)}{#if i}<path d={`M ${x - W / 2 - 5} 0 h 10`} class="am" />{/if}<rect x={x - 20} y="-14" width="40" height="28" rx="13" class={u} /><path d={`M ${x - 12} 3 l 5 -6 l 5 6 l 5 -6 l 5 6`} class="zig" />{#if i === 0}<circle cx={x - 20} cy="0" r="5" class={'pt ' + u} />{/if}{#if i === f.u.length - 1}<circle cx={x + 20} cy="0" r="5" class={'pt ' + u} />{/if}{/each}</Peca>{/each}
    {#each Array.from({ length: agua }) as _, i (i)}<path d="M 0 -9 Q 8 2 0 7 Q -8 2 0 -9 Z" class="got" transform={`translate(${22 + i * 20} 288)`} />{/each}<text x="348" y="294" text-anchor="end" class="rot-b">{agua} H₂O</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fs.length === 1}Um fio de seis partes, e {agua} águas a menos. As pontas ainda estão vivas: no náilon de verdade, isso segue por centenas de partes.
    {:else if erro}Pontas iguais não reagem: ácido precisa de amina. Tente outro par.
    {:else if agua}{agua} {agua > 1 ? 'ligações amida' : 'ligação amida'}, {agua} {agua > 1 ? 'águas' : 'água'} fora. Um pedaço grande também se junta a outro grande. Restam {fs.length} pedaços.
    {:else}Cada peça tem duas pontas que reagem. Leve uma sobre outra de cor diferente e faça um fio só.{/if}
  </p>
  {#if agua || erro}<button type="button" class="recomecar" onclick={() => { fs = INI; agua = 0; erro = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .A { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.4; } .D { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .pt.A { fill: var(--acidos); } .pt.D { fill: var(--destaque); } .zig { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .am { stroke: var(--erro); stroke-width: 6; } .got { fill: var(--destaque); }
</style>
