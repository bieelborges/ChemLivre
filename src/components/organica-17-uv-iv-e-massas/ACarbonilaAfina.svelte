<script lang="ts">
  // Cena 5: vizinhos da C=O mudam a posição exata da banda.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados } from '../../lib/organica-17-uv-iv-e-massas';
  let { descricao }: { descricao: string } = $props();
  type D = 'H' | 'CH3' | 'OCH3';
  const X = (v: number) => 30 + ((1750 - v) / 80) * 300, ALVO = [1690, 1735, 1705], NOME: Record<D, string> = { H: 'aldeído', CH3: 'cetona', OCH3: 'éster' };
  let e = $state(false), d = $state<D>('CH3'), k = $state(0), ant = $state(1715), feito = $state(false), mexeu = $state(false);
  const v = $derived(dados.carbonila[d][e ? 1 : 0]);
  const muda = (f: () => void) => { if (feito) return; ant = v; f(); mexeu = true; if (dados.carbonila[d][e ? 1 : 0] === ALVO[k]) feito = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Afinar a carbonila">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="22" text-anchor="middle" class="rot-b">{NOME[d]}{e ? (d === 'CH3' ? ' conjugada' : ' conjugado') : ''}</text>
    <path d="M 176 82 V 48 M 184 82 V 48 M 168 92 L 116 112 M 192 92 L 244 112" class="lig" /><circle cx="180" cy="42" r="15" class="ox" /><text x="180" y="47" text-anchor="middle" class="bola-t">O</text><circle cx="180" cy="90" r="15" class="c" /><text x="180" y="95" text-anchor="middle" class="bola-t">C</text>
    {#if e}<path d="M 112 112 L 66 92 M 109 119 L 64 99" class="lig du" />{:else}<path d="M 112 112 L 66 92" class="lig" />{/if}<circle cx="114" cy="114" r="13" class="c" class:du={e} /><circle cx="62" cy="94" r="13" class="c" class:du={e} /><rect x={248 - (d === 'H' ? 14 : 24)} y="98" width={d === 'H' ? 28 : 48} height="30" rx="13" class={'viz ' + d} /><text x="248" y="118" text-anchor="middle" class="bola-t">{{ H: 'H', CH3: 'CH₃', OCH3: 'OCH₃' }[d]}</text>
    <path d="M 30 206 H 330" class="eixo" />{#each [1750, 1730, 1710, 1690, 1670] as q (q)}<path d={`M ${X(q)} 202 v 8`} class="eixo" /><text x={X(q)} y="224" text-anchor="middle" class="rot">{q}</text>{/each}<path d={`M ${X(ALVO[k])} 150 V 206`} class="meta" /><text x={X(ALVO[k])} y="146" text-anchor="middle" class="rot-b">alvo {ALVO[k]}</text><g class="ban" style={`transform: translateX(${X(v)}px)`}><path d="M -14 206 C -5 206 -4 158 0 158 C 4 158 5 206 14 206 Z" class="pic" class:ok={feito} /></g>
    {#each [{ t: '–C–C', n: 'Cadeia simples', f: () => (e = false) }, { t: 'C=C', n: 'Dupla vizinha', f: () => (e = true) }] as p, i (p.n)}<Peca casa={{ x: 42 + i * 70, y: 266 }} w={62} h={52} raio={70} mostrarLugares={false} alvos={[{ id: 'e', x: 96, y: 106, nome: 'lado esquerdo da C=O' }]} rotulo={p.n} aoencaixar={() => muda(p.f)}><rect x="-29" y="-17" width="58" height="34" rx="12" class="viz" class:du={i === 1} /><text y="5" text-anchor="middle" class="bola-t">{p.t}</text></Peca>{/each}{#each ['H', 'CH3', 'OCH3'] as q, i (q)}<Peca casa={{ x: 190 + i * 66, y: 266 }} w={60} h={52} raio={70} mostrarLugares={false} alvos={[{ id: 'd', x: 248, y: 113, nome: 'lado direito da C=O' }]} rotulo={{ H: 'Hidrogênio', CH3: 'Metila', OCH3: 'Metoxila' }[q]!} aoencaixar={() => muda(() => (d = q as D))}><rect x="-27" y="-17" width="54" height="34" rx="12" class={'viz ' + q} /><text y="5" text-anchor="middle" class="bola-t">{{ H: 'H', CH3: 'CH₃', OCH3: 'OCH₃' }[q]}</text></Peca>{/each}<text x="77" y="304" text-anchor="middle" class="rot">à esquerda</text><text x="256" y="304" text-anchor="middle" class="rot">à direita</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if feito && k === 2}Três alvos. O número diz a família da carbonila e se ela tem uma dupla vizinha.
    {:else if feito}{k ? 'Éster: o oxigênio ao lado puxa elétrons, e a C=O fica mais firme.' : 'A dupla vizinha divide elétrons com a C=O, que fica mais frouxa e vibra mais devagar.'}
    {:else if mexeu && v === ant}{v} cm⁻¹: nada mudou. Tente outra peça.
    {:else if mexeu}{v} cm⁻¹: a banda {v > ant ? 'subiu' : 'desceu'} {Math.abs(v - ant)}. O alvo está {v > ALVO[k] ? 'mais abaixo' : 'mais acima'}.
    {:else}Agora a banda está em {v}. Que vizinho a leva até {ALVO[k]}? Leve peças aos lados da C=O.{/if}
  </p>
  {#if feito}<button type="button" class="recomecar" onclick={() => { k = (k + 1) % 3; feito = false; mexeu = false; if (k === 0) { e = false; d = 'CH3'; } }}>{k === 2 ? 'Recomeçar' : 'Próximo alvo'}</button>{/if}
</section>

<style>
  .ox { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .c { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .du { stroke: var(--redox); } .viz { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.4; } .viz.du { stroke: var(--redox); fill: var(--redox-suave); } .viz.H { stroke: var(--destaque); } .viz.CH3 { stroke: var(--acidos); } .viz.OCH3 { stroke: var(--erro); } .meta { stroke: var(--aviso); stroke-width: 2.6; stroke-dasharray: 5 4; } .pic { fill: var(--erro); opacity: 0.85; } .pic.ok { fill: var(--acidos); } .ban { transition: transform 0.5s; } @media (prefers-reduced-motion: reduce) { .ban { transition: none; } }
</style>
