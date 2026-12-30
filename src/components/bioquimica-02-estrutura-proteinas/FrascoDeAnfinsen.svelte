<script lang="ts">
  // Cena 4: ureia e redutor entram e saem do frasco pela mão. A ordem em que saem decide se a RNase A volta ativa.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar, correr } from '../figura-viva/animar';
  import { ativa, INICIO, mexer, type Frasco } from '../../lib/bioquimica-02-figuras';
  import { pareamentosDissulfeto } from '../../lib/bioquimica-02-estrutura-proteinas';
  let { descricao }: { descricao: string } = $props();
  type P = { x: number; y: number };
  // 8 Cys + pontos de passagem da cadeia em cada forma
  const FORMA: Record<'nativa' | 'solta' | 'torta', P[]> = {
    nativa: [[150, 84], [160, 122], [214, 116], [204, 150], [156, 158], [150, 192], [196, 198], [218, 176], [212, 146], [230, 128], [186, 104], [168, 138], [222, 136], [238, 160], [180, 176], [146, 176], [132, 150]].map(([x, y]) => ({ x: x!, y: y! })),
    solta: Array.from({ length: 17 }, (_, i) => ({ x: 104 + i * 10.4, y: 145 + (i % 4 < 2 ? 1 : -1) * (i % 2 ? 44 : 30) * (i > 8 ? 1 : 0.85) })),
    torta: [[112, 98], [146, 84], [160, 118], [128, 140], [196, 100], [232, 92], [254, 122], [206, 132], [176, 150], [140, 182], [120, 206], [178, 200], [190, 172], [226, 160], [258, 182], [240, 210], [206, 210]].map(([x, y]) => ({ x: x!, y: y! })),
  };
  const CYS = [1, 3, 5, 7, 9, 11, 13, 15];
  const PARES: Record<string, [number, number][]> = { nativas: [[0, 5], [1, 6], [2, 7], [3, 4]], trocadas: [[0, 1], [2, 6], [3, 5], [4, 7]], nenhuma: [] };
  let f = $state<Frasco>({ ...INICIO }), pos = $state.raw<P[]>(FORMA.nativa), t = $state(0), passos = $state(0), jaAtivou = $state(false), jaTorta = $state(false);
  // cada par nativo ou trocado fica encostado: os pontos do par são puxados um para o outro
  const alvo = $derived.by(() => {
    const b = f.ureia || f.pontes === 'nenhuma' ? (f.pontes === 'nenhuma' ? FORMA.solta : f.pontes === 'nativas' ? FORMA.nativa.map((p, i) => ({ x: 185 + (p.x - 185) * 1.45 + (i % 2 ? 6 : -6), y: 145 + (p.y - 145) * 1.3 })) : FORMA.torta) : f.pontes === 'nativas' ? FORMA.nativa : FORMA.torta;
    const q = b.map((p) => ({ ...p }));
    for (const [a, c] of PARES[f.pontes]!) { const u = q[CYS[a]!]!, v = q[CYS[c]!]!, mx = (u.x + v.x) / 2, my = (u.y + v.y) / 2, d = Math.hypot(u.x - v.x, u.y - v.y) || 1, k = 11 / d; const dx = (u.x - v.x) * k, dy = (u.y - v.y) * k; u.x = mx + dx; u.y = my + dy; v.x = mx - dx; v.y = my - dy; }
    return q;
  });
  const longe = $derived(Math.max(...pos.map((p, i) => Math.hypot(p.x - alvo[i]!.x, p.y - alvo[i]!.y))));
  $effect(() => { if (longe > 0.6) return correr((dt) => (pos = pos.map((p, i) => ({ x: p.x + (alvo[i]!.x - p.x) * Math.min(1, 2.6 * dt), y: p.y + (alvo[i]!.y - p.y) * Math.min(1, 2.6 * dt) })))); });
  $effect(() => animar((dt) => (t += dt)));
  const treme = (i: number) => (f.ureia ? 3 : 1.2) * Math.sin(t * (f.ureia ? 2.2 : 1.2) + i * 1.7);
  const v = $derived(pos.map((p, i) => ({ x: p.x + treme(i), y: p.y + treme(i + 5) })));
  // Catmull-Rom → Bézier
  const fio = $derived(v.reduce((d, p, i) => { if (!i) return `M ${p.x} ${p.y}`; const a = v[i - 2] ?? v[i - 1]!, b = v[i - 1]!, c = v[i + 1] ?? p; return `${d} C ${b.x + (p.x - a.x) / 6} ${b.y + (p.y - a.y) / 6} ${p.x - (c.x - b.x) / 6} ${p.y - (c.y - b.y) / 6} ${p.x} ${p.y}`; }, ''));
  const on = $derived(ativa(f)), quieto = $derived(longe < 4);
  function por(o: 'ureia' | 'redutor', entra: boolean) { f = mexer(f, o, entra); passos++; if (passos > 2 && ativa(f)) jaAtivou = true; if (f.pontes === 'trocadas') jaTorta = true; }
  const FR = { ureia: { x: 46, cor: 'u' }, redutor: { x: 324, cor: 'r' } } as const;
  const soltas = Array.from({ length: 12 }, (_, i) => ({ x: 104 + ((i * 47) % 164), y: 84 + ((i * 31) % 128) }));
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Desmanchar e redobrar a ribonuclease">
  <svg viewBox="0 0 370 306" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 88 60 V 214 Q 88 232 106 232 H 266 Q 284 232 284 214 V 60 Z" class="liq" />
    {#if f.ureia}{#each soltas as s, i (i)}<path d={`M ${s.x + 4 * Math.sin(t + i)} ${s.y + 4 * Math.cos(t * 0.8 + i)} m -4 3 l 4 -7 l 4 7 Z`} class="u" />{/each}{/if}
    {#if f.redutor}{#each soltas.slice(0, 8) as s, i (i)}<circle cx={272 - (s.x - 104) + 4 * Math.cos(t + i)} cy={s.y + 6 + 4 * Math.sin(t * 0.9 + i)} r="3.600" class="r" />{/each}{/if}
    <path d={fio} class="cadeia" />
    {#each PARES[f.pontes]! as [a, b], i (i)}<line x1={v[CYS[a]!]!.x} y1={v[CYS[a]!]!.y} x2={v[CYS[b]!]!.x} y2={v[CYS[b]!]!.y} class="ss" opacity={quieto ? 1 : 0.35} />{/each}
    {#each CYS as c, i (i)}<circle cx={v[c]!.x} cy={v[c]!.y} r="8" class="cys" /><text x={v[c]!.x} y={v[c]!.y + 4} text-anchor="middle" class="bola-t">{i + 1}</text>{/each}
    <path d="M 82 44 Q 88 46 88 54 V 214 Q 88 232 106 232 H 266 Q 284 232 284 214 V 54 Q 284 46 290 44" class="vidro-c" />
    <!-- medidor de atividade -->
    <path d="M 104 262 H 268" class="trilho" /><path d={`M 104 262 H ${104 + 164 * (on ? 1 : f.pontes === 'trocadas' && !f.ureia ? 0.01 : 0)}`} class="ativ" /><text x="186" y="284" text-anchor="middle" class="rot-b">atividade: {on ? '100 %' : f.pontes === 'trocadas' && !f.ureia ? 'cerca de 1 %' : 'nenhuma'}</text>
    {#each ['ureia', 'redutor'] as const as o (o)}{@const q = FR[o]}
      <path d={`M ${q.x - 10} 96 H ${q.x + 10} V 110 Q ${q.x + 24} 116 ${q.x + 24} 130 V 172 H ${q.x - 24} V 130 Q ${q.x - 24} 116 ${q.x - 10} 110 Z`} class="frasco" /><text x={q.x} y="190" text-anchor="middle" class="rot">{o}</text>
      {#if !f[o]}<Peca casa={{ x: q.x, y: 146 }} alvos={[{ id: 'e', x: 186, y: 146, nome: 'solução da enzima' }]} raio={88} rotulo={`Colocar ${o}`} mostrarLugares={false} aoencaixar={() => por(o, true)}>{#snippet children()}{#if o === 'ureia'}<path d="M -14 8 l 7 -13 l 7 13 Z M 2 8 l 7 -13 l 7 13 Z" class="u" />{:else}<circle cx="-7" r="6.500" class="r" /><circle cx="8" cy="3" r="6.500" class="r" />{/if}{/snippet}</Peca>
      {:else}<Peca casa={{ x: o === 'ureia' ? 110 : 262, y: 208 }} alvos={[{ id: 's', x: q.x, y: 146, nome: `frasco de ${o}` }]} raio={62} rotulo={`Retirar ${o}`} mostrarLugares={false} aoencaixar={() => por(o, false)}>{#snippet children()}<circle r="17" class="disco" />{#if o === 'ureia'}<path d="M -7 6 l 7 -13 l 7 13 Z" class="u" />{:else}<circle r="7" class="r" />{/if}{/snippet}</Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !passos}Ribonuclease ativa: quatro pontes entre oito cisteínas. Arraste a ureia e o redutor até ela.
    {:else if f.ureia && f.redutor}Sem forma e sem pontes. Agora retire os dois, arrastando cada disco de volta ao frasco. A ordem importa: qual sai primeiro?
    {:else if f.pontes === 'trocadas'}{f.ureia ? 'O ar refez as pontes com a cadeia ainda solta, e elas ligaram cisteínas ao acaso. Retire a ureia.' : `Pontes trocadas: há ${pareamentosDissulfeto(8)} jeitos de formar os quatro pares, e só um funciona. Ponha um pouco de redutor e veja.`}
    {:else if f.pontes === 'nenhuma'}Sem a ureia, a cadeia já procura a sua forma. Retire o redutor para o ar refazer as pontes.
    {:else if on && jaTorta}O redutor abriu as pontes erradas e a cadeia achou as certas. Ninguém ensinou o caminho: ele está na sequência.
    {:else if on && jaAtivou}Voltou sozinha, com as mesmas quatro pontes. Repita tirando o redutor primeiro.
    {:else if f.ureia}Só ureia: a forma se desfaz, mas as pontes seguram os pares certos. Junte o redutor.
    {:else}Só redutor: dobrada, a enzima quase não expõe as pontes. Junte a ureia.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { f = { ...INICIO }; passos = 0; jaAtivou = jaTorta = false; }}>Recomeçar</button>
</section>

<style>
  .liq { fill: var(--destaque-suave); } .cadeia { fill: none; stroke: var(--acidos); stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; } .ss { stroke: var(--solidos); stroke-width: 6; } .cys { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2.2; }
  .u { fill: var(--redox); } .r { fill: var(--elementos); } .frasco { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; } .disco { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.4; }
  .trilho { stroke: var(--borda); stroke-width: 10; stroke-linecap: round; } .ativ { stroke: var(--acidos); stroke-width: 10; stroke-linecap: round; }
</style>
