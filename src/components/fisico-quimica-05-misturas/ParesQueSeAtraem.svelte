<script lang="ts">
  // Cena 3: uma mola entre A e B regula β; o frasco se separa quando β > 2. Depois, dados reais de acetona e clorofórmio com as retas de Henry e Raoult.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { composicoesDasFases, dados, gMistura } from '../../lib/fisico-quimica-05-misturas';
  import { sorte } from './particulas.svelte';
  let { descricao }: { descricao: string } = $props();

  let real = $state(false);
  let beta = $state(0);
  const fases = $derived(composicoesDasFases(beta));
  // mola: apertada = A e B se atraem (β < 0); esticada = preferem ficar longe (β > 0)
  const dx = $derived(74 + (beta + 2) * 22);
  const mola = $derived.by(() => { const a = 86, b = 48 + dx - 20, n = 9; let s = `M ${a - 16} 52 L ${a - 8} 52`; for (let i = 0; i < n; i++) s += ` L ${a - 8 + ((i + 0.5) / n) * (b - a + 8)} ${i % 2 ? 60 : 44}`; return s + ` L ${b} 52`; });
  const N = 72;
  // frasco com 36 A e 36 B; separado, cada camada tem a composição calculada
  const bolas = $derived(Array.from({ length: N }, (_, i) => {
    const col = i % 9, lin = Math.floor(i / 9), alto = lin < 4, k = (i * 29) % 36;
    const xb = fases ? (alto ? fases[0] : fases[1]) : null;
    // mistura única: alterna quando a atração é forte, sorteia quando é ideal
    const ehB = xb === null ? (sorte(i, 5) < lim(0.5 - beta / 4, 0, 1) ? (col + lin) % 2 === 0 : (i * 31) % 72 < 36) : k < Math.round(xb * 36);
    return { x: 44 + col * 15.4 + (lin % 2) * 5, y: 136 + lin * 14.6, b: ehB };
  }));
  const gx = (x: number) => 26 + x * 180, gy = (g: number) => 60 - g * 105;
  // ai-design-check-ignore-next-line locale-number-format -- coordenadas SVG, não texto
  const curva = $derived(Array.from({ length: 81 }, (_, i) => i / 80).map((x) => `${gx(x).toFixed(1)},${gy(gMistura(x, beta)).toFixed(1)}`).join(' '));

  // dados reais
  const D = dados.acetona_cloroformio, PTS = D.pontos.map((p) => ({ x: p.x_cloroformio, y: p.p_cloroformio_kPa }));
  const KH = D.K_henry_kPa.cloroformio, PURO = PTS[5].y;
  let kH = $state(38), kR = $state(12);
  const rx = (x: number) => 46 + x * 300, ry = (p: number) => 252 - p * 5;
  // ai-design-check-ignore-next-line locale-number-format -- coordenadas SVG, não texto
  const suave = PTS.map((p, i) => { if (!i) return `M ${rx(p.x)} ${ry(p.y)}`; const a = PTS[Math.max(0, i - 2)], b = PTS[i - 1], c = PTS[Math.min(5, i + 1)], t = 1 / 6; const c1 = i === 1 ? { x: 0.07, y: KH * 0.07 } : { x: b.x + (p.x - a.x) * t, y: b.y + (p.y - a.y) * t }; return `C ${rx(c1.x)} ${ry(c1.y)} ${rx(p.x - (c.x - b.x) * t)} ${ry(p.y - (c.y - b.y) * t)} ${rx(p.x)} ${ry(p.y)}`; }).join(' ');
  const okH = $derived(Math.abs(kH - KH) < 1.3), okR = $derived(Math.abs(kR - PURO) < 1);
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Soluções reais">
  {#if !real}
    <div class="par">
      <svg viewBox="0 0 260 280" class="cena-svg" role="group" aria-label={descricao}>
        <path d={mola} class="mola" />
        <circle cx="48" cy="52" r="20" class="a" /><text x="48" y="57" text-anchor="middle" class="bola-t claro">A</text>
        <circle cx={48 + dx} cy="52" r="20" class="b" /><text x={48 + dx} y="57" text-anchor="middle" class="bola-t claro">B</text>
        <path d={`M ${48 + dx - 7} 82 l -5 5 l 5 5 M ${48 + dx + 7} 82 l 5 5 l -5 5 M ${48 + dx - 11} 87 h 22`} class="dupla-seta" />
        <text x="4" y="16" class="rot-b">β = {fmt(beta, 1).replace('-', '−')}</text>
        <path d="M 26 116 V 252 q 0 10 10 10 H 186 q 10 0 10 -10 V 116" class="vidro" />
        {#each bolas as q, i (i)}<circle cx={q.x} cy={q.y} r="6.6" class={q.b ? 'b' : 'a'} />{/each}
        {#if fases}<line x1="28" y1="187" x2="194" y2="187" class="superf" />
          <text x="202" y="160" class="rot">{fmt(fases[0] * 100, 0)} % B</text><text x="202" y="226" class="rot">{fmt(fases[1] * 100, 0)} % B</text>{/if}
        <Alca x={48 + dx} y={58} w={56} h={74} rotulo="Molécula B: apertar ou esticar a mola muda β" min={-2} max={3} valor={beta} texto={`beta ${fmt(beta, 1)}`} cursor="ew-resize" aomover={(q) => (beta = lim(Math.round(((q.x - 48 - 74) / 22 - 2) * 10) / 10, -2, 3))} aoseta={(d) => (beta = lim(Math.round((beta + d * 0.1) * 10) / 10, -2, 3))} />
      </svg>
      <svg viewBox="0 0 220 236" class="cena-svg grafico" role="img" aria-label={`Energia de Gibbs de mistura contra a fração de B, com beta ${fmt(beta, 1)}${fases ? ', dois mínimos' : ', um mínimo'}`}>
        <line x1="26" y1="60" x2="206" y2="60" class="eixo" /><line x1="26" y1="20" x2="26" y2="196" class="eixo" /><text x="30" y="14" class="rot">ΔG de mistura / nRT</text><text x="206" y="212" text-anchor="end" class="rot">fração de B</text><text x="20" y="64" text-anchor="end" class="rot">0</text>
        <clipPath id="qg"><rect x="26" y="16" width="182" height="182" /></clipPath>
        <g clip-path="url(#qg)"><polyline points={curva} class="cur" /></g>
        {#if fases}<line x1={gx(fases[0])} y1={gy(gMistura(fases[0], beta))} x2={gx(fases[1])} y2={gy(gMistura(fases[1], beta))} class="cai" />{#each fases as f (f)}<circle cx={gx(f)} cy={gy(gMistura(f, beta))} r="5.500" class="ponto" />{/each}
        {:else if gy(gMistura(0.5, beta)) < 196}<circle cx={gx(0.5)} cy={gy(gMistura(0.5, beta))} r="5.500" class="ponto" />{/if}
      </svg>
    </div>
  {:else}
    <svg viewBox="0 0 400 296" class="cena-svg" role="group" aria-label="Pressão parcial do clorofórmio em acetona, a 35 graus Celsius, contra a fração de clorofórmio. Duas retas presas na origem giram pelas alças: uma encosta nos primeiros pontos, a outra chega ao líquido puro.">
      <path d="M 46 24 V 252 H 360" class="eixo" /><text x="46" y="14" class="rot">p do clorofórmio / kPa, a 35 °C</text><text x="346" y="284" text-anchor="end" class="rot">fração de clorofórmio</text>
      {#each [0, 0.2, 0.4, 0.6, 0.8, 1] as t (t)}<text x={rx(t)} y="267" text-anchor="middle" class="rot">{fmt(t, 1)}</text>{/each}{#each [10, 20, 30, 40] as t (t)}<text x="40" y={ry(t) + 4} text-anchor="end" class="rot">{t}</text>{/each}
      <line x1={rx(0)} y1={ry(0)} x2={rx(1)} y2={ry(kH)} class="r henry" class:ok={okH} /><line x1={rx(0)} y1={ry(0)} x2={rx(1)} y2={ry(kR)} class="r raoult" class:ok={okR} />
      <path d={suave} class="cur" />{#each PTS as p (p.x)}<circle cx={rx(p.x)} cy={ry(p.y)} r="5" class="dado" />{/each}
      <circle cx={rx(1)} cy={ry(kH)} r="10" class="alca vh" /><text x={rx(1) + 16} y={ry(kH) + 4} class="rot-b">Henry</text>
      <circle cx={rx(1)} cy={ry(kR)} r="10" class="alca" /><text x={rx(1) + 16} y={ry(kR) + 4} class="rot-b">Raoult</text>
      <Alca x={rx(1)} y={ry(kH)} w={60} h={40} rotulo="Reta de Henry: girar até encostar nos primeiros pontos" min={5} max={44} valor={kH} texto={`${fmt(kH, 1)} quilopascals`} cursor="ns-resize" aomover={(q) => (kH = lim((252 - q.y) / 5, 5, 44))} aoseta={(d) => (kH = lim(kH + d, 5, 44))} />
      <Alca x={rx(1)} y={ry(kR)} w={60} h={40} rotulo="Reta de Raoult: girar até o líquido puro" min={5} max={44} valor={kR} texto={`${fmt(kR, 1)} quilopascals`} cursor="ns-resize" aomover={(q) => (kR = lim((252 - q.y) / 5, 5, 44))} aoseta={(d) => (kR = lim(kR + d, 5, 44))} />
    </svg>
  {/if}
  <p class="msg" role="status" aria-live="polite">
    {#if real}
      {#if okH && okR}Encaixou. Perto do puro vale Raoult ({fmt(PURO, 1)} kPa); diluído, vale Henry, com K = {fmt(KH, 1)} kPa. K é menor que a pressão do puro: a acetona segura o clorofórmio.
      {:else}Medidas reais. Gire a reta de Raoult até o último ponto, o líquido puro{okR ? ' (feito)' : ''}, e a de Henry até encostar nos pontos mais diluídos, à esquerda{okH ? ' (feito)' : ''}.{/if}
    {:else if fases}Com β acima de 2, misturar tudo custa caro: a curva ganha dois mínimos e o líquido se separa em duas camadas, uma com {fmt(fases[0] * 100, 0)} % de B e outra com {fmt(fases[1] * 100, 0)} %.
    {:else if beta > 0.05}A mola esticada diz que A e B preferem os iguais. A curva sobe no meio, mas a entropia ainda mantém a mistura inteira. Estique mais.
    {:else if beta < -0.05}Mola apertada: A e B se atraem mais que os iguais. A curva fica mais funda e a pressão de vapor cai abaixo de Raoult.
    {:else}Arraste a molécula B. Com β = 0 as atrações são todas iguais, e só a entropia mistura: é a solução ideal.{/if}
  </p>
  <div class="linha">
    <button type="button" class="recomecar" onclick={() => (real = !real)}>{real ? 'Voltar à mola' : 'Ver um par real'}</button>
    <button type="button" class="recomecar" onclick={() => { beta = 0; kH = 38; kR = 12; }}>Recomeçar</button>
  </div>
</section>

<style>
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }
  .a { fill: var(--redox); } .b { fill: var(--solidos); } .claro { fill: var(--superficie); }
  .mola { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-linejoin: round; }
  .dupla-seta { fill: none; stroke: var(--destaque); stroke-width: 2.2; }
  .vidro { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .superf { stroke: var(--destaque); stroke-width: 2; }
  .cur { fill: none; stroke: var(--texto); stroke-width: 2.6; }
  .cai { stroke: var(--texto-secundario); stroke-dasharray: 3 3; }
  .ponto { fill: var(--destaque); }
  .dado { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .r { stroke-width: 2.4; stroke-dasharray: 6 4; } .r.ok { stroke-dasharray: none; } .henry { stroke: var(--redox); } .raoult { stroke: var(--destaque); }
  .alca.vh { fill: var(--redox); }
</style>
