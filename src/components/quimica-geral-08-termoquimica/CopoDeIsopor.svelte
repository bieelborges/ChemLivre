<script lang="ts">
  // Âncora: colheradas de sal num copo isolado; o termômetro sobe ou desce conforme o sinal da dissolução.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  import { dados, dissolver } from '../../lib/quimica-geral-08-termoquimica';
  let { descricao }: { descricao: string } = $props();
  const SAIS = dados.sais.itens, N = 0.1, MAX = 4;
  let sal = $state(''), n = $state(0), T = $state(25), provados = $state<string[]>([]);
  const it = $derived(SAIS.find((s) => s.id === sal)), alvo = $derived(25 + (it ? dissolver(it.dH, N * n) : 0)), dt = $derived(alvo - 25);
  $effect(() => { if (Math.abs(alvo - T) > 0.02) return correr((d) => { const k = Math.min(1, d * 3); T = Math.abs(alvo - T) < 0.05 ? alvo : T + (alvo - T) * k; }); });
  function poe(id: string) { if (id !== sal) { sal = id; n = 1; T = 25; } else if (n < MAX) n++; if (!provados.includes(id)) provados = [...provados, id]; }
  const ty = (t: number) => 236 - ((t - 5) / 45) * 190, num = (v: number) => v.toFixed(1).replace('.', ',').replace('-', '−');
  const GR = Array.from({ length: 24 }, (_, i) => ({ x: 74 + ((i * 0.618034) % 1) * 92, y: 224 - ((i * 0.7548 + 0.3) % 1) * 20 }));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="O copo que esfria">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <!-- copo -->
    <path d="M 40 96 L 56 240 H 184 L 200 96" class="isopor" /><path d="M 53 126 L 64 232 H 176 L 187 126 Z" class="agua" class:quente={T > 27} class:fria={T < 23} /><path d="M 32 92 H 208" class="borda-c" />
    {#each GR.slice(0, n * 6) as g, i (i)}<circle cx={g.x} cy={g.y} r="2.6" class="grao" />{/each}
    <text x="120" y="184" text-anchor="middle" class="rot-b">200 g de água</text>
    <!-- termômetro -->
    <rect x="256" y="40" width="16" height="200" rx="8" class="vidro" /><circle cx="264" cy="248" r="15" class="merc" /><rect x="260" y={ty(T)} width="8" height={248 - ty(T)} class="merc" />
    {#each [10, 20, 30, 40, 50] as t (t)}<path d={`M 272 ${ty(t)} h 7`} class="eixo" /><text x="284" y={ty(t) + 5} class="rot">{t}</text>{/each}<path d={`M 244 ${ty(25)} h 12`} class="marca" /><text x="240" y={ty(25) + 5} text-anchor="end" class="rot">25</text>
    <text x="316" y={Math.min(230, Math.max(56, ty(T) + 5))} class="rot-b">{num(T)}</text>
    {#each SAIS as s, k (s.id)}<text x={56 + k * 112} y="326" text-anchor="middle" class="rot-b">{s.formula}</text>{/each}
    {#each SAIS as s, k (s.id)}<Peca casa={{ x: 56 + k * 112, y: 288 }} w={90} h={48} raio={90} alvos={[{ id: s.id, x: 120, y: 110, nome: 'copo' }]} rotulo={`Colherada de ${s.nome}`} aoencaixar={poe}><path d="M 6 4 L 40 -12" class="cabo" /><ellipse cx="-8" cy="6" rx="19" ry="8" class="colher" /><path d="M -24 4 Q -8 -14 8 4 Z" class="monte" /></Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if provados.length === 3}{it?.formula}: {num(dt)} °C com {n} colherada{n > 1 ? 's' : ''}. Um esfria, outro esquenta, outro quase nada. O sal é que decide, não a água.
    {:else if it && Math.abs(dt) < 2}Com {it.formula}, só {num(dt)} °C: separar os íons custa quase o mesmo que a água devolve. Teste outro sal.
    {:else if it && dt < 0}Esfriou {num(-dt)} °C. O sal tirou calor da água para se dissolver: é a bolsa de gelo instantânea. {n < MAX ? 'Ponha mais, ou troque de sal.' : 'Troque de sal.'}
    {:else if it}Esquentou {num(dt)} °C. Aqui a dissolução entrega calor à água. {n < MAX ? 'O dobro de sal dobra o efeito?' : 'Troque de sal.'}
    {:else}Três sais e água a 25 °C, num copo que não deixa o calor sair. Ponha uma colherada: a água esquenta, esfria ou nada?{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { sal = ''; n = 0; T = 25; provados = []; }}>Água nova</button>
</section>

<style>
  .isopor { fill: none; stroke: var(--texto-secundario); stroke-width: 9; stroke-linejoin: round; } .borda-c { stroke: var(--texto-secundario); stroke-width: 9; stroke-linecap: round; } .agua { fill: var(--destaque-suave); } .agua.quente { fill: var(--erro-suave); } .agua.fria { fill: var(--redox-suave); } .grao { fill: var(--texto); } .vidro { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .merc { fill: var(--erro); } .marca { stroke: var(--texto); stroke-width: 2.4; }
  .cabo { stroke: var(--texto-secundario); stroke-width: 5; stroke-linecap: round; } .colher { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 1.8; } .monte { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; }
</style>
