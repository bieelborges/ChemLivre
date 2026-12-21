<script lang="ts">
  // ============================================================
  // PonteEsiMsMs.svelte — cena 5 do M21: da coluna líquida ao espectrômetro. Eletronebulização (ESI) faz íons intactos [M+H]⁺ a pressão atmosférica; um quadrupolo triplo
  //   isola um precursor (Q1), fragmenta por colisão (Q2) e lê os produtos (Q3) (Inst5, p. 454–455, Fig. 20-8 e 20-9; p. 470–472; Fund8, Recuadro 32.1, p. 992–993).
  //   Compostos A, B e C, seus tR, m/z e fragmentos são EXEMPLO NOSSO. TIC e XIC não constam do acervo: o texto diz "todos os íons" e "uma massa selecionada". Props: descricao.
  // ============================================================
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { DADOS, fmt, escala, marcas, picosDaCLEM, sinalDeTodosOsIons, sinalDaMassa, fragmentosDoPrecursor, mzDoIon, cargaMinimaParaQuadrupolo, cabeNoQuadrupolo } from '../../lib/instrumental-clae-ec';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const E = DADOS.esi;
  const ETAPAS = ['Gotas carregadas', 'Íons intactos', 'Q1 filtra uma massa', 'Q2 fragmenta, Q3 lê'];
  const BLOCOS = [{ id: 'col', nome: 'Coluna', ativo: [0] }, { id: 'esi', nome: 'ESI', ativo: [0, 1] }, { id: 'q1', nome: 'Q1', ativo: [2] }, { id: 'q2', nome: 'Q2', ativo: [3] }, { id: 'q3', nome: 'Q3', ativo: [3] }];

  let etapa = $state(0);
  let mzSel = $state(E.compostos[0].mz);
  const comp = $derived(E.compostos.find((c) => c.mz === mzSel)!);
  const frag = $derived(fragmentosDoPrecursor(mzSel));
  const picos = picosDaCLEM();

  const W = 330, H = 318, X0 = 30, X1 = 320;
  const BY = 20, BH = 34;
  const CY0 = 112, CY1 = 252;
  const T0 = 2.4, T1 = 5.8;
  const xs = escala(T0, T1, X0, X1);
  const grade = Array.from({ length: 171 }, (_, i) => T0 + ((T1 - T0) * i) / 170);
  const todos = grade.map((t) => sinalDeTodosOsIons(t));
  const unico = $derived(grade.map((t) => sinalDaMassa(mzSel, t)));
  const ymax = Math.max(...todos) * 1.1;
  const ys = escala(0, ymax, CY1, CY0);
  const cam = (v: number[]) => v.map((y, i) => `${i ? 'L' : 'M'}${xs(grade[i]).toFixed(1)} ${ys(y).toFixed(1)}`).join(' ');
  const ticksT = marcas(T0, T1, 4);
  const bx = escala(50, 270, X0, X1);
  const by = escala(0, 1.1, CY1, CY0);
  const tMzs = [60, 120, 180, 240];

  const zMin = cargaMinimaParaQuadrupolo(E.proteina_exemplo.M);
  const mz1 = mzDoIon(E.proteina_exemplo.M, 1), mzZ = mzDoIon(E.proteina_exemplo.M, zMin);

  const leitura = $derived(
    etapa === 0
      ? 'Etapa 1: a solução que sai da coluna passa por uma agulha com alta tensão (vários quilovolts), à pressão e temperatura ambientes. Forma-se uma névoa de gotículas carregadas; o gás secante evapora o solvente, as gotas encolhem, a carga se concentra e íons do analito saltam para o gás (Inst5, p. 454–455).'
      : etapa === 1
        ? `Etapa 2: os íons chegam intactos, quase sem fragmentação. No cromatograma de todos os íons, A (m/z ${E.compostos[0].mz}) e B (m/z ${E.compostos[1].mz}) formam um pico só; C sai depois. Uma proteína de ${E.proteina_exemplo.M} Da com 1 carga teria m/z ≈ ${fmt(mz1, 0)}, fora do quadrupolo (até ${E.limite_mz_quadrupolo}); com ${zMin} cargas, m/z ≈ ${fmt(mzZ, 0)} ${cabeNoQuadrupolo(mzZ) ? 'cabe' : 'não cabe'} (exemplo nosso).`
        : etapa === 2
          ? `Etapa 3: Q1 deixa passar só m/z ${mzSel} (composto ${comp.id}). O sinal dessa massa mostra o pico de ${comp.id} sozinho, mesmo ele quase coeluindo com outro (Fund8, p. 992). A curva tracejada é a de todos os íons.`
          : `Etapa 4: o precursor m/z ${mzSel} colide em Q2 (só radiofrequência, com gás) e quebra; Q3 mede os fragmentos: ${frag.map((f) => `m/z ${f.mz}`).join(' e ')}. O padrão de fragmentos é a impressão digital do composto (Inst5, p. 470–472; valores: exemplo nosso).`,
  );
