<script lang="ts">
  // ============================================================
  // MapaDecisorioCgClaeEc.svelte — cena 6 do M21: dado o tipo de amostra, quais técnicas servem (CG, CLAE, eletroforese capilar) e quantos pratos cada uma costuma dar.
  //   Fund8, Tab. 32.3, p. 1005; Inst5, p. 641–642, 688–689 e 701. A faixa de pratos da CG vem do módulo de cromatografia gasosa (Inst5, Tab. 27-1, p. 630). Props: descricao.
  // ============================================================
  import { DADOS, fmt, escala, aplicabilidade, casoDoMapa, type TecnicaMapa } from '../../lib/instrumental-clae-ec';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const M = DADOS.mapa_decisorio;
  const TEC: { id: TecnicaMapa; nome: string }[] = [{ id: 'cg', nome: 'CG' }, { id: 'clae', nome: 'CLAE' }, { id: 'ec', nome: 'Eletroforese capilar' }];
  const SELO: Record<string, { simbolo: string; texto: string }> = { sim: { simbolo: '✓', texto: 'Serve' }, adaptado: { simbolo: '~', texto: 'Só com adaptação' }, nao: { simbolo: '✗', texto: 'Não serve' } };

  let sel = $state(M.casos[0].id);
  const caso = $derived(casoDoMapa(sel));

  const W = 330, H = 196, X0 = 14, X1 = 316, Y0 = 20, LIN = 44;
  const xs = escala(3, 6, X0, X1);
  const lx = (v: number) => xs(Math.log10(v));
  const estado = (id: string) => aplicabilidade(sel, id as TecnicaMapa).estado;
  const leitura = $derived(`${caso.nome}. ` + TEC.map((t) => `${t.nome}: ${SELO[estado(t.id)].texto.toLowerCase()}`).join('; ') + '.');
</script>

<section class="painel" data-area="solidos" aria-label="Mapa decisório entre CG, CLAE e eletroforese capilar" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Tipo de amostra">
    {#each M.casos as c (c.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={sel === c.id} onclick={() => (sel = c.id)}>{c.nome}</button>
    {/each}
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Faixa típica de pratos por técnica, em escala logarítmica, com as técnicas que servem à amostra escolhida em destaque. ${leitura}`}>
      <text x="4" y="10" class="rot">pratos típicos por técnica, escala log</text>
      {#each M.pratos as p, i (p.id)}
        {@const y = Y0 + i * LIN}
        {@const st = estado(p.id)}
        <text x="4" y={y + 9} class="rot"><tspan class="forte">{p.id === 'cg' ? 'CG capilar' : p.id === 'clae' ? 'CLAE' : 'Eletroforese capilar'}</tspan>: {SELO[st].simbolo} {fmt(p.min / 1000, 0)} a {fmt(p.max / 1000, 0)} mil pratos</text>
        <rect x={lx(p.min)} y={y + 14} width={lx(p.max) - lx(p.min)} height="18" rx="3" class={`faixa ${st}`} />
      {/each}
      <line x1={X0} x2={X1} y1={Y0 + 3 * LIN + 2} y2={Y0 + 3 * LIN + 2} class="eixo" />
      {#each [3, 4, 5, 6] as e (e)}
        <line x1={xs(e)} x2={xs(e)} y1={Y0 + 3 * LIN + 2} y2={Y0 + 3 * LIN + 6} class="eixo" /><text x={xs(e)} y={Y0 + 3 * LIN + 20} text-anchor="middle" class="rot">10{['³', '⁴', '⁵', '⁶'][e - 3]}</text>
      {/each}
    </svg>
    <figcaption>Barra cheia: serve. Barra tracejada: só com adaptação. Barra vazada: não serve. A EC rende muito mais pratos que a CLAE, em volumes de nanolitros (Inst5, p. 688–689).</figcaption>
  </figure>
  <div class="cartoes">
    {#each TEC as t (t.id)}
      {@const a = aplicabilidade(sel, t.id)}
      <article class="cartao">
        <p class="titulo"><strong>{t.nome}</strong></p>
        <p class="selo"><span aria-hidden="true">{SELO[a.estado].simbolo}</span> {SELO[a.estado].texto}</p>
        <p class="porque">{a.porque}</p>
      </article>
    {/each}
  </div>
  <p class="rodape">Fund8, Tab. 32.3, p. 1005 (CG × CLAE); Inst5, p. 641–642 e 688–689. Pratos da CG: (10–400) × 10³ por coluna capilar (Inst5, Tab. 27-1, p. 630). Pratos da CLAE e da EC: Inst5, p. 689.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao} {leitura}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); min-width: var(--altura-toque); text-align: left; }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .faixa { stroke: var(--texto); stroke-width: 1.6; }
  .faixa.sim { fill: var(--area); }
  .faixa.adaptado { fill: var(--area-suave); stroke-dasharray: 5 3; }
  .faixa.nao { fill: var(--fundo); stroke: var(--texto-secundario); }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .cartoes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: var(--espaco-2); }
  .cartao { padding: var(--espaco-2); border: 1.4px solid var(--texto-secundario); border-radius: 8px; background: var(--fundo); min-width: 0; }
  .titulo { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .selo { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); font-weight: 700; }
  .porque { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
