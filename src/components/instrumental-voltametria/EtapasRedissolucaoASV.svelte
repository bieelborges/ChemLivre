<script lang="ts">
  // ============================================================
  // EtapasRedissolucaoASV.svelte — cena 5 do M12: voltametria de redissolução anódica em três atos.
  //   Programa de potencial deposição → repouso → varredura anódica (Inst5, Seção 25F, p. 590, Fig. 25-32); só uma fração do analito é depositada e o pico
  //   é proporcional à massa depositada (p. 590); faixa 10⁻⁶ a 10⁻⁹ M (p. 590); mistura de Zn, Cd, Pb e Cu a 25 ppb (Fig. 25-33, p. 591).
  //   Modelo: n_dep = D·A·c·t/δ (src/lib/instrumental-voltametria.ts), exemplo NOSSO. Posição dos picos: aproximação pelo E½ da Tab. 25-1 (p. 584);
  //   o do Pb na Fig. 25-33 (p. 591, PDF p. 298) fica perto de −0,43 V. Mercúrio (HMDE): teto OSHA/NIOSH 0,1 mg/m³, capela, contenção e descarte institucional.
  // Interação: tocar nas três faixas do programa de potencial (atos) e réguas de tempo e de concentração; sem formulário. Props: descricao (obrigatório).
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { DADOS, cientifico, fmt, picoGaussiano, picoRedissolucaoAnodica } from '../../lib/instrumental-voltametria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const R = DADOS.redissolucao;
  const METAIS = DADOS.tab_25_1.itens;
  const TEMPOS = R.tempos_deposicao_s, CONCS = R.concentracoes_ppb;
  const ATOS = [
    { id: 'deposicao', rotulo: '1 · Deposição' },
    { id: 'repouso', rotulo: '2 · Repouso' },
    { id: 'varredura', rotulo: '3 · Varredura anódica' },
  ] as const;
  type Ato = (typeof ATOS)[number]['id'];
  let ato = $state<Ato>('deposicao');
  let iT = $state(2);
  let iC = $state(2);

  const picos = $derived(METAIS.map((m) => ({ ...m, ...picoRedissolucaoAnodica(TEMPOS[iT], CONCS[iC], m.massa_molar, m.n) })));
  // escala fixa: o maior valor possível (maior tempo, maior concentração) vale 1
  const MAXIMO = Math.max(...METAIS.map((m) => picoRedissolucaoAnodica(TEMPOS[TEMPOS.length - 1], CONCS[CONCS.length - 1], m.massa_molar, m.n).nMolDepositado));
  const rel = (n: number) => n / MAXIMO;

  // programa de potencial (topo)
  const W = 330, PH = 96;
  const lar = { deposicao: 150, repouso: 50, varredura: 90 };
  const xi = { deposicao: 30, repouso: 180, varredura: 230 };
  const yE = escala(-1.2, 0.3, 74, 12);
  const programa = $derived(`M${xi.deposicao},${yE(R.potencial_deposicao_V)} H${xi.repouso + lar.repouso} L${xi.varredura + lar.varredura},${yE(0.1)}`);

  // varredura / barras
  const VH = 190, VX0 = 40, VX1 = 318, VY0 = 160, VY1 = 14;
  const xe = escala(-1.0, 0.3, VX0, VX1), yc = escala(0, 1.05, VY0, VY1);
  const eixoE = marcas(-1.0, 0.3, 5);
  const curva = $derived(Array.from({ length: 131 }, (_, j) => {
    const e = -1.0 + (j * 1.3) / 130;
    const s = picos.reduce((a, p) => a + picoGaussiano(e, p.e_meia_onda_V, rel(p.nMolDepositado)), 0);
    return `${j === 0 ? 'M' : 'L'}${xe(e).toFixed(1)},${yc(s).toFixed(1)}`;
  }).join(' '));
  const massas = $derived(picos.map((p) => `${p.rotulo} ${fmt(p.massaNg, 2)} ng`).join(', '));
  const leitura = $derived(
    ato === 'deposicao'
      ? `Em −1,0 V e sob agitação, ${TEMPOS[iT]} s depositam, num eletrodo de ${fmt(R.area_cm2, 3)} cm², ${massas} (${CONCS[iC]} ppb de cada metal). Para o Pb²⁺ isso é só ${cientifico(100 * picos[1].fracaoDepositada, 1)}% do que há na solução: a deposição não é completa, por isso tempo e agitação têm de ser iguais para a amostra e para os padrões.`
      : ato === 'repouso'
        ? 'A agitação para por cerca de 30 s com o potencial ainda em −1,0 V: a solução sossega e o depósito continua no eletrodo. Nada se mede ainda.'
        : `O potencial sobe e cada metal volta à solução no seu potencial: primeiro o Cd, depois o Pb, depois o Cu. A altura de cada pico é proporcional à quantidade depositada: com ${TEMPOS[iT]} s, o pico vale ${fmt(picos[1].alturaRelativa, 1)}× o de ${R.tempo_referencia_s} s para a mesma concentração.`
  );
  const rotuloAto = $derived(ATOS.find((a) => a.id === ato)!.rotulo);
</script>

