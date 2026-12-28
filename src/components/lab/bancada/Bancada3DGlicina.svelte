<script lang="ts">
  // ============================================================
  // Bancada3DGlicina.svelte — a bancada 3D da titulação da glicina.
  // Liga o MOTOR (src/lab/motor/titulacao-glicina.svelte.ts) à CENA (src/lab/cena/cenaGlicina.ts).
  // Gestos centrais: arrastar a torneira da bureta e arrastar a mancha na fita de eletroforese.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/titulacao-glicina.json';
  import type { Migracao } from '../../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { criarCenaGlicina, type CenaGlicina, type EstadoCena } from '../../../lab/cena/cenaGlicina';
  import { FITAS, SIM, TRATAMENTOS, type BancadaGlicina } from '../../../lab/motor/titulacao-glicina.svelte';
  import { carga, posicaoNaFita } from '../../../lab/modelos/titulacao-glicina';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import CurvaGlicina from './CurvaGlicina.svelte';
  import FitaGlicina from './FitaGlicina.svelte';
  import LupaGlicina from './LupaGlicina.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaGlicina; aoQuadro: (alvo: string) => void } = $props();

  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, reduz ? 40 : ms));
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-glicina': 0, 'frasco-hcl': 1, 'frasco-naoh': 2 };

  let palco: HTMLDivElement;
  let cena = $state<CenaGlicina | null>(null);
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
  let painel = $state<'curva' | 'lupa' | null>(null);
  let ocupado = $state(false);
  let abertura = $state(0);
  let statusPh = $state<string | null>(null);
  let pHFita = $state(FITAS[0]);
  let previsao = $state<Migracao | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaGlicina(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => jan.escolher(a));
    c.anticolisaoRotulos([]);
    c.aoDosar(dosar);
    c.aoGirarTorneira((a) => (abertura = a));
    c.aoSoltarResiduo((_item, destino) => b.destinar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const estado = $derived<EstadoCena>({
    niveis: { glicina: 0.8 - (b.glicina ? 0.1 : 0), hcl: 0.8 - (b.hcl ? 0.1 : 0) - b.vAcido * 0.004, naoh: 0.85 - (b.buretaCheia ? 0.15 : 0) },
    volume_mL: b.destino ? 0 : b.volume,
    agitando: b.agitando,
    bureta: { restantes_mL: b.restantes, abertura, cheia: b.buretaCheia },
    ph: { valor: b.phNoVisor, imerso: b.imerso, bolha: b.bolha, status: statusPh ?? (b.calibrado ? 'calibrado 7,00 · 4,01 · 10,01' : 'sem calibração') },
    niveisBombonas: { aquoso: b.destino ? 0.4 : 0.1, organico: 0.1 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(b.residuoPronto && !b.destino ? ['bequer'] : []));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    abertura = 0; statusPh = null; painel = null; previsao = null; pHFita = FITAS[0];
    jan.limpar();
    cena?.fitaNova(null);
  });
  // a curva aparece sozinha quando a base começa a cair
  let tinhaCurva = false;
  $effect(() => {
    const tem = b.pontos.length > 0;
    if (tem && !tinhaCurva) painel = 'curva';
    tinhaCurva = tem;
  });
  // a cada etapa vencida a torneira fecha no tutorial (nos outros modos, passar do ponto é por conta do aluno)
  let etapaVista = '';
  $effect(() => {
    const id = b.concluido ? 'fim' : b.atual.id;
    if (id === etapaVista) return;
    etapaVista = id;
    if (id === 'fita' || id === 'residuos' || id === 'fim') { painel = null; abertura = 0; }
    if (b.modo === 'tutorial' && id === 'salto' && abertura > 0) {
      abertura = 0;
      b.mensagem = { tipo: 'aviso', texto: 'O pH começou a acelerar e a torneira foi fechada. Daqui em diante, gota a gota.' };
    }
  });
  const passouDoSalto = $derived(b.hcl && !b.salto && (b.phReal ?? 0) >= SIM.pH_depois_do_salto + 0.3);
  const chegouAoFim = $derived(!b.resultado && (b.phReal ?? 0) >= SIM.pH_final);
  $effect(() => { if ((passouDoSalto || chegouAoFim) && b.modo === 'tutorial') abertura = 0; });
  // a mancha 3D acompanha a fita, à mão ou na demonstração
  let fitasVistas = 0;
  $effect(() => {
    const feitas = FITAS.filter((p) => b.previsoes[p]);
    if (feitas.length > fitasVistas) {
      const p = feitas.find((q) => q === pHFita) ?? feitas[feitas.length - 1];
      const nova = b.modo === 'demonstracao' ? feitas[feitas.length - 1] : p;
      void cena?.correrFita(nova, posicaoNaFita(nova));
    }
    fitasVistas = feitas.length;
  });

  function dosar(mL: number, jorro: boolean) {
    if (b.motivoSemBase) {
      abertura = 0;
      b.mensagem = { tipo: b.resultado || (b.phReal ?? 0) > SIM.pH_final ? 'aviso' : 'erro', texto: b.motivoSemBase };
      return;
    }
    b.adicionarBase(mL, jorro);
  }
  function umaGota() {
    abertura = 0;
    if (!b.motivoSemBase) cena?.gota();
    b.adicionarBase(SIM.volume_gota_mL);
  }

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    const pH = b.phReal ?? 0;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-hcl';
      case 'calibrar': return 'phmetro';
      case 'bureta': return 'frasco-naoh';
      case 'preparar': return b.vBase > 0 && !b.hcl ? 'bequer' : !b.glicina ? 'frasco-glicina' : !b.hcl ? 'frasco-hcl' : !b.agitando ? 'chapa' : 'eletrodo';
      case 'patamar1': return 'torneira';
      case 'salto': return pH >= SIM.pH_depois_do_salto ? 'phmetro' : 'torneira';
      case 'patamar2': return pH >= SIM.pH_final ? 'phmetro' : 'torneira';
      case 'fita': return 'cuba-eletroforese';
      case 'residuos': return 'bequer';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));

  const dica = $derived.by((): string => {
    const pH = b.phReal ?? 0;
    switch (b.atual.id) {
      case 'fichas': return 'Toque no frasco de HCl e confirme a leitura das fichas.';
      case 'calibrar': return b.calibrado ? 'Ainda no pHmetro, lave o eletrodo.' : 'Toque no pHmetro e calibre com os três tampões.';
      case 'bureta': return 'Toque no frasco de NaOH e encha a bureta.';
      case 'preparar': return !b.glicina ? 'Pipete a glicina.' : !b.hcl ? 'Pipete o HCl: ele protona a glicina.' : !b.agitando ? 'Ligue a agitação na chapa.' : !b.imerso ? 'Mergulhe o eletrodo.' : 'Há uma bolha no bulbo: dê um toque no eletrodo.';
      case 'patamar1': return 'Arraste a torneira da bureta para abri-la e veja a curva se desenhar.';
      case 'salto': return pH >= SIM.pH_depois_do_salto ? 'Salto vencido. Marque o meio dele no pHmetro.' : 'Pouco a pouco: abra só um fio, para pingar.';
      case 'patamar2': return pH >= SIM.pH_final ? 'Chegou. Leia os pKa no pHmetro.' : 'Siga até pH 11. Longe do salto, pode abrir mais.';
      case 'fita': return 'Toque na cuba. Em cada pH, arraste a mancha para onde ela deve ir e ligue a fonte.';
      case 'residuos': return b.residuoPronto ? 'Neutro. Arraste o béquer até a bombona de aquosos.' : 'Toque no béquer e junte HCl até pH 6–8.';
      default: return '';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-glicina', nome: 'Glicina', sobre: 'Glicina 0,1000 mol/L em água: quase toda na forma de zwitterion.' },
    { id: 'frasco-hcl', nome: 'HCl', sobre: 'HCl 0,1000 mol/L. Protona a glicina no começo e neutraliza o béquer no fim.' },
    { id: 'frasco-naoh', nome: 'NaOH', sobre: 'NaOH 0,2000 mol/L, o titulante. Vai na bureta.' },
    { id: 'bequer', nome: 'Béquer', sobre: 'Béquer de 150 mL com barra magnética. A lupa mostra as formas da glicina no pH de agora.' },
    { id: 'chapa', nome: 'Chapa agitadora', sobre: 'Aqui só a agitação é usada.' },
    { id: 'torneira', nome: 'Bureta', sobre: 'Bureta de 50 mL. Arraste a torneira: pouco aberta, pinga (0,05 mL por gota); muito aberta, escorre.' },
    { id: 'phmetro', nome: 'pHmetro', sobre: 'Anota a curva enquanto a base cai e lê os pontos dela.' },
    { id: 'eletrodo', nome: 'Eletrodo', sobre: 'Eletrodo combinado de vidro. O bulbo inteiro precisa tocar a solução.' },
    { id: 'cuba-eletroforese', nome: 'Fita de eletroforese', sobre: 'Papel molhado em tampão entre dois eletrodos. A mancha tem cor só para você acompanhar: a glicina é incolor.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Ácidos e bases aquosos (neutralizados) e orgânicos não halogenados.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino errado para o resíduo deste experimento.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => {
    if (a.startsWith('chapa')) return 'chapa';
    if (['bureta', 'torneira', 'suporte'].includes(a)) return 'torneira';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-ácidos/bases aquosos' : id === 'torneira' ? 'bureta' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { bureta: 1.5, chapa: 2.6, bequer: 3.2, phmetro: 3, eletrodo: 1.8, 'cuba-eletroforese': 2, pia: 2.2, 'residuo-ácidos/bases aquosos': 2.4 };

  const ROT_ETAPA: Record<string, string[]> = { calibrar: ['ph'], bureta: ['bur'], preparar: ['bq', 'ph'], patamar1: ['bur', 'ph'], salto: ['bur', 'ph'], patamar2: ['bur', 'ph'], residuos: ['bq', 'ph'] };
  const ROT_OBJ: Record<string, string> = { bequer: 'bq', torneira: 'bur', phmetro: 'ph', eletrodo: 'ph' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-hcl', legenda: 'Primeiro, as fichas. A glicina não é perigosa, mas HCl e NaOH irritam pele e olhos mesmo diluídos. Óculos, jaleco e luvas.' },
    calibrar: { cam: 'phmetro', legenda: 'Calibramos o pHmetro em três tampões, 7,00, 4,01 e 10,01, porque a curva passa por toda essa faixa. Depois, água destilada no eletrodo.' },
    bureta: { cam: 'torneira', legenda: 'A bureta recebe NaOH 0,2000 mol/L. Sem ar na ponta e zerada, está pronta.' },
    glicina: { cam: 'bequer', legenda: 'Pipetamos 25,00 mL de glicina 0,1000 mol/L: 2,50 mmol. Dissolvida em água, ela já é um zwitterion, com uma carga + e uma −.' },
    hcl: { cam: 'bequer', legenda: 'Entram 25,00 mL de HCl, um H⁺ para cada glicina. O –COO⁻ vira –COOH e a carga média sobe para perto de +0,7. Sem isso, metade da curva ficaria de fora.' },
    eletrodo: { cam: 'eletrodo', legenda: 'Agitação ligada, eletrodo mergulhado e um toque para soltar a bolha presa no bulbo. Com ela, a leitura ficaria pulando.' },
    patamar1: { cam: 'phmetro', legenda: 'A base cai e o pH quase não sobe. Cada OH⁻ tira o próton de um –COOH: é o primeiro patamar, um tampão.' },
    'patamar1-fim': { cam: 'phmetro', legenda: 'Os –COOH estão acabando, e o pH começa a acelerar. Hora de fechar a torneira e ir gota a gota.' },
    salto: { cam: 'torneira', legenda: 'O salto. Quase tudo é zwitterion e não há quem segure o pH: cada gota o muda em cerca de uma unidade. O meio do salto fica perto de pH 6, onde a carga média é zero.' },
    patamar2: { cam: 'phmetro', legenda: 'Segundo patamar: agora a base tira o próton do –NH₃⁺. Seguimos até pH 11, com a carga chegando a −1.' },
    pkas: { cam: 'phmetro', legenda: 'No meio de cada patamar está um pKa. O primeiro pede uma correção, porque em pH tão baixo parte do H⁺ está solta na água. A média dos dois dá o pI, 5,97.' },
    'fita-1': { cam: 'cuba-eletroforese', legenda: 'Agora a prova da carga. Em pH 1, a glicina tem carga +1 e anda para o eletrodo negativo.' },
    'fita-6': { cam: 'cuba-eletroforese', legenda: 'Em pH 6, praticamente no pI, ela não sai do lugar. As duas cargas continuam lá, mas se anulam.' },
    'fita-11': { cam: 'cuba-eletroforese', legenda: 'Em pH 11, a carga é quase −1, e a mancha vai para o eletrodo positivo.' },
    neutralizar: { cam: 'bequer', legenda: 'O béquer está básico. Juntamos HCl aos poucos até o pH ficar entre 6 e 8.' },
    residuos: { cam: 'bombonas', legenda: 'Neutralizada, a solução vai para a bombona de ácidos e bases aquosos. Nada na pia.' },
  };
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
    const n = cenaNome(nome);
    cena.anticolisaoRotulos([n]);
    void cena.focarObjeto(n, n === 'bureta' ? 1.6 : 2.2);
  }
  $effect(() => { if (b.modo !== 'demonstracao') { demo.zerar(); rep?.parar(); } });

  // ---------- ações ----------
  async function calibrar() {
    if (ocupado) return;
    if (b.pontos.length > 1) { b.calibrar(); return; }
    ocupado = true;
    try {
      for (const t of SIM.tampoes_calibracao) { statusPh = `CAL: tampão ${fmt(t, 2)}…`; await esperar(800); }
      b.calibrar();
    } finally { statusPh = null; ocupado = false; }
  }
  function escolherFita(p: number) { pHFita = p; previsao = null; if (!b.previsoes[p]) cena?.fitaNova(p); }
  function ligarFonte() { if (previsao) b.correrFita(pHFita, previsao); }
  const sinal = (z: number) => (Math.abs(z) < 0.005 ? '0' : `${z > 0 ? '+' : '−'}${fmt(Math.abs(z), 2)}`);
  const torneiraFalada = (v: number) => (v < 0.04 ? 'fechada' : v < SIM.jorro_acima_de_abertura ? 'pingando' : 'escorrendo');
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
        <button type="button" class="mini" aria-pressed={painel === 'curva'} onclick={() => (painel = painel === 'curva' ? null : 'curva')}>Curva</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => (painel = painel === 'lupa' ? null : 'lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">Ficha GHS no PubChem</a>: {links[ficha[id]].frases}.</p>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => b.lerFichas()}>Li as fichas e vou usar EPI</button>
          {/if}
          {#if id === 'frasco-glicina'}
            <button type="button" class="botao" class:botao-principal={b.fichasLidas} class:botao-secundario={!b.fichasLidas} disabled={b.glicina} onclick={() => b.pipetarGlicina()}>{b.glicina ? 'Glicina no béquer ✓' : 'Pipetar 25,00 mL'}</button>
          {:else if id === 'frasco-hcl'}
            <button type="button" class="botao" class:botao-principal={b.fichasLidas} class:botao-secundario={!b.fichasLidas} disabled={b.hcl} onclick={() => b.pipetarHcl()}>{b.hcl ? 'HCl no béquer ✓' : 'Pipetar 25,00 mL'}</button>
          {:else if id === 'frasco-naoh'}
            <button type="button" class="botao" class:botao-principal={b.fichasLidas} class:botao-secundario={!b.fichasLidas} disabled={b.buretaCheia} onclick={() => b.encherBureta()}>{b.buretaCheia ? 'Bureta cheia ✓' : 'Encher, soltar o ar e zerar'}</button>
          {:else if id === 'bequer'}
            <p class="mono">{b.destino ? 'vazio' : `${fmt(b.volume, 1)} mL`}{b.phReal !== null && !b.destino ? ` · carga média ${sinal(b.cargaMedia ?? 0)}` : ''}</p>
            {#if b.resultado && !b.destino}
              <p class="legenda">HCl para neutralizar: <span class="mono">{fmt(b.vAcido, 2)} mL · pH {fmt(b.phReal ?? 0, 1)}</span></p>
              <div class="regua"><Regua valor={b.vAcido} min={0} max={SIM.hcl_neutralizar_max_mL} passo={0.25} rotulo="Volume de HCl para neutralizar" falado={(v) => `${fmt(v, 2)} mililitros, pH ${fmt(b.phReal ?? 0, 1)}`} onmudou={(v) => b.neutralizar(v)} /></div>
              <div class="botoes" role="group" aria-label="Destino do resíduo">
                <span class="legenda">Destino:</span>
                {#each TRATAMENTOS as t}<button type="button" class="mini" onclick={() => b.destinar(t.id)}>{t.nome}</button>{/each}
              </div>
            {/if}
            <button type="button" class="botao botao-secundario" aria-pressed={painel === 'lupa'} onclick={() => (painel = painel === 'lupa' ? null : 'lupa')}>{painel === 'lupa' ? 'Fechar a lupa' : 'Ver com a lupa'}</button>
            {#if b.vBase > 0 && !b.destino && !(b.resultado && b.erros.length === 0)}
              <button type="button" class="botao botao-secundario" onclick={() => { abertura = 0; b.novoBequer(); }}>Começar outro béquer</button>
            {/if}
          {:else if id === 'chapa'}
            <button type="button" class="botao botao-principal" aria-pressed={b.agitando} onclick={() => b.ligarAgitacao(!b.agitando)}>{b.agitando ? 'Desligar a agitação' : 'Ligar a agitação'}</button>
          {:else if id === 'torneira'}
            <p class="mono">{b.buretaCheia ? `gasto ${fmt(b.gasto, 2)} mL` : 'bureta vazia'}{b.phNoVisor !== null ? ` · pH ${fmt(b.phNoVisor, 2)}` : ''} · {torneiraFalada(abertura)}</p>
            <div class="regua"><Regua valor={abertura} min={0} max={1} passo={0.05} marcas={[SIM.jorro_acima_de_abertura]} rotulo="Abertura da torneira" falado={torneiraFalada} onmudou={(v) => (abertura = v)} /></div>
            <button type="button" class="botao botao-secundario" disabled={abertura === 0} onclick={() => (abertura = 0)}>Fechar</button>
            <button type="button" class="botao botao-secundario" onclick={umaGota}>Uma gota</button>
          {:else if id === 'phmetro'}
            <button type="button" class="botao" class:botao-principal={!b.calibrado} class:botao-secundario={b.calibrado} disabled={ocupado || b.calibrado} onclick={calibrar}>{b.calibrado ? 'Calibrado ✓' : 'Calibrar em 7,00, 4,01 e 10,01'}</button>
            <button type="button" class="botao" class:botao-principal={b.calibrado && !b.lavado} class:botao-secundario={!b.calibrado || b.lavado} disabled={ocupado || b.lavado} onclick={() => b.lavarEletrodo()}>{b.lavado ? 'Eletrodo lavado ✓' : 'Lavar o eletrodo'}</button>
            {#if b.pontos.length > 1}
              <button type="button" class="botao" class:botao-principal={!b.salto} class:botao-secundario={!!b.salto} disabled={!!b.salto} onclick={() => b.marcarSalto()}>{b.salto ? `Salto em ${fmt(b.salto.v, 2)} mL ✓` : 'Marcar o meio do salto'}</button>
              <button type="button" class="botao" class:botao-principal={!!b.salto && !b.resultado} class:botao-secundario={!b.salto || !!b.resultado} disabled={!!b.resultado} onclick={() => b.lerPkas()}>{b.resultado ? `pK₂ = ${fmt(b.resultado.pK2, 2)} ✓` : 'Ler os pKa'}</button>
            {/if}
          {:else if id === 'eletrodo'}
            <p class="mono">{b.phNoVisor === null ? 'fora da solução' : b.bolha ? 'leitura pulando: bolha no bulbo' : `pH ${fmt(b.phNoVisor, 2)}`}</p>
            <button type="button" class="botao" class:botao-principal={b.bolha} class:botao-secundario={!b.bolha} disabled={!b.imerso || !b.bolha} onclick={() => b.soltarBolha()}>Dar um toque no eletrodo</button>
            <button type="button" class="botao" class:botao-principal={!b.imerso} class:botao-secundario={b.imerso} onclick={() => b.mergulhar(!b.imerso)}>{b.imerso ? 'Erguer' : 'Mergulhar no béquer'}</button>
          {:else if id === 'cuba-eletroforese'}
            <div class="botoes" role="group" aria-label="pH do tampão da fita">
              <span class="legenda">Tampão:</span>
              {#each FITAS as p}<button type="button" class="mini" aria-pressed={pHFita === p} onclick={() => escolherFita(p)}>pH {p}{b.previsoes[p] ? ' ✓' : ''}</button>{/each}
            </div>
            {#key pHFita}<FitaGlicina pH={pHFita} {previsao} feita={b.previsoes[pHFita] ?? null} aoPrever={(m) => (previsao = m)} />{/key}
            <button type="button" class="botao botao-principal" disabled={!previsao || !!b.previsoes[pHFita]} onclick={ligarFonte}>{b.previsoes[pHFita] ? `Carga média ${sinal(carga(pHFita))}` : previsao ? 'Ligar a fonte' : 'Arraste a mancha antes'}</button>
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o béquer neutralizado até a bombona certa.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'curva'}<CurvaGlicina {b} />{:else}<LupaGlicina ph={b.destino ? null : b.phReal} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada. Arraste a torneira para abri-la; arraste o béquer neutralizado até a bombona; arraste o fundo para girar a câmera.</p>
</div>

<style>
  /* o aviso fica no pé da cena: no alto ele cobriria a bureta */
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  /* curva e lupa: no canto da cena; no celular, logo abaixo dela */
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
