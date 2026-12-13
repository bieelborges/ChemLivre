<script lang="ts">
  // ============================================================
  // TransferenciaDeCarga.svelte — cena "LMCT × MLCT × d–d" num esquema qualitativo de orbitais
  // (inspirado nas Figuras 11.15 e 11.16 do Miessler, p. 421–422, redesenhado; sem escala de energia).
  //
  // Três colunas: orbitais σ dos ligantes (cheios, embaixo), t2g e eg do metal (no meio) e π* vazios de um ligante
  // aceitador (em cima). O aluno escolhe o tipo de transição e vê a seta, o que acontece com o estado de oxidação
  // formal do metal e a intensidade típica. Os exemplos do livro (IrBr₆²⁻/³⁻, MnO₄⁻, [Ru(bpy)₃]²⁺) mudam a ocupação
  // e mostram por que o IrBr₆³⁻ (t2g cheio) perde a banda de 600 nm.
  // Dados: DADOS.transferencia_de_carga e regras_de_selecao em src/lib/espectroscopia-e-magnetismo.ts.
  //
  // Teclado: tudo por botões (aria-pressed). Props: descricao (obrigatório).
  // ============================================================
  import { DADOS } from '../../lib/espectroscopia-e-magnetismo';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  type Modo = 'dd' | 'LMCT' | 'MLCT';
  const TC = DADOS.transferencia_de_carga;
  const faixa = (id: string) => DADOS.regras_de_selecao.faixas_epsilon.find((f) => f.id === id)!;

  interface Exemplo {
    id: string;
    nome: string;
    /** elétrons d (em t2g primeiro: complexos de spin baixo, como os do livro) */
    d: number;
    modo: Modo;
    /** para LMCT: aonde o elétron pode chegar */
    destinos: ('t2g' | 'eg')[];
    nota: string;
  }
  const item = (id: string) => TC.itens.find((i) => i.id === id)!;
  const EXEMPLOS: Exemplo[] = [
    { id: 'IrBr6_2', nome: '[IrBr₆]²⁻', d: 5, modo: 'LMCT', destinos: ['t2g', 'eg'], nota: `${item('IrBr6_2').atribuicao} (p. ${item('IrBr6_2').pagina}).` },
    { id: 'IrBr6_3', nome: '[IrBr₆]³⁻', d: 6, modo: 'LMCT', destinos: ['eg'], nota: `${item('IrBr6_3').atribuicao} (p. ${item('IrBr6_3').pagina}).` },
    { id: 'MnO4', nome: 'MnO₄⁻', d: 0, modo: 'LMCT', destinos: ['t2g', 'eg'], nota: `MnO₄⁻ é tetraédrico (o esquema octaédrico aqui é só a ideia): ${item('MnO4').atribuicao} (p. ${item('MnO4').pagina}).` },
    { id: 'Ru_bpy_3', nome: '[Ru(bpy)₃]²⁺', d: 6, modo: 'MLCT', destinos: [], nota: `${item('Ru_bpy_3').atribuicao} (p. ${item('Ru_bpy_3').pagina}).` },
  ];

  let modo = $state<Modo>('LMCT');
  let exId = $state<string | null>(null);
  const ex = $derived(exId ? EXEMPLOS.find((e) => e.id === exId)! : null);
  const d = $derived(ex ? ex.d : 6);
  const t2g = $derived(Math.min(d, 6));
  const eg = $derived(Math.max(0, d - 6));

  function escolherModo(m: Modo) {
    modo = m;
    if (ex && ex.modo !== m) exId = null;
  }
  function escolherExemplo(e: Exemplo) {
    exId = exId === e.id ? null : e.id;
    if (exId) modo = e.modo;
  }

  // destinos possíveis no modo atual (respeita a ocupação: t2g cheio não recebe elétron)
  const setas = $derived.by(() => {
    if (modo === 'dd') return t2g > 0 && eg < 4 ? [{ de: 't2g', para: 'eg' }] : [];
    if (modo === 'MLCT') return t2g > 0 ? [{ de: 't2g', para: 'pi' }] : [];
    const alvo = ex ? ex.destinos : (['t2g', 'eg'] as const);
    return alvo.filter((a) => (a === 't2g' ? t2g < 6 : eg < 4)).map((a) => ({ de: 'sigma', para: a }));
  });

  const CONSEQ: Record<Modo, string> = {
    dd: 'O elétron fica no metal: o estado de oxidação não muda. Proibida por Laporte em Oh: banda fraca.',
    LMCT: `Do ligante para o metal: ${TC.regras.LMCT}.`,
    MLCT: `Do metal para o ligante: ${TC.regras.MLCT}. Ligantes típicos: ${TC.ligantes_MLCT.join(', ')}.`,
  };
  const epsTxt = (id: string) => {
    const f = faixa(id);
    return f.epsilon[0] === null ? `< ${f.epsilon[1]}` : `${f.epsilon[0].toLocaleString('pt-BR')}–${f.epsilon[1]!.toLocaleString('pt-BR')}`;
  };

  // ---------- geometria fixa do esquema ----------
  let largura = $state(0);
  const W = $derived(Math.max(300, largura));
  const H = 280;
  const col = $derived(W / 3);
  const Y = { pi: 50, eg: 120, t2g: 175, sigma: 240 };
  const xCol = (c: 'sigma' | 'pi' | 't2g' | 'eg') => (c === 'sigma' ? col * 0.5 : c === 'pi' ? col * 2.5 : col * 1.5);
  const NIVEL = $derived(Math.min(110, col * 0.7));
</script>

