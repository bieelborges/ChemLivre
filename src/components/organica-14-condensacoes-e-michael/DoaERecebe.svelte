<script lang="ts">
  // Âncora: aldólica do acetaldeído. Uma molécula perde H e ataca; a outra recebe; o calor tira água.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  let f = $state(0), erro = $state('');
  const D = { x: 96, y: 206 };
  const base = (k: string) => { if (k === 'a') { f = 1; erro = ''; } else erro = 'cho'; }, junta = (k: string) => { if (k === 'c') { f = 2; erro = ''; } else erro = k; };
</script>

{#snippet at(x: number, y: number, t: string, k: string)}<circle cx={x} cy={y} r="16" class={'g ' + k} /><text {x} y={y + 5} text-anchor="middle" class="bola-t">{t}</text>{/snippet}
{#snippet doador(t: string)}<path d="M 0 0 L -46 -26 M -50 -26 V -78 M -42 -26 V -78" class="lig" />{@render at(-46, -26, 'CH', '')}{@render at(-46, -80, 'O', 'o')}{@render at(0, 0, t, f === 1 ? 'n' : '')}{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Uma doa, a outra recebe">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    {#if f < 2}<path d="M 246 96 L 292 122 M 242 96 V 44 M 250 96 V 44" class="lig" />{@render at(292, 122, 'CH₃', '')}{@render at(246, 42, 'O', 'o')}{@render at(246, 96, 'CH', 'e')}<text x="292" y="160" text-anchor="middle" class="rot">recebe</text>
      {#if f === 0}<g transform={`translate(${D.x} ${D.y})`}>{@render doador('CH₂')}<path d="M 12 10 L 30 24" class="lig" />{@render at(40, 32, 'H', 'h')}</g><text x="96" y="288" text-anchor="middle" class="rot">doa</text><Peca casa={{ x: 268, y: 254 }} w={60} h={60} raio={40} mostrarLugares={false} alvos={[{ id: 'a', x: D.x + 32, y: D.y + 26, nome: 'H do carbono vizinho' }, { id: 'cho', x: D.x - 46, y: D.y - 30, nome: 'H da carbonila' }]} rotulo="Hidróxido" aoencaixar={base}><circle r="21" class="g oh" /><text y="5" text-anchor="middle" class="bola-t">OH⁻</text></Peca>
      {:else}<Peca casa={D} w={110} h={120} raio={38} mostrarLugares={false} alvos={[{ id: 'c', x: 224, y: 110, nome: 'carbono da carbonila' }, { id: 'm', x: 300, y: 130, nome: 'grupo CH₃' }, { id: 'o', x: 226, y: 36, nome: 'oxigênio' }]} rotulo="Enolato" aoencaixar={junta}>{@render doador('CH₂⁻')}</Peca>{/if}
    {:else}<g transform="translate(-26 34)"><path d="M 154 96 L 200 122 L 246 96 L 292 122 M 150 96 V 44 M 158 96 V 44" class="lig" />{#if f === 2}<path d="M 246 96 V 44" class="lig" /><path d="M 200 122 L 246 96" class="nov" />{@render at(246, 42, 'OH', 'o')}{:else}<path d="M 203 129 L 249 103" class="nov" /><path d="M 200 122 L 246 96" class="nov" />{/if}{@render at(154, 96, 'CH', '')}{@render at(154, 42, 'O', 'o')}{@render at(200, 122, f === 2 ? 'CH₂' : 'CH', '')}{@render at(246, 96, 'CH', '')}{@render at(292, 122, 'CH₃', '')}</g>
      {#if f === 3}<circle cx="292" cy="56" r="19" class="agua" /><text x="292" y="61" text-anchor="middle" class="bola-t">H₂O</text>{/if}<text x="180" y="212" text-anchor="middle" class="rot-b">{f === 2 ? '3-hidroxibutanal' : '2-butenal'}</text><text x="180" y="232" text-anchor="middle" class="rot">{f === 2 ? 'aldol: aldeído e álcool' : 'dupla conjugada com C=O'}</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f === 3}Saiu água, e a dupla nova ficou ao lado da C=O. É daí que vem o nome condensação. Duas moléculas de dois carbonos viraram uma de quatro.
    {:else if f === 2}Ligação C–C nova, em destaque. O produto tem C=O e OH com um carbono entre eles. E se aquecer?
    {:else if erro === 'cho'}Este H não sai: preso ao próprio C=O, a carga não teria para onde ir. Tente o do carbono vizinho.
    {:else if erro === 'm'}O CH₃ não recebe: já tem quatro ligações e nenhum lado positivo. Procure o carbono que o oxigênio esvaziou.
    {:else if erro === 'o'}O oxigênio já é rico em elétrons e repele o enolato. Mire o carbono ligado a ele.
    {:else if f === 1}Agora o carbono tem elétrons de sobra. Leve o enolato até a parte da outra molécula que quer elétrons.
    {:else}Duas moléculas iguais de acetaldeído. Uma vai doar, a outra receber. Comece com a base: que H ela tira?{/if}
  </p>
  {#if f === 2}<button type="button" class="recomecar" onclick={() => (f = 3)}>Aquecer</button>{:else if f === 3}<button type="button" class="recomecar" onclick={() => { f = 0; erro = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .g.o { fill: var(--erro-suave); stroke: var(--erro); } .g.h, .g.oh, .g.n { fill: var(--destaque-suave); stroke: var(--destaque); } .g.e { fill: var(--aviso-suave); stroke: var(--aviso); } .nov { stroke: var(--acidos); stroke-width: 5; stroke-linecap: round; } .agua { fill: none; stroke: var(--destaque); stroke-width: 2.2; stroke-dasharray: 4 3; }
</style>
