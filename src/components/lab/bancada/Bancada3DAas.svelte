<script lang="ts">
  // ============================================================
  // Bancada3DAas.svelte — a bancada 3D da síntese do AAS (O-2).
  // Liga o MOTOR (src/lab/motor/sintese-aas.svelte.ts) à CENA
  // (src/lab/cena/cenaAas.ts). Tocar num objeto abre a janela de ações ao
  // lado dele; a lista de objetos faz o mesmo pelo teclado. Controles
  // contínuos (espátula, banho, anidrido, gotas, braço do ATR) são réguas
  // arrastáveis. Só é baixado no clique.
  // ============================================================
  import { mount, onMount, unmount } from 'svelte';
  import dados from '../../../data/lab/sintese-aas-bancada.json';
  import { criarCenaAas, type CenaAas, type EstadoCena } from '../../../lab/cena/cenaAas';
  import { BANHO, ENTRADA, TRATAMENTOS, type BancadaAas, type Tubo } from '../../../lab/motor/sintese-aas.svelte';
  import { url } from '../../../lib/caminhos';
  import LupaAas from './LupaAas.svelte';
  import EspectroIvAas from './EspectroIvAas.svelte';
  import './bancada3d.css';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';

  let { b, aoQuadro }: { b: BancadaAas; aoQuadro: (alvo: string) => void } = $props();

  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, reduz ? 40 : ms));
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-sa': 0, 'frasco-anidrido': 1, 'frasco-h3po4': 2, 'frasco-etanol': 3, 'frasco-fecl3': 4 };

  let palco: HTMLDivElement;
  let cena = $state<CenaAas | null>(null);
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
  let verEspectro = $state(false);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  // ---------- estado local (só visual) ----------
  let portaBal = $state(true);
  let localErl = $state<'bancada' | 'banho' | 'gelo'>('bancada');
  let localProd = $state<'bancada' | 'balanca'>('bancada');
  let vacuo = $state(false);
  let vazio1 = $state(false); // Erlenmeyer já despejado na 1ª filtração
  let recristVis = $state(false); // cristais de volta ao Erlenmeyer (recristalização)
  let secoVis = $state(false); // 2ª filtração feita, cristais no vidro
  let amostraAtr = $state(false);
  let medindo = $state(false);
  let gotasSel = $state(ENTRADA.gotas);

  // ---------- montagem ----------
  const lupaProps = $state({ progresso: 0 });
  const espProps = $state<{ espectro: { nu: number; T: number }[] | null; padrao: { nu: number; T: number }[] | null }>({ espectro: null, padrao: null });
  onMount(() => {
    try {
      cena = criarCenaAas(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Os cálculos e o roteiro escrito continuam abaixo da bancada.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => escolher(a));
    c.anticolisaoRotulos([]);
    c.aoSoltarResiduo((item, destino) => b.destinar(item.replace('res-', ''), destino));
    const l = mount(LupaAas, { target: c.ancoraLupa, props: lupaProps });
    const e = mount(EspectroIvAas, { target: c.ancoraEspectro, props: espProps });
    return () => {
      unmount(l);
      unmount(e);
      c.destruir();
    };
  });
  $effect(() => { lupaProps.progresso = b.progresso; });
  $effect(() => {
    espProps.espectro = b.espectro;
    espProps.padrao = b.espectro ? b.espectroPadrao : null;
  });

  // ---------- motor → cena ----------
  const vReacao = $derived((b.vAnidrido ?? 0) + b.gotas * 0.05);
  const volumeErl = $derived(
    secoVis ? 0 : recristVis ? 15 : vazio1 ? 0 : !b.feito('anidrido') ? 0 : vReacao + (b.feito('agua') ? 50 : 0),
  );
  const cristais = $derived(
    secoVis ? 0 : recristVis ? 0.8 : vazio1 ? 0 : b.feito('resfriar') ? 1 : b.feito('agua') ? 0.6 : b.feito('aquecer') ? 0 : b.saPesado !== null ? 0.6 : 0,
  );
  const residuoVis = (id: string) => b.residuosDisponiveis.includes(id) && b.residuos[id] !== dados.residuos.itens.find((i) => i.id === id)!.destino;
  const estado = $derived<EstadoCena>({
    frascos: {
      sa: 0.85 - b.massaNaBalanca * 0.04,
      anidrido: 0.8 - (b.vAnidrido ?? 0) * 0.05,
      h3po4: 0.8 - b.gotas * 0.01,
      etanol: b.feito('recristalizar') ? 0.6 : 0.75,
      fecl3: b.tubos.some(Boolean) ? 0.6 : 0.7,
    },
    balanca: {
      leitura: localProd === 'balanca' ? (b.massaProduto ?? 0) : b.saPesado !== null ? 0 : b.leituraBalanca,
      porta: portaBal || localProd === 'balanca',
      vidroSa: localProd !== 'balanca',
      saNoVidro: b.saPesado !== null ? 0 : b.massaNaBalanca,
    },
    proveta_mL: !b.feito('agua') ? 50 : !b.feito('lavar') ? 10 : 0,
    erlenmeyer: {
      volume_mL: volumeErl,
      cor: b.feito('agua') && !vazio1 ? '#f1f1ec' : recristVis ? '#eef3f8' : '#f6f4ea',
      opacidade: b.feito('agua') && !vazio1 ? 0.6 : 0.3,
      cristais,
      agitando: localErl === 'banho' && ocupado,
    },
    chapa: { ligada: b.banhoC > 25, T: b.banhoC },
    buchner: { vacuo },
    produto: { po: secoVis ? 1 : 0, cor: '#fbfbf6' },
    tubos: b.tubos,
    pf: { T: b.pf ? b.pf.fim : null, estado: b.pf ? `${fmt(b.pf.inicio, 1)}–${fmt(b.pf.fim, 1)} °C` : '', capilar: b.pf !== null, fundido: b.pf ? 1 : 0 },
    atr: { braco: b.braco, amostra: amostraAtr || b.espectro !== null, medindo },
    capela: b.capelaLigada,
    residuos: { filtrado: residuoVis('filtrado'), recristal: residuoVis('recristal'), tubos: residuoVis('tubos') },
    niveisBombonas: Object.fromEntries(['aquoso', 'organico', 'metais'].map((t) => [t, 0.1 + 0.2 * Object.values(b.residuos).filter((v) => v === t).length])),
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => { cena?.mostrarLupa(lupa); });
  $effect(() => { cena?.mostrarEspectro(verEspectro); });
  // o painel do espectro cobre as bombonas: fecha ao chegar nos resíduos (o aluno pode reabrir no FTIR)
  $effect(() => { if (b.modo !== 'demonstracao' && b.atual.id === 'residuos') verEspectro = false; });
  const arrastaveis = $derived(['filtrado', 'recristal', 'tubos'].filter(residuoVis).map((i) => `res-${i}`));
  $effect(() => cena?.definirArrastaveis(arrastaveis));

  // recomeço
  let geracaoVista = 0;
  $effect(() => {
    const g = b.geracao;
    if (g === geracaoVista) return;
    geracaoVista = g;
    portaBal = true; vacuo = false; vazio1 = false; recristVis = false; secoVis = false; amostraAtr = false; medindo = false;
    lupa = false; verEspectro = false; jan.limpar(); gotasSel = ENTRADA.gotas; pfVisto = false;
    if (localErl !== 'bancada') { cena?.irErlenmeyer('bancada'); localErl = 'bancada'; }
    if (localProd !== 'bancada') { cena?.levarProduto('bancada'); localProd = 'bancada'; }
  });

  // ponto de fusão: a rampa acompanha o resultado do motor (manual ou demonstração)
  let pfVisto = false;
  $effect(() => {
    const p = b.pf;
    if (!p) { pfVisto = false; return; }
    if (pfVisto) return;
    pfVisto = true;
    void cena?.rampaPf(p.inicio, p.fim);
  });

  // demonstração: o motor roda sozinho e a cena acompanha
  let passosVistos = 0;
  $effect(() => {
    const feitos = b.passosFeitos;
    if (b.modo !== 'demonstracao') { passosVistos = feitos.length; return; }
    while (passosVistos < feitos.length) {
      const id = feitos[passosVistos++];
      if (id === 'aquecer') { void cena?.irErlenmeyer('banho'); localErl = 'banho'; }
      if (id === 'agua') { void cena?.irErlenmeyer('bancada'); localErl = 'bancada'; }
      if (id === 'resfriar') { void cena?.irErlenmeyer('gelo'); localErl = 'gelo'; }
      if (id === 'filtrar') { vacuo = true; void cena?.despejar(0.6).then(() => { vazio1 = true; localErl = 'bancada'; }); }
      if (id === 'lavar') void cena?.lavarSolido(0.6);
      if (id === 'recristalizar') void cena?.devolverAoErlenmeyer().then(() => { recristVis = true; });
      if (id === 'secar') void cena?.despejar(0.5).then(() => cena?.transferirSolido(1)).then(() => { recristVis = false; secoVis = true; vacuo = false; });
    }
  });
  $effect(() => {
    if (b.modo === 'demonstracao' && b.massaProduto !== null && localProd !== 'balanca') { localProd = 'balanca'; void cena?.levarProduto('balanca'); }
  });
  $effect(() => {
    if (b.modo === 'demonstracao' && b.espectroOk && !verEspectro) { amostraAtr = true; verEspectro = true; }
  });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-sa';
      case 'vidraria': return 'erlenmeyer';
      case 'pesar': return !b.taraFeita ? 'balanca' : b.massaNaBalanca < ENTRADA.mSa_g - 0.05 ? 'espatula' : 'vidro-sa';
      case 'capela': return 'capela';
      case 'anidrido': return 'frasco-anidrido';
      case 'catalisador': return 'frasco-h3po4';
      case 'aquecer': return localErl !== 'banho' ? 'erlenmeyer' : 'banho-maria';
      case 'agua': return 'proveta';
      case 'resfriar': return 'banho-gelo';
      case 'filtrar': case 'lavar': case 'secar': return 'buchner';
      case 'recristalizar': return 'frasco-etanol';
      case 'rendimento': return localProd !== 'balanca' ? 'vidro-produto' : 'balanca';
      case 'previsao': case 'fecl3': return 'estante';
      case 'pf': return 'aparelho-pf';
      case 'ftir': return 'ftir';
      case 'residuos': return arrastaveis[0] ?? 'residuo-ácidos/bases aquosos';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado ? proximo : null));

  const DICA_3D: Record<string, string> = {
    fichas: 'Toque no frasco de ácido salicílico, abra a ficha e confirme a leitura.',
    vidraria: 'Toque no Erlenmeyer e escolha: seco da estufa ou recém-lavado?',
    pesar: 'Tare a balança, arraste a espátula até ≈ 3,0 g e transfira pelo vidro de relógio.',
    capela: 'Toque na placa da capela e ligue a exaustão.',
    anidrido: 'Toque no anidrido, arraste a régua até ≈ 5 mL e junte ao Erlenmeyer.',
    catalisador: 'Toque no H₃PO₄ e junte ≈ 5 gotas.',
    aquecer: 'Leve o Erlenmeyer ao banho-maria, arraste a temperatura para 50–60 °C e aqueça.',
    agua: 'Toque na proveta e junte os 50 mL de água gelada.',
    resfriar: 'Toque no banho de gelo e ponha o Erlenmeyer.',
    filtrar: 'No Büchner: ligue o vácuo e despeje a suspensão.',
    lavar: 'No Büchner: lave os cristais (gelada ou quente?).',
    recristalizar: 'Toque no etanol e escolha como recristalizar.',
    secar: 'No Büchner: filtre de novo e passe os cristais ao vidro de relógio.',
    rendimento: 'Leve o vidro com o produto à balança e pese.',
    previsao: 'Toque na estante de tubos e preveja qual fica violeta.',
    fecl3: 'Na estante, pingue o FeCl₃ nos três tubos.',
    pf: 'Toque no aparelho de PF e meça a faixa de fusão.',
    ftir: 'No FTIR: ponha a amostra, arraste o braço até baixar e registre.',
    residuos: 'Arraste cada resíduo à bombona certa.',
  };

  // ---------- objetos ----------
  const OBJETOS: { id: string; nome: string; sobre: string }[] = [
    { id: 'frasco-sa', nome: 'Ácido salicílico', sobre: 'Sólido branco, C₇H₆O₃ (138,12 g/mol; PF 158,6 °C, CRC). Tem um –OH de fenol e um –COOH.' },
    { id: 'frasco-anidrido', nome: 'Anidrido acético', sobre: '(CH₃CO)₂O, líquido (1,082 g/mL; PE 139,5 °C, CRC). Corrosivo e lacrimogêneo: só na capela.' },
    { id: 'frasco-h3po4', nome: 'H₃PO₄ 85%', sobre: 'Catalisador ácido (o roteiro aceita também gotas de H₂SO₄ concentrado). Corrosivo.' },
    { id: 'frasco-etanol', nome: 'Etanol', sobre: 'Solvente da recristalização: dissolve o AAS morno; a água, junta depois, faz o AAS sair da solução.' },
    { id: 'frasco-fecl3', nome: 'FeCl₃ alcoólico', sobre: 'Reagente do teste de fenol: com –OH fenólico livre forma complexo vermelho a violeta.' },
    { id: 'espatula', nome: 'Espátula', sobre: 'Arraste a régua para tirar o sólido do frasco para o vidro de relógio.' },
    { id: 'balanca', nome: 'Balança', sobre: 'Analítica de 4 casas (0,0001 g), com corta-vento. Proporção aproximada.' },
    { id: 'vidro-sa', nome: 'Vidro de relógio', sobre: `Vidro de relógio sobre o prato (≈ ${fmt(dados.simulacao.massa_vidro_relogio_g, 1)} g: por isso se tara).` },
    { id: 'erlenmeyer', nome: 'Erlenmeyer', sobre: 'Erlenmeyer de 125 mL, onde a reação acontece. A lupa mostra quantas moléculas já viraram AAS.' },
    { id: 'chapa', nome: 'Chapa', sobre: 'Chapa aquecedora sob o banho-maria. Arraste a temperatura na janela do banho.' },
    { id: 'banho-maria', nome: 'Banho-maria', sobre: 'Béquer de 600 mL com água (ISO 3819). O roteiro pede 50–60 °C por 15 min.' },
    { id: 'proveta', nome: 'Água gelada', sobre: 'Proveta de 50 mL com água gelada: 50 mL para destruir o anidrido e precipitar; depois um pouco para lavar.' },
    { id: 'banho-gelo', nome: 'Banho de gelo', sobre: 'Cristalizador com água e gelo para resfriar o Erlenmeyer antes de filtrar.' },
    { id: 'buchner', nome: 'Büchner + vácuo', sobre: 'Funil de Büchner de porcelana sobre kitassato, com vácuo.' },
    { id: 'vidro-produto', nome: 'Produto', sobre: 'Vidro de relógio dos cristais secos: da filtração à balança.' },
    { id: 'estante', nome: 'Tubos (FeCl₃)', sobre: 'Três tubos: padrão de ácido salicílico, AAS bruto (antes de recristalizar) e AAS recristalizado.' },
    { id: 'aparelho-pf', nome: 'Ponto de fusão', sobre: 'Aparelho de bloco aquecido com capilar e lupa (genérico, proporção aproximada).' },
    { id: 'ftir', nome: 'FTIR-ATR', sobre: 'Espectrômetro FTIR com acessório de ATR: a amostra é prensada sobre um cristal pelo braço de pressão.' },
    { id: 'capela', nome: 'Capela', sobre: 'Exaustão da capela: ligue antes de abrir o anidrido acético.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Três bombonas: ácidos/bases aquosos, orgânico não halogenado e metais. Arraste o resíduo até a certa.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino ERRADO para os resíduos deste experimento.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const RES_INFO: Record<string, { nome: string; sobre: string }> = Object.fromEntries(
    dados.residuos.itens.map((i) => [`res-${i.id}`, { nome: i.id === 'filtrado' ? 'Água-mãe da síntese' : i.id === 'recristal' ? 'Água-mãe da recristalização' : 'Tubos do FeCl₃', sobre: `Contém: ${i.nome}.` }]),
  );
  const CENA_NOME: Record<string, string> = { bombonas: 'residuo-orgânico não halogenado' };
  const cenaNome = (id: string) => CENA_NOME[id] ?? id;
  const paraObjeto = (a: string): string => {
    if (['display', 'tara', 'porta', 'prato'].includes(a)) return 'balanca';
    if (a.startsWith('chapa')) return 'chapa';
    if (a === 'kitassato' || a === 'vacuo') return 'buchner';
    if (a.startsWith('pf-')) return 'aparelho-pf';
    if (a.startsWith('atr-')) return 'ftir';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const objetoSel = $derived.by(() => {
    if (!sel) return null;
    const id = paraObjeto(sel);
    const o = OBJETOS.find((x) => x.id === id);
    if (o) return o;
    return RES_INFO[sel] ? { id: sel, ...RES_INFO[sel] } : null;
  });

  // ---------- seleção e janela de ações ----------
  const MARGEM: Record<string, number> = { balanca: 2.1, chapa: 2.6, 'banho-maria': 2.6, erlenmeyer: 3.2, proveta: 1.8, pia: 2.2, 'banho-gelo': 2.6, buchner: 2.2, estante: 2.6, 'aparelho-pf': 2.2, ftir: 1.9 };
  const escolher = jan.escolher;
  const fecharJanela = jan.fechar;

  const ROT_ETAPA: Record<string, string[]> = {
    pesar: ['bal'], anidrido: ['erl'], catalisador: ['erl'], aquecer: ['banho', 'erl'], agua: ['prov', 'erl'], resfriar: ['erl'], lavar: ['prov'],
    rendimento: ['bal', 'prod'], previsao: ['est'], fecl3: ['est'], pf: ['pf'], ftir: ['ir'],
  };
  const ROT_OBJ: Record<string, string> = { balanca: 'bal', 'vidro-sa': 'bal', proveta: 'prov', erlenmeyer: 'erl', 'banho-maria': 'banho', chapa: 'banho', 'vidro-produto': 'prod', estante: 'est', 'aparelho-pf': 'pf', ftir: 'ir' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-anidrido', legenda: 'Antes de abrir os frascos, as fichas: anidrido acético e ácido fosfórico são corrosivos, e o anidrido tem vapor lacrimogêneo. Óculos, luvas, jaleco e capela.' },
    vidraria: { cam: 'erlenmeyer', legenda: 'Escolhemos um Erlenmeyer seco, da estufa. Qualquer água gastaria anidrido e deixaria ácido salicílico sem reagir.' },
    pesar: { cam: 'balanca', legenda: `Tara com o vidro de relógio e ≈ ${fmt(ENTRADA.mSa_g, 1)} g de ácido salicílico, que vai ao Erlenmeyer. É a massa pesada que entra nas contas.` },
    capela: { cam: 'capela', legenda: 'Ligamos a exaustão da capela antes de abrir o anidrido.' },
    anidrido: { cam: 'frasco-anidrido', legenda: `Medimos ${fmt(ENTRADA.vAnidrido_mL, 0)} mL de anidrido: cerca de 53 mmol para 21,7 mmol de ácido salicílico. O ácido salicílico é o limitante.` },
    catalisador: { cam: 'frasco-h3po4', legenda: 'Cinco gotas de H₃PO₄ 85%: o H⁺ protona a carbonila do anidrido e a deixa mais atacável pelo –OH do fenol.' },
    aquecer: { cam: 'banho-maria', legenda: 'Banho-maria a 55 °C por 15 minutos (aqui, alguns segundos). O sólido dissolve e a lupa mostra as moléculas virando AAS.' },
    agua: { cam: 'proveta', legenda: 'Fora do banho, 50 mL de água gelada: o anidrido que sobrou vira ácido acético e o AAS, pouco solúvel a frio, precipita.' },
    resfriar: { cam: 'banho-gelo', legenda: 'O Erlenmeyer vai ao gelo: a frio, menos AAS fica dissolvido.' },
    filtrar: { cam: 'buchner', legenda: 'Filtração a vácuo no Büchner: os cristais ficam no papel; a água-mãe ácida desce ao kitassato.' },
    lavar: { cam: 'buchner', legenda: 'Lavamos com pouca água gelada. Com água quente, parte do AAS se dissolveria e iria embora.' },
    recristalizar: { cam: 'frasco-etanol', legenda: 'Recristalização: o mínimo de etanol morno, água morna até turvar e resfriamento lento. O ácido salicílico que sobrou fica na solução. Sem ferver em água.' },
    secar: { cam: 'buchner', legenda: 'Nova filtração; os cristais vão ao vidro de relógio para secar.' },
    rendimento: { cam: 'balanca', legenda: 'Pesamos o produto seco e comparamos com a massa teórica do limitante. A recristalização custa massa, mas compra pureza.' },
    previsao: { cam: 'estante', legenda: 'Antes do teste, a previsão: o padrão de ácido salicílico tem fenol livre e com certeza fica violeta. E o nosso produto?' },
    fecl3: { cam: 'estante', legenda: 'FeCl₃ nos três tubos: violeta onde há fenol livre. O recristalizado fica amarelo: o –OH do anel virou éster.' },
    pf: { cam: 'aparelho-pf', legenda: 'Ponto de fusão do recristalizado: faixa estreita, perto dos 136 °C do AAS. Impureza baixaria e alargaria a faixa.' },
    ftir: { cam: 'ftir', legenda: 'No ATR, o braço prensa os cristais sobre o cristal. O espectro mostra o C=O de éster em ≈ 1735 cm⁻¹, que o ácido salicílico não tem.' },
    residuos: { cam: 'bombonas', legenda: 'Resíduos: água-mãe ácida na bombona de aquosos, etanol e água na de orgânicos não halogenados, e o FeCl₃ na de metais. Nada na pia.' },
  };
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
    const n = cenaNome(nome);
    cena.anticolisaoRotulos([n]);
    void cena.focarObjeto(n, 1.9);
  }
  $effect(() => {
    if (b.modo !== 'demonstracao') {
      demo.zerar();
      rep?.parar();
    }
  });

  // ---------- ações ----------
  async function rodar(fn: () => Promise<void>) {
    if (ocupado) return;
    ocupado = true;
    try { await fn(); } finally { ocupado = false; }
  }
  const aviso = (texto: string) => (b.mensagem = { tipo: 'aviso', texto });
  async function moverErl(destino: 'bancada' | 'banho' | 'gelo') {
    await rodar(async () => {
      await cena?.irErlenmeyer(destino);
      localErl = destino;
    });
  }
  async function aquecer() {
    if (localErl !== 'banho') return aviso('Ponha o Erlenmeyer no banho-maria primeiro.');
    if (!b.feito('anidrido')) return aviso('Junte o anidrido (e o catalisador) antes de aquecer.');
    await rodar(async () => {
      await esperar(2400);
      b.aquecer();
    });
  }
  async function verterAgua() {
    if (!b.feito('aquecer')) return aviso('A água gelada entra depois dos 15 min no banho-maria.');
    if (b.feito('agua')) return;
    await rodar(async () => {
      if (localErl === 'banho') { await cena?.irErlenmeyer('bancada'); localErl = 'bancada'; }
      b.adicionarAgua();
    });
  }
  async function irAoGelo() {
    if (!b.feito('agua')) return aviso('Primeiro a água gelada; o gelo vem depois da precipitação.');
    await rodar(async () => {
      await cena?.irErlenmeyer('gelo');
      localErl = 'gelo';
      await esperar(1400);
      if (!b.feito('resfriar')) b.resfriar();
    });
  }
  async function despejar() {
    if (!vacuo) return void (b.mensagem = { tipo: 'erro', texto: 'Ligue o vácuo antes de despejar a suspensão.' });
    if (!b.feito('agua')) return aviso('Ainda não há cristais: falta a água gelada.');
    if (b.feito('filtrar')) return;
    await rodar(async () => {
      await cena?.despejar(0.6);
      vazio1 = true;
      localErl = 'bancada';
      b.filtrar();
    });
  }
  async function lavar(quente: boolean) {
    if (!b.feito('filtrar') || b.feito('lavar')) return;
    await rodar(async () => {
      await cena?.lavarSolido(0.6, quente ? 0.7 : 1);
      b.lavar(quente);
    });
  }
  async function recristalizar(fervendo: boolean) {
    if (!b.feito('lavar')) return aviso('Filtre e lave o AAS bruto antes de recristalizar.');
    if (b.feito('recristalizar')) return;
    await rodar(async () => {
      await cena?.devolverAoErlenmeyer();
      recristVis = true;
      await esperar(1200);
      b.recristalizarProduto(fervendo);
    });
  }
  async function secar() {
    if (!b.feito('recristalizar')) return aviso('Recristalize antes de secar.');
    if (!vacuo) return void (b.mensagem = { tipo: 'erro', texto: 'Ligue o vácuo para filtrar os cristais recristalizados.' });
    if (b.feito('secar')) return;
    await rodar(async () => {
      await cena?.despejar(0.5);
      await cena?.transferirSolido(1);
      recristVis = false;
      secoVis = true;
      vacuo = false;
      b.secar();
    });
  }
  async function levar(destino: 'bancada' | 'balanca') {
    if (!secoVis) return aviso('Ainda não há cristais no vidro de relógio.');
    await rodar(async () => {
      await cena?.levarProduto(destino);
      localProd = destino;
    });
  }
  function pesarProduto() {
    if (localProd !== 'balanca') return aviso('Leve o vidro com o produto à balança.');
    b.pesarProduto();
  }
  async function medirIV() {
    if (!amostraAtr) return aviso('Ponha os cristais sobre o cristal do ATR primeiro.');
    await rodar(async () => {
      medindo = true;
      await esperar(1500);
      b.registrarIV();
      medindo = false;
      verEspectro = true;
    });
  }
  const verLupa = () => {
    lupa = !lupa;
    if (lupa) void cena?.focarObjeto('erlenmeyer', 2.6);
  };
  const ehResiduo = $derived(!!sel && sel.startsWith('res-'));
  const idResiduo = $derived(sel?.replace('res-', '') ?? '');
  const NOME_TUBO: Record<Tubo, string> = { padrao: 'padrão de ácido salicílico', bruto: 'AAS bruto', recristalizado: 'AAS recristalizado' };
</script>

<div class="bancada3d" style="--largura-painel-preso: min(320px, 50vw)">
  <div class="palco" bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <div class="topo-palco">
      {#if !b.concluido && guiado && !objetoSel}
        <div class="balao" aria-live="polite">
          <p><strong>{b.atual.titulo}.</strong> {DICA_3D[b.atual.id]}</p>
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

    {#if b.mensagem}
      <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
    {/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">Ficha GHS no PubChem</a> (CID {links[ficha[id]].cid}); a FISPQ do fornecedor é o documento que vale.</p>
        {/if}
        <div class="botoes">
          {#if id === 'frasco-sa'}
            <button type="button" class="botao botao-principal" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>{b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI e capela'}</button>
          {:else if id === 'erlenmeyer'}
            {#if b.erlenmeyerSeco === null}
              <span class="legenda">Qual Erlenmeyer usar?</span>
              <button type="button" class="mini" onclick={() => b.escolherErlenmeyer(true)}>Seco, da estufa</button>
              <button type="button" class="mini" onclick={() => b.escolherErlenmeyer(false)}>Recém-lavado, ainda molhado</button>
            {:else}
              <p class="mono">{b.erlenmeyerSeco ? 'seco' : 'molhado'} · {fmt(volumeErl, 1)} mL · {localErl === 'banho' ? 'no banho-maria' : localErl === 'gelo' ? 'no gelo' : 'na bancada'}</p>
            {/if}
            <button type="button" class="botao botao-secundario" disabled={ocupado || localErl === 'banho' || vazio1} onclick={() => moverErl('banho')}>Pôr no banho-maria</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || localErl === 'bancada'} onclick={() => moverErl('bancada')}>Tirar para a bancada</button>
            <button type="button" class="botao botao-secundario" aria-pressed={lupa} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
          {:else if id === 'espatula'}
            <p class="mono">no vidro: {fmt(b.massaNaBalanca, 4)} g (alvo ≈ {fmt(ENTRADA.mSa_g, 1)} g)</p>
            <div class="regua"><Regua valor={b.massaNaBalanca} min={0} max={5} passo={0.01} marcas={[ENTRADA.mSa_g]} rotulo="Massa de ácido salicílico no vidro" falado={(v) => `${fmt(v, 2)} gramas`} desativado={b.saPesado !== null} onmudou={(v) => b.definirMassa(v)} /></div>
          {:else if id === 'balanca'}
            <p class="mono">visor: {fmt(estado.balanca.leitura ?? 0, 4)} g</p>
            <button type="button" class="botao botao-principal" onclick={() => b.tararBalanca()} disabled={b.saPesado !== null}>Tarar (vidro de relógio vazio)</button>
            <button type="button" class="botao botao-secundario" aria-pressed={portaBal} onclick={() => (portaBal = !portaBal)}>{portaBal ? 'Fechar a porta' : 'Abrir a porta'}</button>
            {#if localProd === 'balanca'}
              <button type="button" class="botao botao-principal" disabled={b.massaProduto !== null} onclick={pesarProduto}>{b.massaProduto !== null ? `Pesado: ${fmt(b.massaProduto, 4)} g ✓` : 'Pesar o produto seco'}</button>
            {/if}
          {:else if id === 'vidro-sa'}
            <button type="button" class="botao botao-principal" disabled={b.saPesado !== null} onclick={() => b.transferirSa()}>{b.saPesado !== null ? `No Erlenmeyer: ${fmt(b.saPesado, 4)} g ✓` : 'Transferir ao Erlenmeyer'}</button>
          {:else if id === 'capela'}
            <button type="button" class="botao botao-principal" aria-pressed={b.capelaLigada} onclick={() => b.ligarCapela(!b.capelaLigada)}>{b.capelaLigada ? 'Desligar a exaustão' : 'Ligar a exaustão'}</button>
          {:else if id === 'frasco-anidrido'}
            <p class="mono">{fmt(b.vAnidrido ?? b.vAnidridoSel, 1)} mL = {fmt(((b.vAnidrido ?? b.vAnidridoSel) * dados.reagentes.anidrido_acetico.densidade_g_mL / dados.reagentes.anidrido_acetico.M_g_mol) * 1000, 1)} mmol</p>
            <div class="regua"><Regua valor={b.vAnidridoSel} min={1} max={8} passo={0.5} marcas={[ENTRADA.vAnidrido_mL]} rotulo="Volume de anidrido acético" falado={(v) => `${fmt(v, 1)} mililitros`} desativado={b.vAnidrido !== null} onmudou={(v) => b.ajustarAnidrido(v)} /></div>
            <button type="button" class="botao botao-principal" disabled={b.vAnidrido !== null} onclick={() => b.medirAnidrido()}>{b.vAnidrido !== null ? 'Anidrido junto ✓' : 'Medir e juntar ao Erlenmeyer'}</button>
          {:else if id === 'frasco-h3po4'}
            <p class="mono">{b.gotas || gotasSel} gotas</p>
            <div class="regua"><Regua bind:valor={gotasSel} min={1} max={10} passo={1} marcas={[ENTRADA.gotas]} rotulo="Gotas de ácido fosfórico" falado={(v) => `${v} gotas`} desativado={b.feito('catalisador')} /></div>
            <button type="button" class="botao botao-principal" disabled={b.feito('catalisador')} onclick={() => b.juntarCatalisador(gotasSel)}>{b.feito('catalisador') ? (b.gotas ? 'Catalisador junto ✓' : 'Etapa pulada ✗') : 'Pingar no Erlenmeyer'}</button>
          {:else if id === 'chapa' || id === 'banho-maria'}
            <p class="mono">banho {fmt(b.banhoC, 0)} °C · roteiro {BANHO.min}–{BANHO.max} °C</p>
            <div class="regua"><Regua valor={b.banhoC} min={25} max={95} passo={1} marcas={[BANHO.min, BANHO.max]} rotulo="Temperatura do banho-maria" falado={(v) => `${v} graus Celsius`} desativado={b.feito('aquecer')} onmudou={(v) => b.ajustarBanho(v)} /></div>
            <button type="button" class="botao botao-principal" disabled={ocupado || b.feito('aquecer')} onclick={aquecer}>{b.feito('aquecer') ? 'Aquecido 15 min ✓' : 'Aquecer 15 min'}</button>
          {:else if id === 'proveta'}
            <p class="mono">água gelada: {fmt(estado.proveta_mL, 0)} mL</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || b.feito('agua')} onclick={verterAgua}>{b.feito('agua') ? 'Água gelada junta ✓' : 'Juntar 50 mL ao Erlenmeyer'}</button>
          {:else if id === 'banho-gelo'}
            <button type="button" class="botao botao-principal" disabled={ocupado || localErl === 'gelo' || vazio1} onclick={irAoGelo}>Pôr o Erlenmeyer no gelo (≈ 10 min)</button>
          {:else if id === 'buchner'}
            <button type="button" class="botao botao-secundario" aria-pressed={vacuo} disabled={ocupado} onclick={() => (vacuo = !vacuo)}>{vacuo ? 'Desligar o vácuo' : 'Ligar o vácuo'}</button>
            <button type="button" class="botao botao-principal" disabled={ocupado || b.feito('filtrar')} onclick={despejar}>{b.feito('filtrar') ? 'Suspensão filtrada ✓' : 'Despejar a suspensão'}</button>
            {#if b.feito('filtrar') && !b.feito('lavar')}
              <button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => lavar(false)}>Lavar com água gelada</button>
              <button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => lavar(true)}>Lavar com água quente</button>
            {/if}
            {#if b.feito('recristalizar')}
              <button type="button" class="botao botao-principal" disabled={ocupado || b.feito('secar')} onclick={secar}>{b.feito('secar') ? 'Cristais no vidro de relógio ✓' : 'Filtrar os cristais e passar ao vidro'}</button>
            {/if}
          {:else if id === 'frasco-etanol'}
            {#if !b.feito('recristalizar')}
              <span class="legenda">Como recristalizar o AAS bruto?</span>
              <button type="button" class="mini" disabled={ocupado} onclick={() => recristalizar(false)}>Mínimo de etanol morno, água até turvar</button>
              <button type="button" class="mini" disabled={ocupado} onclick={() => recristalizar(true)}>Ferver em água por 20 min</button>
            {:else}
              <p class="mono">recristalizado ✓</p>
            {/if}
          {:else if id === 'vidro-produto'}
            <p class="mono">{secoVis ? 'cristais secos' : 'vazio'} · {localProd === 'balanca' ? 'na balança' : 'na bancada'}</p>
            <button type="button" class="botao botao-principal" disabled={ocupado || localProd === 'balanca'} onclick={() => levar('balanca')}>Levar à balança</button>
            <button type="button" class="botao botao-secundario" disabled={ocupado || localProd === 'bancada'} onclick={() => levar('bancada')}>Voltar à bancada</button>
          {:else if id === 'estante' || id === 'frasco-fecl3'}
            {#if !b.tubos.some(Boolean) && b.modo !== 'livre'}
              <span class="legenda">Qual tubo vai ficar violeta?</span>
              {#each Object.entries(NOME_TUBO) as [t, nome]}
                <button type="button" class="mini" aria-pressed={b.previsao === t} onclick={() => b.prever(t as Tubo)}>{nome}</button>
              {/each}
            {/if}
            <button type="button" class="botao botao-principal" disabled={b.tubos.every(Boolean)} onclick={() => b.testarFeCl3()}>{b.tubos.every(Boolean) ? 'Teste feito ✓' : 'Pingar FeCl₃ nos 3 tubos'}</button>
          {:else if id === 'aparelho-pf'}
            <p class="mono">{b.pf ? `fundiu ${fmt(b.pf.inicio, 1)}–${fmt(b.pf.fim, 1)} °C (AAS puro: 136 °C)` : 'capilar vazio'}</p>
            <button type="button" class="botao botao-principal" disabled={b.pf !== null} onclick={() => b.medirPf()}>Encher o capilar e aquecer</button>
          {:else if id === 'ftir'}
            <button type="button" class="botao botao-secundario" disabled={amostraAtr || b.massaProduto === null} onclick={() => (amostraAtr = true)}>{amostraAtr ? 'Amostra no cristal ✓' : 'Pôr cristais no cristal do ATR'}</button>
            <p class="mono">braço: {b.braco >= 0.6 ? 'baixado, com pressão' : b.braco > 0.05 ? 'encostando' : 'erguido'}</p>
            <div class="regua"><Regua valor={b.braco} min={0} max={1} passo={0.05} rotulo="Braço de pressão do ATR" falado={(v) => `${Math.round(v * 100)} por cento da pressão`} onmudou={(v) => b.ajustarBraco(v)} /></div>
            <button type="button" class="botao botao-principal" disabled={ocupado} onclick={medirIV}>{b.espectroOk ? 'Registrar de novo' : 'Registrar o espectro'}</button>
            <button type="button" class="botao botao-secundario" aria-pressed={verEspectro} disabled={!b.espectro} onclick={() => (verEspectro = !verEspectro)}>{verEspectro ? 'Esconder o espectro' : 'Ver o espectro'}</button>
            <a class="legenda" href={url('/equipamentos/ftir-michelson')}>Como o FTIR mede por dentro (Michelson) →</a>
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o resíduo até a bombona certa, ou toque no resíduo e escolha o destino.</p>
          {:else if id === 'pia'}
            <p class="legenda">Ácido acético, etanol e sal de ferro não vão para a pia.</p>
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
  <p class="legenda">
    Peças genéricas, sem marca, em escala aproximada (aparelho de PF e FTIR-ATR em proporção aproximada, <code>[PENDENTE_FONTE]</code>).
    Arraste para girar a câmera; arraste os resíduos até as bombonas.
  </p>
</div>
