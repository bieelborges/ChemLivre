<!-- DesempenhoQuestoes.svelte — acertos por período e por trilha, as questões a revisar hoje e os módulos a rever. -->
<script lang="ts">
  import { chaveDoDia } from '../../lib/progresso';
  import { MINIMO_PORCENTAGEM, agendaDeRevisao, desempenho, lerRespostas, type ItemQuestao, type Resposta } from '../../lib/respostas';

  interface Trilha { rota: string; nome: string; area: string; modulos: { chave: string; titulo: string; id: string }[] }
  let { questoes, trilhas, base, versao = 0 }: { questoes: ItemQuestao[]; trilhas: Trilha[]; base: string; versao?: number } = $props();

  const PERIODOS: [number | null, string][] = [[7, '7 dias'], [30, '30 dias'], [null, 'Tudo']];
  let dias = $state<number | null>(null);
  let log = $state<Resposta[]>([]);
  // `versao` muda quando a conta traz respostas de outro aparelho.
  $effect(() => { void versao; log = lerRespostas().log; });

  const existentes = $derived(new Set(questoes.map((q) => q.id)));
  const agenda = $derived([...agendaDeRevisao(log)].filter(([q]) => existentes.has(q)).map(([, dia]) => dia).sort());
  const hoje = chaveDoDia(new Date());
  const paraHoje = $derived(agenda.filter((d) => d <= hoje).length);
  const proxima = $derived(agenda.find((d) => d > hoje));
  const diaCurto = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

  const d = $derived(desempenho(questoes, log, dias));
  const porTrilha = $derived(trilhas.flatMap((t) => { const p = d.porTrilha.find((x) => x.chave === t.rota); return p ? [{ ...t, ...p }] : []; }));
  const rever = $derived(d.rever.slice(0, 5).flatMap((p) => { const m = trilhas.flatMap((t) => t.modulos).find((x) => x.chave === p.chave); return m ? [{ ...p, ...m }] : []; }));
  const pct = (certas: number, feitas: number) => Math.round((100 * certas) / feitas);
</script>

<section aria-labelledby="desempenho-t">
  <h2 id="desempenho-t">Questões</h2>
  {#if log.length === 0}
    <p class="texto">Responda a algumas questões para ver seus acertos por trilha e o que vale rever.</p>
    <a class="botao botao-secundario" href={`${base}questoes/`}>Praticar</a>
  {:else}
    {#if agenda.length}
      <div class="revisao">
        <p class="texto">
          {#if paraHoje}<strong>{paraHoje}</strong> {paraHoje === 1 ? 'questão que você errou volta hoje' : 'questões que você errou voltam hoje'}.
          {:else if proxima}Nada para revisar hoje. A próxima revisão é em {diaCurto(proxima)}.{/if}
        </p>
        {#if paraHoje}<a class="botao botao-principal" href={`${base}questoes/?situacao=revisar`}>Revisar agora</a>{/if}
      </div>
    {/if}
    <div class="periodo" role="group" aria-label="Período">
      {#each PERIODOS as [v, nome]}<button type="button" aria-pressed={dias === v} onclick={() => (dias = v)}>{nome}</button>{/each}
    </div>
    {#if d.feitas === 0}
      <p class="texto" role="status">Nenhuma questão respondida neste período.</p>
    {:else}
      <p class="texto" role="status"><strong>{d.certas} de {d.feitas}</strong> {d.feitas === 1 ? 'resposta certa' : 'respostas certas'} na primeira tentativa.</p>
      <ul class="placar">
        {#each porTrilha as t}
          <li data-area={t.area}>
            <span>{t.nome}</span>
            <span class="valor">{t.certas} de {t.feitas}{#if t.feitas >= MINIMO_PORCENTAGEM}{' '}· {pct(t.certas, t.feitas)}%{/if}</span>
            <span class="barra" aria-hidden="true"><span style={`width:${pct(t.certas, t.feitas)}%`}></span></span>
          </li>
        {/each}
      </ul>
      {#if rever.length}
        <h3>Vale rever</h3>
        <ul class="rever">
          {#each rever as m}
            <li>
              <span><a href={`${base}${m.chave}/`}>{m.titulo}</a> <span class="valor">{m.certas} de {m.feitas} certas</span></span>
              <a class="botao botao-secundario" href={`${base}questoes/?modulo=${m.id}`} aria-label={`Praticar ${m.titulo}`}>Praticar</a>
            </li>
          {/each}
        </ul>
      {/if}
    {/if}
  {/if}
</section>

<style>
  .revisao { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--espaco-3); padding: var(--espaco-3) var(--espaco-4); background: var(--destaque-suave); border-radius: var(--raio-md); }
  section { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: start; gap: var(--espaco-3); }
  h2, h3 { margin: 0; }
  h3 { font-size: var(--tamanho-h3); }
  .texto { margin: 0; max-width: var(--largura-leitura); }
  .periodo { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .periodo button { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); font-weight: 600; cursor: pointer; }
  .periodo button[aria-pressed='true'] { border-color: var(--destaque); background: var(--destaque-suave); color: var(--destaque-texto); }
  .placar, .rever { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-3); width: 100%; }
  .placar li { display: grid; grid-template-columns: 1fr auto; gap: var(--espaco-1) var(--espaco-3); }
  .valor { color: var(--texto-secundario); font-size: var(--tamanho-rotulo); }
  .barra { grid-column: 1 / -1; height: 0.5rem; background: var(--area-suave, var(--borda)); border-radius: var(--raio-pilula); overflow: hidden; }
  .barra span { display: block; height: 100%; background: var(--area, var(--destaque)); border-radius: inherit; }
  .rever { gap: var(--espaco-2); }
  .rever li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--espaco-2); }
</style>
