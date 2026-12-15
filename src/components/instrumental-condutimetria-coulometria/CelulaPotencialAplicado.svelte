<script lang="ts">
  // ============================================================
  // CelulaPotencialAplicado.svelte — cenas 3 e 4 do M11: E_apl = E_c − E_a + (η_con + η_cin) − iR na eletrólise do Cu²⁺ e três modos de operar a célula.
  // Fonte: Skoog-Inst5, Seção 24A, p. 552–555, Eq. 24-1 e 24-2, Fig. 24-1 (p. 554) e 24-2 (p. 555); polarização de concentração, p. 520–521. Números: eletrolise_cobre no JSON.
  // Simplificações NOSSAS (declaradas na tela): η(O₂) fixo em −0,85 V; corrente e [Cu²⁺] caem juntas como e^(−kt); modo de corrente constante com 1,0 A.
  // O sobrepotencial do H₂ no cátodo não está no livro: o limite mostrado é só o potencial reversível (0 V).
  // Props: modo ('decomposicao' | 'controle'), descricao (obrigatório)
  // ============================================================
  import GraficoSVG from '../visuais/GraficoSVG.svelte';
  import type { SerieGrafico } from '../visuais/GraficoSVG.svelte';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, eletroliseCorrenteConstante, eletrolisePotencialConstante, eletrolisePotencialControlado, fmt } from '../../lib/instrumental-condutimetria-coulometria';

  interface Props { modo: 'decomposicao' | 'controle'; descricao: string }
  let { modo, descricao }: Props = $props();
  const E = DADOS.eletrolise_cobre;
  const uid = $props.id();

  const T = Array.from({ length: 21 }, (_, k) => 2 * k); // minutos, de 2 em 2
  let k = $state(modo === 'decomposicao' ? 0 : 10);
  let operacao = $state<'celula' | 'corrente' | 'catodo'>('celula');
  const SET = [0.25, 0.15, 0.05];
  let iSet = $state(1);
  const sinal = (x: number) => fmt(x, 2).replace('−', '−');

  // ---- decomposição (cena 3) ----
  const est = $derived(eletrolisePotencialConstante(T[k]));
  const termos = $derived([
    { nome: 'E cátodo de Cu (Nernst)', v: est.eCu_V },
    { nome: '− E ânodo (O₂/H₂O)', v: -E.e0_o2_v },
    { nome: 'η cinético do O₂ (ânodo)', v: E.eta_o2_v },
    { nome: 'η de concentração (cátodo)', v: est.etaCon_V },
    { nome: '− iR (queda ôhmica)', v: -est.iR_V },
  ]);
  const W = 320, X0 = (v: number) => 16 + ((v + 3.2) / 3.7) * (W - 32);
  const barras = $derived.by(() => {
    let acc = 0;
    return termos.map((t) => { const a = acc; acc += t.v; return { ...t, de: Math.min(a, acc), ate: Math.max(a, acc) }; });
  });
  const leituraDecomp = $derived(
    `Aos ${T[k]} min: corrente ${fmt(est.iA, 2)} A, [Cu²⁺] ${fmt(est.cMolL * 1000, 1)} mM. E aplicado = ${sinal(est.eCu_V)} − 1,23 − 0,85 ${est.etaCon_V < 0 ? `− ${fmt(-est.etaCon_V, 2)}` : '+ 0,00'} − ${fmt(est.iR_V, 2)} = ${sinal(est.eApl_V)} V (fixo). Quanto mais cai o iR, mais o η de concentração do cátodo tem de crescer em módulo.`
  );

  // ---- modos de operar (cena 4) ----
  const serieCelula = $derived<SerieGrafico[]>([
    { id: 'tot', rotulo: 'E do cátodo (total, com η)', traco: 'cheio', marcador: 'circulo', pontos: T.map((t) => ({ x: t, y: eletrolisePotencialConstante(t).eCatodoTotal_V, chave: String(T.indexOf(t)), destaque: t === T[k] })) },
    { id: 'rev', rotulo: 'E reversível do Cu²⁺/Cu', traco: 'tracejado', marcador: 'quadrado', pontos: T.map((t) => ({ x: t, y: eletrolisePotencialConstante(t).eCu_V, chave: String(T.indexOf(t)) })) },
  ]);
  const serieCorrente = $derived<SerieGrafico[]>([
    { id: 'cu', rotulo: 'corrente que deposita Cu', traco: 'cheio', marcador: 'circulo', pontos: T.map((t) => ({ x: t, y: eletroliseCorrenteConstante(t).iCu_A, chave: String(T.indexOf(t)), destaque: t === T[k] })) },
    { id: 'h2', rotulo: 'corrente que forma H₂', traco: 'tracejado', marcador: 'triangulo', pontos: T.map((t) => ({ x: t, y: eletroliseCorrenteConstante(t).iH2_A, chave: String(T.indexOf(t)) })) },
  ]);
  const serieCatodo = $derived<SerieGrafico[]>([
    { id: 'cat', rotulo: 'E do cátodo (controlado)', traco: 'cheio', marcador: 'circulo', pontos: T.map((t) => ({ x: t, y: SET[iSet], chave: String(T.indexOf(t)), destaque: t === T[k] })) },
    { id: 'apl', rotulo: 'E aplicado (se ajusta)', traco: 'tracejado', marcador: 'losango', pontos: T.map((t) => ({ x: t, y: eletrolisePotencialControlado(t, SET[iSet]).eApl_V, chave: String(T.indexOf(t)) })) },
  ]);
  const grafico = $derived(operacao === 'celula'
    ? { series: serieCelula, unidade: 'V', rotulo: 'Potencial', min: -0.6, max: 0.4, linhas: [{ valor: E.e0_h_v, rotulo: 'H⁺/H₂ reversível, 0 V' }] }
    : operacao === 'corrente'
      ? { series: serieCorrente, unidade: 'A', rotulo: 'Corrente', min: 0, max: 1.1, linhas: [] }
      : { series: serieCatodo, unidade: 'V', rotulo: 'Potencial', min: -3, max: 0.5, linhas: [] });
  const leituraControle = $derived.by(() => {
    const t = T[k];
    if (operacao === 'celula') {
      const s = eletrolisePotencialConstante(t);
      return `Potencial de célula fixo em ${sinal(s.eApl_V)} V. Aos ${t} min o cátodo está em ${sinal(s.eCatodoTotal_V)} V (reversível do Cu: ${sinal(s.eCu_V)} V): ${s.eCatodoTotal_V < E.e0_h_v ? 'já passou do potencial reversível do H⁺/H₂ (0 V), então o H₂ e outros metais podem co-depositar (o sobrepotencial do H₂ não está no livro).' : 'ainda acima de 0 V.'}`;
    }
    if (operacao === 'corrente') {
      const s = eletroliseCorrenteConstante(t);
      return `Corrente fixa em 1,0 A (exemplo nosso). Aos ${t} min o Cu²⁺ leva ${fmt(s.iCu_A, 2)} A e o H₂ leva ${fmt(s.iH2_A, 2)} A. O Cu²⁺ não consegue mais sustentar a corrente depois de ${fmt(s.t1Min, 1)} min.`;
    }
    const s = eletrolisePotencialControlado(t, SET[iSet]);
    return `Cátodo mantido em ${sinal(SET[iSet])} V contra a referência. Aos ${t} min a corrente é ${fmt(s.iA, 2)} A e o potencial aplicado se ajusta para ${sinal(s.eApl_V)} V: o cátodo nunca chega ao potencial de outro metal ou do H₂.`;
  });
  const MODOS = [
    { id: 'celula', rotulo: 'Potencial de célula constante' },
    { id: 'corrente', rotulo: 'Corrente constante' },
    { id: 'catodo', rotulo: 'Potencial do cátodo controlado' },
  ] as const;
