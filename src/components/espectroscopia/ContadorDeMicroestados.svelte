<script lang="ts">
  // ============================================================
  // ContadorDeMicroestados.svelte — cena "de microestados a termos" (Miessler, Tab. 11.2–11.5, p. 398–404).
  //
  // A tabela de microestados de p², d² ou d³ (quantos microestados há em cada par ML, MS), larga: ML nas colunas,
  // MS nas linhas. O aluno retira os termos um a um: a figura marca o bloco do próximo termo (maior ML que sobra
  // e, com ele, maior MS), e o botão o tira da tabela. Ao fim, a tabela esvazia e os termos achados batem com a
  // Tab. 11.5. O termo fundamental (Hund: maior S, depois maior L) ganha destaque.
  // Química: reduzirATermos, termoFundamental em src/lib/espectroscopia-e-magnetismo.ts (a enumeração dos
  // microestados é feita no modelo, testada contra a p. 398 e a Tab. 11.5).
  //
  // Teclado: tudo por botões. Props: descricao (obrigatório).
  // ============================================================
  import { letraDoL, microestados, reduzirATermos, termoFundamental } from '../../lib/espectroscopia-e-magnetismo';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const CASOS = [
    { id: 'p2', rotulo: 'p²', l: 1, n: 2 },
    { id: 'd2', rotulo: 'd²', l: 2, n: 2 },
    { id: 'd3', rotulo: 'd³', l: 2, n: 3 },
  ];
  let casoId = $state('p2');
  const caso = $derived(CASOS.find((c) => c.id === casoId)!);
  const red = $derived(reduzirATermos(caso.l, caso.n));
  const fund = $derived(termoFundamental(caso.l, caso.n));
  let passo = $state(0);
  const tabela = $derived(red.passos[passo]);
  const proximo = $derived(passo < red.termos.length ? red.termos[passo] : null);
  const total = $derived(microestados(caso.l, caso.n));
  const restantes = $derived([...tabela.values()].reduce((a, b) => a + b, 0));

  function trocar(id: string) {
    casoId = id;
    passo = 0;
  }

  // eixos da tabela
  const colunas = $derived.by(() => {
    let m = 0;
    for (const k of red.passos[0].keys()) m = Math.max(m, Number(k.split('|')[0]));
    return Array.from({ length: 2 * m + 1 }, (_, i) => m - i);
  });
  const linhas = $derived.by(() => {
    let m = 0;
    for (const k of red.passos[0].keys()) m = Math.max(m, Number(k.split('|')[1]));
    const out: number[] = [];
    for (let s = m; s >= -m; s -= 2) out.push(s);
    return out;
  });
  const noBloco = (ML: number, MS2: number) => !!proximo && Math.abs(ML) <= proximo.L && Math.abs(MS2) <= 2 * proximo.S;
  /** MS a partir de 2MS: 2 → "+1", −3 → "−3/2", 0 → "0" */
  const fracao = (MS2: number) => {
    if (MS2 === 0) return '0';
    const s = MS2 > 0 ? '+' : '−';
    return MS2 % 2 === 0 ? `${s}${Math.abs(MS2) / 2}` : `${s}${Math.abs(MS2)}/2`;
  };
  const sinal = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0');
  const SOBRE: Record<string, string> = { '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶' };
  const bonito = (r: string) => (SOBRE[r[0]] ?? r[0]) + r.slice(1);
</script>

