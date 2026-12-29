<script lang="ts">
  // Cena 2: reação de Heck. O alceno entra entre Pd e anel; depois sai um H vizinho ao Pd.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Anel from '../figura-viva/Anel.svelte';
  let { descricao }: { descricao: string } = $props();
  let f = $state(0), lado = $state(''), erro = $state('');
  const poe = (k: string) => { if (k === 'cheio') { lado = 'cheio'; } else { lado = 'ponta'; f = 1; erro = ''; } };
  const tira = (k: string) => { if (k === 'viz') { f = 2; erro = ''; } else erro = k; };
</script>

{#snippet h(x: number, y: number, k: string, nome: string)}<!-- svelte-ignore a11y_click_events_have_key_events -->
  <g role="button" tabindex="0" class="toque" aria-label={nome} onclick={() => tira(k)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tira(k); } }}><rect x={x - 23} y={y - 23} width="46" height="46" fill="transparent" /><circle cx={x} cy={y} r="13" class="hh" class:err={erro === k} /><text {x} y={y + 5} text-anchor="middle" class="bola-t">H</text></g>{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="O alceno entra na mesa">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    {#if f === 0}<path d="M 96 226 L 180 196 M 98 234 L 182 204 M 180 200 L 246 226" class="lig" /><circle cx="96" cy="230" r="19" class="g" /><text x="96" y="235" text-anchor="middle" class="bola-t">CH₂</text><circle cx="180" cy="200" r="19" class="g" /><text x="180" y="205" text-anchor="middle" class="bola-t">CH</text><rect x="222" y="212" width="70" height="30" rx="15" class="g" /><text x="257" y="232" text-anchor="middle" class="bola-t">CO₂R</text><text x="180" y="272" text-anchor="middle" class="rot">acrilato</text>
      <Peca casa={{ x: 150, y: 72 }} w={150} h={80} raio={70} mostrarLugares={false} alvos={[{ id: 'ponta', x: 132, y: 164, nome: 'anel na ponta CH₂, paládio no CH' }, { id: 'cheio', x: 226, y: 150, nome: 'anel no CH, paládio na ponta CH₂' }]} rotulo="Anel e paládio" aoencaixar={poe}><path d="M -26 0 H 34" class="lig" /><g class="a"><Anel x={-48} y={0} r={24} /></g><circle cx="52" cy="0" r="22" class="pd" /><text x="52" y="5" text-anchor="middle" class="bola-t">Pd</text></Peca>
    {:else if f === 1}<path d="M 86 150 L 142 122 L 212 152 L 276 124 M 212 152 V 204 M 212 152 L 246 194" class="lig" /><path d="M 86 150 L 142 122" class="nov" /><g class="a"><Anel x={62} y={160} r={24} /></g><circle cx="142" cy="122" r="16" class="g" /><text x="142" y="127" text-anchor="middle" class="bola-t">CH</text><circle cx="212" cy="152" r="16" class="g" /><text x="212" y="157" text-anchor="middle" class="bola-t">C</text><rect x="258" y="104" width="70" height="30" rx="15" class="g" /><text x="293" y="124" text-anchor="middle" class="bola-t">CO₂R</text><circle cx="212" cy="222" r="22" class="pd" /><text x="212" y="227" text-anchor="middle" class="bola-t">Pd</text>{@render h(148, 60, 'viz', 'H do carbono vizinho ao que segura o paládio')}{@render h(264, 206, 'mesmo', 'H do próprio carbono que segura o paládio')}{@render h(62, 226, 'anel', 'H do anel')}<path d="M 62 185 V 212" class="lig" /><path d="M 142 106 L 147 74" class="lig" />
    {:else}<path d="M 100 142 L 156 112 M 154 108 L 214 138 M 150 117 L 210 147 M 212 142 L 266 112" class="lig" /><g class="a"><Anel x={78} y={152} r={24} /></g><circle cx="156" cy="112" r="16" class="g" /><text x="156" y="117" text-anchor="middle" class="bola-t">CH</text><circle cx="212" cy="142" r="16" class="g" /><text x="212" y="147" text-anchor="middle" class="bola-t">CH</text><rect x="250" y="92" width="70" height="30" rx="15" class="g" /><text x="285" y="112" text-anchor="middle" class="bola-t">CO₂R</text><text x="190" y="206" text-anchor="middle" class="rot-b">cinamato, dupla trans</text><circle cx="130" cy="246" r="20" class="pd" /><text x="130" y="251" text-anchor="middle" class="bola-t">Pd</text><text x="160" y="251" class="rot">leva o H, e a base o retira</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f === 2}O paládio levou o H, e a dupla renasceu com o anel no lugar de um hidrogênio. Os grupos grandes ficam em lados opostos.
    {:else if erro === 'mesmo'}Este H está no mesmo carbono do paládio: tirá-lo não deixa dupla. Olhe para o vizinho.
    {:else if erro === 'anel'}O H do anel está longe, e o anel não quer perder nada. A dupla nasce entre dois carbonos vizinhos da cadeia.
    {:else if f === 1}O alceno entrou no meio: anel na ponta, paládio ao lado. Agora o paládio precisa de um H para sair. Toque no H certo.
    {:else if lado === 'cheio'}Apertado: o anel ficaria no carbono que já tem um grupo. Tente a outra posição.
    {:else}O paládio já carrega um anel. Solte o par sobre a dupla: em qual carbono fica o anel?{/if}
  </p>
  {#if f === 2}<button type="button" class="recomecar" onclick={() => { f = 0; lado = ''; erro = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .pd { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 3; } .hh { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .hh.err { fill: var(--erro-suave); stroke: var(--erro); } .nov { stroke: var(--acidos); stroke-width: 6; } .a :global(.an) { fill: var(--redox-suave); }
</style>
