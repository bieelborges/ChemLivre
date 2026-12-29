<script lang="ts">
  // Cena 5: emendar duplas estica a onda que a molécula absorve. Com onze, ela sai do ultravioleta e a solução fica laranja.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados } from '../../lib/organica-07-aromaticidade';
  let { descricao }: { descricao: string } = $props();

  const M = dados.lambda_max_nm.itens;
  let i = $state(0), chute = $state(330);
  const m = $derived(M[i]), X = (nm: number) => 24 + ((nm - 200) / 500) * 312;
  // zigue-zague da cadeia conjugada
  const passo = $derived(m.duplas > 4 ? 14 : 30), nC = $derived(2 * m.duplas), x0 = $derived(180 - ((nC - 1) * passo) / 2);
  const P = $derived(Array.from({ length: nC }, (_, k) => ({ x: x0 + k * passo, y: 50 + (k % 2 ? -1 : 1) * passo * 0.29 })));
  const FAIXAS = [['#7a3fd0', 400, 440], ['#2f62e0', 440, 490], ['#1f9d57', 490, 570], ['#e3c21a', 570, 590], ['#ee8a1d', 590, 620], ['#d63a2f', 620, 700]] as const;
  const banda = $derived(Array.from({ length: 61 }, (_, k) => { const nm = 200 + (500 * k) / 60, a = Math.exp(-(((nm - m.nm) / 32) ** 2)); return `${X(nm)},${186 - a * 56}`; }).join(' '));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A cor da cadeia">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="18" text-anchor="middle" class="rot-b">{m.nome}: {m.duplas} duplas</text>
    <polyline points={P.map((p) => `${p.x},${p.y}`).join(' ')} class="lig" />{#each Array(m.duplas) as _, k (k)}<line x1={P[2 * k].x} y1={P[2 * k].y + 6} x2={P[2 * k + 1].x} y2={P[2 * k + 1].y + 6} class="pi" />{/each}
    <!-- espectro -->
    <rect x={X(200)} y="188" width={X(400) - X(200)} height="16" class="uv" /><text x={(X(200) + X(400)) / 2} y="200" text-anchor="middle" class="rot">ultravioleta</text>
    {#each FAIXAS as [cor, a, b] (a)}<rect x={X(a)} y="188" width={X(b) - X(a) + 0.5} height="16" fill={cor} />{/each}
    <polyline points={banda} class="curva-e" /><text x={X(m.nm)} y="122" text-anchor="middle" class="rot-b">{m.nm} nm</text>
    {#each [200, 400, 700] as t (t)}<text x={X(t)} y="220" text-anchor="middle" class="rot">{t}</text>{/each}
    <!-- frasco da solução -->
    <path d="M 252 230 V 246 L 226 294 Q 224 302 232 302 H 292 Q 300 302 298 294 L 272 246 V 230 Z" class="vidro-c" /><path d="M 241 268 H 283 L 296 294 Q 297 300 292 300 H 232 Q 227 300 228 294 Z" fill={i === 3 ? '#f08a24' : 'none'} class="sol" /><text x="312" y="282" class="rot">{i === 3 ? 'laranja' : 'incolor'}</text>
    {#if i < 3}
      <path d={`M ${X(chute)} 178 l -8 -14 h 16 Z`} class="alca vazia" /><text x={X(chute)} y="158" text-anchor="middle" class="rot">próxima?</text>
      <Alca x={X(chute)} y={170} rotulo="Previsão: comprimento de onda da próxima cadeia" min={200} max={700} valor={Math.round(chute)} texto={`${Math.round(chute)} nanômetros`} cursor="ew-resize" aomover={(p) => (chute = lim(200 + ((p.x - 24) / 312) * 500, 200, 700))} aoseta={(d) => (chute = lim(chute + d * 10, 200, 700))} />
      <Peca casa={{ x: 90, y: 258 }} w={84} raio={70} alvos={[{ id: 'mais', x: P[nC - 1].x + 20, y: 50, nome: 'ponta da cadeia' }]} rotulo={i === 2 ? 'Pedaço com sete duplas' : 'Pedaço com uma dupla'} aoencaixar={() => i++}><path d={i === 2 ? 'M -36 5 L -28 -5 L -20 5 L -12 -5 L -4 5 L 4 -5 L 12 5 L 20 -5 L 28 5' : 'M -22 6 L 0 -6 L 22 6'} class="lig" /><path d={i === 2 ? 'M -36 11 L -28 1 M -20 11 L -12 1 M -4 11 L 4 1 M 12 11 L 20 1' : 'M 0 1 L 22 13'} class="pi" /></Peca><text x="90" y="292" text-anchor="middle" class="rot">{i === 2 ? 'mais sete duplas' : 'mais uma dupla'}</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if i === 0}O butadieno absorve em 217 nm, no ultravioleta: não vemos cor. Marque onde você acha que a próxima cadeia vai absorver e emende uma dupla.
    {:else if i < 3}{m.duplas} duplas: {m.nm} nm. {i === 2 ? 'Ainda invisível. Agora emende sete de uma vez e chegue à cenoura.' : 'A onda ficou mais longa, e a energia, menor. Marque a próxima.'}
    {:else}Onze duplas: 455 nm, no azul. A solução engole o azul e o que sobra da luz branca parece laranja. É o β-caroteno, a cor da cenoura.{/if}
  </p>
  {#if i}<button type="button" class="recomecar" onclick={() => (i = 0)}>Voltar ao butadieno</button>{/if}
</section>

<style>
  .pi { stroke: var(--destaque); stroke-width: 2.4; stroke-linecap: round; fill: none; } .uv { fill: var(--borda); } .sol { opacity: 0.9; }
</style>
