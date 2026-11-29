<script lang="ts">
  // ============================================================
  // TabelaPeriodica.svelte — a "Tabela periódica viva" (recurso âncora do módulo 1).
  // GENÉRICA: os módulos 8, 14 e 15 a reaproveitam (prop `elementos` destaca um conjunto; `area` troca a cor).
  //
  // O aluno escolhe a PROPRIEDADE (raio, energia de ionização, afinidade, eletronegatividade, Z_ef) e COMO ver:
  //  - tamanho: o diâmetro do círculo é proporcional ao raio (só para o raio, que é um comprimento);
  //  - cor: 6 faixas de cor, da mais clara (menor valor) à mais forte (maior), com legenda;
  //  - valor: o número escrito em cada casa.
  // Tocar num elemento abre a FICHA (fixa embaixo no celular) com todas as propriedades e as fontes.
  //
  // Regras que esta tela segue:
  //  - a química mora em src/lib/estrutura-atomica.ts; aqui só se LÊ (valorDe, celulasDeEscala...);
  //  - "sem dado" NUNCA vira zero: a casa fica tracejada e a ficha diz por quê (pendente ou a fonte não traz);
  //  - teclado: as setas movem o foco entre os elementos, Enter (ou espaço) abre a ficha; Home/End vão ao
  //    começo e ao fim da linha. Só uma casa recebe Tab (foco "itinerante"), para não obrigar 86 tabs.
  //  - a cor nunca é a única pista: o modo "valor" e a ficha dão o número, e a legenda dá as faixas.
  // ============================================================
  import './escala.css';
  import {
    ELEMENTOS,
    PROPRIEDADES,
    celulasDeEscala,
    comSobrescritos,
    fonteDe,
    formatar,
    legendaDaEscala,
    nomeSubnivel,
    porSimbolo,
    porZ,
    posicaoNaTabela,
    tamanhoRelativo,
    valorDe,
    variaveisDaEscala,
    vizinhoNaTabela,
    zefClementi,
    zefDoElemento,
    LINHA_LANTANIDEOS,
    type Elemento,
    type Propriedade,
    type TipoDeRaio,
  } from '../../lib/estrutura-atomica';
  import { selecaoAtomica } from '../../lib/estrutura-atomica-selecao.svelte';

  type Modo = 'tamanho' | 'cor' | 'valor';
  interface Props {
    /** propriedade mostrada ao abrir */
    propriedade?: Propriedade;
    /** como mostrar ao abrir (padrão: tamanho para o raio, cor para as outras) */
    modo?: Modo;
    /** raio mostrado ao abrir: covalente (Cordero 2008) ou de van der Waals */
    raio?: TipoDeRaio;
    /** elementos em destaque (símbolos ou Z); os outros ficam apagados. Sem a prop: todos */
    elementos?: (string | number)[];
    /** família de cor da área (data-area): "estrutura" no módulo 1, "elementos" nos 8, 14 e 15 */
    area?: string;
    /** texto que descreve o recurso para quem usa leitor de tela (obrigatório) */
    descricao: string;
    titulo?: string;
  }
  let { propriedade = 'raio', modo, raio = 'covalente', elementos, area = 'estrutura', descricao, titulo = 'Tabela periódica viva' }: Props = $props();

  // Ids únicos (pode haver mais de uma tabela na página).
  const uid = $props.id();

  const modoPadrao = (p: Propriedade): Modo => (p === 'raio' ? 'tamanho' : 'cor');
  let prop = $state<Propriedade>(propriedade);
  let modoAtual = $state<Modo>(modo ?? modoPadrao(propriedade));
  let tipoRaio = $state<TipoDeRaio>(raio);

  // Quais elementos estão em destaque (null = todos).
  const destacados = $derived(
    elementos ? new Set(elementos.map((x) => (typeof x === 'number' ? x : porSimbolo(x)?.Z)).filter(Boolean)) : null,
  );
  const inicial = elementos?.length ? (typeof elementos[0] === 'number' ? elementos[0] : (porSimbolo(elementos[0])?.Z ?? 1)) : 1;
  let selecionado = $state<number>(inicial); // elemento da ficha
  let focado = $state<number>(inicial); // elemento com o foco do teclado
  let fichaAberta = $state(false); // no celular, a ficha começa resumida
  let grade: HTMLDivElement | undefined = $state(); // a grade dos elementos (para mover o foco pelo teclado)
  // Há uma Calculadora de Slater nesta página? O HTML dela já existe antes de ela "acordar" (client:visible),
  // então basta procurar o id. Só então a ficha mostra o botão "Calcular a Z_ef passo a passo".
  let temCalculadora = $state(false);
  $effect(() => {
    temCalculadora = !!document.getElementById('calculadora-slater');
  });

  // ---------- leituras (todas vêm do modelo) ----------
  const leituras = $derived(ELEMENTOS.map((e) => valorDe(e, prop, tipoRaio)));
  const numeros = $derived(leituras.map((l) => l.valor));
  const celulas = $derived(celulasDeEscala(numeros, 'sequencial'));
  const faixas = $derived(legendaDaEscala(numeros));
  const tamanhos = $derived(tamanhoRelativo(numeros));
  const info = $derived(PROPRIEDADES[prop]);
  const semDado = $derived(leituras.filter((l) => l.valor === null).length);
  const maior = $derived.by(() => {
    let k = -1;
    numeros.forEach((v, i) => {
      if (v !== null && (k < 0 || v > (numeros[k] as number))) k = i;
    });
    return k >= 0 ? ELEMENTOS[k] : null;
  });
  const modosPossiveis = $derived<Modo[]>(prop === 'raio' ? ['tamanho', 'cor', 'valor'] : ['cor', 'valor']);

  function trocarPropriedade(p: Propriedade) {
    prop = p;
    modoAtual = modoPadrao(p); // cada propriedade abre no modo que mais ajuda (o aluno pode trocar)
  }

  const ROTULO_MODO: Record<Modo, string> = { tamanho: 'Tamanho', cor: 'Cor', valor: 'Valor' };
  const OPCOES: Propriedade[] = ['raio', 'ei', 'afinidade', 'eletronegatividade', 'zef'];

  // ---------- texto de um valor ----------
  const comUnidade = (v: number, casas: number, unidade: string) => `${formatar(v, casas)}${unidade ? ` ${unidade}` : ''}`;
  const virgula = (v: number) => String(v).replace('.', ',').replace('-', '−');
  function textoDaLeitura(i: number): string {
    const l = leituras[i];
    if (l.valor === null) return l.estado === 'sem_dado' ? 'sem dado na fonte' : 'sem dado (pendente)';
    return comUnidade(l.valor, info.casas, info.unidade);
  }
  const rotuloDoRaio = $derived(tipoRaio === 'vdw' ? 'raio de van der Waals' : 'raio covalente');
  const rotuloAtual = $derived(prop === 'raio' ? rotuloDoRaio : info.rotulo.toLowerCase());

  // ---------- teclado (foco itinerante) ----------
  function tecla(ev: KeyboardEvent, Z: number) {
    const direcoes: Record<string, 'esquerda' | 'direita' | 'cima' | 'baixo'> = {
      ArrowLeft: 'esquerda',
      ArrowRight: 'direita',
      ArrowUp: 'cima',
      ArrowDown: 'baixo',
    };
    let novo: number | null = null;
    if (direcoes[ev.key]) novo = vizinhoNaTabela(Z, direcoes[ev.key]);
    if (ev.key === 'Home' || ev.key === 'End') {
      const linha = posicaoNaTabela(porZ(Z)!).linha;
      const daLinha = ELEMENTOS.filter((e) => posicaoNaTabela(e).linha === linha);
      novo = (ev.key === 'Home' ? daLinha[0] : daLinha[daLinha.length - 1]).Z;
    }
    if (novo !== null) {
      ev.preventDefault();
      focado = novo;
      grade?.querySelector<HTMLButtonElement>(`[data-z="${novo}"]`)?.focus();
    }
  }
  function escolher(Z: number) {
    selecionado = Z;
    focado = Z;
  }

  // ---------- ficha ----------
  const el = $derived(porZ(selecionado)!);
  const zefSel = $derived(zefDoElemento(el));
  const clementiSel = $derived(zefClementi(el.Z, zefSel.alvo));
  const leituraSel = $derived(leituras[ELEMENTOS.indexOf(el)]);
  function linhaDaFicha(e: Elemento, p: Propriedade, r: TipoDeRaio = 'covalente') {
    const l = valorDe(e, p, r);
    const i = PROPRIEDADES[p];
    return {
      texto: l.valor === null ? (l.estado === 'sem_dado' ? 'sem dado' : 'sem dado (pendente)') : comUnidade(l.valor, i.casas, i.unidade),
      nota: l.nota,
      vazio: l.valor === null,
    };
  }
  function levarACalculadora() {
    selecaoAtomica.Z = el.Z;
    const alvo = document.getElementById('calculadora-slater');
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    alvo?.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
    alvo?.focus({ preventScroll: true });
  }

  const LINHA_GRADE = (linha: number) => linha + 1; // a 1ª linha da grade é o cabeçalho dos grupos
  const COLUNA_GRADE = (coluna: number) => coluna + 1; // a 1ª coluna é o número do período
