<script lang="ts">
  // Cena 6: levar H⁺ aos nitrogênios de quatro heterociclos; o que emprestou o par ao anel recusa.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { basicos, MOLS } from '../../lib/organica-12-aminas-diazonio-e-heterociclos';
  let { descricao }: { descricao: string } = $props();
  const C = { x: 180, y: 128 }, K = 1.55;
  let k = $state(0), pos = $state<number[]>([]), m = $state(''), fim = $state(false);
  const q = $derived(MOLS[k]), P = (i: number) => ({ x: C.x + q.v[i][0] * K, y: C.y + q.v[i][1] * K }), falta = $derived(basicos(q) - pos.length);
  const poe = (id: string) => { const n = q.n.find((x) => x.i === +id)!; if (n.par === 'anel') { m = 'nao'; return; } m = 'sim'; if (!pos.includes(n.i)) pos = [...pos, n.i]; };
  function acaba() { if (falta) { m = 'falta'; return; } if (k === 3) { fim = true; m = 'fim'; return; } k++; pos = []; m = 'novo'; }
  const cent = $derived({ x: q.v.reduce((a, v) => a + v[0], 0) / q.v.length, y: 0 });
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Caça aos básicos">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <text x="12" y="22" class="rot-b">{q.nome}</text><text x="348" y="22" text-anchor="end" class="rot">{q.onde}</text>
    {#each q.l as [a, b, d], i (i)}{@const p = P(a)}{@const s = P(b)}{@const mx = (p.x + s.x) / 2}{@const my = (p.y + s.y) / 2}{@const cx = C.x + (q.v.length > 6 ? (mx > C.x + (q.v.length === 10 ? 0 : -45 * K + 33 * K) + 2 ? (q.v.length === 10 ? 33 : 18) : q.v.length === 10 ? -33 : -45) : 0) * K}{@const l = Math.hypot(cx - mx, C.y - my) || 1}{@const ox = ((cx - mx) / l) * 8}{@const oy = ((C.y - my) / l) * 8}<path d={`M ${p.x} ${p.y} L ${s.x} ${s.y}`} class="lig" />{#if d}<path d={`M ${p.x + ox + (s.x - p.x) * 0.14} ${p.y + oy + (s.y - p.y) * 0.14} L ${s.x + ox - (s.x - p.x) * 0.14} ${s.y + oy - (s.y - p.y) * 0.14}`} class="lig" />{/if}{/each}
    {#each q.n as n (k + '-' + n.i)}{@const p = P(n.i)}<circle cx={p.x} cy={p.y} r="16" class="n" class:sim={pos.includes(n.i)} /><text x={p.x} y={p.y + 5} text-anchor="middle" class="bola-t">{n.par === 'anel' ? 'NH' : 'N'}</text>{#if pos.includes(n.i)}{@const l = Math.hypot(p.x - C.x - cent.x * K, p.y - C.y) || 1}<circle cx={p.x + ((p.x - C.x - cent.x * K) / l) * 26} cy={p.y + ((p.y - C.y) / l) * 26} r="11" class="hh" /><text x={p.x + ((p.x - C.x - cent.x * K) / l) * 26} y={p.y + ((p.y - C.y) / l) * 26 + 4} text-anchor="middle" class="mini">H⁺</text>{/if}{/each}
    {#if !fim}<Peca casa={{ x: 180, y: 272 }} w={56} h={56} raio={32} mostrarLugares={false} alvos={q.n.filter((n) => !pos.includes(n.i)).map((n, i) => ({ id: String(n.i), ...P(n.i), nome: `nitrogênio ${i + 1}${n.par === 'anel' ? ', que já tem H' : ''}` }))} rotulo="H⁺" aoencaixar={poe}><circle r="19" class="hh" /><text y="5" text-anchor="middle" class="bola-t">H⁺</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim}Regra da caça: N com dupla no anel tem o par livre e aceita H⁺; N que já tem H emprestou o par ao anel e recusa.
    {:else if m === 'nao'}Recusou: o par deste nitrogênio faz parte dos seis elétrons do anel. Pegar H⁺ acabaria com a aromaticidade.
    {:else if m === 'sim'}Aceitou: o par aponta para fora, no plano, e não faz falta ao anel. Há mais algum?
    {:else if m === 'falta'}Ainda há nitrogênio com par livre nesta molécula. Procure um com ligação dupla.
    {:else if m === 'novo'}Certo. Agora {q.nome}: quantos nitrogênios aceitam H⁺? Pode ser nenhum.
    {:else}Leve o H⁺ a cada nitrogênio e veja quem aceita. Quando achar que acabou, confira.{/if}
  </p>
  {#if fim}<button type="button" class="recomecar" onclick={() => { k = 0; pos = []; m = ''; fim = false; }}>Recomeçar</button>{:else}<button type="button" class="recomecar" onclick={acaba}>Não há mais: conferir</button>{/if}
</section>

<style>
  .n { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.6; } .n.sim { stroke: var(--destaque); stroke-width: 3.4; } .hh { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .mini { font-size: 10px; font-weight: 800; fill: var(--texto); }
</style>
