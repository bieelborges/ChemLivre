// ============================================================
// al-acac.svelte.ts — o MOTOR da bancada I-1 ([Al(acac)3]) em 3D.
// Estado, etapas, modos (tutorial, sozinho, livre, demonstração) e estrelas.
// A química vem de src/lab/modelos/al-acac-*.ts; os números, de
// src/data/lab/al-acac3-bancada.json (provisórios, [PENDENTE_FONTE]).
// O pH vem de um pHmetro simulado (resolução 0,01; desvio se não calibrado).
// As quantidades pesadas e medidas pelo aluno entram nas contas (limitante real).
// ============================================================
import d from '../../data/lab/al-acac3-bancada.json';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import { MM, recristalizar, rendimento, teoricoSintese, volumeBaseEquivalente } from '../modelos/al-acac-sintese';
import { fracaoComplexo, phComBase, phParaFracao, volumeDoSalto, type ParamsBase } from '../modelos/al-acac-equilibrio';
import { COMPARACAO } from '../modelos/al-acac-comparacao';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export const SIM = d.simulacao;

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Antes de abrir qualquer frasco: leia as fichas (links do PubChem nos rótulos) e confirme óculos, jaleco, luvas e capela.' },
  { id: 'calibrar', titulo: 'Calibrar o pHmetro', instrucao: 'O eletrodo de vidro só dá o pH certo depois de calibrado com tampões (4,00 e 7,00). Sem isso a leitura sai deslocada.' },
  { id: 'pesar', titulo: 'Pesar o sal de alumínio', instrucao: 'Tare a balança com o vidro de relógio, tire o sal com a espátula até ≈ 3,0 g e transfira ao béquer.' },
  { id: 'dissolver', titulo: 'Dissolver', instrucao: 'Meça 30 mL de água na proveta e verta no béquer. Em água o Al³⁺ está hidratado e é um ácido duro.' },
  { id: 'previsao', titulo: 'Prever antes de ver', instrucao: 'Vai juntar o Hacac, sem nenhuma base: o pH vai subir, cair ou ficar igual? Escolha antes de ver a leitura.' },
  { id: 'hacac', titulo: 'Juntar a acetilacetona', instrucao: 'Ligue a agitação, mergulhe o eletrodo e junte ≈ 2,5 mL de Hacac. Observe o pH.' },
  { id: 'base', titulo: 'Gotejar a amônia até pH 7 a 8', instrucao: 'Encha a bureta com NH₃ e gire a torneira. Rápido no começo; gota a gota perto do salto. Pare entre pH 7 e 8.' },
  { id: 'salto', titulo: 'Volume do salto de pH', instrucao: 'Com a curva que o pHmetro anotou, ache o volume em que o pH dispara e compare com 3 mol de base por mol de Al.' },
  { id: 'resfriar', titulo: 'Resfriar', instrucao: 'Leve o béquer ao banho de gelo para o sólido se separar melhor.' },
  { id: 'filtrar', titulo: 'Filtrar a vácuo', instrucao: 'Ligue o vácuo e despeje a suspensão no funil de Büchner.' },
  { id: 'lavar', titulo: 'Lavar', instrucao: 'Lave o sólido com água gelada para tirar o nitrato de amônio.' },
  { id: 'secar', titulo: 'Secar na estufa', instrucao: 'Passe o sólido ao vidro de relógio, leve à estufa a ≈ 70 °C e deixe secar.' },
  { id: 'rendimento', titulo: 'Rendimento', instrucao: 'Pese o produto seco e compare com o teórico (reagente limitante).' },
  { id: 'ph', titulo: 'Quando o complexo se forma', instrucao: 'Na lupa do béquer e na pergunta 1: ache o menor pH em que quase todo o Al (99%) já é [Al(acac)₃].' },
  { id: 'comparacao', titulo: 'd⁰ × d⁶', instrucao: 'Compare [Al(acac)₃] e [Co(acac)₃]: quais elétrons d ganham energia de estabilização do campo cristalino?' },
  { id: 'residuos', titulo: 'Pureza e resíduos', instrucao: 'Teste a pureza em clorofórmio e leve cada resíduo à bombona certa.' },
];

