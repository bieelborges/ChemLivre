<script lang="ts">
  // ============================================================
  // MatrizMetodosPrata.svelte — cena 6 do módulo 6 da Analítica.
  // Grade Mohr × Fajans × Volhard (titulante, indicador, meio, analitos, cuidado) com as páginas do Skoog et al., 8ª ed., p. 363–366; o aluno escolhe a
  // condição da amostra e a grade destaca o método indicado. Abaixo, a trilha dos resíduos (regra transversal do projeto; protocolo de recuperação [PENDENTE_FONTE]).
  // Dados: src/data/analitica-volumetria-precipitacao.json (escolha, residuos). Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { METODOS } from '../../lib/analitica-volumetria-precipitacao';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const CONDICOES = [
    { id: 'acida', rotulo: 'Amostra fortemente ácida', metodos: ['volhard'], motivo: 'O Volhard exige meio ácido e o Fe³⁺ não precipita como óxido hidratado (p. 365).' },
    { id: 'interferentes', rotulo: 'Há carbonato, oxalato ou arsenato', metodos: ['volhard'], motivo: 'Em meio ácido esses ânions não formam sal de prata pouco solúvel e deixam de interferir (p. 366).' },
    { id: 'neutra', rotulo: 'Cl⁻ em pH 7–10, titulação direta', metodos: ['mohr', 'fajans'], motivo: 'Mohr pede pH 7–10 e branco (p. 363); Fajans exige que o precipitado seja coloidal (p. 364).' },
    { id: 'semcromo', rotulo: 'Quero evitar o Cr(VI)', metodos: ['fajans', 'volhard'], motivo: 'O Cr(VI) é cancerígeno e o Mohr é pouco usado hoje (p. 363); Fajans e Volhard não usam cromato.' },
  ];
  let sel = $state(0);
  const cond = $derived(CONDICOES[sel]);
  const LINHAS: { chave: 'titulante' | 'indicador' | 'meio' | 'analitos' | 'cuidado'; rotulo: string }[] = [
    { chave: 'titulante', rotulo: 'Titulante' },
    { chave: 'indicador', rotulo: 'Indicador' },
    { chave: 'meio', rotulo: 'Meio' },
    { chave: 'analitos', rotulo: 'Analitos' },
    { chave: 'cuidado', rotulo: 'Cuidado' },
  ];
  const leitura = $derived(
    `${cond.rotulo}: ${cond.metodos.map((m) => METODOS.find((x) => x.id === m)?.nome).join(' e ')} indicado. ${cond.motivo}`
  );
</script>

<section class="mat" data-area="solidos" aria-label="Escolha do método argentométrico e resíduos de prata">
  <div class="botoes" role="group" aria-label="Condição da amostra">
    {#each CONDICOES as c, i (c.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={sel === i} onclick={() => (sel = i)}>{c.rotulo}</button>
    {/each}
  </div>

  <table class="grade" aria-label={`${descricao} Agora: ${leitura}`}>
    <thead>
      <tr>
        <td class="cel vazio"></td>
        {#each METODOS as m (m.id)}
          <th scope="col" class={`cel cab ${cond.metodos.includes(m.id) ? 'ind' : ''}`}>{m.nome}{cond.metodos.includes(m.id) ? ' · indicado' : ''}</th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each LINHAS as l (l.chave)}
        <tr>
          <th scope="row" class="cel rot">{l.rotulo}</th>
          {#each METODOS as m (m.id)}
            <td class={`cel ${cond.metodos.includes(m.id) ? 'ind' : ''}`}>{m[l.chave]}</td>
          {/each}
        </tr>
      {/each}
      <tr>
        <th scope="row" class="cel rot">Página</th>
        {#each METODOS as m (m.id)}
          <td class={`cel peq ${cond.metodos.includes(m.id) ? 'ind' : ''}`}>{m.fonte}</td>
        {/each}
      </tr>
    </tbody>
  </table>

  <p class="leitura" aria-live="polite">{leitura}</p>

  <ol class="trilha" aria-label="Destino dos resíduos">
    <li><strong>1. Segregar.</strong> Ag⁺ dissolvido e sólidos de AgCl, AgBr, AgI ou AgSCN vão para um frasco próprio de resíduo de prata, nunca para a pia.</li>
    <li><strong>2. Separar o Cr(VI).</strong> O resíduo do Mohr tem destinação própria: o Cr(VI) é cancerígeno (Skoog, p. 363).</li>
    <li><strong>3. Recuperar.</strong> A prata segue para recuperação química; o protocolo é [PENDENTE_FONTE] (nenhum texto local o descreve).</li>
  </ol>
  <p class="rodape">Regra transversal do projeto (docs/planos/PLANO_ANALITICA.md): toda prática termina na segregação e no tratamento do resíduo.</p>
</section>

<style>
  .mat { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grade { width: 100%; table-layout: fixed; border-collapse: collapse; }
  .cel { padding: var(--espaco-2); border: 1px solid var(--borda); text-align: left; vertical-align: top; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); background: var(--superficie); min-width: 0; overflow-wrap: anywhere; }
  .cab { font-weight: 700; }
  .rot { font-weight: 600; color: var(--texto-secundario); }
  .peq { color: var(--texto-secundario); }
  .ind { background: var(--area-suave); outline: 2px solid var(--area); outline-offset: -2px; }
  .grade th.rot { width: 5.5rem; }
  @media (max-width: 560px) { .cel { padding: var(--espaco-1); } .grade th.rot { width: 4.2rem; } }
  .trilha { margin: 0; padding-left: var(--espaco-4); display: grid; gap: var(--espaco-2); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 4em; }
  .rodape { color: var(--texto-secundario); }
</style>
