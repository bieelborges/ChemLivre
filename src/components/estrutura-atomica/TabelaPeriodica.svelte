<script lang="ts">
  // ============================================================
  // TabelaPeriodica.svelte — a "Tabela periódica viva" (recurso âncora do módulo 1).
  // GENÉRICA: os módulos 8, 14 e 15 a reaproveitam (prop `elementos` destaca um conjunto; `area` troca a cor).
  //
  // O aluno escolhe a PROPRIEDADE (raio, energia de ionização, afinidade, eletronegatividade, Z_ef) e COMO ver.
  // Os três jeitos de ver se COMBINAM (ligue quantos quiser, ao mesmo tempo):
  //  - tamanho: o CARTÃO de cada elemento encolhe ou cresce com o valor (de 20% a 100% da casa), em qualquer propriedade;
  //  - cor: 6 faixas, da mais fraca (menor valor) à mais forte (maior, a cor da área pura), com legenda;
  //  - valor: o número escrito no cartão.
  // Tocar num elemento abre a FICHA num CARTÃO (popover) junto dele, igual ao dos termos do glossário (Termo.astro):
  // Esc ou clique fora fecham e o foco volta ao elemento. A tabela pode ficar "deformada": o tamanho dos cartões
  // varia muito de propósito (de 20% a 100% da casa), como na "tabela periódica da abundância relativa".
  //
  // Regras que esta tela segue:
  //  - a química mora em src/lib/estrutura-atomica.ts; aqui só se LÊ (valorDe, celulasDeEscala...);
  //  - "sem dado" NUNCA vira zero: a casa fica tracejada e a ficha diz por quê (pendente ou a fonte não traz);
  //  - teclado: as setas movem o foco entre os elementos, Enter (ou espaço) abre a ficha; Home/End vão ao
  //    começo e ao fim da linha. Só uma casa recebe Tab (foco "itinerante"), para não obrigar 86 tabs.
  //  - a cor nunca é a única pista: o modo "valor" e a ficha dão o número, e a legenda dá as faixas.
  // ============================================================
  import './escala.css';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import EspectroLegenda from '../visuais/EspectroLegenda.svelte';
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
    tamanhoDaCasa,
    TAMANHO_MINIMO_DA_CASA,
    usaExtensaoSlater,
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
  const TODOS_OS_MODOS: Modo[] = ['tamanho', 'cor', 'valor'];
  interface Props {
    /** propriedade mostrada ao abrir */
    propriedade?: Propriedade;
    /** como mostrar ao abrir: um modo ou vários juntos (padrão: tamanho e cor para o raio, cor para as outras) */
    modo?: Modo | Modo[];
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

  const modosPadrao = (p: Propriedade): Modo[] => (p === 'raio' ? ['tamanho', 'cor'] : ['cor']);
  let prop = $state<Propriedade>(propriedade);
  // Os modos ligados: uma lista, porque podem estar vários juntos.
  let modosLigados = $state<Modo[]>(modo === undefined ? modosPadrao(propriedade) : Array.isArray(modo) ? modo : [modo]);
  const ligado = (m: Modo) => modosLigados.includes(m);
  function alternarModo(m: Modo) {
    modosLigados = ligado(m) ? modosLigados.filter((x) => x !== m) : TODOS_OS_MODOS.filter((x) => x === m || modosLigados.includes(x));
  }
  let tipoRaio = $state<TipoDeRaio>(raio);

  // Quais elementos estão em destaque (null = todos).
  const destacados = $derived(
    elementos ? new Set(elementos.map((x) => (typeof x === 'number' ? x : porSimbolo(x)?.Z)).filter(Boolean)) : null,
  );
  const inicial = elementos?.length ? (typeof elementos[0] === 'number' ? elementos[0] : (porSimbolo(elementos[0])?.Z ?? 1)) : 1;
  let selecionado = $state<number>(inicial); // elemento da ficha
  let focado = $state<number>(inicial); // elemento com o foco do teclado
  let grade: HTMLDivElement | undefined = $state(); // a grade dos elementos (para mover o foco pelo teclado)
  let cartaoFicha: CartaoItem | undefined = $state(); // o cartão (popover) da ficha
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
  const tamanhos = $derived(tamanhoDaCasa(numeros));
  const info = $derived(PROPRIEDADES[prop]);
  const semDado = $derived(leituras.filter((l) => l.valor === null).length);
  const maior = $derived.by(() => {
    let k = -1;
    numeros.forEach((v, i) => {
      if (v !== null && (k < 0 || v > (numeros[k] as number))) k = i;
    });
    return k >= 0 ? ELEMENTOS[k] : null;
  });
  function trocarPropriedade(p: Propriedade) {
    prop = p; // os modos que o aluno ligou continuam: assim ele compara propriedades do mesmo jeito
  }

  const ROTULO_MODO: Record<Modo, string> = { tamanho: 'Tamanho', cor: 'Cor', valor: 'Valor' };
  const descricaoDosModos = $derived(modosLigados.length ? TODOS_OS_MODOS.filter(ligado).map((m) => ROTULO_MODO[m].toLowerCase()).join(' + ') : 'só o símbolo');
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
  // ---------- ficha: o cartão colado ao elemento é o componente compartilhado CartaoItem ----------
  function escolher(Z: number, alvo: HTMLElement) {
    selecionado = Z;
    focado = Z;
    cartaoFicha?.abrir(alvo);
  }
  function fecharFicha() {
    cartaoFicha?.fechar();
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
    fecharFicha();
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
            {p === 'raio' ? 'Raio' : p === 'ei' ? 'Energia de ionização' : p === 'afinidade' ? 'Afinidade eletrônica' : p === 'eletronegatividade' ? 'Eletronegatividade' : ''}{#if p === 'zef'}Z<sub>ef</sub> (Slater){/if}
          </button>
        {/each}
      </div>
    </div>
    <div class="linha-controle" role="group" aria-label="Mostrar como (pode ligar vários juntos)">
      <span class="rotulo">Mostrar como</span>
      <div class="pilulas">
        {#each TODOS_OS_MODOS as m}
          <button type="button" class="pilula" aria-pressed={ligado(m)} onclick={() => alternarModo(m)}>{ROTULO_MODO[m]}</button>
        {/each}
      </div>
      <span class="legenda dica-modos">Ligue quantos quiser ao mesmo tempo.</span>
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
  <details class="aviso-prop">
    <summary>Sobre esta propriedade (definição, fonte e convenção)</summary>
    <p class="legenda">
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
  </details>

  <!-- ===== a tabela ===== -->
  <p class="dica-rolagem">Role a tabela para o lado: os grupos 13 a 18 ficam à direita.</p>
  <div class="rolagem">
      <div class="grade" class:ampla={ligado('tamanho')} bind:this={grade} role="group" aria-label={`Tabela periódica: ${rotuloAtual}, mostrando ${descricaoDosModos}`}>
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
            style={`grid-column: ${COLUNA_GRADE(pos.coluna)}; grid-row: ${LINHA_GRADE(pos.linha)};`}
            tabindex={e.Z === focado ? 0 : -1}
            aria-pressed={e.Z === selecionado}
            aria-haspopup="dialog"
            aria-label={`${e.nome}, ${e.simbolo}, Z ${e.Z}: ${rotuloAtual} ${textoDaLeitura(i)}`}
            onclick={(ev) => escolher(e.Z, ev.currentTarget)}
            onkeydown={(ev) => tecla(ev, e.Z)}
            onfocus={() => (focado = e.Z)}
          >
            <!-- a casa é fixa (a área de toque); o CARTÃO dentro dela é que muda de tamanho e de cor -->
            <span
              class="card"
              class:com-cor={ligado('cor') && l.valor !== null}
              style={`${ligado('tamanho') && t !== null ? `--d: ${t};` : ''}${ligado('cor') && l.valor !== null ? ` background: ${c.fundo}; color: ${t !== null && ligado('tamanho') && t < 0.55 ? 'var(--texto)' : c.texto};` : ''}`}
              aria-hidden="true"
            >
              {#if !ligado('tamanho')}<span class="z">{e.Z}</span>{/if}
              <span class="simbolo">{e.simbolo}</span>
              {#if ligado('valor') || (l.valor === null && ligado('tamanho'))}
                <span class="valor">{l.valor === null ? 's/d' : formatar(l.valor, info.casas)}</span>
              {/if}
            </span>
          </button>
        {/each}
      </div>
  </div>

  <!-- ===== legenda ===== -->
  <div class="legenda-tabela legenda" aria-label="Legenda">
    {#if ligado('cor')}
      <EspectroLegenda {faixas} casas={info.casas} unidade={info.unidade || (prop === 'eletronegatividade' ? 'Pauling' : '')} />
    {/if}
    {#if ligado('tamanho')}
      <p>
        Tamanho: o cartão do menor valor tem {Math.round(TAMANHO_MINIMO_DA_CASA * 100)}% da largura da casa e o do maior tem a casa inteira
        {#if maior}(o maior é o {maior.nome}: {comUnidade(numeros[ELEMENTOS.indexOf(maior)] as number, info.casas, info.unidade)}){/if};
        entre eles a variação é linear. É uma escala de comparação, não o tamanho real: o valor exato está na ficha.
      </p>
    {/if}
    {#if ligado('valor')}
      <p>Valores em {info.unidade || 'unidades da escala'}{prop === 'eletronegatividade' ? ' de Pauling' : ''}; "s/d" = sem dado (nunca zero).</p>
    {/if}
    {#if modosLigados.length === 0}<p>Ligue Tamanho, Cor ou Valor para ver a propriedade na tabela.</p>{/if}
    {#if semDado > 0}<p>{semDado} {semDado === 1 ? 'elemento' : 'elementos'} sem dado para esta propriedade.</p>{/if}
    <p>Toque num elemento para abrir a ficha dele.</p>
  </div>

  <!-- ===== ficha do elemento: cartão (popover) junto do elemento clicado ===== -->
  <CartaoItem bind:this={cartaoFicha} rotulo={`Ficha: ${el.nome}`}>
    <div class="ficha-titulo">
      <span class="simbolo-grande" aria-hidden="true">{el.simbolo}</span>
      <span><strong>{el.nome}</strong> <span class="mono">Z = {el.Z}</span></span>
    </div>
      <p class="atual">
        {prop === 'raio' ? rotuloDoRaio[0].toUpperCase() + rotuloDoRaio.slice(1) : info.rotulo}:
        <span class="mono">{textoDaLeitura(ELEMENTOS.indexOf(el))}</span>
        {#if leituraSel.valor === null && leituraSel.nota}<span class="legenda"> ({leituraSel.nota})</span>{/if}
      </p>
      <dl>
        <div><dt>Configuração</dt>
        <dd class="mono">{comSobrescritos(el.configuracao)}</dd></div>
        <div><dt>Grupo · período · bloco</dt>
        <dd>{el.grupo ?? `série dos ${el.serie ?? 'lantanídeos'}`} · {el.periodo} · {el.bloco}</dd></div>
        <div><dt>Massa atômica</dt>
        <dd>
          <span class="mono">{el.massa_atomica === null ? 'sem dado' : `${virgula(el.massa_atomica)} u`}</span>
          {#if el.massa_nota}<span class="legenda"> ({el.massa_nota})</span>{/if}
        </dd></div>
        {#each [['Raio covalente', linhaDaFicha(el, 'raio', 'covalente')], ['Raio de van der Waals', linhaDaFicha(el, 'raio', 'vdw')], ['1ª energia de ionização', linhaDaFicha(el, 'ei')], ['Afinidade eletrônica', linhaDaFicha(el, 'afinidade')], ['Eletronegatividade (Pauling)', linhaDaFicha(el, 'eletronegatividade')]] as [nome, linha]}
          {@const ln = linha as ReturnType<typeof linhaDaFicha>}
          <div><dt>{nome}</dt>
          <dd>
            <span class="mono" class:vazio={ln.vazio}>{ln.texto}</span>
            {#if ln.nota}<span class="legenda"> ({ln.nota})</span>{/if}
            {#if nome === 'Raio de van der Waals' && el.raio_vdw_alternativo_pm}
              <span class="legenda"> · {el.raio_vdw_alternativo_pm.origem}: {el.raio_vdw_alternativo_pm.valor} pm</span>
            {/if}
          </dd></div>
        {/each}
        <div class="larga"><dt>Z<sub>ef</sub> do {nomeSubnivel(zefSel.alvo)} (Slater)</dt>
        <dd>
          <span class="mono">{formatar(zefSel.zef, 2)}</span>
          <span class="legenda">
            · Clementi–Raimondi: {clementiSel === null ? 'sem dado (só até Z = 36)' : formatar(clementiSel, 3)}
          </span>
          {#if usaExtensaoSlater(el)}
            <span class="legenda aviso-extensao">
              Atenção: para este elemento o cálculo usa uma continuação nossa dos grupos de Slater, (6s, 6p) e seguintes; o livro para em
              "(5d) e assim por diante" (Miessler, 5ª ed., p. 30).
            </span>
          {/if}
        </dd></div>
      </dl>
      <p class="legenda fonte">Fonte ({rotuloAtual}): {fonteDe(prop, tipoRaio)}</p>
      {#if temCalculadora}
        <button type="button" class="botao botao-secundario" onclick={levarACalculadora}>Calcular a Z<sub>ef</sub> do {el.simbolo} passo a passo</button>
      {/if}
  </CartaoItem>
</section>

<style>
  .tabela-viva {
    position: relative; /* base de posicionamento do cartão */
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
  .dica-modos {
    margin: 0;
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

  /* O cartão ocupa só a coluna da figura (a cena já tem a legenda à direita e já sai da coluna de leitura);
     se a grade não couber, ela rola na horizontal DENTRO do cartão, nunca para fora da tela. */
  .sangria {
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .rolagem {
    overflow-x: auto;
    max-width: 100%;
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
  /* telas largas: a coluna da figura é mais estreita (legenda à direita); casas um pouco menores bastam */
  @media (min-width: 960px) {
    .grade:not(.ampla) {
      grid-template-columns: var(--espaco-4) repeat(18, minmax(2.1rem, 1fr));
      min-width: calc(var(--espaco-4) + 18 * 2.1rem + 18 * var(--espaco-1));
    }
  }
  /* com o Tamanho ligado a tabela fica mais larga (e pode ficar "deformada"): os cartões grandes precisam de espaço */
  .grade.ampla {
    grid-template-columns: var(--espaco-4) repeat(18, minmax(3.5rem, 1fr));
    min-width: calc(var(--espaco-4) + 18 * 3.5rem + 18 * var(--espaco-1));
  }
  /* Telas largas: a grade SEMPRE cabe na largura da figura (18 grupos visíveis, sem rolagem escondida).
     Cada casa encolhe junto (36 px ou mais num cartão de 780 px, acima dos 24 px mínimos para mouse). */
  @media (min-width: 960px) {
    .grade,
    .grade.ampla {
      grid-template-columns: var(--espaco-4) repeat(18, minmax(0, 1fr));
      min-width: 0;
    }
    .elemento {
      min-width: 0;
    }
    .dica-rolagem {
      display: none;
    }
  }
  .dica-rolagem {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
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
  /* A casa é fixa (área de toque, sem fundo); o CARTÃO dentro dela muda de tamanho (--d) e de cor. */
  .elemento {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    min-width: var(--altura-toque);
    padding: 0;
    border: 0;
    background: none;
    color: var(--texto);
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .card {
    position: relative;
    display: grid;
    place-items: center;
    align-content: center;
    gap: 1px;
    width: calc(var(--d, 1) * 100%);
    aspect-ratio: 1;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    transition: width 0.2s ease; /* o cartão cresce e encolhe ao trocar de propósito */
  }
  /* sem cor ligada, mas com tamanho: o cartão leva a cor suave da área, para o tamanho aparecer */
  .elemento:hover .card {
    border-color: var(--area);
  }
  .elemento.escolhido .card {
    outline: var(--contorno-foco) solid var(--area);
    outline-offset: 1px;
  }
  .elemento:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: var(--borda-fina);
    z-index: 1;
  }
  /* sem dado: tracejado e fundo neutro hachurado (nunca a cor do "zero") */
  .elemento.sem-dado .card {
    border-style: dashed;
    border-color: var(--texto-secundario);
    background: repeating-linear-gradient(135deg, var(--fundo) 0 6px, var(--superficie) 6px 12px);
    color: var(--texto-secundario);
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
    font-weight: 700;
    font-size: var(--tamanho-rotulo);
    line-height: 1;
  }
  .valor {
    font-family: var(--fonte-mono);
    font-size: 0.625rem;
    line-height: 1;
  }
  @media (prefers-reduced-motion: reduce) {
    .card {
      transition: none;
    }
  }

  .legenda-tabela {
    display: grid;
    gap: var(--espaco-1);
  }
  .legenda-tabela p {
    margin: 0;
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

  /* ----- ficha: o cartão em si é o CartaoItem; aqui só o conteúdo ----- */
  .ficha-titulo {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
    color: var(--texto);
  }
  .simbolo-grande {
    display: grid;
    place-items: center;
    flex: none;
    width: var(--espaco-5);
    height: var(--espaco-5);
    border-radius: var(--raio-sm);
    background: var(--area-suave);
    color: var(--area);
    font-family: var(--fonte-titulo);
    font-size: var(--tamanho-h3);
    font-weight: 600;
  }
  /* a ficha em GRADE de pares (nome em cima, valor embaixo): mais colunas, menos altura */
  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: var(--espaco-2) var(--espaco-3);
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
  dl > div.larga {
    grid-column: 1 / -1;
  }
  .aviso-prop summary {
    cursor: pointer;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .aviso-prop p {
    margin: var(--espaco-1) 0 0;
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

  @media (max-width: 767px) {
    .linha-controle .rotulo {
      min-width: 100%;
    }
  }
</style>
