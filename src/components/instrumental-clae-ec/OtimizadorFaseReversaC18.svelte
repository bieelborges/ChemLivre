<script lang="ts">
  // ============================================================
  // OtimizadorFaseReversaC18.svelte — âncora do M21: mistura de analgésicos em coluna C18, com % de acetonitrila, eluição isocrática ou por gradiente e pH do tampão,
  //   mais o mapa 2D tempo × comprimento de onda do detector de arranjo de diodos (Inst5, Fig. 28-5, p. 645; Fig. 28-14, p. 655; Fig. 28-10, p. 650).
  //   Só a FORMA vem do livro; logkw, pKa, tM, N e as bandas espectrais são EXEMPLO NOSSO (src/data/instrumental-clae-ec.json). Sem formulário. Props: descricao.
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import {
    DADOS, fmt, escala, marcas, configPadrao, simularIsocraticoVsGradiente, paresNaoResolvidos, ordemDeSaida, tempoDaCorrida, curvaAdaptativa, phiNoTempo,
    mapaDad, picoPuro, type ModoEluicao,
  } from '../../lib/instrumental-clae-ec';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const R = DADOS.fase_reversa;
  const ROT: Record<string, string> = { uracila: 'tM', paracetamol: 'PAR', cafeina: 'CAF', aas: 'AAS', ibuprofeno: 'IBU' };
  const NOME: Record<string, string> = Object.fromEntries(R.analitos.map((a) => [a.id, a.nome]));

  let modo = $state<ModoEluicao>('isocratico');
  let iPhi = $state(R.padrao_phi_idx);
  let iTaxa = $state(R.gradiente.padrao_taxa_idx);
  let iPh = $state(R.padrao_ph_idx);
  const phi = $derived(R.passos_phi[iPhi]);
  const taxa = $derived(R.gradiente.taxas_pct_min[iTaxa]);
  const ph = $derived(R.passos_ph[iPh]);
  const ehGrad = $derived(modo === 'gradiente');

  const picos = $derived(simularIsocraticoVsGradiente({ ...configPadrao(), modo, phi, taxaPctMin: taxa, ph }));
  const ordem = $derived(ordemDeSaida(picos));
  const naoRes = $derived(paresNaoResolvidos(picos));
  const tUlt = $derived(tempoDaCorrida(picos));
  const xMax = $derived(Math.max(4, Math.min(R.janela_max_min, tUlt * 1.1)));
  const dentro = $derived(picos.filter((p) => p.tR + 3 * p.sigma <= xMax));
  const fora = $derived(picos.filter((p) => p.tR + 3 * p.sigma > xMax));
  const impuros = $derived(picos.filter((p) => p.id !== 'uracila' && !picoPuro(picos, p.id)).map((p) => ROT[p.id]));
  const aas = $derived(picos.find((p) => p.id === 'aas')!);

  const W = 330, H = 392, X0 = 34, X1 = 320;
  const CY0 = 22, CY1 = 130; // cromatograma
  const PY0 = 156, PY1 = 190; // perfil de % orgânico
  const MY0 = 222, MY1 = 330; // mapa DAD
  const xs = $derived(escala(0, xMax, X0, X1));
  const apice = (p: { sigma: number }) => 1 / (p.sigma * Math.sqrt(2 * Math.PI));
  const hmax = $derived(Math.max(...dentro.map(apice), 1e-6) * 1.12);
  const ys = $derived((v: number) => CY1 - Math.min(1, v / hmax) * (CY1 - CY0));
  const caminho = $derived(curvaAdaptativa(picos, 0, xMax, 260).map((q, i) => `${i ? 'L' : 'M'}${xs(q.t).toFixed(1)} ${ys(q.y).toFixed(1)}`).join(' '));
  const ticks = $derived(marcas(0, xMax, 5));
  const ordenados = $derived([...dentro].sort((a, b) => a.tR - b.tR));
  const py = escala(0, 100, PY1, PY0);
  const perfil = $derived(
    Array.from({ length: 41 }, (_, i) => { const t = (xMax * i) / 40; return `${i ? 'L' : 'M'}${xs(t).toFixed(1)} ${py(100 * phiNoTempo({ modo, phi, taxaPctMin: taxa, ph }, t)).toFixed(1)}`; }).join(' '),
  );
  const mapa = $derived(mapaDad(picos, 0, xMax, 72));
  const linhaH = $derived((MY1 - MY0) / mapa.lambdas.length);
  const colW = $derived((X1 - X0) / mapa.t.length);
  const nomeModo = $derived(ehGrad ? `Gradiente de ${fmt(100 * phi, 0)} % a ${fmt(100 * R.gradiente.phi_final, 0)} % de acetonitrila, ${taxa} %/min` : `Isocrático com ${fmt(100 * phi, 0)} % de acetonitrila`);
  const duracao = (min: number) => `${fmt(min, min >= 10 ? 0 : 1)} min`;

  const leitura = $derived(
    `${nomeModo}, pH ${fmt(ph, 1)}. Ordem de saída: ${ordem.map((id) => ROT[id]).join(', ')}; a última sai em ${duracao(tUlt)}. ` +
      (naoRes.length === 0 ? 'Todos os pares vizinhos chegam a Rs ≥ 1,5. ' : `Pares abaixo de Rs = 1,5: ${naoRes.map((s) => s.split('–').map((i) => ROT[i]).join('–')).join(', ')}. `) +
      `O AAS está ${fmt(100 * aas.fracaoNeutra, 0)} % na forma neutra quando sai. ` +
      (impuros.length ? `O mapa do detector mostra espectro misturado em: ${impuros.join(', ')}.` : 'O mapa do detector mostra um espectro único em cada pico.') +
      (fora.length ? ` Fora do gráfico: ${fora.map((p) => ROT[p.id]).join(', ')} (saem entre ${duracao(Math.min(...fora.map((p) => p.tR)))} e ${duracao(tUlt)}).` : ''),
  );
