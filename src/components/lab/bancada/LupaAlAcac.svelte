<script lang="ts">
  // ============================================================
  // LupaAlAcac.svelte — lupa molecular do béquer, DIRIGIDA PELO MODELO
  // (src/lab/modelos/al-acac-equilibrio.ts). Duas vistas:
  //  1) especiação: de 12 íons Al, quantos já são [Al(acac)3] no pH do
  //     béquer (fração do modelo), mais a curva fração × pH com o marcador;
  //  2) a molécula: octaedro AlO6 com os 3 quelatos (D3, Δ ou Λ).
  // Escala: cada ponto representa ≈ 10^x íons por mL (constante de Avogadro, SI 2019).
  // ============================================================
  import { alfaAcac } from '../../../lab/modelos/al-acac-equilibrio';
  import { PARAMS, SIM, type BancadaAlAcac } from '../../../lab/motor/al-acac.svelte';

  let { b }: { b: BancadaAlAcac } = $props();
  const NA = 6.02214076e23; // mol⁻¹, valor exato (SI 2019)
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');

  let vista = $state<'especies' | 'molecula'>('especies');
  let quiral = $state<1 | -1>(1); // 1 = Δ, −1 = Λ

  const ph = $derived(b.phAtual);
  const hacacJunto = $derived(b.passosFeitos.includes('hacac'));
  const frac = $derived(b.fracaoReal);
  const N = 12;
  const complexados = $derived(Math.round(frac * N));
  const alfa = $derived(ph === null ? 0 : alfaAcac(ph, SIM.pKa_Hacac_didatico));
  const pos = Array.from({ length: N }, (_, k) => ({ x: 28 + (k % 4) * 52, y: 26 + Math.floor(k / 4) * 44 }));
  // íons Al reais em 1 mL (da mistura atual)
  const reais = $derived((b.params.cAl * 1e-3) * NA);
  const porPonto = $derived(reais / N);
  const exp10 = (x: number) => {
    if (x <= 0) return '0';
    const e = Math.floor(Math.log10(x));
    return `${(x / 10 ** e).toFixed(1).replace('.', ',')} × 10^${e}`;
  };

  // curva fração × pH (modelo)
  const CW = 280, CH = 70, E = 24, T = 6, B = 16;
  const pHs = Array.from({ length: 51 }, (_, k) => k * 0.2);
  const curva = $derived(pHs.map((p) => ({ p, f: b.fracaoEmPh(p) })));
  const cx = (p: number) => E + (p / 10) * (CW - E - 6);
  const cy = (f: number) => CH - B - f * (CH - B - T);
  const caminho = $derived(curva.map((q, k) => `${k ? 'L' : 'M'}${cx(q.p).toFixed(1)},${cy(q.f).toFixed(1)}`).join(' '));
  const fNoPh = $derived(ph === null ? null : b.fracaoEmPh(Math.min(10, ph)));

  // octaedro AlO6: x → direita, y → cima, z → para o observador (projeção oblíqua)
  const C = { x: 140, y: 78 };
  const proj = (v: [number, number, number]) => ({ x: C.x + v[0] * 52 - v[2] * 26, y: C.y - v[1] * 50 + v[2] * 22 });
  const vertices = $derived(
    (() => {
      const s = quiral;
      // três pares cis (cada vértice uma vez): D3 → Δ (s = 1) ou Λ (s = −1, imagem no espelho)
      const pares: [[number, number, number], [number, number, number]][] = [
        [[s, 0, 0], [0, 1, 0]],
        [[-s, 0, 0], [0, 0, 1]],
        [[0, -1, 0], [0, 0, -1]],
      ];
      return pares.map(([p, q]) => ({ p: proj(p), q: proj(q), pv: p, qv: q }));
    })(),
  );
  const cores = ['var(--aviso)', 'var(--destaque)', 'var(--redox)'];
  // ponto do "CH" central do anel: afastado do metal, entre os dois O
  const meio = (p: { x: number; y: number }, q: { x: number; y: number }) => {
    const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
    const dx = mx - C.x, dy = my - C.y;
    const L = Math.hypot(dx, dy) || 1;
    return { x: mx + (dx / L) * 34, y: my + (dy / L) * 34 };
  };
</script>

