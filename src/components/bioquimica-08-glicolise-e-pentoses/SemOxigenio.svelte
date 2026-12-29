<script lang="ts">
  // Cena 3: sem oxigênio, o NAD⁺ acaba; levar o piruvato a lactato ou etanol devolve NAD⁺ e a glicólise anda.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  let gli = $state(4), nad = $state(4), pir = $state(0), lac = $state(0), eta = $state(0), travou = $state(false), fim = $state<string | null>(null);
  const atp = $derived((4 - gli) * 2);
  function entra() { if (nad < 2) { travou = true; return; } nad -= 2; pir += 2; gli -= 1; travou = false; fim = null; }
  function sai(id: string) { if (pir < 2) return; pir -= 2; nad += 2; travou = false; fim = id; if (id === 'lac') lac += 2; else eta += 2; }
  const zera = () => { gli = 4; nad = 4; pir = 0; lac = 0; eta = 0; travou = false; fim = null; };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Sem oxigênio">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="96" y="22" width="168" height="292" rx="26" class="cel" /><text x="180" y="42" text-anchor="middle" class="rot-b">célula sem O₂</text>
    <rect x="126" y="56" width="108" height="54" rx="12" class="via" class:presa={travou} /><text x="180" y="80" text-anchor="middle" class="rot-b">glicólise</text><text x="180" y="99" text-anchor="middle" class="rot">{atp} ATP</text>
    {#each [0, 1, 2, 3] as i (i)}<g style={`transform:translate(${126 + i * 36}px,150px)`}><circle r="16" class="nad" class:cheio={i >= nad} /><text y="4" text-anchor="middle" class="mini">{i >= nad ? 'NADH' : 'NAD⁺'}</text></g>{/each}
    {#each Array.from({ length: gli }) as _, i (i)}{#if i < gli - 1}<polygon points="0,-13 11,-6 11,6 0,13 -11,6 -11,-6" transform={`translate(${34 + (i % 2) * 30} ${96 + Math.floor(i / 2) * 34})`} class="gl" />{/if}{/each}<text x="8" y="40" class="rot-b">glicose</text>
    <text x="8" y="306" class="rot-b">músculo</text><text x="8" y="324" class="rot">lactato: {lac}</text><path d="M 96 262 H 66" class="porta" />
    <text x="352" y="306" text-anchor="end" class="rot-b">levedura</text><text x="352" y="324" text-anchor="end" class="rot">etanol + CO₂: {eta}</text><path d="M 264 262 H 294" class="porta" />
    {#each Array.from({ length: Math.max(0, pir - 2) }) as _, i (i)}<path d={`M ${150 + i * 34} 234 h 26`} class="pi" />{/each}<text x="180" y="196" text-anchor="middle" class="rot">piruvato: {pir}</text>
    {#if gli > 0}<Peca casa={{ x: 40, y: 64 }} w={52} h={48} raio={60} alvos={[{ id: 'via', x: 180, y: 84, nome: 'glicólise' }]} rotulo="Glicose" aoencaixar={entra}><polygon points="0,-15 13,-7 13,7 0,15 -13,7 -13,-7" class="gl" /></Peca>{/if}
    {#if pir > 0}<Peca casa={{ x: 180, y: 262 }} w={64} h={44} raio={56} alvos={[{ id: 'lac', x: 40, y: 262, nome: 'saída do músculo, lactato' }, { id: 'eta', x: 320, y: 262, nome: 'saída da levedura, etanol' }]} rotulo="Dois piruvatos" aoencaixar={sai}><rect x="-26" y="-12" width="52" height="24" rx="12" class="pv" /><text y="4" text-anchor="middle" class="mini">2 × C₃</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if gli === 0 && nad === 4}Quatro glicoses, 8 ATP e o NAD⁺ inteiro de volta. O lactato e o álcool não são o objetivo: são o preço para continuar.
    {:else if travou}Parou! Sobra glicose, mas todo o NAD⁺ virou NADH, e o passo 6 não anda sem ele. Leve o piruvato até uma das saídas.
    {:else if fim === 'lac'}O piruvato recebeu os elétrons do NADH e virou lactato. Voltaram dois NAD⁺: dá para queimar mais uma glicose.
    {:else if fim === 'eta'}Saiu CO₂, e o resto recebeu os elétrons e virou etanol. É o pão que cresce e a cerveja que fermenta. Dois NAD⁺ de volta.
    {:else if gli < 4}Mais 2 ATP, mas dois NAD⁺ viraram NADH. Ponha outra glicose. Até quando dá?
    {:else}Sem oxigênio, ainda dá para tirar ATP da glicose. Arraste uma até a glicólise e vigie o NAD⁺.{/if}
  </p>
  {#if gli < 4}<button type="button" class="recomecar" onclick={zera}>Recomeçar</button>{/if}
</section>

<style>
  .cel { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .via { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.2; } .via.presa { fill: var(--erro-suave, var(--superficie)); stroke: var(--erro); } .nad { fill: var(--superficie); stroke: var(--redox); stroke-width: 2; } .nad.cheio { fill: var(--redox-suave); } .mini { font-size: 9.5px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .gl { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .pv { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; } .pi { stroke: var(--acidos); stroke-width: 9; stroke-linecap: round; } .porta { stroke: var(--destaque); stroke-width: 5; stroke-linecap: round; }
  @media (max-width: 520px) { .mini { font-size: 10.5px; } }
</style>
