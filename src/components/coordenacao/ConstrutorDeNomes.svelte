<script lang="ts">
  // ============================================================
  // ConstrutorDeNomes.svelte — o aluno monta um complexo com PEÇAS e o nome se escreve sozinho, regra por regra.
  //
  // Peças (só botões, nada de digitar): o metal, o estado de oxidação (‹ ›), quantos de cada ligante (− +) e,
  // se a esfera tiver carga, o contraíon. A cada mudança o nome é remontado do zero, um passo por regra do
  // Miessler (p. 314–315), com a parte que a regra mexeu destacada (sublinhado + cor; a cor nunca é a única pista).
  // Toda a regra de nomenclatura mora em src/lib/nomenclatura.ts; aqui só se escolhem as peças e se mostram os passos.
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import { onDestroy } from 'svelte';
  import { CONTRAIONS, LIGANTES, METAIS, nomeDoComplexo, nomeDoSal, numeroDeCoordenacao, regra, type PecaLigante, type Parte } from '../../lib/nomenclatura';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const IDS_LIGANTES = ['NH3', 'H2O', 'Cl', 'Br', 'CN', 'OH', 'CO', 'NO2-N', 'en', 'ox', 'acac', 'bipy'];
  const NC_MAX = 6;

  // ponto de partida: o exemplo da regra 4 do livro, [Co(NH₃)₄Cl₂]Cl (p. 314)
  let metal = $state('Co');
  let eo = $state(3);
  let qtd = $state<Record<string, number>>({ Cl: 2, NH3: 4 });
  /** ordem em que o aluno pôs as peças (o passo 1 mostra essa ordem; o passo da regra 4 a corrige) */
  let ordem = $state<string[]>(['Cl', 'NH3']);
  let contra = $state<string | null>('Cl');

  const pecas = $derived<PecaLigante[]>(ordem.filter((id) => (qtd[id] ?? 0) > 0).map((id) => ({ id, quantidade: qtd[id] })));
  const nc = $derived(numeroDeCoordenacao(pecas));
  const resultado = $derived(pecas.length ? nomeDoComplexo({ metal, estadoDeOxidacao: eo, ligantes: pecas }) : null);
  const carga = $derived(resultado?.carga ?? eo);
  const contrasPossiveis = $derived(carga > 0 ? ['Cl', 'SO4'] : carga < 0 ? ['K'] : []);
  const contraValido = $derived(contra && contrasPossiveis.includes(contra) ? contra : null);
  const sal = $derived(resultado && contraValido ? nomeDoSal({ metal, estadoDeOxidacao: eo, ligantes: pecas }, contraValido) : null);

  /** Os passos que a tela mostra: os do modelo e, se houver contraíon, o da regra 1 (sal). */
  interface PassoTela {
    regra: number;
    explicacao: string;
    partes: Parte[];
    novas: number[];
    antes?: string;
    depois?: string;
  }
  const passos = $derived.by<PassoTela[]>(() => {
    if (!resultado) return [];
    const lista: PassoTela[] = resultado.passos.map((p) => ({ ...p }));
    if (sal && contraValido) {
      const ultimo = resultado.passos.at(-1)!;
      const ci = CONTRAIONS[contraValido];
      lista.push({
        regra: 1,
        explicacao: carga > 0 ? `Sal: em português o ânion abre o nome ("${ci.nome} de…"), seguido do cátion complexo.` : `Sal: o ânion complexo vem primeiro e o cátion depois ("…de ${ci.nome}").`,
        partes: ultimo.partes,
        novas: [],
        antes: carga > 0 ? `${ci.nome} de ` : undefined,
        depois: carga < 0 ? ` de ${ci.nome}` : undefined,
      });
    }
    return lista;
  });

  // ---------- passo atual e a escrita automática ----------
  let passo = $state(Number.MAX_SAFE_INTEGER); // começa no nome pronto; cada mudança reescreve do zero
  let relogio: ReturnType<typeof setInterval> | undefined;
  const reduzido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function escreverDoZero() {
    clearInterval(relogio);
    if (reduzido) {
      passo = Number.MAX_SAFE_INTEGER;
      return;
    }
    passo = 0;
    relogio = setInterval(() => {
      if (passo >= passos.length - 1) clearInterval(relogio);
      else passo += 1;
    }, 900);
  }
  onDestroy(() => clearInterval(relogio));
  // passo efetivo (protege contra lista vazia ou índice além do fim)
  const atual = $derived(passos.length ? passos[Math.min(passo, passos.length - 1)] : null);
  const indiceAtual = $derived(Math.min(passo, Math.max(0, passos.length - 1)));
  function irPara(k: number) {
    clearInterval(relogio);
    passo = Math.max(0, Math.min(passos.length - 1, k));
  }

  // ---------- peças ----------
  function mudarLigante(id: string, d: 1 | -1) {
    const n = (qtd[id] ?? 0) + d;
    if (n < 0) return;
    if (d > 0 && nc + LIGANTES[id].denticao > NC_MAX) return;
    qtd = { ...qtd, [id]: n };
    if (d > 0 && !ordem.includes(id)) ordem = [...ordem, id];
    if (n === 0) ordem = ordem.filter((x) => x !== id);
    escreverDoZero();
  }
  function escolherMetal(m: string) {
    metal = m;
    escreverDoZero();
  }
  function mudarEo(d: 1 | -1) {
    const n = eo + d;
    if (n < 0 || n > 6) return;
    eo = n;
    escreverDoZero();
  }
  function escolherContra(c: string | null) {
    contra = c;
    escreverDoZero();
  }
  function limpar() {
    qtd = {};
    ordem = [];
    escreverDoZero();
  }

  const fmtCarga = (q: number) => (q === 0 ? '0' : `${Math.abs(q)}${q > 0 ? '+' : '−'}`);
  const fonteDaRegra = (n: number) => regra(n).fonte.replace('Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., Pearson, 2014', 'Miessler, 5ª ed.');
