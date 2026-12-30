<script lang="ts">
  // Cena 1 (âncora): gelo ou CO₂ líquido na prensa. A amostra fica no degrau de menor μ; cada fusão ou congelamento deixa um ponto no mapa.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import Graos from './Graos.svelte';
  import { lim } from '../figura-viva/gesto';
  import { correr } from '../figura-viva/animar';
  import { fmt as f0 } from '../fisico-quimica-01-gases-reais/grafico';
  import { fusaoSob, vantagemDoSolido } from '../../lib/fisico-quimica-04-figuras';
  import { pontoTriplo, type ChaveSubstancia } from '../../lib/fisico-quimica-04-potencial-quimico-e-fases';
  let { descricao }: { descricao: string } = $props();
  const A = {
    agua: { nome: 'água', solido: 'gelo', liquido: 'água', T0: 269.15, T: [261.15, 279.15], hs: 118, hl: 100, max: 300, marcas: [-10, -5, 0, 5] },
    co2: { nome: 'CO₂', solido: 'CO₂ sólido', liquido: 'CO₂ líquido', T0: 223.15, T: [211.15, 243.15], hs: 96, hl: 116, max: 1050, marcas: [-60, -50, -40, -30] },
  } as const;
  let c = $state<ChaveSubstancia>('agua'), T = $state<number>(269.15), p = $state(1), h = $state(118), viu = $state<Record<ChaveSubstancia, boolean>>({ agua: false, co2: false }), aqueceu = $state(false);
  let marcas = $state<{ T: number; p: number }[]>([]);
  const s = $derived(A[c]), d = $derived(vantagemDoSolido(c, T, p)), solido = $derived(d > 0), alvo = $derived(solido ? s.hs : s.hl);
  $effect(() => { if (Math.abs(h - alvo) > 0.2) return correr((dt) => { const f = alvo - h; h = Math.abs(f) < 0.4 ? alvo : h + f * Math.min(1, 3 * dt); }); });
  const fmt = (v: number, c = 2) => f0(v, c).replace('-', '−'), C = (k: number) => k - 273.15;
  function mudar(nT: number, np: number) {
    nT = lim(nT, s.T[0], s.T[1]); np = lim(np, 1, 1000);
    const antes = solido, porP = np !== p;
    if (nT !== T) aqueceu = true;
    T = nT; p = np;
    if (vantagemDoSolido(c, nT, np) > 0 !== antes) {
      const k = (fusaoSob(c, 1000) - fusaoSob(c, 0)) / 1000, m = porP ? { T: nT, p: (nT - fusaoSob(c, 0)) / k } : { T: fusaoSob(c, np), p: np };
      if (porP) viu[c] = true;
      if (!marcas.some((o) => Math.abs(o.p - m.p) < 45)) marcas = [...marcas, m];
    }
  }
  function trocar(q: ChaveSubstancia) { c = q; T = A[q].T0; p = 1; marcas = []; aqueceu = false; h = vantagemDoSolido(q, T, 1) > 0 ? A[q].hs : A[q].hl; }
  // prensa: a mola entre a alavanca e o êmbolo mostra a força
  const FUNDO = 268, yCabo = $derived(24 + (p / 1000) * 84), yMola = $derived(38 + (yCabo - 38) * 0.4), yEmb = $derived(FUNDO - h);
  const mola = $derived(Array.from({ length: 9 }, (_, i) => `${i === 0 || i === 8 ? 196 : i % 2 ? 184 : 208},${(yMola + 4 + ((yEmb - 14 - yMola - 4) * i) / 8).toFixed(1)}`).join(' '));
  const yt = (k: number) => 250 - ((k - s.T[0]) / (s.T[1] - s.T[0])) * 190;
  // degraus de μ
  const base = $derived(118 - (p / 1000) * 34), meio = $derived((d / s.max) * 24), yS = $derived(base + meio), yL = $derived(base - meio);
  // mapa
  const gx = (k: number) => 40 + ((k - s.T[0]) / (s.T[1] - s.T[0])) * 220, gy = (b: number) => 292 - (b / 1000) * 116;
  const traca = $derived(marcas.length > 1 && Math.max(...marcas.map((m) => m.p)) - Math.min(...marcas.map((m) => m.p)) > 250);
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Prensa de gelo e de gás carbônico">
  <div class="par">
    <svg viewBox="0 0 360 356" class="cena-svg" role="group" aria-label={descricao}>
      <!-- estrutura -->
      <path d="M 100 278 V 38" class="coluna" /><rect x="84" y="276" width="200" height="14" rx="4" class="base" />
      <!-- amostra -->
      <rect x="128" y={yEmb} width="136" height={h} class={solido ? 'f-sol' : 'f-liq'} />
      {#key c}<Graos tipo={c} fase={solido ? 'solido' : 'liquido'} x0={130} x1={262} y0={yEmb + 2} y1={FUNDO - 1} n={c === 'agua' ? 40 : 48} r={c === 'agua' ? 7.6 : 7} colunas={8} aberta={c === 'agua'} agito={0.7 + (T - s.T[0]) / (s.T[1] - s.T[0])} />{/key}
      <path d={`M 126 128 V ${FUNDO} H 266 V 128`} class="cilindro" />
      <!-- êmbolo, mola e alavanca -->
      <rect x="128" y={yEmb - 14} width="136" height="14" rx="2" class="embolo" /><polyline points={mola} class="mola" />
      <path d={`M 100 38 L 338 ${yCabo}`} class="alavanca" /><circle cx="100" cy="38" r="6" class="pino" /><circle cx="338" cy={yCabo} r="13" class="alca" /><path d={`M 333 ${yCabo - 3} l 5 6 l 5 -6`} class="bico" />
      <text x="352" y="150" text-anchor="end" class="rot-b">{fmt(p, 0)} bar</text>
      <!-- termômetro -->
      <rect x="34" y="50" width="14" height="206" rx="7" class="tubo" /><rect x="38" y={yt(T)} width="6" height={262 - yt(T)} class="merc" /><circle cx="41" cy="264" r="12" class="merc" />
      {#each s.marcas as m (m)}<path d={`M 48 ${yt(m + 273.15)} h 6`} class="eixo" /><text x="58" y={yt(m + 273.15) + 4} class="rot">{fmt(m, 0)}</text>{/each}
      <circle cx="41" cy={yt(T)} r="10" class="alca" /><text x="41" y="34" text-anchor="middle" class="rot-b">{fmt(C(T), 1)} °C</text>
      <Alca x={41} y={yt(T)} w={56} h={48} rotulo="Temperatura da amostra" min={Math.round(C(s.T[0]))} max={Math.round(C(s.T[1]))} valor={+C(T).toFixed(1)} texto={`${fmt(C(T), 1)} graus Celsius, ${solido ? s.solido : s.liquido}`} cursor="ns-resize" aomover={(q) => mudar(s.T[0] + ((250 - q.y) / 190) * (s.T[1] - s.T[0]), p)} aoseta={(e) => mudar(T + e * 0.5, p)} />
      <Alca x={334} y={yCabo} w={52} h={52} rotulo="Alavanca da prensa: seta para baixo aperta" min={1} max={1000} valor={Math.round(p)} texto={`${Math.round(p)} bar, ${solido ? s.solido : s.liquido}`} cursor="ns-resize" aomover={(q) => mudar(T, ((q.y - 24) / 84) * 1000)} aoseta={(e) => mudar(T, p - e * 50)} />
      <!-- outra amostra -->
      {#each ['agua', 'co2'] as q, i (q)}{#if q !== c}<text x="246" y="326" text-anchor="end" class="rot">trocar a amostra</text><Peca casa={{ x: 280, y: 324 }} alvos={[{ id: q, x: 196, y: 210, nome: 'prensa' }]} raio={80} w={60} h={56} rotulo={i ? 'Frasco de CO₂ líquido' : 'Bloco de gelo'} aoencaixar={(id) => trocar(id as ChaveSubstancia)}>{#snippet children()}{#if i}<path d="M -11 -22 H 11 V -14 Q 22 -10 22 0 V 20 Q 22 24 18 24 H -18 Q -22 24 -22 20 V 0 Q -22 -10 -11 -14 Z" class="frasco" /><text y="10" text-anchor="middle" class="bola-t">CO₂</text>{:else}<path d="M -20 -8 L -6 -20 H 22 L 8 -8 Z M -20 -8 H 8 V 20 H -20 Z M 8 -8 L 22 -20 V 8 L 8 20 Z" class="gelo" /><text x="-6" y="11" text-anchor="middle" class="bola-t">gelo</text>{/if}{/snippet}</Peca>{/if}{/each}
    </svg>
    <svg viewBox="0 0 280 320" class="cena-svg grafico" role="img" aria-label={`Degraus de potencial químico: ${solido ? 'o do sólido' : 'o do líquido'} está mais baixo. Embaixo, mapa de pressão contra temperatura com ${marcas.length} pontos de fusão marcados.`}>
      <path d="M 24 148 V 14 m -4 8 l 4 -8 l 4 8" class="eixo" /><text x="34" y="20" class="rot-b">μ</text>
      <path d={`M 44 ${yS} H 138`} class="degrau sol" /><path d={`M 160 ${yL} H 254`} class="degrau liq" />
      <text x="91" y={yS + 18} text-anchor="middle" class="rot">{s.solido}</text><text x="207" y={yL + 18} text-anchor="middle" class="rot">{s.liquido}</text>
      <g class="amostra" style={`transform: translate(${solido ? 91 : 207}px, ${(solido ? yS : yL) - 13}px)`}><circle r="10" class="ponto" /></g>
      <path d="M 40 172 V 292 H 266" class="eixo" /><text x="46" y="178" class="rot">p (bar)</text><text x="266" y="286" text-anchor="end" class="rot">T (°C)</text>
      {#each [0, 500, 1000] as b (b)}<text x="35" y={gy(b) + 4} text-anchor="end" class="rot">{b}</text>{/each}{#each s.marcas as m (m)}<text x={gx(m + 273.15)} y="308" text-anchor="middle" class="rot">{fmt(m, 0)}</text>{/each}
      {#if traca}<path d={`M ${gx(fusaoSob(c, 0))} ${gy(0)} L ${gx(fusaoSob(c, 1000))} ${gy(1000)}`} class="fusao" /><text x={gx(fusaoSob(c, 700)) - 10} y={gy(700)} text-anchor="end" class="rot">sólido</text><text x={gx(fusaoSob(c, 700)) + 12} y={gy(700)} class="rot">líquido</text>{/if}
      {#each marcas as m (m.p)}<circle cx={gx(m.T)} cy={gy(m.p)} r="5" class="marca" />{/each}
      <circle cx={gx(T)} cy={gy(p)} r="6.500" class="ponto" />
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if c === 'agua' && !marcas.length}Gelo a {fmt(C(T), 0)} °C. Derreta-o sem aquecer: puxe a alavanca da prensa.
    {:else if c === 'agua' && !viu.agua}Derreteu pelo calor. Agora volte para baixo de 0 °C e derreta só com a alavanca.
    {:else if c === 'co2' && !marcas.length}CO₂ líquido a {fmt(C(T), 0)} °C, já sob pressão. Aperte: ele faz o mesmo que o gelo?
    {:else if traca}Os pontos formam uma linha: é a fronteira em que os dois μ são iguais. {pontoTriplo(c).T > fusaoSob(c, 1000) ? 'A da água pende para a esquerda. Troque a amostra e compare.' : 'A do CO₂ pende para a direita, como em quase toda substância.'}
    {:else}{solido ? `Virou sólido: o degrau do sólido está ${fmt(d, 0)} J/mol mais baixo.` : `Virou líquido: o degrau do líquido está ${fmt(-d, 0)} J/mol mais baixo.`} {marcas.length < 2 ? 'Mude a temperatura e procure outro ponto da fronteira com a alavanca.' : 'Procure um ponto com pressão bem diferente.'}{/if}
  </p>
</section>

<style>
  .coluna { fill: none; stroke: var(--texto-secundario); stroke-width: 9; } .base { fill: var(--texto-secundario); } .cilindro { fill: none; stroke: var(--texto); stroke-width: 4; stroke-linejoin: round; }
  .f-sol { fill: var(--quimiometria-suave); } .f-liq { fill: var(--destaque-suave); }
  .embolo { fill: var(--texto-secundario); } .mola { fill: none; stroke: var(--texto); stroke-width: 2.6; stroke-linejoin: round; } .alavanca { stroke: var(--texto); stroke-width: 7; stroke-linecap: round; } .pino { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; }
  .bico { fill: none; stroke: var(--superficie); stroke-width: 2.4; pointer-events: none; }
  .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; } .merc { fill: var(--erro); }
  .frasco, .gelo { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; stroke-linejoin: round; } .gelo { fill: var(--quimiometria-suave); }
  .degrau { stroke-width: 6; stroke-linecap: round; } .degrau.sol { stroke: var(--quimiometria); } .degrau.liq { stroke: var(--destaque); }
  .amostra { transition: transform 0.45s ease-in; } @media (prefers-reduced-motion: reduce) { .amostra { transition: none; } }
  .fusao { stroke: var(--redox); stroke-width: 2.6; } .marca { fill: var(--superficie); stroke: var(--redox); stroke-width: 2.6; }
</style>
