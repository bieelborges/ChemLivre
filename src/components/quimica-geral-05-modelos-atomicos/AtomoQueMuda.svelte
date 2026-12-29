<script lang="ts">
  // Cena 2: um só átomo que se transforma ao longo da linha do tempo. Ao lado, o experimento que forçou cada mudança.
  import './estilo.css';
  import { dados } from '../../lib/quimica-geral-05-modelos-atomicos';
  import { lim, noSvg, seta, semMovimento } from './gesto';
  let { descricao }: { descricao: string } = $props();

  const M = dados.modelos, X0 = 34, X1 = 366, YT = 278, CX = 128, CY = 128, N = 6;
  let t = $state(0), fase = $state(0), presa = $state(false);
  let svg: SVGSVGElement | undefined = $state();
  const i = $derived(Math.round(t));
  const xt = (v: number) => X0 + (v / (M.length - 1)) * (X1 - X0);
  /** Interpola uma lista de 5 valores (um por modelo) no ponto t. */
  const mix = (v: number[]) => { const a = Math.min(3, Math.floor(t)), f = t - a; return v[a] + (v[a + 1] - v[a]) * f; };
  const raio = $derived(mix([84, 84, 7, 7, 7]));
  const solido = $derived(mix([1, 0.22, 1, 1, 1]));
  const vermelho = $derived(mix([0, 1, 1, 1, 1]));
  const orbita = $derived(mix([0, 0, 0, 1, 0]));
  const nuvem = $derived(mix([0, 0, 0, 0, 1]));
  const eletronOp = $derived(mix([0, 1, 1, 1, 0]));
  // posições dos seis elétrons em Thomson, Rutherford e Bohr
  const el = $derived(Array.from({ length: N }, (_, k) => {
    const a = k * 2.39996 + 0.5, rT = 28 + (k % 3) * 20, rR = [52, 78, 60, 86, 48, 72][k], rB = k < 2 ? 42 : 84;
    const aB = k < 2 ? k * Math.PI + fase * 1.6 : (k - 2) * (Math.PI / 2) + fase * 0.8;
    const p = [[0, a], [rT, a], [rR, k * 1.05 + 0.3 + fase * 0.15], [rB, aB], [rB, aB]].map(([r, g]) => [Math.cos(g) * r, Math.sin(g) * r]);
    return { x: CX + mix(p.map((q) => q[0])), y: CY + mix(p.map((q) => q[1])) };
  }));
  // pontos sorteados com semente fixa: densos perto do núcleo e ralos na borda (ilustração, não um orbital calculado)
  let semente = 7;
  const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  const pontos = Array.from({ length: 420 }, () => { const a = acaso() * 2 * Math.PI, r = 9 + 90 * acaso() * Math.sqrt(acaso()); return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r }; });

  $effect(() => {
    if (semMovimento()) return;
    let id = 0, t0 = performance.now();
    const passo = (n: number) => { fase += Math.min(0.05, (n - t0) / 1000); t0 = n; id = requestAnimationFrame(passo); };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  });
  const mover = (e: PointerEvent) => { if (presa && svg) t = lim(((noSvg(svg, e).x - X0) / (X1 - X0)) * (M.length - 1), 0, M.length - 1); };
  const soltar = () => { if (presa) { presa = false; t = Math.round(t); } };
</script>

