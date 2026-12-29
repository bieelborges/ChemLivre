<script lang="ts">
  // Cena 2: Born–Oppenheimer. Enquanto o elétron cruza 1000 pm, o núcleo anda 1 pm.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados } from '../../lib/fisico-quimica-12-estrutura-eletronica-molecular';
  let { descricao }: { descricao: string } = $props();
  const M = dados.movimento, X = (pm: number) => 40 + pm * 0.28;
  let b = $state(0), e = $state(0);
  const poeB = (v: number) => { if (!e) b = lim(Math.round(v / 20) * 20, 0, 1000); }, poeE = (v: number) => { e = lim(Math.round(v / 20) * 20, e, 1000); };
  const nu = $derived((e / 1000) * M.nucleo_pm);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Um picometro">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <text x="40" y="30" class="rot-b">elétron</text><path d="M 40 62 H 320" class="eixo" /><path d={`M 40 62 H ${X(e)}`} class="ras" /><circle cx={X(e)} cy="62" r="9" class="el" /><text x="350" y="30" text-anchor="end" class="rot">{e} pm</text>
    <text x="40" y="112" class="rot-b">núcleo</text><path d="M 40 144 H 320" class="eixo" /><circle cx={X(nu)} cy="144" r="15" class="nu" /><text x={X(nu)} y="149" text-anchor="middle" class="sg">+</text>
    <path d={`M ${X(b)} 144 V 104 l 22 8 l -22 8`} class="ban" /><text x="350" y="172" text-anchor="end" class="rot">bandeira: {b} pm</text>
    {#if e === 1000}<path d="M 52 158 L 108 214" class="guia-c" /><circle cx="180" cy="242" r="68" class="lupa" /><path d="M 130 262 H 230" class="eixo" />{#each [0, 1, 2] as i (i)}<path d={`M ${140 + i * 40} 257 v 10`} class="eixo" />{/each}<circle cx="140" cy="238" r="14" class="nu fan" /><circle cx="180" cy="238" r="14" class="nu" /><text x="180" y="243" text-anchor="middle" class="sg">+</text><text x="180" y="286" text-anchor="middle" class="rot-b">1 pm</text><text x="258" y="246" class="rot">na lupa</text>{/if}
    {#if !e}<Alca x={X(b)} y={118} w={50} h={48} rotulo="Bandeira do palpite" min={0} max={1000} valor={b} texto={`${b} picometros`} aomover={(p) => poeB((p.x - 40) / 0.28)} aoseta={(d) => poeB(b + d * 20)} />{/if}
    <Alca x={X(e)} y={62} w={50} h={48} rotulo="Elétron" min={0} max={1000} valor={e} texto={`${e} picometros`} aomover={(p) => poeE((p.x - 40) / 0.28)} aoseta={(d) => poeE(e + d * 20)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if e === 1000}O núcleo andou só 1 pm{b > 40 ? `, e não ${b}` : ', quase nada, como você marcou'}. Para o elétron ele está parado. Por isso se pode fixar os núcleos, resolver o elétron e só então mudar a distância.
    {:else if e}O elétron já andou {e} pm. E o núcleo? Continue até o fim.
    {:else if b}Palpite: {b} pm. Agora leve o elétron até o fim da pista.
    {:else}No H₂, o elétron vai cruzar 1000 pm. Quanto anda o núcleo nesse tempo? Ponha a bandeira e depois leve o elétron.{/if}
  </p>
  {#if e}<button type="button" class="recomecar" onclick={() => { e = 0; b = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .ras { stroke: var(--destaque); stroke-width: 4; stroke-opacity: 0.5; } .el { fill: var(--destaque); } .nu { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.6; } .fan { stroke-dasharray: 4 3; fill: none; stroke-opacity: 0.6; } .sg { font-size: 15px; font-weight: 800; fill: var(--erro); } .ban { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.6; stroke-linejoin: round; } .lupa { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 3; }
</style>
