<script lang="ts">
  // Cena 4: pingar PCC ou CrO₃ em água sobre três álcoois; cada oxidação leva um H do O e um H do C.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { oxidar, type Alcool } from '../../lib/organica-09-alcoois-e-epoxidos';
  let { descricao }: { descricao: string } = $props();
  const M: { id: Alcool; x: number; nome: string; esq: string; dir: string }[] = [{ id: 'prim', x: 62, nome: 'primário', esq: 'H₃C', dir: 'H' }, { id: 'sec', x: 180, nome: 'secundário', esq: 'H₃C', dir: 'CH₃' }, { id: 'terc', x: 298, nome: 'terciário', esq: 'H₃C', dir: 'CH₃' }];
  let nv = $state<Record<Alcool, number>>({ prim: 0, sec: 0, terc: 0 }), gasto = $state<Record<Alcool, string>>({ prim: '', sec: '', terc: '' }), ult = $state<{ m: Alcool; r: string; de: number } | null>(null);
  function pinga(r: 'PCC' | 'CrO3', m: string) { const a = m as Alcool, de = nv[a], n = oxidar(a, de, r); ult = { m: a, r, de }; nv = { ...nv, [a]: n }; gasto = { ...gasto, [a]: n > de ? 'verde' : 'laranja' }; }
  const FIM: Record<Alcool, string[]> = { prim: ['etanol', 'etanal', 'ácido acético'], sec: ['propan-2-ol', 'propanona', ''], terc: ['terc-butanol', '', ''] };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Até onde oxida">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    {#each M as m (m.id)}{@const n = nv[m.id]}
      <rect x={m.x - 56} y="8" width="112" height="196" rx="12" class={`tubo ${gasto[m.id]}`} />
      <text x={m.x} y="30" text-anchor="middle" class="rot-b">{m.nome}</text>
      {#if n === 0}<path d={`M ${m.x} 104 V 74`} class="lig" /><text x={m.x} y="66" text-anchor="middle" class="simb">OH</text>{:else}<path d={`M ${m.x - 3.5} 102 V 74 M ${m.x + 3.5} 102 V 74`} class="lig" /><text x={m.x} y="66" text-anchor="middle" class="simb">O</text>{/if}
      <path d={`M ${m.x} 110 L ${m.x - 22} 126 M ${m.x} 110 L ${m.x + 22} 126`} class="lig" /><text x={m.x - 34} y="142" text-anchor="middle" class="simb">{m.esq}</text><text x={m.x + 32} y="142" text-anchor="middle" class="simb" class:h={m.dir === 'H' && n < 2}>{m.id === 'prim' && n === 2 ? 'OH' : m.dir}</text>
      {#if n === 0}<path d={`M ${m.x} 114 V 150`} class="lig" /><text x={m.x} y="168" text-anchor="middle" class="simb" class:h={m.id !== 'terc'}>{m.id === 'terc' ? 'CH₃' : 'H'}</text>{/if}
      <circle cx={m.x} cy="110" r="12" class="cc" /><text x={m.x} y="115" text-anchor="middle" class="bola-t">C</text>
      <text x={m.x} y="194" text-anchor="middle" class="rot">{FIM[m.id][n]}</text>
    {/each}
    {#each [['PCC', 'PCC, sem água'], ['CrO3', 'CrO₃ em água']] as const as [r, t], i (r)}<text x={106 + i * 148} y="320" text-anchor="middle" class="rot-b">{t}</text><Peca casa={{ x: 106 + i * 148, y: 262 }} w={64} h={72} raio={72} alvos={M.map((m) => ({ id: m.id, x: m.x, y: 116, nome: `álcool ${m.nome}` }))} mostrarLugares={false} rotulo={i ? 'Trióxido de cromo em água' : 'PCC em diclorometano'} aoencaixar={(m) => pinga(r, m)}><path d="M -9 -34 H 9 V -18 L 24 -4 V 30 H -24 V -4 L -9 -18 Z" class="fr" /><path d="M -22 4 H 22 V 28 H -22 Z" class="cr" /><text y="20" text-anchor="middle" class="bola-t">{i ? 'CrO₃' : 'PCC'}</text></Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !ult}Cada oxidação arranca um H do oxigênio e um H do carbono (em azul). Pingue os dois oxidantes nos três álcoois. Qual não vai reagir?
    {:else if ult.m === 'terc'}Continua laranja: nada reagiu. O carbono terciário não tem H para entregar.
    {:else if ult.m === 'sec'}{ult.de ? 'A cetona não tem mais H nesse carbono. Parou.' : 'Cetona. O laranja do cromo virou verde: ele recebeu os elétrons.'}
    {:else if ult.r === 'PCC'}{ult.de ? 'Sem água, o PCC não passa daqui.' : 'Aldeído, e para aí: sem água por perto, o PCC não segue adiante. Agora pingue CrO₃.'}
    {:else}{ult.de === 2 ? 'Ácido: já não há H para tirar.' : `${ult.de ? 'Seguiu' : 'Foi direto'} até o ácido. Em água, o aldeído vira hidrato, ganha outro OH e é oxidado de novo.`}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { nv = { prim: 0, sec: 0, terc: 0 }; gasto = { prim: '', sec: '', terc: '' }; ult = null; }}>Recomeçar</button>
</section>

<style>
  .tubo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.8; } .tubo.verde { fill: var(--acidos-suave); stroke: var(--acidos); } .tubo.laranja { fill: var(--aviso-suave); stroke: var(--aviso); } .cc { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .h { fill: var(--destaque); } .fr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; stroke-linejoin: round; } .cr { fill: var(--aviso-suave); }
</style>