<section class="micro cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="topo">
    <div class="grupo" role="group" aria-label="Configuração">
      {#each CASOS as c}
        <button type="button" class="pilula" aria-pressed={casoId === c.id} onclick={() => trocar(c.id)}>{c.rotulo}</button>
      {/each}
    </div>
    <p class="conta"><span class="mono">{restantes}</span> de <span class="mono">{total}</span> microestados na tabela</p>
  </div>

  <div class="rolagem" role="region" aria-label="Tabela de microestados (role para os lados)" tabindex="0">
    <table>
      <caption class="sr">Microestados de {caso.rotulo}: linhas MS, colunas ML; as casas marcadas são o bloco do próximo termo.</caption>
      <thead>
        <tr>
          <th scope="col" class="canto">MS \ ML</th>
          {#each colunas as ML}
            <th scope="col" class="mono">{sinal(ML)}</th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each linhas as MS2}
          <tr>
            <th scope="row" class="mono">{fracao(MS2)}</th>
            {#each colunas as ML}
              {@const v = tabela.get(`${ML}|${MS2}`) ?? 0}
              <td class:bloco={noBloco(ML, MS2)} class:vazia={v === 0} class="mono">{v === 0 ? '·' : v}</td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <div class="acoes">
    {#if proximo}
      <button type="button" class="principal" onclick={() => (passo += 1)}>Retirar o termo {bonito(proximo.rotulo)}</button>
    {:else}
      <button type="button" class="pilula" onclick={() => (passo = 0)}>Recomeçar</button>
    {/if}
    {#if passo > 0}
      <button type="button" class="pilula" onclick={() => (passo -= 1)}>Desfazer</button>
    {/if}
  </div>

  <p class="leitura" aria-live="polite">
    {#if proximo}
      Maior ML que sobra: <span class="mono">{proximo.L}</span> (letra {letraDoL(proximo.L)}); com ele, maior MS: <span class="mono">{fracao(2 * proximo.S)}</span>
      → multiplicidade {proximo.mult}. O termo {bonito(proximo.rotulo)} ocupa as casas marcadas (uma de cada).
    {:else}
      Tabela vazia: são estes os termos de {caso.rotulo}, os mesmos da Tab. 11.5 (p. 404).
    {/if}
  </p>

  <ul class="achados" aria-label="Termos já retirados">
    {#each red.termos.slice(0, passo) as t}
      <li class:fund={!proximo && t.rotulo === fund.rotulo}>{bonito(t.rotulo)}{!proximo && t.rotulo === fund.rotulo ? ' (fundamental)' : ''}</li>
    {/each}
  </ul>
  <p class="sec">Método da Tab. 11.4 (Miessler, p. 402); termo fundamental pelas regras de Hund: maior S e, depois, maior L.</p>
</section>

<style>
  .micro {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo,
  .acoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .acoes {
    justify-content: flex-start;
  }
  .grupo {
    display: flex;
    gap: var(--espaco-1);
  }
  .pilula,
  .principal {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .principal {
    min-width: 13rem;
    background: var(--destaque);
    color: var(--destaque-contraste);
    border-color: var(--destaque);
    font-weight: 700;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border: 2px solid var(--area);
    font-weight: 700;
  }
  .pilula:focus-visible,
  .principal:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .conta,
  .leitura,
  .sec {
    margin: 0;
  }
  .leitura {
    min-height: 3rem;
  }
  .rolagem:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .rolagem {
    min-width: 0;
    overflow-x: auto;
  }
  .rolagem > table {
    display: table; /* a regra global das tabelas do texto a faria rolar sozinha; quem rola é o .rolagem */
    overflow: visible;
    max-width: none;
    border-collapse: separate;
    border-spacing: 3px;
    margin: 0 auto;
  }
  th,
  td {
    min-width: 2.25rem;
    height: 2.25rem;
    text-align: center;
    font-size: var(--tamanho-rotulo);
  }
  th {
    color: var(--texto-secundario);
    font-weight: 600;
  }
  .canto {
    font-family: var(--fonte-texto);
    font-size: var(--tamanho-legenda);
    white-space: nowrap;
  }
  td {
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
  }
  td.vazia {
    color: var(--texto-secundario);
  }
  td.bloco {
    background: var(--area-suave);
    border: 2px dashed var(--area);
    font-weight: 700;
  }
  .achados {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
    margin: 0;
    padding: 0;
    list-style: none;
    min-height: 2rem;
  }
  .achados li {
    padding: var(--espaco-1) var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    font-family: var(--fonte-mono);
  }
  .achados li.fund {
    border: 2px solid var(--area);
    font-weight: 700;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
</style>
