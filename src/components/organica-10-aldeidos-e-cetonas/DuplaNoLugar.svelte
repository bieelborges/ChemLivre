<script lang="ts">
  // Cena 5: trocar O por CH₂. O ilureto põe a dupla exatamente onde estava o C=O; Grignard e desidratação misturam.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  import { dados } from '../../lib/organica-10-aldeidos-e-cetonas';
  let { descricao }: { descricao: string } = $props();
  let via = $state<'' | 'wit' | 'gri'>(''), p = $state(0), viu = $state<string[]>([]);
  $effect(() => { if (via && p < 1) return correr((dt) => { p = Math.min(1, p + dt / 2.6); if (p >= 1 && !viu.includes(via)) viu = [...viu, via]; }); });
  const f = $derived(via === 'wit' ? (p < 0.3 ? 1 : p < 0.75 ? 2 : 3) : 0), g = dados.metileno.grignard;
  const HEX = (x: number, y: number, r: number) => Array.from({ length: 6 }, (_, i) => `${x + r * Math.sin((i * Math.PI) / 3)},${y - r * Math.cos((i * Math.PI) / 3)}`).join(' ');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A dupla no lugar certo">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    <polygon points={HEX(120, 164, 42)} class="lig" />
    {#if via !== 'gri' || p < 0.5}
      {#if f < 2}<path d="M 116 122 V 82 M 124 122 V 82" class="lig" /><circle cx="120" cy="70" r="16" class="oo" /><text x="120" y="75" text-anchor="middle" class="simb">O</text>
      {:else if f === 2}<path d="M 120 122 L 84 90 L 120 58 L 156 90 Z" class="lig" /><circle cx="84" cy="90" r="16" class="oo" /><text x="84" y="95" text-anchor="middle" class="simb">O</text><circle cx="120" cy="56" r="22" class="fo" /><text x="120" y="60" text-anchor="middle" class="bola-t">PPh₃</text><circle cx="156" cy="90" r="17" class="ch" /><text x="156" y="94" text-anchor="middle" class="bola-t">CH₂</text>
      {:else}<path d="M 116 122 V 84 M 124 122 V 84" class="lig nova" /><circle cx="120" cy="70" r="17" class="ch" /><text x="120" y="74" text-anchor="middle" class="bola-t">CH₂</text><g style={`transform:translateX(${(p - 0.75) * 180}px)`}><circle cx="196" cy="60" r="16" class="oo" /><text x="196" y="65" text-anchor="middle" class="simb">O</text><path d="M 212 57 H 226 M 212 63 H 226" class="lig" /><circle cx="248" cy="60" r="22" class="fo" /><text x="248" y="64" text-anchor="middle" class="bola-t">PPh₃</text></g>{/if}
    {:else}<path d="M 120 122 V 84" class="lig" /><circle cx="120" cy="70" r="17" class="ch" /><text x="120" y="74" text-anchor="middle" class="bola-t">CH₃</text><path d="M 125 130 L 152 146" class="lig nova" /><text x="180" y="80" class="rot-b">{g.dentro}% dentro do anel</text>
      <polygon points={HEX(230, 176, 24)} class="lig" /><path d="M 227 152 V 134 M 233 152 V 134" class="lig" /><text x="264" y="146" class="rot-b">{g.fora}% fora</text>{/if}
    {#if !via}<Peca casa={{ x: 84, y: 262 }} w={124} h={60} raio={70} alvos={[{ id: 'c', x: 120, y: 84, nome: 'carbonila' }]} rotulo="Ilureto de fósforo" aoencaixar={() => { via = 'wit'; p = 0; }}><path d="M -26 -3 H 6 M -26 3 H 6" class="lig" /><circle cx="-36" r="17" class="ch" /><text x="-36" y="4" text-anchor="middle" class="bola-t">CH₂</text><circle cx="26" r="22" class="fo" /><text x="26" y="4" text-anchor="middle" class="bola-t">PPh₃</text></Peca>
      <Peca casa={{ x: 262, y: 262 }} w={132} h={56} raio={70} alvos={[{ id: 'c', x: 120, y: 84, nome: 'carbonila' }]} rotulo="Grignard e depois desidratação" aoencaixar={() => { via = 'gri'; p = 0; }}><rect x="-62" y="-22" width="124" height="44" rx="10" class="etiq-c" /><text y="-3" text-anchor="middle" class="bola-t">CH₃MgBr,</text><text y="13" text-anchor="middle" class="bola-t">depois POCl₃</text></Peca><text x="180" y="316" text-anchor="middle" class="rot">leve um dos reagentes até o C=O</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if via === 'wit' && p >= 1}O fósforo levou o oxigênio embora, e a dupla ficou exatamente no lugar do C=O. Um produto só. {viu.length < 2 ? 'Compare com o outro caminho.' : ''}
    {:else if via === 'wit' && f === 2}Fecha-se um anel de quatro pontas: C, O, P e C. Ele não dura.
    {:else if via === 'gri' && p >= 1}Saiu mistura. A desidratação prefere a dupla mais substituída, dentro do anel. O que você queria é só um décimo. {viu.length < 2 ? 'Tente o ilureto.' : ''}
    {:else if via}Reagindo...
    {:else}Meta: trocar o O da ciclo-hexanona por CH₂, com a dupla fora do anel. Qual reagente faz isso sem mistura?{/if}
  </p>
  {#if via && p >= 1}<button type="button" class="recomecar" onclick={() => { via = ''; p = 0; }}>Voltar à cetona</button>{/if}
</section>

<style>
  .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .fo { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.4; } .ch { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .nova { stroke: var(--acidos); stroke-width: 3.6; }
</style>