<section class="tc cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="grupo" role="group" aria-label="Tipo de transição">
    {#each [['dd', 'd–d'], ['LMCT', 'LMCT (ligante → metal)'], ['MLCT', 'MLCT (metal → ligante)']] as [m, r]}
      <button type="button" class="pilula" aria-pressed={modo === m} onclick={() => escolherModo(m as Modo)}>{r}</button>
    {/each}
  </div>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Esquema de orbitais: ${modo}; metal com ${d} elétrons d (t2g ${t2g}, eg ${eg}); ${setas.length ? setas.map((s) => `${s.de} para ${s.para}`).join(' e ') : 'nenhuma transição possível com esta ocupação'}`}>
        <text class="col-txt" x={xCol('sigma')} y={18} text-anchor="middle">ligantes (σ)</text>
        <text class="col-txt" x={xCol('t2g')} y={18} text-anchor="middle">metal (d)</text>
        <text class="col-txt" x={xCol('pi')} y={18} text-anchor="middle">ligante (π*)</text>

        <!-- níveis -->
        <line class="nivel" x1={xCol('pi') - NIVEL / 2} x2={xCol('pi') + NIVEL / 2} y1={Y.pi} y2={Y.pi} />
        <text class="niv-txt" x={xCol('pi')} y={Y.pi + 18} text-anchor="middle">π* vazio</text>
        <line class="nivel" x1={xCol('eg') - NIVEL / 2} x2={xCol('eg') + NIVEL / 2} y1={Y.eg} y2={Y.eg} />
        <text class="niv-txt" x={xCol('eg') + NIVEL / 2 + 6} y={Y.eg + 4}>eg ({eg})</text>
        <line class="nivel" x1={xCol('t2g') - NIVEL / 2} x2={xCol('t2g') + NIVEL / 2} y1={Y.t2g} y2={Y.t2g} />
        <text class="niv-txt" x={xCol('t2g') + NIVEL / 2 + 6} y={Y.t2g + 4}>t2g ({t2g})</text>
        <line class="nivel cheio" x1={xCol('sigma') - NIVEL / 2} x2={xCol('sigma') + NIVEL / 2} y1={Y.sigma} y2={Y.sigma} />
        <text class="niv-txt" x={xCol('sigma')} y={Y.sigma + 18} text-anchor="middle">σ cheio</text>

        <!-- elétrons como pontos sobre os níveis do metal -->
        {#each Array(t2g) as _, i}
          <circle class="eletron" cx={xCol('t2g') - NIVEL / 2 + 10 + i * ((NIVEL - 20) / 5)} cy={Y.t2g - 7} r="4" />
        {/each}
        {#each Array(eg) as _, i}
          <circle class="eletron" cx={xCol('eg') - NIVEL / 2 + 14 + i * ((NIVEL - 28) / 3)} cy={Y.eg - 7} r="4" />
        {/each}
        {#each Array(6) as _, i}
          <circle class="eletron" cx={xCol('sigma') - NIVEL / 2 + 10 + i * ((NIVEL - 20) / 5)} cy={Y.sigma - 7} r="4" />
        {/each}

        <!-- setas -->
        {#each setas as s}
          {@const x1 = s.de === 'sigma' ? xCol('sigma') + NIVEL / 2 : xCol('t2g') + (s.para === 'eg' ? 0 : NIVEL / 2)}
          {@const y1 = Y[s.de as 'sigma' | 't2g'] - 10}
          {@const x2 = s.para === 'pi' ? xCol('pi') - NIVEL / 2 : xCol('t2g') - NIVEL / 2 + (s.para === 'eg' && s.de === 't2g' ? NIVEL / 2 : 0)}
          {@const y2 = Y[s.para as 'pi' | 'eg' | 't2g'] + 6}
          <line class="seta" x1={x1} y1={y1} x2={x2} y2={y2} marker-end="url(#ponta-tc)" />
        {/each}
        {#if setas.length === 0}
          <text class="aviso-txt" x={W / 2} y={H - 8} text-anchor="middle">Nenhum destino livre com esta ocupação.</text>
        {/if}
        <defs>
          <marker id="ponta-tc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" class="ponta" />
          </marker>
        </defs>
      </svg>
    {/if}
  </div>

  <p class="leitura" aria-live="polite">
    {CONSEQ[modo]} ε típico {modo === 'dd' ? epsTxt('dd_centrossimetrico') : epsTxt('transferencia_de_carga')} L mol⁻¹ cm⁻¹.
    {#if ex}<br /><span class="sec">{ex.nota}</span>{/if}
  </p>

  <div class="grupo" role="group" aria-label="Exemplos do livro">
    {#each EXEMPLOS as e}
      <button type="button" class="pilula exemplo" aria-pressed={exId === e.id} onclick={() => escolherExemplo(e)}>{e.nome}</button>
    {/each}
  </div>
  <p class="sec">Esquema qualitativo, sem escala de energia. Miessler, Seção 11.3.7 (p. 421–423); ε: Housecroft, Tab. 20.4 (p. 571).</p>
</section>

<style>
  .tc {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .pilula.exemplo {
    min-width: 8rem;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border: 2px solid var(--area);
    font-weight: 700;
  }
  .pilula:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
  }
  .col-txt {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .niv-txt,
  .aviso-txt {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .nivel {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .nivel.cheio {
    stroke: var(--area);
  }
  .eletron {
    fill: var(--texto);
  }
  .seta {
    stroke: var(--destaque);
    stroke-width: 2.5;
  }
  .ponta {
    fill: var(--destaque);
  }
  .leitura {
    margin: 0;
    min-height: 4.5rem;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
</style>
