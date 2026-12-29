<script lang="ts">
  // Cena 1 (âncora): pinos (doam H) e furos (aceitam) decidem o par; a largura também. Escada pronta, torce-se a hélice.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { BORDA, complementar, encontro, PAR, purina, type Base } from '../../lib/bioquimica-06-acidos-nucleicos';
  let { descricao }: { descricao: string } = $props();

  const MOLDE = ['A', 'G', 'T', 'C', 'A'] as Base[], TODAS: Base[] = ['A', 'T', 'G', 'C'];
  let nova = $state<(Base | null)[]>(MOLDE.map(() => null)), erro = $state<{ i: number; b: Base } | null>(null), ult = $state(-1), torce = $state(0);
  const pronta = $derived(nova.every(Boolean)), helice = $derived(pronta && torce > 0.02);
  const Y = (i: number) => 38 + i * 44, X1 = 84, LARG = { pur: 62, pir: 40 }, larg = (b: Base) => (purina(b) ? LARG.pur : LARG.pir), VAO = 16;
  const X2 = X1 + LARG.pur + LARG.pir + VAO;
  function por(b: Base, alvo: string) {
    const i = +alvo; ult = i;
    if (PAR[MOLDE[i]] === b) { nova = nova.map((x, k) => (k === i ? b : x)); erro = null; } else erro = { i, b };
  }
  const e = $derived(erro ? encontro(MOLDE[erro.i], erro.b) : null);
  // hélice: 14 pares, 34,3° por par; as fitas ficam a 140° uma da outra
  const s14 = Array.from({ length: 15 }, (_, i) => MOLDE[i % 5]), par14 = complementar(s14.join(''));
  const ph = $derived((i: number, f: 0 | 1) => { const a = Math.PI + torce * i * 0.5984 + (f ? Math.PI - torce * 0.698 : 0); return { x: 142 + 62 * Math.cos(a), y: 26 + i * 16.4, z: torce * Math.sin(a) }; });
  const fita = $derived((f: 0 | 1) => Array.from({ length: 56 }, (_, k) => { const a = ph(k / 4, f), b = ph((k + 1) / 4, f); return { a, b, z: (a.z + b.z) / 2 }; }));
  const tracos = $derived([...fita(0).map((t) => ({ ...t, f: 0 })), ...fita(1).map((t) => ({ ...t, f: 1 }))].sort((p, q) => p.z - q.z));
</script>

