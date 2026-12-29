<script lang="ts">
  // Cena 3: duas bases contra quatro C–H. A vizinhança de carbonilas é que solta o H.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { arranca, dados } from '../../lib/organica-13-enois-e-enolatos';
  let { descricao }: { descricao: string } = $props();
  const Q = [...dados.acidos.lista].sort((a, b) => b.pKa - a.pKa), Y = (i: number) => 34 + i * 54, PK = { EtO: dados.bases.EtO, LDA: dados.bases.LDA };
  let r = $state<Record<string, string>>({}), u = $state({ id: '', b: '' as '' | 'EtO' | 'LDA' }), n = $state(0);
  const poe = (b: 'EtO' | 'LDA', id: string) => { r = { ...r, [id]: arranca(Q.find((q) => q.id === id)!.pKa, PK[b]) }; u = { id, b }; n++; };
  const res = $derived(r[u.id]), alvos = Q.map((q, i) => ({ id: q.id, x: 70, y: Y(i), nome: q.nome }));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quem arranca o H">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each Q as q, i (q.id)}{@const k = r[q.id]}<g transform={`translate(0 ${Y(i)})`}><path d="M 70 2 V -18" class="lig" />{#if q.co > 0}<path d="M 70 4 L 100 4 M 97 0 V -16 M 103 0 V -16" class="lig" /><circle cx="100" cy="-18" r="7" class="ox" />{:else}<path d="M 70 4 H 98" class="lig" />{/if}{#if q.co > 1}<path d="M 70 4 L 40 4 M 37 0 V -16 M 43 0 V -16" class="lig" /><circle cx="40" cy="-18" r="7" class="ox" />{:else}<path d="M 70 4 H 44" class="lig" />{/if}<circle cx="70" cy="4" r="9" class="c" /><circle cx="70" cy="-19" r="8" class="h" class:foi={k === 'tudo'} />
        <text x="128" y="-10" class="rot-b">{q.nome}</text>{#each Array.from({ length: 10 }) as _, j (j)}<circle cx={134 + j * 21} cy="8" r="7" class="b" class:on={k === 'tudo'} class:tr={k === 'traco' && j === 0} />{/each}</g>{/each}
    <path d="M 10 232 H 350" class="guia-c" />
    <Peca casa={{ x: 96, y: 276 }} w={60} h={60} raio={30} mostrarLugares={false} {alvos} rotulo="Etóxido" aoencaixar={(k) => poe('EtO', k)}><circle r="21" class="b2" /><text y="5" text-anchor="middle" class="bola-t">EtO⁻</text></Peca><text x="96" y="318" text-anchor="middle" class="rot">base forte</text>
    <Peca casa={{ x: 254, y: 276 }} w={90} h={60} raio={30} mostrarLugares={false} {alvos} rotulo="LDA" aoencaixar={(k) => poe('LDA', k)}><path d="M -40 -12 q 10 -12 22 0 q 18 -8 36 0 q 12 -12 22 0 q 8 12 -4 24 q -36 10 -72 0 q -12 -12 -4 -24 Z" class="b2" /><text y="6" text-anchor="middle" class="rot-b">LDA</text></Peca><text x="254" y="318" text-anchor="middle" class="rot">base fortíssima</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !n}Os dez pontos são dez moléculas. Leve uma base a cada C–H e veja quantas perdem o H. Repare nas carbonilas vizinhas.
    {:else if u.id === 'etano'}Nada. Sem carbonila ao lado, a carga não teria onde ficar: pKₐ 60. Nem a LDA consegue.
    {:else if u.id === 'acetona' && res === 'traco'}Só um traço, cerca de 0,1%. Uma carbonila baixou o pKₐ de 60 para 19,3, mas o etóxido ainda é fraco para ela.
    {:else if u.id === 'acetona'}Todas! A LDA transforma a cetona inteira em enolato, e não sobra cetona para reagir com ele.
    {:else if u.b === 'EtO'}Todas, e com uma base comum. Duas carbonilas dividem a carga: pKₐ {u.id === 'malonato' ? 13 : 9}.
    {:else}Todas. Mas aqui a LDA é exagero: experimente o etóxido.{/if}
  </p>
</section>

<style>
  .c { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .ox { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.2; } .h { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.2; } .h.foi { fill: none; stroke-dasharray: 3 3; } .b { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .b.on { fill: var(--acidos); stroke: var(--acidos); } .b.tr { fill: var(--acidos); fill-opacity: 0.25; stroke: var(--acidos); } .b2 { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.4; }
</style>
