<script lang="ts">
  // Cena 2: a lançadeira da carnitina, e a trava do malonil-CoA que impede fazer e queimar gordura ao mesmo tempo.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  // 0 acil-CoA fora; 1 acil-carnitina fora; 2 acil-carnitina dentro; 3 acil-CoA dentro; 4 nova cadeia, malonil por pôr; 5 travada
  let s = $state(0), erro = $state(0);
  const P = $derived([{ x: 108, y: 84 }, { x: 108, y: 84 }, { x: 180, y: 226 }, { x: 180, y: 226 }, { x: 108, y: 84 }, { x: 108, y: 84 }][s]), car = $derived(s === 1 || s === 2);
</script>

{#snippet gordo(carn: boolean)}<path d="M -46 4 l 10 -9 l 10 9 l 10 -9 l 10 9 l 10 -9 l 10 9" class="cad" />{#if carn}<rect x="14" y="-14" width="34" height="28" rx="7" class="carn" /><text x="31" y="4" text-anchor="middle" class="mini">carn</text>{:else}<circle cx="31" r="17" class="coa" /><text x="31" y="4" text-anchor="middle" class="mini">CoA</text>{/if}{/snippet}
<section role="group" class="bloco fv" data-area="acidos" aria-label="O passaporte">
  <svg viewBox="0 0 360 312" class="cena-svg" role="group" aria-label={descricao}>
    <text x="8" y="22" class="rot">fora da mitocôndria</text><text x="8" y="302" class="rot">dentro: aqui se queima</text>
    <rect x="0" y="146" width="150" height="26" class="mem" /><rect x="210" y="146" width="150" height="26" class="mem" /><rect x="150" y="134" width="14" height="50" rx="6" class="porta" /><rect x="196" y="134" width="14" height="50" rx="6" class="porta" />
    <!-- enzima que troca CoA por carnitina -->
    <path d="M 40 58 Q 108 30 176 58" class="enz" class:presa={s === 5} />{#if s === 5}<circle cx="108" cy="44" r="15" class="malo" /><text x="108" y="48" text-anchor="middle" class="mini">mal</text>{/if}
    {#if s === 3 || s >= 4}<g transform="translate(180 226)" opacity={s >= 4 ? 0.45 : 1}>{@render gordo(false)}</g>{/if}
    {#if s !== 3}<Peca casa={P} w={100} h={48} raio={46} mostrarLugares={false} alvos={s === 2 ? [{ id: 'fora', x: 180, y: 90, nome: 'para fora' }] : [{ id: 'porta', x: 180, y: 180, nome: 'porta da membrana' }]} rotulo={car ? 'Ácido graxo com carnitina' : 'Ácido graxo com CoA'} aoencaixar={() => { if (s === 1) { s = 2; erro = 0; } else if (s === 2) erro = 3; else erro = 1; }}>{@render gordo(car)}</Peca>{/if}
    {#if s === 0 || s >= 4}<Peca casa={{ x: 300, y: 84 }} w={60} h={48} raio={48} mostrarLugares={false} alvos={[{ id: 'a', x: 128, y: 84, nome: 'ácido graxo' }]} rotulo="Carnitina" aoencaixar={() => { if (s === 0 || s === 4) { if (s === 4) erro = 4; else { s = 1; erro = 0; } } else erro = 2; }}><rect x="-24" y="-15" width="48" height="30" rx="8" class="carn" /><text y="4" text-anchor="middle" class="mini">carnitina</text></Peca>{/if}
    {#if s === 2}<Peca casa={{ x: 308, y: 240 }} w={52} h={52} raio={50} mostrarLugares={false} alvos={[{ id: 'a', x: 200, y: 226, nome: 'ácido graxo' }]} rotulo="CoA de dentro" aoencaixar={() => { s = 3; erro = 0; }}><circle r="19" class="coa" /><text y="4" text-anchor="middle" class="mini">CoA</text></Peca>{/if}
    {#if s === 4}<Peca casa={{ x: 300, y: 30 }} w={64} h={44} raio={44} mostrarLugares={true} alvos={[{ id: 'e', x: 108, y: 44, nome: 'enzima da troca' }]} rotulo="Malonil-CoA" aoencaixar={() => { s = 5; erro = 0; }}><rect x="-32" y="-14" width="64" height="28" rx="14" class="malo" /><text y="4" text-anchor="middle" class="mini">malonil-CoA</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if s === 5}{erro === 2 ? 'Travada: sem a troca, nada entra.' : erro === 1 ? 'Com CoA a porta não abre.' : 'Malonil-CoA na enzima: porta fechada.'} Enquanto a célula fabrica gordura, não queima a que acabou de fazer.
    {:else if s === 4}{erro === 4 ? 'Espere: a célula está cheia de açúcar e fabrica gordura. Ponha antes o malonil-CoA na enzima e veja.' : erro === 1 ? 'Com CoA não passa. E desta vez há outra peça na mesa.' : 'Outra cadeia chegou, mas a célula agora fabrica gordura, e sobra malonil-CoA. Leve-o à enzima do alto.'}
    {:else if s === 3}Chegou: ácido graxo com CoA, agora do lado de dentro. A carnitina volta e busca outro.
    {:else if s === 2}{erro === 3 ? 'Ele não volta por conta própria. ' : ''}Passou. Para queimar, a cadeia precisa de CoA outra vez. Há um lá dentro.
    {:else if s === 1}Trocou: saiu o CoA, entrou a carnitina. Tente a porta de novo.
    {:else if erro === 1}A porta recusa: preso ao CoA, o ácido graxo não atravessa a membrana. Que tal outro passaporte?
    {:else}Leve o ácido graxo para dentro da mitocôndria, pela porta do meio.{/if}
  </p>
  {#if s === 3}<button type="button" class="recomecar" onclick={() => { s = 4; erro = 0; }}>Mandar outra cadeia</button>{:else if s === 5}<button type="button" class="recomecar" onclick={() => { s = 0; erro = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .mem { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 1.6; } .porta { fill: var(--acidos); } .cad { fill: none; stroke: var(--texto); stroke-width: 3.4; } .coa { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.4; } .carn { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .malo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .mini { font-size: 10px; font-weight: 700; fill: var(--texto); } .enz { fill: none; stroke: var(--acidos); stroke-width: 12; stroke-linecap: round; opacity: 0.8; } .enz.presa { stroke: var(--texto-secundario); }
</style>
