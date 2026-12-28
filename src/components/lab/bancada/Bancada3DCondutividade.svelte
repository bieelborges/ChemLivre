<script lang="ts">
  // ============================================================
  // Bancada3DCondutividade.svelte — a bancada 3D de precipitação e condutividade.
  // Liga o MOTOR (src/lab/motor/precipitacao-condutividade.svelte.ts) à CENA (src/lab/cena/cenaCondutividade.ts).
  // Gestos centrais: juntar dois tubos, arrastar a torneira da bureta e levar o marcador ao cruzamento das retas.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/precipitacao-condutividade.json';
  import { criarCenaCondutividade, type CenaCondutividade, type EstadoCena } from '../../../lab/cena/cenaCondutividade';
  import { SIM, TRATAMENTOS, V_EQ, type BancadaCondutividade } from '../../../lab/motor/precipitacao-condutividade.svelte';
  import { brilhoLampada, textoCondutividade } from '../../../lab/modelos/condutividade-precipitacao';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import CurvaCondutividade from './CurvaCondutividade.svelte';
  import GradeTubos from './GradeTubos.svelte';
  import LupaCondutividade from './LupaCondutividade.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaCondutividade; aoQuadro: (alvo: string) => void } = $props();

  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, reduz ? 40 : ms));
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number[]> = { 'frasco-base': [0], 'frasco-acido': [1], 'frasco-kcl': [2], estante: [3, 4, 5] };

  let palco: HTMLDivElement;
  let cena = $state<CenaCondutividade | null>(null);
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
  let painel = $state<'curva' | 'lupa' | 'tubos' | null>(null);
  let ocupado = $state(false);
  let abertura = $state(0);
  let statusK = $state<string | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaCondutividade(palco);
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
  const kVisor = $derived(b.kNoVisor);
  const estado = $derived<EstadoCena>({
    niveis: { base: 0.85 - (b.base ? 0.25 : 0), acido: 0.8 - (b.buretaCheia ? 0.1 : 0), kcl: 0.7 },
    misturas: b.destino ? [] : b.tubos.map((t) => t.real),
    volume_mL: b.destino ? 0 : b.volume,
    solido: b.destino ? 0 : (b.comp?.solido_mmol ?? 0) / (SIM.volume_baoh2_mL * SIM.c_baoh2_mol_L),
    agitando: b.agitando,
    bureta: { restantes_mL: b.restantes, abertura, cheia: b.buretaCheia },
    aparelho: {
      texto: statusK ? textoCondutividade(dados.literatura.padrao_kcl.k_mS_cm) : kVisor === null ? '0 µS/cm' : textoCondutividade(kVisor),
      status: statusK ?? (!b.calibrada ? 'sem calibração' : kVisor === null ? 'célula no ar · 25 °C' : 'calibrado · 25 °C'),
      imersa: b.imersa, brilho: kVisor === null ? 0 : brilhoLampada(kVisor), rotulo: kVisor === null ? '' : textoCondutividade(kVisor),
    },
    niveisBombonas: { metais: b.destino ? 0.4 : 0.1, aquoso: 0.1 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(b.resultado && !b.destino ? ['bequer'] : []));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    abertura = 0; statusK = null; painel = null;
    jan.limpar();
  });
  // a curva aparece sozinha quando o ácido começa a cair
  let tinhaCurva = false;
  $effect(() => {
    const tem = b.pontos.length > 0;
    if (tem && !tinhaCurva) painel = 'curva';
    tinhaCurva = tem;
  });
  // na demonstração, a grade de tubos fica no canto enquanto as misturas acontecem
  $effect(() => { if (b.modo === 'demonstracao' && b.tubos.length > 0 && !b.calibrada) painel = 'tubos'; });
  $effect(() => { if (painel === 'tubos' && b.calibrada && b.modo === 'demonstracao') painel = null; });
  // a cada etapa vencida a torneira fecha no tutorial (nos outros modos, passar do ponto é por conta do aluno)
  let etapaVista = '';
  $effect(() => {
    const id = b.concluido ? 'fim' : b.atual.id;
    if (id === etapaVista) return;
    etapaVista = id;
    if (id === 'residuos' || id === 'fim') { painel = null; abertura = 0; }
    if (id === 'equivalencia') painel = 'curva';
    if (b.modo !== 'tutorial' || abertura === 0) return;
    if (id === 'minimo' || id === 'subida' || id === 'equivalencia') abertura = 0;
    if (id === 'minimo') b.mensagem = { tipo: 'aviso', texto: 'A lâmpada está quase apagando e a torneira foi fechada. Daqui em diante, gota a gota.' };
    if (id === 'subida') b.mensagem = { tipo: 'certo', texto: 'Passou do mínimo: a condutividade voltou a subir. Pode abrir mais a torneira.' };
  });

  function dosar(mL: number, jorro: boolean) {
    if (b.motivoSemAcido) {
      abertura = 0;
      b.mensagem = { tipo: b.vAcido > V_EQ ? 'aviso' : 'erro', texto: b.motivoSemAcido };
      return;
    }
    b.adicionarAcido(mL, jorro);
  }
  function umaGota() {
    abertura = 0;
    if (!b.motivoSemAcido) cena?.gota();
    b.adicionarAcido(SIM.volume_gota_mL);
  }

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-base';
      case 'tubos': return 'estante';
      case 'celula': return b.calibrada ? 'celula' : 'condutivimetro';
      case 'bureta': return 'frasco-acido';
      case 'montar': return !b.base ? 'frasco-base' : !b.agitando ? 'chapa' : 'celula';
      case 'descida': case 'minimo': case 'subida': return 'torneira';
      case 'equivalencia': return 'condutivimetro';
      case 'residuos': return 'bequer';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));

  const dica = $derived.by((): string => {
    switch (b.atual.id) {
      case 'fichas': return 'Toque no frasco de Ba(OH)₂ e confirme a leitura das fichas.';
      case 'tubos': return `Toque na estante e junte duas soluções: ${b.paresFeitos} de 3 pares.`;
      case 'celula': return b.calibrada ? 'Toque na célula e lave: ela saiu molhada de KCl.' : 'Toque no condutivímetro e calibre com o padrão de KCl.';
      case 'bureta': return 'Toque no frasco de H₂SO₄ e encha a bureta.';
      case 'montar': return !b.base ? 'Toque no frasco de Ba(OH)₂ e ponha 100 mL no béquer.' : !b.agitando ? 'Ligue a agitação na chapa.' : 'Mergulhe a célula e olhe a lâmpada.';
      case 'descida': return 'Arraste a torneira da bureta para abri-la e observe a lâmpada.';
      case 'minimo': return 'Abra só um fio, para pingar, até a leitura voltar a subir.';
      case 'subida': return 'Continue até 14 mL: agora o H⁺ sobra.';
      case 'equivalencia': return 'Na curva, arraste o marcador até onde as retas se cruzam.';
      case 'residuos': return 'Arraste o béquer até a bombona de metais.';
      default: return '';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-base', nome: 'Ba(OH)₂', sobre: 'Hidróxido de bário 0,0100 mol/L: base forte, toda em íons.' },
    { id: 'frasco-acido', nome: 'H₂SO₄', sobre: 'Ácido sulfúrico 0,1000 mol/L. Vai na bureta.' },
    { id: 'frasco-kcl', nome: 'Padrão de KCl', sobre: 'Solução de condutividade conhecida, 1,41 mS/cm a 25 °C. Serve para calibrar a célula.' },
    { id: 'estante', nome: 'Estante de tubos', sobre: 'Cinco soluções a 0,010 mol/L.' },
    { id: 'bequer', nome: 'Béquer', sobre: 'Béquer de 250 mL com barra magnética. A lupa conta os íons livres.' },
    { id: 'chapa', nome: 'Chapa agitadora', sobre: 'Aqui só a agitação é usada.' },
    { id: 'torneira', nome: 'Bureta', sobre: 'Bureta de 25 mL. Arraste a torneira: pouco aberta, pinga (0,05 mL por gota); muito aberta, escorre.' },
    { id: 'condutivimetro', nome: 'Condutivímetro', sobre: 'Aplica uma pequena tensão alternada na célula e mede quanta corrente os íons levam.' },
    { id: 'celula', nome: 'Célula', sobre: 'Duas placas de platina a uma distância fixa. Só mede o líquido que está entre elas.' },
    { id: 'lampada', nome: 'Lâmpada', sobre: 'Em série com a célula: sem íons livres o circuito não fecha, e ela apaga.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Metais pesados (bário e prata) e ácidos e bases aquosos.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino errado para resíduo com bário.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => {
    if (a.startsWith('chapa')) return 'chapa';
    if (['bureta', 'torneira', 'suporte'].includes(a)) return 'torneira';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-metais pesados' : id === 'torneira' ? 'bureta' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { bureta: 1.5, chapa: 2.6, bequer: 3.2, condutivimetro: 3, celula: 1.8, lampada: 3.4, estante: 2.2, pia: 2.2, 'residuo-metais pesados': 2.4 };

  const ROT_ETAPA: Record<string, string[]> = { bureta: ['bur'], montar: ['bq', 'k'], descida: ['bur', 'k'], minimo: ['bur', 'k'], subida: ['bur', 'k'], residuos: ['bq'] };
  const ROT_OBJ: Record<string, string> = { bequer: 'bq', torneira: 'bur', condutivimetro: 'k', celula: 'k', lampada: 'k' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-base', legenda: 'Primeiro, as fichas. Sais de bário e de prata são tóxicos, e o ácido e a base irritam pele e olhos. Óculos, jaleco e luvas.' },
    'tubo-1': { cam: 'estante', legenda: 'Nitrato de prata com cloreto de sódio. Ag⁺ e Cl⁻ se juntam num sólido branco, o AgCl. Na⁺ e NO₃⁻ só assistem.' },
    'tubo-2': { cam: 'estante', legenda: 'Cloreto de bário com sulfato de sódio: outro sólido branco, o BaSO₄. É ele que vai aparecer no béquer.' },
    'tubo-3': { cam: 'estante', legenda: 'Cloreto de sódio com nitrato de potássio: nada. Os quatro íons continuam livres, como estavam.' },
    celula: { cam: 'condutivimetro', legenda: 'Calibramos o condutivímetro num padrão de KCl, 1,41 mS/cm. Depois, água destilada na célula: resto de KCl também conduz.' },
    bureta: { cam: 'torneira', legenda: 'A bureta recebe H₂SO₄ 0,1000 mol/L. Sem ar na ponta e zerada, está pronta.' },
    base: { cam: 'bequer', legenda: 'No béquer, 100,0 mL de Ba(OH)₂ 0,0100 mol/L, límpido: 1 mmol de Ba²⁺ e 2 mmol de OH⁻. Agitação ligada.' },
    mergulhar: { cam: 'lampada', legenda: 'A célula entra no líquido e a lâmpada acende. São os íons que fecham o circuito: 5,2 mS/cm.' },
    descida: { cam: 'bequer', legenda: 'O ácido cai e o líquido fica leitoso. Cada SO₄²⁻ leva um Ba²⁺ para o sólido, e cada H⁺ transforma um OH⁻ em água.' },
    'descida-fim': { cam: 'lampada', legenda: 'Os íons somem dos dois lados, e a lâmpada enfraquece. Falta 1 mL: hora de ir gota a gota.' },
    minimo: { cam: 'lampada', legenda: 'Em 10,00 mL, apagou. Restam água e BaSO₄, que quase não se dissolve. Não sobrou quem leve a corrente.' },
    subida: { cam: 'condutivimetro', legenda: 'Com ácido de sobra, a condutividade volta, e depressa: o H⁺ conduz mais que qualquer outro íon.' },
    equivalencia: { cam: 'condutivimetro', legenda: 'Traçamos uma reta para a descida e outra para a subida. O cruzamento é a equivalência: um H₂SO₄ para cada Ba(OH)₂.' },
    residuos: { cam: 'bombonas', legenda: 'Tudo tem bário: o béquer e os tubos vão para a bombona de metais. Nada na pia.' },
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
      statusK = 'CAL: padrão de KCl…';
      await esperar(1600);
      b.calibrar();
    } finally { statusK = null; ocupado = false; }
  }
  const alternar = (p: 'curva' | 'lupa') => (painel = painel === p ? null : p);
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

    {#if b.mensagem && objetoSel?.id !== 'estante'}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#each id === 'estante' && b.fichasLidas ? [] : (ficha[id] ?? []) as k}
          <p class="legenda"><a href={links[k].url} target="_blank" rel="noopener">{links[k].nome}: ficha GHS no PubChem</a>. {links[k].frases}.</p>
        {/each}
        {#if id === 'estante' && b.modo !== 'demonstracao'}<GradeTubos {b} />{/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => b.lerFichas()}>Li as fichas e vou usar EPI</button>
          {/if}
          {#if id === 'frasco-base'}
            <button type="button" class="botao" class:botao-principal={b.fichasLidas} class:botao-secundario={!b.fichasLidas} disabled={b.base} onclick={() => b.porBase()}>{b.base ? 'Ba(OH)₂ no béquer ✓' : 'Pôr 100,0 mL no béquer'}</button>
          {:else if id === 'frasco-acido'}
            <button type="button" class="botao" class:botao-principal={b.fichasLidas} class:botao-secundario={!b.fichasLidas} disabled={b.buretaCheia} onclick={() => b.encherBureta()}>{b.buretaCheia ? 'Bureta cheia ✓' : 'Encher, soltar o ar e zerar'}</button>
          {:else if id === 'frasco-kcl' || id === 'condutivimetro'}
            {#if id === 'condutivimetro' && kVisor !== null}<p class="mono">{textoCondutividade(kVisor)}</p>{/if}
            <button type="button" class="botao" class:botao-principal={!b.calibrada} class:botao-secundario={b.calibrada} disabled={ocupado || b.calibrada} onclick={calibrar}>{b.calibrada ? 'Calibrado ✓' : 'Calibrar com o padrão de KCl'}</button>
            {#if id === 'condutivimetro' && b.pontos.length > 1}
              <button type="button" class="botao botao-secundario" aria-pressed={painel === 'curva'} onclick={() => alternar('curva')}>{b.resultado ? `Equivalência: ${fmt(b.resultado.v, 2)} mL ✓` : painel === 'curva' ? 'Fechar a curva' : 'Ver a curva'}</button>
            {/if}
          {:else if id === 'bequer'}
            <p class="mono">{b.destino ? 'vazio' : `${fmt(b.volume, 1)} mL`}{b.comp && !b.destino ? ` · BaSO₄: ${fmt(b.comp.solido_mmol, 2)} mmol` : ''}</p>
            {#if b.resultado && !b.destino}
              <div class="botoes" role="group" aria-label="Destino do resíduo">
                <span class="legenda">Destino:</span>
                {#each TRATAMENTOS as t}<button type="button" class="mini" onclick={() => b.destinar(t.id)}>{t.nome}</button>{/each}
              </div>
            {/if}
            <button type="button" class="botao botao-secundario" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>{painel === 'lupa' ? 'Fechar a lupa' : 'Ver com a lupa'}</button>
            {#if b.vAcido > 0 && !b.destino && !(b.resultado && b.erros.length === 0)}
              <button type="button" class="botao botao-secundario" onclick={() => { abertura = 0; b.novoBequer(); }}>Começar outro béquer</button>
            {/if}
          {:else if id === 'chapa'}
            <button type="button" class="botao botao-principal" aria-pressed={b.agitando} onclick={() => b.ligarAgitacao(!b.agitando)}>{b.agitando ? 'Desligar a agitação' : 'Ligar a agitação'}</button>
          {:else if id === 'torneira'}
            <p class="mono">{b.buretaCheia ? `gasto ${fmt(b.gasto, 2)} mL` : 'bureta vazia'}{kVisor !== null ? ` · ${textoCondutividade(kVisor)}` : ''} · {torneiraFalada(abertura)}</p>
            <div class="regua"><Regua valor={abertura} min={0} max={1} passo={0.05} marcas={[SIM.jorro_acima_de_abertura]} rotulo="Abertura da torneira" falado={torneiraFalada} onmudou={(v) => (abertura = v)} /></div>
            <button type="button" class="botao botao-secundario" disabled={abertura === 0} onclick={() => (abertura = 0)}>Fechar</button>
            <button type="button" class="botao botao-secundario" onclick={umaGota}>Uma gota</button>
          {:else if id === 'celula'}
            <p class="mono">{kVisor === null ? 'fora do líquido' : textoCondutividade(kVisor)}</p>
            <button type="button" class="botao" class:botao-principal={b.calibrada && !b.lavada} class:botao-secundario={!b.calibrada || b.lavada} disabled={b.lavada || b.imersa} onclick={() => b.lavarCelula()}>{b.lavada ? 'Célula lavada ✓' : 'Lavar com água destilada'}</button>
            <button type="button" class="botao" class:botao-principal={b.lavada && !b.imersa} class:botao-secundario={!b.lavada || b.imersa} onclick={() => b.mergulhar(!b.imersa)}>{b.imersa ? 'Erguer' : 'Mergulhar no béquer'}</button>
          {:else if id === 'lampada'}
            <p class="mono">{kVisor === null ? 'apagada: célula fora do líquido' : brilhoLampada(kVisor) === 0 ? 'apagada: quase não há íons livres' : `brilho ${fmt(brilhoLampada(kVisor) * 100, 0)}% · ${textoCondutividade(kVisor)}`}</p>
          {:else if id === 'bombonas'}
            <p class="legenda">Depois de marcar a equivalência, arraste o béquer até a bombona certa.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'curva'}<CurvaCondutividade {b} />{:else if painel === 'tubos'}<GradeTubos {b} />{:else}<LupaCondutividade comp={b.destino ? null : b.comp} volume={b.volume} />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; a lâmpada em série é didática. Arraste a torneira para abri-la; arraste o béquer até a bombona, no fim; arraste o fundo para girar a câmera.</p>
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
