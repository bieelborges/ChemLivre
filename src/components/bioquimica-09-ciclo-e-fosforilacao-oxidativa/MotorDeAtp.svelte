<script lang="ts">
  // Cena 5: girar o eixo γ da ATP sintase. Cada terço de volta solta um ATP; ao contrário, gasta ATP e bombeia prótons.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { beta, dados } from '../../lib/bioquimica-09-ciclo-e-fosforilacao-oxidativa';
  let { descricao }: { descricao: string } = $props();
  const O = { x: 122, y: 160 }, nc = dados.motor.c_boi;
  let g = $state(0), sentido = $state(0); // graus acumulados, positivo = síntese (anti-horário no desenho)
  const terco = $derived(Math.floor(g / 120 + 1e-9)), atp = $derived(Math.trunc(g / 120)), hp = $derived(Math.trunc((g / 360) * nc)), rad = $derived(((90 + g) * Math.PI) / 180), T = $derived({ x: O.x + 58 * Math.cos(rad), y: O.y - 58 * Math.sin(rad) });
  const gira = (d: number) => { if (d) sentido = Math.sign(d); g = lim(Math.round(g + d), -360, 1080); };
  function move(p: { x: number; y: number }) { let d = (Math.atan2(O.y - p.y, p.x - O.x) * 180) / Math.PI - 90 - g; d = ((((d + 180) % 360) + 360) % 360) - 180; if (Math.abs(d) < 150) gira(d); }
  const B = [30, 150, 270].map((q) => ({ x: O.x + 88 * Math.cos((q * Math.PI) / 180), y: O.y - 88 * Math.sin((q * Math.PI) / 180) })), NM = { ADP: 'ADP + Pᵢ', ATP: 'ATP', vazio: 'vazio' };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="O motor de ATP">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    {#each B as b, i (i)}{@const s = beta(i, terco)}<circle cx={b.x} cy={b.y} r="46" class={'be ' + s} /><text x={b.x + (b.x - O.x) * 0.16} y={b.y + 5 + (b.y - O.y) * 0.16} text-anchor="middle" class="bola-t">{NM[s]}</text>{/each}
    {#each Array.from({ length: nc }) as _, i (i)}{@const q = ((90 + g + (i * 360) / nc) * Math.PI) / 180}<circle cx={O.x + 30 * Math.cos(q)} cy={O.y - 30 * Math.sin(q)} r="10" class="cs" class:um={i === 0} />{/each}
    <path d={`M ${O.x} ${O.y} L ${T.x} ${T.y}`} class="gama" /><circle cx={T.x} cy={T.y} r="13" class="alca" /><Alca x={T.x} y={T.y} w={56} h={56} rotulo="Eixo do motor" min={-360} max={1080} valor={g} texto={`${g} graus, ${atp} ATP`} aomover={move} aoseta={(d) => gira(d * 30)} />
    <path d="M 44 30 A 142 142 0 0 0 8 70 m -2 -13 l 2 13 l 12 -5" class="seta-f-c" />
    <text x="352" y="58" text-anchor="end" class="rot">ATP {atp < 0 ? 'gastos' : 'soltos'}</text><text x="352" y="84" text-anchor="end" class="simb">{Math.abs(atp)}</text><text x="352" y="128" text-anchor="end" class="rot">H⁺ que {hp < 0 ? 'saem' : 'entram'}</text><text x="352" y="154" text-anchor="end" class="simb">{Math.abs(hp)}</text>
    <text x="352" y="216" text-anchor="end" class="rot">8 H⁺ por volta</text><text x="352" y="234" text-anchor="end" class="rot">(boi)</text><text x={O.x} y="310" text-anchor="middle" class="rot">vista de baixo, com o eixo no centro</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if g < 0}Ao contrário: {Math.abs(g)}°. Agora ele gasta ATP e empurra prótons para fora. A mesma máquina, de marcha a ré.
    {:else if g >= 360}{Math.floor(g / 360)} {g >= 720 ? 'voltas' : 'volta'}: {atp} ATP para {hp} H⁺. Cada bolso passa por vazio, cheio de ADP e cheio de ATP. {sentido >= 0 ? 'E girando ao contrário?' : ''}
    {:else if atp > 0}{g}°: o eixo encostou no bolso seguinte e forçou a saída de {atp} ATP. Complete a volta.
    {:else if g > 0}{g}°. Os prótons giram o anel, e o anel gira o eixo. O que muda nos bolsos a cada terço de volta?
    {:else}Três bolsos iguais, em três situações diferentes. Gire o eixo torto no sentido da seta.{/if}
  </p>
</section>

<style>
  .be { stroke-width: 2.6; } .be.vazio { fill: var(--superficie); stroke: var(--texto-secundario); } .be.ADP { fill: var(--aviso-suave); stroke: var(--aviso); } .be.ATP { fill: var(--acidos-suave); stroke: var(--acidos); } .cs { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.8; } .cs.um { fill: var(--redox); } .gama { stroke: var(--texto); stroke-width: 9; stroke-linecap: round; }
</style>