</script>

<section class="painel" data-area="solidos" aria-label="Eletronebulização e MS/MS" aria-describedby={`${uid}-d`}>
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Blocos coluna, ESI, Q1, Q2 e Q3 com a etapa ${etapa + 1} destacada, e o gráfico dessa etapa. Toque num bloco para ir à etapa dele. ${leitura}`}>
      {#each BLOCOS as b, i (b.id)}
        {@const x = X0 + i * 58}
        {@const ativo = b.ativo.includes(etapa)}
        <rect {x} y={BY} width="50" height={BH} rx="5" class={ativo ? 'bloco ativo' : 'bloco'} />
        <text x={x + 25} y={BY + 21} text-anchor="middle" class={ativo ? 'rot forte' : 'rot'}>{b.nome}</text>
        {#if i < BLOCOS.length - 1}<path d={`M${x + 51} ${BY + 17} h6 m-3 -3 l3 3 l-3 3`} class="seta" />{/if}
      {/each}
      {#each BLOCOS as b, i (b.id)}
        <rect x={X0 + i * 58 - 2} y={BY - 4} width="54" height={BH + 8} class="toque" role="button" tabindex="0" aria-label={`${b.nome}: etapa ${b.ativo[b.ativo.length - 1] + 1}`} aria-pressed={b.ativo.includes(etapa)}
          onclick={() => (etapa = b.ativo[b.ativo.length - 1])} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); etapa = b.ativo[b.ativo.length - 1]; } }} />
      {/each}
      {#if etapa >= 2}
        {#each E.compostos as c, k (c.id)}
          <FichaSvg x={X1 - 128 + k * 64} y={76} w={60} h={22} rotulo={`m/z ${c.mz}`} fonte={10} ativa={mzSel === c.mz} aria={`Massa do precursor m/z ${c.mz}`} onescolher={() => (mzSel = c.mz)} />
        {/each}
      {/if}
      <text x={X0} y={BY + BH + 16} class="rot">ESI à pressão ambiente; Q1–Q3: quadrupolo triplo</text>

      {#if etapa === 0}
        <!-- agulha, cone de névoa e gotas que encolhem -->
        <rect x="28" y="140" width="62" height="12" rx="3" class="bloco" /><text x="28" y="130" class="rot">agulha, vários kV</text>
        <path d="M90 146 L190 108 L190 184 Z" class="cone" />
        {#each [[118, 138, 7], [128, 156, 6], [150, 130, 6], [158, 160, 5]] as [cx, cy, r] (`${cx}-${cy}`)}<circle {cx} {cy} {r} class="gota" /><text x={cx} y={cy + 3} text-anchor="middle" class="sinal">+</text>{/each}
        {#each [[205, 126, 3.5], [218, 142, 3.5], [230, 158, 3.5], [214, 170, 3.5]] as [cx, cy, r] (`${cx}-${cy}`)}<circle {cx} {cy} {r} class="gota" /><text x={cx} y={cy + 3} text-anchor="middle" class="sinal">+</text>{/each}
        <text x="104" y="104" class="rot">gotas grandes</text>
        <text x="196" y="104" class="rot">íons no gás</text>
        <path d="M232 146 h54 m-5 -4 l5 4 l-5 4" class="seta" /><text x="238" y="136" class="rot">ao Q1</text>
        <text x="30" y="214" class="rot">1. o solvente evapora e a gota encolhe</text>
        <text x="30" y="232" class="rot">2. a carga por volume da gota cresce</text>
        <text x="30" y="250" class="rot">3. íons [M+H]⁺ dessorvem, pouco fragmentados</text>
      {:else if etapa < 3}
        <line x1={X0} x2={X1} y1={CY1} y2={CY1} class="eixo" />
        {#each ticksT as v (v)}<text x={xs(v)} y={CY1 + 13} text-anchor="middle" class="rot">{v}</text>{/each}
        <text x={X1} y={CY1 + 27} text-anchor="end" class="rot">tempo (min)</text>
        {#if etapa === 1}
          <path d={`${cam(todos)} L${xs(T1)} ${CY1} L${xs(T0)} ${CY1} Z`} class="area" /><path d={cam(todos)} class="linha" />
          <text x={xs(3.03)} y={CY0 + 6} text-anchor="middle" class="rot forte">A + B</text>
          <text x={xs(5.0)} y={ys(sinalDeTodosOsIons(5.0)) - 6} text-anchor="middle" class="rot forte">C</text>
          <text x="4" y={CY0 - 10} class="rot">sinal de todos os íons</text>
        {:else}
          <path d={cam(todos)} class="tracejada" />
          <path d={`${cam(unico)} L${xs(T1)} ${CY1} L${xs(T0)} ${CY1} Z`} class="area" /><path d={cam(unico)} class="linha" />
          <text x={xs(picos.find((p) => p.mz === mzSel)!.tR)} y={ys(Math.max(...unico)) - 6} text-anchor="middle" class="rot forte">{comp.id}</text>
          <text x="4" y={CY0 - 10} class="rot">só m/z {mzSel} (tracejado: todos os íons)</text>
        {/if}
      {:else}
        <text x="4" y={CY0 - 10} class="rot">íons-produto de m/z {mzSel} (intensidade relativa)</text>
        <line x1={X0} x2={X1} y1={CY1} y2={CY1} class="eixo" />
        {#each tMzs as v (v)}<text x={bx(v)} y={CY1 + 13} text-anchor="middle" class="rot">{v}</text>{/each}
        <text x={X1} y={CY1 + 27} text-anchor="end" class="rot">m/z</text>
        <line x1={bx(mzSel)} x2={bx(mzSel)} y1={CY0} y2={CY1} class="tracejada" /><text x={bx(mzSel)} y={CY0 + 8} text-anchor="end" class="rot">precursor {mzSel}</text>
        {#each frag as f (f.mz)}
          <rect x={bx(f.mz) - 4} y={by(f.i)} width="8" height={CY1 - by(f.i)} class="barra" />
          <text x={bx(f.mz)} y={by(f.i) - 4} text-anchor="middle" class="rot forte">{f.mz}</text>
        {/each}
      {/if}
    </svg>
    <figcaption>Exemplo nosso: compostos A, B e C com m/z, tempos e fragmentos ilustrativos. No quadrupolo triplo, Q1 filtra, Q2 só colide e Q3 analisa.</figcaption>
  </figure>
  <p class="leitura" role="status">{leitura}</p>
  <p class="rodape">Inst5, p. 454–455 (ESI) e 470–472 (MS/MS); Fund8, Recuadro 32.1, p. 992–993. Siglas TIC/XIC: Chemistry LibreTexts. Massas moleculares reais de analgésicos (PubChem): paracetamol 151,16; AAS 180,16; cafeína 194,19; ibuprofeno 206,28 g/mol.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .bloco { fill: var(--fundo); stroke: var(--texto-secundario); stroke-width: 1.4; }
  .bloco.ativo { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.6; }
  .seta { stroke: var(--texto); stroke-width: 1.6; fill: none; stroke-linecap: round; }
  .cone { fill: var(--area-suave); stroke: var(--texto-secundario); stroke-width: 1.2; opacity: 0.8; }
  .gota { fill: var(--fundo); stroke: var(--texto); stroke-width: 1.4; }
  .sinal { font-size: 9px; fill: var(--texto); font-weight: 700; }
  .area { fill: var(--area-suave); opacity: 0.85; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.2; stroke-linejoin: round; }
  .tracejada { fill: none; stroke: var(--texto); stroke-width: 1.6; stroke-dasharray: 5 3; }
  .barra { fill: var(--area); stroke: var(--texto); stroke-width: 1; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 10em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
</style>
