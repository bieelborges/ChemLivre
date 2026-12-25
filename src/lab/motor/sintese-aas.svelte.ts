// ============================================================
// sintese-aas.svelte.ts — o MOTOR da bancada O-2 (síntese do AAS) em 3D.
// Estado, etapas, modos (tutorial, sozinho, livre, demonstração) e estrelas.
// A química vem de src/lab/modelos/sintese-aas.ts; os números, de
// src/data/lab/sintese-aas-bancada.json. As quantidades que o aluno pesa
// e mede entram nas contas (limitante real).
// ============================================================
import d from '../../data/lab/sintese-aas-bancada.json';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import { MotorBancada, type Etapa } from './base.svelte';
import {
  conversao, corFeCl3, espectroIV, fracaoSa, intensidadeFeCl3, massaSolido, pontoDeFusao,
  recristalizar, rendimento, solidoBruto, teoricoSintese, type Solido,
} from '../modelos/sintese-aas';

export const SIM = d.simulacao;
export const PROTO = d.protocolo;

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas (links do PubChem nos rótulos). Anidrido acético e ácido fosfórico são corrosivos: óculos, luvas, jaleco e capela.' },
  { id: 'vidraria', titulo: 'Vidraria seca', instrucao: 'O anidrido reage com água. Use um Erlenmeyer de 125 mL seco (da estufa), não um recém-lavado.' },
  { id: 'pesar', titulo: 'Pesar o ácido salicílico', instrucao: 'Tare a balança com o vidro de relógio, arraste a espátula até ≈ 3,0 g e transfira ao Erlenmeyer.' },
  { id: 'capela', titulo: 'Ligar a capela', instrucao: 'O anidrido acético tem vapor irritante e lacrimogêneo: ligue a exaustão antes de abrir o frasco.' },
  { id: 'anidrido', titulo: 'Medir o anidrido', instrucao: 'Na capela, meça ≈ 5 mL de anidrido acético e junte ao ácido salicílico. Veja n = ρV/M e o reagente limitante.' },
  { id: 'catalisador', titulo: 'Catalisador', instrucao: 'Junte 5 gotas de H₃PO₄ 85%: o H⁺ deixa a carbonila do anidrido mais eletrofílica.' },
  { id: 'aquecer', titulo: 'Banho-maria 50–60 °C', instrucao: 'Ponha o Erlenmeyer no banho-maria, ajuste 50–60 °C e aqueça por 15 min, agitando de vez em quando, até dissolver.' },
  { id: 'agua', titulo: 'Água gelada', instrucao: 'Fora do banho, junte 50 mL de água gelada com cuidado: ela destrói o excesso de anidrido e o AAS precipita.' },
  { id: 'resfriar', titulo: 'Resfriar', instrucao: 'Leve o Erlenmeyer ao banho de gelo: a frio, menos AAS fica dissolvido.' },
  { id: 'filtrar', titulo: 'Filtrar a vácuo', instrucao: 'Ligue o vácuo e despeje a suspensão no funil de Büchner.' },
  { id: 'lavar', titulo: 'Lavar', instrucao: 'Lave os cristais com um pouco de água gelada (o AAS é mais solúvel a quente).' },
  { id: 'recristalizar', titulo: 'Recristalizar', instrucao: 'Dissolva no mínimo de etanol morno (50–60 °C), junte água morna até turvar e deixe esfriar devagar. Não ferva em água.' },
  { id: 'secar', titulo: 'Secar', instrucao: 'Filtre de novo e passe os cristais ao vidro de relógio para secar.' },
  { id: 'rendimento', titulo: 'Rendimento', instrucao: 'Pese o produto seco e compare com a massa teórica do reagente limitante.' },
  { id: 'previsao', titulo: 'Prever antes de ver', instrucao: 'Três tubos: padrão de ácido salicílico, AAS bruto e AAS recristalizado. Qual deles você espera que fique violeta com FeCl₃?' },
  { id: 'fecl3', titulo: 'Teste de FeCl₃', instrucao: 'Ponha ≈ 20 mg de cada amostra num tubo e pingue 3 a 5 gotas de FeCl₃ alcoólico. Violeta = fenol livre.' },
  { id: 'pf', titulo: 'Ponto de fusão', instrucao: 'Encha um capilar com o recristalizado e aqueça no aparelho de PF. AAS puro funde perto de 136 °C; impureza baixa e alarga a faixa.' },
  { id: 'ftir', titulo: 'FTIR-ATR', instrucao: 'Ponha os cristais sobre o cristal do ATR, baixe o braço de pressão e registre o espectro. Procure o C=O de éster (≈ 1735 cm⁻¹).' },
  { id: 'residuos', titulo: 'Resíduos', instrucao: 'Arraste cada resíduo à bombona certa: aquoso ácido, orgânico não halogenado e sais de ferro. Nada vai para a pia.' },
];

