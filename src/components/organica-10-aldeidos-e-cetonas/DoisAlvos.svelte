<script lang="ts">
  // Cena 6: numa enona há dois carbonos carentes. Cada reagente escolhe o seu.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { alvoEnona, dados } from '../../lib/organica-10-aldeidos-e-cetonas';
  let { descricao }: { descricao: string } = $props();
  const RG = dados.enona.itens, P = { o: { x: 236, y: 52 }, c2: { x: 236, y: 108 }, c3: { x: 180, y: 140 }, c4: { x: 124, y: 108 }, r: { x: 292, y: 140 }, m: { x: 68, y: 140 } };
  let onde = $state<'' | 'c2' | 'c4'>(''), quem = $state(''), erro = $state(''), certos = $state<string[]>([]);
  function poe(id: string, c: string) { if (alvoEnona(id) === c) { onde = c as 'c2' | 'c4'; quem = id; erro = ''; if (!certos.includes(id)) certos = [...certos, id]; } else erro = id; }
  const G = (id: string) => (id === 'am' ? 'NHCH₃' : 'CH₃'), L = (a: { x: number; y: number }, b: { x: number; y: number }, d = 0) => `M ${a.x + d * 0.5} ${a.y - d} L ${b.x + d * 0.5} ${b.y - d}`;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Dois alvos na enona">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`${L(P.m, P.c4)} ${L(P.c3, P.c2)} ${L(P.c2, P.r)}`} class="lig" /><path d={L(P.c3, P.c4)} class="lig" />{#if onde !== 'c4'}<path d={`M ${P.c4.x + 4} ${P.c4.y + 11} L ${P.c3.x - 6} ${P.c3.y + 5}`} class="lig" />{/if}
    {#if onde === 'c2'}<path d={L(P.c2, P.o)} class="lig" />{:else}<path d="M 232 108 V 66 M 240 108 V 66" class="lig" />{/if}<circle cx={P.o.x} cy="50" r="17" class="oo" /><text x={P.o.x} y="55" text-anchor="middle" class="bola-t">{onde === 'c2' ? 'OH' : 'O'}</text>
    <circle cx={P.c2.x} cy={P.c2.y} r="13" class={onde === 'c2' ? 'cc fe' : 'cc ca'} /><text x={P.c2.x} y={P.c2.y + 4} text-anchor="middle" class="bola-t">2</text><circle cx={P.c4.x} cy={P.c4.y} r="13" class={onde === 'c4' ? 'cc fe' : 'cc ca'} /><text x={P.c4.x} y={P.c4.y + 4} text-anchor="middle" class="bola-t">4</text><text x={P.c3.x} y={P.c3.y + 22} text-anchor="middle" class="rot">3</text><text x={P.r.x + 6} y={P.r.y + 14} class="simb">CH₃</text><text x={P.m.x - 6} y={P.m.y + 14} text-anchor="end" class="simb">CH₃</text>
    {#if onde}{@const c = P[onde]}<path d={`M ${c.x} ${c.y - 13} L ${onde === 'c2' ? 290 : c.x} ${onde === 'c2' ? 84 : 66}`} class="lig nova" /><text x={onde === 'c2' ? 296 : c.x} y={onde === 'c2' ? 84 : 58} text-anchor={onde === 'c2' ? 'start' : 'middle'} class="simb no">{G(quem)}</text>{:else}<text x={P.c2.x + 20} y={P.c2.y - 8} class="rot-b cor">δ+</text><text x={P.c4.x - 20} y={P.c4.y - 8} text-anchor="end" class="rot-b cor">δ+</text>{/if}
    {#if onde}<text x="180" y="206" text-anchor="middle" class="rot-b">{onde === 'c2' ? 'adição direta, 1,2' : 'adição conjugada, 1,4'}</text>{/if}
    {#if !onde}{#each RG as r, i (r.id)}<g><Peca casa={{ x: 62 + i * 118, y: 256 }} w={108} h={56} raio={48} alvos={[{ id: 'c2', x: P.c2.x, y: P.c2.y, nome: 'carbono 2, o da carbonila' }, { id: 'c4', x: P.c4.x, y: P.c4.y, nome: 'carbono 4, na ponta da dupla' }]} rotulo={r.nome} aoencaixar={(c) => poe(r.id, c)}><rect x="-52" y="-19" width="104" height="38" rx="10" class="nu" class:ja={certos.includes(r.id)} /><text y="5" text-anchor="middle" class="bola-t">{r.nome}</text></Peca></g>{/each}<text x="180" y="308" text-anchor="middle" class="rot">{certos.length} de 3 no lugar certo</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if certos.length === 3 && onde}Os três acertados. Cobre e aminas vão à ponta; magnésio, direto à carbonila.
    {:else if onde && quem === 'mg'}Grignard ataca direto o C=O e dá um álcool. A dupla C=C continua lá.
    {:else if onde && quem === 'cu'}O cuprato entrega a metila na ponta da dupla. O C=O reaparece intacto no fim.
    {:else if onde}A amina pode atacar os dois, mas as duas adições são reversíveis, e no fim sobra a mais estável: a da ponta.
    {:else if erro === 'mg'}Grignard não vai até a ponta: o magnésio agarra o oxigênio e entrega o carbono logo ali.
    {:else if erro === 'cu'}O cuprato quase não ataca C=O de cetona. O cobre prefere a dupla C=C.
    {:else if erro}Ela até ataca aí, mas esse ataque se desfaz. Qual produto sobra depois de muita ida e volta?
    {:else}O oxigênio puxa elétrons do carbono 2 e, pela conjugação, também do 4. Leve cada reagente ao carbono que ele prefere.{/if}
  </p>
  {#if onde}<button type="button" class="recomecar" onclick={() => { onde = ''; quem = ''; }}>Voltar à enona</button>{/if}
</section>

<style>
  .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .cc { stroke: var(--texto); stroke-width: 2.2; } .ca { fill: var(--aviso-suave); stroke: var(--aviso); } .fe { fill: var(--acidos-suave); stroke: var(--acidos); } .nova { stroke: var(--acidos); stroke-width: 3.4; } .no { fill: var(--acidos); } .cor { fill: var(--aviso); } .nu { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; } .nu.ja { fill: var(--acidos-suave); stroke: var(--acidos); }
</style>
