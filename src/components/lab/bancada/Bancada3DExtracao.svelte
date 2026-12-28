<script lang="ts">
  // ============================================================
  // Bancada3DExtracao.svelte — a bancada 3D da extração ácido-base.
  // Liga o MOTOR (src/lab/motor/extracao-acido-base.svelte.ts) à CENA (src/lab/cena/cenaExtracao.ts).
  // O gesto central é a torneira: arraste-a no próprio funil (ou use a régua) e feche na linha entre as camadas.
  // ============================================================
  import { mount, onMount, unmount } from 'svelte';
  import dados from '../../../data/lab/extracao-acido-base.json';
  import { criarCenaExtracao, type CenaExtracao, type EstadoBequer, type EstadoCena, type Local } from '../../../lab/cena/cenaExtracao';
  import { NOME, PROTO, TRATAMENTOS, type BancadaExtracao, type Reagente } from '../../../lab/motor/extracao-acido-base.svelte';
  import { amarelo, COMPOSTOS, massaDe, type Composto, type Fase } from '../../../lab/modelos/extracao-acido-base';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import LupaExtracao from './LupaExtracao.svelte';
  import PlacaCcd from './PlacaCcd.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaExtracao; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number[]> = { 'frasco-mistura': [0, 1, 2], 'frasco-acetato': [3], 'frasco-dcm': [4], 'frasco-bic': [5], 'frasco-hcl': [6], 'frasco-naoh': [7], 'frasco-sulfato': [8] };

  let palco: HTMLDivElement;
  let cena = $state<CenaExtracao | null>(null);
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
  let lupa = $state(false);
  let verPlaca = $state(false);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  // ---------- montagem ----------
  const placaProps = $state({ estado: 'vazia', manchas: [] as typeof b.manchas, rf: dados.simulacao.rf });
  onMount(() => {
    try {
      cena = criarCenaExtracao(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, as contas e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => escolher(a));
    c.anticolisaoRotulos([]);
    c.aoSoltarResiduo((item, destino) => b.destinar(item.replace('res-', ''), destino));
    c.aoGirarTorneira((a) => b.girarTorneira(a));
    c.aoDrenar((mL) => b.drenar(mL));
    const p = mount(PlacaCcd, { target: c.ancoraPlaca, props: placaProps });
    return () => {
      unmount(p);
      c.destruir();
    };
  });
  $effect(() => { Object.assign(placaProps, { estado: b.placa, manchas: b.manchas }); });

  // ---------- motor → cena ----------
  /** o amarelo da 4-nitroanilina neutra sobre um líquido quase incolor */
  function tinta(f: Fase, camada: 'aq' | 'org', pH: number | null) {
    const k = amarelo(f, camada, pH);
    const [de, ate] = [camada === 'aq' ? [214, 230, 246] : [240, 243, 247], [236, 178, 20]];
    return { cor: `#${de.map((v, i) => Math.round(v + (ate[i] - v) * Math.min(1, k * 1.15)).toString(16).padStart(2, '0')).join('')}`, opacidade: 0.3 + 0.35 * k };
  }
  const COR: Record<Composto, string> = { ab: dados.compostos.ab.cor, na: dados.compostos.na.cor, nf: dados.compostos.nf.cor };
  const phFunil = $derived(b.funil.cloreto > b.funil.sodio ? 0 : 8);
  function bequerVis(q: 'bq1' | 'bq2'): EstadoBequer {
    const f = b.frascos[q];
    const filtrado = b.filtrados[q] !== null;
    const pH = b.ph(q);
    const local: Local = filtrado ? 'bancada' : b.gelo[q] ? 'gelo' : b.secante === null && b.recipiente === q && b.solvente ? 'funil' : 'bancada';
    const V = filtrado ? 0 : f.Vaq + f.Vorg;
    return { V, ...tinta(f, 'aq', pH), solido: filtrado ? 0 : Math.min(1, massaDe(b.solidoEm(q)) / 1), corSolido: COR[q === 'bq1' ? 'ab' : 'na'], local, pH: f.Vaq > 1 && !filtrado ? fmt(Math.min(PROTO.pH_max_visor, Math.max(0, pH ?? 7)), 0) : '' };
  }
  const residuoVis = (id: string) => b.residuosDisponiveis.includes(id) && b.residuos[id] !== b.destinoCerto(id);
  const estado = $derived<EstadoCena>({
    niveis: {
      mistura: 0.8 - (b.mistura ?? b.massaNaBalanca) * 0.05,
      acetato: b.solvente === 'acetato' ? 0.55 : 0.75, dcm: b.solvente === 'dcm' ? 0.55 : 0.75,
      bic: 0.85 - b.porcoes.bic * 0.08, hcl: 0.85 - b.porcoes.hcl * 0.08 - b.vHcl * 0.003, naoh: 0.85 - b.vNaoh * 0.004, sulfato: b.secante ? 0.6 : 0.75,
    },
    balanca: { leitura: b.massas ? b.massas[2] : b.mistura !== null ? 0 : b.leituraBalanca, vidro: b.solvente === null, po: Math.min(1, b.massaNaBalanca / 4) },
    funil: { Vaq: b.funil.Vaq, Vorg: b.funil.Vorg, aq: tinta(b.funil, 'aq', phFunil), org: tinta(b.funil, 'org', null), aquosaEmbaixo: b.aquosaEmbaixo, rolha: b.rolha, abertura: b.abertura },
    bq1: bequerVis('bq1'),
    bq2: bequerVis('bq2'),
    erl: {
      V: b.neutro ? 0 : b.frascos.erl.Vaq + b.frascos.erl.Vorg, ...tinta(b.frascos.erl, 'org', null), solido: 0, corSolido: '', pH: '',
      local: b.secante !== null ? 'banho' : b.recipiente === 'erl' && b.solvente ? 'funil' : 'bancada',
    },
    recipiente: b.recipiente,
    chapa: { ligada: b.banhoC > 25, T: b.banhoC },
    vidros: b.produtos.map((p, i) => ({ po: p ? 0.8 : 0, cor: COR[COMPOSTOS[i]], massa: b.massas?.[i] ?? null })),
    placa: { estado: b.placa, manchas: b.manchas },
    residuos: { aguas: residuoVis('aguas'), solvente: residuoVis('solvente'), solidos: residuoVis('solidos') },
    niveisBombonas: Object.fromEntries(['aquoso', 'organico', 'halogenado', 'solidos'].map((t) => [t, 0.1 + 0.25 * Object.values(b.residuos).filter((v) => v === t).length])),
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => { cena?.mostrarPlaca(verPlaca); });
  const arrastaveis = $derived(['aguas', 'solvente', 'solidos'].filter(residuoVis).map((i) => `res-${i}`));
  $effect(() => cena?.definirArrastaveis(arrastaveis));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    lupa = verPlaca = false;
    jan.limpar();
    cena?.zerarPf();
  });
  // produtos e pontos de fusão: a cena acompanha o motor, à mão ou na demonstração
  let vistos = { bq1: false, bq2: false };
  $effect(() => {
    for (const q of ['bq1', 'bq2'] as const) {
      const p = !!b.filtrados[q];
      if (p && !vistos[q]) void cena?.filtrar(COR[q === 'bq1' ? 'ab' : 'na'], 0.6);
      vistos[q] = p;
    }
  });
  let pfVistos = [false, false, false];
  $effect(() => {
    b.pfs.forEach((p, i) => {
      if (p && !pfVistos[i]) void cena?.rampaPf(p.inicio, p.fim);
      pfVistos[i] = !!p;
    });
  });
  $effect(() => { if (b.placa === 'revelada' && b.modo === 'demonstracao') verPlaca = true; });
  $effect(() => { if (b.atual.id === 'residuos' || b.atual.id === 'pf') verPlaca = false; });

  // ---------- tutorial: objeto da vez ----------
  const cicloDoFunil = (r: Reagente): string => {
    const q = r === 'bic' ? 'bequer-1' : 'bequer-2';
    if (!b.agitado) return 'funil';
    if (b.abertura > 0) return 'funil-torneira';
    if (b.funil.Vaq > 1) return b.rolha ? 'funil' : b.aquosaEmbaixo ? (b.recipiente === (r === 'bic' ? 'bq1' : 'bq2') ? 'funil-torneira' : q) : b.funil.Vorg > 1 ? (b.recipiente === 'erl' ? 'funil-torneira' : 'erlenmeyer') : b.recipiente === (r === 'bic' ? 'bq1' : 'bq2') ? 'funil-torneira' : q;
    if (b.funil.Vorg < 1) return 'erlenmeyer';
    return r === 'bic' ? 'frasco-bic' : 'frasco-hcl';
  };
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-mistura';
      case 'pesar': return !b.taraFeita ? 'balanca' : b.massaNaBalanca < PROTO.massa_mistura_g - 0.05 ? 'espatula' : 'vidro-mistura';
      case 'dissolver': return b.abertura > 0 ? 'funil-torneira' : 'frasco-acetato';
      case 'previsao': return 'funil';
      case 'bicarbonato': return cicloDoFunil('bic');
      case 'acido': return cicloDoFunil('hcl');
      case 'recolher': return b.recipiente !== 'erl' ? 'erlenmeyer' : b.rolha ? 'funil' : 'funil-torneira';
      case 'secar': return 'frasco-sulfato';
      case 'evaporar': return 'banho-maria';
      case 'acidificar': return b.gelo.bq1 ? 'frasco-hcl' : 'bequer-1';
      case 'basificar': return b.gelo.bq2 ? 'frasco-naoh' : 'bequer-2';
      case 'filtrar': return 'buchner';
      case 'massas': return 'balanca';
      case 'ccd': return b.placa === 'corrida' ? 'lampada-uv' : 'cuba';
      case 'pf': return 'aparelho-pf';
      case 'residuos': return arrastaveis[0] ?? 'residuo-ácidos/bases aquosos';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado ? proximo : null));

  const DICA_FUNIL = (r: Reagente) =>
    !b.agitado ? (b.aliviado ? 'Agora agite para as camadas se tocarem.' : 'No funil: inverta e abra a torneira para aliviar, depois agite.')
      : b.funil.Vaq > 1 ? (b.rolha ? 'Tire a rolha do funil: sem ar, o líquido não desce.' : `Arraste a torneira e feche na linha entre as camadas${b.aquosaEmbaixo ? '' : ' (a de baixo é a orgânica)'}.`)
        : b.funil.Vorg < 1 ? 'Devolva a fase orgânica ao funil.'
          : `Toque no ${r === 'bic' ? 'NaHCO₃' : 'HCl'} e junte ${PROTO.porcao_mL} mL (porção ${b.porcoes[r] + 1} de ${r === 'bic' ? PROTO.porcoes_bicarbonato : PROTO.porcoes_hcl}).`;
  const dica = $derived.by((): string => {
    switch (b.atual.id) {
      case 'fichas': return 'Toque no frasco da mistura, abra as fichas e confirme a leitura.';
      case 'pesar': return 'Tare a balança, arraste a espátula até ≈ 3,0 g e guarde pelo vidro de relógio.';
      case 'dissolver': return b.abertura > 0 ? 'A torneira do funil está aberta: feche-a antes de pôr a solução.' : 'Toque no acetato de etila (ou no diclorometano) e dissolva a mistura no funil.';
      case 'previsao': return 'Toque no funil e diga em que camada a água vai ficar.';
      case 'bicarbonato': return DICA_FUNIL('bic');
      case 'acido': return DICA_FUNIL('hcl');
      case 'recolher': return 'Ponha o Erlenmeyer sob o funil, tire a rolha e escoe a fase orgânica.';
      case 'secar': return 'Toque no Na₂SO₄ e decida: secar ou pular?';
      case 'evaporar': return `Toque no banho-maria e arraste até um pouco acima de ${b.banhoIdeal} °C.`;
      case 'acidificar': return 'Béquer 1 no gelo; depois arraste o volume de HCl até pH 2 ou menos.';
      case 'basificar': return 'Béquer 2 no gelo; depois arraste o volume de NaOH até pH 10 ou mais.';
      case 'filtrar': return 'No Büchner, filtre os dois béqueres.';
      case 'massas': return 'Toque na balança e pese os três sólidos.';
      case 'ccd': return b.placa === 'corrida' ? 'Acenda a lâmpada UV.' : 'Na cuba: aplique as amostras e corra a placa.';
      case 'pf': return 'Meça o ponto de fusão de cada sólido.';
      default: return 'Arraste cada resíduo à bombona certa.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS: { id: string; nome: string; sobre: string }[] = [
    { id: 'frasco-mistura', nome: 'Mistura', sobre: 'Ácido benzoico, 4-nitroanilina e naftaleno em massas iguais. A cor amarela vem da 4-nitroanilina.' },
    { id: 'frasco-acetato', nome: 'Acetato de etila', sobre: '0,90 g/mL, ferve a 77 °C (CRC). Muito inflamável: sem chama por perto.' },
    { id: 'frasco-dcm', nome: 'Diclorometano', sobre: '1,33 g/mL, ferve a 40 °C (CRC). Suspeito de causar câncer: só na capela. O resíduo é halogenado.' },
    { id: 'frasco-bic', nome: 'NaHCO₃ 5%', sobre: 'Base fraca: tira o H⁺ do ácido benzoico e solta CO₂.' },
    { id: 'frasco-hcl', nome: 'HCl', sobre: 'Ácido forte: protona a 4-nitroanilina e, no béquer 1, devolve o H⁺ ao benzoato.' },
    { id: 'frasco-naoh', nome: 'NaOH 6 mol/L', sobre: 'Tira o H⁺ do íon da amina, no béquer 2. A neutralização aquece: por isso o gelo.' },
    { id: 'frasco-sulfato', nome: 'Na₂SO₄ anidro', sobre: 'Sal que captura a água dissolvida no solvente orgânico.' },
    { id: 'espatula', nome: 'Espátula', sobre: 'Arraste a régua para passar a mistura do frasco ao vidro de relógio.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Analítica, 0,0001 g. Pesa a mistura no começo e os três sólidos no fim.' },
    { id: 'vidro-mistura', nome: 'Vidro de relógio', sobre: `Sobre o prato (≈ ${fmt(dados.simulacao.massa_vidro_relogio_g, 1)} g: por isso se tara).` },
    { id: 'funil', nome: 'Funil de separação', sobre: 'Pera de 125 mL na argola. Nunca passe de três quartos: é preciso espaço para agitar.' },
    { id: 'funil-torneira', nome: 'Torneira', sobre: 'Arraste-a para abrir. Diminua ao chegar perto da linha entre as camadas.' },
    { id: 'bequer-1', nome: 'Béquer 1', sobre: 'Recebe a água do NaHCO₃, com o benzoato.' },
    { id: 'bequer-2', nome: 'Béquer 2', sobre: 'Recebe a água do HCl, com o íon da 4-nitroanilina.' },
    { id: 'erlenmeyer', nome: 'Erlenmeyer', sobre: 'Recebe a fase orgânica, com o naftaleno.' },
    { id: 'banho-gelo', nome: 'Banho de gelo', sobre: 'A frio, menos produto fica dissolvido, e o calor da neutralização vai embora.' },
    { id: 'banho-maria', nome: 'Banho-maria', sobre: 'Evapora o solvente na capela, sem chama.' },
    { id: 'buchner', nome: 'Büchner + vácuo', sobre: 'Funil de Büchner sobre kitassato.' },
    { id: 'produto-0', nome: 'Ácido benzoico', sobre: 'Sólido recuperado do béquer 1.' },
    { id: 'produto-1', nome: '4-Nitroanilina', sobre: 'Sólido amarelo recuperado do béquer 2.' },
    { id: 'produto-2', nome: 'Naftaleno', sobre: 'Sólido que sobrou da fase orgânica.' },
    { id: 'cuba', nome: 'Cuba de CCD', sobre: 'Placa de sílica com indicador fluorescente. O menos polar sobe mais.' },
    { id: 'lampada-uv', nome: 'Lâmpada UV', sobre: '254 nm. Não olhe direto para a luz.' },
    { id: 'aparelho-pf', nome: 'Ponto de fusão', sobre: 'Bloco aquecido com capilar e lupa (genérico, proporção aproximada).' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Aquoso, orgânico não halogenado, orgânico halogenado e sólidos. Arraste o resíduo até a certa.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino ERRADO para os resíduos deste experimento.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const NOME_RES: Record<string, string> = { aguas: 'Águas-mães', solvente: 'Solvente usado', solidos: 'Sólidos usados' };
  const RES_INFO: Record<string, { nome: string; sobre: string }> = Object.fromEntries(dados.residuos.itens.map((i) => [`res-${i.id}`, { nome: NOME_RES[i.id], sobre: `Contém: ${i.nome}.` }]));
  const CENA_NOME: Record<string, string> = { bombonas: 'residuo-orgânico não halogenado' };
  const cenaNome = (id: string) => CENA_NOME[id] ?? id;
  const paraObjeto = (a: string): string => {
    if (['display', 'tara', 'porta', 'prato'].includes(a)) return 'balanca';
    if (a.startsWith('chapa')) return 'banho-maria';
    if (a === 'kitassato' || a === 'vacuo') return 'buchner';
    if (a === 'funil-rolha' || a === 'funil-suporte') return 'funil';
    if (a.startsWith('pf-')) return 'aparelho-pf';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const objetoSel = $derived.by(() => {
    if (!sel) return null;
    const id = paraObjeto(sel);
    return OBJETOS.find((x) => x.id === id) ?? (RES_INFO[sel] ? { id: sel, ...RES_INFO[sel] } : null);
  });
  const MARGEM: Record<string, number> = { balanca: 2.1, 'banho-maria': 2.6, funil: 1.7, 'funil-torneira': 7, erlenmeyer: 3.2, 'bequer-1': 3.4, 'bequer-2': 3.4, 'banho-gelo': 2.6, buchner: 2.2, cuba: 3, 'lampada-uv': 3, 'aparelho-pf': 2.2, pia: 2.2 };
  const escolher = jan.escolher;

  const ROT_ETAPA: Record<string, string[]> = {
    pesar: ['bal'], bicarbonato: ['fun', 'bq1'], acido: ['fun', 'bq2'], recolher: ['fun', 'erl'], evaporar: ['banho'], acidificar: ['bq1'], basificar: ['bq2'], filtrar: ['bq1', 'bq2'], massas: ['prod'], pf: ['pf'],
  };
  const ROT_OBJ: Record<string, string> = { balanca: 'bal', funil: 'fun', 'funil-torneira': 'fun', 'bequer-1': 'bq1', 'bequer-2': 'bq2', erlenmeyer: 'erl', 'banho-maria': 'banho', 'produto-0': 'prod', 'produto-1': 'prod', 'produto-2': 'prod', 'aparelho-pf': 'pf' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-mistura', legenda: 'Primeiro, as fichas. A 4-nitroanilina é tóxica até pela pele; HCl e NaOH são corrosivos; o acetato de etila pega fogo com facilidade. Óculos, luvas, jaleco e capela.' },
    pesar: { cam: 'balanca', legenda: 'Pesamos 3,0 g da mistura: 1,0 g de cada sólido. Olhando, só se percebe o amarelo da 4-nitroanilina.' },
    dissolver: { cam: 'funil', legenda: 'Torneira fechada antes de tudo. A mistura entra no funil dissolvida em 30 mL de acetato de etila: os três compostos são neutros e ficam juntos.' },
    previsao: { cam: 'funil', legenda: 'Onde a água vai ficar? O acetato de etila tem 0,90 g/mL. A água é mais densa: a previsão é que fique embaixo.' },
    'bic-juntar': { cam: 'funil', legenda: 'Entram 25 mL de NaHCO₃ a 5%, e a camada aquosa vai mesmo para baixo.' },
    'bic-aliviar': { cam: 'funil', legenda: 'O bicarbonato reage com o ácido benzoico e solta CO₂. Com a rolha segura, invertemos e abrimos a torneira, virada para cima, para o gás sair.' },
    'bic-agitar': { cam: 'funil', legenda: 'Agora sim agitamos. O ácido benzoico perde H⁺, vira benzoato e passa para a água. A amina e o naftaleno ficam onde estavam.' },
    'bic-separar': { cam: 'funil-torneira', legenda: 'Sem a rolha, abrimos a torneira e fechamos bem na linha entre as camadas. O benzoato está no béquer 1.' },
    'bic-repetir': { cam: 'funil', legenda: 'Uma segunda porção busca o que ficou. Porções pequenas repetidas rendem mais que uma grande.' },
    'hcl-juntar': { cam: 'funil', legenda: 'Agora 25 mL de HCl 6 mol/L. A 4-nitroanilina é uma base muito fraca: só um ácido forte e concentrado a protona.' },
    'hcl-agitar': { cam: 'funil', legenda: 'Ao agitar, o amarelo da camada de cima enfraquece. O íon formado quase não tem cor: o par de elétrons que dava o amarelo está preso ao H⁺.' },
    'hcl-separar': { cam: 'funil-torneira', legenda: 'A camada aquosa, com o íon da amina, desce para o béquer 2.' },
    'hcl-repetir': { cam: 'funil', legenda: 'Mais duas porções de HCl. A cada uma, a fase orgânica fica mais clara.' },
    recolher: { cam: 'funil-torneira', legenda: 'O que restou no funil é a solução de naftaleno, que não reagiu com nada. Ela vai para o Erlenmeyer.' },
    secar: { cam: 'frasco-sulfato', legenda: 'Na₂SO₄ anidro captura a água que ficou dissolvida no solvente. Sem isso, ela acabaria no produto.' },
    evaporar: { cam: 'banho-maria', legenda: 'Banho-maria pouco acima de 77 °C, na capela e sem chama. O solvente vai embora e sobra o naftaleno.' },
    acidificar: { cam: 'banho-gelo', legenda: 'Béquer 1 no gelo, com HCl até pH abaixo de 2. O benzoato recupera o H⁺ e o ácido benzoico precipita, branco.' },
    basificar: { cam: 'banho-gelo', legenda: 'Béquer 2 no gelo, com NaOH até pH acima de 10. O amarelo volta, agora como sólido: é a 4-nitroanilina neutra.' },
    filtrar: { cam: 'buchner', legenda: 'Dois sólidos, duas filtrações a vácuo, com pouca água gelada para lavar.' },
    massas: { cam: 'produto-1', legenda: 'Pesamos os três. Falta sempre um pouco: parte ficou dissolvida, parte no papel.' },
    ccd: { cam: 'cuba', legenda: 'Na placa, a mistura dá três manchas e cada produto dá uma só, na altura certa. A lâmpada UV revela as que não têm cor.' },
    pf: { cam: 'aparelho-pf', legenda: 'Os pontos de fusão confirmam: faixas estreitas, perto de 122, 147 e 80 °C.' },
    residuos: { cam: 'bombonas', legenda: 'Águas-mães no aquoso, solvente no orgânico não halogenado, sulfato e placa nos sólidos. Nada na pia.' },
  };
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
    const n = cenaNome(nome);
    cena.anticolisaoRotulos([n]);
    void cena.focarObjeto(n, n === 'funil-torneira' ? 9 : 2.2);
  }
  $effect(() => { if (b.modo !== 'demonstracao') { demo.zerar(); rep?.parar(); } });
  // na demonstração, o funil se inverte quando o motor alivia ou agita
  let aliviadoAnt = true;
  let agitadoAnt = true;
  $effect(() => {
    const [al, ag] = [b.aliviado, b.agitado];
    if (b.modo === 'demonstracao') {
      if (ag && !agitadoAnt) void cena?.inverter(true);
      else if (al && !aliviadoAnt) void cena?.inverter(false);
    }
    aliviadoAnt = al;
    agitadoAnt = ag;
  });

  // ---------- ações ----------
  async function rodar(fn: () => Promise<void>) {
    if (ocupado) return;
    ocupado = true;
    try { await fn(); } finally { ocupado = false; }
  }
  const aliviar = () => rodar(async () => { b.porRolha(true); await cena?.inverter(false); b.aliviar(); });
  const agitar = () => rodar(async () => { b.porRolha(true); await cena?.inverter(true); b.agitar(); });
  const verLupa = () => (lupa = !lupa);
  const mudarVolume = (q: 'bq1' | 'bq2', v: number) => b.verter(q, v);
  const ehResiduo = $derived(!!sel && sel.startsWith('res-'));
  const idResiduo = $derived(sel?.replace('res-', '') ?? '');
  const feitaAMao = $derived({ bic: b.porcoes.bic > 0 && b.funil.Vaq < 0.5 && b.agitado, hcl: b.porcoes.hcl > 0 && b.funil.Vaq < 0.5 && b.agitado });
</script>

{#snippet bequerAcoes(q: 'bq1' | 'bq2')}
  <p class="mono">{fmt(estado[q].V, 0)} mL{estado[q].pH ? ` · papel de pH: ${estado[q].pH}` : ''}</p>
  <button type="button" class="botao botao-principal" disabled={b.recipiente === q || b.secante !== null} onclick={() => b.porRecipiente(q)}>{b.recipiente === q && b.secante === null ? 'Sob o funil ✓' : 'Pôr sob o funil'}</button>
  <button type="button" class="botao botao-secundario" disabled={estado[q].V < 0.5 || b.secante !== null} onclick={() => b.devolverAoFunil(q)}>Devolver ao funil</button>
  <button type="button" class="botao botao-secundario" aria-pressed={b.gelo[q]} disabled={!!b.filtrados[q] || estado[q].V < 0.5} onclick={() => b.porNoGelo(q, !b.gelo[q])}>{b.gelo[q] ? 'Tirar do gelo' : 'Pôr no banho de gelo'}</button>
{/snippet}
{#snippet reguaVolume(q: 'bq1' | 'bq2')}
  <p class="mono">{q === 'bq1' ? 'HCl' : 'NaOH'} 6 mol/L no béquer {q === 'bq1' ? 1 : 2}: {fmt(q === 'bq1' ? b.vHcl : b.vNaoh, 1)} mL · pH {estado[q].pH || '—'}</p>
  <div class="regua"><Regua valor={q === 'bq1' ? b.vHcl : b.vNaoh} min={0} max={q === 'bq1' ? 20 : 100} passo={q === 'bq1' ? 0.2 : 1} rotulo={`Volume vertido no béquer ${q === 'bq1' ? 1 : 2}`} falado={(v) => `${fmt(v, 1)} mililitros`} desativado={!!b.filtrados[q] || estado[q].V < 0.5} onmudou={(v) => mudarVolume(q, v)} /></div>
{/snippet}
{#snippet repetir(r: Reagente)}
  {#if feitaAMao[r] && b.secante === null}
    <button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => b.repetirPorcao(r)}>Repetir o ciclo com outra porção</button>
  {/if}
{/snippet}

<div class="bancada3d" style="--largura-painel-preso: min(300px, 46vw)">
  <div class="moldura">
  <div class="palco" bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}
    <div class="topo-palco">
      {#if !b.concluido && guiado && !objetoSel}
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
      <div class="cantos" role="group" aria-label="Câmera">
        <button type="button" class="mini" onclick={() => jan.verVisao('geral')}>Visão geral</button>
        <button type="button" class="mini" onclick={() => jan.verVisao('quadros')}>Quadros</button>
        <button type="button" class="mini" onclick={() => jan.verVisao('dentro')}>Análises</button>
      </div>
    </div>

    {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id]}
          <p class="legenda">Fichas GHS no PubChem: {#each ficha[id] as k, i}{i ? ' · ' : ''}<a href={links[k].url} target="_blank" rel="noopener">{links[k].nome.replace('mistura: ', '')}</a>{/each}. Vale a FISPQ do fornecedor.</p>
        {/if}
        <div class="botoes">
          {#if id === 'frasco-mistura'}
            <button type="button" class="botao botao-principal" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>{b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI e capela'}</button>
          {:else if id === 'espatula'}
            <p class="mono">no vidro: {fmt(b.massaNaBalanca, 4)} g (alvo ≈ {fmt(PROTO.massa_mistura_g, 1)} g)</p>
            <div class="regua"><Regua valor={b.massaNaBalanca} min={0} max={4} passo={0.01} marcas={[PROTO.massa_mistura_g]} rotulo="Massa de mistura no vidro" falado={(v) => `${fmt(v, 2)} gramas`} desativado={b.mistura !== null} onmudou={(v) => b.definirMassa(v)} /></div>
          {:else if id === 'balanca'}
            <p class="mono">visor: {fmt(estado.balanca.leitura, 4)} g</p>
            {#if b.mistura === null}
              <button type="button" class="botao botao-principal" onclick={() => b.tararBalanca()}>Tarar (vidro de relógio vazio)</button>
            {:else}
              <button type="button" class="botao botao-principal" disabled={b.massas !== null} onclick={() => b.pesarProdutos()}>{b.massas ? 'Três sólidos pesados ✓' : 'Pesar os três sólidos'}</button>
            {/if}
          {:else if id === 'vidro-mistura'}
            <button type="button" class="botao botao-principal" disabled={b.mistura !== null} onclick={() => b.guardarMistura()}>{b.mistura !== null ? `Pesado: ${fmt(b.mistura, 4)} g ✓` : 'Usar esta massa'}</button>
          {:else if id === 'frasco-acetato' || id === 'frasco-dcm'}
            {@const s = id === 'frasco-dcm' ? 'dcm' : 'acetato'}
            <button type="button" class="botao botao-principal" disabled={b.solvente !== null} onclick={() => b.dissolver(s)}>{b.solvente === s ? 'Mistura dissolvida ✓' : `Dissolver a mistura em ${PROTO.volume_solvente_mL} mL, no funil`}</button>
          {:else if id === 'frasco-bic'}
            <button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => b.juntarPorcao('bic')}>Juntar {PROTO.porcao_mL} mL ao funil</button>
            {@render repetir('bic')}
          {:else if id === 'frasco-hcl'}
            {#if b.secante === null}
              <span class="legenda">Concentração para a extração:</span>
              {#each [PROTO.hcl_forte_mol_L, PROTO.hcl_fraco_mol_L] as c}
                <button type="button" class="mini" aria-pressed={b.concHcl === c} onclick={() => b.setConcHcl(c)}>{c} mol/L</button>
              {/each}
              <button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => b.juntarPorcao('hcl')}>Juntar {PROTO.porcao_mL} mL ao funil</button>
              {@render repetir('hcl')}
            {:else}
              {@render reguaVolume('bq1')}
            {/if}
          {:else if id === 'frasco-naoh'}
            {@render reguaVolume('bq2')}
          {:else if id === 'frasco-sulfato'}
            <button type="button" class="botao botao-principal" disabled={b.secante !== null} onclick={() => b.secar(true)}>{b.secante ? 'Solução seca ✓' : 'Juntar o Na₂SO₄ e filtrar'}</button>
            <button type="button" class="botao botao-secundario" disabled={b.secante !== null} onclick={() => b.secar(false)}>Pular esta etapa</button>
          {:else if id === 'funil'}
            {#if b.previsao === null && b.porcoes.bic === 0 && b.solvente}
              <span class="legenda">A água vai ficar em qual camada?</span>
              <button type="button" class="mini" onclick={() => b.prever('cima')}>Em cima</button>
              <button type="button" class="mini" onclick={() => b.prever('baixo')}>Embaixo</button>
            {:else}
              <p class="mono">aquosa {fmt(b.funil.Vaq, 0)} mL · orgânica {fmt(b.funil.Vorg, 0)} mL · {b.rolha ? 'com rolha' : 'sem rolha'}</p>
              <button type="button" class="botao botao-principal" disabled={ocupado || b.aliviado || b.volumeFunil < 1} onclick={aliviar}>Inverter e aliviar o gás</button>
              <button type="button" class="botao botao-principal" disabled={ocupado || b.agitado || b.volumeFunil < 1} onclick={agitar}>Agitar</button>
              <button type="button" class="botao botao-secundario" aria-pressed={b.rolha} disabled={ocupado} onclick={() => b.porRolha(!b.rolha)}>{b.rolha ? 'Tirar a rolha' : 'Pôr a rolha'}</button>
            {/if}
            <button type="button" class="botao botao-secundario" aria-pressed={lupa} disabled={!b.solvente} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
          {:else if id === 'funil-torneira'}
            <p class="mono">recebe: {b.recipiente === 'bq1' ? 'béquer 1' : b.recipiente === 'bq2' ? 'béquer 2' : 'Erlenmeyer'} · aquosa {fmt(b.funil.Vaq, 1)} mL · orgânica {fmt(b.funil.Vorg, 1)} mL</p>
            <div class="regua"><Regua valor={b.abertura} min={0} max={1} passo={0.05} rotulo="Abertura da torneira" falado={(v) => `${Math.round(v * 100)} por cento aberta`} onmudou={(v) => b.girarTorneira(v)} /></div>
            <button type="button" class="botao botao-principal" disabled={b.abertura === 0} onclick={() => b.girarTorneira(0)}>Fechar a torneira</button>
            <button type="button" class="botao botao-secundario" disabled={b.volumeFunil < 1 || !b.agitado} onclick={() => b.escoarAteALinha()}>{b.funil.Vaq > 0.5 && b.funil.Vorg > 0.5 ? 'Escoar até a linha e fechar' : 'Escoar tudo'}</button>
          {:else if id === 'bequer-1'}
            {@render bequerAcoes('bq1')}
          {:else if id === 'bequer-2'}
            {@render bequerAcoes('bq2')}
          {:else if id === 'erlenmeyer'}
            <p class="mono">{fmt(estado.erl.V, 0)} mL</p>
            <button type="button" class="botao botao-principal" disabled={b.recipiente === 'erl' || b.secante !== null} onclick={() => b.porRecipiente('erl')}>{b.recipiente === 'erl' && b.secante === null ? 'Sob o funil ✓' : 'Pôr sob o funil'}</button>
            <button type="button" class="botao botao-secundario" disabled={estado.erl.V < 0.5 || b.secante !== null} onclick={() => b.devolverAoFunil('erl')}>Devolver ao funil</button>
          {:else if id === 'banho-gelo'}
            {#each ['bq1', 'bq2'] as const as q, i}
              <button type="button" class="botao botao-secundario" aria-pressed={b.gelo[q]} disabled={!!b.filtrados[q] || estado[q].V < 0.5} onclick={() => b.porNoGelo(q, !b.gelo[q])}>{b.gelo[q] ? `Tirar o béquer ${i + 1}` : `Pôr o béquer ${i + 1} no gelo`}</button>
            {/each}
          {:else if id === 'banho-maria'}
            <p class="mono">banho {fmt(b.banhoC, 0)} °C · o solvente ferve a {b.banhoIdeal} °C</p>
            <div class="regua"><Regua valor={b.banhoC} min={25} max={100} passo={1} marcas={[b.banhoIdeal]} rotulo="Temperatura do banho-maria" falado={(v) => `${v} graus Celsius`} desativado={b.neutro !== null} onmudou={(v) => b.ajustarBanho(v)} /></div>
            <button type="button" class="botao botao-principal" disabled={b.neutro !== null} onclick={() => b.evaporar()}>{b.neutro ? 'Solvente evaporado ✓' : 'Evaporar o solvente'}</button>
          {:else if id === 'buchner'}
            {#each ['bq1', 'bq2'] as const as q, i}
              <button type="button" class="botao botao-principal" disabled={!!b.filtrados[q]} onclick={() => b.filtrar(q)}>{b.filtrados[q] ? `Béquer ${i + 1} filtrado ✓` : `Filtrar o béquer ${i + 1}`}</button>
            {/each}
          {:else if id.startsWith('produto-')}
            {@const i = Number(id.slice(-1))}
            <p class="mono">{b.produtos[i] ? (b.massas ? `${fmt(b.massas[i], 4)} g` : 'sólido seco, ainda sem pesar') : 'vazio'}{b.pfs[i] ? ` · PF ${fmt(b.pfs[i]!.inicio, 1)}–${fmt(b.pfs[i]!.fim, 1)} °C` : ''}</p>
          {:else if id === 'cuba' || id === 'lampada-uv'}
            {#if id === 'cuba'}
              <button type="button" class="botao botao-principal" disabled={b.placa !== 'vazia' && b.placa !== 'aplicada'} onclick={() => b.correrPlaca()}>{b.placa === 'vazia' ? 'Aplicar as 4 amostras' : b.placa === 'aplicada' ? 'Correr a placa' : 'Placa corrida ✓'}</button>
            {:else}
              <button type="button" class="botao botao-principal" disabled={b.placa === 'revelada'} onclick={() => { b.revelar(); verPlaca = b.placa === 'revelada'; }}>{b.placa === 'revelada' ? 'Placa revelada ✓' : 'Acender sobre a placa'}</button>
            {/if}
            <button type="button" class="botao botao-secundario" aria-pressed={verPlaca} disabled={b.placa === 'vazia'} onclick={() => (verPlaca = !verPlaca)}>{verPlaca ? 'Esconder a placa' : 'Ver a placa de perto'}</button>
          {:else if id === 'aparelho-pf'}
            {#each COMPOSTOS as c, i}
              <button type="button" class="botao botao-secundario" disabled={!!b.pfs[i]} onclick={() => b.medirPf(i)}>{NOME[c]}{b.pfs[i] ? `: ${fmt(b.pfs[i]!.inicio, 1)}–${fmt(b.pfs[i]!.fim, 1)} °C ✓` : ''}</button>
            {/each}
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o resíduo até a bombona certa, ou toque no resíduo e escolha o destino.</p>
          {:else if id === 'pia'}
            <p class="legenda">Solvente, amina tóxica e ácido não vão para a pia.</p>
          {/if}
        </div>
        {#if ehResiduo}
          <div class="botoes" role="group" aria-label="Destino do resíduo">
            <span class="legenda">Destino:</span>
            {#each TRATAMENTOS as t}
              <button type="button" class="mini" aria-pressed={b.residuos[idResiduo] === t.id} onclick={() => b.destinar(idResiduo, t.id)}>{t.nome}</button>
            {/each}
          </div>
        {/if}
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if lupa}
    <div class="lupa-fixa"><LupaExtracao org={b.funil.org} aq={b.funil.aq} inicial={b.inicial} temAgua={b.funil.Vaq > 0.5} aquosaEmbaixo={b.aquosaEmbaixo} /></div>
  {/if}
  </div>

  <div class="lista" role="toolbar" aria-label="Objetos da bancada">
    {#each QUADROS as q}
      <button type="button" class="mini" onclick={() => escolher(q.id)}>{q.nome}</button>
    {/each}
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && proximo !== null && paraObjeto(proximo) === o.id} aria-pressed={objetoSel?.id === o.id} onclick={() => escolher(o.id)}>{o.nome}</button>
    {/each}
    {#each arrastaveis as r}
      <button type="button" class="mini" class:proximo={guiado && proximo === r} aria-pressed={sel === r} onclick={() => escolher(r)}>{RES_INFO[r].nome}</button>
    {/each}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada. Arraste a torneira do funil para abri-la; arraste os resíduos até as bombonas; arraste o fundo para girar a câmera.</p>
</div>

<style>
  /* o aviso fica no pé da cena: no alto ele cobriria o funil */
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  /* lupa: no canto da cena; no celular, logo abaixo dela */
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 15.5rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 24rem; margin: var(--espaco-2) auto 0; } }
</style>
