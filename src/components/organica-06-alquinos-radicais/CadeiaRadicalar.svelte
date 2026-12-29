<script lang="ts">
  // Cena 4: a luz quebra um Cl₂; o radical tira H do metano, o metila tira Cl do Cl₂ e o ciclo recomeça. Dois radicais juntos encerram.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { propagacao1, propagacao2 } from '../../lib/organica-06-alquinos-radicais';
  let { descricao }: { descricao: string } = $props();

  let luz = $state(false), rad = $state<'Cl' | 'CH₃'>('Cl'), voltas = $state(0), fim = $state(''), aviso = $state('');
  const fase = $derived(!luz ? 'escuro' : fim ? 'fim' : 'vivo');
  function bater(alvo: string) {
    aviso = '';
    if (alvo === 'rad') { fim = rad === 'Cl' ? 'Cl₂' : 'CH₃Cl'; return; }
    if (alvo === 'ch4') { if (rad === 'Cl') rad = 'CH₃'; else aviso = 'Metila com metano: sai um H e volta um H. Nada muda. Leve o CH₃• até o Cl₂.'; }
    else if (rad === 'CH₃') { rad = 'Cl'; voltas++; } else aviso = 'Cloro com Cl₂: troca um Cl por outro igual. Leve o Cl• até o metano.';
  }
  function recomecar() { luz = false; rad = 'Cl'; voltas = 0; fim = ''; aviso = ''; }
  const total = $derived(voltas * (propagacao1 + propagacao2) + (rad === 'CH₃' && luz ? propagacao1 : 0));
  const kj = (e: number) => `${e < 0 ? '−' : e > 0 ? '+' : ''}${Math.abs(e)}`;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Cadeia de radicais">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    {#if luz}<path d="M 180 40 L 70 150 H 290 Z" class="facho" />{/if}
    <!-- metano -->
    <g transform="translate(78 120)">{#each [[0, -34], [-32, 14], [32, 14], [0, 34]] as [x, y], k (k)}<line x2={x} y2={y} class="lig" /><circle cx={x} cy={y} r="10" class="bola" /><text {x} y={y + 4} text-anchor="middle" class="bola-t">H</text>{/each}<circle r="15" class="bola carb" /><text y="5" text-anchor="middle" class="bola-t claro">C</text><text y="62" text-anchor="middle" class="rot">CH₄</text></g>
    <!-- cloro -->
    <g transform="translate(282 120)"><line x1="-18" x2="18" class="lig" />{#each [-19, 19] as x (x)}<circle cx={x} r="17" class="bola cloro" /><text {x} y="5" text-anchor="middle" class="bola-t">Cl</text>{/each}<text y="62" text-anchor="middle" class="rot">Cl₂</text></g>
    <!-- lâmpada -->
    <path d="M 164 20 h 32 l -4 14 h -24 Z" class="soquete" /><circle cx="180" cy="44" r="14" class="lamp" class:acesa={luz} />
    {#if !luz}<rect x="152" y="8" width="56" height="58" class="toque" role="button" tabindex="0" aria-label="Acender a lâmpada" onclick={() => (luz = true)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); luz = true; } }} />{/if}
    <!-- produtos -->
    <line x1="20" y1="278" x2="340" y2="278" class="eixo" />
    {#each Array(Math.min(voltas, 6)) as _, k (k)}<rect x={26 + k * 52} y="252" width="48" height="24" rx="12" class="bola prod" /><text x={50 + k * 52} y="268" text-anchor="middle" class="bola-t">CH₃Cl</text>{/each}
    <text x="20" y="295" class="rot">{voltas} CH₃Cl com um só fóton</text><text x="340" y="295" text-anchor="end" class="rot">ΔH: {kj(total)} kJ/mol</text>
    {#if fase === 'vivo'}
      <circle cx="180" cy="224" r="17" class="bola outro" /><text x="180" y="229" text-anchor="middle" class="bola-t">Cl•</text>
      {#key `${rad}${voltas}`}
        <Peca casa={{ x: 180, y: 130 }} raio={50} alvos={[{ id: 'ch4', x: 78, y: 120, nome: 'metano' }, { id: 'cl2', x: 282, y: 120, nome: 'cloro, Cl₂' }, { id: 'rad', x: 180, y: 224, nome: 'outro radical' }]} rotulo={`Radical ${rad}`} aoencaixar={bater}><circle r="21" class="bola vivo" /><text y="5" text-anchor="middle" class="bola-t">{rad}•</text></Peca>
      {/key}
    {:else if fase === 'fim'}<text x="180" y="136" text-anchor="middle" class="simb">{fim}</text><text x="180" y="156" text-anchor="middle" class="rot">fim da cadeia</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if fase === 'escuro'}No escuro, metano e cloro convivem sem reagir. Toque na lâmpada.
    {:else if fase === 'fim'}Dois radicais juntaram seus elétrons num par: nenhum sobrou para continuar. A cadeia deu {voltas} {voltas === 1 ? 'volta' : 'voltas'}.
    {:else if rad === 'CH₃'}O Cl• levou um H e virou HCl ({kj(propagacao1)} kJ/mol). Agora o elétron sozinho está no CH₃•. Quem ele ataca?
    {:else if voltas}O CH₃• arrancou um Cl ({kj(propagacao2)} kJ/mol) e devolveu um Cl•: está tudo pronto para outra volta. Continue, ou junte dois radicais para ver o que acontece.
    {:else}A luz partiu um Cl₂ ao meio: cada Cl ficou com um elétron sem par. Leve o radical até uma molécula.{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .bola { fill: var(--superficie); } .carb.bola { fill: var(--texto-secundario); } .claro { fill: var(--superficie); } .cloro.bola, .outro.bola { fill: var(--acidos-suave); stroke: var(--acidos); }
  .vivo.bola { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .prod.bola { fill: var(--borda); stroke: none; }
  .soquete { fill: var(--texto-secundario); } .lamp { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; } .lamp.acesa { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 3; } .facho { fill: var(--solidos-suave); opacity: 0.8; }
</style>
