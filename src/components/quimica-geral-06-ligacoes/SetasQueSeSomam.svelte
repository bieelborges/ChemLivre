<script lang="ts">
  // Cena 6: duas ligações polares iguais. Fechar o ângulo faz a soma das setas crescer; a molécula gira no campo conforme o dipolo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, somaDipolos } from '../../lib/quimica-geral-06-ligacoes';
  let { descricao }: { descricao: string } = $props();

  const AGUA = dados.dipolos.H2O.angulo_graus;
  let ang = $state(180), fechou = $state(false);
  const CX = 180, CY = 92, L = 92;
  const mu = $derived(somaDipolos(ang));
  const meio = $derived((ang / 2) * (Math.PI / 180));
  const H = $derived([-1, 1].map((s) => ({ x: CX + s * L * Math.sin(meio), y: CY + L * Math.cos(meio) })));
  const D = 46; // tamanho da seta de cada ligação
  const total = $derived(2 * D * Math.cos(meio));
  function mudar(v: number) { ang = lim(v, 90, 180); if (Math.abs(ang - AGUA) < 2) ang = AGUA; if (ang > 177) ang = 180; if (ang === AGUA) fechou = true; }
  const pega = (p: { x: number; y: number }) => mudar((2 * Math.atan2(Math.abs(p.x - CX), p.y - CY) * 180) / Math.PI);
  const virg = (v: number, c = 2) => v.toFixed(c).replace('.', ',');
  // três moléculas entre as placas: sem dipolo ficam em qualquer direção; com dipolo, o lado negativo se vira para a placa +
  const alinhar = $derived(lim(mu / 1.6, 0, 1));
  const giros = $derived([-150, 70, 20].map((g, k) => ({ x: 88 + k * 92, g: g * (1 - alinhar) - 90 * alinhar })));
  function recomecar() { ang = 180; fechou = false; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Setas que se somam">
  <svg viewBox="0 0 360 340" class="cena-svg" role="group" aria-label={descricao}>
    {#each H as h, k (k)}<line x1={CX} y1={CY} x2={h.x} y2={h.y} class="lig" />{/each}
    <!-- seta de cada ligação: do H (+) para o O (−) -->
    {#each H as h, k (k)}
      {@const ux = (CX - h.x) / L}{@const uy = (CY - h.y) / L}
      {@const nx = -uy * (k ? -1 : 1) * 16}{@const ny = ux * (k ? -1 : 1) * 16}
      {@const ax = h.x + ux * 20 + nx}{@const ay = h.y + uy * 20 + ny}
      <line x1={ax} y1={ay} x2={ax + ux * D} y2={ay + uy * D} class="mini" /><path d={`M 0 -5 L 9 0 L 0 5 Z`} transform={`translate(${ax + ux * D} ${ay + uy * D}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})`} class="mini-p" />
    {/each}
    {#if total > 2}
      <line x1={CX} y1={CY - 26} x2={CX} y2={CY - 26 - total * 0.72} class="total" /><path d={`M ${CX - 8} ${CY - 26 - total * 0.72} h 16 l -8 -13 Z`} class="total-p" />
    {/if}
    <circle cx={CX} cy={CY} r="22" class="bola ox" /><text x={CX} y={CY + 6} text-anchor="middle" class="simb">O</text>
    {#each H as h, k (k)}<circle cx={h.x} cy={h.y} r="15" class="bola hi" /><text x={h.x} y={h.y + 5} text-anchor="middle" class="bola-t">H</text>{/each}
    <text x="12" y="20" class="rot-b">{virg(ang, ang === 180 ? 0 : 1)}°</text>
    <text x="348" y="20" text-anchor="end" class="rot-b">μ = {virg(mu)} D</text>
    <Alca x={H[1].x} y={H[1].y} rotulo="Hidrogênio da direita: abrir e fechar o ângulo" min={90} max={180} valor={Math.round(ang)} texto={`${virg(ang, 1)} graus, dipolo ${virg(mu)} debye`} cursor="grab" aomover={pega} aoseta={(d) => mudar(ang + d * 5)} />
    <!-- placas carregadas -->
    <rect x="16" y="222" width="14" height="96" rx="3" class="placa pos" /><rect x="330" y="222" width="14" height="96" rx="3" class="placa neg" />
    <text x="23" y="275" text-anchor="middle" class="pl">+</text><text x="337" y="275" text-anchor="middle" class="pl">−</text>
    {#each giros as m, k (k)}
      <g class="gira" style={`transform: translate(${m.x}px, 270px) rotate(${m.g}deg)`}>
        {#each [-1, 1] as s (s)}<line x1="0" y1="0" x2={s * 26 * Math.sin(meio)} y2={26 * Math.cos(meio)} class="lig fina" /><circle cx={s * 26 * Math.sin(meio)} cy={26 * Math.cos(meio)} r="7" class="bola hi" />{/each}
        <circle r="11" class="bola ox" />
      </g>
    {/each}
    <text x="180" y="334" text-anchor="middle" class="rot">as mesmas moléculas entre placas carregadas</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ang === 180}Em linha, as duas setas puxam para lados opostos e se anulam: ligações polares, molécula apolar. É o caso do CO₂. {fechou ? '' : 'Arraste um H e feche o ângulo até o valor da água, 104,5°.'}
    {:else if ang === AGUA}Este é o ângulo da água: μ = 1,85 D. As setas se somam, o lado do oxigênio fica negativo e as moléculas se alinham entre as placas.
    {:else}As setas já não se anulam: sobra uma parte que aponta para o oxigênio. Quanto mais fechado, maior a soma.{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .ox { fill: var(--erro-suave); stroke: var(--erro); } .hi { fill: var(--superficie); }
  .simb { font-size: 17px; font-weight: 700; fill: var(--texto); pointer-events: none; }
  .fina { stroke-width: 2; }
  .mini { stroke: var(--texto-secundario); stroke-width: 2.4; } .mini-p { fill: var(--texto-secundario); }
  .total { stroke: var(--destaque); stroke-width: 5; } .total-p { fill: var(--destaque); }
  .placa.pos { fill: var(--erro); } .placa.neg { fill: var(--quimiometria); } .pl { font-size: 15px; font-weight: 700; fill: var(--superficie); }
  .gira { transition: transform 0.35s; }
  @media (prefers-reduced-motion: reduce) { .gira { transition: none; } }
</style>
