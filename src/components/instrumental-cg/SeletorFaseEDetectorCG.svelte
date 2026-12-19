<script lang="ts">
  // ============================================================
  // SeletorFaseEDetectorCG.svelte — cena 5 do M20: a mesma injeção (ar úmido, metano, hexano e clorofórmio) vista por três detectores (TCD, FID e ECD).
  //   Respostas: Inst5, p. 624–626 (FID: carbonos reduzidos, cego a H₂O, CO₂, SO₂ e NOₓ; TCD: resposta geral; ECD: halogenados, sem resposta a hidrocarbonetos);
  //   limites: Fund8, Tab. 31.1, p. 964 (unidades diferentes; não se comparam). O que o livro não diz aparece como "não citado" (?), nunca como sim ou não.
  //   A ORDEM dos picos é esquemática (exemplo nosso): não prevê tempos. A parte da fase estacionária deste par fica em ColunaCapilarCG (cena 4).
  // Interação: três botões de detector e cinco de analito (lê o porquê). Sem formulário. Props: descricao.
  // ============================================================
  import { DADOS, detector, respostaDoDetector, type IdDetector, type EstadoResposta } from '../../lib/instrumental-cg';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const DETS: { id: IdDetector; curto: string }[] = [{ id: 'tcd', curto: 'TCD' }, { id: 'fid', curto: 'FID' }, { id: 'ecd', curto: 'ECD' }];
  const ANALITOS = DADOS.detectores.analitos;
  const CURTO: Record<string, string> = { ar: 'ar', agua: 'água', metano: 'metano', hexano: 'hexano', cloroformio: 'CHCl₃' };
  const SIMBOLO: Record<EstadoResposta, string> = { sim: '✓ pico', fraco: '~ pico baixo', nao: '✗ sem pico', 'nao-citado': '? não citado' };
  const ALTURA: Record<EstadoResposta, number> = { sim: 1, fraco: 0.32, nao: 0, 'nao-citado': 0 };
  const GAS: Record<IdDetector, string> = {
    tcd: 'Pede hélio ou hidrogênio como gás de arraste (condutividade 6 a 10 vezes a dos orgânicos); não destrói a amostra.',
    fid: 'Queima o efluente numa chama de hidrogênio e ar; destrói a amostra.',
    ecd: 'Usa em geral nitrogênio como gás de arraste, ionizado por um emissor de níquel-63; não altera a amostra de modo significativo.',
  };
  let id = $state<IdDetector>('tcd');
  let sel = $state('ar');
  const det = $derived(detector(id));
  const respostas = $derived(ANALITOS.map((a) => ({ ...a, ...respostaDoDetector(id, a.id) })));
  const atual = $derived(respostas.find((r) => r.id === sel)!);
  const visiveis = $derived(respostas.filter((r) => r.estado === 'sim' || r.estado === 'fraco'));

  const W = 330, H = 190, X0 = 20, X1 = 316, Y0 = 20, Y1 = 118;
  const cx = (i: number) => X0 + 28 + i * ((X1 - X0 - 56) / (ANALITOS.length - 1));
  const pico = (i: number, h: number) => { const x = cx(i), a = h * (Y1 - Y0), l = 13; return `M${x - 3 * l} ${Y1} C${x - l} ${Y1} ${x - l} ${Y1 - a} ${x} ${Y1 - a} C${x + l} ${Y1 - a} ${x + l} ${Y1} ${x + 3 * l} ${Y1}`; };
  const leitura = $derived(
    `${det.nome}: ${visiveis.length === 0 ? 'nenhum pico' : `aparece${visiveis.length > 1 ? 'm' : ''} ${visiveis.map((v) => CURTO[v.id]).join(', ')}`}. ${GAS[id]} ` +
      `${atual.nome}: ${SIMBOLO[atual.estado].slice(2)}. ${atual.porque}`,
  );
</script>

<section class="painel" data-area="solidos" aria-label="Detectores do cromatógrafo a gás" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Detector">
    {#each DETS as d (d.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={id === d.id} onclick={() => (id = d.id)}>{d.curto}</button>
    {/each}
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Cromatograma esquemático da injeção de ar úmido com metano, hexano e clorofórmio, visto pelo detector ${det.nome}. ${leitura}`}>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} class="eixo" />
      {#each respostas as r, i (r.id)}
        {#if r.estado === 'sim' || r.estado === 'fraco'}
          <path d={pico(i, ALTURA[r.estado])} class={r.estado === 'fraco' ? 'pico fraco' : 'pico'} />
        {:else}
          <line x1={cx(i) - 20} x2={cx(i) + 20} y1={Y1 - 3} y2={Y1 - 3} class="vazio" />
          <text x={cx(i)} y={Y1 - 14} text-anchor="middle" class="rot grande">{r.estado === 'nao' ? '✗' : '?'}</text>
        {/if}
        <text x={cx(i)} y={Y1 + 16} text-anchor="middle" class={sel === r.id ? 'rot forte' : 'rot'}>{CURTO[r.id]}</text>
      {/each}
      <text x={X1} y={Y1 + 34} text-anchor="end" class="rot">posição dos picos esquemática, sem escala de tempo</text>
      <text x="4" y={Y0 - 4} class="rot">sinal do detector</text>
    </svg>
  </figure>
  <div class="grupo" role="group" aria-label="Substância que você quer ler">
    {#each respostas as r (r.id)}
      <button type="button" class="botao botao-secundario opcao analito" aria-pressed={sel === r.id} onclick={() => (sel = r.id)}>
        <span class="nome">{CURTO[r.id]}</span><span class="estado">{SIMBOLO[r.estado]}</span>
      </button>
    {/each}
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">{det.resumo} Faixa linear {det.faixa_linear}; limite de detecção {det.limite_deteccao}. Os limites têm unidades diferentes e não se comparam. Fontes: Inst5, p. 624–626; Fund8, Tab. 31.1, p. 964.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: grid; grid-template-columns: repeat(auto-fit, minmax(5.5rem, 1fr)); gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); min-width: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .analito { display: grid; gap: 2px; justify-items: center; padding: var(--espaco-1) var(--espaco-2); }
  .analito .estado { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); font-weight: 400; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .pico { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.4; }
  .pico.fraco { stroke-dasharray: 4 3; }
  .vazio { stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 3 3; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .rot.grande { font-size: 15px; font-weight: 700; }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
