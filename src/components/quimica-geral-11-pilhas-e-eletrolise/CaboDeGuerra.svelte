<script lang="ts">
  // Cena 2: escolher dois metais e ver a tensão; o mais alto na régua puxa os elétrons.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados, pilha } from '../../lib/quimica-geral-11-pilhas-e-eletrolise';
  let { descricao }: { descricao: string } = $props();
  const M = dados.metais.lista, Y = (E: number) => 214 - ((E + 2.36) / 3.16) * 176, P = [{ x: 150, y: 262 }, { x: 290, y: 262 }];
  let p = $state<(string | null)[]>([null, null]), rec = $state(0);
  const a = $derived(M.find((m) => m.e === p[0])), b = $derived(M.find((m) => m.e === p[1])), r = $derived(a && b ? pilha(a.E, b.E) : null), an = $derived(r ? (r.anodo ? b! : a!) : null), ca = $derived(r ? (r.anodo ? a! : b!) : null);
  function poe(e: string, k: number) { const q = [...p]; const o = q.indexOf(e); if (o >= 0) q[o] = q[k]; q[k] = e; p = q; const x = M.find((m) => m.e === q[0]), y = M.find((m) => m.e === q[1]); if (x && y) rec = Math.max(rec, pilha(x.E, y.E).V); }
  const lab = (E: number) => E.toFixed(2).replace('.', ',').replace('-', '−');
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Cabo de guerra">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 74 30 V 222 m -5 -183 l 5 -9 l 5 9" class="eixo" /><text x="8" y="20" class="rot">puxa mais elétrons</text>
    {#each P as q, k (k)}<rect x={q.x - 36} y={q.y - 30} width="72" height="60" rx="10" class="copo" />{/each}
    {#if a && b}<path d={`M ${P[0].x} 232 V 110 H ${P[1].x} V 232`} class="fio" />{/if}
    <rect x="160" y="70" width="120" height="78" rx="14" class="volt" /><text x="220" y="118" text-anchor="middle" class="v">{r ? lab(r.V) : '0,00'}<tspan font-size="17"> V</tspan></text>
    {#if r && r.V}<path d={r.anodo ? 'M 270 168 H 172 m 12 -8 l -12 8 l 12 8' : 'M 170 168 H 268 m -12 -8 l 12 8 l -12 8'} class="seta-f-c" /><text x="220" y="194" text-anchor="middle" class="rot">elétrons</text><path d={`M 92 ${Y(an!.E)} V ${Y(ca!.E)}`} class="dif" />{/if}
    <text x="150" y="312" text-anchor="middle" class="rot">{r ? (r.anodo ? 'cátodo' : 'ânodo') : 'encaixe'}</text><text x="290" y="312" text-anchor="middle" class="rot">{r ? (r.anodo ? 'ânodo' : 'cátodo') : 'encaixe'}</text>
    {#each M as m (m.e)}{@const k = p.indexOf(m.e)}<path d={`M 68 ${Y(m.E)} H 80`} class="eixo" /><text x="62" y={Y(m.E) + (m.e === 'Fe' ? 2 : m.e === 'Pb' ? 2 : m.e === 'Zn' ? 9 : 5)} text-anchor="end" class="rot">{lab(m.E)}</text>{/each}
    {#each M as m, i (m.e)}{@const k = p.indexOf(m.e)}<Peca casa={k >= 0 ? P[k] : { x: 104 + (i % 2) * 30, y: Y(m.E) }} w={k >= 0 ? 60 : 32} h={k >= 0 ? 52 : 26} raio={42} mostrarLugares={false} alvos={P.map((q, j) => ({ id: String(j), x: q.x, y: q.y, nome: j ? 'copo da direita' : 'copo da esquerda' })).filter((q) => +q.id !== k)} rotulo={m.nome[0].toUpperCase() + m.nome.slice(1)} aoencaixar={(j) => poe(m.e, +j)}><rect x={k >= 0 ? -20 : -14} y={k >= 0 ? -22 : -11} width={k >= 0 ? 40 : 28} height={k >= 0 ? 44 : 22} rx="4" class="met" class:on={k >= 0} /><text y="5" text-anchor="middle" class="rot-b">{m.e}</text></Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if r && r.V > 3.1}{lab(r.V)} V: o mais fundo da régua contra o mais alto. Não há par melhor nesta mesa.
    {:else if r}{an!.nome[0].toUpperCase() + an!.nome.slice(1)} se dissolve, {ca!.nome} recebe os elétrons: {lab(r.V)} V, a distância entre os dois na régua. {rec > 3.1 ? '' : 'Consegue passar de 3 V?'}
    {:else if a || b}Um só metal não faz pilha. Escolha o adversário.
    {:else}Cada metal está na altura do seu potencial. Leve dois aos copos: quem perde elétrons, e quantos volts?{/if}
  </p>
</section>

<style>
  .copo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 5 4; } .fio { fill: none; stroke: var(--texto); stroke-width: 3; } .volt { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.6; } .v { font-size: 32px; font-weight: 800; fill: var(--texto); } .met { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2.2; } .met.on { stroke-width: 3; } .dif { stroke: var(--destaque); stroke-width: 6; opacity: 0.7; }
</style>
