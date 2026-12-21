<script lang="ts">
  // ============================================================
  // TochaIcpEBoltzmannVivo.svelte — âncora do M18: corte esquemático da tocha de ICP (Inst5, Seção 10A-1, p. 216–217, Fig. 10-1) acoplado à razão de
  //   Boltzmann Nj/N0 (Inst5, Eq. 8-1 e Ex. 8-2, p. 188; a conta é a do M17). A tocha é desenho esquemático; só 15–20 mm e as vazões vêm do texto.
  //   Ca e Zn: g₁/g₀ = 3 no estado fundamental (CRC Handbook, Seção 10, p. 10-95 e 10-145). O modelo ignora a ionização (a 7000 K parte do Ca já é Ca⁺).
  // Interação: um passo de temperatura (− / +, setas). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, cientifico, escala, razaoExcitados, fracaoNoFundamental, variacaoPor10K, zonaTermica, ganhoSobreChama } from '../../lib/instrumental-icp-preparo';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const B = DADOS.boltzmann_elementos;
  const PASSOS = B.passos_t_k;
  let it = $state(1); // começa em 2500 K (Ex. 8-2)
  const T = $derived(PASSOS[it]);
  const zona = $derived(zonaTermica(T));
  const ZONA_TXT = { chama: 'faixa de chama', intermediaria: 'entre a chama e o plasma', plasma: 'faixa do plasma (zona de observação)' } as const;

  const ELS = B.itens.map((e) => ({ id: e.id, nome: e.elemento }));
  const FORMAS: Record<string, string> = { na: 'círculo', ca: 'quadrado', zn: 'triângulo' };
  const DASH: Record<string, string> = { na: '', ca: '7 4', zn: '2 4' };

  // gráfico: x = T (K), y = log10(Nj/N0)
  const GW = 330, GH = 214, GX0 = 52, GX1 = 318, GY0 = 14, GY1 = 176;
  const TMIN = 2000, TMAX = 8000, YMIN = -16, YMAX = 0;
  const gx = escala(TMIN, TMAX, GX0, GX1);
  const gy = escala(YMIN, YMAX, GY1, GY0);
  const ts = Array.from({ length: 61 }, (_, k) => TMIN + (k * (TMAX - TMIN)) / 60);
  const curva = (id: string) => ts.map((t, k) => `${k === 0 ? 'M' : 'L'}${gx(t).toFixed(1)},${gy(Math.log10(razaoExcitados(id, t))).toFixed(1)}`).join(' ');
  const SUP = ['10⁻¹⁶', '10⁻¹²', '10⁻⁸', '10⁻⁴', '1'];
  const yTicks = [-16, -12, -8, -4, 0];
  const xTicks = [2000, 4000, 6000, 8000];
  const marcador = (id: string, x: number, y: number) =>
    id === 'ca' ? `M${x - 4.5},${y - 4.5} h9 v9 h-9 z` : id === 'zn' ? `M${x},${y - 5.5} l5.5,10 h-11 z` : `M${x - 5},${y} a5,5 0 1 0 10,0 a5,5 0 1 0 -10,0`;

  // tocha (esquemática): altura em px; o plasma sobe do topo do tubo externo
  const bandas = { cauda: [34, 62], observacao: [66, 96] } as const;
  const destaque = $derived(zona === 'plasma' ? 'observacao' : zona === 'chama' ? 'cauda' : null);

  const linhas = $derived(ELS.map((e) => ({ ...e, r: razaoExcitados(e.id, T), ganho: ganhoSobreChama(e.id, T) })));
  const na = $derived(linhas[0]);
  const leitura = $derived(
    `Temperatura: ${T} K, ${ZONA_TXT[zona]}${T === B.t_exemplo_chama_k ? ' (chama do Exemplo 8-2 do livro)' : ''}. ` +
      linhas.map((l) => `${l.nome}: Nj/N0 = ${cientifico(l.r, 2)}`).join('; ') + `. ` +
      `No Na, ${fmt(100 * fracaoNoFundamental(na.r), 2)} % dos átomos ficam no estado fundamental; mais 10 K aumentam o Nj/N0 em ${fmt(100 * variacaoPor10K('na', T), 1)} %. ` +
      (T >= 6000 ? 'Em atmosfera de argônio, sem formar óxidos que prendam o analito.' : ''),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Tocha de plasma e população de Boltzmann" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Temperatura" valor={`${T} K`} indice={it} total={PASSOS.length} aoMudar={(k) => (it = k)} />

  <figure>
    <svg viewBox="0 0 330 238" role="img" aria-label={`Corte esquemático da tocha de ICP. Três tubos de quartzo concêntricos com argônio, bobina de radiofrequência no topo e o plasma acima. A temperatura escolhida, ${T} K, está na ${ZONA_TXT[zona]}${destaque ? `; a região ${destaque === 'cauda' ? 'da cauda em forma de chama' : 'de observação, de 15 a 20 mm acima da bobina,'} está destacada` : ''}.`}>
      <!-- plasma -->
      <path d="M58,92 C50,70 62,40 95,14 C128,40 140,70 132,92 Z" class="plasma" />
      <rect x="64" y={bandas.cauda[0]} width="62" height={bandas.cauda[1] - bandas.cauda[0]} class={destaque === 'cauda' ? 'faixa ativa' : 'faixa'} />
      <rect x="64" y={bandas.observacao[0]} width="62" height={bandas.observacao[1] - bandas.observacao[0]} class={destaque === 'observacao' ? 'faixa ativa' : 'faixa'} />
      <!-- tubos -->
      <rect x="55" y="92" width="80" height="124" class="tubo" />
      <rect x="68" y="132" width="54" height="84" class="tubo" />
      <rect x="86" y="118" width="18" height="98" class="tubo" />
      <!-- bobina -->
      {#each [96, 106, 116] as y (y)}<rect x="48" y={y} width="94" height="4" rx="2" class="bobina" />{/each}
      <!-- gases -->
      <path d="M95,236 V222" class="seta" marker-end="url(#ponta-{uid})" />
      <path d="M62,236 V222 M128,236 V222" class="seta" marker-end="url(#ponta-{uid})" />
      <defs><marker id={`ponta-${uid}`} viewBox="0 0 8 8" refX="4" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="pontaseta" /></marker></defs>
      <!-- rótulos -->
      <g class="rot">
        <text x="150" y="46">cauda, cerca de 3000 K</text>
        <text x="150" y="82">observação: 15–20 mm</text>
        <text x="150" y="112">bobina RF, 27 ou 41 MHz</text>
        <text x="150" y="148">3 tubos de quartzo</text>
        <text x="150" y="196">Ar com amostra: 0,3–1,5 L/min</text>
        <text x="150" y="214">Ar total: 5–20 L/min</text>
      </g>
      <g class="guia"><path d="M126,42 H146 M126,80 H146 M142,110 H146 M122,146 H146 M104,192 H146" /></g>
    </svg>
    <figcaption>Corte esquemático (fora de escala). A faixa com contorno grosso é onde cai a temperatura escolhida.</figcaption>
  </figure>

  <figure>
    <svg viewBox={`0 0 ${GW} ${GH}`} role="img" aria-label={`Gráfico de Nj sobre N0 em escala logarítmica contra a temperatura de 2000 a 8000 K, para Na, Ca e Zn. Todas as curvas sobem com a temperatura; a de Zn está sempre mais baixa e sobe mais. Marcador vertical em ${T} K.`}>
      <rect x={gx(B.plasma_k_min)} y={GY0} width={gx(B.plasma_k_max) - gx(B.plasma_k_min)} height={GY1 - GY0} class="banda" />
      <text x={(gx(B.plasma_k_min) + gx(B.plasma_k_max)) / 2} y={GY0 + 12} text-anchor="middle" class="rot">plasma</text>
      <line x1={GX0} x2={GX1} y1={GY1} y2={GY1} class="eixo" /><line x1={GX0} x2={GX0} y1={GY0} y2={GY1} class="eixo" />
      {#each yTicks as y, i (y)}<line x1={GX0 - 3} x2={GX0} y1={gy(y)} y2={gy(y)} class="eixo" /><text x={GX0 - 6} y={gy(y) + 4} text-anchor="end" class="rot">{SUP[i]}</text>{/each}
      {#each xTicks as t (t)}<line x1={gx(t)} x2={gx(t)} y1={GY1} y2={GY1 + 3} class="eixo" /><text x={gx(t)} y={GY1 + 16} text-anchor="middle" class="rot">{t}</text>{/each}
      <text x={GX1} y={GH - 6} text-anchor="end" class="rot">temperatura (K)</text>
      <text x="4" y="10" class="rot">Nj/N0</text>
      {#each ELS as e (e.id)}
        <path d={curva(e.id)} class="curva" stroke-dasharray={DASH[e.id]} />
        <text x={gx(8000) - 4} y={gy(Math.log10(razaoExcitados(e.id, 8000))) - 7} text-anchor="end" class="rot">{e.nome}</text>
      {/each}
      <line x1={gx(T)} x2={gx(T)} y1={GY0} y2={GY1} class="ref" />
      {#each ELS as e (e.id)}<path d={marcador(e.id, gx(T), gy(Math.log10(razaoExcitados(e.id, T))))} class="ponto" />{/each}
    </svg>
    <figcaption>Linha cheia: Na (círculo). Tracejada: Ca (quadrado). Pontilhada: Zn (triângulo). Pesos estatísticos de Ca e Zn: exemplo nosso.</figcaption>
  </figure>

  <table class="tab">
    <thead><tr><th scope="col">Elemento</th><th scope="col">Nj/N0</th><th scope="col">× a 2500 K</th></tr></thead>
    <tbody>
      {#each linhas as l (l.id)}
        <tr><th scope="row">{l.nome}</th><td>{cientifico(l.r, 2)}</td><td>{l.ganho < 1e4 ? fmt(l.ganho, l.ganho < 10 ? 2 : 0) : cientifico(l.ganho, 1)}</td></tr>
      {/each}
    </tbody>
  </table>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Livro: Na a 2500 K, 1,72 × 10⁻⁴ e, a 2510 K, 1,79 × 10⁻⁴ (+4 %; Inst5, p. 188). As curvas ignoram a ionização: a 7000 K parte do Ca já está como Ca⁺ (o livro mostra linhas de íons no plasma, p. 218).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .plasma { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; stroke-dasharray: 5 3; }
  .faixa { fill: none; stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 3; }
  .faixa.ativa { stroke: var(--texto); stroke-width: 3; stroke-dasharray: none; }
  .tubo { fill: none; stroke: var(--texto); stroke-width: 1.6; }
  .bobina { fill: var(--area); stroke: var(--texto); stroke-width: 0.8; }
  .seta { fill: none; stroke: var(--texto); stroke-width: 1.6; }
  .pontaseta { fill: var(--texto); }
  .guia path { fill: none; stroke: var(--texto-secundario); stroke-width: 1; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .banda { fill: var(--area-suave); }
  .curva { fill: none; stroke: var(--texto); stroke-width: 2; }
  .ref { stroke: var(--area); stroke-width: 1.6; }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 1.2; }
  .tab { width: 100%; border-collapse: collapse; font-size: var(--tamanho-rotulo); }
  .tab th, .tab td { padding: 0.25rem 0.4rem; text-align: right; border-bottom: 1px solid var(--borda); }
  .tab th[scope='row'], .tab thead th:first-child { text-align: left; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