{#snippet base(b: Base, vira: boolean)}<!-- borda de pareamento em x = 0; corpo para a esquerda (ou direita, se vira) -->
  <g transform={vira ? 'scale(-1 1)' : ''}><rect x={-larg(b)} y="-15" width={larg(b)} height="30" rx="6" class={`base ${b}`} />
    {#each [...BORDA[b]] as t, k (k)}{#if t === 'D'}<rect x="-1" y={-12.5 + k * 9} width="9" height="6" rx="2" class="pino" />{:else if t === 'A'}<circle cx="-1" cy={-9.5 + k * 9} r="4.4" class="furo" />{/if}{/each}</g>
  <text x={vira ? larg(b) / 2 + 3 : -larg(b) / 2 - 3} y="6" text-anchor="middle" class="simb letra">{b}</text>{/snippet}

<section role="group" class="bloco fv" data-area="acidos" aria-label="Montar a hélice">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#if !helice}
      <line x1={X1 - 8} x2={X1 - 8} y1="14" y2="238" class="esq" /><text x={X1 - 20} y="22" text-anchor="end" class="rot-b">5′</text><text x={X1 - 20} y="240" text-anchor="end" class="rot-b">3′</text>
      {#if nova.some(Boolean)}<line x1={X2 + 8} x2={X2 + 8} y1="14" y2="238" class="esq nova" stroke-dasharray={pronta ? '' : '6 6'} /><text x={X2 + 20} y="22" class="rot-b">3′</text><text x={X2 + 20} y="240" class="rot-b">5′</text>{/if}
      {#each MOLDE as b, i (i)}<g transform={`translate(${X1 + larg(b)} ${Y(i)})`}>{@render base(b, false)}</g>
        {#if nova[i]}<g transform={`translate(${X2 - larg(nova[i]!)} ${Y(i)})`}>{@render base(nova[i]!, true)}</g>
        {:else if erro?.i === i}<g class="ruim" transform={`translate(${X1 + larg(b) + (e?.largo || e?.choques ? 20 : 11)} ${Y(i)})`}>{@render base(erro.b, true)}</g>{/if}{/each}
      {#if !pronta}{#each TODAS as b, k (b)}<Peca casa={{ x: 48 + k * 88, y: 288 }} w={64} h={48} raio={60} alvos={MOLDE.flatMap((m, i) => (nova[i] ? [] : [{ id: String(i), x: X2 - 24, y: Y(i), nome: `par de ${m}, degrau ${i + 1}` }]))} rotulo={`Base ${b}`} aoencaixar={(a) => por(b, a)}><g transform={`translate(${-larg(b) / 2} 0)`}>{@render base(b, true)}</g></Peca>{/each}
        <text x="230" y="60" class="rot">pino: doa H</text><text x="230" y="78" class="rot">furo: aceita H</text>{/if}
    {:else}
      {#each s14 as b, i (i)}{@const p = ph(i, 0)}{@const q = ph(i, 1)}{@const m = { x: (p.x + q.x) / 2, y: p.y }}<line x1={p.x} y1={p.y} x2={m.x} y2={m.y} class={`deg ${b}`} /><line x1={m.x} y1={m.y} x2={q.x} y2={q.y} class={`deg ${par14[i]}`} />{/each}
      {#each tracos as t, k (k)}<line x1={t.a.x} y1={t.a.y} x2={t.b.x} y2={t.b.y} class="esq" class:nova={t.f === 1} style={`stroke-width:${6 + t.z * 3}`} />{/each}
      {#if torce > 0.85}<text x="226" y="122" class="rot-b">sulco menor</text><path d="M 222 118 H 178" class="guia-c" /><text x="226" y="208" class="rot-b">sulco maior</text><path d="M 222 204 H 178" class="guia-c" /><text x="226" y="50" class="rot">10,5 pares</text><text x="226" y="66" class="rot">por volta, 36 Å</text>{/if}
    {/if}
    {#if pronta}<line x1="70" x2="290" y1="296" y2="296" class="trilho" /><circle cx={70 + torce * 220} cy="296" r="12" class="alca" /><text x="70" y="324" class="rot">escada</text><text x="290" y="324" text-anchor="end" class="rot">torcer</text>
      <Alca x={70 + torce * 220} y={296} rotulo="Torcer a escada" min={0} max={100} valor={Math.round(torce * 100)} texto={`${Math.round(torce * 100)} por cento`} cursor="ew-resize" aomover={(p) => (torce = lim((p.x - 70) / 220, 0, 1))} aoseta={(d) => (torce = lim(torce + d * 0.1, 0, 1))} />{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if e && erro}{e.largo ? `${MOLDE[erro.i]} e ${erro.b} são as duas grandes: não cabem na largura da escada.` : e.estreito ? `${MOLDE[erro.i]} e ${erro.b} são as duas pequenas: sobra um vão, e elas não se alcançam.` : `A largura serve, mas os lados não combinam: pino com pino, ou furo com furo.`} Tente outra base.
    {:else if helice && torce > 0.85}A escada virou uma hélice que gira para a direita. As bases se empilham no meio e os fosfatos ficam na água. Um sulco é largo e o outro, estreito: é por eles que as proteínas leem as letras.
    {:else if pronta}Escada completa: a segunda fita corre no sentido contrário, de 3′ para 5′. Agora puxe a alça e torça.
    {:else if ult >= 0}{MOLDE[ult]} com {nova[ult]}: {encontro(MOLDE[ult], nova[ult]!).pontes} ligações de hidrogênio. Complete a fita.
    {:else}Esta fita precisa de um par em cada degrau. Repare nos pinos, nos furos e no tamanho de cada base. Qual serve ao primeiro A?{/if}
  </p>
  {#if ult >= 0}<button type="button" class="recomecar" onclick={() => { nova = MOLDE.map(() => null); erro = null; ult = -1; torce = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .esq { stroke: var(--texto-secundario); stroke-width: 6; stroke-linecap: round; } .nova { stroke: var(--destaque); } .base { stroke-width: 1.8; } .A { fill: var(--acidos-suave); stroke: var(--acidos); } .T { fill: var(--erro-suave); stroke: var(--erro); } .G { fill: var(--solidos-suave); stroke: var(--solidos); } .C { fill: var(--redox-suave); stroke: var(--redox); }
  .pino { fill: var(--texto); } .furo { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.4; } .letra { font-size: 17px; } .ruim { opacity: 0.75; } .deg { stroke-width: 5; } .trilho { stroke: var(--borda); stroke-width: 5; stroke-linecap: round; }
</style>
