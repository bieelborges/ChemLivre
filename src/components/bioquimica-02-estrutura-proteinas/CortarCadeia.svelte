<script lang="ts">
  // Cena 1: tesouras (enzimas) e CNBr sobre as ligações de um peptídeo; o frasco de Edman puxa um resíduo por vez da ponta N.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { sitiosDeClivagem, type Reagente } from '../../lib/bioquimica-02-estrutura-proteinas';
  let { descricao }: { descricao: string } = $props();
  const SEQ = ['Ala', 'Phe', 'Gly', 'Lys', 'Val', 'Met', 'Arg', 'Pro', 'Tyr', 'Ser'];
  const R: { id: Reagente; nome: string; gosta: string; x: number }[] = [
    { id: 'tripsina', nome: 'tripsina', gosta: 'Lys ou Arg', x: 60 }, { id: 'quimotripsina', nome: 'quimotripsina', gosta: 'Phe, Trp ou Tyr', x: 160 }, { id: 'cnbr', nome: 'CNBr', gosta: 'Met', x: 260 },
  ];
  const TIPO: Record<string, string> = { Lys: 'pos', Arg: 'pos', Phe: 'aro', Tyr: 'aro', Met: 'enx' };
  let cortes = $state<number[]>([]), msg = $state(''), lidos = $state(0);
  const x = $derived(SEQ.map((_, i) => 33 + i * 30 + cortes.filter((c) => c < i).length * 13 - cortes.length * 6.5 + 12));
  const y = (i: number) => 92 + (i % 2 ? 9 : -9) + (cortes.filter((c) => c < i).length % 2) * 16;
  const certos = $derived(new Set(R.flatMap((r) => sitiosDeClivagem(SEQ, r.id))));
  const alvos = $derived(SEQ.slice(1).map((_, i) => i).filter((i) => !cortes.includes(i) && i >= lidos).map((i) => ({ id: String(i), x: (x[i]! + x[i + 1]!) / 2, y: (y(i) + y(i + 1)) / 2, nome: `ligação depois de ${SEQ[i]}` })));
  const fim = $derived(cortes.length === certos.size);
  function cortar(r: (typeof R)[number], id: string) {
    const i = +id;
    if (sitiosDeClivagem(SEQ, r.id).includes(i)) { cortes = [...cortes, i].sort((a, b) => a - b); msg = `${r.nome[0]!.toUpperCase()}${r.nome.slice(1)} cortou depois de ${SEQ[i]}.`; }
    else if (r.id !== 'cnbr' && SEQ[i + 1] === 'Pro' && SEQ[i] === 'Arg' && r.id === 'tripsina') msg = 'Arg está certo, mas o vizinho é prolina: o anel atrapalha o encaixe e a tripsina não corta.';
    else msg = `Aqui não encaixa: depois de ${SEQ[i]}. ${r.nome[0]!.toUpperCase()}${r.nome.slice(1)} só reconhece ${r.gosta}.`;
  }
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Cortar e ler um peptídeo">
  <svg viewBox="0 0 370 288" class="cena-svg" role="group" aria-label={descricao}>
    <text x="8" y="50" class="rot">ponta N</text><text x="362" y="50" text-anchor="end" class="rot">ponta C</text>
    {#each SEQ.slice(1) as _, i (i)}{#if !cortes.includes(i) && i >= lidos}<line x1={x[i]} y1={y(i)} x2={x[i + 1]} y2={y(i + 1)} class="fio" />{/if}{/each}
    {#each SEQ as a, i (i)}{#if i >= lidos}<g class="conta" style={`transform: translate(${x[i]}px, ${y(i)}px)`}><circle r="15" class={`aa ${TIPO[a] ?? ''}`} /><text y="4" text-anchor="middle" class="bola-t">{a}</text></g>{/if}{/each}
    <!-- frasco de Edman -->
    <path d="M 306 178 V 238 Q 306 246 314 246 H 346 Q 354 246 354 238 V 178" class="vidro-c" /><text x="330" y="262" text-anchor="middle" class="rot">Edman</text>
    {#each SEQ.slice(0, lidos) as a, i (i)}<text x="330" y={240 - i * 14} text-anchor="middle" class="bola-t">{i + 1}. {a}</text>{/each}
    {#if lidos < 4}<Peca casa={{ x: x[lidos]!, y: y(lidos) }} alvos={[{ id: 'e', x: 330, y: 200, nome: 'frasco de Edman' }]} raio={52} w={32} h={44} rotulo={`${SEQ[lidos]}, na ponta N`} aoencaixar={() => { lidos++; msg = `Ciclo ${lidos}: o Edman soltou ${SEQ[lidos - 1]}. Ele lê só a partir da ponta N, um resíduo por vez.`; }}>{#snippet children()}<circle r="15" class={`aa ${TIPO[SEQ[lidos]!] ?? ''}`} /><text y="4" text-anchor="middle" class="bola-t">{SEQ[lidos]}</text>{/snippet}</Peca>{/if}
    {#each R as r (r.id)}<text x={r.x} y="262" text-anchor="middle" class="rot">{r.nome}</text>
      <Peca casa={{ x: r.x, y: 214 }} {alvos} raio={26} w={62} h={64} rotulo={r.nome} mostrarLugares={false} aoencaixar={(id) => cortar(r, id)}>{#snippet children()}
        {#if r.id === 'cnbr'}<path d="M -7 -26 H 7 V -14 L 20 18 Q 22 24 15 24 H -15 Q -22 24 -20 18 L -7 -14 Z" class="frasco" /><circle cx="0" cy="11" r="9" class="aa enx" />
        {:else}<path d="M 0 -4 L -9 -28 M 0 -4 L 9 -28" class="lamina" /><circle cx="-10" cy="12" r="9" class="argola" /><circle cx="10" cy="12" r="9" class="argola" /><path d="M -5 4 L 0 -4 L 5 4" class="argola" /><circle cy="-3" r="4" class={`aa ${r.id === 'tripsina' ? 'pos' : 'aro'}`} />{/if}{/snippet}</Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim}Todos os cortes possíveis: {cortes.length + 1} pedaços. {lidos ? '' : 'Agora leia o primeiro: arraste Ala até o frasco de Edman.'} Cada reagente dá pedaços diferentes, e a sobreposição entre eles revela a ordem.
    {:else if msg}{msg}
    {:else}Um peptídeo de dez resíduos. Arraste uma tesoura até a ligação que você acha que ela corta. A cor do pino é uma pista.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { cortes = []; lidos = 0; msg = ''; }}>Recomeçar</button>
</section>

<style>
  .fio { stroke: var(--texto); stroke-width: 3; } .conta { transition: transform 0.35s ease-out; } @media (prefers-reduced-motion: reduce) { .conta { transition: none; } }
  .aa { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; } .aa.pos { fill: var(--destaque-suave); stroke: var(--destaque); } .aa.aro { fill: var(--redox-suave); stroke: var(--redox); } .aa.enx { fill: var(--solidos-suave); stroke: var(--solidos); }
  .lamina { stroke: var(--texto-secundario); stroke-width: 6; stroke-linecap: round; } .argola { fill: none; stroke: var(--texto); stroke-width: 3; } .frasco { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; }
</style>
