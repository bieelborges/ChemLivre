// ============================================================
// oxalato.svelte.ts — o MOTOR da bancada 2 (K3[Al(C2O4)3] + permanganometria).
// Guarda o estado, as etapas (condição para avançar), os modos (tutorial, sozinho, livre,
// demonstração) e as estrelas. A química vem de src/lab/modelos/; os números, de
// src/data/lab/oxalato-aluminato-bancada.json (provisórios, [PENDENTE_FONTE]).
// "Verdade" da simulação (c do KMnO4, hidratação real) = bloco `simulacao` do JSON: o aluno só vê
// as leituras (com a incerteza de bureta e balança), nunca esses valores.
// ============================================================
import d from '../../data/lab/oxalato-aluminato-bancada.json';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import {
  MM, PESOS, massaMolarSal, rendimento, teoricoSintese,
} from '../modelos/oxalato-sintese';
import {
  molsOxalatoTitulado, padronizar, padronizarPorReta, volumeEquivalente,
  volumeEquivalenteOxalatoDeSodio, type ParametrosCurva, type Replicata,
} from '../modelos/permanganometria';
import {
  avaliarFormula, cicloMassaConstante, fracaoAguaMedida, fracaoAguaPrevista, fracaoOxalatoMedida,
  fracaoOxalatoPrevista, sequenciaSecagem,
} from '../modelos/formula-hidratacao';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export type TipoTitulacao = 'padrao' | 'amostra';
/** onde está um recipiente móvel (béquer da síntese, Erlenmeyer da titulação) */
export type Local = 'mesa' | 'chapa' | 'gelo' | 'bureta';
export type Reagente = 'Al' | 'KOH' | 'acido';
export const SIM = d.simulacao;
export const LIM = d.bancada3d.limites; // escolhas didáticas da simulação (tempos, limiares de temperatura)
export const PEN = d.bancada3d.penalidades;
/** fichas GHS a abrir (um frasco cada + o etanol da piseta) */
export const FICHAS = ['Al', 'KOH', 'acido', 'oxalatoNa', 'kmno4', 'h2so4', 'etanol'] as const;
export const ALVO_PESO: Record<Reagente, number> = { Al: d.sintese.reagentes[0].massa_g!, KOH: d.sintese.reagentes[1].massa_g!, acido: d.sintese.reagentes[2].massa_g! };
void PESOS;

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'sintese', titulo: 'Síntese', instrucao: 'Marque os passos da síntese na ordem certa: dissolver o Al em base, filtrar a quente, juntar o ácido oxálico, resfriar com etanol, filtrar e lavar, secar.' },
  { id: 'rendimento', titulo: 'Rendimento', instrucao: 'Pese o produto seco na balança e veja o rendimento frente ao teórico (reagente limitante).' },
  { id: 'padronizacao', titulo: 'Padronizar o KMnO₄', instrucao: 'Pese o oxalato de sódio, aqueça a ≈ 60 °C com H₂SO₄ e titule até o rosa persistir. Faça pelo menos 3 massas diferentes: a reta V × massa dá a concentração.' },
  { id: 'previsao', titulo: 'Prever antes de ver', instrucao: 'Se o produto for K₃[Al(C₂O₄)₃]·3H₂O, em que volume de KMnO₄ padronizado o potencial dispara numa amostra de 0,200 g? Marque na curva antes de titular.' },
  { id: 'amostra', titulo: 'Titular o produto', instrucao: 'Mesmo procedimento da padronização, com ≈ 0,200 g do produto hidratado, em duplicata.' },
  { id: 'agua', titulo: 'Água de hidratação', instrucao: 'Macere ≈ 1,000 g, aqueça na estufa (120–140 °C) e pese a cada ciclo até a massa ficar constante.' },
  { id: 'formula', titulo: 'Propor a fórmula', instrucao: 'Escolha quantos oxalatos por Al e quantas águas; confira com a fração de oxalato e de água que você mediu.' },
  { id: 'seguranca', titulo: 'Segurança e resíduos', instrucao: 'Abra as fichas GHS (PubChem) e destine cada resíduo ao tratamento certo.' },
];

