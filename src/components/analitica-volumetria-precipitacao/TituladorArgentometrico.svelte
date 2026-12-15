<script lang="ts">
  // ============================================================
  // TituladorArgentometrico.svelte — âncora e cena 1 do módulo 6 da Analítica (argentometria).
  // Titulação de 50,00 mL de Cl⁻, Br⁻, I⁻ ou da mistura I⁻ + Cl⁻ com AgNO₃ (Skoog et al., 8ª ed., Cap. 13, Ex. 13.10 e Tab. 13.2, p. 358; Fig. 13.4–13.6, p. 359–361).
  // O aluno escolhe analito, concentração (a razão titulante/amostra é a do livro, 2:1), método de ponto final e a vista (pAg, 1ª ou 2ª derivada)
  // e percorre o volume de titulante: o frasco mostra o que se vê. No Volhard a curva é a do Ag⁺ em excesso titulado com SCN⁻ (p. 364–366).
  // Química: src/lib/analitica-volumetria-precipitacao.ts (balanço de massa exato; atividade desprezada, como no livro).
  // O mecanismo de cada viragem (cromato, dupla camada, FeSCN²⁺) fica nas cenas 3, 4 e 5. Cromato de 2,5e-3 M e Fe³⁺ 0,01 M: exemplos (p. 363 e 365).
  // Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import {
    MISTURA, MOHR, sal, curvaArgentometrica, curvaMisturaDoisHaletos, curvaVolhard, pAgEmVolume, volumesDeLeitura, leituraLocal, erroMetodoMohr,
    excessoVolhardMl, estadoDoFrasco, fmt, cientifico, type MetodoId,
  } from '../../lib/analitica-volumetria-precipitacao';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPAg from './CurvaPAg.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  type Analito = 'Cl' | 'Br' | 'I' | 'ICl';
  type Vista = 'pAg' | 'd1' | 'd2';
  const ANALITOS: { id: Analito; rotulo: string; sal: string }[] = [
    { id: 'Cl', rotulo: 'Cl⁻', sal: 'AgCl' },
    { id: 'Br', rotulo: 'Br⁻', sal: 'AgBr' },
    { id: 'I', rotulo: 'I⁻', sal: 'AgI' },
    { id: 'ICl', rotulo: 'I⁻ + Cl⁻', sal: 'AgCl' },
  ];
  const METODOS_BTN: { id: MetodoId; rotulo: string }[] = [
    { id: 'mohr', rotulo: 'Mohr' },
    { id: 'fajans', rotulo: 'Fajans' },
    { id: 'volhard', rotulo: 'Volhard' },
  ];
  const VISTAS: { id: Vista; rotulo: string; eixo: string }[] = [
    { id: 'pAg', rotulo: 'pAg', eixo: 'pAg' },
    { id: 'd1', rotulo: '1ª derivada', eixo: 'dpAg/dV (1/mL)' },
    { id: 'd2', rotulo: '2ª derivada', eixo: 'd²pAg/dV² (1/mL²)' },
  ];
  const NIVEIS = [0.05, 0.01, 0.005];
  const V0 = 50;

  let analito = $state<Analito>('Cl');
  let metodo = $state<MetodoId>('mohr');
  let vista = $state<Vista>('pAg');
  let iConc = $state(0);
  let iV = $state(0);

  const c = $derived(NIVEIS[iConc]);
  const cAg = $derived(2 * c); // razão titulante/amostra do livro (0,1000 / 0,0500)
  const mistura = $derived(analito === 'ICl');
  const volhard = $derived(metodo === 'volhard');
  const infoAnalito = $derived(ANALITOS.find((a) => a.id === analito) ?? ANALITOS[0]);
  const salUltimo = $derived(sal(volhard ? 'AgSCN' : infoAnalito.sal));

  // Função pAg(v) e curva da situação escolhida
  const analitosModelo = $derived(
    mistura
      ? [{ c, ksp: sal('AgI').ksp }, { c: (MISTURA.cCl / MISTURA.cI) * c, ksp: sal('AgCl').ksp }]
      : [{ c, ksp: sal(infoAnalito.sal).ksp }]
  );
  const f = $derived(
    volhard
      ? (v: number) => -Math.log10(sal('AgSCN').ksp) - pAgEmVolume([{ c: c / 2, ksp: sal('AgSCN').ksp }], V0, cAg, v)
      : (v: number) => pAgEmVolume(analitosModelo, V0, cAg, v)
  );
  const curva = $derived(
    volhard
      ? curvaVolhard(c / 2, V0, cAg, sal('AgSCN').ksp)
      : mistura
        ? curvaMisturaDoisHaletos(c, sal('AgI').ksp, (MISTURA.cCl / MISTURA.cI) * c, sal('AgCl').ksp, V0, cAg)
        : curvaArgentometrica(c, V0, cAg, sal(infoAnalito.sal).ksp)
  );
  const veqs = $derived('vEq2' in curva ? [curva.vEq1, curva.vEq2] : [curva.vEq]);
  const vEqFinal = $derived(veqs[veqs.length - 1]);
  const vMax = $derived(mistura && !volhard ? 1.25 * vEqFinal : 1.6 * vEqFinal);
  const volumes = $derived(volumesDeLeitura(veqs, vMax));
  const vIdx = $derived(Math.min(iV, volumes.length - 1));
  const v = $derived(volumes[vIdx]);
  const L = $derived(leituraLocal(f, v));

  // Volume em que o indicador avisa (exemplos nossos: p. 363 e 365 só dão a ideia)
  const vViragem = $derived.by(() => {
    const vt = V0 + vEqFinal;
    if (metodo === 'mohr') {
      const e = erroMetodoMohr(MOHR.cromato_exemplo_nosso_M, salUltimo.ksp, sal('Ag2CrO4').ksp, vt, { cAg });
      return vEqFinal + (e.excessoMl ?? 0);
    }
    if (metodo === 'volhard') return vEqFinal + excessoVolhardMl(0.01, vt, cAg);
    return vEqFinal;
  });
  const frasco = $derived(estadoDoFrasco(metodo, volhard ? 'AgSCN' : infoAnalito.sal, v, vEqFinal, vViragem));

  const serie = $derived.by(() => {
    const pts = vista === 'pAg' ? curva.pontos.map((p) => ({ x: p.v, y: p.pAg })) : (vista === 'd1' ? curva.derivada1 : curva.derivada2).map((p) => ({ x: p.v, y: p.valor }));
    const ym = vista === 'pAg' ? L.y : vista === 'd1' ? L.d1 : L.d2;
    return [{ id: 'curva', rotulo: VISTAS.find((x) => x.id === vista)?.rotulo ?? '', pontos: pts, marca: { x: v, y: ym } }];
  });

  const leitura = $derived.by(() => {
    const ag = 10 ** -L.y;
    const posicao = volhard ? `${fmt(v, 2)} mL de KSCN` : `${fmt(v, 2)} mL de AgNO₃`;
    let pt = '';
    for (let i = 0; i < veqs.length; i++) {
      if (Math.abs(v - veqs[i]) < veqs[i] * 1e-6) {
        const meio = volhard || !mistura || i === 1;
        pt = ` Ponto de equivalência${veqs.length > 1 ? ` ${i + 1}` : ''}${meio ? ' (pAg = ½ pKps)' : ' (o AgI terminou e o AgCl começa)'}.`;
      }
    }
    const nota =
      metodo === 'mohr' && analito === 'I' ? ' O livro lista Cl⁻, Br⁻ e CN⁻ para o Mohr (p. 363), não o I⁻.' : '';
    return (
      `${posicao}: pAg = ${fmt(L.y, 2)} ([Ag⁺] = ${cientifico(ag, 2)} M).${pt} ` +
      `No frasco: líquido ${frasco.liquido}; sólido: ${frasco.solido}. ${frasco.sinal}.${nota}`
    );
  });

  const nomeVolume = $derived(volhard ? 'Volume de KSCN' : 'Volume de AgNO₃');
  const descCurva = $derived(
    `${descricao} Agora: ${leitura}`
  );

  function pular(alvo: 'pe' | 'fim') {
    const alvoV = alvo === 'pe' ? veqs[0] : vViragem;
    let melhor = 0;
    volumes.forEach((x, i) => { if (Math.abs(x - alvoV) < Math.abs(volumes[melhor] - alvoV)) melhor = i; });
    iV = melhor;
  }
  // ao trocar situação, volta ao começo da curva
  function reiniciar() { iV = 0; }
  const escolher = (fn: () => void) => () => { fn(); reiniciar(); };
