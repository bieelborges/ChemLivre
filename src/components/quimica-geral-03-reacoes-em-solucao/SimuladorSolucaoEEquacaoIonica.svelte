<script lang="ts">
  // Âncora da cena 1: duas vistas acopladas — condutividade (eletrólitos) e mistura (íons espectadores).
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import { brilhoRelativo, ion, ionsDepois, textoDe } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao }: { descricao: string } = $props();
  let vista = $state<'condutividade' | 'mistura'>('condutividade');
  let soluto = $state('NaCl');
  let reacaoId = $state('agcl');
  let depois = $state(false);
  let destacar = $state(true);

  const atual = $derived(dados.solutos_condutividade.find((s) => s.id === soluto)!);
  const brilho = $derived(brilhoRelativo(atual.percentual_ionizado));
  const N = 18; // unidades desenhadas por vista (escala didática)
  const pos = (i: number, desloca = 0) => ({ x: 20 + (i % 6) * 36 + desloca, y: 22 + Math.floor(i / 6) * 30 });
  const rotuloClasse = (c: string) => (c === 'forte' ? 'eletrólito forte' : c === 'fraco' ? 'eletrólito fraco' : 'não eletrólito');
  const nivel = $derived(brilho >= 0.5 ? 'alta' : brilho > 0 ? 'baixa' : 'nula');

  const reacao = $derived(dados.reacoes.find((r) => r.id === reacaoId)!);
  const espectadores = $derived(new Set(reacao.espectadores));
  const fichas = $derived.by(() => {
    if (!depois) return reacao.antes.flatMap((x) => Array.from({ length: x.n }, () => ({ id: x.id, produto: false })));
    const ions = ionsDepois(reacao).filter((x) => x.n > 0).flatMap((x) => Array.from({ length: x.n }, () => ({ id: x.id, produto: false })));
    const prods = reacao.liquida.produtos.flatMap((p) => Array.from({ length: p.coef }, () => ({ id: p.id, produto: true, estado: p.estado })));
    return [...ions, ...prods];
  });
  const estadoNome: Record<string, string> = { s: 'sólido', g: 'gás', l: 'líquido' };
</script>

<section class="sim" data-area="solidos" aria-label="Simulador de solução e equação iônica">
  <div class="grupo" role="group" aria-label="Vista">
    <button type="button" class="botao botao-secundario" aria-pressed={vista === 'condutividade'} onclick={() => (vista = 'condutividade')}>Condutividade</button>
    <button type="button" class="botao botao-secundario" aria-pressed={vista === 'mistura'} onclick={() => (vista = 'mistura')}>Mistura e espectadores</button>
  </div>

  {#if vista === 'condutividade'}
    <div class="grupo" role="group" aria-label="Soluto dissolvido em água">
      {#each dados.solutos_condutividade as s (s.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={soluto === s.id} onclick={() => (soluto = s.id)}>{s.nome}</button>
      {/each}
    </div>
    <svg viewBox="0 0 280 150" role="img" aria-label={`Béquer com ${atual.nome}: ${rotuloClasse(atual.classe)}; lâmpada com brilho ${nivel}`}>
      <rect x="6" y="40" width="228" height="104" rx="6" fill="var(--area-suave)" stroke="var(--area)" stroke-width="2.5" />
      {#each Array.from({ length: N }) as _, i (i)}
        {#if atual.classe === 'forte'}
          <circle cx={pos(i).x} cy={pos(i).y + 40} r="7" fill="var(--area)" />
          <circle cx={pos(i, 17).x} cy={pos(i, 17).y + 52} r="7" fill="none" stroke="var(--area)" stroke-width="2.5" />
        {:else}
          <rect x={pos(i).x - 7} y={pos(i).y + 44} width="14" height="14" rx="3" fill="none" stroke="var(--texto-secundario)" stroke-width="2" />
        {/if}
      {/each}
      {#if atual.classe === 'fraco'}
        <circle cx="228" cy="132" r="5" fill="var(--area)" /><circle cx="214" cy="132" r="5" fill="none" stroke="var(--area)" stroke-width="2.5" />
      {/if}
      <circle cx="258" cy="40" r="16" fill="var(--destaque)" fill-opacity={brilho > 0 ? Math.max(0.15, brilho) : 0} stroke="var(--texto-secundario)" stroke-width="2.5" />
      <path d="M244 40 h-8 M258 56 v10 M180 66 h78 v-6" fill="none" stroke="var(--texto-secundario)" stroke-width="2" />
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{atual.nome}: {rotuloClasse(atual.classe)}; lâmpada {nivel}.</strong>
      <span>
        {#if atual.classe === 'forte'}Os íons separados (círculo cheio e vazio) carregam a corrente; ~100 % dissociado.
        {:else if atual.classe === 'fraco'}Só {String(atual.percentual_ionizado).replace('.', ',')} % vira íon ({atual.referencia}); o desenho exagera para 1 par de íons ficar visível.
        {:else}Moléculas neutras hidratadas (quadrados): sem íons livres, a lâmpada não acende.{/if}
      </span>
    </div>
  {:else}
    <div class="grupo" role="group" aria-label="Reação">
      {#each dados.reacoes as r (r.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={reacaoId === r.id} onclick={() => (reacaoId = r.id)}>{r.nome}</button>
      {/each}
    </div>
    <div class="grupo" role="group" aria-label="Momento e destaque">
      <button type="button" class="botao botao-secundario" aria-pressed={!depois} onclick={() => (depois = false)}>Antes de misturar</button>
      <button type="button" class="botao botao-secundario" aria-pressed={depois} onclick={() => (depois = true)}>Depois da reação</button>
      <button type="button" class="botao botao-secundario" aria-pressed={destacar} onclick={() => (destacar = !destacar)}>Destacar espectadores</button>
    </div>
    <ul class="fichas" aria-label={depois ? 'Espécies depois da reação' : 'Íons antes da reação'}>
      {#each fichas as f, i (f.id + i)}
        <li class="ficha" class:espectador={destacar && !f.produto && espectadores.has(f.id)} class:produto={f.produto}>
          {textoDe(f.id)}{#if f.produto}({f.estado}){/if}
        </li>
      {/each}
    </ul>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{reacao.liquida.reagentes.map((r) => (r.coef > 1 ? r.coef + ' ' : '') + textoDe(r.id)).join(' + ')} → {reacao.liquida.produtos.map((p) => (p.coef > 1 ? p.coef + ' ' : '') + textoDe(p.id) + '(' + p.estado + ')').join(' + ')}</strong>
      <span>Espectadores (contorno tracejado): {reacao.espectadores.map((e) => ion(e).texto).join(', ')}. Produto em destaque: {reacao.liquida.produtos.map((p) => estadoNome[p.estado]).join(' e ')}.</span>
    </div>
  {/if}
</section>

<style>
  .sim { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  svg { width: 100%; max-width: 26rem; }
  .fichas { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; margin: 0; padding: var(--espaco-3); border: 2px solid var(--area); border-radius: var(--raio-md); background: var(--area-suave); min-height: 4rem; }
  .ficha { padding: 4px 10px; border: 2px solid var(--area); border-radius: 999px; font-size: var(--tamanho-rotulo); background: transparent; }
  .ficha.espectador { border-style: dashed; border-color: var(--texto-secundario); color: var(--texto-secundario); }
  .ficha.produto { background: var(--area); color: var(--fundo, #fff); font-weight: 700; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