</script>

<section class="construtor cartao" data-area="coordenacao" aria-label={descricao}>
  <!-- o nome sendo escrito -->
  <div class="nome-bloco">
    {#if atual}
      <p class="nome" aria-live="polite">
        {#if atual.antes}<span class="parte nova">{atual.antes}</span>{/if}{#each atual.partes as p, i}<span class="parte" class:nova={atual.novas.includes(i)}>{p.texto}</span>{/each}{#if atual.depois}<span class="parte nova">{atual.depois}</span>{/if}
      </p>
      <p class="explica"><strong>Regra {atual.regra}.</strong> {atual.explicacao} <span class="fonte">({fonteDaRegra(atual.regra)})</span></p>
    {:else}
      <p class="nome vazio">Escolha pelo menos um ligante.</p>
      <p class="explica">&nbsp;</p>
    {/if}
    <div class="passos" role="group" aria-label="Passos do nome">
      <button type="button" class="botao opcao" onclick={() => irPara(indiceAtual - 1)} disabled={!atual || indiceAtual === 0}>‹ Regra anterior</button>
      <span class="contador">{atual ? `passo ${indiceAtual + 1} de ${passos.length}` : ''}</span>
      <button type="button" class="botao opcao" onclick={() => irPara(indiceAtual + 1)} disabled={!atual || indiceAtual >= passos.length - 1}>Próxima regra ›</button>
      <button type="button" class="botao opcao" onclick={escreverDoZero} disabled={!atual}>Escrever de novo</button>
    </div>
    <p class="formula">
      {#if resultado}
        Fórmula: <span class="mono">{sal ? sal.formula : resultado.formula}</span> · carga da esfera {fmtCarga(carga)} · número de coordenação {nc}
      {:else}&nbsp;{/if}
    </p>
  </div>

  <!-- as peças -->
  <div class="pecas">
    <div class="bloco">
      <p class="titulo-bloco">Metal</p>
      <div class="grupo" role="group" aria-label="Metal">
        {#each Object.values(METAIS) as m (m.simbolo)}
          <button type="button" class="botao opcao peca" aria-pressed={metal === m.simbolo} aria-label={`${m.nome} (${m.simbolo})`} onclick={() => escolherMetal(m.simbolo)}>{m.simbolo}</button>
        {/each}
      </div>
      <p class="titulo-bloco">Estado de oxidação</p>
      <div class="grupo eo" role="group" aria-label="Estado de oxidação do metal">
        <button type="button" class="botao opcao peca" aria-label="Diminuir o estado de oxidação" onclick={() => mudarEo(-1)} disabled={eo <= 0}>−</button>
        <span class="valor mono" aria-live="polite">{eo === 0 ? '0' : `+${eo}`}</span>
        <button type="button" class="botao opcao peca" aria-label="Aumentar o estado de oxidação" onclick={() => mudarEo(1)} disabled={eo >= 6}>+</button>
      </div>
      <p class="titulo-bloco">Contraíon (sal)</p>
      <div class="grupo" role="group" aria-label="Contraíon">
        {#if contrasPossiveis.length}
          {#each contrasPossiveis as c (c)}
            <button type="button" class="botao opcao peca" aria-pressed={contraValido === c} onclick={() => escolherContra(c)}>
              {CONTRAIONS[c].formula}{CONTRAIONS[c].carga > 0 ? '⁺' : CONTRAIONS[c].carga === -2 ? '²⁻' : '⁻'}
            </button>
          {/each}
          <button type="button" class="botao opcao peca" aria-pressed={!contraValido} onclick={() => escolherContra(null)}>só o íon</button>
        {:else}
          <span class="nota">Esfera neutra: não há contraíon.</span>
        {/if}
      </div>
    </div>

    <div class="bloco">
      <p class="titulo-bloco">Ligantes <span class="nota">(número de coordenação {nc} de {NC_MAX})</span></p>
      <div class="ligantes" role="group" aria-label="Ligantes">
        {#each IDS_LIGANTES as id (id)}
          {@const L = LIGANTES[id]}
          {@const n = qtd[id] ?? 0}
          <div class="lig" class:em-uso={n > 0}>
            <span class="lig-nome"><span class="mono">{id === 'NO2-N' ? 'NO₂⁻' : L.formula.length > 8 ? id : L.formula}</span> <span class="nota">{L.nome}{L.denticao > 1 ? ` · ${L.denticao} dentes` : ''}</span></span>
            <span class="lig-ctrl">
              <button type="button" class="botao opcao mini" aria-label={`Tirar um ${L.nome}`} onclick={() => mudarLigante(id, -1)} disabled={n === 0}>−</button>
              <span class="mono qtd" aria-label={`${n} ${L.nome}`}>{n}</span>
              <button type="button" class="botao opcao mini" aria-label={`Pôr um ${L.nome}`} onclick={() => mudarLigante(id, 1)} disabled={nc + L.denticao > NC_MAX}>+</button>
            </span>
          </div>
        {/each}
      </div>
      <button type="button" class="botao opcao" onclick={limpar} disabled={nc === 0}>Tirar todos os ligantes</button>
    </div>
  </div>
  <p class="nota">
    Nomes de ligante como no Miessler em português (amino, cloro); a IUPAC 2015 usa ammine e chlorido (p. 1042–1043). Sem cortar vogal:
    "tetra-amino", como na regra 7 do livro (nas regras 2, 4 e 6 ele escreve "tetramino"; o IUPAC, "tetraammine", sem hífen). Antes de h, o h cai:
    "tetraidroxo", como o livro na p. 616. Só complexos de um metal; pontes (μ) ficam fora.
  </p>
</section>

<style>
  .construtor {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .nome-bloco {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--fundo);
    border: var(--borda-fina) solid var(--borda);
  }
  .nome-bloco p {
    margin: 0;
  }
  .nome {
    font-family: var(--fonte-titulo);
    font-size: var(--tamanho-h3);
    line-height: var(--linha-h3);
    color: var(--texto);
    overflow-wrap: anywhere;
    min-height: 2lh;
  }
  .nome.vazio {
    color: var(--texto-secundario);
  }
  .parte.nova {
    color: var(--area);
    text-decoration: underline;
    text-decoration-thickness: 2px;
    text-underline-offset: 4px;
    font-weight: 600;
  }
  .explica {
    color: var(--texto-corpo);
    min-height: 3lh;
  }
  .fonte,
  .nota {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .passos {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .contador {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
    min-width: 7.5em;
    text-align: center;
  }
  .formula {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .pecas {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .pecas {
      grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    }
  }
  .bloco {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-width: 0;
  }
  .titulo-bloco {
    margin: 0;
    font-weight: 600;
    color: var(--texto);
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .valor {
    min-width: 2.5em;
    text-align: center;
    color: var(--texto);
  }
  .ligantes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
    gap: var(--espaco-2);
  }
  .lig {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
    padding: var(--espaco-1) var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    min-width: 0;
  }
  .lig.em-uso {
    border-color: var(--area);
    background: var(--area-suave);
  }
  .lig-nome {
    display: grid;
    min-width: 0;
    color: var(--texto);
  }
  .lig-ctrl {
    display: flex;
    align-items: center;
    gap: var(--espaco-1);
    flex: none;
  }
  .qtd {
    min-width: 1.5em;
    text-align: center;
    color: var(--texto);
  }
  .opcao {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
    font-weight: 600;
  }
  .peca {
    min-width: var(--altura-toque);
  }
  .mini {
    min-width: var(--altura-toque);
    padding-inline: 0;
  }
  .botao:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .construtor > .nota {
    margin: 0;
  }
</style>