</script>

<section class="tit" data-area="solidos" aria-label="Titulador argentométrico">
  <div class="faixa">
    <div class="botoes" role="group" aria-label="Analito titulado">
      {#each ANALITOS as a (a.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={analito === a.id} onclick={escolher(() => (analito = a.id))}>{a.rotulo}</button>
      {/each}
    </div>
    <div class="botoes" role="group" aria-label="Método de ponto final">
      {#each METODOS_BTN as m (m.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={metodo === m.id} onclick={escolher(() => (metodo = m.id))}>{m.rotulo}</button>
      {/each}
    </div>
    <div class="botoes" role="group" aria-label="Vista do gráfico">
      {#each VISTAS as x (x.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={vista === x.id} onclick={() => (vista = x.id)}>{x.rotulo}</button>
      {/each}
    </div>
  </div>

  <div class="controles">
    <Passo rotulo="Concentração do analito" valor={`${fmt(c, c < 0.01 ? 4 : 3)} M`} indice={iConc} total={NIVEIS.length} aoMudar={(i) => { iConc = i; reiniciar(); }} />
    <Passo rotulo={nomeVolume} valor={`${fmt(v, 2)} mL`} indice={vIdx} total={volumes.length} aoMudar={(i) => (iV = i)} />
    <div class="botoes" role="group" aria-label="Atalhos de volume">
      <button type="button" class="botao botao-secundario" onclick={() => pular('pe')}>Ir ao ponto de equivalência</button>
      <button type="button" class="botao botao-secundario" onclick={() => pular('fim')}>Ir ao ponto final</button>
    </div>
  </div>

  <div class="duas">
    <CurvaPAg
      series={serie}
      xMax={vMax}
      {veqs}
      yRotuloEixo={VISTAS.find((x) => x.id === vista)?.eixo ?? ''}
      xRotuloEixo={volhard ? 'volume de KSCN (mL)' : 'volume de AgNO₃ (mL)'}
      linhaZero={vista !== 'pAg'}
      casasY={vista === 'pAg' ? 0 : vista === 'd1' ? 0 : 0}
      descricao={descCurva}
    />

    <figure class="frasco">
      <svg viewBox="0 0 220 190" width="100%" role="img" aria-label={`Frasco: líquido ${frasco.liquido}; sólido ${frasco.solido}. ${frasco.sinal}.`}>
        <path d="M 40 20 L 40 160 Q 40 172 52 172 L 168 172 Q 180 172 180 160 L 180 20" class="vidro" />
        <rect x="41" y="52" width="138" height="119" class={`liquido ${metodo} ${frasco.viragem ? 'virou' : ''}`} />
        <path d="M 41 52 L 179 52" class="nivel" />
        <path d="M 41 150 Q 110 138 179 150 L 179 170 Q 179 171 168 171 L 52 171 Q 41 171 41 160 Z" class={`solido ${sal(volhard ? 'AgSCN' : infoAnalito.sal).cor === 'amarelo' ? 'amarelo' : 'branco'} ${metodo === 'fajans' && frasco.viragem ? 'rosa' : ''}`} />
        {#if metodo === 'mohr' && frasco.viragem}
          {#each [0, 1, 2, 3, 4, 5] as k (k)}
            <rect x={60 + k * 20} y={156 + (k % 2) * 5} width="9" height="9" class="tijolo" />
          {/each}
        {/if}
        {#if metodo === 'volhard' && frasco.viragem}
          <text x="110" y="100" text-anchor="middle" class="rot-frasco">FeSCN²⁺</text>
        {/if}
        <text x="110" y="14" text-anchor="middle" class="rot-frasco">{metodo === 'mohr' ? 'Mohr' : metodo === 'fajans' ? 'Fajans' : 'Volhard'}</text>
      </svg>
      <figcaption class="legenda-frasco">
        <strong>{frasco.viragem ? 'Ponto final.' : 'Ainda não.'}</strong>
        {frasco.sinal}.
      </figcaption>
    </figure>
  </div>

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">
    Kps do Apêndice 2 do Skoog (p. A-7 e A-8); atividade desprezada, como no livro. Cromato de 2,5 × 10⁻³ M e Fe³⁺ de 0,01 M são exemplos nossos (o livro só diz "concentrações menores", p. 363, e "cerca de 0,01 M", p. 365).
  </p>
</section>

<style>
  .tit { display: grid; gap: var(--espaco-3); min-width: 0; }
  .faixa { display: flex; flex-wrap: wrap; gap: var(--espaco-3); }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .duas { display: grid; gap: var(--espaco-3); grid-template-columns: minmax(0, 1fr); align-items: start; }
  @media (min-width: 760px) { .duas { grid-template-columns: minmax(0, 1fr) 15rem; } }
  .frasco { margin: 0; display: grid; gap: var(--espaco-2); }
  .vidro { fill: none; stroke: var(--texto-secundario); stroke-width: 2; }
  .liquido { fill: var(--superficie); }
  .liquido.mohr { fill: var(--aviso-suave); }
  .liquido.fajans { fill: var(--acidos-suave); }
  .liquido.volhard.virou { fill: var(--erro-suave); }
  .nivel { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .solido { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .solido.branco { fill: var(--superficie); }
  .solido.amarelo { fill: var(--solidos-suave); stroke: var(--solidos); }
  .solido.rosa { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2; stroke-dasharray: 4 2; }
  .tijolo { fill: var(--erro); stroke: var(--texto); stroke-width: 1; }
  .rot-frasco { font-size: 12px; fill: var(--texto); font-weight: 700; }
  .legenda-frasco, .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 5.5em; color: var(--texto); }
  .rodape { color: var(--texto-secundario); }
</style>
