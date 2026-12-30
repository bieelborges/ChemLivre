<script lang="ts">
  // Cena 5a: degraus de entalpia que se viram e se encaixam. Quando a panela tem só o alvo, a altura é a entalpia procurada (Exemplo 2.5, p. 54).
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { HF } from '../../lib/fisico-quimica-02-primeira-lei';
  import { num as fmt } from '../figura-viva/num';
  let { descricao }: { descricao: string } = $props();
  const ET = [
    { t: 'propeno + H₂ → propano', d: -124, s: { C3H6: -1, H2: -1, C3H8: 1 } }, { t: 'queima do propano', d: -2220, s: { C3H8: -1, O2: -5, CO2: 3, H2O: 4 } }, { t: 'H₂ + ½ O₂ → água', d: HF.H2O_l.fH, s: { H2: -1, O2: -0.5, H2O: 1 } },
  ] as { t: string; d: number; s: Record<string, number> }[];
  const NOME: Record<string, string> = { C3H6: 'C₃H₆', H2: 'H₂', C3H8: 'C₃H₈', O2: 'O₂', CO2: 'CO₂', H2O: 'H₂O' }, K = 0.072;
  let vira = $state([1, 1, 1]), ordem = $state<number[]>([]);
  const saldo = $derived(ordem.reduce<Record<string, number>>((a, i) => { for (const [e, v] of Object.entries(ET[i]!.s)) a[e] = (a[e] ?? 0) + v * vira[i]!; return a; }, {}));
  const soma = $derived(ordem.reduce((a, i) => a + ET[i]!.d * vira[i]!, 0)), livres = $derived([0, 1, 2].filter((i) => !ordem.includes(i)));
  const lado = (s: number) => Object.entries(saldo).filter(([, v]) => v * s > 0).map(([e, v]) => `${Math.abs(v) === 1 ? '' : `${fmt(Math.abs(v), Math.abs(v) % 1 ? 1 : 0)} `}${NOME[e]}`).join(' + ');
  const certo = $derived(ordem.length === 3 && saldo.H2 === 0 && saldo.C3H8 === 0);
  const nivel = $derived(ordem.reduce<number[]>((a, i) => [...a, a.at(-1)! - ET[i]!.d * vira[i]! * K], [52]));
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Escada de Hess">
  <svg viewBox="0 0 400 382" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 26 30 V 236 m -5 -196 l 5 -10 l 5 10" class="eixo" /><text x="34" y="26" class="rot">entalpia</text><path d="M 34 52 H 62" class="piso" />
    {#each ordem as i, j (i)}{@const a = nivel[j]!}{@const b = nivel[j + 1]!}<rect x={62 + j * 78} y={Math.min(a, b)} width="70" height={Math.max(3, Math.abs(b - a))} class={b > a ? 'desce' : 'sobe'} /><path d={`M ${132 + j * 78} ${b} h 8`} class="piso" /><text x={97 + j * 78} y={b > a ? b + 15 : b - 6} text-anchor="middle" class="rot-b">{fmt(ET[i]!.d * vira[i]!, 0)}</text>{/each}
    {#if certo}<path d={`M 352 52 V ${nivel[3]} m -6 -10 l 6 10 l 6 -10`} class="direta" /><path d="M 330 52 H 366" class="guia-c" /><text x="344" y="130" text-anchor="end" class="simb">{fmt(soma, 0)} kJ</text>{/if}
    <!-- panela: o que entrou e o que saiu, somadas as etapas -->
    <rect x="16" y="246" width="368" height="30" rx="8" class="panela" class:certo /><text x="200" y="266" text-anchor="middle" class="rot-b">{ordem.length ? `${lado(-1)} → ${lado(1)}` : 'soma das etapas'}</text>
    {#each livres as i (i)}{@const x = 68 + i * 132}<text x={x} y="372" text-anchor="middle" class="rot">{ET[i]!.t}</text>
      <Peca casa={{ x, y: 330 }} alvos={[{ id: 'e', x: 97 + ordem.length * 78, y: 130, nome: 'fim da escada' }]} raio={120} w={70} h={56} rotulo={`Etapa ${ET[i]!.t}, ${vira[i]! > 0 ? '' : 'virada, '}${fmt(ET[i]!.d * vira[i]!, 0)} quilojoules`} mostrarLugares={false} aoencaixar={() => (ordem = [...ordem, i])}>{#snippet children()}<rect x="-30" y="-20" width="60" height="40" rx="4" class={ET[i]!.d * vira[i]! < 0 ? 'desce' : 'sobe'} /><path d={ET[i]!.d * vira[i]! < 0 ? 'M -18 -11 V 11 m -5 -7 l 5 7 l 5 -7' : 'M -18 11 V -11 m -5 7 l 5 -7 l 5 7'} class="lig" /><text x="8" y="5" text-anchor="middle" class="rot-b">{fmt(Math.abs(ET[i]!.d), 0)}</text>{/snippet}</Peca>
      <circle cx={x + 46} cy="300" r="12" class="virar" /><path d={`M ${x + 41} 302 a 5.500 5.500 0 1 1 5 3.500 m 0 0 l 4 -3 m -4 3 l 4 3`} class="eixo" /><rect x={x + 26} y="280" width="40" height="36" class="toque" style="cursor:pointer" role="button" tabindex="0" aria-label={`Virar a etapa ${ET[i]!.t}`} onclick={() => (vira[i] = -vira[i]!)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vira[i] = -vira[i]!; } }} />{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !ordem.length}Quanto calor dá queimar propeno até CO₂ e água? Monte a escada com as três etapas. A seta curva vira uma etapa ao contrário.
    {:else if certo}Sobrou só a queima do propeno, e o desnível é {fmt(soma, 0)} kJ. Ninguém precisou queimar propeno: a entalpia só depende das pontas da escada.
    {:else if ordem.length === 3}Sobraram ou faltaram H₂ e propano na soma. O alvo é C₃H₆ + 4,5 O₂ → 3 CO₂ + 3 H₂O. Desmonte e vire uma das etapas.
    {:else}Na panela ainda há {[saldo.C3H8 ? 'propano' : '', saldo.H2 ? 'H₂' : ''].filter(Boolean).join(' e ') || 'coisa'} que não é do alvo. A próxima etapa precisa cancelar.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { ordem = []; vira = [1, 1, 1]; }}>{ordem.length ? 'Desmontar' : 'Recomeçar'}</button>
</section>

<style>
  .desce { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2; } .sobe { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; } .piso { stroke: var(--texto); stroke-width: 4; } .direta { fill: none; stroke: var(--acidos); stroke-width: 5; } .panela { fill: var(--superficie); stroke: var(--borda); stroke-width: 2; } .panela.certo { stroke: var(--acidos); fill: var(--acidos-suave); } .virar { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; }
</style>
