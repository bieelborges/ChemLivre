<script lang="ts">
  // Cena 6: montar C6H12O com os carbonos do espectro de 13C. As valências e os deslocamentos decidem.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { BRACOS, cabe, dados, julga, type Montagem } from '../../lib/organica-19-elucidacao-integrada';
  let { descricao }: { descricao: string } = $props();
  const PE = dados.caso.pecas, L = [[52, 132], [52, 216], [116, 174], [184, 174], [252, 174], [316, 174]], PX = (i: number) => 34 + i * 58.4, X = (d: number) => (d > 100 ? 40 : 330 - d * 5.4), br = (x: number) => String(x).replace('.', ',');
  let m = $state<Montagem>([null, null, null, null, null, null]), erro = $state<[string, number] | null>(null);
  const v = $derived(julga(m)), n = $derived(m.filter(Boolean).length), p = (id: string) => PE.find((q) => q.id === id)!;
  function poe(id: string, onde: string) { const l = Number(onde); if (!cabe(id, l)) { erro = [id, l]; return; } erro = null; m = m.map((x, i) => (i === l ? id : x === id ? null : x)); }
  const tira = (i: number) => { m = m.map((x, j) => (j === i ? null : x)); erro = null; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O caso final">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 16 74 H 346 M 60 68 l 8 12 M 66 68 l 8 12" class="eixo" />{#each [214, 40.6, 33.5, 18.5, 8] as d (d)}<path d={`M ${X(d)} 74 V ${d === 18.5 ? 24 : d === 214 ? 50 : 36}`} class="pk" class:us={PE.filter((q) => q.d === d).every((q) => m.includes(q.id))} /><text x={X(d)} y="94" text-anchor="middle" class="rot">{br(d)}</text>{/each}<text x="190" y="22" text-anchor="middle" class="rot-b">C₆H₁₂O</text><text x="190" y="42" text-anchor="middle" class="rot">IV 1715</text>
    <path d="M 52 132 L 116 174 M 52 216 L 116 174 H 316" class="lig" />{#each L as [x, y], i (i)}{#if m[i]}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Tirar ${p(m[i]!).t} em ${br(p(m[i]!).d)}`} onclick={() => tira(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tira(i); } }}><circle cx={x} cy={y} r="25" class="pc" class:certo={v === 'certo'} class:du={(v === 'ponta' && i === 5) || (v === 'pares' && [0, 1, 5].includes(i))} /><text {x} y={y + 1} text-anchor="middle" class="rot-b">{p(m[i]!).t}</text><text {x} y={y + 16} text-anchor="middle" class="mi">{br(p(m[i]!).d)}</text></g>{:else}<circle cx={x} cy={y} r="25" class="vz" />{/if}{/each}
    {#if n < 6}<text x="8" y="262" class="rot">carbonos do espectro</text>{/if}{#each PE as q, i (q.id)}{#if !m.includes(q.id)}<Peca casa={{ x: PX(i), y: 296 }} w={54} h={54} raio={34} mostrarLugares={false} alvos={L.map(([x, y], j) => ({ id: String(j), x, y, nome: `lugar com ${BRACOS[j]} ${BRACOS[j] === 1 ? 'braço' : 'braços'}` }))} rotulo={`${q.t} em ${br(q.d)}${q.id === 'b2' ? ', segundo' : ''}`} aoencaixar={(l) => poe(q.id, l)}><circle r="25" class="pc" /><text y="1" text-anchor="middle" class="rot-b">{q.t}</text><text y="16" text-anchor="middle" class="mi">{br(q.d)}</text></Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if v === 'certo'}Caso encerrado: 2-metil-3-pentanona. Fórmula, carbonila, tipos de carbono e deslocamentos contam a mesma história.
    {:else if v === 'ponta'}Quase. Um CH₃ colado na C=O apareceria perto de 29, como na butanona. O da ponta está em 8. Troque a C=O com o CH₂.
    {:else if v === 'pares'}Os dois CH₃ de 18,5 são iguais, então precisam estar no mesmo carbono. Toque numa peça para tirá-la.
    {:else if erro}O {p(erro[0]).t} faz {p(erro[0]).v} {p(erro[0]).v === 1 ? 'ligação' : 'ligações'} com vizinhos, e esse lugar pede {BRACOS[erro[1]]}.
    {:else if n}{n} de 6 carbonos no lugar. {m.includes('d') ? 'Quem fica ao lado do CH?' : 'Onde cabe o CH, com três vizinhos?'}
    {:else}Seis carbonos, cinco sinais: dois CH₃ são iguais. Monte a molécula com as peças que o espectro revelou.{/if}
  </p>
  {#if n}<button type="button" class="recomecar" onclick={() => { m = m.map(() => null); erro = null; }}>Recomeçar</button>{/if}
</section>

<style>
  .pk { stroke: var(--redox); stroke-width: 5; } .pk.us { stroke: var(--acidos); } .vz { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 5 4; } .pc { fill: var(--superficie); stroke: var(--destaque); stroke-width: 3; } .pc.certo { stroke: var(--acidos); stroke-width: 5; } .pc.du { stroke: var(--aviso); stroke-width: 5; } .mi { fill: var(--texto-secundario); font-size: 12.5px; font-weight: 600; }
</style>
