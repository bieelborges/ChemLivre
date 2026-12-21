<script lang="ts">
  // Cenas 1 e 2: projeção de Newman + curva E(θ). modo "etano" ou "butano".
  import dados from '../../data/organica-02-alcanos-e-conformacao.json';
  import { energiaPotencialEtano, energiaPotencialButano, nomeConformacaoButano } from '../../lib/organica-02-alcanos-e-conformacao';

  let { descricao, modo = 'butano' }: { descricao: string; modo?: 'etano' | 'butano' } = $props();
  const butano = modo === 'butano';
  let theta = $state(butano ? 180 : 60);
  const E = (t: number) => (butano ? energiaPotencialButano(t) : energiaPotencialEtano(t));
  const EMAX = butano ? 20 : 13;
  const fmt = (x: number) => (Math.round(x * 10) / 10).toString().replace('.', ',');
  const energia = $derived(E(theta));
  const nome = $derived(
    butano ? nomeConformacaoButano(theta) : Math.abs(((theta % 120) + 120) % 120 - 60) <= 7.5 ? 'alternada' : ((theta % 120) + 120) % 120 <= 7.5 || ((theta % 120) + 120) % 120 >= 112.5 ? 'eclipsada' : 'intermediária',
  );
  const pol = (a: number, r: number) => [100 + r * Math.cos((a * Math.PI) / 180), 100 + r * Math.sin((a * Math.PI) / 180)];
  const FRENTE = [-90, 30, 150];
  const rot = (i: number) => FRENTE[i] + theta;
  const rotulo = (frente: boolean, i: number) => (butano && i === 0 ? 'CH₃' : 'H');
  const alcaXY = $derived(pol(rot(0), 64));
  const X = (t: number) => 20 + (t / 360) * 270;
  const Y = (e: number) => 140 - (Math.max(0, e) / EMAX) * 120;
  const curva = Array.from({ length: 73 }, (_, k) => `${k ? 'L' : 'M'}${X(k * 5).toFixed(1)},${Y(E(k * 5)).toFixed(1)}`).join('');
  const norm = (t: number) => ((t % 360) + 360) % 360;
  const passo = (t: number) => norm(Math.round(t / 15) * 15);
  let svgN: SVGSVGElement;
  let desloc = 0;
  let preso = $state(false);
  const anguloPonteiro = (e: PointerEvent) => {
    const m = svgN.getScreenCTM();
    if (!m) return 0;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return (Math.atan2(p.y - 100, p.x - 100) * 180) / Math.PI;
  };
  const baixo = (e: PointerEvent) => {
    preso = true;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    desloc = rot(0) - anguloPonteiro(e);
  };
  const move = (e: PointerEvent) => {
    if (preso) theta = passo(anguloPonteiro(e) + desloc - FRENTE[0]);
  };
  const solta = () => (preso = false);
  const tecla = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 15 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -15 : e.key === 'PageUp' ? 60 : e.key === 'PageDown' ? -60 : 0;
    if (!d) return;
    e.preventDefault();
    theta = norm(theta + d);
  };
  const SALTOS = butano
    ? [{ t: 180, n: 'anti' }, { t: 60, n: 'gauche' }, { t: 120, n: 'eclipsada CH₃/H' }, { t: 0, n: 'eclipsada CH₃/CH₃' }]
    : [{ t: 60, n: 'alternada' }, { t: 0, n: 'eclipsada' }];
</script>

