<script lang="ts">
  // Cena 2: descobrir halogênios pelo par de picos. Montar a molécula até as barras cobrirem o contorno.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { padrao, type Hal } from '../../lib/organica-17-uv-iv-e-massas';
  let { descricao }: { descricao: string } = $props();
  const ALVO: [Hal, Hal][] = [['Cl', 'H'], ['Br', 'H'], ['Br', 'Br'], ['Br', 'Cl']], COR: Record<Hal, string> = { H: 'h', Cl: 'cl', Br: 'br' }, X = [120, 190, 260];
  let k = $state(0), s = $state<[Hal, Hal]>(['H', 'H']), vez = $state(0), mexeu = $state(false);
  const alvo = $derived(padrao(...ALVO[k])), meu = $derived(padrao(...s)), ok = $derived([...s].sort().join() === [...ALVO[k]].sort().join());
  function poe(h: Hal) { if (ok) return; mexeu = true; s = vez ? [s[0], h] : [h, s[1]]; vez = 1 - vez; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Os picos vêm em pares">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="22" class="rot-b">frasco {k + 1} de {ALVO.length}</text><path d="M 60 176 H 320" class="eixo" />
    {#each X as x, i (i)}<rect x={x - 11} y={176 - meu[i] * 1.3} width="22" height={meu[i] * 1.3} class="meu" class:ok />{#if alvo[i] > 0}<rect x={x - 15} y={176 - alvo[i] * 1.3} width="30" height={alvo[i] * 1.3} class="alvo" />{/if}<text {x} y="194" text-anchor="middle" class="rot">{['M', 'M+2', 'M+4'][i]}</text>{/each}
    <path d="M 150 232 H 180 H 210" class="lig" /><rect x="160" y="216" width="40" height="32" rx="10" class="ch" /><text x="180" y="237" text-anchor="middle" class="bola-t">CH₂</text>{#each s as h, i (i)}<circle cx={i ? 222 : 138} cy="232" r="18" class={COR[h]} /><text x={i ? 222 : 138} y="237" text-anchor="middle" class="bola-t">{h}</text>{/each}
    {#each ['Cl', 'Br', 'H'] as h, i (h)}<Peca casa={{ x: 90 + i * 90, y: 292 }} w={56} h={52} raio={70} mostrarLugares={false} alvos={[{ id: 'm', x: 180, y: 226, nome: 'molécula' }]} rotulo={{ Cl: 'Cloro', Br: 'Bromo', H: 'Hidrogênio' }[h]!} aoencaixar={() => poe(h as Hal)}><circle r="20" class={COR[h as Hal]} /><text y="5" text-anchor="middle" class="bola-t">{h}</text></Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok && k === 3}Bromo e cloro juntos: três picos, com o do meio mais alto. Os quatro frascos estão identificados.
    {:else if ok}{['Um cloro: o pico M+2 tem um terço da altura, porque há três ³⁵Cl para cada ³⁷Cl.', 'Um bromo: dois picos quase gêmeos. Metade dos átomos é ⁷⁹Br e metade, ⁸¹Br.', 'Dois bromos: um, dois, um. Há dois jeitos de juntar um leve e um pesado.'][k]}
    {:else if mexeu}Com {s.filter((h) => h !== 'H').join(' e ') || 'dois H'}, as barras não cobrem o contorno. Compare as alturas.
    {:else}O contorno é o espectro de um frasco. Leve átomos à molécula até as barras cheias o cobrirem. Que halogênio está aí?{/if}
  </p>
  {#if ok}<button type="button" class="recomecar" onclick={() => { k = (k + 1) % 4; s = ['H', 'H']; vez = 0; mexeu = false; }}>{k === 3 ? 'Recomeçar' : 'Próximo frasco'}</button>{/if}
</section>

<style>
  .meu { fill: var(--destaque); opacity: 0.75; } .meu.ok { fill: var(--acidos); } .alvo { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 5 4; } .h, .ch { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .cl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.6; } .br { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.6; }
</style>
