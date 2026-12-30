<script lang="ts">
  // Cena 3: ponha a impureza em um dos quatro lugares e aqueça na água-mãe para ver se ela sai.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { MECANISMOS } from '../../lib/analitica-gravimetria';
  let { descricao }: { descricao: string } = $props();
  const AL = [{ id: 'adsorcao', x: 58, y: 84, sx: 26, sy: 40, nome: 'superfície' }, { id: 'misto', x: 112, y: 120, sx: 112, sy: 120, nome: 'lugar de um íon' }, { id: 'oclusao', x: 157, y: 165, sx: 157, sy: 250, nome: 'bolsão interno' }, { id: 'atrapamento', x: 222, y: 138, sx: 222, sy: 30, nome: 'entre os cristais' }];
  let imp = $state<string[]>([]), T = $state(0), ult = $state<string | null>(null);
  const M = $derived(MECANISMOS.find((m) => m.id === ult)), tr = (id: string) => (id === 'misto' ? 0 : lim((T - 0.35) / 0.5, 0, 1)), quente = $derived(T > 0.85);
  const rede = (x0: number, y0: number, n: number, m: number) => Array.from({ length: n * m }, (_, i) => ({ x: x0 + (i % n) * 18, y: y0 + Math.floor(i / n) * 18, a: (i + Math.floor(i / n)) % 2 }));
  const A = rede(76, 84, 7, 7), B = $derived(rede(248 - 6 * T, 84, 4, 7)), por = (p: { x: number; y: number }) => (Math.hypot(p.x - 157, p.y - 165) < 16 && T < 0.85) || (imp.includes('misto') && Math.hypot(p.x - 112, p.y - 120) < 4);
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Os esconderijos da impureza">
  <svg viewBox="0 0 400 336" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="8" y="10" width="326" height="256" rx="14" class={T > 0.5 ? 'sol qt' : 'sol'} />
    {#each [...A, ...B] as p, i (i)}{#if !por(p)}<circle cx={p.x} cy={p.y} r={p.a ? 8.500 : 7} class={p.a ? 'an' : 'ca'} />{/if}{/each}
    {#each AL as a (a.id)}{#if imp.includes(a.id)}{@const f = tr(a.id)}<path d="M 0 -11 L 11 0 L 0 11 L -11 0 Z" transform={`translate(${a.x + (a.sx - a.x) * f} ${a.y + (a.sy - a.y) * f})`} class="im" />{/if}{/each}
    <!-- aquecimento -->
    <rect x="362" y="60" width="8" height="180" rx="4" class="trilho" /><rect x="362" y={240 - 180 * T} width="8" height={180 * T} rx="4" class="qf" /><text x="366" y="48" text-anchor="middle" class="rot-b">quente</text><text x="366" y="262" text-anchor="middle" class="rot">frio</text><circle cx="366" cy={240 - 180 * T} r="12" class="alca" /><Alca x={366} y={240 - 180 * T} rotulo="Aquecer na água-mãe (digestão)" min={0} max={100} valor={Math.round(T * 100)} texto={T > 0.85 ? 'quente, digestão feita' : T > 0.4 ? 'morno' : 'frio'} cursor="ns-resize" aomover={(q) => (T = lim((240 - q.y) / 180, 0, 1))} aoseta={(d) => (T = lim(T + d * 0.1, 0, 1))} />
    {#if imp.length < 4}<text x="236" y="308" class="rot">leve a impureza a um dos lugares</text><Peca casa={{ x: 206, y: 304 }} alvos={AL.filter((a) => !imp.includes(a.id))} raio={30} rotulo="Impureza" aoencaixar={(id) => { imp = [...imp, id]; ult = id; T = 0; }}>{#snippet children()}<path d="M 0 -13 L 13 0 L 0 13 L -13 0 Z" class="im" />{/snippet}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !M}Quatro esconderijos: na superfície, no lugar de um íon, num bolsão e entre dois cristais. Escolha um.
    {:else if quente}{ult === 'misto' && imp.length === 1 ? 'Aquecer não adiantou: o íon intruso é parte da rede. Só separando-o antes.' : imp.includes('misto') ? 'As outras saíram com a digestão; a que ocupa o lugar de um íon ficou.' : 'Os cristais se refizeram e largaram a impureza. É a digestão.'}
    {:else}{M.rotulo}. Exemplo: {M.exemplo}. {T < 0.1 ? 'Agora aqueça.' : ''}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { imp = []; ult = null; T = 0; }}>Recomeçar</button>
</section>

<style>.sol { fill: var(--destaque-suave); opacity: 0.55; transition: fill 0.4s; } .qt { fill: var(--erro-suave); } .an { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.8; } .ca { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.8; } .im { fill: var(--erro); stroke: var(--superficie); stroke-width: 1.6; } .trilho { fill: var(--borda); } .qf { fill: var(--erro); }</style>