</script>

<section
  class="tabela-viva escala-viva cartao sangria"
  data-area={area}
  style={variaveisDaEscala()}
  aria-labelledby={`${uid}-titulo`}
  aria-describedby={`${uid}-descricao`}
>
  <header class="topo">
    <h3 id={`${uid}-titulo`}>{titulo}</h3>
    <p id={`${uid}-descricao`} class="so-leitor">{descricao}</p>
  </header>

  <!-- ===== controles: propriedade, modo e (para o raio) a definição ===== -->
  <div class="controles">
    <div class="linha-controle" role="group" aria-label="Propriedade">
      <span class="rotulo">Propriedade</span>
      <div class="pilulas">
        {#each OPCOES as p}
          <button type="button" class="pilula" aria-pressed={prop === p} onclick={() => trocarPropriedade(p)}>
            {p === 'raio' ? 'Raio' : p === 'ei' ? 'Energia de ionização' : p === 'afinidade' ? 'Afinidade eletrônica' : p === 'eletronegatividade' ? 'Eletronegatividade' : 'Z_ef (Slater)'}
          </button>
        {/each}
      </div>
    </div>
    <div class="linha-controle" role="group" aria-label="Mostrar como">
      <span class="rotulo">Mostrar como</span>
      <div class="pilulas">
        {#each modosPossiveis as m}
          <button type="button" class="pilula" aria-pressed={modoAtual === m} onclick={() => (modoAtual = m)}>{ROTULO_MODO[m]}</button>
        {/each}
      </div>
    </div>
    {#if prop === 'raio'}
      <div class="linha-controle teste" role="group" aria-label="Teste: escolher a versão do raio">
        <span class="rotulo">Teste: escolher a versão</span>
        <div class="pilulas">
          <button type="button" class="pilula" aria-pressed={tipoRaio === 'covalente'} onclick={() => (tipoRaio = 'covalente')}>Covalente (Cordero, 2008)</button>
          <button type="button" class="pilula" aria-pressed={tipoRaio === 'vdw'} onclick={() => (tipoRaio = 'vdw')}>van der Waals (Bondi; Mantina)</button>
        </div>
      </div>
    {/if}
  </div>

  <!-- avisos da propriedade (convenções declaradas na tela) -->
  <p class="legenda aviso-prop">
    {#if prop === 'raio'}
      "Raio atômico" tem várias definições. O <strong>covalente</strong> é metade da distância entre dois átomos iguais ligados;
      o de <strong>van der Waals</strong> é o raio de contato entre átomos que não se ligam, e por isso é maior. O Miessler
      (Tab. 2.8, p. 39) traz ainda outros números, os raios covalentes "apolares" de Sanderson.
      {#if tipoRaio === 'vdw'}Há raio de van der Waals para {ELEMENTOS.length - semDado} dos {ELEMENTOS.length} elementos; a maioria dos metais de transição fica sem dado.{/if}
    {:else if prop === 'eletronegatividade'}
      Escala de <strong>Pauling</strong>, com os valores do CRC Handbook (84ª ed., p. 9-74). O Miessler (Tab. 3.5, p. 58) usa
      outra escala, a de Allen, em unidades de Pauling: os números não são os mesmos.
    {:else if prop === 'afinidade'}
      Afinidade positiva = o ânion é estável (o átomo libera energia ao ganhar o elétron). Quando o ânion não é estável, a fonte
      não dá número: a casa fica tracejada, e não "zero".
    {:else if prop === 'zef'}
      Calculada aqui pelas regras de Slater, para o elétron mais externo (maior n). É uma aproximação: compare com
      Clementi–Raimondi na Calculadora de Slater.
    {:else}
      Energia para tirar o primeiro elétron do átomo neutro, em fase gasosa (CRC Handbook, 84ª ed., p. 10-178 e 10-179).
    {/if}
  </p>

  <!-- ===== a tabela ===== -->
  <div class="rolagem">
      <div class="grade" bind:this={grade} role="group" aria-label={`Tabela periódica: ${rotuloAtual}, modo ${ROTULO_MODO[modoAtual].toLowerCase()}`}>
        <!-- números dos grupos e dos períodos -->
        {#each Array(18) as _, g}
          <span class="cab" aria-hidden="true" style={`grid-column: ${COLUNA_GRADE(g + 1)}; grid-row: 1`}>{g + 1}</span>
        {/each}
        {#each Array(6) as _, p}
          <span class="cab" aria-hidden="true" style={`grid-column: 1; grid-row: ${LINHA_GRADE(p + 1)}`}>{p + 1}</span>
        {/each}
        <span class="cab serie" aria-hidden="true" style={`grid-column: 2 / span 3; grid-row: ${LINHA_GRADE(LINHA_LANTANIDEOS)}`}>lantanídeos</span>

        {#each ELEMENTOS as e, i (e.Z)}
          {@const pos = posicaoNaTabela(e)}
          {@const l = leituras[i]}
          {@const c = celulas[i]}
          {@const t = tamanhos[i]}
          {@const apagado = destacados !== null && !destacados.has(e.Z)}
          <button
            type="button"
            data-z={e.Z}
            class="elemento"
            class:sem-dado={l.valor === null}
            class:apagado
            class:escolhido={e.Z === selecionado}
            data-modo={modoAtual}
            style={`grid-column: ${COLUNA_GRADE(pos.coluna)}; grid-row: ${LINHA_GRADE(pos.linha)};${modoAtual === 'cor' ? ` background: ${c.fundo}; color: ${c.texto};` : ''}`}
            tabindex={e.Z === focado ? 0 : -1}
            aria-pressed={e.Z === selecionado}
            aria-label={`${e.nome}, ${e.simbolo}, Z ${e.Z}: ${rotuloAtual} ${textoDaLeitura(i)}`}
            onclick={() => escolher(e.Z)}
            onkeydown={(ev) => tecla(ev, e.Z)}
            onfocus={() => (focado = e.Z)}
          >
            {#if modoAtual === 'tamanho' && t !== null}
              <span class="bola" style={`--d: ${t}`} aria-hidden="true"></span>
            {/if}
            <span class="z" aria-hidden="true">{e.Z}</span>
            <span class="simbolo" aria-hidden="true">{e.simbolo}</span>
            {#if modoAtual === 'valor' || (l.valor === null && modoAtual === 'tamanho')}
              <span class="valor" aria-hidden="true">{l.valor === null ? 's/d' : formatar(l.valor, info.casas)}</span>
            {/if}
          </button>
        {/each}
      </div>
  </div>

  <!-- ===== legenda ===== -->
  <div class="legenda-tabela legenda" aria-label="Legenda">
    {#if modoAtual === 'cor'}
      <ul class="faixas">
        {#each faixas as f}
          <li><span class="amostra" style={`background: ${f.fundo}`}></span>{formatar(f.de, info.casas)} a {formatar(f.ate, info.casas)}{info.unidade ? ` ${info.unidade}` : ''}</li>
        {/each}
        <li><span class="amostra tracejada"></span>sem dado</li>
      </ul>
    {:else if modoAtual === 'tamanho'}
      <p>
        O diâmetro do círculo é proporcional ao {rotuloDoRaio}{#if maior}; o maior é o do {maior.nome} ({comUnidade(numeros[ELEMENTOS.indexOf(maior)] as number, 0, 'pm')}){/if}.
        Casa tracejada com "s/d" = sem dado.
      </p>
    {:else}
      <p>Valores em {info.unidade || 'unidades da escala'}{prop === 'eletronegatividade' ? ' de Pauling' : ''}; "s/d" = sem dado (nunca zero).</p>
    {/if}
    {#if semDado > 0}<p>{semDado} {semDado === 1 ? 'elemento' : 'elementos'} sem dado para esta propriedade.</p>{/if}
  </div>

  <!-- ===== ficha do elemento (fixa embaixo no celular) ===== -->
  <div class="ficha" aria-live="polite">
    <div class="resumo-ficha">
      <span class="simbolo-grande" aria-hidden="true">{el.simbolo}</span>
      <div class="resumo-texto">
        <strong>{el.nome}</strong> <span class="mono">Z = {el.Z}</span>
        <span class="atual">
          {prop === 'raio' ? rotuloDoRaio[0].toUpperCase() + rotuloDoRaio.slice(1) : info.rotulo}:
          <span class="mono">{textoDaLeitura(ELEMENTOS.indexOf(el))}</span>
          {#if leituraSel.valor === null && leituraSel.nota}<span class="legenda"> ({leituraSel.nota})</span>{/if}
        </span>
      </div>
      <button type="button" class="botao botao-secundario alternar-ficha" aria-expanded={fichaAberta} onclick={() => (fichaAberta = !fichaAberta)}>
        {fichaAberta ? 'Resumir' : 'Ficha completa'}
      </button>
    </div>

    <div class="detalhes" class:aberta={fichaAberta}>
      <dl>
        <dt>Configuração</dt>
        <dd class="mono">{comSobrescritos(el.configuracao)}</dd>
        <dt>Grupo · período · bloco</dt>
        <dd>{el.grupo ?? `série dos ${el.serie ?? 'lantanídeos'}`} · {el.periodo} · {el.bloco}</dd>
        <dt>Massa atômica</dt>
        <dd>
          <span class="mono">{el.massa_atomica === null ? 'sem dado' : `${virgula(el.massa_atomica)} u`}</span>
          {#if el.massa_nota}<span class="legenda"> ({el.massa_nota})</span>{/if}
        </dd>
        {#each [['Raio covalente', linhaDaFicha(el, 'raio', 'covalente')], ['Raio de van der Waals', linhaDaFicha(el, 'raio', 'vdw')], ['1ª energia de ionização', linhaDaFicha(el, 'ei')], ['Afinidade eletrônica', linhaDaFicha(el, 'afinidade')], ['Eletronegatividade (Pauling)', linhaDaFicha(el, 'eletronegatividade')]] as [nome, linha]}
          {@const ln = linha as ReturnType<typeof linhaDaFicha>}
          <dt>{nome}</dt>
          <dd>
            <span class="mono" class:vazio={ln.vazio}>{ln.texto}</span>
            {#if ln.nota}<span class="legenda"> ({ln.nota})</span>{/if}
            {#if nome === 'Raio de van der Waals' && el.raio_vdw_alternativo_pm}
              <span class="legenda"> · {el.raio_vdw_alternativo_pm.origem}: {el.raio_vdw_alternativo_pm.valor} pm</span>
            {/if}
          </dd>
        {/each}
        <dt>Z_ef do {nomeSubnivel(zefSel.alvo)} (Slater)</dt>
        <dd>
          <span class="mono">{formatar(zefSel.zef, 2)}</span>
          <span class="legenda">
            · Clementi–Raimondi: {clementiSel === null ? 'sem dado (só até Z = 36)' : formatar(clementiSel, 3)}
          </span>
        </dd>
      </dl>
      <p class="legenda fonte">Fonte ({rotuloAtual}): {fonteDe(prop, tipoRaio)}</p>
      {#if temCalculadora}
        <button type="button" class="botao botao-secundario" onclick={levarACalculadora}>Calcular a Z_ef do {el.simbolo} passo a passo</button>
      {/if}
    </div>


  </div>
</section>

<style>
  .tabela-viva {
    display: grid;
    grid-template-columns: minmax(0, 1fr); /* a grade larga rola dentro do cartão, sem alargá-lo */
    gap: var(--espaco-3);
  }
  .topo h3 {
    margin: 0;
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
  }
  .linha-controle {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .linha-controle .rotulo {
    min-width: 9rem;
    color: var(--texto-secundario);
  }
  .teste .rotulo {
    color: var(--aviso);
  }
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  /* Pílulas de escolha: neutras; a escolhida usa o par da área (não é o botão principal da tela). */
  .pilula {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    color: var(--area);
  }
  .aviso-prop {
    margin: 0;
    max-width: var(--largura-leitura);
  }

  /* O cartão da tabela "sangra" para fora da coluna de texto no computador (até a largura do site),
     e a grade rola na horizontal quando não cabe (celular). */
  .sangria {
    justify-self: start;
    width: min(calc(100vw - 2 * var(--espaco-3)), calc(var(--largura-maxima) - 2 * var(--espaco-3)));
    margin-inline: calc(50% - min(calc(50vw - var(--espaco-3)), calc(var(--largura-maxima) / 2 - var(--espaco-3))));
  }
  .rolagem {
    overflow-x: auto;
    padding-block: var(--espaco-1);
    -webkit-overflow-scrolling: touch;
  }
  .grade {
    display: grid;
    grid-template-columns: var(--espaco-4) repeat(18, minmax(var(--altura-toque), 1fr));
    grid-template-rows: auto repeat(6, auto) var(--espaco-2) auto;
    gap: var(--espaco-1);
    min-width: calc(var(--espaco-4) + 18 * var(--altura-toque) + 18 * var(--espaco-1));
  }
  .cab {
    align-self: end;
    justify-self: center;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .cab.serie {
    justify-self: end;
    align-self: center;
    padding-right: var(--espaco-1);
    font-family: var(--fonte-texto);
  }
  .elemento {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    min-width: var(--altura-toque);
    padding: 0;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: pointer;
    overflow: hidden;
  }
  .elemento:hover {
    border-color: var(--area);
  }
  .elemento.escolhido {
    outline: var(--contorno-foco) solid var(--area);
    outline-offset: calc(-1 * var(--contorno-foco));
  }
  .elemento:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: var(--borda-fina);
    z-index: 1;
  }
  /* sem dado: tracejado e fundo neutro hachurado (nunca a cor do "zero") */
  .elemento.sem-dado {
    border-style: dashed;
    border-color: var(--texto-secundario);
    background: repeating-linear-gradient(135deg, var(--fundo) 0 6px, var(--superficie) 6px 12px) !important;
    color: var(--texto-secundario) !important;
  }
  .elemento.apagado {
    opacity: 0.35;
  }
  .z {
    position: absolute;
    top: 2px;
    left: 4px;
    font-family: var(--fonte-mono);
    font-size: 0.625rem; /* 10 px: só o número atômico, pequeno de propósito */
    line-height: 1;
  }
  .simbolo {
    position: relative;
    font-weight: 700;
    font-size: var(--tamanho-rotulo);
    line-height: 1;
  }
  .elemento[data-modo='valor'] .simbolo,
  .elemento.sem-dado[data-modo='tamanho'] .simbolo {
    margin-top: var(--espaco-1);
  }
  .valor {
    position: absolute;
    bottom: 2px;
    font-family: var(--fonte-mono);
    font-size: 0.625rem;
    line-height: 1;
  }
  /* o círculo do modo "tamanho": diâmetro = raio relativo × largura da casa */
  .bola {
    position: absolute;
    width: calc(var(--d) * 92%);
    aspect-ratio: 1;
    border-radius: 50%;
    background: color-mix(in srgb, var(--area) var(--escala-2), var(--superficie));
    border: var(--borda-fina) solid var(--area);
  }

  .legenda-tabela {
    display: grid;
    gap: var(--espaco-1);
  }
  .legenda-tabela p {
    margin: 0;
  }
  .faixas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .faixas li {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
    font-family: var(--fonte-mono);
  }
  .amostra {
    width: var(--espaco-3);
    height: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: 4px;
  }
  .amostra.tracejada {
    border-style: dashed;
    border-color: var(--texto-secundario);
    background: repeating-linear-gradient(135deg, var(--fundo) 0 3px, var(--superficie) 3px 6px);
  }

  /* ----- ficha ----- */
  .ficha {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
  }
  .resumo-ficha {
    display: flex;
    align-items: center;
    gap: var(--espaco-3);
  }
  .simbolo-grande {
    display: grid;
    place-items: center;
    flex: none;
    width: var(--espaco-6);
    height: var(--espaco-6);
    border-radius: var(--raio-sm);
    background: var(--area-suave);
    color: var(--area);
    font-family: var(--fonte-titulo);
    font-size: var(--tamanho-h2);
    font-weight: 600;
  }
  .resumo-texto {
    display: grid;
    flex: 1 1 10rem; /* se não couber ao lado do botão, o botão desce para a linha de baixo */
  }
  .resumo-texto strong {
    color: var(--texto);
  }
  .detalhes {
    display: none;
  }
  .detalhes.aberta {
    display: grid;
    gap: var(--espaco-2);
  }
  dl {
    display: grid;
    grid-template-columns: minmax(8rem, auto) 1fr;
    gap: var(--espaco-1) var(--espaco-3);
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
  dt {
    color: var(--texto-secundario);
  }
  dd {
    margin: 0;
  }
  .vazio {
    color: var(--texto-secundario);
  }
  .fonte {
    margin: 0;
    overflow-wrap: anywhere;
  }

  /* Celular: a ficha fica presa embaixo (acima da barra de navegação) enquanto a tabela está na tela. */
  @media (max-width: 767px) {
    .ficha {
      position: sticky;
      bottom: calc(var(--altura-toque) + var(--espaco-3) + env(safe-area-inset-bottom));
      z-index: 2;
      max-height: 45vh;
      overflow-x: hidden;
      overflow-y: auto;
      box-shadow: 0 -4px 16px color-mix(in srgb, var(--texto) 12%, transparent);
    }
    dl {
      grid-template-columns: 1fr;
    }
    /* no celular o resumo quebra a linha: o botão desce em vez de sair do cartão */
    .resumo-ficha {
      flex-wrap: wrap;
      gap: var(--espaco-2);
    }
    .simbolo-grande {
      width: var(--espaco-5);
      height: var(--espaco-5);
      font-size: var(--tamanho-h3);
    }
    .alternar-ficha {
      margin-left: auto;
    }
    dd {
      margin-bottom: var(--espaco-1);
    }
    .linha-controle .rotulo {
      min-width: 100%;
    }
  }
  /* Computador: a ficha completa fica sempre aberta, sem o botão de alternar. */
  @media (min-width: 768px) {
    .detalhes {
      display: grid;
      gap: var(--espaco-2);
    }
    .alternar-ficha {
      display: none;
    }
  }
</style>
