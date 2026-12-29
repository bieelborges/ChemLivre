<script lang="ts">
  // Cena 4: o elétron do hélio cai de nível em nível; duas escadas que a luz não liga. Cada queda permitida grava uma linha.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { corDoComprimentoDeOnda, hex } from '../../lab/modelos/cor';
  import { dados, HELIO, queda } from '../../lib/fisico-quimica-11-atomos-e-termos';
  let { descricao }: { descricao: string } = $props();
  const X = [[38, 92, 146], [216, 270, 324]], Y: Record<string, number> = { '1¹S': 238, '2¹S': 160, '2¹P': 144, '3¹S': 84, '3¹P': 64, '3¹D': 72, '2³S': 182, '2³P': 154, '3³S': 94, '3³P': 74, '3³D': 72 };
  const pos = (id: string) => { const n = HELIO.find((h) => h.id === id)!; return { x: X[n.m === 1 ? 0 : 1][n.L], y: Y[id] }; }, L = dados.helio.linhas, FX = (nm: number) => 14 + ((nm - 380) / 360) * 332;
  let em = $state('3³D'), film = $state<number[]>([]), m = $state<{ t: string; nm?: number; q?: string }>({ t: '' });
  function vai(id: string) { const a = HELIO.find((h) => h.id === em)!, b = HELIO.find((h) => h.id === id)!; if (Y[id] < Y[em] && b.n >= a.n) { m = { t: 'sobe', q: id }; em = id; return; } const r = queda(a, b); if (r !== 'ok') { m = { t: r, q: id }; return; } const l = L.find((x) => x.de === em && x.para === id); if (l && !film.includes(l.nm)) film = [...film, l.nm]; m = { t: l ? 'linha' : 'inv', nm: l?.nm, q: id }; em = id; }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Dois hélios em um">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <text x="92" y="20" text-anchor="middle" class="rot-b">spins opostos</text><text x="270" y="20" text-anchor="middle" class="rot-b">spins paralelos</text>{#each ['S', 'P', 'D'] as l, i (l)}<text x={X[0][i]} y="40" text-anchor="middle" class="rot">{l}</text><text x={X[1][i]} y="40" text-anchor="middle" class="rot">{l}</text>{/each}<path d="M 181 30 V 246" class="guia-c" />
    {#each HELIO as h (h.id)}{@const p = pos(h.id)}<path d={`M ${p.x - 21} ${p.y} h 42`} class="nv" class:eu={em === h.id} /><text x={p.x + 21} y={p.y + 14} text-anchor="end" class="rot n">{h.n}</text>{/each}
    <rect x="8" y="262" width="344" height="42" rx="6" class="filme" />{#each film as nm (nm)}<path d={`M ${FX(nm)} 266 V 300`} style={`stroke:${hex(corDoComprimentoDeOnda(nm))}`} class="risca" />{/each}<text x="8" y="322" class="rot">380 nm</text><text x="352" y="322" text-anchor="end" class="rot">{film.length} de 6 linhas visíveis</text>
    <Peca casa={pos(em)} w={48} h={48} raio={25} mostrarLugares={false} alvos={HELIO.filter((h) => h.id !== em).map((h) => ({ id: h.id, ...pos(h.id), nome: h.id }))} rotulo={`Elétron excitado do hélio, em ${em}`} aoencaixar={vai}><circle r="12" class="el" /></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if m.t === 'linha' && film.length === 6}Seis linhas, três de cada escada. Os primeiros espectroscopistas acharam que eram dois gases diferentes.
    {:else if m.t === 'linha'}{em}: linha em {String(m.nm).replace('.', ',')} nm gravada. Suba o elétron de novo e procure outra.
    {:else if m.t === 'inv'}Queda permitida, mas a luz fica fora do visível. {em === '1¹S' ? 'De volta ao fundo.' : ''} Suba e tente outra.
    {:else if m.t === 'spin'}De {em} a {m.q} seria preciso virar um spin, e a luz quase nunca faz isso. {em === '2³S' ? 'Este elétron ficou preso aqui.' : 'Fique na mesma escada.'}
    {:else if m.t === 'L'}{em} → {m.q} não: o fóton leva uma unidade de giro, então a letra tem de mudar para a vizinha.
    {:else if m.t === 'sobe'}Uma pancada na descarga elétrica levou o elétron a {em}. Agora deixe-o cair.
    {:else}Arraste o elétron para um nível mais baixo e veja se nasce uma linha. Para cima, a descarga elétrica o leva aonde você quiser.{/if}
  </p>
  {#if film.length}<button type="button" class="recomecar" onclick={() => { film = []; em = '3³D'; m = { t: '' }; }}>Recomeçar</button>{/if}
</section>

<style>
  .nv { stroke: var(--texto-secundario); stroke-width: 3; } .nv.eu { stroke: var(--destaque); stroke-width: 5; } .n { font-size: 11px; } .filme { fill: #101014; stroke: var(--borda); } .risca { stroke-width: 4; } .el { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
</style>