</script>

{#if modo === 'decomposicao'}
  <section class="painel" data-area="redox" aria-label="Decomposição do potencial aplicado na eletrólise do cobre" aria-describedby={`${uid}-d`}>
    <Passo rotulo="Tempo" valor={`${T[k]} min`} indice={k} total={T.length} aoMudar={(i) => (k = i)} />
    <svg viewBox={`0 0 ${W} 214`} role="img" aria-label={`Cascata de cinco termos que somam o potencial aplicado. Aos ${T[k]} min: ${termos.map((t) => `${t.nome} ${sinal(t.v)} V`).join('; ')}. Soma: ${sinal(est.eApl_V)} V.`}>
      <line x1={X0(0)} x2={X0(0)} y1="2" y2="210" class="zero" />
      {#each barras as b, n (b.nome)}
        <text x="16" y={13 + n * 34} class="t">{b.nome}: {sinal(b.v)} V</text>
        <rect x={X0(b.de)} y={17 + n * 34} width={Math.max(2, X0(b.ate) - X0(b.de))} height="12" class={b.v >= 0 ? 'pos' : 'neg'} />
      {/each}
      <text x="16" y={13 + 5 * 34} class="t forte">E aplicado: {sinal(est.eApl_V)} V</text>
      <rect x={X0(est.eApl_V)} y={17 + 5 * 34} width={X0(0) - X0(est.eApl_V)} height="12" class="soma" />
    </svg>
    <p class="leitura" aria-live="polite">{leituraDecomp}</p>
    <p class="rodape">Livro: E aplicado ≈ −2,54 V no início (Eq. 24-2, p. 553). Aqui o potencial de célula fica fixo; η(O₂) constante e a corrente caindo como e^(−kt) são simplificações nossas.</p>
    <p class="oculto" id={`${uid}-d`}>{descricao}</p>
  </section>
{:else}
  <section class="painel" data-area="redox" aria-label="Três modos de operar a eletrólise do cobre" aria-describedby={`${uid}-d`}>
    <div class="escolha" role="group" aria-label="Modo de operar a célula">
      {#each MODOS as m (m.id)}
        <button type="button" class="botao botao-secundario opcao" aria-pressed={operacao === m.id} onclick={() => (operacao = m.id)}>{m.rotulo}</button>
      {/each}
    </div>
    <div class="controles">
      <Passo rotulo="Tempo" valor={`${T[k]} min`} indice={k} total={T.length} aoMudar={(i) => (k = i)} />
      {#if operacao === 'catodo'}<Passo rotulo="E do cátodo" valor={`${sinal(SET[iSet])} V`} indice={iSet} total={SET.length} aoMudar={(i) => (iSet = i)} />{/if}
    </div>
    <GraficoSVG
      series={grafico.series}
      eixoX={{ rotulo: 'Tempo', unidade: 'min', min: 0, max: 40, casas: 0 }}
      eixoY={{ rotulo: grafico.rotulo, unidade: grafico.unidade, min: grafico.min, max: grafico.max, casas: 2 }}
      descricao={`${descricao} Modo atual: ${MODOS.find((m) => m.id === operacao)!.rotulo}.`}
      rotulosNosPontos={false}
      linhasY={grafico.linhas}
      altura={270}
      area="redox"
      fonte="Inst5, Seção 24A, p. 552–555; simplificações nossas"
      aoEscolherPonto={(_s, p) => { const j = Number(p.chave); if (Number.isFinite(j)) k = j; }}
    />
    <p class="leitura" aria-live="polite">{leituraControle}</p>
    <p class="rodape">Livro: com corrente constante a deposição termina com H₂ no cátodo (Fig. 24-2, p. 555); só o terceiro eletrodo (referência) permite fixar o potencial do cátodo (p. 555–556).</p>
    <p class="oculto" id={`${uid}-d`}>{descricao}</p>
  </section>
{/if}

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 40rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .controles { display: grid; gap: var(--espaco-2); }
  svg { display: block; width: 100%; height: auto; }
  .zero { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .pos { fill: var(--area); }
  .neg { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .soma { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .t.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 5.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
