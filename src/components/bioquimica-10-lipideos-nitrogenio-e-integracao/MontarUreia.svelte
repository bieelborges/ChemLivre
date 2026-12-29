<script lang="ts">
  // Cena 4: ciclo da ureia. A ornitina carrega a peça; um N vem da amônia, o outro do aspartato; a água solta a ureia.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  // 0 vazia; 1 citrulina (C=O e um N); 2 arginina; 3 ureia solta
  let s = $state(0), v = $state(0), erro = $state('');
  const usa = (q: string) => { erro = ''; if (q === 'am') { if (s === 0) { s = 1; v++; } else erro = s === 1 ? 'am2' : 'cheio'; } else if (q === 'asp') { if (s === 1) s = 2; else erro = s === 0 ? 'cedo' : 'cheio'; } else if (s === 2) s = 3; else erro = 'agua'; };
  const fos = $derived((v - (s ? 1 : 0)) * 4 + [0, 2, 4, 4][s]), T = { x: 206, y: 128 };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Montar ureia">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <!-- braço da ornitina -->
    <path d="M 14 128 h 14 l 12 -12 l 14 12 l 14 -12 l 14 12 h 20" class="braco" /><text x="54" y="160" text-anchor="middle" class="rot">ornitina</text><circle cx="112" cy="128" r="15" class="no" /><text x="112" y="133" text-anchor="middle" class="simb">N</text>
    {#if s === 1 || s === 2}<path d="M 127 128 H 164" class="lig" />{/if}{#if s}{@const dx = s === 3 ? 44 : 0}<g transform={`translate(${dx} 0)`}><path d={s === 2 ? 'M 180 128 L 214 92 M 180 128 L 214 164' : 'M 176 128 L 210 92 M 184 124 L 216 90'} class="lig" />{#if s === 3}<path d="M 180 128 L 214 164 M 178 128 H 148" class="lig" />{/if}<circle cx="178" cy="128" r="15" class="cc" /><text x="178" y="133" text-anchor="middle" class="simb">C</text>
      {#if s === 2}<circle cx="220" cy="88" r="17" class="n2" /><text x="220" y="93" text-anchor="middle" class="mini">NH₂⁺</text>{:else}<circle cx="220" cy="86" r="15" class="oo" /><text x="220" y="91" text-anchor="middle" class="simb">O</text>{/if}{#if s === 1}<path d="M 180 128 L 214 164" class="lig" />{/if}<circle cx="220" cy="168" r="17" class="n1" /><text x="220" y="172" text-anchor="middle" class="mini">NH₂</text>{#if s === 3}<circle cx="140" cy="128" r="17" class="n2" transform="translate(-4 0)" /><text x="136" y="132" text-anchor="middle" class="mini">NH₂</text>{/if}</g>{:else}<circle cx={T.x} cy={T.y} r="34" class="lugar" />{/if}
    {#if s === 2 || s === 3}<rect x="278" y="38" width="74" height="28" rx="14" class="esq" /><text x="315" y="56" text-anchor="middle" class="mini">fumarato</text>{/if}
    <text x="10" y="24" class="rot-b">{['ornitina', 'citrulina', 'arginina', 'ureia + ornitina'][s]}</text><text x="350" y="24" text-anchor="end" class="rot-b">{fos} fosfatos gastos</text>{#if s === 3}<text x="226" y="210" text-anchor="middle" class="rot-b">ureia, para a urina</text>{/if}
    <path d="M 8 226 H 352" class="eixo" />
    <Peca casa={{ x: 62, y: 268 }} w={94} h={52} raio={64} mostrarLugares={false} alvos={[{ id: 't', ...T, nome: 'braço da ornitina' }]} rotulo="Amônia com CO₂" aoencaixar={() => usa('am')}><circle cx="-24" r="19" class="n1" /><text x="-24" y="4" text-anchor="middle" class="mini">NH₃</text><circle cx="20" r="19" class="cc" /><text x="20" y="4" text-anchor="middle" class="mini">CO₂</text></Peca><Peca casa={{ x: 184, y: 268 }} w={92} h={52} raio={64} mostrarLugares={false} alvos={[{ id: 't', ...T, nome: 'braço da ornitina' }]} rotulo="Aspartato" aoencaixar={() => usa('asp')}><rect x="-18" y="-14" width="62" height="28" rx="14" class="esq" /><text x="16" y="4" text-anchor="middle" class="mini">aspart.</text><circle cx="-28" r="17" class="n2" /><text x="-28" y="4" text-anchor="middle" class="mini">NH₂</text></Peca><Peca casa={{ x: 306, y: 268 }} w={64} h={52} raio={64} mostrarLugares={false} alvos={[{ id: 't', ...T, nome: 'braço da ornitina' }]} rotulo="Água" aoencaixar={() => usa('ag')}><path d="M 0 -22 Q 20 6 0 17 Q -20 6 0 -22 Z" class="agua" /><text y="8" text-anchor="middle" class="mini">H₂O</text></Peca>
    <text x="62" y="316" text-anchor="middle" class="rot">1º N, tóxico solto</text><text x="184" y="316" text-anchor="middle" class="rot">2º N</text><text x="306" y="316" text-anchor="middle" class="rot">corta</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if erro === 'am2'}O segundo nitrogênio não entra como amônia: a enzima só o aceita de um aminoácido. Qual está na mesa?
    {:else if erro === 'cedo'}Falta a primeira peça: um carbono com um nitrogênio, vindos de CO₂ e amônia.
    {:else if erro === 'agua'}Ainda não há o que cortar: a água só solta a ureia da arginina, com os dois nitrogênios.
    {:else if erro}Os dois nitrogênios já estão aqui. Falta soltar a ureia.
    {:else if s === 3}Ureia: um carbono e dois N, um da amônia e outro do aspartato. A ornitina está livre para outra volta.
    {:else if s === 2}Entrou o nitrogênio do aspartato; o resto dele saiu como fumarato. Isto é arginina. Como soltar a ureia?
    {:else if s === 1}Citrulina: a ornitina segura C e um nitrogênio, a preço de 2 fosfatos. De onde virá o segundo N?
    {:else}Amônia no sangue é veneno. Monte uma ureia no braço da ornitina. Que peça vem primeiro?{/if}
  </p>
  {#if s === 3}<button type="button" class="recomecar" onclick={() => { s = 0; v = 0; erro = ''; }}>Outra volta</button>{/if}
</section>

<style>
  .braco { fill: none; stroke: var(--texto); stroke-width: 5; stroke-linejoin: round; } .no { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.4; } .cc { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .n1 { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.6; } .n2 { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.6; } .esq { fill: var(--superficie); stroke: var(--redox); stroke-width: 2.2; } .agua { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.2; } .mini { font-size: 10px; font-weight: 700; fill: var(--texto); }
</style>