<section class="painel" data-area="redox" aria-label="Redissolução anódica em três atos: deposição, repouso e varredura" aria-describedby={`${uid}-d`}>
  <div class="controles">
    <div>
      <span class="rot-regua">Tempo de deposição: <strong>{TEMPOS[iT]} s</strong></span>
      <Regua rotulo="Tempo de deposição" min={0} max={TEMPOS.length - 1} marcas={TEMPOS.map((_, i) => i)} bind:valor={iT} falado={(v) => `${TEMPOS[v]} segundos`} />
    </div>
    <div>
      <span class="rot-regua">Cada metal na amostra: <strong>{CONCS[iC]} ppb</strong></span>
      <Regua rotulo="Cada metal na amostra" min={0} max={CONCS.length - 1} marcas={CONCS.map((_, i) => i)} bind:valor={iC} falado={(v) => `${CONCS[v]} partes por bilhão`} />
    </div>
  </div>

  <svg viewBox={`0 0 ${W} ${PH}`} role="group" aria-label={`Programa de potencial no tempo (toque numa etapa para ver o que acontece): ${TEMPOS[iT]} segundos em menos 1,0 volt com agitação, repouso de 30 segundos e varredura anódica para potenciais positivos. Etapa em destaque: ${rotuloAto}.`}>
    {#each ATOS as a (a.id)}
      <rect x={xi[a.id]} y="8" width={lar[a.id]} height="64" class={`faixa ${ato === a.id ? 'ativa' : ''}`} />
      <text x={xi[a.id] + lar[a.id] / 2} y="88" text-anchor="middle" class="t">{a.id === 'deposicao' ? `${TEMPOS[iT]} s, agitando` : a.id === 'repouso' ? '30 s' : 'varredura'}</text>
    {/each}
    <path d={programa} class="linha" />
    <text x="34" y={yE(R.potencial_deposicao_V) - 5} class="t">−1,0 V</text>
    <text x="4" y="14" class="t">E</text>
    {#each ATOS as a (a.id)}
      <rect x={xi[a.id]} y="8" width={lar[a.id]} height="64" class="toque" role="button" tabindex="0" aria-label={a.rotulo} aria-pressed={ato === a.id} onclick={() => (ato = a.id)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ato = a.id; } }} />
    {/each}
  </svg>

  <svg viewBox={`0 0 ${W} ${VH}`} role="img" aria-label={ato === 'varredura' ? `Voltamograma de redissolução anódica: três picos de corrente anódica, para Cd²⁺, Pb²⁺ e Cu²⁺, de alturas proporcionais à quantidade depositada em ${TEMPOS[iT]} segundos com ${CONCS[iC]} ppb de cada.` : `Barras da quantidade depositada de cada metal no eletrodo, depois de ${TEMPOS[iT]} segundos, com ${CONCS[iC]} ppb de cada.`}>
    <line x1={VX0} x2={VX1} y1={VY0} y2={VY0} class="eixo" /><line x1={VX0} x2={VX0} y1={VY1} y2={VY0} class="eixo" />
    {#if ato === 'varredura'}
      {#each eixoE as m (m)}<line x1={xe(m)} x2={xe(m)} y1={VY0} y2={VY0 + 4} class="eixo" /><text x={xe(m)} y={VY0 + 16} text-anchor="middle" class="t">{fmt(m, 1)}</text>{/each}
      <path d={curva} class="linha" />
      {#each picos as p (p.id)}
        <text x={xe(p.e_meia_onda_V)} y={yc(rel(p.nMolDepositado)) - 6} text-anchor="middle" class="t">{p.rotulo}</text>
      {/each}
      <text x={VX1} y={VH - 6} text-anchor="end" class="t">E (V; posições aproximadas) →</text>
      <text x={VX0 + 4} y={VY1 + 6} class="t">corrente anódica (unid. arbitrárias) ↑</text>
    {:else}
      {#each picos as p, k (p.id)}
        <rect x={VX0 + 30 + k * 90} y={yc(rel(p.nMolDepositado))} width="50" height={VY0 - yc(rel(p.nMolDepositado))} class="barra" />
        <text x={VX0 + 55 + k * 90} y={VY0 + 16} text-anchor="middle" class="t">{p.rotulo}</text>
        <text x={VX0 + 55 + k * 90} y={yc(rel(p.nMolDepositado)) - 5} text-anchor="middle" class="t">{fmt(p.massaNg, 2)} ng</text>
      {/each}
      <text x={VX1} y={VH - 6} text-anchor="end" class="t">metal depositado no eletrodo</text>
      <text x={VX0 + 4} y={VY1 + 6} class="t">quantidade (escala fixa) ↑</text>
    {/if}
  </svg>

  <p class="leitura" role="status">{leitura}</p>
  <p class="rodape">Picos no E½ polarográfico da Tab. 25-1 (p. 584) como aproximação; na Fig. 25-33 (p. 591, PDF p. 298), o pico de DPV ASV do Pb²⁺ aparece perto de −0,43 V (eletrodo de referência não declarado na legenda). Eletrodo, volume (50 mL), δ e D: exemplo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 40rem; }
  .controles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: var(--espaco-2); }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .faixa { fill: none; stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .faixa.ativa { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; stroke-dasharray: none; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .barra { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