</script>

<section class="painel" data-area="solidos" aria-label="Otimizador de fase reversa C18" aria-describedby={`${uid}-d`}>
  <div class="passos">
    <div><span class="rot-regua">{ehGrad ? 'Acetonitrila no início' : 'Acetonitrila'}: <strong>{`${fmt(100 * phi, 0)} %`}</strong></span>
      <Regua rotulo={ehGrad ? 'Acetonitrila no início' : 'Acetonitrila'} min={0} max={R.passos_phi.length - 1} marcas={Array.from({ length: R.passos_phi.length }, (_, i) => i)} valor={iPhi} onmudou={(v) => (iPhi = v)} falado={(v) => `${fmt(100 * R.passos_phi[v], 0)} por cento`} /></div>
    <div><span class="rot-regua">Taxa do gradiente: <strong>{`${taxa} %/min`}</strong></span>
      <Regua rotulo="Taxa do gradiente" min={0} max={R.gradiente.taxas_pct_min.length - 1} marcas={Array.from({ length: R.gradiente.taxas_pct_min.length }, (_, i) => i)} valor={iTaxa} onmudou={(v) => (iTaxa = v)} desativado={!ehGrad} falado={(v) => `${R.gradiente.taxas_pct_min[v]} por cento por minuto`} /></div>
    <div><span class="rot-regua">pH do tampão: <strong>{fmt(ph, 1)}</strong></span>
      <Regua rotulo="pH do tampão" min={0} max={R.passos_ph.length - 1} marcas={Array.from({ length: R.passos_ph.length }, (_, i) => i)} valor={iPh} onmudou={(v) => (iPh = v)} falado={(v) => `pH ${R.passos_ph[v]}`} /></div>
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H + 36}`} role="group" aria-label={`Cromatograma da mistura de analgésicos em C18, perfil de acetonitrila no tempo e mapa tempo por comprimento de onda do detector de arranjo de diodos. ${leitura}`}>
      <FichaSvg x={2} y={2} w={100} h={28} rotulo="Isocrático" ativa={!ehGrad} aria="Eluição isocrática" onescolher={() => (modo = 'isocratico')} />
      <FichaSvg x={108} y={2} w={100} h={28} rotulo="Gradiente" ativa={ehGrad} aria="Eluição em gradiente" onescolher={() => (modo = 'gradiente')} />
      <g transform="translate(0,36)">
      <text x="4" y={CY0 - 8} class="rot">sinal</text>
      <line x1={X0} x2={X1} y1={CY1} y2={CY1} class="eixo" />
      {#each ticks as v (v)}<text x={xs(v)} y={CY1 + 13} text-anchor="middle" class="rot">{v}</text>{/each}
      <text x={X1} y={CY1 + 26} text-anchor="end" class="rot">tempo (min)</text>
      <path d={`${caminho} L${xs(xMax)} ${CY1} L${xs(0)} ${CY1} Z`} class="area" />
      <path d={caminho} class="linha" />
      {#each ordenados as p, i (p.id)}
        <text x={Math.min(X1 - 10, Math.max(X0 + 10, xs(p.tR)))} y={Math.max(CY0 + 4, ys(apice(p)) - 5 - (i % 2) * 11)} text-anchor="middle" class="rot forte">{ROT[p.id]}</text>
      {/each}
      {#if fora.length}<text x={X1} y={CY0 - 8} text-anchor="end" class="rot">{fora.map((p) => ROT[p.id]).join(', ')} depois de {fmt(xMax, 0)} min →</text>{/if}

      <text x="4" y={PY0 - 8} class="rot">acetonitrila (%)</text>
      <line x1={X0} x2={X0} y1={PY0} y2={PY1} class="eixo" /><line x1={X0} x2={X1} y1={PY1} y2={PY1} class="eixo" />
      {#each [0, 50, 100] as v (v)}<text x={X0 - 4} y={py(v) + 4} text-anchor="end" class="rot">{v}</text>{/each}
      <path d={perfil} class="temp" />

      <text x="4" y={MY0 - 8} class="rot">detector de arranjo de diodos: λ (nm) × tempo</text>
      <g aria-hidden="true">
        {#each mapa.z as linha, r (r)}
          {#each linha as v, c (c)}
            {#if v > 0.01}<rect x={X0 + c * colW} y={MY0 + (mapa.lambdas.length - 1 - r) * linhaH} width={colW + 0.3} height={linhaH + 0.3} class="celula" style={`opacity:${Math.sqrt(v).toFixed(2)}`} />{/if}
          {/each}
        {/each}
      </g>
      <rect x={X0} y={MY0} width={X1 - X0} height={MY1 - MY0} class="moldura" />
      {#each [220, 260, 300] as l (l)}
        <text x={X0 - 4} y={MY0 + (mapa.lambdas.length - 1 - mapa.lambdas.indexOf(l)) * linhaH + linhaH / 2 + 4} text-anchor="end" class="rot">{l}</text>
      {/each}
      {#each ticks as v (v)}<line x1={xs(v)} x2={xs(v)} y1={MY1} y2={MY1 + 3} class="eixo" /><text x={xs(v)} y={MY1 + 14} text-anchor="middle" class="rot">{v}</text>{/each}
      <text x={X1} y={MY1 + 28} text-anchor="end" class="rot">tempo (min)</text>
      </g>
    </svg>
    <figcaption>
      tM uracila (não retida) · PAR paracetamol · CAF cafeína · AAS ácido acetilsalicílico · IBU ibuprofeno. A área de cada pico é igual: os que saem tarde ficam baixos e largos. No mapa, quanto mais escuro o ponto, mais forte o sinal (escala com raiz, para realçar os picos baixos).
    </figcaption>
  </figure>
  <p class="leitura" role="status">{leitura}</p>
  <p class="rodape">Forma das Fig. 28-5 e 28-14 (Inst5, p. 645 e 655); log kw, pKa (AAS 3,5; ibuprofeno 4,5), tM, N e as bandas do detector são exemplo nosso. pH da fase móvel até 7,5: acima disso a sílica se degrada (Inst5, p. 655).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .passos { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .area { fill: var(--area-suave); opacity: 0.85; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.2; stroke-linejoin: round; }
  .temp { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 6 3; }
  .celula { fill: var(--area); }
  .moldura { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
</style>
