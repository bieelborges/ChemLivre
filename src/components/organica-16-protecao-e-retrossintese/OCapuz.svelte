<script lang="ts">
  // Âncora: 3-bromo-1-propanol. O OH destrói o Grignard; cobrir, reagir, descobrir.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  type K = 'si' | 'mg' | 'ald' | 'h';
  let f = $state(0), erro = $state(''); // 0 livre, 1 coberto, 2 Grignard, 3 unido, 4 descoberto; 9 estragado
  const P: { id: K; t: string; n: string; s: string }[] = [{ id: 'mg', t: 'Mg', n: 'Magnésio', s: 'magnésio' }, { id: 'si', t: 'Me₃SiCl', n: 'Clorossilano', s: 'silano' }, { id: 'ald', t: 'CH₃CHO', n: 'Acetaldeído', s: 'aldeído' }, { id: 'h', t: 'H₃O⁺', n: 'Ácido', s: 'ácido' }];
  function poe(k: K) {
    if (f === 9 || f === 4) return; erro = '';
    if (f === 0) { if (k === 'mg') f = 9; else if (k === 'si') f = 1; else erro = 'nada'; }
    else if (f === 1) { if (k === 'mg') f = 2; else if (k === 'h') { f = 0; erro = 'cedo'; } else erro = k === 'si' ? 'ja' : 'nada'; }
    else if (f === 2) { if (k === 'ald') f = 3; else if (k === 'h') f = 9; else erro = 'ja'; }
    else if (f === 3) { if (k === 'h') f = 4; else erro = 'ja'; }
  }
  const cap = $derived(f === 1 || f === 2 || f === 3);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O capuz">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    <path d={f >= 3 && f !== 9 ? 'M 62 118 L 104 96 L 146 118 L 188 96 L 230 118 L 272 96 L 314 118 M 272 96 V 60' : 'M 78 118 L 128 92 L 178 118 L 228 92 L 278 118'} class="lig cad" />
    {#if f >= 3 && f !== 9}<path d="M 230 118 L 272 96" class="nov" /><circle cx="272" cy="50" r="18" class="oh" /><text x="272" y="55" text-anchor="middle" class="bola-t">OH</text><text x="322" y="138" text-anchor="middle" class="rot">CH₃</text>
    {:else}<circle cx="284" cy="120" r="21" class={f === 2 ? 'mg' : f === 9 ? 'hh' : 'br'} /><text x="284" y="125" text-anchor="middle" class="bola-t">{f === 2 ? 'MgBr' : f === 9 ? 'H' : 'Br'}</text>{/if}
    <circle cx={f >= 3 && f !== 9 ? 56 : 72} cy="122" r="18" class="oh" /><text x={f >= 3 && f !== 9 ? 56 : 72} y="127" text-anchor="middle" class="bola-t">{cap || f === 9 ? 'O' : 'OH'}</text>{#if cap}<path d={`M ${f === 3 ? 26 : 42} 128 C ${f === 3 ? 26 : 42} 74 ${f === 3 ? 86 : 102} 74 ${f === 3 ? 86 : 102} 128 Z`} class="cap" /><text x={f === 3 ? 56 : 72} y="118" text-anchor="middle" class="bola-t">Si</text>{/if}
    <text x="180" y="176" text-anchor="middle" class="rot-b">{f === 9 ? 'propanol, sem utilidade' : f === 0 ? '3-bromo-1-propanol' : f === 1 ? 'álcool coberto' : f === 2 ? 'reagente de Grignard' : f === 3 ? 'ligação C–C nova' : '1,4-pentanodiol'}</text>
    {#each P as p, i (p.id)}<Peca casa={{ x: 50 + i * 87, y: 236 }} w={80} h={54} raio={96} mostrarLugares={false} alvos={[{ id: 'm', x: 178, y: 106, nome: 'molécula' }]} rotulo={p.n} aoencaixar={() => poe(p.id)}><rect x="-38" y="-20" width="76" height="40" rx="12" class={'fr ' + p.id} /><text y="5" text-anchor="middle" class="bola-t">{p.t}</text></Peca><text x={50 + i * 87} y="282" text-anchor="middle" class="rot">{p.s}</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f === 9}Estragou: C–MgBr é base forte e pegou um H ácido que estava à mão. O bromo virou H. Recomece e pense no que fazer com o OH antes.
    {:else if f === 4}O capuz saiu e o OH voltou intacto. Cobrir, reagir, descobrir: dois passos a mais que tornaram a reação possível.
    {:else if f === 3}O carbono com magnésio atacou o aldeído. Falta devolver o OH original.
    {:else if f === 2}O Grignard sobreviveu, porque não há H ácido por perto. Agora dê a ele uma carbonila.
    {:else if erro === 'cedo'}O ácido tirou o capuz antes da hora. Voltamos ao começo.
    {:else if erro === 'ja'}Nada muda com isto agora. Que parte ainda precisa reagir?
    {:else if erro}Sem reação útil. O carbono do bromo ainda não ataca ninguém.
    {:else if f === 1}OH coberto pelo silício: sem H ácido. Agora o outro lado pode trabalhar.
    {:else}Meta: ligar o carbono do bromo ao acetaldeído, por Grignard. Cuidado com o OH na outra ponta. Leve os frascos à molécula.{/if}
  </p>
  {#if f}<button type="button" class="recomecar" onclick={() => { f = 0; erro = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .cad { stroke-width: 3; fill: none; } .oh { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .br { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.4; } .mg { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.8; } .hh { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.4; } .cap { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 3; } .nov { stroke: var(--acidos); stroke-width: 6; stroke-linecap: round; } .fr { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .fr.si { stroke: var(--redox); } .fr.mg { stroke: var(--destaque); fill: var(--superficie); } .fr.h { stroke: var(--erro); } .bola-t { font-size: 12px; }
</style>