export const ORDEM_SINTESE = ['anidrido', 'catalisador', 'aquecer', 'agua', 'resfriar', 'filtrar', 'lavar', 'recristalizar', 'secar'] as const;
export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Bombona de ácidos/bases aquosos' },
  { id: 'organico', nome: 'Bombona de orgânico não halogenado' },
  { id: 'metais', nome: 'Bombona de metais pesados' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const TRATAMENTO_CERTO: Record<string, string> = Object.fromEntries(d.residuos.itens.map((i) => [i.id, i.destino]));
export const RESIDUOS = d.residuos.itens;
export const TUBOS = ['padrão', 'bruto', 'recristalizado'] as const;
export type Tubo = 'padrao' | 'bruto' | 'recristalizado';
export const ERROS: Record<string, string> = {
  molhado: 'Erlenmeyer molhado (parte do anidrido virou ácido acético)',
  semCapela: 'anidrido aberto fora da capela',
  semCatalisador: 'aqueceu sem catalisador',
  banhoFrio: 'banho abaixo de 50 °C',
  semResfriar: 'filtrou sem resfriar',
  lavagemQuente: 'lavou com água quente',
  fervura: 'ferveu o AAS em água na recristalização',
  semContato: 'espectro com o braço do ATR erguido',
};

const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
export const ENTRADA = { mSa_g: PROTO.massa_acido_salicilico_g, vAnidrido_mL: PROTO.volume_anidrido_mL, gotas: PROTO.gotas_catalisador };
export const TEORICO = teoricoSintese(ENTRADA.mSa_g, ENTRADA.vAnidrido_mL);
export const BANHO = { min: PROTO.banho_C[0], max: PROTO.banho_C[1] };

export class BancadaAas extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  erlenmeyerSeco = $state<boolean | null>(null);
  // balança
  taraFeita = $state(false);
  massaNaBalanca = $state(0);
  saPesado = $state<number | null>(null);
  capelaLigada = $state(false);
  // reação
  vAnidridoSel = $state(4.0);
  vAnidrido = $state<number | null>(null);
  gotas = $state(0);
  banhoC = $state(25);
  banhoUsado = $state<number | null>(null);
  passosFeitos = $state<string[]>([]);
  // produto e análises
  massaProduto = $state<number | null>(null);
  previsao = $state<Tubo | null>(null);
  tubos = $state<(string | null)[]>([null, null, null]);
  pf = $state<{ inicio: number; fim: number } | null>(null);
  braco = $state(0); // 0 = erguido, 1 = baixado (pressão total)
  espectro = $state<{ nu: number; T: number }[] | null>(null);
  espectroOk = $state(false);
  residuos = $state<Record<string, string>>({});
  /** erros de bancada (ids de ERROS) */
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) {
    super();
    this.aleatorio = geradorAleatorio(semente);
  }

  // ---------- química com as quantidades reais ----------
  get teoricoReal() { return teoricoSintese(this.saPesado ?? ENTRADA.mSa_g, this.vAnidrido ?? ENTRADA.vAnidrido_mL); }
  get conversaoReal() {
    return conversao({ catalisador: this.gotas > 0, banho_C: this.banhoUsado ?? BANHO.min, erlenmeyerSeco: this.erlenmeyerSeco !== false });
  }
  /** fração de ácido salicílico já acetilada (para a lupa) */
  get progresso() {
    if (this.feito('aquecer')) return this.conversaoReal;
    return this.feito('catalisador') && this.gotas > 0 ? 0.1 : this.feito('anidrido') ? 0.02 : 0;
  }
  get bruto(): Solido {
    const s = solidoBruto(this.teoricoReal, this.conversaoReal, this.erros.includes('lavagemQuente'));
    const f = this.erros.includes('semResfriar') ? SIM.perda_sem_resfriar : 1;
    return { nAas: s.nAas * f, nSa: s.nSa * f };
  }
  get final(): Solido { return recristalizar(this.bruto, this.erros.includes('fervura')); }
  get rendimentoPct() { return this.massaProduto === null ? null : rendimento(this.massaProduto, this.teoricoReal.teorico_g); }
  feito(id: string) { return this.passosFeitos.includes(id); }

  // ---------- etapas ----------
  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'vidraria': return this.erlenmeyerSeco !== null;
      case 'pesar': return this.saPesado !== null;
      case 'capela': return this.capelaLigada || this.feito('anidrido');
      case 'rendimento': return this.massaProduto !== null;
      case 'previsao': return this.previsao !== null;
      case 'fecl3': return this.tubos.every(Boolean);
      case 'pf': return this.pf !== null;
      case 'ftir': return this.espectroOk;
      case 'residuos': return RESIDUOS.every((i) => this.residuos[i.id] === TRATAMENTO_CERTO[i.id]);
      default: return this.feito(id);
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private get proximoPasso() { return ORDEM_SINTESE[this.passosFeitos.length]; }
  private marcar(id: string) {
    this.passosFeitos = [...this.passosFeitos, id];
    this.conferir();
  }
  /** confere a ordem; devolve false (com mensagem) se o passo não é o da vez */
  private naOrdem(id: string): boolean {
    if (this.feito(id)) return false;
    if (this.proximoPasso !== id) {
      this.mensagem = { tipo: 'erro', texto: 'Fora de ordem: anidrido → catalisador → banho-maria → água gelada → gelo → filtrar → lavar → recristalizar → secar.' };
      return false;
    }
    return true;
  }

  // ---------- preparo ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  escolherErlenmeyer(seco: boolean) {
    if (this.erlenmeyerSeco !== null) return;
    this.erlenmeyerSeco = seco;
    if (!seco) this.erro('molhado');
    this.mensagem = seco
      ? { tipo: 'certo', texto: 'Erlenmeyer seco da estufa: nenhuma água para gastar o anidrido.' }
      : { tipo: 'aviso', texto: 'Erlenmeyer ainda molhado: a água vai consumir parte do anidrido, (CH₃CO)₂O + H₂O → 2 CH₃COOH, e sobra ácido salicílico sem reagir.' };
    this.conferir();
  }
  get leituraBalanca() { return (this.taraFeita ? 0 : SIM.massa_vidro_relogio_g) + this.massaNaBalanca; }
  tararBalanca() {
    if (this.saPesado !== null) return;
    this.taraFeita = true;
    this.massaNaBalanca = 0;
    this.mensagem = { tipo: 'certo', texto: 'Tara feita com o vidro de relógio vazio: o visor volta a 0,0000 g.' };
  }
  /** a espátula arrastada define quanto sólido há no vidro (g) */
  definirMassa(m: number) {
    if (this.saPesado !== null) return;
    if (!this.taraFeita) { this.mensagem = { tipo: 'erro', texto: 'Tare a balança com o vidro de relógio antes de pôr o sólido (senão a massa do vidro entra na conta).' }; return; }
    const ruido = m > 0 ? normal(this.aleatorio) * SIM.incerteza_balanca_g : 0;
    this.massaNaBalanca = Math.max(0, Math.round((m + ruido) * 1e4) / 1e4);
    this.mensagem = this.massaNaBalanca > ENTRADA.mSa_g + SIM.tolerancia_massa_g
      ? { tipo: 'aviso', texto: `Passou de ${fmt(ENTRADA.mSa_g, 1)} g: volte a espátula ou siga sabendo que a massa teórica muda.` }
      : null;
  }
  transferirSa() {
    if (this.saPesado !== null) return;
    if (this.erlenmeyerSeco === null) { this.mensagem = { tipo: 'erro', texto: 'Escolha antes o Erlenmeyer (toque nele): seco ou molhado?' }; return; }
    if (!this.taraFeita) { this.mensagem = { tipo: 'erro', texto: 'Tare a balança primeiro.' }; return; }
    if (this.massaNaBalanca < 0.5) { this.mensagem = { tipo: 'erro', texto: 'Há pouco sólido no vidro: arraste a espátula.' }; return; }
    this.saPesado = this.massaNaBalanca;
    const dev = this.saPesado - ENTRADA.mSa_g;
    this.mensagem = Math.abs(dev) <= SIM.tolerancia_massa_g
      ? { tipo: 'certo', texto: `Ácido salicílico no Erlenmeyer: ${fmt(this.saPesado, 4)} g = ${fmt(this.teoricoReal.nSa * 1000, 2)} mmol.` }
      : { tipo: 'aviso', texto: `Você usou ${fmt(this.saPesado, 4)} g (o roteiro pede ${fmt(ENTRADA.mSa_g, 1)} g): tudo é calculado com a SUA massa.` };
    this.conferir();
  }
  ligarCapela(sim: boolean) { this.capelaLigada = sim; this.conferir(); }

  // ---------- reação ----------
  ajustarAnidrido(v: number) {
    if (this.vAnidrido !== null) return;
    this.vAnidridoSel = Math.min(8, Math.max(1, Math.round(v * 10) / 10));
  }
  medirAnidrido() {
    if (this.saPesado === null) { this.mensagem = { tipo: 'erro', texto: 'Pese e transfira o ácido salicílico antes do anidrido.' }; return; }
    if (!this.naOrdem('anidrido')) return;
    this.vAnidrido = this.vAnidridoSel;
    if (!this.capelaLigada) this.erro('semCapela');
    const t = this.teoricoReal;
    this.mensagem = this.capelaLigada
      ? { tipo: 'certo', texto: `${fmt(this.vAnidrido, 1)} mL de anidrido = ${fmt(t.nAnidrido * 1000, 1)} mmol para ${fmt(t.nSa * 1000, 1)} mmol de ácido salicílico. Limitante: ${t.limitante}.` }
      : { tipo: 'erro', texto: `Frasco de anidrido aberto fora da capela: vapor irritante e lacrimogêneo na sala. Ligue a exaustão antes. (Limitante: ${t.limitante}.)` };
    this.marcar('anidrido');
  }
  juntarCatalisador(n: number) {
    if (!this.naOrdem('catalisador')) return;
    this.gotas = Math.max(1, Math.round(n));
    this.mensagem = { tipo: 'certo', texto: `${this.gotas} gotas de H₃PO₄ 85%: o H⁺ protona a carbonila do anidrido. Ele não entra no produto.` };
    this.marcar('catalisador');
  }
  ajustarBanho(T: number) { this.banhoC = Math.min(95, Math.max(25, Math.round(T))); }
  /** 15 min no banho-maria na temperatura ajustada */
  aquecer() {
    if (this.proximoPasso === 'catalisador' && this.feito('anidrido')) {
      this.erro('semCatalisador');
      this.passosFeitos = [...this.passosFeitos, 'catalisador'];
    }
    if (!this.naOrdem('aquecer')) return;
    this.banhoUsado = this.banhoC;
    if (this.banhoC < BANHO.min) this.erro('banhoFrio');
    const x = this.conversaoReal;
    this.mensagem = this.erros.includes('semCatalisador') && this.gotas === 0
      ? { tipo: 'aviso', texto: `Sem catalisador a acetilação anda devagar: em 15 min só ≈ ${fmt(x * 100, 0)}% do ácido salicílico reagiu.` }
      : this.banhoC < BANHO.min
        ? { tipo: 'aviso', texto: `Banho a ${fmt(this.banhoC, 0)} °C, abaixo de ${BANHO.min} °C: a reação fica lenta (≈ ${fmt(x * 100, 0)}% em 15 min).` }
        : { tipo: 'certo', texto: `15 min a ${fmt(this.banhoC, 0)} °C: o sólido dissolveu e ≈ ${fmt(x * 100, 0)}% do ácido salicílico virou AAS (veja a lupa).` };
    this.marcar('aquecer');
  }
  adicionarAgua() {
    if (!this.naOrdem('agua')) return;
    this.mensagem = { tipo: 'certo', texto: 'A água gelada destrói o anidrido que sobrou, (CH₃CO)₂O + H₂O → 2 CH₃COOH (cheiro de vinagre), e o AAS, pouco solúvel a frio, precipita.' };
    this.marcar('agua');
  }
  resfriar() {
    if (!this.naOrdem('resfriar')) return;
    this.mensagem = { tipo: 'certo', texto: 'No gelo a solubilidade do AAS cai e mais cristais se formam.' };
    this.marcar('resfriar');
  }
  filtrar() {
    if (this.proximoPasso === 'resfriar' && this.feito('agua')) {
      this.erro('semResfriar');
      this.passosFeitos = [...this.passosFeitos, 'resfriar'];
    }
    if (!this.naOrdem('filtrar')) return;
    this.mensagem = this.erros.includes('semResfriar')
      ? { tipo: 'aviso', texto: 'Filtrou sem resfriar: parte do AAS ficou dissolvida na água-mãe e o rendimento vai cair.' }
      : { tipo: 'certo', texto: 'Os cristais ficam no papel; a água-mãe (ácido acético, H₃PO₄) desce ao kitassato.' };
    this.marcar('filtrar');
  }
  lavar(quente: boolean) {
    if (!this.naOrdem('lavar')) return;
    if (quente) this.erro('lavagemQuente');
    this.mensagem = quente
      ? { tipo: 'erro', texto: 'Água quente dissolve o AAS: parte dos cristais passou pelo papel junto com a água de lavagem.' }
      : { tipo: 'certo', texto: 'Água gelada tira o ácido acético e o H₃PO₄ da superfície sem dissolver muito AAS.' };
    this.marcar('lavar');
  }
  recristalizarProduto(fervendo: boolean) {
    if (!this.naOrdem('recristalizar')) return;
    if (fervendo) this.erro('fervura');
    this.mensagem = fervendo
      ? { tipo: 'erro', texto: 'Ferver em água por 20 min hidrolisa o éster: parte do AAS volta a ácido salicílico + ácido acético (cheiro de vinagre).' }
      : { tipo: 'certo', texto: 'Mínimo de etanol morno, água até turvar e resfriamento lento: os cristais crescem e o ácido salicílico fica na água-mãe.' };
    this.marcar('recristalizar');
  }
  secar() {
    if (!this.naOrdem('secar')) return;
    this.mensagem = { tipo: 'certo', texto: 'Cristais no vidro de relógio, secos ao ar. Agora pese.' };
    this.marcar('secar');
  }

  // ---------- rendimento e análises ----------
  pesarProduto() {
    if (!this.feito('secar')) { this.mensagem = { tipo: 'erro', texto: 'Recristalize e seque antes de pesar.' }; return; }
    if (this.massaProduto !== null) return;
    const lido = massaSolido(this.final) + normal(this.aleatorio) * SIM.incerteza_balanca_g;
    this.massaProduto = Math.round(lido * 1e4) / 1e4;
    const t = this.teoricoReal;
    this.mensagem = { tipo: 'certo', texto: `Rendimento = ${fmt(this.massaProduto, 3)} g ÷ ${fmt(t.teorico_g, 3)} g = ${fmt(rendimento(this.massaProduto, t.teorico_g), 1)}% (limitante: ${t.limitante}).` };
    this.conferir();
  }
  prever(t: Tubo) {
    if (this.tubos.some(Boolean)) return;
    this.previsao = t;
    this.mensagem = { tipo: 'aviso', texto: 'Previsão anotada. Agora faça o teste e compare.' };
    this.conferir();
  }
  /** fração de ácido salicílico em cada tubo: padrão, bruto, recristalizado */
  get fracoesTubos() { return [1, fracaoSa(this.bruto), fracaoSa(this.final)]; }
  testarFeCl3() {
    if (this.massaProduto === null) { this.mensagem = { tipo: 'erro', texto: 'Pese o produto antes de gastar amostra nos testes.' }; return; }
    if (this.modo !== 'livre' && this.previsao === null) { this.mensagem = { tipo: 'aviso', texto: 'Prever antes de ver: toque na estante e escolha qual tubo vai ficar violeta.' }; return; }
    if (this.tubos.every(Boolean)) return;
    const int = this.fracoesTubos.map(intensidadeFeCl3);
    this.tubos = int.map(corFeCl3);
    const roxos = TUBOS.filter((_, i) => int[i] > 0);
    const recristRoxo = int[2] > 0;
    const prev = this.previsao ? ` Você previu: ${({ padrao: 'padrão', bruto: 'bruto', recristalizado: 'recristalizado' } as const)[this.previsao]}.` : '';
    this.mensagem = recristRoxo
      ? { tipo: 'erro', texto: `Violeta em: ${roxos.join(', ')}. O recristalizado ainda tem fenol livre: sobrou ácido salicílico (acetilação incompleta ou hidrólise).${prev}` }
      : { tipo: 'certo', texto: `Violeta em: ${roxos.join(', ')}. O recristalizado ficou amarelo: sem –OH fenólico livre, o Fe³⁺ não forma o complexo.${prev}` };
    this.conferir();
  }
  medirPf() {
    if (this.massaProduto === null) { this.mensagem = { tipo: 'erro', texto: 'Pese o produto antes de encher o capilar.' }; return; }
    if (this.pf) return;
    this.pf = pontoDeFusao(fracaoSa(this.final));
    const largo = this.pf.fim - this.pf.inicio > 2 || this.pf.fim < 134;
    this.mensagem = largo
      ? { tipo: 'aviso', texto: `Fundiu entre ${fmt(this.pf.inicio, 1)} e ${fmt(this.pf.fim, 1)} °C: abaixo de 136 °C e com faixa larga, sinal de impureza.` }
      : { tipo: 'certo', texto: `Fundiu entre ${fmt(this.pf.inicio, 1)} e ${fmt(this.pf.fim, 1)} °C: faixa estreita, perto dos 136 °C do AAS (CRC).` };
    this.conferir();
  }
  ajustarBraco(f: number) { this.braco = Math.min(1, Math.max(0, f)); }
  registrarIV() {
    if (this.massaProduto === null) { this.mensagem = { tipo: 'erro', texto: 'Pese o produto antes de pôr amostra no ATR.' }; return; }
    const contato = this.braco >= 0.6;
    const s = this.final;
    const fAas = s.nAas / (s.nAas + s.nSa || 1);
    this.espectro = espectroIV(fAas, () => normal(this.aleatorio), contato);
    if (!contato) {
      this.erro('semContato');
      this.mensagem = { tipo: 'erro', texto: 'Só linha de base com ruído: sem a pressão do braço, os cristais não encostam no cristal do ATR e a onda evanescente não chega à amostra.' };
      return;
    }
    this.espectroOk = true;
    this.mensagem = { tipo: 'certo', texto: 'Espectro registrado: C=O de éster em ≈ 1735 cm⁻¹ e C=O de ácido em ≈ 1710 cm⁻¹; a banda do O–H de fenol (3400–3650 cm⁻¹) quase sumiu.' };
    this.conferir();
  }
  get espectroPadrao() { return espectroIV(0, () => 0, true); }

  // ---------- resíduos ----------
  get residuosDisponiveis(): string[] {
    return [this.feito('filtrar') ? 'filtrado' : '', this.feito('recristalizar') ? 'recristal' : '', this.tubos.every(Boolean) ? 'tubos' : ''].filter(Boolean);
  }
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: tratamento === 'pia' ? 'Pia não: ácido acético, etanol e sal de ferro precisam de tratamento.' : 'Esse destino não serve: pense no que o resíduo contém (água ácida, etanol, sal de ferro).' };
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, erlenmeyerSeco: null,
      taraFeita: false, massaNaBalanca: 0, saPesado: null, capelaLigada: false, vAnidridoSel: 4.0, vAnidrido: null, gotas: 0,
      banhoC: 25, banhoUsado: null, passosFeitos: [], massaProduto: null, previsao: null, tubos: [null, null, null], pf: null,
      braco: 0, espectro: null, espectroOk: false, residuos: {}, erros: [],
    });
  }

  // ---------- demonstração ----------
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    add('fichas', () => this.lerFichas());
    add('vidraria', () => this.escolherErlenmeyer(true));
    add('pesar', () => this.tararBalanca(), () => this.definirMassa(ENTRADA.mSa_g), () => this.transferirSa());
    add('capela', () => this.ligarCapela(true));
    add('anidrido', () => this.ajustarAnidrido(ENTRADA.vAnidrido_mL), () => this.medirAnidrido());
    add('catalisador', () => this.juntarCatalisador(ENTRADA.gotas));
    add('aquecer', () => this.ajustarBanho(55), () => this.aquecer());
    add('agua', () => this.adicionarAgua());
    add('resfriar', () => this.resfriar());
    add('filtrar', () => this.filtrar());
    add('lavar', () => this.lavar(false));
    add('recristalizar', () => this.recristalizarProduto(false));
    add('secar', () => this.secar());
    add('rendimento', () => this.pesarProduto());
    add('previsao', () => this.prever('padrao'));
    add('fecl3', () => this.testarFeCl3());
    add('pf', () => this.medirPf());
    add('ftir', () => this.ajustarBraco(1), () => this.registrarIV());
    add('residuos', ...RESIDUOS.map((i) => () => this.destinar(i.id, TRATAMENTO_CERTO[i.id])));
    return g;
  }
  roteiroDemonstracao(): (() => void)[] {
    return this.roteiroNarrado().map((x) => x.executar);
  }
}
