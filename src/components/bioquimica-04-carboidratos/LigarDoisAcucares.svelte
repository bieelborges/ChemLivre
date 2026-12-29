<script lang="ts">
  // Cena 4: o C1 da glicose se liga ao vizinho e solta água. O lado do OH do C1 decide o produto; o cobre mostra quem ainda tem carbono anomérico livre.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import AnelAcucar from './AnelAcucar.svelte';
  import FrascoReagenteSvg from '../visuais/FrascoReagenteSvg.svelte';
  import { VARA } from './anel';
  import { redutor } from '../../lib/bioquimica-04-carboidratos';
  let { descricao }: { descricao: string } = $props();

  type Prod = 'maltose' | 'celobiose' | 'sacarose';
  let c1 = $state<'a' | 'b'>('a'), prod = $state<Prod | null>(null), cobre = $state<null | 'e' | 'd'>(null), aviso = $state('');
  let vistos = $state<Record<string, boolean>>({});
  const A = { x: 118, y: 104 }, K = 1.15, BX = 282;
  const c1x = A.x + 38 * K, c4x = BX - 38 * K, f2x = BX - 32 * K, v = VARA * K;
  const reage = $derived(cobre && prod ? redutor(prod) : false);
  // o vizinho e a ponte
  const ponte = $derived.by(() => {
    if (!prod) return ''; const xm = 200, y = A.y;
    if (prod === 'celobiose') return `M ${c1x} ${y} V ${y - v} H ${xm} V ${y + v} H ${c4x} V ${y}`;
    return `M ${c1x} ${y} V ${y + v + 6} H ${prod === 'sacarose' ? f2x : c4x} V ${y}`;
  });
  function ligar(qual: 'g' | 'f') {
    if (qual === 'f' && c1 === 'b') { aviso = 'Na sacarose, o C1 da glicose está na forma α. Vire o OH do C1 para baixo e tente de novo.'; return; }
    prod = qual === 'f' ? 'sacarose' : c1 === 'a' ? 'maltose' : 'celobiose'; cobre = null; aviso = '';
  }
  function testar(onde: string) { if (!prod) { aviso = 'Una dois açúcares antes de testar.'; return; } cobre = onde as 'e' | 'd'; vistos[prod] = redutor(prod); aviso = ''; }
  function hidrolisar() { if (!prod) { aviso = 'Ainda não há ligação para o ácido quebrar.'; return; } const p = prod; prod = null; cobre = null; aviso = `O ácido devolveu a água à ponte da ${p}: os dois açúcares estão livres de novo.${p === 'sacarose' ? ' Essa mistura de glicose e frutose é o açúcar invertido.' : ''}`; }
  const LIG: Record<Prod, string> = { maltose: 'α(1→4)', celobiose: 'β(1→4)', sacarose: 'α(1→2)β' };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Ligação glicosídica e açúcar redutor">
  <svg viewBox="0 0 400 338" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="22" y="22" width="356" height="150" rx="12" class="mesa" class:azul={cobre && !reage} class:tijolo={reage} />
    {#if !prod}<rect x={BX - 56} y="54" width="112" height="96" rx="12" class="vaga" /><text x={BX} y="98" text-anchor="middle" class="rot">solte aqui</text>{/if}
    <path d={ponte} class="ponte" class:beta={prod === 'celobiose'} />
    <AnelAcucar x={A.x} y={A.y} k={K} anomero={prod ? null : c1} />
    {#if prod === 'sacarose'}<AnelAcucar x={BX} y={A.y} k={K} tipo="frutose" anomero={null} />
    {:else if prod}<AnelAcucar x={BX} y={A.y} k={K} anomero={cobre ? 'aberto' : 'a'} oh4={false} brilho={reage} />{/if}
    {#if prod}<circle cx={prod === 'celobiose' ? 200 : (c1x + (prod === 'sacarose' ? f2x : c4x)) / 2} cy={prod === 'celobiose' ? A.y : A.y + v + 6} r="9" class="mesa-f" /><text x={prod === 'celobiose' ? 200 : (c1x + (prod === 'sacarose' ? f2x : c4x)) / 2} y={(prod === 'celobiose' ? A.y : A.y + v + 6) + 4.500} text-anchor="middle" class="ox">O</text>
      <text x="200" y="42" text-anchor="middle" class="rot-b">{prod}, {LIG[prod]}</text>
      {#if !cobre}<g class="agua"><path d="M 210 148 q -9 12 0 17 q 9 -5 0 -17" class="gota" /><text x="224" y="163" class="rot">H₂O</text></g>{/if}{/if}
    {#if cobre}<text x="200" y="163" text-anchor="middle" class="rot-b">{reage ? 'Cu⁺, precipitado cor de tijolo' : 'continua azul'}</text>{/if}
    {#if !cobre}<text x="30" y="164" class="rot">azul: carbono anomérico</text>{/if}

    <!-- mesa de baixo -->
    <text x="62" y="326" text-anchor="middle" class="rot">glicose</text><text x="168" y="326" text-anchor="middle" class="rot">frutose</text>
    {#if !prod}<Peca casa={{ x: c1x, y: A.y + (c1 === 'a' ? 1 : -1) * (v + 7) }} w={46} h={46} raio={46} alvos={[{ id: 'x', x: c1x, y: A.y - (c1 === 'a' ? 1 : -1) * (v + 7), nome: 'o outro lado' }]} rotulo={`OH do C1 para ${c1 === 'a' ? 'baixo, α' : 'cima, β'}`} aoencaixar={() => { c1 = c1 === 'a' ? 'b' : 'a'; aviso = ''; }}><circle r="13" class="alvo-oh" /></Peca>{/if}
    <Peca casa={{ x: 62, y: 262 }} w={104} h={86} raio={78} mostrarLugares={false} alvos={prod ? [] : [{ id: 'g', x: BX, y: A.y, nome: 'ao lado da glicose' }]} rotulo="Outra glicose" aoencaixar={() => ligar('g')}><AnelAcucar x={0} y={0} k={0.94} anomero="a" /></Peca>
    <Peca casa={{ x: 168, y: 262 }} w={96} h={86} raio={78} mostrarLugares={false} alvos={prod ? [] : [{ id: 'f', x: BX, y: A.y, nome: 'ao lado da glicose' }]} rotulo="Frutose" aoencaixar={() => ligar('f')}><AnelAcucar x={0} y={0} k={0.94} tipo="frutose" anomero="b" /></Peca>
    <Peca casa={{ x: 272, y: 268 }} w={62} h={100} raio={70} alvos={[{ id: 'e', x: A.x, y: A.y, nome: 'anel da esquerda' }, { id: 'd', x: BX, y: A.y, nome: 'anel da direita' }]} rotulo="Frasco de cobre Cu²⁺: solte no anel que ainda pode abrir" aoencaixar={testar}><FrascoReagenteSvg altura={96} titulo="Cu²⁺" cor="var(--destaque)" /></Peca>
    <Peca casa={{ x: 350, y: 268 }} w={62} h={100} raio={90} mostrarLugares={false} alvos={[{ id: 'm', x: 200, y: 100, nome: 'mesa' }]} rotulo="Frasco de ácido em água" aoencaixar={hidrolisar}><FrascoReagenteSvg altura={96} titulo="ácido" cor="var(--erro-suave, var(--borda))" /></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !prod}O OH do C1 está para {c1 === 'a' ? 'baixo (α)' : 'cima (β)'}: arraste-o para mudar de lado. Depois traga outra glicose, ou a frutose, para perto.
    {:else if !cobre}Saiu uma água e o oxigênio virou ponte: {prod}, {LIG[prod]}. Qual anel ainda pode abrir? Solte o frasco de Cu²⁺ nele.
    {:else if reage}{cobre === 'd' ? 'Isso.' : 'Era o outro anel.'} O C1 da direita está livre: o anel abre, vira aldeído e reduz o cobre. A {prod} é um açúcar redutor. O C1 da esquerda está preso na ponte.
    {:else}Nenhum dos dois abre: a ponte prende o C1 da glicose e o C2 da frutose, os dois carbonos anoméricos. A sacarose não é redutora.{/if}
    {#if Object.keys(vistos).length === 3} Você já testou os três: só a sacarose ficou azul.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { prod = null; cobre = null; c1 = 'a'; aviso = ''; vistos = {}; }}>Recomeçar</button>
</section>

<style>
  .mesa { fill: var(--superficie); stroke: var(--borda); stroke-width: 2; } .mesa.azul { fill: var(--destaque-suave); } .mesa.tijolo { fill: var(--elementos-suave); }
  .mesa-f { fill: var(--superficie); } .vaga { fill: none; stroke: var(--destaque); stroke-width: 1.8; stroke-dasharray: 6 5; }
  .ponte { fill: none; stroke: var(--redox); stroke-width: 3; stroke-linejoin: round; } .ponte.beta { stroke: var(--quimiometria); }
  .ox { font-size: 13px; font-weight: 700; fill: var(--erro); } .gota { fill: var(--destaque); }
  .alvo-oh { fill: none; stroke: var(--destaque); stroke-width: 2.200; }
  @media (prefers-reduced-motion: no-preference) { .agua { animation: cai 0.8s ease-out; } @keyframes cai { from { transform: translateY(-34px); opacity: 0; } } }
</style>
