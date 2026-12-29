<script lang="ts">
  // Cena 2: o intermediário tetraédrico tem quatro grupos; puxar para fora o que aceita sair, para o C=O voltar.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { CASOS } from '../../lib/organica-11-acidos-carboxilicos-e-derivados';
  let { descricao }: { descricao: string } = $props();
  let r = $state(0), fora = $state(-1), erro = $state(-1), agua = $state(false), p = $state(0);
  const c = $derived(CASOS[r]), G = [{ x: 92, y: 186 }, { x: 180, y: 226 }, { x: 268, y: 186 }], O = { x: 180, y: 74 }, C = { x: 180, y: 146 }, fim = $derived(fora >= 0 || agua);
  $effect(() => { if (fim && p < 1) return animar((dt) => (p = Math.min(1, p + dt * 1.8))); });
  const tira = (i: number) => { if (c.grupos[i] === c.sai) { fora = i; p = 0; erro = -1; } else erro = i; };
  const troca = () => { r = (r + 1) % 3; fora = -1; erro = -1; agua = false; p = 0; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quem sai">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="22" text-anchor="middle" class="rot-b">{c.antes}</text><path d="M 262 74 A 40 30 0 1 1 340 74" class="lugar" /><path d="M 250 84 H 352 L 338 132 H 264 Z" class="lugar" /><text x="301" y="112" text-anchor="middle" class="rot">saída</text>
    {#if fora >= 0}<path d={`M ${C.x - 4} ${C.y} V ${O.y} M ${C.x + 4} ${C.y} V ${O.y}`} class="lig nova" />{:else}<path d={`M ${C.x} ${C.y} V ${O.y}`} class="lig" />{/if}
    {#each G as g, i (i)}{#if i !== fora}<path d={`M ${C.x} ${C.y} L ${g.x} ${g.y}`} class={i === 1 && !fim ? 'cunha-l' : 'lig'} />{/if}{/each}
    <circle cx={O.x} cy={O.y} r="19" class="oo" /><text x={O.x} y={O.y + 5} text-anchor="middle" class="simb">{agua ? 'OH' : fora >= 0 ? 'O' : 'O⁻'}</text><circle cx={C.x} cy={C.y} r="14" class="cc" /><text x={C.x} y={C.y + 5} text-anchor="middle" class="bola-t">C</text>
    {#if fora >= 0}{@const g = G[fora]}<g transform={`translate(${g.x + (301 - g.x) * p} ${g.y + (108 - g.y) * p})`}><circle r="24" class="gr sai" /><text y="4" text-anchor="middle" class="bola-t">{c.grupos[fora]}⁻</text></g>{/if}
    {#each G as g, i (`${r}-${i}`)}{#if i !== fora}<g>{#if fim}<circle cx={g.x} cy={g.y} r="24" class="gr" /><text x={g.x} y={g.y + 4} text-anchor="middle" class="bola-t">{c.grupos[i].replace(' novo', '')}</text>{:else}<Peca casa={g} w={56} h={56} raio={52} alvos={[{ id: 's', x: 301, y: 106, nome: 'saída' }]} rotulo={`Grupo ${c.grupos[i]}`} aoencaixar={() => tira(i)}><circle r="24" class="gr" class:no={erro === i} /><text y="4" text-anchor="middle" class="bola-t">{c.grupos[i].replace(' novo', '')}</text></Peca>{/if}</g>{/if}{/each}
    <text x="180" y="300" text-anchor="middle" class="rot">{fim ? c.depois : 'o O⁻ quer refazer a dupla: alguém precisa sair'}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fora >= 0}{c.sai} aguenta bem a carga negativa e sai. O C=O voltou: no fim, um grupo trocado por outro. {r === 0 ? 'Funciona com éster?' : 'E com um aldeído?'}
    {:else if agua}Ninguém saiu, e a água protonou o oxigênio: virou álcool. É por isso que aldeídos somam e derivados de ácido trocam.
    {:else if erro >= 0}{c.grupos[erro].replace(' novo', '')} não sai: seria um ânion forte demais, {c.grupos[erro] === 'NH₂' ? 'NH₂⁻' : c.grupos[erro] === 'H' ? 'H⁻' : 'CH₃⁻'}. {r === 2 ? 'Será que alguém sai?' : 'Tente outro.'}
    {:else}O nucleófilo já entrou, e o carbono está com quatro grupos. Puxe para fora aquele que aceita ir embora com o par de elétrons.{/if}
  </p>
  <div class="linha">{#if r === 2 && !fim}<button type="button" class="recomecar" onclick={() => { agua = true; p = 0; erro = -1; }}>Ninguém sai: pôr água</button>{/if}{#if fim}<button type="button" class="recomecar" onclick={troca}>{r === 2 ? 'Recomeçar' : 'Próximo caso'}</button>{/if}</div>
</section>

<style>
  .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .cc { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .gr { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.4; } .gr.no { stroke: var(--erro); } .gr.sai { fill: var(--aviso-suave); stroke: var(--aviso); } .nova { stroke: var(--acidos); } .cunha-l { stroke: var(--texto); stroke-width: 6; stroke-linecap: round; }
</style>