export const ORDEM_SINTESE = d.sintese.passos.map((p) => p.id);
export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Frasco de resíduo aquoso com orgânicos' },
  { id: 'halogenado', nome: 'Frasco de solvente halogenado' },
  { id: 'organico', nome: 'Frasco de solvente orgânico não halogenado' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const TRATAMENTO_CERTO: Record<string, string> = { filtrado: 'aquoso', cloroformio: 'halogenado', recristal: 'organico' };
/** Resíduos exigidos na etapa final (a recristalização é opcional, só no modo livre). */
export const RESIDUOS_EXIGIDOS = d.residuos.itens.filter((i) => i.id !== 'recristal');

const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const R = d.sintese.reagentes;
const V_AGUA = R[0].volume_agua_mL!;
export const ENTRADA = { mSal_g: R[0].massa_g!, vHacac_mL: R[1].volume_mL! };
export const TEORICO = teoricoSintese(ENTRADA);
export const V0_mL = V_AGUA + R[1].volume_mL!;
export const C_NH3 = R[2].c_mol_L!;
export const V_EQ_mL = volumeBaseEquivalente(TEORICO.nAl, C_NH3);
export const V_BURETA_mL = d.cena.bureta.volume_mL;

/** Parâmetros do modelo para as quantidades REAIS que o aluno usou. */
export function paramsPara(mSal_g: number, vHacac_mL: number): ParamsBase {
  const t = teoricoSintese({ mSal_g, vHacac_mL });
  const V0 = V_AGUA + vHacac_mL;
  return {
    pKa: SIM.pKa_Hacac_didatico, log_beta3: SIM.log_beta3_didatico,
    cAl: t.nAl / (V0 / 1000), cL: t.nHacac / (V0 / 1000),
    V0_mL: V0, cNH3: C_NH3, pKaNH4: d.equilibrio.pKa_NH4.valor,
  };
}
/** Parâmetros "verdadeiros" do modelo (didáticos) para a mistura do roteiro. */
export const PARAMS: ParamsBase = paramsPara(ENTRADA.mSal_g, ENTRADA.vHacac_mL);
const diluir = (p: ParamsBase, vBase: number): ParamsBase => ({ ...p, cAl: (p.cAl * p.V0_mL) / (p.V0_mL + vBase), cL: (p.cL * p.V0_mL) / (p.V0_mL + vBase) });
/** pH em que 99% do Al é [Al(acac)3] (na mistura final do roteiro). */
export const PH_99 = phParaFracao(0.99, diluir(PARAMS, V_EQ_mL));
export const PH_SEM_BASE = phComBase(0, PARAMS);
/** pH da solução do sal de Al sozinho (hidrólise do aquo-íon; só para o visor, ver `simulacao`). */
export function phSalDeAl(nAl_mol: number): number {
  const c = nAl_mol / (V_AGUA / 1000);
  const Ka = 10 ** -SIM.pKa_Al_aqua_didatico;
  const x = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2;
  return -Math.log10(x);
}

export type Previsao = 'sobe' | 'cai' | 'igual';

export class BancadaAlAcac {
  modo = $state<Modo>('tutorial');
  /** sobe a cada recomeço (a cena 3D se reinicia) */
  geracao = $state(0);
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  fichasLidas = $state(false);
  // pHmetro
  phmetroCalibrado = $state(false);
  eletrodoImerso = $state(false);
  // balança e reagentes
  taraFeita = $state(false);
  massaNaBalanca = $state(0); // g de sal no vidro (tarado)
  salPesado = $state<number | null>(null);
  aguaAdicionada = $state(false);
  agitando = $state(false);
  vHacacSel = $state(2.0); // mL escolhidos no frasco
  vHacacAdic = $state<number | null>(null);
  previsao = $state<Previsao | null>(null);
  // base
  buretaCheia = $state(false);
  passosFeitos = $state<string[]>([]);
  vBase = $state(0);
  pontos = $state<{ v: number; pH: number }[]>([]);
  saltoOk = $state(false);
  saltoMedido = $state<number | null>(null);
  // produto
  tSecagem = $state<number | null>(null);
  massaProduto = $state<number | null>(null);
  phOk = $state(false);
  respostaComp = $state<string | null>(null);
  testePureza = $state<boolean | null>(null); // true = dissolveu por inteiro
  residuos = $state<Record<string, string>>({});
  massaRecristalizada = $state<number | null>(null);
  capelaLigada = $state(false);
  /** erros de bancada que aconteceram (ids: gel, semResfriar, secagemQuente, semCapela, phAlto) */
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) {
    this.aleatorio = geradorAleatorio(semente);
  }

  // ---------- quantidades reais e pH ----------
  get params(): ParamsBase { return paramsPara(this.salPesado ?? ENTRADA.mSal_g, this.vHacacAdic ?? ENTRADA.vHacac_mL); }
  get teoricoReal() { return teoricoSintese({ mSal_g: this.salPesado ?? ENTRADA.mSal_g, vHacac_mL: this.vHacacAdic ?? ENTRADA.vHacac_mL }); }
  get vEq() { return volumeBaseEquivalente(this.teoricoReal.nAl, C_NH3); }
  /** pH verdadeiro do béquer agora (null se ainda não há solução). */
  get phAtual(): number | null {
    if (!this.aguaAdicionada) return null;
    if (!this.passosFeitos.includes('hacac')) return phSalDeAl(this.teoricoReal.nAl);
    return phComBase(this.vBase, this.params);
  }
  /** pH verdadeiro (só para a cor da solução e a validação do passo). */
  get phReal() { return this.phAtual ?? 7; }
  get fracaoReal() { return this.passosFeitos.includes('hacac') ? fracaoComplexo(this.phReal, diluir(this.params, this.vBase)) : 0; }
  private get desvioPh() { return this.phmetroCalibrado ? 0 : SIM.desvio_phmetro_sem_calibrar; }
  /** o que o visor mostra agora, sem ruído (null = eletrodo fora da solução). */
  get phNoVisor(): number | null {
    const p = this.phAtual;
    return this.eletrodoImerso && p !== null ? p + this.desvioPh : null;
  }
  get phLido() { return this.pontos.length ? this.pontos[this.pontos.length - 1].pH : null; }
  private lerPhmetro(): number | null {
    const p = this.phNoVisor;
    return p === null ? null : Math.round((p + normal(this.aleatorio) * SIM.ruido_phmetro) * 100) / 100;
  }
  private registrarPonto(forcar = false) {
    const pH = this.lerPhmetro();
    if (pH === null) return;
    const ult = this.pontos[this.pontos.length - 1];
    if (!forcar && ult && this.vBase - ult.v < 0.095) return;
    this.pontos = [...this.pontos, { v: this.vBase, pH }];
  }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'calibrar': return this.phmetroCalibrado;
      case 'pesar': return this.salPesado !== null;
      case 'dissolver': case 'hacac': case 'base': case 'resfriar': case 'filtrar': case 'lavar': case 'secar': return this.passosFeitos.includes(id);
      case 'previsao': return this.previsao === 'cai';
      case 'salto': return this.saltoOk;
      case 'rendimento': return this.massaProduto !== null;
      case 'ph': return this.phOk;
      case 'comparacao': return this.respostaComp === 'Co';
      case 'residuos': return this.testePureza !== null && RESIDUOS_EXIGIDOS.every((i) => this.residuos[i.id] === TRATAMENTO_CERTO[i.id]);
      default: return false;
    }
  }
  conferir() {
    if (this.modo === 'livre') return;
    while (!this.concluido && this.cumprida(this.atual.id)) { this.etapa++; this.ajudaVisivel = false; }
  }
  pedirAjuda() { this.ajudas++; this.ajudaVisivel = true; }
  get estrelas() { return this.ajudas === 0 ? 3 : this.ajudas <= 2 ? 2 : 1; }
  trocarModo(m: Modo) { this.modo = m; this.ajudaVisivel = m === 'tutorial'; }
  private guiado() { return this.modo !== 'livre'; }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }

  // ---------- segurança, pHmetro ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  calibrarPhmetro() {
    this.phmetroCalibrado = true;
    this.mensagem = { tipo: 'certo', texto: 'pHmetro calibrado com os tampões 4,00 e 7,00: agora a leitura segue o pH real.' };
    this.conferir();
  }
  imergirEletrodo(sim: boolean) {
    if (sim && !this.aguaAdicionada) { this.mensagem = { tipo: 'erro', texto: 'Ainda não há solução no béquer: o eletrodo seco não mede nada. Dissolva o sal primeiro.' }; return; }
    this.eletrodoImerso = sim;
    this.mensagem = sim && !this.phmetroCalibrado ? { tipo: 'aviso', texto: 'Este pHmetro não foi calibrado: a leitura pode estar deslocada em relação ao pH real.' } : null;
  }

  // ---------- pesagem ----------
  get leituraBalanca() { return (this.taraFeita ? 0 : SIM.massa_vidro_relogio_g) + this.massaNaBalanca; }
  tararBalanca() {
    this.taraFeita = true;
    this.massaNaBalanca = 0;
    this.mensagem = { tipo: 'certo', texto: 'Tara feita com o vidro de relógio vazio: o visor volta a 0,0000 g.' };
  }
  colherSal(delta: number) {
    if (this.salPesado !== null) return;
    if (!this.taraFeita) { this.mensagem = { tipo: 'erro', texto: 'Tare a balança com o vidro de relógio antes de pôr o sal (senão a massa do vidro entra na conta).' }; return; }
    this.massaNaBalanca = Math.max(0, Math.round((this.massaNaBalanca + delta) * 1e4) / 1e4);
    const alvo = SIM.massa_alvo_sal_g;
    this.mensagem = this.massaNaBalanca > alvo + SIM.tolerancia_massa_sal_g
      ? { tipo: 'aviso', texto: `Passou de ${fmt(alvo, 1)} g: retire um pouco (−) ou continue sabendo que o limitante vai mudar.` }
      : null;
  }
  transferirSal() {
    if (this.salPesado !== null) return;
    if (!this.taraFeita) { this.mensagem = { tipo: 'erro', texto: 'Tare a balança primeiro.' }; return; }
    if (this.massaNaBalanca < 0.5) { this.mensagem = { tipo: 'erro', texto: 'Há pouco sal no vidro: tire mais com a espátula.' }; return; }
    this.salPesado = this.massaNaBalanca;
    const dev = this.salPesado - SIM.massa_alvo_sal_g;
    this.mensagem = Math.abs(dev) <= SIM.tolerancia_massa_sal_g
      ? { tipo: 'certo', texto: `Sal no béquer: ${fmt(this.salPesado, 4)} g (alvo ${fmt(SIM.massa_alvo_sal_g, 1)} g).` }
      : { tipo: 'aviso', texto: `Você usou ${fmt(this.salPesado, 4)} g e o roteiro pede ${fmt(SIM.massa_alvo_sal_g, 1)} g: tudo é calculado com a SUA massa, e o reagente limitante pode mudar.` };
    this.conferir();
  }

  // ---------- síntese ----------
  prever(p: Previsao) {
    this.previsao = p;
    this.mensagem = p === 'cai'
      ? { tipo: 'certo', texto: `Isso: cada acac⁻ que se liga ao Al libera um H⁺ (Al³⁺ + 3 Hacac ⇌ [Al(acac)₃] + 3 H⁺). Sem base para consumi-lo, o pH fica ácido (≈ ${fmt(PH_SEM_BASE, 1)} no modelo) e o equilíbrio para antes de completar.` }
      : { tipo: 'erro', texto: 'Pense no balanço de prótons: o ligante entra como Hacac (ácido) e sai como acac⁻. Para onde vai o próton?' };
    this.conferir();
  }
  fazerPasso(id: string) {
    const prox = ORDEM_SINTESE[this.passosFeitos.length];
    if (prox === undefined || this.passosFeitos.includes(id)) return;
    if (id !== prox) {
      this.mensagem = { tipo: 'erro', texto: 'Fora de ordem: o Hacac só entra depois de dissolver o sal; a base só depois do Hacac; resfriar, filtrar, lavar e secar vêm depois da precipitação.' };
      return;
    }
    if (id === 'base') {
      const pH = this.phReal;
      if (pH < 7) { this.mensagem = { tipo: 'aviso', texto: 'Ainda ácido: pingue mais amônia (olhe o pHmetro) até pH entre 7 e 8.' }; return; }
      if (pH > 8) { this.erro('phAlto'); this.mensagem = { tipo: 'aviso', texto: 'Passou de pH 8: base demais (o pHmetro mostrava isso). Use "Refazer a adição" e vá mais devagar perto do salto.' }; return; }
    }
    this.passosFeitos = [...this.passosFeitos, id];
    this.mensagem = null;
    this.conferir();
  }
  adicionarAgua() {
    if (this.salPesado === null) { this.mensagem = { tipo: 'erro', texto: 'Pese e transfira o sal ao béquer antes de dissolver.' }; return; }
    if (this.aguaAdicionada) return;
    this.aguaAdicionada = true;
    this.fazerPasso('dissolver');
    this.mensagem = { tipo: 'certo', texto: `${V_AGUA} mL de água: o sal dissolve e o Al³⁺ fica hidratado, [Al(H₂O)₆]³⁺ (ácido).` };
  }
  ligarAgitacao(sim: boolean) { this.agitando = sim; }
  ajustarHacac(delta: number) {
    if (this.vHacacAdic !== null) return;
    this.vHacacSel = Math.min(5, Math.max(0.5, Math.round((this.vHacacSel + delta) * 10) / 10));
  }
  juntarHacac() {
    if (this.vHacacAdic !== null) return;
    if (!this.aguaAdicionada) { this.mensagem = { tipo: 'erro', texto: 'Dissolva o sal em água antes de juntar o Hacac.' }; return; }
    if (this.guiado() && this.previsao === null) { this.mensagem = { tipo: 'aviso', texto: 'Prever antes de ver: toque no béquer e escolha o que vai acontecer com o pH.' }; return; }
    if (!this.agitando) { this.mensagem = { tipo: 'erro', texto: 'Ligue a agitação: o Hacac é pouco solúvel em água e precisa de mistura.' }; return; }
    this.vHacacAdic = this.vHacacSel;
    this.fazerPasso('hacac');
    this.pontos = [];
    this.registrarPonto(true);
    const t = this.teoricoReal;
    this.mensagem = { tipo: 'certo', texto: `Hacac junto (${fmt(this.vHacacAdic, 1)} mL = ${fmt(t.nHacac * 1000, 1)} mmol para ${fmt(t.nAl * 1000, 2)} mmol de Al). Limitante: ${t.limitante}. Sem base o complexo mal se forma.` };
  }
  encherBureta() {
    this.buretaCheia = true;
    this.mensagem = null;
  }
  get volumeBureta() { return V_BURETA_mL - this.vBase; }
  private get prontoParaBase() { return this.passosFeitos.includes('hacac') && !this.passosFeitos.includes('base'); }
  /** Por que a torneira não pode pingar agora (null = pode). */
  get motivoSemBase(): string | null {
    if (!this.prontoParaBase) return 'Dissolva o sal e junte o Hacac antes de pingar a amônia (e não depois de concluir a precipitação).';
    if (!this.buretaCheia) return 'A bureta está vazia: encha com a amônia do frasco.';
    if (!this.agitando) return 'Ligue a agitação: sem ela a amônia cai num ponto só do béquer.';
    if (V_BURETA_mL - this.vBase <= 0.001) return 'A bureta acabou (25 mL).';
    return null;
  }
  /** `jorro`: torneira muito aberta (o aluno não está pingando). */
  adicionarBase(mL: number, jorro = false) {
    if (!this.prontoParaBase) { this.mensagem = { tipo: 'erro', texto: 'Dissolva o sal e junte o Hacac antes de pingar a amônia (e não depois de concluir a precipitação).' }; return; }
    if (!this.buretaCheia) { this.mensagem = { tipo: 'erro', texto: 'A bureta está vazia: encha com a amônia do frasco.' }; return; }
    if (!this.agitando) { this.mensagem = { tipo: 'erro', texto: 'Ligue a agitação: sem ela a amônia cai num ponto só do béquer.' }; return; }
    mL = Math.min(mL, V_BURETA_mL - this.vBase);
    if (mL <= 0) { this.mensagem = { tipo: 'aviso', texto: 'A bureta acabou (25 mL).' }; return; }
    if (jorro && this.vBase > SIM.gel_acima_de_fracao_do_salto * this.vEq && !this.erros.includes('gel')) {
      this.erro('gel');
      this.mensagem = { tipo: 'erro', texto: 'Jorro perto do salto: a amônia criou uma zona de pH alto no béquer e formou um gel de Al(OH)₃ misturado ao produto. O rendimento e a pureza vão cair. Perto do salto, gota a gota.' };
    } else if (!this.mensagem || this.mensagem.tipo !== 'erro') this.mensagem = null;
    this.vBase = Math.round((this.vBase + mL) * 1e4) / 1e4;
    this.registrarPonto();
  }
  refazerBase() {
    if (this.passosFeitos.includes('base')) return;
    this.vBase = 0;
    this.pontos = [];
    this.registrarPonto(true);
    this.erros = this.erros.filter((e) => e !== 'gel' && e !== 'phAlto');
    this.mensagem = { tipo: 'aviso', texto: 'Mistura refeita do zero (bureta de volta ao 0,00 mL).' };
  }

  // ---------- salto ----------
  analisarSalto() {
    if (this.pontos.length < 6) { this.mensagem = { tipo: 'aviso', texto: 'Poucos pontos: o pHmetro só anota com o eletrodo mergulhado. Adicione mais base.' }; return; }
    const v = volumeDoSalto(this.pontos);
    this.saltoMedido = v;
    const erro = Math.abs(v - this.vEq) / this.vEq;
    this.saltoOk = erro < 0.05;
    const t = this.teoricoReal;
    this.mensagem = this.saltoOk
      ? { tipo: 'certo', texto: `Salto em ≈ ${fmt(v, 2)} mL; a conta dá ${fmt(this.vEq, 2)} mL (3 × ${fmt(t.nAl * 1000, 2)} mmol ÷ ${fmt(C_NH3, 1)} mol/L). Cada Al libera 3 H⁺.` }
      : { tipo: 'erro', texto: `Salto em ≈ ${fmt(v, 1)} mL, longe do esperado (${fmt(this.vEq, 1)} mL): faltam pontos perto do salto ou o passo foi grande demais.` };
    this.conferir();
  }

  // ---------- resfriar, filtrar, lavar, secar ----------
  resfriar() { this.fazerPasso('resfriar'); }
  filtrar() {
    if (this.passosFeitos[this.passosFeitos.length - 1] === 'base') {
      // esqueceu de resfriar: o sólido segue, mas parte do complexo fica dissolvida
      this.erro('semResfriar');
      this.passosFeitos = [...this.passosFeitos, 'resfriar'];
      this.mensagem = { tipo: 'aviso', texto: 'Você filtrou sem resfriar: parte do complexo ficou dissolvida na água-mãe e o rendimento vai cair.' };
    }
    this.fazerPasso('filtrar');
  }
  lavar() { this.fazerPasso('lavar'); }
  secar(T_C: number) {
    if (this.passosFeitos[this.passosFeitos.length - 1] !== 'lavar') { this.fazerPasso('secar'); return; }
    this.tSecagem = T_C;
    if (T_C > SIM.limite_secagem_C) {
      this.erro('secagemQuente');
      this.mensagem = { tipo: 'erro', texto: `${fmt(T_C, 0)} °C é quente demais: o complexo começa a sublimar e escurece; parte do produto sai com o ar da estufa. O roteiro pede ≈ ${SIM.secagem_C_roteiro} °C.` };
    }
    const msg = this.mensagem;
    this.fazerPasso('secar');
    if (T_C > SIM.limite_secagem_C) this.mensagem = msg;
  }

  // ---------- rendimento ----------
  get fatorDePerdas() {
    let f = SIM.rendimento_didatico;
    if (this.erros.includes('gel')) f *= SIM.perda_gel_localizado;
    if (this.erros.includes('semResfriar')) f *= SIM.perda_sem_resfriar;
    if (this.erros.includes('secagemQuente')) f *= SIM.perda_secagem_quente;
    return f;
  }
  get massaVerdadeiraProduto() { return this.teoricoReal.teorico_g * this.fatorDePerdas; }
  pesarProduto() {
    if (this.passosFeitos.length < ORDEM_SINTESE.length) { this.mensagem = { tipo: 'erro', texto: 'Conclua a secagem antes de pesar.' }; return; }
    const lido = this.massaVerdadeiraProduto + normal(this.aleatorio) * SIM.incerteza_balanca_g;
    this.massaProduto = Math.round(lido * 1e4) / 1e4;
    const t = this.teoricoReal;
    this.mensagem = { tipo: 'certo', texto: `Rendimento = ${fmt(this.massaProduto, 3)} g ÷ ${fmt(t.teorico_g, 3)} g = ${fmt(rendimento(this.massaProduto, t.teorico_g), 1)}% (limitante: ${t.limitante}).` };
    this.conferir();
  }
  get rendimentoPct() { return this.massaProduto === null ? null : rendimento(this.massaProduto, this.teoricoReal.teorico_g); }

  /** Teste de pureza: o complexo dissolve por inteiro; gel de Al(OH)₃ deixa resíduo insolúvel. */
  testarPureza() {
    if (this.massaProduto === null) { this.mensagem = { tipo: 'erro', texto: 'Pese o produto seco antes de testar a pureza.' }; return; }
    this.testePureza = !this.erros.includes('gel');
    this.mensagem = this.testePureza
      ? { tipo: 'certo', texto: 'Dissolveu por inteiro e a solução ficou límpida: sem sal inorgânico nem hidróxido.' }
      : { tipo: 'erro', texto: 'Ficou turvo, com resíduo insolúvel: é o Al(OH)₃ do jorro de amônia.' };
    this.conferir();
  }
  ligarCapela(sim: boolean) { this.capelaLigada = sim; }
  /** Só no modo livre: recristalização (solvente do artigo [PENDENTE_FONTE]; recuperação didática). */
  recristalizarProduto() {
    if (this.modo !== 'livre') return;
    if (this.massaProduto === null) { this.mensagem = { tipo: 'erro', texto: 'Obtenha e pese o produto antes de recristalizar.' }; return; }
    if (!this.capelaLigada) this.erro('semCapela');
    this.massaRecristalizada = Math.round(recristalizar(this.massaProduto, SIM.recuperacao_recristalizacao) * 1e4) / 1e4;
    const t = this.teoricoReal;
    this.mensagem = this.capelaLigada
      ? { tipo: 'certo', texto: `Após recristalizar sobram ${fmt(this.massaRecristalizada, 3)} g: a pureza sobe, o rendimento global cai (${fmt(rendimento(this.massaRecristalizada, t.teorico_g), 1)}%).` }
      : { tipo: 'erro', texto: 'Você aqueceu o solvente fora da capela: os vapores vão para a sala. Refaça o hábito: exaustão ligada antes de abrir o frasco. (Massa recuperada: ' + fmt(this.massaRecristalizada, 3) + ' g.)' };
  }

  // ---------- pH × fração ----------
  fracaoEmPh(pH: number) { return fracaoComplexo(pH, diluir(PARAMS, V_EQ_mL)); }
  marcarPh(pH: number) {
    const ok = Math.abs(pH - PH_99) <= 0.5;
    this.phOk = this.phOk || ok;
    this.mensagem = ok
      ? { tipo: 'certo', texto: `Perto: a partir de pH ≈ ${fmt(PH_99, 1)} o complexo neutro domina (modelo simplificado, constantes provisórias).` }
      : { tipo: 'erro', texto: pH < PH_99 ? 'Ainda há muito Al³⁺ livre: o acac⁻ é pouco com o pH baixo (Hacac é ácido fraco).' : 'Dá para ir mais baixo: já havia complexo suficiente antes.' };
    this.conferir();
  }

  // ---------- comparação ----------
  responder(id: string) {
    this.respostaComp = id;
    const c = COMPARACAO.find((x) => x.id === 'Co')!;
    this.mensagem = id === 'Co'
      ? { tipo: 'certo', texto: `Co(III) d⁶ de baixo spin: t₂g⁶, EECC = ${fmt(c.eecc_Do, 1)} Δo, diamagnético e colorido. O Al(III) d⁰ tem EECC = 0 e não tem transição d–d: é incolor.` }
      : { tipo: 'erro', texto: 'Sem elétrons d não há ocupação t₂g/e_g que estabilize: conte os elétrons de cada íon.' };
    this.conferir();
  }

  // ---------- resíduos ----------
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: pense no que o resíduo contém (Hacac, solvente halogenado, sal de amônio).' };
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false,
      phmetroCalibrado: false, eletrodoImerso: false, taraFeita: false, massaNaBalanca: 0, salPesado: null, aguaAdicionada: false,
      agitando: false, vHacacSel: 2.0, vHacacAdic: null, previsao: null, buretaCheia: false, passosFeitos: [], vBase: 0, pontos: [],
      saltoOk: false, saltoMedido: null, tSecagem: null, massaProduto: null, phOk: false, respostaComp: null, testePureza: null,
      residuos: {}, massaRecristalizada: null, capelaLigada: false, erros: [],
    });
  }

  // ---------- modo demonstração ----------
  /** Roteiro agrupado por etapa (para a demonstração narrada): cada grupo vira um passo com legenda. */
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    add('fichas', () => this.lerFichas());
    add('calibrar', () => this.calibrarPhmetro());
    add('pesar', () => this.tararBalanca(), ...[1, 1, 1].map((dm) => () => this.colherSal(dm)), () => this.transferirSal());
    add('dissolver', () => this.adicionarAgua());
    add('agitar', () => { this.ligarAgitacao(true); this.imergirEletrodo(true); });
    add('previsao', () => this.prever('cai'));
    add('hacac', () => this.ajustarHacac(0.5), () => this.juntarHacac());
    add('encher', () => this.encherBureta());
    add('base-rapida', ...Array.from({ length: 20 }, () => () => this.adicionarBase(0.5))); // 0 a 10 mL, rápido (sem jorro)
    // perto do salto, gota a gota (0,1 mL) até o pHmetro passar de 7
    add('base-fina', ...Array.from({ length: 40 }, () => () => { if (!this.passosFeitos.includes('base') && this.phReal < 7) this.adicionarBase(0.1); }), () => this.fazerPasso('base'));
    add('salto', () => this.analisarSalto());
    add('resfriar', () => this.resfriar());
    add('filtrar', () => this.filtrar());
    add('lavar', () => this.lavar());
    add('secar', () => this.secar(SIM.secagem_C_roteiro));
    add('secar-pausa'); // sem ação: dá tempo da estufa e explica a temperatura
    add('rendimento', () => this.pesarProduto());
    add('ph', () => this.marcarPh(PH_99));
    add('comparacao', () => this.responder('Co'));
    add('pureza', () => this.testarPureza());
    add('residuos', ...RESIDUOS_EXIGIDOS.map((i) => () => this.destinar(i.id, TRATAMENTO_CERTO[i.id])));
    return g;
  }
  roteiroDemonstracao(): (() => void)[] {
    return this.roteiroNarrado().map((x) => x.executar);
  }
}
void MM;