<figure class="lupa">
  <div class="abas" role="group" aria-label="Vista da lupa">
    <button type="button" class="aba" aria-pressed={vista === 'especies'} onclick={() => (vista = 'especies')}>Íons Al × pH</button>
    <button type="button" class="aba" aria-pressed={vista === 'molecula'} onclick={() => (vista = 'molecula')}>A molécula AlO₆</button>
  </div>

  {#if vista === 'especies'}
    <svg viewBox="0 0 240 134" role="img" aria-label={`Lupa: de ${N} íons de alumínio, ${complexados} estão como [Al(acac)₃] no pH atual${ph === null ? '' : ' (' + fmt(ph, 2) + ')'}.`}>
      <rect class="solucao" x="2" y="2" width="236" height="130" rx="8" />
      {#each pos as m, k}
        {#if k < complexados}
          <g class="complexo" transform={`translate(${m.x} ${m.y})`}>
            <circle r="9" class="neutro" />
            <path d="M-8,-3 q-6,-6 0,-10 M8,-3 q6,-6 0,-10 M0,9 q-8,6 -4,12" class="anel" />
            <circle r="3" class="metal" />
          </g>
        {:else}
          <g class="livre" transform={`translate(${m.x} ${m.y})`}>
            <circle r="13" class="agua" />
            <circle r="5" class="metal" />
            <text y="-9" text-anchor="middle" class="carga">3+</text>
          </g>
        {/if}
      {/each}
    </svg>
    <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label="Curva da fração de Al como complexo em função do pH, com o ponto do béquer">
      <line class="eixo" x1={E} y1={CH - B} x2={CW - 6} y2={CH - B} />
      <line class="eixo" x1={E} y1={T} x2={E} y2={CH - B} />
      {#each [0, 2, 4, 6, 8, 10] as t}<text class="marca" x={cx(t)} y={CH - 4} text-anchor="middle">{t}</text>{/each}
      <text class="marca" x="3" y={T + 8}>1</text><text class="marca" x="3" y={CH - B}>0</text>
      <path class="curva" d={caminho} />
      {#if ph !== null && fNoPh !== null && hacacJunto}<circle class="ponto" cx={cx(Math.min(10, ph))} cy={cy(fNoPh)} r="5" />{/if}
    </svg>
    <figcaption class="legenda">
      {#if !hacacJunto}
        Sem Hacac ainda: todo o Al está como [Al(H₂O)₆]³⁺ (círculos azuis). Junte o ligante para ver o equilíbrio.
      {:else if ph !== null}
        pH {fmt(ph, 2)}: {complexados} de {N} íons já são [Al(acac)₃] ({fmt(frac * 100, 0)}% pelo modelo). α(acac⁻) = {fmt(alfa * 100, 4)}% do ligante: pouco acac⁻
        livre basta quando a base retira o H⁺. Cada ponto ≈ {exp10(porPonto)} íons por mL (escala reduzida, proporções mantidas).
      {/if}
      Constantes provisórias (modelo didático).
    </figcaption>
  {:else}
    <svg viewBox="0 0 280 156" role="img" aria-label={`Octaedro AlO₆ com três acetilacetonatos, isômero ${quiral === 1 ? 'Δ' : 'Λ'}, simetria D₃.`}>
      <!-- eixos do octaedro (ligações Al–O) -->
      {#each vertices as v, i}
        <line class="lig" x1={C.x} y1={C.y} x2={v.p.x} y2={v.p.y} />
        <line class="lig" x1={C.x} y1={C.y} x2={v.q.x} y2={v.q.y} />
        {@const m = meio(v.p, v.q)}
        <path class="quelato" style={`stroke: ${cores[i]}`} d={`M${v.p.x},${v.p.y} L${m.x - (v.q.x - v.p.x) * 0.25},${m.y - (v.q.y - v.p.y) * 0.25} L${m.x + (v.q.x - v.p.x) * 0.25},${m.y + (v.q.y - v.p.y) * 0.25} L${v.q.x},${v.q.y}`} />
        <circle class="oxi" cx={v.p.x} cy={v.p.y} r="7" /><text class="rot-o" x={v.p.x} y={v.p.y + 3} text-anchor="middle">O</text>
        <circle class="oxi" cx={v.q.x} cy={v.q.y} r="7" /><text class="rot-o" x={v.q.x} y={v.q.y + 3} text-anchor="middle">O</text>
      {/each}
      <circle class="metal-grande" cx={C.x} cy={C.y} r="9" /><text class="rot-al" x={C.x} y={C.y + 3} text-anchor="middle">Al</text>
    </svg>
    <div class="linha">
      <button type="button" class="aba" aria-pressed={quiral === 1} onclick={() => (quiral = 1)}>Δ</button>
      <button type="button" class="aba" aria-pressed={quiral === -1} onclick={() => (quiral = -1)}>Λ</button>
    </div>
    <figcaption class="legenda">
      Seis oxigênios em volta do Al(III): três acac⁻ bidentados, cada um fechando um anel de 6 membros. Os três anéis giram como
      uma hélice: simetria D₃, sem plano de simetria. Δ e Λ são imagens no espelho, e o complexo é quiral (a amostra comum tem os dois).
      Al(III) é d⁰: não há elétrons d nem transição d–d, por isso o sólido é branco.
    </figcaption>
  {/if}
</figure>

<style>
  .lupa {
    margin: 0;
    display: grid;
    gap: var(--espaco-1);
  }
  svg {
    width: 100%;
    height: auto;
  }
  .abas,
  .linha {
    display: flex;
    gap: var(--espaco-1);
  }
  .aba {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-legenda);
    cursor: pointer;
  }
  .aba[aria-pressed='true'] {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .solucao {
    fill: var(--fundo);
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .agua {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 1;
    stroke-dasharray: 3 2;
  }
  .metal {
    fill: var(--redox);
  }
  .carga {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 8px;
  }
  .neutro {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.2;
  }
  .anel {
    fill: none;
    stroke: var(--aviso);
    stroke-width: 2;
    stroke-linecap: round;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .marca {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 9px;
  }
  .curva {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .ponto {
    fill: var(--aviso);
    stroke: var(--superficie);
    stroke-width: 2;
  }
  .lig {
    stroke: var(--texto-secundario);
    stroke-width: 1.4;
  }
  .quelato {
    fill: none;
    stroke-width: 3;
    stroke-linejoin: round;
  }
  .oxi {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.2;
  }
  .rot-o,
  .rot-al {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 8px;
  }
  .metal-grande {
    fill: var(--redox-suave, var(--superficie));
    stroke: var(--redox);
    stroke-width: 2;
  }
</style>