<section role="group" class="ne" data-area="estrutura" aria-label={butano ? 'Rotação em torno da ligação C2–C3 do butano' : 'Rotação em torno da ligação C–C do etano'}>
  <div class="figuras">
    <svg bind:this={svgN} viewBox="0 0 200 200" role="group" aria-label="Projeção de Newman">
      {#each [0, 1, 2] as i}
        {@const [x1, y1] = pol(rot(i), 50)}
        {@const [x2, y2] = pol(rot(i), 78)}
        {@const [lx, ly] = pol(rot(i), 91)}
        <line {x1} {y1} {x2} {y2} class="tras" />
        <text x={lx} y={ly} class="rot tras-t" text-anchor="middle" dominant-baseline="middle">{rotulo(false, i)}</text>
      {/each}
      <circle cx="100" cy="100" r="50" class="circ" />
      {#each [0, 1, 2] as i}
        {@const [x2, y2] = pol(FRENTE[i], 78)}
        {@const [lx, ly] = pol(FRENTE[i], 91)}
        <line x1="100" y1="100" {x2} {y2} class="frente" />
        <text x={lx} y={ly} class="rot" text-anchor="middle" dominant-baseline="middle">{rotulo(true, i)}</text>
      {/each}
      <circle cx={alcaXY[0]} cy={alcaXY[1]} r="12" class="alca" class:presa={preso} />
      <!-- área de toque por último, acima das peças visíveis -->
      <circle
        cx="100" cy="100" r="98" class="toque" class:presa={preso}
        role="slider" tabindex="0" aria-label="Ligações de trás: arraste ou use as setas"
        aria-valuemin="0" aria-valuemax="360" aria-valuenow={theta}
        aria-valuetext={`${theta} graus: ${nome}`}
        onpointerdown={baixo} onpointermove={move} onpointerup={solta} onpointercancel={solta} onkeydown={tecla}
      />
    </svg>
    <svg viewBox="0 0 300 170" role="group" aria-label={`Energia potencial em função do diedro: ${fmt(energia)} quilojoules por mol`}>
      <line x1="20" y1="140" x2="290" y2="140" class="eixo" />
      <line x1="20" y1="20" x2="20" y2="140" class="eixo" />
      {#each [0, 60, 120, 180, 240, 300, 360] as t}
        <text x={X(t)} y="158" class="tick" text-anchor="middle">{t}°</text>
      {/each}
      <text x="24" y="16" class="tick">E (kJ/mol)</text>
      <path d={curva} class="curva" />
      <line x1={X(theta)} y1="20" x2={X(theta)} y2="140" class="guia" />
      {#each SALTOS as s}
        <circle cx={X(s.t)} cy={Y(E(s.t))} r="4" class="marca" />
      {/each}
      <circle cx={X(theta)} cy={Y(energia)} r="6" class="ponto" />
      {#each SALTOS as s}
        <circle
          cx={X(s.t)} cy={Y(E(s.t))} r="14" class="toque-pt" role="button" tabindex="0"
          aria-label={`Ir para ${s.n}`}
          onclick={() => (theta = s.t)}
          onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); theta = s.t; } }}
        />
      {/each}
    </svg>
  </div>
  <p class="dica">Arraste a ligação de trás (círculo) ou toque num ponto da curva.</p>
  <div class="resultado" role="status" aria-live="polite">
    <strong>{nome} · θ = {theta}° · E = {fmt(energia)} kJ/mol</strong>
    <span>
      {#if butano}
        {#if nome === 'anti'}Referência: os dois CH₃ o mais longe possível.{:else if nome === 'gauche'}+{fmt(dados.butano_pontos_criticos[1].energia_kJ_mol)}: os CH₃ ficam próximos (tensão estérica).{:else if nome === 'eclipsada CH₃/CH₃'}Máximo: 11 de CH₃/CH₃ + 2 × 4,0 de H/H (tensão torsional e estérica).{:else if nome === 'eclipsada CH₃/H'}2 × 6,0 de CH₃/H + 4,0 de H/H, sobretudo tensão torsional.{:else}Entre dois pontos de referência; a curva é interpolada.{/if}
      {:else}
        {nome === 'eclipsada' ? '12 kJ/mol = 3 interações H/H de 4,0 cada.' : nome === 'alternada' ? 'Mínimo: seis C–H o mais afastados possível.' : 'Entre mínimo e máximo; a curva é um modelo simples de três barreiras.'}
      {/if}
    </span>
  </div>
</section>

<style>
  .ne { display: grid; gap: var(--espaco-3); min-width: 0; }
  .figuras { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: var(--espaco-3); align-items: center; }
  @media (max-width: 560px) { .figuras { grid-template-columns: minmax(0, 1fr); } }
  svg { width: 100%; height: auto; max-height: 300px; }
  .circ { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .frente { stroke: var(--area); stroke-width: 4; stroke-linecap: round; }
  .tras { stroke: var(--texto-secundario); stroke-width: 4; stroke-linecap: round; }
  .rot { font-size: 13px; fill: var(--texto); font-weight: 600; }
  .tras-t { fill: var(--texto-secundario); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .tick { font-size: 10px; fill: var(--texto-secundario); }
  .curva { fill: none; stroke: var(--area); stroke-width: 3; }
  .guia { stroke: var(--texto-secundario); stroke-dasharray: 3 3; }
  .ponto { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
  .alca { fill: none; stroke: var(--destaque); stroke-width: 3; stroke-dasharray: 4 3; pointer-events: none; }
  .alca.presa { fill: var(--area-suave); }
  .toque { fill: transparent; cursor: grab; touch-action: none; }
  .toque.presa { cursor: grabbing; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .marca { fill: var(--superficie); stroke: var(--area); stroke-width: 2; pointer-events: none; }
  .toque-pt { fill: transparent; cursor: pointer; touch-action: none; }
  .toque-pt:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .dica { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
