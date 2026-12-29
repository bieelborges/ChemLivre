<script lang="ts">
  // Cena 1 (âncora): dois átomos disputam o par. A nuvem pende para o mais eletronegativo e o ponto anda no triângulo de ligação.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { chi, classificar, dados, desvioDoPar, metal, nomeDe } from '../../lib/quimica-geral-06-ligacoes';
  let { descricao }: { descricao: string } = $props();

  let esq = $state('H'), dir = $state('Cl');
  let chute = $state(0), visto = $state(false);
  let rastro = $state<{ x: number; y: number; n: string }[]>([]);
  const XE = 104, XD = 256, Y = 92, MEIO = 180;
  const par = $derived(classificar(esq, dir));
  const desvio = $derived(desvioDoPar(esq, dir));
  const virg = (v: number) => v.toFixed(2).replace('.', ',');
  const mais = $derived(chi(dir) >= chi(esq) ? dir : esq), menos = $derived(mais === dir ? esq : dir);
  const px = $derived(MEIO + (visto ? desvio * 38 : chute * 38));
  // carga parcial só no desenho: iônica ganha sinal cheio
  const sinal = $derived((s: string) => (!visto || par.delta < 0.005 || par.tipo === 'metálica' ? '' : (par.tipo === 'iônica' ? '' : 'δ') + (s === mais ? '−' : '+')));

  // triângulo: média de χ na horizontal, diferença na vertical (0,79 = Cs e 3,98 = F nos cantos)
  const MIN = 0.79, MAX = 3.98;
  const tx = (m: number) => 18 + ((m - MIN) / (MAX - MIN)) * 204, ty = (d: number) => 190 - (d / (MAX - MIN)) * 166;
  function revelar() {
    visto = true;
    const n = `${esq}–${dir}`, m = `${dir}–${esq}`;
    if (!rastro.some((r) => r.n === n || r.n === m)) rastro = [...rastro.slice(-5), { x: tx(par.media), y: ty(par.delta), n }];
  }
  function por(s: string, lugar: string) { if (lugar === 'esq') esq = s; else dir = s; visto = false; chute = 0; }
  function recomecar() { esq = 'H'; dir = 'Cl'; chute = 0; visto = false; rastro = []; }
  const acertou = $derived(Math.abs(chute - desvio) < 0.3);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quem puxa mais o par">
  <div class="par">
    <svg viewBox="0 0 360 272" class="cena-svg" role="group" aria-label={descricao}>
      {#if visto && par.tipo === 'metálica'}
        <rect x="40" y={Y - 52} width="280" height="104" rx="50" class="nuvem mar" />
        {#each [-108, -72, -38, -8, 26, 60, 96, 118] as d, k (k)}<circle cx={MEIO + d} cy={Y + (k % 2 ? 34 : -36)} r="4" class="eletron" />{/each}
      {:else if visto}
        <ellipse cx={MEIO + desvio * 74} cy={Y} rx={110 - Math.abs(desvio) * 62} ry={40 + Math.abs(desvio) * 8} class="nuvem" />
      {/if}
      {#each [{ s: esq, x: XE }, { s: dir, x: XD }] as a, k (k)}
        <circle cx={a.x} cy={Y} r="25" class="bola at" class:met={metal(a.s)} /><text x={a.x} y={Y + 5} text-anchor="middle" class="simb">{a.s}</text>
        <text x={a.x} y={Y + 68} text-anchor="middle" class="rot">χ = {virg(chi(a.s))}</text>
        <text x={a.x} y={Y - 56} text-anchor="middle" class="carga">{sinal(a.s)}</text>
      {/each}
      {#if !(visto && par.tipo === 'metálica')}
        <g class="duo" style={`transform: translate(${px}px, ${Y}px)`}><circle cx="-6" r="5.5" class="eletron" /><circle cx="6" r="5.5" class="eletron" /></g>
      {/if}
      <text x="180" y="16" text-anchor="middle" class="rot-b">{visto ? `ligação ${par.tipo}` : 'onde fica o par?'}</text>
      {#if !visto}
        <Alca x={px} y={Y} rotulo="Previsão: posição do par de elétrons" min={-100} max={100} valor={Math.round(chute * 100)}
          texto={Math.abs(chute) < 0.1 ? 'no meio' : `puxado para ${chute > 0 ? nomeDe(dir) : nomeDe(esq)}`} cursor="ew-resize"
          aomover={(p) => (chute = lim((p.x - MEIO) / 38, -1, 1))} aoseta={(d) => (chute = lim(chute + d * 0.2, -1, 1))} />
      {/if}
      <!-- prateleira -->
      <line x1="10" y1="262" x2="350" y2="262" class="eixo" />
      {#each dados.prateleira as s, k (s)}
        <Peca casa={{ x: 29 + k * 43, y: 236 }} w={43} h={48} raio={44} alvos={[{ id: 'esq', x: XE, y: Y, nome: 'lugar da esquerda' }, { id: 'dir', x: XD, y: Y, nome: 'lugar da direita' }]} rotulo={`Átomo de ${nomeDe(s)}`} aoencaixar={(l) => por(s, l)}>
          <circle r="18" class="bola at" class:met={metal(s)} /><text y="5" text-anchor="middle" class="bola-t">{s}</text>
        </Peca>
      {/each}
    </svg>
    <svg viewBox="0 0 240 216" class="cena-svg grafico" role="img" aria-label={`Triângulo de ligação. ${visto ? `${esq}–${dir}: diferença ${virg(par.delta)}, média ${virg(par.media)}` : 'O ponto aparece depois da previsão'}.`}>
      <defs>
        <radialGradient id="qg6-i" gradientUnits="userSpaceOnUse" cx="120" cy="24" r="130"><stop offset="0" class="g-i" /><stop offset="1" class="g-i zero" /></radialGradient>
        <radialGradient id="qg6-m" gradientUnits="userSpaceOnUse" cx="18" cy="190" r="130"><stop offset="0" class="g-m" /><stop offset="1" class="g-m zero" /></radialGradient>
        <radialGradient id="qg6-c" gradientUnits="userSpaceOnUse" cx="222" cy="190" r="130"><stop offset="0" class="g-c" /><stop offset="1" class="g-c zero" /></radialGradient>
      </defs>
      {#each ['i', 'm', 'c'] as g (g)}<path d="M 120 24 L 18 190 L 222 190 Z" fill={`url(#qg6-${g})`} />{/each}
      <path d="M 120 24 L 18 190 L 222 190 Z" class="eixo" />
      <text x="120" y="16" text-anchor="middle" class="rot-b">iônica</text>
      <text x="6" y="208" class="rot-b">metálica</text><text x="236" y="208" text-anchor="end" class="rot-b">covalente</text>
      <text x="4" y="60" class="rot">Δχ ↑</text><text x="120" y="207" text-anchor="middle" class="rot">média →</text>
      {#each rastro as r (r.n)}<circle cx={r.x} cy={r.y} r="4" class="antigo" /><text x={r.x + 7} y={r.y - 5} class="rot">{r.n}</text>{/each}
      {#if visto}<circle cx={tx(par.media)} cy={ty(par.delta)} r="7" class="ponto" />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if !visto}Arraste o par de elétrons até onde você acha que ele fica entre {esq} e {dir}. Depois confira.
    {:else}Δχ = {virg(par.delta)}.
      {#if par.tipo === 'metálica'}Os dois são metais e puxam pouco: os elétrons não ficam entre dois átomos, espalham-se por todos.
      {:else if par.tipo === 'iônica'}O par fica quase todo com o {nomeDe(mais).toLocaleLowerCase('pt-BR')}: {menos} vira íon positivo e {mais}, negativo.
      {:else if par.excecao}Passa de 1,7, mas os dois são não metais e {esq}–{dir} é uma molécula. A regra do 1,7 é só um guia.
      {:else if par.tipo === 'covalente apolar'}Átomos iguais, empate: o par fica no meio.
      {:else}O par é dividido, mas fica mais perto do {nomeDe(mais).toLocaleLowerCase('pt-BR')}.{/if}
      {par.tipo === 'metálica' ? '' : acertou ? 'Você previu bem.' : 'Compare com a sua previsão.'} Troque um átomo pela prateleira.{/if}
  </p>
  <div class="linha">
    {#if !visto}<button type="button" class="recomecar" onclick={revelar}>Conferir</button>{/if}
    <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
  </div>
</section>

<style>
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }
  .at { fill: var(--superficie); }
  .met { fill: var(--borda); }
  .simb { font-size: 18px; font-weight: 700; fill: var(--texto); pointer-events: none; }
  .carga { font-size: 17px; font-weight: 700; fill: var(--texto); }
  .nuvem { fill: var(--quimiometria-suave); stroke: var(--quimiometria); stroke-width: 1.4; transition: cx 0.6s, rx 0.6s; }
  .eletron { fill: var(--quimiometria); stroke: var(--superficie); stroke-width: 1; pointer-events: none; }
  .duo { transition: transform 0.15s; pointer-events: none; }
  .g-i { stop-color: var(--erro); stop-opacity: 0.4; } .g-m { stop-color: var(--texto-secundario); stop-opacity: 0.45; } .g-c { stop-color: var(--quimiometria); stop-opacity: 0.4; }
  .zero { stop-opacity: 0; }
  .antigo { fill: var(--texto-secundario); }
  .ponto { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
  @media (prefers-reduced-motion: reduce) { .nuvem, .duo { transition: none; } }
</style>
