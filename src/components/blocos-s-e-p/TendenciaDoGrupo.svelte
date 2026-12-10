<script lang="ts">
  // ============================================================
  // TendenciaDoGrupo.svelte — um grupo (1, 2 ou 13) como uma coluna da tabela periódica, de cima para baixo.
  // Três critérios que SE COMBINAM (regra 8 do Gabriel): o TAMANHO do quadrado (20% a 100% da casa), a COR
  // (escala da família Elementos, até 100% com texto invertido) e o VALOR escrito. Cada um pode ser uma
  // propriedade diferente: ex.: tamanho = raio do íon, cor = 1ª energia de ionização.
  // Tocar num elemento abre o cartão colado a ele, com todos os valores e a página de cada um.
  // Valor sem fonte ([PENDENTE_FONTE]): quadrado TRACEJADO "sem fonte", nunca zero, e a tendência diz "dados insuficientes".
  // Eletronegatividade: escala de ALLEN (a do Miessler), escrito na legenda.
  // Toda a química vem do modelo (src/lib/blocos-s-e-p-a.ts).
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  //   grupo     (opcional) 1 (padrão) | 2 | 13
  // ============================================================
  import { untrack } from 'svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import EspectroLegenda from '../visuais/EspectroLegenda.svelte';
  import '../estrutura-atomica/escala.css';
  import { celulasDeEscala, legendaDaEscala, variaveisDaEscala } from '../../lib/estrutura-atomica';
  import {
    PROPRIEDADES,
    formatar,
    fracaoDeTamanho,
    produtoEmTexto,
    tendenciaDoGrupo,
    textoFonte,
    valorDe,
    type Grupo,
    type PropriedadeTendencia,
  } from '../../lib/blocos-s-e-p-a';

  interface Props {
    descricao: string;
    grupo?: Grupo;
  }
  let { descricao, grupo: grupoInicial = 1 }: Props = $props();

  const GRUPOS: Grupo[] = [1, 2, 13];
  const PROPS: PropriedadeTendencia[] = ['raio', 'energia_ionizacao', 'eletronegatividade', 'ponto_fusao'];
  type Talvez = PropriedadeTendencia | 'nenhum';

  let grupo = $state<Grupo>(untrack(() => (GRUPOS.includes(grupoInicial) ? grupoInicial : 1)));
  let tamanho = $state<Talvez>('raio');
  let cor = $state<Talvez>('energia_ionizacao');
  let valor = $state<Talvez>('energia_ionizacao');

  const estilo = variaveisDaEscala();
  const tTam = $derived(tamanho === 'nenhum' ? null : tendenciaDoGrupo(grupo, tamanho));
  const tCor = $derived(cor === 'nenhum' ? null : tendenciaDoGrupo(grupo, cor));
  const tVal = $derived(valor === 'nenhum' ? null : tendenciaDoGrupo(grupo, valor));
  const base = $derived(tendenciaDoGrupo(grupo, 'energia_ionizacao').porPosicao);
  const fracoes = $derived(tTam ? fracaoDeTamanho(tTam.porPosicao.map((v) => v.valor)) : base.map(() => 1));
  const cores = $derived(tCor ? celulasDeEscala(tCor.porPosicao.map((v) => v.valor), 'sequencial') : null);
  const faixas = $derived(tCor ? legendaDaEscala(tCor.porPosicao.map((v) => v.valor)) : []);

  const SENTIDO: Record<string, string> = {
    cresce: 'cresce descendo o grupo',
    decresce: 'diminui descendo o grupo',
    nao_monotona: 'não muda sempre no mesmo sentido',
    insuficiente: 'dados insuficientes (faltam valores com fonte)',
  };
  const num = (p: PropriedadeTendencia, v: number | null) => (v === null ? 'sem fonte' : `${formatar(v, PROPRIEDADES[p].casas)}${PROPRIEDADES[p].unidade ? ' ' + PROPRIEDADES[p].unidade : ''}`);

  // ---------- cartão ----------
  let cartao: CartaoItem | undefined = $state();
  let ficha = $state('Li');
  function abrir(s: string, alvo: HTMLElement) {
    ficha = s;
    cartao?.abrir(alvo);
  }
  // teclado: ↑ ↓ andam pelos elementos (tabindex móvel: um só ponto de parada no Tab); Enter abre a ficha
  let focoK = $state(0);
  let lista: HTMLElement | undefined = $state();
  function mover(ev: KeyboardEvent) {
    const n = base.length;
    let k = focoK;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') k = Math.min(n - 1, k + 1);
    else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') k = Math.max(0, k - 1);
    else if (ev.key === 'Home') k = 0;
    else if (ev.key === 'End') k = n - 1;
    else return;
    ev.preventDefault();
    focoK = k;
    (lista?.querySelectorAll('.casa')[k] as HTMLElement | undefined)?.focus();
  }
  function trocarGrupo(g: Grupo) {
    grupo = g;
    cartao?.fechar();
  }
