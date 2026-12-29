<script lang="ts">
  // ============================================================
  // Bancada3DGas.svelte — a bancada 3D do volume molar do hidrogênio (magnésio e ácido clorídrico).
  // Liga o MOTOR (src/lab/motor/volume-molar-gas.svelte.ts) à CENA (src/lab/cena/cenaGas.ts).
  // Gestos centrais: inverter o tubo, soltar as bolhas e mover o tubo até os níveis se igualarem.
  // ============================================================
  import { onMount, untrack } from 'svelte';
  import dados from '../../../data/lab/volume-molar-gas.json';
  import { criarCenaGas, type CenaGas, type EstadoCena } from '../../../lab/cena/cenaGas';
  import { DESTINOS, SIM, type BancadaGas } from '../../../lab/motor/volume-molar-gas.svelte';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import ControlesGas, { type Acoes } from './ControlesGas.svelte';
  import LupaGas from './LupaGas.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaGas; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-hcl': 0, fita: 1, tubo: 2 };

  let palco: HTMLDivElement;
  let cena = $state<CenaGas | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'etapa' | 'lupa';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaGas(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => { if (!ocupado) void jan.escolher(a); });
    c.anticolisaoRotulos([]);
    const vale = () => !ocupado && b.modo !== 'demonstracao';
    c.aoCortar((v) => { if (vale()) b.cortar(v); });
    c.aoInverter(() => { if (vale()) void ac.inverter(); });
    c.aoBater(() => { if (vale()) void ac.bater(); });
    c.aoLevar(() => { if (vale()) void ac.levar(); });
    c.aoMover((v) => { if (vale()) b.mover(v); });
    c.aoTempo((dt) => { if (!ocupado) b.passar(dt); });
    c.aoSoltarResiduo((_item, destino) => b.descartar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const sobra = $derived(b.extras.length >= 2 && !ocupado && !b.fora);
  const nivelado = $derived(Math.abs(b.gas.h) <= SIM.nivel_ok_cm);
  const estado = $derived<EstadoCena>({
    comp: b.comp_cm, lixada: b.lixada, fitaNaPlaca: !b.fechado, massa: b.pesada ? b.massa : null, acido: b.acido, agua: b.agua, fechado: b.fechado, invertido: b.invertido,
    gas: b.invertido ? b.gas.V : 0, resta: 1 - b.x, desce: b.invertido ? Math.min(1, b.s / SIM.descida_s) : 0, reagindo: b.invertido && b.s >= SIM.descida_s && b.x < 1 ? Math.max(0.25, 1 - b.x) : 0, presas: Math.ceil((b.presas / SIM.presas_mL) * 7),
    naProveta: b.naProveta, topo: b.topo, leitura: b.lido !== null ? `${fmt(b.lido, 1)} mL` : b.invertido && b.x > 0 ? `${fmt(b.gas.V, 1)} mL` : '',
    niveis: b.naProveta && b.lido === null ? (nivelado ? '<b>níveis iguais</b>' : `dentro <b>${fmt(Math.abs(b.gas.h), 1)} cm ${b.gas.h > 0 ? 'acima' : 'abaixo'}</b>`) : '',
    T: b.amb.T_C, P: b.amb.P_kPa, resSolucao: sobra, niveisBombonas: { aquosos: b.fora ? 0.26 : 0.14 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(sobra ? ['res-solucao'] : []));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { fita: 'etapa', prever: 'etapa', montar: 'etapa', reagir: 'etapa', nivelar: 'etapa', contas: 'etapa', repetir: 'etapa', residuos: 'etapa' };
  const painelDaEtapa = () => (painel = b.concluido ? 'etapa' : b.modo === 'livre' ? painel : (PAINEL[b.atual.id] ?? null));
  // cada etapa tem o seu lugar na bancada
  const VISAO: Record<string, string> = { fita: 'fita', prever: 'fita', montar: 'tubo', reagir: 'reagir', nivelar: 'nivel', contas: 'nivel', repetir: 'nivel', residuos: 'fim' };
  // na bancada livre a etapa não anda: a vista segue onde está o tubo
  const visaoDe = (id: string) => (b.modo !== 'livre' ? (VISAO[id] ?? null) : b.naProveta ? 'nivel' : b.invertido ? 'reagir' : b.previsto ? 'tubo' : b.fichasLidas ? 'fita' : null);
  $effect(() => { const id = b.atual.id; if (!ocupado) untrack(() => { painelDaEtapa(); const v = visaoDe(id); if (b.modo !== 'demonstracao' && !b.concluido && v) { jan.limpar(); jan.verVisao(v); } }); });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-hcl';
      case 'fita': return !b.lixada ? 'lixa' : 'fita';
      case 'prever': return null;
      case 'montar': return !b.acido ? 'frasco-hcl' : !b.agua ? 'agua-destilada' : 'fita';
      case 'reagir': return !b.invertido || (b.pronto && b.presas > 0) ? 'tubo' : b.frio ? 'proveta-alta' : null;
      case 'nivelar': return 'tubo';
      case 'residuos': return 'res-solucao';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    const id = b.atual.id;
    switch (id) {
      case 'fichas': return 'Toque no frasco de HCl e confirme a leitura das fichas.';
      case 'fita': return !b.lixada ? 'A fita está fosca: é óxido. Lixe.' : b.comp_cm * SIM.g_por_cm > 0.0402 ? 'Comprida demais. Arraste a ponta para encurtar.' : 'Brilhando. Agora pese.';
      case 'prever': return 'Uns centésimos de grama de metal. E quanto gás?';
      case 'montar': return !b.acido ? 'O ácido vai primeiro, no fundo.' : !b.agua ? 'Água devagar, pela parede.' : 'Feche com a rolha furada e a fita.';
      case 'reagir': return !b.invertido ? 'Vire o tubo dentro do béquer.' : b.s < SIM.descida_s ? 'O ácido, mais denso, está descendo.' : !b.pronto ? 'A fita some, e o gás empurra a água para fora.' : b.presas > 0 ? 'Há bolhas presas na parede. Bata de leve.' : b.frio ? 'Na temperatura da sala. Leve à proveta alta.' : 'O gás ainda está morno. Espere.';
      case 'nivelar': return nivelado ? 'Níveis iguais. Leia o volume.' : b.gas.h > 0 ? 'Dentro está mais alto. Desça o tubo.' : 'Dentro está mais baixo. Suba o tubo.';
      case 'contas': return 'Há água líquida no tubo. E no gás?';
      case 'repetir': return 'Uma medida é pouco. Mais duas fitas.';
      default: return 'A solução ainda é ácida. Arraste até o destino.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-hcl', nome: 'HCl 6 mol/L', sobre: '10 mL, em grande excesso.' },
    { id: 'agua-destilada', nome: 'Água', sobre: 'Completa o tubo por cima do ácido.' },
    { id: 'fita', nome: 'Fita de magnésio', sobre: 'Desenhada com o dobro do tamanho. Arraste para mudar o comprimento.' },
    { id: 'lixa', nome: 'Lixa', sobre: 'Tira o óxido, que pesa mas não solta gás.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Quatro casas: a fita pesa centésimos de grama.' },
    { id: 'tubo', nome: 'Tubo graduado', sobre: '50 mL, zero no fundo fechado. Mais largo que o real, para caber na cena.' },
    { id: 'proveta-alta', nome: 'Proveta alta', sobre: 'Funda o bastante para igualar os níveis.' },
    { id: 'estacao', nome: 'Temperatura e pressão', sobre: 'As condições desta sala.' },
    { id: 'res-solucao', nome: 'Solução usada', sobre: 'Ácido diluído e cloreto de magnésio.' },
    { id: 'bombonas', nome: 'Bombona e pia', sobre: 'Escolha o destino da solução.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a.startsWith('residuo-') || a === 'pia' ? 'bombonas' : a.startsWith('balanca') ? 'balanca' : a === 'bequer-tubo' ? 'tubo' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-ácidos/bases aquosos' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { 'agua-destilada': 3, fita: 4, lixa: 5, balanca: 2, tubo: 1.7, 'proveta-alta': 1.8, estacao: 3, 'res-solucao': 3.4, 'residuo-ácidos/bases aquosos': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { fita: ['fita', 'balanca'], prever: ['balanca'], reagir: ['tubo'], nivelar: ['tubo', 'nivel'], contas: ['tubo'], repetir: ['tubo'] };
  const ROT_OBJ: Record<string, string> = { fita: 'fita', balanca: 'balanca', tubo: 'tubo', 'proveta-alta': 'nivel' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-hcl', legenda: 'Ácido que queima e gás inflamável: óculos, luvas e nenhuma chama.' },
    fita: { cam: 'fita', legenda: 'Fita cortada, lixada e pesada: 0,0361 g de magnésio.' },
    prever: { cam: 'balanca', legenda: 'Quanto gás cabe nesse pedacinho de metal? Palpite: 35 mL.' },
    montar: { cam: 'tubo', legenda: 'Ácido no fundo, água por cima, rolha furada com a fita.' },
    reagir: { cam: 'tubo', legenda: 'O ácido desce, a fita some e o hidrogênio sobe. Depois, soltar as bolhas e esperar esfriar.' },
    nivelar: { cam: 'proveta-alta', legenda: 'Dentro e fora na mesma altura: agora a pressão do gás é a da sala.' },
    contas: { cam: 'tubo', legenda: 'O gás está úmido. Tirando o vapor de água, sobra a pressão do hidrogênio.' },
    repetir: { cam: 'tubo', legenda: 'Três fitas, três pontos, uma reta: o volume conta as moléculas.' },
    residuos: { cam: 'bombonas', legenda: 'A solução ainda é ácida: bombona de aquosos. O cobre volta ao uso.' },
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
  /** movimento da cena com a tela livre; o painel da etapa volta no fim */
  async function mover(visao: string | null, fn: () => Promise<void> | undefined) {
    ocupado = true;
    painel = null;
    jan.limpar();
    if (visao) jan.verVisao(visao);
    try { await fn(); } finally { ocupado = false; if (b.modo === 'livre') painel = 'etapa'; painelDaEtapa(); }
  }
  const ir = async (ok: boolean, visao: string | null, fn: () => Promise<void> | undefined) => { if (ok) await mover(visao, fn); };
  const ac: Acoes = {
    async lixar() { if (!ocupado) await ir(b.lixar(), 'fita', () => cena?.lixar()); },
    async pesar() { if (!ocupado) await ir(b.pesar(), 'fita', () => cena?.pesar(b.massa)); },
    async acido() { if (!ocupado) await ir(b.porAcido(), 'verter', () => cena?.porAcido()); },
    async agua() { if (!ocupado) await ir(b.porAgua(), 'verter', () => cena?.porAgua()); },
    async fechar() { if (!ocupado) await ir(b.fechar(), 'tubo', () => cena?.fechar()); },
    async inverter() { if (!ocupado) await ir(b.inverter(), 'tubo', () => cena?.inverter()); },
    async bater() { if (ocupado || !b.bater()) return; ocupado = true; try { await cena?.bater(); } finally { ocupado = false; } },
    async levar() { if (!ocupado) await ir(b.levar(), 'levar', () => cena?.levar(b.topo)); },
    ler() { if (!ocupado) b.ler(); },
    async repetir() { if (!ocupado) await ir(b.repetir(), 'nivel', () => cena?.repetir(b.extras.map((m) => m.V))); },
  };
  const alternar = (p: Painel) => (painel = painel === p ? null : p);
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
        <button type="button" class="mini" aria-pressed={painel === 'etapa'} onclick={() => alternar('etapa')}>Etapa</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem && !ocupado}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS{links[ficha[id]].url.includes('pubchem') ? ' no PubChem' : ''}</a>. {links[ficha[id]].frases}.</p>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => { b.lerFichas(); jan.limpar(); if (b.modo === 'livre') { painel = 'etapa'; jan.verVisao('fita'); } }}>Li as fichas e vou usar EPI</button>
          {:else if id === 'frasco-hcl'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.acido} onclick={ac.acido}>{b.acido ? 'No tubo' : 'Pôr 10 mL no tubo'}</button>
          {:else if id === 'agua-destilada'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.agua} onclick={ac.agua}>{b.agua ? 'No tubo' : 'Completar o tubo'}</button>
          {:else if id === 'lixa'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.lixada} onclick={ac.lixar}>{b.lixada ? 'Fita lixada' : 'Lixar a fita'}</button>
          {:else if id === 'fita' || id === 'balanca'}
            {#if !b.pesada}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={ac.pesar}>Pesar a fita</button>
            {:else}<button type="button" class="botao botao-principal" disabled={ocupado || b.fechado || !b.agua} onclick={ac.fechar}>{b.fechado ? 'No tubo' : 'Prender na rolha'}</button>{/if}
          {:else if id === 'tubo'}
            {#if !b.invertido}<button type="button" class="botao botao-principal" disabled={ocupado || !b.fechado} onclick={ac.inverter}>Inverter no béquer</button>
            {:else if !b.naProveta}<button type="button" class="botao botao-principal" disabled={ocupado || !b.pronto || b.presas <= 0} onclick={ac.bater}>Bater de leve</button>
            {:else}<button type="button" class="botao botao-principal" onclick={() => { jan.limpar(); painel = 'etapa'; jan.verVisao('nivel'); }}>Nivelar</button>{/if}
          {:else if id === 'proveta-alta'}
            <button type="button" class="botao botao-principal" disabled={ocupado || !b.pronto || b.naProveta} onclick={ac.levar}>{b.naProveta ? 'O tubo está aqui' : 'Trazer o tubo'}</button>
          {:else if id === 'estacao'}
            <p class="legenda">{fmt(b.amb.T_C, 1)} °C e {fmt(b.amb.P_kPa, 1)} kPa.</p>
          {:else if id === 'res-solucao'}
            {#if sobra}
              <div class="botoes" role="group" aria-label="Destino do resíduo">
                <span class="legenda">Levar para:</span>
                {#each DESTINOS as t}<button type="button" class="mini" onclick={() => b.descartar(t.id)}>{t.nome}</button>{/each}
              </div>
            {:else}<p class="legenda">Nada para recolher agora.</p>{/if}
          {:else if id === 'bombonas'}
            <p class="legenda">No fim, arraste a solução até o lugar certo.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'etapa'}<ControlesGas {b} {ac} />{:else}<LupaGas />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; tubo mais largo e fita maior que os reais. O amarelo do ácido é só para vê-lo descer. Arraste a fita para cortar, o tubo para inverter, para os lados para soltar as bolhas e para cima e para baixo para nivelar.</p>
</div>

<style>
  /* largura fixa e contorno no lugar da borda: medida arredondada quebrava o texto e cortava o botão */
  .palco :global(.acoes) { width: min(22rem, calc(100% - 16px)); border-width: 0; outline: var(--borda-fina) solid var(--borda); }
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .parar { position: absolute; z-index: 3; left: 0; right: 0; bottom: var(--espaco-3); width: fit-content; margin-inline: auto; }
  @media (min-width: 60.01rem) { .parar.ao-lado { left: 20rem; } }
  .prever { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .prever p { flex-basis: 100%; }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
