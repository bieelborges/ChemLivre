<script lang="ts">
  // Cena 1 (âncora): o anel apoiado num vértice. A altura de cada vértice é a energia de um orbital; os elétrons enchem de baixo para cima.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { classe, encher, especie, sozinhos } from '../../lib/organica-07-aromaticidade';
  let { descricao }: { descricao: string } = $props();

  let n = $state(5), e = $state(0), aviso = $state(''), aromaticos = $state<string[]>([]);
  const CX = 182, CY = 122, R = 78;
  const vert = (k: number, r = R) => { const a = (2 * Math.PI * k) / n; return { x: CX + r * Math.sin(a), y: CY + r * Math.cos(a) }; };
  // ordem de enchimento: 0, depois os pares (1, n−1), (2, n−2)…
  const ordem = $derived.by(() => { const o = [0]; for (let k = 1; o.length < n; k++) { o.push(k); if (n - k !== k && o.length < n) o.push(n - k); } return o; });
  const oc = $derived(encher(n, e)), c = $derived(n - e > 2 ? 'faltam' : classe(e)), sp = $derived(especie(n, e)), so = $derived(sozinhos(n, e)), carga = $derived(n - e);
  $effect(() => { if (c === 'aromático' && e >= n - 1 && !aromaticos.includes(`${n}${e}`)) aromaticos = [...aromaticos, `${n}${e}`]; });
  function por(q: string) { aviso = ''; if (q === 'c') { if (n < 8) n++; else aviso = 'Oito carbonos é o limite desta figura.'; } else if (e < Math.min(2 * n, n + 2)) e++; else aviso = 'Mais que isso, a carga negativa ficaria grande demais.'; }
  const q = $derived(carga === 0 ? 'neutro' : carga > 0 ? `${carga === 1 ? '' : carga}+` : `${carga === -1 ? '' : -carga}−`);
  const recomecar = () => { n = 3; e = 0; aviso = ''; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Encher os andares do anel">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx={CX} cy={CY} r={R} class="roda" /><line x1="10" x2="276" y1={CY} y2={CY} class="guia-c" /><text x="10" y={CY - 8} class="rot">↑ atrapalha</text><text x="10" y={CY + 17} class="rot">↓ segura</text>
    <polygon points={Array.from({ length: n }, (_, k) => { const p = vert(k); return `${p.x},${p.y}`; }).join(' ')} class="anel" class:bom={c === 'aromático'} class:mau={c === 'antiaromático'} />
    {#each ordem as k, i (k)}{@const p = vert(k)}
      <line x1={p.x - 17} x2={p.x + 17} y1={p.y} y2={p.y} class="andar" />
      {#if oc[i] > 0}<path d={`M ${p.x - (oc[i] > 1 ? 6 : 0)} ${p.y + 12} v -24 m -4 5 l 4 -5 l 4 5`} class="el" class:so={oc[i] === 1} />{/if}{#if oc[i] > 1}<path d={`M ${p.x + 6} ${p.y - 12} v 24 m -4 -5 l 4 5 l 4 -5`} class="el" />{/if}
    {/each}
    <text x="289" y="40" class="rot">carbonos</text><text x="289" y="62" class="simb">{n}</text><text x="289" y="92" class="rot">elétrons π</text><text x="289" y="114" class="simb">{e}</text><text x="289" y="144" class="rot">carga</text><text x="289" y="166" class="simb">{q}</text>
    {#if e}<text x={CX} y="232" text-anchor="middle" class="rot-b">{sp?.nome ?? `anel de ${n}, ${e} elétrons`}</text>{/if}
    <Peca casa={{ x: 90, y: 270 }} raio={120} alvos={[{ id: 'c', x: CX, y: CY, nome: 'anel' }]} mostrarLugares={false} rotulo="Carbono" aoencaixar={por}><circle r="16" class="carb" /><text y="5" text-anchor="middle" class="bola-t claro">C</text></Peca>
    <Peca casa={{ x: 210, y: 270 }} raio={120} alvos={[{ id: 'e', x: CX, y: CY, nome: 'anel' }]} mostrarLugares={false} rotulo="Elétron" aoencaixar={por}><circle r="16" class="ele" /><text y="5" text-anchor="middle" class="bola-t claro">e⁻</text></Peca>
    <text x="90" y="307" text-anchor="middle" class="rot">mais um carbono</text><text x="210" y="307" text-anchor="middle" class="rot">mais um elétron</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !e}Um anel plano de {n} carbonos. Cada vértice é um andar: quanto mais baixo, mais estável. Com quantos elétrons os andares de baixo ficam completos? Vá pondo.
    {:else if c === 'faltam'}{e} {e === 1 ? 'elétron' : 'elétrons'} para {n} carbonos: carga {q}, alta demais para existir assim. Continue pondo.
    {:else if c === 'aromático'}{e} elétrons, andares cheios, ninguém sozinho: aromático. {sp ? `${sp.nome[0].toUpperCase()}${sp.nome.slice(1)}: ${sp.nota}.` : ''} {aromaticos.length === 1 ? 'Ponha um carbono e veja se 6 continua valendo.' : ''}
    {:else if c === 'antiaromático'}{e} elétrons: sobram {so} sozinhos, cada um num andar. {sp ? `${sp.nome[0].toUpperCase()}${sp.nome.slice(1)}: ${sp.nota}.` : 'Se o anel ficasse plano, seria instável.'}
    {:else}Um elétron ficou sem par. {sp ? `${sp.nome[0].toUpperCase()}${sp.nome.slice(1)}: ${sp.nota}. ` : ''}Continue.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { e = 0; aviso = ''; }}>Tirar os elétrons</button><button type="button" class="recomecar" onclick={recomecar}>Anel de três</button></div>
</section>

<style>
  .roda { fill: none; stroke: var(--borda); stroke-width: 1.4; } .anel { fill: none; stroke: var(--texto-secundario); stroke-width: 2.4; } .bom { fill: var(--acidos-suave); stroke: var(--acidos); } .mau { fill: var(--erro-suave); stroke: var(--erro); }
  .andar { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; } .el { stroke: var(--destaque); stroke-width: 2.4; fill: none; stroke-linecap: round; } .so { stroke: var(--erro); }
  .carb { fill: var(--texto-secundario); } .ele { fill: var(--destaque); } .claro { fill: var(--superficie); }
</style>