export const ORDEM_SINTESE = d.sintese.passos.map((p) => p.id);
export const TRATAMENTOS = [
  { id: 'neutralizar', nome: 'Neutralizar com carbonato e descartar' },
  { id: 'redox', nome: 'Combinar ácido + oxalato + KMnO₄ até ficar incolor' },
  { id: 'solvente', nome: 'Frasco de solvente orgânico' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const TRATAMENTO_CERTO: Record<string, string> = { acida: 'neutralizar', kmno4: 'redox', oxalato: 'redox', organico: 'solvente' };

const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const S = d.sintese.reagentes;
const nAcidoDi = true; // ácido di-hidratado assumido ([PENDENTE_FONTE])
export const ENTRADA = {
  mAl_g: S[0].massa_g!, mKOH_g: S[1].massa_g!, mAcido_g: S[2].massa_g!, acidoDiHidratado: nAcidoDi, xProduto: SIM.hidratacao_verdadeira,
};
export const TEORICO = teoricoSintese(ENTRADA);

interface Titulacao { tipo: TipoTitulacao; massa_g: number; vol_mL: number; aquecido: boolean; T: number; acido: boolean; veqVerdadeiro_mL: number }

export class BancadaOxalato {
  modo = $state<Modo>('tutorial');
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  passosFeitos = $state<string[]>([]);
  massaProduto = $state<number | null>(null);
  tit = $state<Titulacao | null>(null);
  padroes = $state<Replicata[]>([]);
  amostras = $state<Replicata[]>([]); // massa_g da amostra e volume (mL)
  previsao = $state<number | null>(null);
  previsaoOk = $state(false);
  m0Agua = $state<number | null>(null);
  pesagens = $state<number[]>([]);
  nOx = $state(2);
  xAgua = $state(0);
  formulaOk = $state(false);
  fichasLidas = $state(false);
  residuos = $state<Record<string, string>>({});

  // ---------- bancada física (3D): o que está onde, temperaturas, relógio ----------
  pesado = $state<Record<Reagente, number | null>>({ Al: null, KOH: null, acido: null });
  noBequer = $state({ Al: false, KOH: false, acido: false, etanol: false });
  bq = $state({ local: 'mesa' as Local, T: LIM.T_ambiente_C, fervMin: 0, geloMin: 0, dissolvido: false });
  erl = $state({ local: 'mesa' as Local });
  chapa = $state({ ligada: false, setC: 100, T: LIM.T_ambiente_C });
  estufa = $state({ ligada: false, setC: 130, T: LIM.T_ambiente_C });
  relogioMin = $state(0);
  fatorProcesso = $state(1);
  avisosProcesso = $state<string[]>([]);
  secoAoAr = $state(false);
  buretaGasto = $state(0);
  buretaCheia = $state(false);
  fichasAbertas = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) { this.aleatorio = geradorAleatorio(semente); }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'sintese': return this.passosFeitos.length === ORDEM_SINTESE.length;
      case 'rendimento': return this.massaProduto !== null;
      case 'padronizacao': return this.padroes.length >= 3;
      case 'previsao': return this.previsaoOk;
      case 'amostra': return this.amostras.length >= 2;
      case 'agua': return this.massaConstante;
      case 'formula': return this.formulaOk;
      case 'seguranca': return this.fichasLidas && d.residuos.itens.every((i) => this.residuos[i.id] === TRATAMENTO_CERTO[i.id]);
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

  // ---------- síntese e rendimento ----------
  fazerPasso(id: string) {
    const prox = ORDEM_SINTESE[this.passosFeitos.length];
    if (prox === undefined || this.passosFeitos.includes(id)) return;
    if (id !== prox) {
      this.mensagem = { tipo: 'erro', texto: 'Fora de ordem: o ácido só entra depois de o Al virar hidroxoaluminato e de a solução ser filtrada quente; o etanol só depois de a solução esfriar.' };
      return;
    }
    this.passosFeitos = [...this.passosFeitos, id];
    this.mensagem = null;
    this.conferir();
  }
  /** Massa verdadeira do produto seco (g): rendimento didático × teórico. */
  /** Teórico com as massas que o aluno PESOU (as do roteiro enquanto ele não pesar). */
  get teoricoReal() {
    return teoricoSintese({ ...ENTRADA, mAl_g: this.pesado.Al ?? ENTRADA.mAl_g, mKOH_g: this.pesado.KOH ?? ENTRADA.mKOH_g, mAcido_g: this.pesado.acido ?? ENTRADA.mAcido_g });
  }
  get massaVerdadeiraProduto() { return this.teoricoReal.teorico_g * SIM.rendimento_didatico * this.fatorProcesso; }
  pesarProduto() {
    const lido = this.massaVerdadeiraProduto + normal(this.aleatorio) * SIM.incerteza_balanca_g;
    this.massaProduto = Math.round(lido * 1e4) / 1e4;
    this.mensagem = { tipo: 'certo', texto: `Rendimento = ${fmt(this.massaProduto, 3)} g ÷ ${fmt(this.teoricoReal.teorico_g, 3)} g = ${fmt(rendimento(this.massaProduto, this.teoricoReal.teorico_g), 1)}% (limitante: ${this.teoricoReal.limitante}).` };
    this.conferir();
  }
  get rendimentoPct() { return this.massaProduto === null ? null : rendimento(this.massaProduto, this.teoricoReal.teorico_g); }

  // ---------- bancada física: pesagem, recipientes, chapa, gelo, funil ----------
  /** Anota a massa lida na balança para um reagente da síntese; avisa o que muda se estiver longe do roteiro. */
  pesarReagente(id: Reagente, lida_g: number) {
    if (!(lida_g > 0)) { this.mensagem = { tipo: 'erro', texto: 'Nada na balança: tire o reagente do frasco com a espátula e ponha no vidro de relógio.' }; return; }
    const alvo = ALVO_PESO[id];
    const m = Math.round(lida_g * 1e4) / 1e4;
    this.pesado = { ...this.pesado, [id]: m };
    const dev = Math.abs(m - alvo) / alvo;
    if (dev <= 0.05) { this.mensagem = { tipo: 'certo', texto: `${fmt(m, 4)} g anotados (roteiro: ${fmt(alvo, 1)} g).` }; return; }
    const t = this.teoricoReal;
    this.mensagem = { tipo: 'aviso', texto: `${fmt(m, 4)} g está longe de ${fmt(alvo, 1)} g: com isso o limitante passa a ser ${t.limitante} e o teórico, ${fmt(t.teorico_g, 2)} g. A proporção 1 Al : 3 KOH : 3 H₂C₂O₄ manda no rendimento.` };
  }
  /** Passa o reagente pesado para o béquer. O ácido só entra depois da filtração a quente. */
  despejarNoBequer(id: Reagente) {
    if (this.pesado[id] === null) { this.mensagem = { tipo: 'erro', texto: 'Pese este reagente antes de pôr no béquer (sem massa não há rendimento).' }; return; }
    if (this.noBequer[id]) { this.mensagem = { tipo: 'aviso', texto: 'Esse reagente já está no béquer.' }; return; }
    if (id === 'acido') {
      if (this.passosFeitos.length !== 2) { this.fazerPasso('oxalico'); return; } // mensagem de ordem
      if (this.bq.T < LIM.T_acido_C) this.avisarProcesso('Ácido junto a uma solução fria (' + fmt(this.bq.T, 0) + ' °C): parte do oxalato precipita e demora a dissolver.');
      this.noBequer = { ...this.noBequer, acido: true };
      this.fazerPasso('oxalico');
      this.mensagem = { tipo: 'certo', texto: 'Ácido oxálico dissolvido: o oxalato troca as hidroxilas e forma o complexo.' };
      return;
    }
    this.noBequer = { ...this.noBequer, [id]: true };
    this.mensagem = id === 'KOH'
      ? { tipo: 'certo', texto: 'KOH em 30 mL de água no béquer (a dissolução esquenta sozinha). Agora o alumínio.' }
      : this.noBequer.KOH ? { tipo: 'certo', texto: 'Raspas de Al na base. Leve o béquer à chapa e aqueça até ferver.' } : { tipo: 'aviso', texto: 'Al sem KOH: nada acontece. Ponha o KOH em água primeiro.' };
  }
  private avisarProcesso(t: string) { this.avisosProcesso = [...this.avisosProcesso, t]; this.mensagem = { tipo: 'aviso', texto: t }; }
  moverBequer(local: Local) {
    if (local === 'bureta') return;
    if (local === 'chapa' && this.erl.local === 'chapa') { this.mensagem = { tipo: 'erro', texto: 'A chapa está ocupada pelo Erlenmeyer: tire-o antes.' }; return; }
    this.bq = { ...this.bq, local };
    this.mensagem = null;
  }
  moverErlenmeyer(local: Local) {
    if (local === 'gelo') return;
    if (local === 'chapa' && this.bq.local === 'chapa') { this.mensagem = { tipo: 'erro', texto: 'A chapa está ocupada pelo béquer da síntese: tire-o antes.' }; return; }
    this.erl = { local };
    this.mensagem = null;
  }
  ligarChapa(ligada: boolean, setC?: number) {
    this.chapa = { ...this.chapa, ligada, setC: setC ?? this.chapa.setC };
  }
  ligarEstufa(ligada: boolean, setC?: number) {
    this.estufa = { ...this.estufa, ligada, setC: setC ?? this.estufa.setC };
  }
  /** Relógio da simulação: avança `min` minutos e atualiza temperaturas, dissolução do Al e tempo no gelo. */
  passarTempo(min: number) {
    if (!(min > 0)) return;
    let resto = min;
    while (resto > 1e-9) {
      const dt = Math.min(0.5, resto);
      resto -= dt;
      this.passoDeTempo(dt);
    }
    this.relogioMin += min;
  }
  private passoDeTempo(dt: number) {
    const rel = (T: number, alvo: number, tau: number) => alvo + (T - alvo) * Math.exp(-dt / tau);
    const amb = LIM.T_ambiente_C;
    const c = this.chapa;
    const Tc = rel(c.T, c.ligada ? c.setC : amb, c.ligada ? LIM.tau_chapa_min : LIM.tau_chapa_esfria_min);
    this.chapa = { ...c, T: Tc };
    const e = this.estufa;
    this.estufa = { ...e, T: rel(e.T, e.ligada ? e.setC : amb, e.ligada ? LIM.tau_estufa_min : LIM.tau_estufa_esfria_min) };
    // béquer da síntese: segue a placa (limite ≈ ebulição da água), a bancada ou o gelo
    const b = this.bq;
    const alvoB = b.local === 'chapa' ? Math.min(Tc, 102) : b.local === 'gelo' ? 1.5 : amb;
    const tauB = b.local === 'chapa' ? LIM.tau_bequer_chapa_min : b.local === 'gelo' ? LIM.tau_bequer_gelo_min : LIM.tau_bequer_mesa_min;
    const Tb = rel(b.T, alvoB, tauB);
    let fervMin = b.fervMin;
    let geloMin = b.geloMin;
    let dissolvido = b.dissolvido;
    if (!dissolvido && this.noBequer.Al && this.noBequer.KOH && b.local === 'chapa' && Tb >= LIM.T_fervura_C) fervMin += dt;
    if (b.local === 'gelo' && Tb <= LIM.T_gelo_C && this.noBequer.acido) geloMin += dt;
    if (!dissolvido && fervMin >= LIM.dissolver_min) dissolvido = true;
    this.bq = { local: b.local, T: Tb, fervMin, geloMin, dissolvido };
    if (dissolvido && !b.dissolvido) this.fazerPasso('dissolver');
    // Erlenmeyer: aquece na chapa; na bancada ou sob a bureta esfria devagar
    if (this.tit) {
      const alvoE = this.erl.local === 'chapa' ? Math.min(Tc, 95) : amb;
      const tauE = this.erl.local === 'chapa' ? LIM.tau_bequer_chapa_min : LIM.tau_erlenmeyer_mesa_min;
      const Te = rel(this.tit.T, alvoE, tauE);
      this.tit = { ...this.tit, T: Te, aquecido: Te >= LIM.T_titulacao_min_C };
    }
  }
  /** Fração (0–1) da dissolução do Al (para a cena). */
  get fracDissolucao() { return this.bq.dissolvido ? 1 : Math.min(1, this.bq.fervMin / LIM.dissolver_min); }
  /** Filtra o líquido ainda quente no Büchner (tira o que não dissolveu). */
  filtrarQuente() {
    if (!this.bq.dissolvido) { this.mensagem = { tipo: 'erro', texto: 'O alumínio ainda não dissolveu (há raspas e bolhas de H₂): continue a ferver.' }; return; }
    if (this.passosFeitos.length !== 1) { this.fazerPasso('filtrar_quente'); return; }
    if (this.bq.T < LIM.T_filtrar_quente_C) {
      this.fatorProcesso *= PEN.filtrar_frio;
      this.avisarProcesso(`Filtrado a ${fmt(this.bq.T, 0)} °C: parte do sal cristalizou no funil e ficou no papel (perdeu-se produto).`);
    } else this.mensagem = null;
    this.fazerPasso('filtrar_quente');
  }
  /** 30 mL de etanol: o sal é menos solúvel numa mistura água/etanol. */
  adicionarEtanol() {
    if (this.passosFeitos.length < 3) { this.mensagem = { tipo: 'erro', texto: 'O etanol só entra depois do ácido oxálico e de a solução esfriar.' }; return; }
    if (this.noBequer.etanol) { this.mensagem = { tipo: 'aviso', texto: 'O etanol já está no béquer.' }; return; }
    if (this.bq.T > LIM.T_etanol_max_C) {
      this.fatorProcesso *= PEN.etanol_quente;
      this.avisarProcesso(`Etanol a ${fmt(this.bq.T, 0)} °C: evapora e o sal fica mais solúvel a quente. Deixe chegar perto da temperatura ambiente antes.`);
    } else this.mensagem = { tipo: 'certo', texto: 'Etanol junto: agora o béquer vai ao banho de gelo.' };
    this.noBequer = { ...this.noBequer, etanol: true };
  }
  /** Filtra os cristais e lava com etanol gelado. Pouco gelo ou sem etanol = menos produto. */
  filtrarFinal() {
    if (this.passosFeitos.length !== 3) { this.fazerPasso('resfriar'); return; }
    const falhas: string[] = [];
    let f = 1;
    if (!this.noBequer.etanol) { f *= PEN.sem_etanol; falhas.push('sem etanol o sal fica dissolvido na água'); }
    const g = Math.min(1, this.bq.geloMin / LIM.gelo_min);
    if (g < 1) { f *= PEN.gelo_minimo + (1 - PEN.gelo_minimo) * g; falhas.push(`só ${fmt(this.bq.geloMin, 0)} min a ≤ ${LIM.T_gelo_C} °C (o roteiro pede ≈ ${LIM.gelo_min} min)`); }
    this.fatorProcesso *= f;
    this.fazerPasso('resfriar');
    this.fazerPasso('filtrar_lavar');
    this.mensagem = falhas.length
      ? { tipo: 'aviso', texto: `Filtrado, mas ${falhas.join(' e ')}: ficou menos cristal no papel e o rendimento cai.` }
      : { tipo: 'certo', texto: 'Cristais no papel, lavados com etanol gelado.' };
    if (falhas.length) this.avisosProcesso = [...this.avisosProcesso, ...falhas];
  }
  secarAoAr() {
    if (this.passosFeitos.length !== 5) { this.fazerPasso('secar'); return; }
    this.secoAoAr = true;
    this.fazerPasso('secar');
    this.mensagem = { tipo: 'certo', texto: 'Produto seco ao ar: leve-o à balança para o rendimento.' };
  }
  /** Fração de cristais retida (para a torta no funil). */
  get fracCristais() { return this.passosFeitos.length >= 4 ? Math.min(1, this.fatorProcesso / 0.9) * 0.9 : this.bq.geloMin > 0 ? Math.min(1, this.bq.geloMin / LIM.gelo_min) : 0; }

  // ---------- titulação ----------
  /** Volume equivalente verdadeiro (mL) de uma massa pesada. */
  private veqVerdadeiro(tipo: TipoTitulacao, m: number) {
    if (tipo === 'padrao') return volumeEquivalenteOxalatoDeSodio(m, SIM.c_kmno4_verdadeira_mol_L);
    const w = fracaoOxalatoPrevista(SIM.oxalato_por_Al_verdadeiro, SIM.hidratacao_verdadeira);
    return ((w * m) / MM.oxalato / 2.5 / SIM.c_kmno4_verdadeira_mol_L) * 1000;
  }
  /** Pesa na balança e coloca no erlenmeyer com 30 mL de água e 8 mL de H₂SO₄ 2 mol/L. */
  iniciarTitulacao(tipo: TipoTitulacao, massaLida_g: number) {
    if (this.tit) { this.mensagem = { tipo: 'aviso', texto: 'Já há uma titulação em andamento neste Erlenmeyer: termine ou esvazie.' }; return; }
    if (tipo === 'amostra' && this.cKMnO4 === null) { this.mensagem = { tipo: 'erro', texto: 'Padronize o KMnO₄ antes: sem a concentração real (≥ 2 titulações do padrão) o volume gasto na amostra não vira mols de oxalato.' }; return; }
    const alvo = tipo === 'padrao' ? d.padronizacao_kmno4.massa_alvo_g : d.analise_amostra.massa_alvo_g;
    if (massaLida_g < alvo * 0.4 || massaLida_g > alvo * 1.6) {
      this.mensagem = { tipo: 'aviso', texto: `Longe de ${fmt(alvo, 3)} g: ou falta volume na bureta de 50 mL, ou ela esvazia antes do ponto final.` };
      return;
    }
    const m = massaLida_g + normal(this.aleatorio) * SIM.incerteza_balanca_g * 0.5; // a balança lê ± incerteza
    this.tit = { tipo, massa_g: Math.round(massaLida_g * 1e4) / 1e4, vol_mL: 0, aquecido: false, T: LIM.T_ambiente_C, acido: false, veqVerdadeiro_mL: this.veqVerdadeiro(tipo, m) };
    this.mensagem = null;
  }
  /** Modo demonstração/atalho: coloca o H₂SO₄ e deixa o Erlenmeyer a ≈ 60 °C. */
  aquecer() {
    if (!this.tit) return;
    this.tit = { ...this.tit, aquecido: true, acido: true, T: d.padronizacao_kmno4.temperatura_C };
    this.mensagem = { tipo: 'certo', texto: 'Solução a ≈ 60 °C, sob agitação: o Mn²⁺ que se formar vai catalisar a reação.' };
  }
  /** 8 mL de H₂SO₄ 2 mol/L (e 30 mL de água) no Erlenmeyer. */
  adicionarAcidoErlenmeyer() {
    if (!this.tit) { this.mensagem = { tipo: 'erro', texto: 'Ponha primeiro o sólido pesado no Erlenmeyer.' }; return; }
    this.tit = { ...this.tit, acido: true };
    this.mensagem = { tipo: 'certo', texto: 'Água e H₂SO₄ no Erlenmeyer: agora aqueça a ≈ 60 °C antes de titular.' };
  }
  /** Joga fora o conteúdo do Erlenmeyer (vai para o resíduo ácido) sem anotar nada. */
  esvaziarErlenmeyer() {
    if (!this.tit) return;
    this.tit = null;
    this.mensagem = { tipo: 'aviso', texto: 'Erlenmeyer esvaziado sem anotar: a massa pesada se perdeu, comece de novo.' };
  }
  /** Enche a bureta de 50 mL com KMnO₄ e acerta o zero. */
  encherBureta() { this.buretaGasto = 0; this.buretaCheia = true; }
  get buretaRestante() { return LIM.volume_bureta_mL - this.buretaGasto; }
  adicionar(mL: number) {
    if (!this.tit) { this.mensagem = { tipo: 'erro', texto: 'Pese e prepare o erlenmeyer antes de abrir a bureta.' }; return; }
    if (!this.tit.acido) { this.mensagem = { tipo: 'erro', texto: 'Falta o H₂SO₄ no Erlenmeyer: sem meio ácido o MnO₄⁻ não vira Mn²⁺ (forma MnO₂ marrom).' }; return; }
    if (!this.buretaCheia) { this.mensagem = { tipo: 'erro', texto: 'A bureta está vazia: encha com KMnO₄ e zere antes de titular.' }; return; }
    const v = Math.min(this.buretaRestante, Math.max(0, mL));
    if (v < mL - 1e-9) this.mensagem = { tipo: 'aviso', texto: 'A bureta esvaziou antes do ponto final: encha de novo e recomece este Erlenmeyer.' };
    else if (!this.tit.aquecido && this.tit.vol_mL === 0) this.mensagem = { tipo: 'aviso', texto: 'Solução fria (' + fmt(this.tit.T, 0) + ' °C): o MnO₄⁻ descora muito devagar, falta Mn²⁺ como catalisador. Aqueça a ≈ 60 °C.' };
    else this.mensagem = null;
    this.buretaGasto = Math.round((this.buretaGasto + v) * 1000) / 1000;
    this.tit = { ...this.tit, vol_mL: Math.round((this.tit.vol_mL + v) * 1000) / 1000 };
  }
  /** Cor do erlenmeyer: rosa só quando há MnO₄⁻ em excesso (o próprio reagente é o indicador). */
  get excessoMnO4_mL() { return this.tit ? Math.max(0, this.tit.vol_mL - this.tit.veqVerdadeiro_mL) : 0; }
  /** A frio o rosa "persiste" falsamente (reação lenta): o aluno vê rosa cedo demais. */
  get rosaFalso() { return !!this.tit && !this.tit.aquecido && this.tit.vol_mL >= 0.3 && this.excessoMnO4_mL <= 0; }
  get rosa() { return this.excessoMnO4_mL > 0 || this.rosaFalso; }
  /** Constante de tempo (s) com que o rosa de cada gota some: a 1ª demora (sem Mn²⁺), depois fica rápido; a frio, quase não some. */
  get tauDescorar_s() {
    if (!this.tit) return 0.5;
    if (!this.tit.aquecido) return 60;
    return this.tit.vol_mL < 0.6 ? 6 : 0.5;
  }
  anotarPontoFinal() {
    const t = this.tit;
    if (!t) return;
    if (this.rosaFalso) { this.mensagem = { tipo: 'erro', texto: `Falso ponto final: a ${fmt(t.T, 0)} °C o MnO₄⁻ descora devagar e o rosa parece persistir, mas ainda há oxalato. Aqueça a ≈ 60 °C e continue.` }; return; }
    if (!this.rosa) { this.mensagem = { tipo: 'erro', texto: 'Ainda descora: sem MnO₄⁻ em excesso não há ponto final. Continue gota a gota.' }; return; }
    const lido = Math.round((t.vol_mL + normal(this.aleatorio) * SIM.incerteza_leitura_bureta_mL) * 100) / 100;
    const r = { massa_g: t.massa_g, volume_mL: lido };
    const passou = this.excessoMnO4_mL > 4 * SIM.volume_gota_mL;
    if (t.tipo === 'padrao') this.padroes = [...this.padroes, r]; else this.amostras = [...this.amostras, r];
    this.tit = null;
    this.mensagem = passou
      ? { tipo: 'aviso', texto: `Você passou ${fmt(this.excessoMnO4_mL, 2)} mL do ponto de equivalência: o volume anotado fica alto. Gota a gota perto do fim.` }
      : { tipo: 'certo', texto: `Anotado: ${fmt(lido, 2)} mL.` };
    this.conferir();
  }

  // ---------- resultados da titulação ----------
  get padronizado() { return this.padroes.length >= 2 ? padronizar(this.padroes) : null; }
  get padronizadoPorReta() { return this.padroes.length >= 3 ? padronizarPorReta(this.padroes) : null; }
  /** Concentração adotada para o KMnO₄: a da reta (3+ massas), senão a média. */
  get cKMnO4(): number | null { return this.padronizadoPorReta?.c ?? this.padronizado?.media ?? null; }
  get erroPadronizacaoPct() { return this.cKMnO4 === null ? null : (100 * Math.abs(this.cKMnO4 - SIM.c_kmno4_verdadeira_mol_L)) / SIM.c_kmno4_verdadeira_mol_L; }
  /** Fração mássica de oxalato medida no produto (média das replicatas). */
  get wOxalatoMedida(): number | null {
    const c = this.cKMnO4;
    if (c === null || this.amostras.length === 0) return null;
    const ws = this.amostras.map((a) => fracaoOxalatoMedida(molsOxalatoTitulado(c, a.volume_mL), a.massa_g));
    return ws.reduce((s, w) => s + w, 0) / ws.length;
  }
  /** Parâmetros da curva E × V para uma massa de produto, sob a fórmula hipotética (3 oxalatos, 3 águas). */
  curvaHipotese(massa_g = 0.2): ParametrosCurva {
    const w = fracaoOxalatoPrevista(3, 3);
    return { nOxalato_mol: (w * massa_g) / MM.oxalato, volumeInicial_mL: 38, cKMnO4: this.cKMnO4 ?? SIM.c_kmno4_verdadeira_mol_L, h: (2 * 8 * 2) / 38 };
  }
  get veqHipotese() { return volumeEquivalente(this.curvaHipotese()); }
  registrarPrevisao(v: number) {
    this.previsao = v;
    const erro = Math.abs(v - this.veqHipotese) / this.veqHipotese;
    this.previsaoOk = erro <= 0.1;
    this.mensagem = this.previsaoOk
      ? { tipo: 'certo', texto: `Perto: o cálculo dá ${fmt(this.veqHipotese, 1)} mL (n(oxalato) = 2,5 · n(MnO₄⁻); 3 oxalatos por mol de sal).` }
      : { tipo: 'erro', texto: 'Use a estequiometria: mols de sal = massa ÷ M; 3 mols de oxalato por mol; 2 MnO₄⁻ para cada 5 C₂O₄²⁻.' };
    this.conferir();
  }

  // ---------- água de hidratação ----------
  iniciarSecagem(m0Lida_g: number) {
    if (m0Lida_g < 0.5 || m0Lida_g > 1.5) { this.mensagem = { tipo: 'aviso', texto: 'Use perto de 1,000 g (béquer de 100 mL).' }; return; }
    const w = fracaoAguaPrevista(SIM.oxalato_por_Al_verdadeiro, SIM.hidratacao_verdadeira);
    this.m0Agua = Math.round(m0Lida_g * 1e4) / 1e4;
    this.pesagens = [this.m0Agua];
    this.mFinalVerdadeira = this.m0Agua * (1 - w);
    this.mensagem = null;
  }
  private mFinalVerdadeira = 0;
  aquecerCiclo() {
    if (this.m0Agua === null) { this.mensagem = { tipo: 'erro', texto: 'Pese a amostra antes de ir à estufa.' }; return; }
    if (this.massaConstante) return;
    if (this.estufa.T < LIM.estufa_min_C) { this.mensagem = { tipo: 'erro', texto: `A estufa está a ${fmt(this.estufa.T, 0)} °C: a água de cristalização só sai perto de 120–140 °C. Ligue, ajuste e espere.` }; return; }
    this.passarTempo(LIM.ciclo_estufa_min);
    const k = this.pesagens.length;
    const seq = sequenciaSecagem(this.m0Agua, this.mFinalVerdadeira, SIM.razao_secagem_por_ciclo, k);
    this.pesagens = [...this.pesagens, Math.round(seq[k] * 1e4) / 1e4];
    this.mensagem = null;
    this.conferir();
  }
  get massaConstante() { return this.pesagens.length >= 2 && cicloMassaConstante(this.pesagens, SIM.tolerancia_massa_constante_g) !== -1; }
  get fAguaMedida(): number | null { return this.massaConstante && this.m0Agua !== null ? fracaoAguaMedida(this.m0Agua, this.pesagens[this.pesagens.length - 1]) : null; }

  // ---------- fórmula ----------
  get massaMolarProposta() { return massaMolarSal(this.nOx, this.xAgua); }
  conferirFormula() {
    const w = this.wOxalatoMedida, f = this.fAguaMedida;
    if (w === null || f === null) { this.mensagem = { tipo: 'erro', texto: 'Faltam dados: titule o produto e meça a perda de massa.' }; return; }
    const a = avaliarFormula(this.nOx, this.xAgua, w, f);
    this.formulaOk = a.confere;
    this.mensagem = a.confere
      ? { tipo: 'certo', texto: `Confere: oxalato previsto ${fmt(100 * fracaoOxalatoPrevista(this.nOx, this.xAgua), 1)}% (medido ${fmt(100 * w, 1)}%); água prevista ${fmt(100 * fracaoAguaPrevista(this.nOx, this.xAgua), 1)}% (medida ${fmt(100 * f, 1)}%).` }
      : { tipo: 'erro', texto: `Não confere: oxalato ${fmt(100 * a.desvioOxalato, 1)}% e água ${fmt(100 * a.desvioAgua, 1)}% de desvio. Ajuste n e x.` };
    this.conferir();
  }

  // ---------- segurança e resíduos ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  /** Abre a ficha de um frasco; ao abrir todas, a etapa de segurança fica lida. */
  abrirFicha(id: string) {
    if (!this.fichasAbertas.includes(id)) this.fichasAbertas = [...this.fichasAbertas, id];
    if (FICHAS.every((f) => this.fichasAbertas.includes(f))) this.lerFichas();
  }
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: pense no que o resíduo contém (ácido forte, MnO₄⁻, oxalato, solvente).' };
    this.conferir();
  }

  recomecar() {
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, passosFeitos: [], massaProduto: null, tit: null,
      padroes: [], amostras: [], previsao: null, previsaoOk: false, m0Agua: null, pesagens: [], nOx: 2, xAgua: 0, formulaOk: false,
      fichasLidas: false, residuos: {},
      pesado: { Al: null, KOH: null, acido: null }, noBequer: { Al: false, KOH: false, acido: false, etanol: false },
      bq: { local: 'mesa', T: LIM.T_ambiente_C, fervMin: 0, geloMin: 0, dissolvido: false }, erl: { local: 'mesa' },
      chapa: { ligada: false, setC: 100, T: LIM.T_ambiente_C }, estufa: { ligada: false, setC: 130, T: LIM.T_ambiente_C },
      relogioMin: 0, fatorProcesso: 1, avisosProcesso: [], secoAoAr: false, buretaGasto: 0, buretaCheia: false, fichasAbertas: [],
    });
  }

  /** Leva a bureta até 1 gota depois do ponto de equivalência (uma boa titulação). */
  private titularBem(tipo: TipoTitulacao, massa: number) {
    this.moverErlenmeyer('chapa');
    this.iniciarTitulacao(tipo, massa);
    this.adicionarAcidoErlenmeyer();
    this.ligarChapa(true, 70);
    this.passarTempo(12);
    this.ligarChapa(false);
    this.moverErlenmeyer('bureta');
    this.encherBureta();
    const alvo = this.tit!.veqVerdadeiro_mL;
    this.adicionar(Math.floor(alvo * 10) / 10 - 0.5); // rápido até perto do fim
    while (!this.rosa) this.adicionar(SIM.volume_gota_mL); // depois, gota a gota
    this.anotarPontoFinal();
    this.moverErlenmeyer('mesa');
  }
  // ---------- modo demonstração ----------
  /**
   * Roteiro em passos NARRADOS: cada passo traz a legenda (o que acontece e por quê), o objeto da
   * bancada que a câmera deve acompanhar e as ações do motor (na ordem). Os valores vêm do próprio motor.
   */
  roteiroNarrado(): { legenda: string; objeto: string; acoes: (() => void)[] }[] {
    const P: { legenda: string; objeto: string; acoes: (() => void)[] }[] = [];
    const novo = (objeto: string, legenda: string, ...acoes: (() => void)[]) => P.push({ legenda, objeto, acoes });
    novo('balanca', 'Pesamos 3,0 g de KOH e despejamos no béquer. A base forte é o que vai dissolver o alumínio, que é anfótero.', () => this.pesarReagente('KOH', ALVO_PESO.KOH), () => this.despejarNoBequer('KOH'));
    novo('balanca', 'Agora 0,5 g de alumínio em raspas. O Al é o reagente do qual vem o íon central do complexo.', () => this.pesarReagente('Al', ALVO_PESO.Al), () => this.despejarNoBequer('Al'));
    novo('chapa', 'Béquer na chapa, perto da fervura. O Al se dissolve em base e solta bolhas de H₂, formando [Al(OH)₄]⁻. Leva cerca de meia hora; aqui o relógio da simulação corre.', () => { this.moverBequer('chapa'); this.ligarChapa(true, 105); }, () => this.passarTempo(60));
    novo('funil', 'Filtramos ainda quente: o que sobrou de sólido fica no papel e o aluminato dissolvido passa.', () => this.filtrarQuente());
    novo('balanca', 'Pesamos o ácido oxálico. Ele neutraliza a base e fornece os oxalatos que vão ocupar as seis posições do alumínio.', () => this.pesarReagente('acido', ALVO_PESO.acido), () => this.despejarNoBequer('acido'));
    novo('bequer', 'Desligamos a chapa e deixamos esfriar até perto da ambiente. Só então entra o etanol, que diminui a solubilidade do sal na mistura.', () => { this.ligarChapa(false); this.moverBequer('mesa'); }, () => this.passarTempo(90), () => this.adicionarEtanol());
    novo('banho-gelo', 'Banho de gelo por cerca de 45 min: a baixa temperatura faz os cristais saírem da solução.', () => this.moverBequer('gelo'), () => this.passarTempo(60));
    novo('funil', 'Filtramos a vácuo, lavamos com etanol gelado (a água dissolveria o produto) e secamos ao ar.', () => this.filtrarFinal(), () => this.secarAoAr());
    novo('balanca', 'Pesamos o produto seco. O rendimento é a massa obtida dividida pela teórica, calculada a partir do reagente limitante.', () => this.pesarProduto());
    novo('bureta', 'Padronizamos o KMnO₄ com quatro massas de oxalato de sódio, a quente e em meio ácido. A reta volume × massa dá a concentração verdadeira.', ...[0.08, 0.1, 0.125, 0.15].map((m) => () => this.titularBem('padrao', m)));
    novo('caderno', 'Antes de titular o produto, prevemos o volume que a fórmula K₃[Al(C₂O₄)₃]·3H₂O exigiria. Prever primeiro é o que dá sentido ao resultado.', () => this.registrarPrevisao(this.veqHipotese));
    novo('bureta', 'Titulamos duas amostras do produto. O volume gasto dá a fração de oxalato, pela proporção 5 oxalatos : 2 permanganatos.', ...[0.198, 0.205].map((m) => () => this.titularBem('amostra', m)));
    novo('estufa', 'Na estufa, o produto perde a água de cristalização. Pesamos a cada ciclo até a massa parar de mudar: é a massa constante.', () => this.iniciarSecagem(1.0), () => this.ligarEstufa(true, 130), () => this.passarTempo(40), ...Array.from({ length: 8 }, () => () => this.aquecerCiclo()));
    novo('caderno', 'Com a fração de oxalato e a de água, testamos a fórmula. O alumínio não é medido: os dois números sustentam (ou derrubam) a hipótese.', () => { this.nOx = 3; this.xAgua = 3; this.conferirFormula(); });
    novo('pia', 'Por fim, as fichas de segurança e cada resíduo no destino certo: ácido para neutralizar, KMnO₄ para reduzir, etanol no frasco de solvente.', () => this.lerFichas(), ...d.residuos.itens.map((i) => () => this.destinar(i.id, TRATAMENTO_CERTO[i.id])));
    return P;
  }
  roteiroDemonstracao(): (() => void)[] {
    return this.roteiroNarrado().flatMap((p) => p.acoes);
  }
}