<section role="group" class="bloco qg5" aria-label="O átomo que muda de desenho">
  <svg bind:this={svg} viewBox="0 0 400 314" class="cena-svg" role="group" aria-label={descricao} onpointermove={mover} onpointerup={soltar} onpointercancel={soltar}>
    <!-- átomo -->
    {#if nuvem > 0}<g style={`opacity:${nuvem}`}>{#each pontos as p, k (k)}<circle cx={p.x} cy={p.y} r="1.5" class="eletron" />{/each}</g>{/if}
    <g style={`opacity:${orbita}`}><circle cx={CX} cy={CY} r="42" class="orbita" /><circle cx={CX} cy={CY} r="84" class="orbita" /></g>
    <circle cx={CX} cy={CY} r={raio} class="massa" style={`fill-opacity:${solido * (1 - vermelho)}`} />
    <circle cx={CX} cy={CY} r={raio} class="positiva" style={`fill-opacity:${solido * vermelho};stroke-opacity:${vermelho}`} />
    <g style={`opacity:${eletronOp}`}>{#each el as e, k (k)}<circle cx={e.x} cy={e.y} r="4.5" class="eletron" /><path d={`M ${e.x - 2.2} ${e.y} h 4.4`} class="menos" />{/each}</g>

    <!-- experimento que levou a este desenho -->
    <g transform="translate(262 44)">
      {#if i === 0}
        <g class="linha"><path d="M10 96 h100 M60 96 V26 M20 40 h80" /><path d="M20 40 l-14 34 h28 z M100 40 l-14 34 h28 z" /></g>
        <circle cx="16" cy="67" r="5" class="massa" /><circle cx="25" cy="67" r="5" class="acento" /><circle cx="99" cy="66" r="6" class="massa" /><circle cx="107" cy="66" r="5" class="acento" />
        <text x="60" y="122" text-anchor="middle" class="rot">massas que se conservam</text>
      {:else if i === 1}
        <g class="linha"><path d="M4 48 q0 -20 20 -20 h50 q8 0 14 -10 l18 -10 v80 l-18 -10 q-6 -10 -14 -10 h-50 q-20 0 -20 -20z" /><path d="M46 36 h26 M46 60 h26" /></g>
        <path d="M12 48 H52 Q80 46 104 26" class="feixe" /><text x="38" y="41" text-anchor="middle" class="rot">+</text><text x="38" y="65" text-anchor="middle" class="rot">−</text>
        <text x="60" y="122" text-anchor="middle" class="rot">raios catódicos</text>
      {:else if i === 2}
        <rect x="58" y="6" width="5" height="86" class="ouro" />
        <path d="M2 20 H118 M2 40 H118 M2 76 H118" class="feixe" /><path d="M2 58 H56 L20 88" class="feixe volta" />
        <text x="60" y="122" text-anchor="middle" class="rot">folha de ouro</text>
      {:else if i === 3}
        <rect x="2" y="30" width="116" height="40" rx="3" class="escuro" />
        <path d="M12 34 v32" style="stroke:rgb(150 90 255)" class="raia" /><path d="M22 34 v32" style="stroke:rgb(90 90 255)" class="raia" /><path d="M42 34 v32" style="stroke:rgb(0 220 255)" class="raia" /><path d="M104 34 v32" style="stroke:rgb(255 60 40)" class="raia" />
        <text x="60" y="122" text-anchor="middle" class="rot">linhas do hidrogênio</text>
      {:else}
        <rect x="2" y="12" width="116" height="30" rx="3" class="escuro" /><rect x="2" y="54" width="116" height="30" rx="3" class="escuro" />
        {#each [20, 58, 92] as x (x)}<path d={`M${x} 15 v24`} class="raia prevista" />{/each}
        {#each [14, 34, 41, 66, 88, 103] as x (x)}<path d={`M${x} 57 v24`} class="raia vista" />{/each}
        <text x="60" y="8" text-anchor="middle" class="rot">previsto</text><text x="60" y="98" text-anchor="middle" class="rot">medido</text>
        <text x="60" y="122" text-anchor="middle" class="rot">outros átomos (esquema)</text>
      {/if}
    </g>

    <!-- trilho do tempo -->
    <line x1={X0} y1={YT} x2={X1} y2={YT} class="trilho" />
    {#each M as m, k (m.id)}
      <circle cx={xt(k)} cy={YT} r="4" class="parada" />
      <text x={xt(k)} y={YT - 16} text-anchor="middle" class={k === i ? 'rot-b' : 'rot'}>{m.nome}</text>
      <text x={xt(k)} y={YT + 26} text-anchor="middle" class="rot">{m.ano}</text>
    {/each}
    <circle cx={xt(t)} cy={YT} r="9" class="alca" />
    <rect x="6" y={YT - 34} width="388" height="68" class="toque" role="slider" tabindex="0" aria-label="Linha do tempo dos modelos (setas)" aria-valuemin={0} aria-valuemax={M.length - 1} aria-valuenow={i} aria-valuetext={`${M[i].nome}, ${M[i].ano}`}
      onpointerdown={(e) => { presa = true; svg?.setPointerCapture(e.pointerId); e.preventDefault(); mover(e); }} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); t = lim(i + d, 0, M.length - 1); } }} />
  </svg>
  <p class="msg" role="status" aria-live="polite"><strong>{M[i].nome}.</strong> {M[i].o_que_dizia} {M[i].evidencia ?? 'Explicava por que as massas se conservam e se combinam em proporções fixas.'}</p>
</section>

<style>
  .massa { fill: var(--texto-secundario); }
  .positiva { fill: var(--erro); stroke: var(--erro); stroke-width: 1.2; }
  .eletron { fill: var(--quimiometria); }
  .menos { stroke: var(--superficie); stroke-width: 1.4; }
  .acento { fill: var(--solidos); }
  .orbita { fill: none; stroke: var(--texto-secundario); stroke-width: 1; }
  .linha { fill: none; stroke: var(--texto); stroke-width: 1.8; stroke-linejoin: round; }
  .feixe { fill: none; stroke: var(--quimiometria); stroke-width: 1.8; }
  .volta { stroke: var(--erro); stroke-width: 2.2; }
  .ouro { fill: var(--solidos); }
  .escuro { fill: #14161a; stroke: var(--borda); }
  .raia { stroke-width: 2.4; }
  .prevista { stroke: #ffffff; stroke-dasharray: 3 2; }
  .vista { stroke: #ffffff; }
  .trilho { stroke: var(--texto-secundario); stroke-width: 2; }
  .parada { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
</style>
