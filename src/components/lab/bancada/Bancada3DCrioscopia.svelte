<script lang="ts">
  // ============================================================
  // Bancada3DCrioscopia.svelte — a bancada 3D do ponto de congelamento.
  // Liga o MOTOR (src/lab/motor/crioscopia.svelte.ts) à CENA (src/lab/cena/cenaCrioscopia.ts).
  // Gestos centrais: arrastar o tubo ao gelo e de volta, puxar o agitador e levar as duas retas até a quebra.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/crioscopia.json';
  import { criarCenaCrioscopia, type CenaCrioscopia, type EstadoCena } from '../../../lab/cena/cenaCrioscopia';
  import { NOMES, SIM, TRATAMENTOS, type BancadaCrioscopia, type Rumo, type Soluto } from '../../../lab/motor/crioscopia.svelte';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import ContaCrioscopia from './ContaCrioscopia.svelte';
  import GraficoCrioscopia from './GraficoCrioscopia.svelte';
  import LupaCrioscopia from './LupaCrioscopia.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaCrioscopia; aoQuadro: (alvo: string) => void } = $props();

  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-ciclo': 0, 'frasco-naftaleno': 1, 'frasco-desconhecido': 2 };
  const solutoDe: Record<string, Soluto> = { 'frasco-naftaleno': 'naftaleno', 'frasco-desconhecido': 'desconhecido' };

  let palco: HTMLDivElement;
  let cena = $state<CenaCrioscopia | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  let erro = $state('');
  let painel = $state<'grafico' | 'conta' | 'lupa' | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaCrioscopia(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { c.arrumarTubo(); if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    c.aoMergulhar(() => void mergulhar());
    c.aoAquecer(() => aquecer());
    c.aoAgitar((liga) => b.agitar(liga));
    c.aoSoltarResiduo((_item, destino) => b.esvaziar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const pts = $derived(b.onde === 'gelo' ? b.curvaVisivel : []);
  const T = $derived(b.onde === 'gelo' ? (pts.at(-1)?.T ?? null) : null);
  const usado = $derived((b.ensaios.puro || b.solvente !== null ? 1 : 0) + (b.contaFeita && b.noTubo?.tipo !== 'naftaleno' && (b.solvente !== null || b.recolhido) ? 1 : 0));
  const estado = $derived<EstadoCena>({
    solvente: b.solvente,
    solido: b.solido,
    parede: !!b.noTubo?.parede,
    onde: b.onde,
    agitando: b.agitador && b.onde === 'gelo' && !!b.corrida && !reduz,
    po: b.barquinha?.m ?? 0,
    tela: { T, pts, fim: SIM.fim_s, faixa: [0, 12] },
    rotTubo: b.solvente === null ? '' : b.noTubo ? `+ ${fmt(b.noTubo.m, 2)} g de ${NOMES[b.noTubo.tipo]}` : `<b>${fmt(b.solvente, 2)} g</b> de cicloexano`,
    niveis: { ciclo: 0.85 - 0.12 * usado, naftaleno: b.ensaios.naftaleno || b.noTubo ? 0.52 : 0.56, desconhecido: b.ensaios.desconhecido ? 0.36 : 0.4 },
    niveisBombonas: { organico: b.recolhido ? 0.3 : b.contaFeita && b.noTubo?.tipo !== 'naftaleno' ? 0.2 : 0.1, aquoso: 0.1 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => { cena?.modoDescarte(b.podeDescartar); cena?.definirArrastaveis(b.podeDescartar ? ['tubo'] : []); });

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    cena?.arrumarTubo();
    jan.limpar();
  });
  // o painel acompanha a etapa: gráfico para ler a mistura, conta para fechar o ΔH
  $effect(() => { if (b.ultimo && b.corrida) painel = 'grafico'; });
  $effect(() => {
    const id = b.concluido ? '' : b.atual.id;
    if (id === 'conta' || id === 'identificar') painel = 'conta';
    else if (id === 'ler-puro' || id === 'ler-quebra') painel = 'grafico';
    else if (id === 'soluto' || id === 'residuos') painel = null;
  });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || b.corrida || ocupado) return null;
    if (b.onde === 'gelo' && b.comDefeito(b.ultimo)) return 'tubo';
    if (b.podeDescartar) return 'tubo';
    /** pesar, juntar, lavar e mergulhar: igual para os dois sólidos */
    const preparar = (s: Soluto): string | null => {
      if (b.lendo) return null;
      if (b.onde === 'gelo') return 'tubo';
      if (b.solvente === null) return 'frasco-ciclo';
      if (!b.noTubo) return b.barquinha ? 'barquinha' : `frasco-${s}`;
      return b.noTubo.parede || b.agitador ? 'tubo' : 'agitador';
    };
    switch (b.atual.id) {
      case 'fichas': case 'solvente': return 'frasco-ciclo';
      case 'curva-puro': return b.agitador ? 'tubo' : 'agitador';
      case 'soluto': case 'curva-solucao': return preparar('naftaleno');
      case 'desconhecido': return preparar('desconhecido');
      case 'residuos': return 'tubo';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (b.corrida) return 'Siga a temperatura no gráfico.';
    if (ocupado) return 'Acompanhe na bancada.';
    switch (proximo) {
      case 'frasco-ciclo': return b.fichasLidas ? 'Toque no cicloexano e ponha 20 g no tubo.' : 'Toque no cicloexano e confirme a leitura das fichas.';
      case 'frasco-naftaleno': case 'frasco-desconhecido': return `Toque no ${NOMES[b.solutoDaVez]} e pese de 0,15 a 0,30 g.`;
      case 'barquinha': return 'Toque na barquinha e junte o sólido ao tubo.';
      case 'agitador': return 'Puxe a alça do agitador de arame para ligá-lo.';
      case 'tubo':
        if (b.podeDescartar) return 'Arraste o tubo até a bombona de orgânicos não halogenados.';
        if (b.onde === 'gelo') return 'Arraste o tubo para fora do gelo: o calor da mão derrete.';
        if (b.noTubo?.parede) return 'Toque no tubo e gire, para o líquido lavar a parede.';
        return b.faltaPrever ? 'Toque no tubo e faça a previsão.' : 'Arraste o tubo até o banho de gelo.';
      default: return b.atual.id === 'conta' ? 'Na conta, passe cada ficha para o lado certo da fração.' : b.atual.id === 'identificar' ? 'Na régua, toque no candidato mais perto do seu valor.' : b.atual.id === 'ler-puro' ? 'No gráfico, leve a alça 2 até o patamar.' : 'No gráfico, leve a alça 2 até logo depois da volta da temperatura.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-ciclo', nome: 'Cicloexano', sobre: 'O solvente. Congela perto de 6,7 °C e tem constante crioscópica grande.' },
    { id: 'frasco-naftaleno', nome: 'Naftaleno', sobre: 'Soluto conhecido, C₁₀H₈: serve para testar o método.' },
    { id: 'frasco-desconhecido', nome: 'Desconhecido', sobre: 'Um sólido que se dissolve em cicloexano. Qual é a massa molar dele?' },
    { id: 'balanca', nome: 'Balança', sobre: 'Quatro casas, dentro da capela.' },
    { id: 'barquinha', nome: 'Barquinha', sobre: 'Vidro de relógio que leva o sólido da balança ao tubo.' },
    { id: 'tubo', nome: 'Tubo', sobre: 'Tubo de 25 × 150 mm com rolha. Vai dentro de outro maior, com ar entre os dois.' },
    { id: 'agitador', nome: 'Agitador de arame', sobre: 'Sobe e desce em volta da sonda e deixa a temperatura igual no tubo todo.' },
    { id: 'banho-gelo', nome: 'Banho de gelo', sobre: 'Gelo e água, 0 °C. O ar da camisa faz o frio chegar devagar.' },
    { id: 'termometro', nome: 'Termômetro digital', sobre: 'Sonda de aço, uma leitura a cada 3 s.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Orgânicos não halogenados; ácidos e bases aquosos.' },
    { id: 'pia', nome: 'Pia', sobre: 'Nada daqui vai para ela.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a.startsWith('residuo-') ? 'bombonas' : ['porta', 'display', 'tara', 'prato'].includes(a) ? 'balanca' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-orgânico não halogenado' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { tubo: 2.2, agitador: 2.2, barquinha: 4, 'banho-gelo': 2, balanca: 1.8, termometro: 2, pia: 2.2, 'residuo-orgânico não halogenado': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { solvente: ['balanca'], soluto: ['balanca', 'tubo'], 'curva-solucao': ['tubo'], desconhecido: ['balanca', 'tubo'] };
  const ROT_OBJ: Record<string, string> = { tubo: 'tubo', balanca: 'balanca', barquinha: 'balanca', 'frasco-naftaleno': 'balanca', 'frasco-desconhecido': 'balanca' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  const RUMOS: { id: Rumo; nome: string }[] = [{ id: 'sobe', nome: 'sobe' }, { id: 'igual', nome: 'fica igual' }, { id: 'desce', nome: 'desce' }];

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-ciclo', legenda: 'Primeiro, as fichas. O vapor do cicloexano pega fogo fácil: capela ligada e nenhuma chama por perto.' },
    solvente: { cam: 'balanca', legenda: 'Vinte gramas de cicloexano no tubo. O valor exato da balança vai para o caderno.' },
    agitar: { cam: 'tubo', legenda: 'O agitador de arame fica subindo e descendo. Ele evita que o líquido esfrie demais antes de congelar.' },
    'curva-puro': { cam: 'termometro', legenda: 'Tubo no gelo. A temperatura cai, passa um pouco do ponto, volta e para: o solvente puro congela num patamar.' },
    'ler-puro': { cam: 'termometro', legenda: 'Uma reta no líquido, outra no patamar. Onde se cruzam está o ponto de congelamento deste termômetro.' },
    soluto: { cam: 'tubo', legenda: 'O calor da mão derrete o sólido. Entram 0,20 g de naftaleno, mas parte do pó gruda na parede.' },
    lavar: { cam: 'tubo', legenda: 'Giramos o tubo e o líquido lava o vidro. Pó seco na parede não conta como soluto.' },
    'curva-solucao': { cam: 'termometro', legenda: 'De volta ao gelo. Agora o ponto é mais baixo e não há patamar: só o solvente vira sólido, e o resto se concentra.' },
    'ler-quebra': { cam: 'termometro', legenda: 'A segunda reta fica logo depois da volta. No fim da curva, a solução já é outra.' },
    conta: { cam: 'tubo', legenda: 'A constante e a massa do soluto em cima; ΔT e a massa do solvente embaixo. Sobra g/mol, perto de 128.' },
    trocar: { cam: 'frasco-desconhecido', legenda: 'O método funcionou com um sólido conhecido. Tubo limpo, solvente novo e 0,20 g do desconhecido.' },
    desconhecido: { cam: 'termometro', legenda: 'A mesma massa derruba menos a temperatura. Há menos moléculas: cada uma pesa mais.' },
    identificar: { cam: 'frasco-desconhecido', legenda: 'Perto de 154 g/mol: entre os três candidatos, bifenila.' },
    residuos: { cam: 'bombonas', legenda: 'Tudo derretido vai para a bombona de orgânicos não halogenados. Na pia, nunca.' },
  };
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
    const n = cenaNome(nome);
    cena.anticolisaoRotulos([n]);
    void cena.focarObjeto(n, MARGEM[n] ?? 2.4);
  }
  $effect(() => { if (b.modo !== 'demonstracao') { demo.zerar(); rep?.parar(); } });

  // ---------- ações ----------
  /** chama fn(0..1) por `ms`, no ritmo da tela */
  const quadros = (ms: number, fn: (k: number) => void) => new Promise<void>((fim) => {
    const dur = reduz ? 60 : ms;
    let ini = 0;
    const passo = (t: number) => {
      ini ||= t;
      const k = Math.min(1, (t - ini) / dur);
      fn(k);
      if (k < 1) requestAnimationFrame(passo); else fim();
    };
    requestAnimationFrame(passo);
  });
  async function encher() {
    if (ocupado || !b.pesarSolvente()) return;
    ocupado = true;
    jan.verVisao('capela');
    try { await cena?.encher(b.solvente!); } finally { ocupado = false; }
  }
  async function juntar() {
    if (ocupado || !b.juntar()) return;
    ocupado = true;
    jan.verVisao('geral');
    try { await cena?.juntar(); } finally { ocupado = false; }
  }
  async function lavar() {
    if (ocupado || !b.noTubo?.parede) return;
    ocupado = true;
    try { await cena?.girar(); b.lavarParede(); } finally { ocupado = false; }
  }
  function aquecer() { if (!ocupado && !b.aquecer()) cena?.arrumarTubo(); }
  async function mergulhar() {
    if (ocupado) return;
    if (b.faltaPrever) { cena?.arrumarTubo(); void jan.escolher('tubo'); }
    if (!b.mergulhar()) { cena?.arrumarTubo(); return; }
    ocupado = true;
    const g = b.geracao;
    jan.verVisao('gelo');
    try { await quadros(8000, (f) => { if (g === b.geracao) b.avancar(f); }); } finally { ocupado = false; }
  }
  function pesar(tipo: Soluto, m: number) { if (!ocupado) b.pesarSoluto(tipo, m); }
  const alternar = (p: 'grafico' | 'conta' | 'lupa') => (painel = painel === p ? null : p);
</script>

<div class="bancada3d">
  <div class="moldura">
  <div class="palco" bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <div class="topo-palco">
      {#if !b.concluido && guiado && !objetoSel && b.modo !== 'demonstracao'}
        <div class="balao" aria-live="polite">
          <p><strong>{b.atual.titulo}.</strong> {dica}</p>
          <details>
            <summary class="legenda">Por quê?</summary>
            <p class="legenda">{b.atual.instrucao}</p>
          </details>
        </div>
      {:else}
        <span></span>
      {/if}
      <div class="cantos" role="group" aria-label="Câmera e painéis">
        <button type="button" class="mini" onclick={() => jan.verVisao('geral')}>Visão geral</button>
        <button type="button" class="mini" onclick={() => jan.verVisao('quadros')}>Quadros</button>
        <button type="button" class="mini" aria-pressed={painel === 'grafico'} onclick={() => alternar('grafico')}>Gráfico</button>
        <button type="button" class="mini" aria-pressed={painel === 'conta'} onclick={() => alternar('conta')}>Conta</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS no PubChem</a>. {links[ficha[id]].frases}.</p>
        {/if}
        {#if id === 'tubo' && b.faltaPrever && !b.noTubo?.parede}
          <div class="prever" role="group" aria-label="Previsão">
            <p>Com naftaleno dissolvido, o ponto de congelamento do cicloexano…</p>
            {#each RUMOS as m}<button type="button" class="mini" onclick={() => b.prever(m.id)}>{m.nome}</button>{/each}
          </div>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => b.lerFichas()}>Li as fichas e vou usar EPI</button>
          {:else if id === 'frasco-ciclo'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.solvente !== null} onclick={encher}>{b.solvente !== null ? 'No tubo ✓' : 'Pesar 20 g no tubo'}</button>
          {:else if solutoDe[id]}
            {@const s = solutoDe[id]}
            {#if b.noTubo?.tipo === s}<p class="mono">{fmt(b.noTubo.m, 2)} g no tubo</p>
            {:else if b.marcado('puro') && b.solutoDaVez === s}
              <p class="mono">na balança: {fmt(b.barquinha?.m ?? 0, 2)} g</p>
              <div class="regua"><Regua valor={b.barquinha?.m ?? 0} min={SIM.soluto_min_g} max={SIM.soluto_max_g} passo={0.01} marcas={[SIM.soluto_bom_min_g, SIM.soluto_bom_max_g]} rotulo="Massa do sólido" falado={(v) => `${fmt(v, 2)} gramas`} onmudou={(v) => pesar(s, v)} /></div>
              <button type="button" class="botao botao-principal" disabled={ocupado || !b.barquinha} onclick={juntar}>Juntar ao tubo</button>
            {:else}<p class="legenda">{s === 'naftaleno' ? (b.contaFeita ? 'Já medido.' : 'Entra depois da curva do solvente puro.') : 'Entra depois do naftaleno.'}</p>{/if}
          {:else if id === 'barquinha' || id === 'balanca'}
            <p class="mono">{b.barquinha ? `${fmt(b.barquinha.m, 4)} g de ${NOMES[b.barquinha.tipo]}` : 'vazia'}</p>
            {#if b.barquinha}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={juntar}>Juntar ao tubo</button>{/if}
          {:else if id === 'tubo'}
            <p class="mono">{b.solvente === null ? 'vazio' : `${fmt(b.solvente, 4)} g de cicloexano${b.noTubo ? ` + ${fmt(b.noTubo.m, 2)} g de ${NOMES[b.noTubo.tipo]}` : ''}`}</p>
            {#if b.podeDescartar}
              <div class="botoes" role="group" aria-label="Destino da solução">
                <span class="legenda">Esvaziar em:</span>
                {#each TRATAMENTOS as t}<button type="button" class="mini" onclick={() => b.esvaziar(t.id)}>{t.nome}</button>{/each}
              </div>
            {:else if b.onde === 'gelo'}
              <button type="button" class="botao botao-principal" disabled={!b.podeAquecer} onclick={aquecer}>Tirar do gelo e derreter na mão</button>
            {:else if b.solvente !== null}
              {#if b.noTubo?.parede}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={lavar}>Girar e lavar a parede</button>{/if}
              <button type="button" class={`botao ${b.noTubo?.parede ? 'botao-secundario' : 'botao-principal'}`} disabled={ocupado || (b.faltaPrever && !b.noTubo?.parede)} onclick={mergulhar}>Pôr no gelo</button>
            {/if}
          {:else if id === 'agitador'}
            <button type="button" class="botao botao-principal" aria-pressed={b.agitador} disabled={!!b.corrida} onclick={() => b.agitar(!b.agitador)}>{b.agitador ? 'Parar de agitar' : 'Agitar durante a curva'}</button>
          {:else if id === 'termometro'}
            <p class="mono">{T === null ? 'sonda no ar' : `${fmt(T, 1)} °C`}</p>
            <button type="button" class="botao botao-secundario" aria-pressed={painel === 'grafico'} onclick={() => alternar('grafico')}>{painel === 'grafico' ? 'Fechar o gráfico' : 'Ver o gráfico'}</button>
          {:else if id === 'bombonas'}
            <p class="legenda">Depois de cada medida, derreta o conteúdo e arraste o tubo até a bombona certa.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'grafico'}<GraficoCrioscopia {b} />{:else if painel === 'conta'}<ContaCrioscopia {b} />{:else}<LupaCrioscopia {b} />{/if}
    </div>
  {/if}
  </div>

  <div class="lista" role="toolbar" aria-label="Objetos da bancada">
    {#each QUADROS as q}
      <button type="button" class="mini" onclick={() => jan.escolher(q.id)}>{q.nome}</button>
    {/each}
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && proximo === o.id} aria-pressed={objetoSel?.id === o.id} onclick={() => jan.escolher(o.id)}>{o.nome}</button>
    {/each}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; o tempo da curva passa acelerado. Puxe a alça do agitador e arraste o tubo até o gelo e de volta; no fim, arraste-o até o descarte. Arraste o fundo para girar a câmera.</p>
</div>

<style>
  /* largura fixa e contorno no lugar da borda: medida arredondada quebrava o texto e cortava o botão */
  .palco :global(.acoes) { width: min(22rem, calc(100% - 16px)); border-width: 0; outline: var(--borda-fina) solid var(--borda); }
  .prever { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .prever p { flex-basis: 100%; }
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
