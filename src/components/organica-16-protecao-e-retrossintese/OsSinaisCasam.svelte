<script lang="ts">
  // Cena 5: polaridade alternada. Mover a segunda carbonila e cortar no meio; na distância 1,4 é preciso inverter um sinal.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { casa, sinal } from '../../lib/organica-16-protecao-e-retrossintese';
  let { descricao }: { descricao: string } = $props();
  const X = (i: number) => 40 + (i - 1) * 56, Y = (i: number) => (i % 2 ? 116 : 146), CORTE: Record<number, number> = { 3: 1, 4: 2, 5: 2 }, NOME: Record<number, string> = { 3: 'aldólica ou Claisen', 4: 'enolato e α-bromoéster', 5: 'Michael' };
  let b = $state(4), cortou = $state(false), br = $state(false), viu = $state<number[]>([]);
  const c = $derived(CORTE[b]), ok = $derived(casa(c, 1, b) || br), N = $derived(b);
  const s = (i: number) => (i <= c ? sinal(i, 1) : br && i === c + 1 ? 1 : sinal(i, b)), sh = (i: number) => (cortou ? (i <= c ? -14 : 14) : 0) + (5 - b) * 28;
  const marca = () => { if (cortou && ok && !viu.includes(b)) viu = [...viu, b]; };
  const muda = (v: number) => { const n = lim(Math.round(v), 3, 5); if (n !== b) { b = n; cortou = false; br = false; } };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Os sinais casam?">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="24" text-anchor="middle" class="rot-b">{cortou && ok ? NOME[b] : `duas C=O em posição 1,${b}`}</text>
    {#each Array.from({ length: N - 1 }, (_, j) => j + 1) as i (b + '-' + i)}{#if i !== c}<path d={`M ${X(i) + sh(i)} ${Y(i)} L ${X(i + 1) + sh(i + 1)} ${Y(i + 1)}`} class="li" />{:else}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={cortou ? 'Corte feito' : 'Cortar aqui'} onclick={() => { cortou = true; marca(); }} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cortou = true; marca(); } }}><circle cx={(X(i) + X(i + 1)) / 2 + (sh(i) + sh(i + 1)) / 2} cy="131" r="24" fill="transparent" />{#if cortou}<path d={`M ${X(i) + sh(i)} ${Y(i)} L ${X(i + 1) + sh(i + 1)} ${Y(i + 1)}`} class="pontos" class:bom={ok} />{:else}<path d={`M ${X(i) + sh(i)} ${Y(i)} L ${X(i + 1) + sh(i + 1)} ${Y(i + 1)}`} class="li alvo" />{/if}</g>{/if}{/each}
    {#each [1, b] as k (b + 'o' + k)}{@const d = k % 2 ? -1 : 1}<path d={`M ${X(k) + sh(k) - 4} ${Y(k)} v ${d * 38} M ${X(k) + sh(k) + 4} ${Y(k)} v ${d * 38}`} class="lig" /><circle cx={X(k) + sh(k)} cy={Y(k) + d * 50} r="14" class="ox" /><text x={X(k) + sh(k)} y={Y(k) + d * 50 + 5} text-anchor="middle" class="bola-t">O</text>{/each}
    {#each Array.from({ length: N }, (_, j) => j + 1) as i (b + 'c' + i)}<circle cx={X(i) + sh(i)} cy={Y(i)} r="14" class="c" class:mais={cortou && s(i) > 0} class:menos={cortou && s(i) < 0} /><text x={X(i) + sh(i)} y={Y(i) + 5} text-anchor="middle" class="bola-t">{cortou ? (s(i) > 0 ? '+' : '−') : i}</text>{/each}
    {#if br}<path d={`M ${X(c + 1) + sh(c + 1)} ${Y(c + 1) - 14} v -22`} class="lig" /><circle cx={X(c + 1) + sh(c + 1)} cy={Y(c + 1) - 48} r="14" class="brc" /><text x={X(c + 1) + sh(c + 1)} y={Y(c + 1) - 43} text-anchor="middle" class="bola-t">Br</text>{/if}
    <path d="M 100 256 H 260" class="eixo" />{#each [3, 4, 5] as n (n)}<text x={100 + (n - 3) * 80} y="290" text-anchor="middle" class="rot">1,{n}</text>{#if viu.includes(n)}<circle cx={100 + (n - 3) * 80} cy="256" r="6" class="fe" />{/if}{/each}<circle cx={100 + (b - 3) * 80} cy="256" r="12" class="pega" />
    <Alca x={100 + (b - 3) * 80} y={256} rotulo="Distância entre as carbonilas" min={3} max={5} valor={b} texto={`posição 1,${b}`} cursor="ew-resize" aomover={(p) => muda(3 + (p.x - 100) / 80)} aoseta={(d) => muda(b + d)} />
    {#if cortou && b === 4 && !br}<Peca casa={{ x: 318, y: 226 }} w={52} h={52} raio={44} mostrarLugares={false} alvos={[{ id: 'c', x: X(3) + sh(3), y: Y(3), nome: 'carbono negativo da direita' }]} rotulo="Bromo" aoencaixar={() => { br = true; marca(); }}><circle r="17" class="brc" /><text y="5" text-anchor="middle" class="bola-t">Br</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 3}Distâncias ímpares saem de graça; as pares pedem inversão de sinal. Contar carbonos já indica a reação.
    {:else if cortou && b === 4 && br}O bromo puxa elétrons e vira o sinal daquele carbono. Agora ele aceita o ataque do outro. Teste as outras distâncias.
    {:else if cortou && b === 4}Dois carbonos negativos frente a frente: não se atraem. Que átomo tornaria um deles positivo?
    {:else if cortou}Mais de um lado, menos do outro: os pedaços se atraem sem truque. {b === 3 ? 'O negativo é o vizinho da C=O.' : 'O positivo é a ponta de uma enona.'}
    {:else}Cada C=O impõe sinais alternados: + nela, − no vizinho, + no seguinte. Corte a ligação em destaque e veja se as pontas casam.{/if}
  </p>
</section>

<style>
  .li { stroke: var(--texto); stroke-width: 3.4; } .li.alvo { stroke: var(--destaque); stroke-width: 6; } .pontos { stroke: var(--erro); stroke-width: 3; stroke-dasharray: 3 6; } .pontos.bom { stroke: var(--acidos); } .ox { fill: var(--superficie); stroke: var(--erro); stroke-width: 2.2; } .c { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; pointer-events: none; } .c.mais { fill: var(--aviso-suave); stroke: var(--aviso); } .c.menos { fill: var(--destaque-suave); stroke: var(--destaque); } .c + text { pointer-events: none; } .brc { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .pega { fill: var(--destaque); } .fe { fill: var(--acidos); }
</style>
