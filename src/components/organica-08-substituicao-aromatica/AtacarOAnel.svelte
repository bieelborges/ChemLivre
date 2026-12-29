<script lang="ts">
  // Âncora: Br2 sozinho não entra; com FeBr3, entra e quebra a aromaticidade; perder H⁺ a devolve, somar Br⁻ não.
  import '../figura-viva/estilo.css';
  import Anel, { vert } from '../figura-viva/Anel.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  type F = 'ini' | 'polar' | 'sigma' | 'subst' | 'soma';
  let f = $state<F>('ini'), aviso = $state('');
  const X = 104, Y = 132, h = vert(X, Y, 72, 0), NIV: Record<F, number> = { ini: 176, polar: 176, sigma: 112, subst: 232, soma: 156 };
  const por = (q: string) => { if (q === 'febr') { f = 'polar'; aviso = ''; } else if (f === 'polar') { f = 'sigma'; aviso = ''; } else aviso = 'Nada aconteceu. Um alqueno já teria reagido, mas o anel resiste. O Br₂ precisa de ajuda: leve-o ao FeBr₃.'; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Atacar o anel">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#if f === 'sigma'}<Anel x={X} y={Y} duplas={[2, 4]} subs={{}} quebrado />{:else if f === 'soma'}<Anel x={X} y={Y} duplas={[2, 4]} subs={{ 1: 'Br' }} quebrado />{:else}<Anel x={X} y={Y} subs={f === 'subst' ? { 0: 'Br' } : {}} />{/if}
    {#if f === 'sigma' || f === 'soma'}{@const c = vert(X, Y, 48, 0)}<line x1={c.x} y1={c.y} x2={c.x - 17} y2={c.y - 20} class="lig" /><line x1={c.x} y1={c.y} x2={c.x + 17} y2={c.y - 20} class="lig" /><text x={c.x - 24} y={c.y - 24} text-anchor="middle" class="simb">H</text><text x={c.x + 26} y={c.y - 24} text-anchor="middle" class="simb">Br</text>{/if}
    {#if f === 'sigma'}{#each [1, 3, 5] as k (k)}{@const c = vert(X, Y, 62, k)}<circle cx={c.x} cy={c.y} r="9" class="mais" /><text x={c.x} y={c.y + 4} text-anchor="middle" class="bola-t">+</text>{/each}{/if}
    <text x={X} y="22" text-anchor="middle" class="rot-b">{f === 'sigma' ? 'cátion, sem aromaticidade' : f === 'soma' ? 'dieno, sem aromaticidade' : f === 'subst' ? 'bromobenzeno' : 'benzeno'}</text>
    <!-- energia -->
    <path d="M 226 40 V 262" class="eixo" /><text x="232" y="48" class="rot">energia</text>
    {#each [['ini', 'benzeno + Br₂', 240], ['sigma', 'cátion', 240], ['soma', 'adição', 240], ['subst', 'substituição', 240]] as [id, n, x] (id)}<line x1="236" x2="336" y1={NIV[id as F]} y2={NIV[id as F]} class="niv" class:on={f === id || (id === 'ini' && f === 'polar')} /><text {x} y={NIV[id as F] + (id === 'ini' ? 18 : -6)} class="rot">{n}</text>{/each}
    <circle cx="328" cy={NIV[f]} r="6" class="ponto" style="transition: cy 0.5s" />
    {#if f === 'ini'}
      <rect x="196" y="282" width="92" height="36" rx="18" class="fe" /><text x="242" y="305" text-anchor="middle" class="rot-b">FeBr₃</text>
      <Peca casa={{ x: 60, y: 300 }} w={90} h={46} raio={58} alvos={[{ id: 'anel', x: X, y: Y, nome: 'anel' }, { id: 'febr', x: 224, y: 300, nome: 'catalisador FeBr₃' }]} rotulo="Bromo, Br₂" aoencaixar={por}><circle cx="-14" r="15" class="br" /><circle cx="14" r="15" class="br" /><text x="-14" y="4" text-anchor="middle" class="bola-t">Br</text><text x="14" y="4" text-anchor="middle" class="bola-t">Br</text></Peca>
    {:else if f === 'polar'}
      <rect x="116" y="282" width="100" height="36" rx="18" class="fe" /><text x="170" y="305" text-anchor="middle" class="rot-b">Br–FeBr₃⁻</text>
      <Peca casa={{ x: 88, y: 300 }} raio={60} alvos={[{ id: 'anel', x: X, y: Y, nome: 'anel' }]} rotulo="Bromo positivo, Br⁺" aoencaixar={por}><circle r="16" class="br pos" /><text y="4" text-anchor="middle" class="bola-t">Br⁺</text></Peca>
    {:else if f === 'sigma'}
      <Peca casa={{ x: 104, y: 300 }} w={90} raio={34} alvos={[{ id: 'subst', x: h.x - 26, y: h.y - 2, nome: 'hidrogênio' }, { id: 'soma', x: vert(X, Y, 64, 1).x, y: vert(X, Y, 64, 1).y, nome: 'carbono positivo' }]} rotulo="Íon FeBr₄⁻" aoencaixar={(q) => (f = q as F)}><rect x="-42" y="-17" width="84" height="34" rx="17" class="fe" /><text y="5" text-anchor="middle" class="bola-t">Br–FeBr₃⁻</text></Peca>
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f === 'subst'}Saiu H⁺ e o anel voltou a ser aromático: o melhor final. Por isso o benzeno troca um H em vez de somar.
    {:else if f === 'soma'}Somou, como um alqueno faria, mas a aromaticidade se perdeu, e o produto ficou acima da partida. O anel não segue este caminho.
    {:else if f === 'sigma'}O anel deu dois elétrons ao Br e perdeu a aromaticidade; a carga + se reparte por três carbonos. Leve o FeBr₄⁻ ao H ou a um carbono positivo.
    {:else if f === 'polar'}O FeBr₃ puxou um Br e deixou o outro com carga positiva. Leve-o ao anel.
    {:else if aviso}{aviso}
    {:else}Leve o Br₂ ao anel.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { f = f === 'subst' || f === 'soma' ? 'sigma' : 'ini'; aviso = ''; }}>{f === 'subst' || f === 'soma' ? 'Voltar ao cátion' : 'Recomeçar'}</button>
</section>

<style>
  .br { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.8; } .pos { stroke-width: 3; } .fe { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 1.8; } .mais { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.5; }
  .niv { stroke: var(--texto-secundario); stroke-width: 2; } .niv.on { stroke: var(--destaque); stroke-width: 4; }
</style>