</script>

<section class="tendencia cartao escala-viva" data-area="elementos" aria-label={descricao} style={estilo}>
  <div class="controles">
    <div class="linha-ctrl" role="group" aria-label="Grupo">
      <span class="rotulo-ctrl">Grupo</span>
      {#each GRUPOS as g (g)}
        <button type="button" class="opcao" aria-pressed={grupo === g} onclick={() => trocarGrupo(g)}>{g}</button>
      {/each}
    </div>
    {#each [['Tamanho', 'tamanho'], ['Cor', 'cor'], ['Valor escrito', 'valor']] as [nome, qual] (qual)}
      <div class="linha-ctrl" role="group" aria-label={nome}>
        <span class="rotulo-ctrl">{nome}</span>
        {#each [...PROPS, 'nenhum'] as p (p)}
          {@const atual = qual === 'tamanho' ? tamanho : qual === 'cor' ? cor : valor}
          <button
            type="button"
            class="opcao prop"
            aria-pressed={atual === p}
            onclick={() => {
              if (qual === 'tamanho') tamanho = p as Talvez;
              else if (qual === 'cor') cor = p as Talvez;
              else valor = p as Talvez;
            }}>{p === 'nenhum' ? 'nenhum' : PROPRIEDADES[p as PropriedadeTendencia].curto}</button
          >
        {/each}
      </div>
    {/each}
  </div>

  <div class="corpo">
    <ol class="coluna" aria-label={`Grupo ${grupo}, de cima para baixo (setas andam, Enter abre a ficha)`} bind:this={lista}>
      {#each base as e, k (e.simbolo)}
        {@const f = fracoes[k]}
        {@const c = cores?.[k]}
        {@const semTam = tTam !== null && f === null}
        {@const semCor = c !== undefined && c?.classe === null}
        {@const v = tVal?.porPosicao[k]}
        <li class="linha">
          <button
            type="button"
            class="casa"
            tabindex={k === focoK ? 0 : -1}
            onkeydown={mover}
            onfocus={() => (focoK = k)}
            aria-label={`${e.simbolo}, ${e.nome}${tTam ? `; tamanho: ${PROPRIEDADES[tTam.propriedade].curto} ${num(tTam.propriedade, tTam.porPosicao[k].valor)}` : ''}${tCor ? `; cor: ${PROPRIEDADES[tCor.propriedade].curto} ${num(tCor.propriedade, tCor.porPosicao[k].valor)}` : ''}. Abre a ficha.`}
            onclick={(ev) => abrir(e.simbolo, ev.currentTarget)}
          >
            <span
              class="quadro"
              class:tracejado={semTam || semCor}
              style={`--f: ${semTam ? 1 : (f ?? 1)}; background: ${semTam || semCor ? 'transparent' : (c?.fundo ?? 'var(--area-suave)')}; color: ${semTam || semCor ? 'var(--texto-secundario)' : (c?.texto ?? 'var(--texto)')}`}
            >
              <span class="simbolo">{e.simbolo}</span>
            </span>
          </button>
          <span class="valor" class:pendente={v && v.valor === null}>
            {#if v && tVal}
              {num(tVal.propriedade, v.valor)}{v.aproximado ? ' (aprox.)' : ''}{tVal.propriedade === 'raio' && v.ion ? ` (${produtoEmTexto(v.ion)})` : ''}
            {:else if semTam || semCor}
              sem fonte
            {/if}
          </span>
        </li>
      {/each}
    </ol>

    <div class="leitura" aria-live="polite">
      {#if tTam}<p><strong>Tamanho</strong> ({PROPRIEDADES[tTam.propriedade].nome}): {SENTIDO[tTam.sentido]}.</p>{/if}
      {#if tCor}
        <p><strong>Cor</strong> ({PROPRIEDADES[tCor.propriedade].nome}): {SENTIDO[tCor.sentido]}.</p>
        <EspectroLegenda {faixas} casas={PROPRIEDADES[tCor.propriedade].casas} unidade={PROPRIEDADES[tCor.propriedade].unidade} />
      {/if}
      {#if tVal && tVal.propriedade !== tCor?.propriedade && tVal.propriedade !== tTam?.propriedade}
        <p><strong>Valor</strong> ({PROPRIEDADES[tVal.propriedade].nome}): {SENTIDO[tVal.sentido]}.</p>
      {/if}
      <p class="nota">
        Tamanho de 20% a 100% da casa, do menor ao maior valor do grupo. Tracejado: sem valor com fonte (nunca zero).
        Raio: do íon no cristal (Li⁺, Mg²⁺, Al³⁺…), número de coordenação 6. Eletronegatividade na escala de Allen, não de Pauling.
        Fontes: Miessler, 5ª ed., Tab. 8.3 (p. 255), 8.4 (p. 259), 8.5 (p. 261) e 2.9 (p. 39).
      </p>
    </div>
  </div>

  <CartaoItem bind:this={cartao} rotulo={`Ficha: ${ficha}`} titulo={`${ficha}: ${valorDe(ficha, 'raio')?.nome ?? ''}`}>
    {#each PROPS as p (p)}
      {@const v = valorDe(ficha, p)}
      {#if v}
        <p>
          {PROPRIEDADES[p].nome}: <span class="mono">{num(p, v.valor)}</span>{v.aproximado ? ' (aproximado)' : ''}
          <span class="fonte">{textoFonte(v.fonte)}</span>
        </p>
      {/if}
    {/each}
  </CartaoItem>
</section>

<style>
  .tendencia {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
  }
  .linha-ctrl {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1);
  }
  .rotulo-ctrl {
    min-width: 6.5rem;
  }
  @media (max-width: 559px) {
    .rotulo-ctrl {
      flex-basis: 100%;
    }
  }
  .rotulo-ctrl {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .opcao {
    min-width: 2.75rem;
    min-height: 2.75rem;
    padding: 2px var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-legenda);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, auto) minmax(0, 1fr);
    align-items: start;
  }
  @media (max-width: 559px) {
    .corpo {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .coluna {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-1);
  }
  .linha {
    display: grid;
    grid-template-columns: 4rem minmax(7rem, auto);
    align-items: center;
    gap: var(--espaco-2);
  }
  .casa {
    display: grid;
    place-items: center;
    width: 4rem;
    height: 4rem;
    padding: 0;
    background: transparent;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .quadro {
    display: grid;
    place-items: center;
    width: calc(var(--f) * 100%);
    height: calc(var(--f) * 100%);
    min-width: 1.5rem;
    min-height: 1.5rem;
    border-radius: 6px;
  }
  .quadro.tracejado {
    border: var(--borda-fina) dashed var(--texto-secundario);
  }
  .simbolo {
    font-weight: 700;
    font-size: 14px;
  }
  .valor {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    color: var(--texto);
  }
  .valor.pendente {
    color: var(--texto-secundario);
  }
  .leitura {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-width: 0;
  }
  .leitura p {
    margin: 0;
  }
  .nota,
  .fonte {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .fonte {
    display: block;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
</style>
