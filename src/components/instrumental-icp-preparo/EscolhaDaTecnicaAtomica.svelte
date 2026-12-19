<script lang="ts">
  // ============================================================
  // EscolhaDaTecnicaAtomica.svelte — cena 6 do M18: limite de detecção de cada técnica atômica para seis elementos (Fund8, Tab. 28.4, p. 877,
  //   ng/mL) e o perfil de cada técnica (Inst5, p. 232–233; Fund8, p. 868, 877, 884). O contrato pedia a faixa de trabalho da Fig. 11-14: não
  //   conferida; usamos só o limite de detecção da tabela.
  // Interação: botões de elemento e um passo de técnica. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, ld, melhoresTecnicas, razaoDeLD, type TecnicaId } from '../../lib/instrumental-icp-preparo';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const L = DADOS.limites_tab_28_4;
  const TEC = L.tecnicas;
  let ie = $state(0);
  let it = $state(4); // ICP-MS
  const el = $derived(L.itens[ie]);
  const tec = $derived(TEC[it]);
  const melhores = $derived(melhoresTecnicas(el.id));
  const perfil = $derived(L.perfis.find((p) => p.id === tec.id));

  const W = 330, H = 236, X0 = 108, X1 = 312, YT = 26, DY = 34, YA = 204;
  const LMIN = -4.5, LMAX = 2.8;
  const xs = escala(LMIN, LMAX, X0, X1);
  const px = (v: number) => xs(Math.log10(v));
  const TICKS = [{ e: -4, t: '10⁻⁴' }, { e: -2, t: '10⁻²' }, { e: 0, t: '1' }, { e: 2, t: '10²' }];
  const num = (v: number) => String(v).replace('.', ',');
  const nomes = $derived(melhores.map((m) => TEC.find((t) => t.id === m)!.nome).join(' e '));
  const vsFaas = $derived(razaoDeLD(el.id, 'faas', tec.id as TecnicaId));
  const leitura = $derived(
    `${el.elemento}: menor limite de detecção, ${num(ld(el.id, melhores[0]))} ng/mL, em ${nomes}. ${tec.nome}: ${num(ld(el.id, tec.id as TecnicaId))} ng/mL` +
      (tec.id === 'faas' ? '.' : vsFaas >= 1 ? `, ${vsFaas >= 10 ? fmt(vsFaas, 0) : fmt(vsFaas, 1)} vezes menor que o da AA de chama.` : `, ${fmt(1 / vsFaas, 1)} vezes maior que o da AA de chama.`),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Escolha da técnica atômica pelo limite de detecção" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Elemento">
    {#each L.itens as e, i (e.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={i === ie} onclick={() => (ie = i)}>{e.elemento}</button>
    {/each}
  </div>
  <Passo rotulo="Técnica" valor={tec.nome} indice={it} total={TEC.length} aoMudar={(k) => (it = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Limite de detecção do ${el.elemento} em ng/mL, escala logarítmica, por técnica. ${TEC.map((t) => `${t.nome}: ${num(ld(el.id, t.id as TecnicaId))}`).join('; ')}. Menor limite: ${nomes}. Quanto mais à esquerda, melhor.`}>
      <line x1={X0} x2={X1} y1={YA} y2={YA} class="eixo" />
      {#each TICKS as t (t.e)}<line x1={xs(t.e)} x2={xs(t.e)} y1={YT - 12} y2={YA} class="grade" /><text x={xs(t.e)} y={YA + 16} text-anchor="middle" class="rot">{t.t}</text>{/each}
      <text x={X1} y={H - 4} text-anchor="end" class="rot">limite de detecção (ng/mL): menor é melhor</text>
      {#each TEC as t, i (t.id)}
        {@const v = ld(el.id, t.id as TecnicaId)}
        {@const y = YT + i * DY}
        <text x={X0 - 8} y={y + 4} text-anchor="end" class={i === it ? 'rot forte' : 'rot'}>{t.nome}</text>
        <line x1={X0} x2={px(v)} y1={y} y2={y} class={i === it ? 'haste ativa' : 'haste'} />
        {#if melhores.includes(t.id as TecnicaId)}
          <rect x={px(v) - 6} y={y - 6} width="12" height="12" class="ponto melhor" />
        {:else}
          <circle cx={px(v)} cy={y} r="5" class="ponto" />
        {/if}
        <text x={Math.min(px(v) + 10, X1 - 2)} y={y - 8} text-anchor={px(v) + 10 > X1 - 40 ? 'end' : 'start'} class="rot">{num(v)}</text>
      {/each}
    </svg>
    <figcaption>Quadrado: o menor limite do elemento (pode haver empate). Círculo: as demais. A haste grossa é a técnica escolhida no passo.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  {#if perfil}<p class="perfil"><strong>{tec.nome}.</strong> {perfil.texto} <span class="fonte">({perfil.fonte})</span></p>{/if}
  <p class="rodape">Valores da Tab. 28.4 (Fund8, p. 877), ng/mL, em cópia em espanhol com OCR; alguns pontos decimais foram reconstruídos. O ICP-MS não ganha sempre: no Ca o ICP-OES é muito melhor.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); min-width: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .grade { stroke: var(--borda); stroke-width: 1; }
  .haste { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .haste.ativa { stroke: var(--area); stroke-width: 4; }
  .ponto { fill: var(--fundo); stroke: var(--texto); stroke-width: 2; }
  .ponto.melhor { fill: var(--area); }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 4.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .perfil { margin: 0; min-height: 5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .fonte { color: var(--texto-secundario); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
