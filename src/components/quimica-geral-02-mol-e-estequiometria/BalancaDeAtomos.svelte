<script lang="ts">
  // Cena 2: balança de dois pratos. Arraste moléculas inteiras; o braço usa as massas reais e só para quando os átomos são os mesmos.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Molecula from './Molecula.svelte';
  import { lim } from '../figura-viva/gesto';
  import { correr } from '../figura-viva/animar';
  import { REACOES, equacaoTexto, formulaParaTexto, massaMolarDe, verificarBalanceamento } from '../../lib/quimica-geral-02-mol-e-estequiometria';
  let { descricao }: { descricao: string } = $props();
  const LISTA = ['agua', 'amonia', 'propano', 'ferro'].map((id) => REACOES.find((r) => r.id === id)!), MAX = 7;
  let k = $state(0), n = $state([1, 1, 1, 1]), ang = $state(0);
  const r = $derived(LISTA[k]!), nr = $derived(r.reagentes.length), esp = $derived([...r.reagentes, ...r.produtos]);
  const v = $derived(verificarBalanceamento(r.reagentes.map((e, i) => ({ formula: e.formula, coef: n[i]! })), r.produtos.map((e, i) => ({ formula: e.formula, coef: n[nr + i]! }))));
  const massa = (a: number, b: number) => esp.slice(a, b).reduce((s, e, i) => s + massaMolarDe(e.formula) * n[a + i]!, 0);
  const alvo = $derived(v.balanceada ? 0 : lim((massa(nr, esp.length) - massa(0, nr)) * 0.22, -11, 11));
  $effect(() => { if (Math.abs(ang - alvo) > 0.03) return correr((dt) => (ang += (alvo - ang) * Math.min(1, 4 * dt))); });
  const pr = (s: number) => ({ x: 200 + s * 122 * Math.cos((ang * Math.PI) / 180), y: 58 + s * 122 * Math.sin((ang * Math.PI) / 180) });
  // moléculas empilhadas no prato, em linhas
  const pilha = $derived([0, 1].map((l) => { const ids = esp.flatMap((e, i) => ((i < nr) === !l ? Array.from({ length: n[i]! }, () => ({ id: e.id, i })) : [])); const g = ids.some((q) => q.id === 'C3H8' || q.id === 'Fe2O3'); return ids.map((q, j) => ({ ...q, x: -54 + (j % 5) * 27, y: -14 - Math.floor(j / 5) * 25, r: g && (q.id === 'C3H8' || q.id === 'Fe2O3') ? 4.4 : 6 })); }));
  const sx = (i: number) => (i < nr ? 52 + i * 78 : 400 - 52 - (esp.length - 1 - i) * 78);
  const trocar = () => { k = (k + 1) % LISTA.length; n = [1, 1, 1, 1]; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Balança de átomos">
  <svg viewBox="0 0 400 372" class="cena-svg" role="group" aria-label={descricao}>
    <text x="200" y="18" text-anchor="middle" class="simb">{equacaoTexto(r, n.slice(0, esp.length))}</text>
    <path d="M 200 58 V 252 M 156 252 H 244" class="pe" /><path d={`M ${pr(-1).x} ${pr(-1).y} L ${pr(1).x} ${pr(1).y}`} class="braco" /><circle cx="200" cy="58" r="8" class="pino" />
    {#each [-1, 1] as s, l (s)}{@const p = pr(s)}<path d={`M ${p.x} ${p.y} L ${p.x - 66} ${p.y + 128} M ${p.x} ${p.y} L ${p.x + 66} ${p.y + 128}`} class="cordao" /><path d={`M ${p.x - 73} ${p.y + 128} H ${p.x + 73} Q ${p.x + 64} ${p.y + 144} ${p.x + 40} ${p.y + 144} H ${p.x - 40} Q ${p.x - 64} ${p.y + 144} ${p.x - 73} ${p.y + 128} Z`} class="prato" class:igual={v.balanceada} />
      {#each pilha[l]! as q, j (j)}<Molecula id={q.id} x={p.x + q.x} y={p.y + 128 + q.y} r={q.r} />{/each}{/each}
    <!-- contagem de átomos -->
    {#each Object.entries(v.balancoPorElemento) as [e, b], i (e)}<g opacity={b.esquerda === b.direita ? 0.55 : 1}><text x="182" y={150 + i * 24} text-anchor="end" class="rot-b">{b.esquerda}</text><circle cx="200" cy={146 + i * 24} r="11" class="el" class:ok={b.esquerda === b.direita} /><text x="200" y={150 + i * 24} text-anchor="middle" class="bola-t">{e}</text><text x="218" y={150 + i * 24} class="rot-b">{b.direita}</text></g>{/each}
    <!-- estoque -->
    <path d="M 8 344 H 170 M 230 344 H 392" class="prateleira" />
    {#each esp as e, i (k + e.id + i)}<text x={sx(i)} y="362" text-anchor="middle" class="rot">{formulaParaTexto(e.formula)}</text>
      {#if n[i]! < MAX}<Peca casa={{ x: sx(i), y: 318 }} alvos={[{ id: 'p', x: pr(i < nr ? -1 : 1).x, y: pr(i < nr ? -1 : 1).y + 100, nome: i < nr ? 'prato dos reagentes' : 'prato dos produtos' }]} raio={84} w={64} rotulo={`Pôr ${formulaParaTexto(e.formula)}`} mostrarLugares={false} aoencaixar={() => (n[i] = n[i]! + 1)}>{#snippet children()}<Molecula id={e.id} r={e.id === 'C3H8' || e.id === 'Fe2O3' ? 7 : 10} />{/snippet}</Peca>{/if}
      {#if n[i]! > 1}<g class="tirar"><circle cx={sx(i) + 26} cy="286" r="9" class="menos" /><path d={`M ${sx(i) + 22} 286 h 8`} class="eixo" /><rect x={sx(i) + 10} y="266" width="32" height="32" class="toque" style="cursor:pointer" role="button" tabindex="0" aria-label={`Tirar ${formulaParaTexto(e.formula)}`} onclick={() => (n[i] = n[i]! - 1)} onkeydown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); n[i] = n[i]! - 1; } }} /></g>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if v.balanceada}Equilíbrio: {equacaoTexto(r, n.slice(0, esp.length))}. Os mesmos átomos dos dois lados, só com vizinhos diferentes. {k < LISTA.length - 1 ? 'Tente outra reação.' : ''}
    {:else if n.slice(0, esp.length).every((q) => q === 1)}Uma molécula de cada, e a balança pende. Ponha mais moléculas inteiras até os átomos se igualarem.
    {:else}{Object.entries(v.balancoPorElemento).filter(([, b]) => b.esquerda !== b.direita).map(([e, b]) => `${e}: ${b.esquerda} de um lado, ${b.direita} do outro`).join('; ')}.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => (n = [1, 1, 1, 1])}>Recomeçar</button><button type="button" class="recomecar" onclick={trocar}>Trocar a reação</button></div>
</section>

<style>
  .pe { fill: none; stroke: var(--texto-secundario); stroke-width: 7; stroke-linecap: round; } .braco { stroke: var(--texto); stroke-width: 6; stroke-linecap: round; } .pino { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.6; } .cordao { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; }
  .prato { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2.4; } .prato.igual { fill: var(--acidos-suave); stroke: var(--acidos); } .el { fill: var(--superficie); stroke: var(--erro); stroke-width: 2; } .el.ok { stroke: var(--acidos); } .prateleira { stroke: var(--borda); stroke-width: 3; } .menos { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; }
</style>
