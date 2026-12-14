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
export const SIM = d.simulacao;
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
const TRATAMENTO_CERTO: Record<string, string> = { acida: 'neutralizar', kmno4: 'redox', oxalato: 'redox', organico: 'solvente' };

const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const S = d.sintese.reagentes;
const nAcidoDi = true; // ácido di-hidratado assumido ([PENDENTE_FONTE])
export const ENTRADA = {
  mAl_g: S[0].massa_g!, mKOH_g: S[1].massa_g!, mAcido_g: S[2].massa_g!, acidoDiHidratado: nAcidoDi, xProduto: SIM.hidratacao_verdadeira,
};
export const TEORICO = teoricoSintese(ENTRADA);

interface Titulacao { tipo: TipoTitulacao; massa_g: number; vol_mL: number; aquecido: boolean; veqVerdadeiro_mL: number }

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
  get massaVerdadeiraProduto() { return TEORICO.teorico_g * SIM.rendimento_didatico; }
  pesarProduto() {
    const lido = this.massaVerdadeiraProduto + normal(this.aleatorio) * SIM.incerteza_balanca_g;
    this.massaProduto = Math.round(lido * 1e4) / 1e4;
    this.mensagem = { tipo: 'certo', texto: `Rendimento = ${fmt(this.massaProduto, 3)} g ÷ ${fmt(TEORICO.teorico_g, 3)} g = ${fmt(rendimento(this.massaProduto, TEORICO.teorico_g), 1)}% (limitante: ${TEORICO.limitante}).` };
    this.conferir();
  }
  get rendimentoPct() { return this.massaProduto === null ? null : rendimento(this.massaProduto, TEORICO.teorico_g); }

  // ---------- titulação ----------
  /** Volume equivalente verdadeiro (mL) de uma massa pesada. */
  private veqVerdadeiro(tipo: TipoTitulacao, m: number) {
    if (tipo === 'padrao') return volumeEquivalenteOxalatoDeSodio(m, SIM.c_kmno4_verdadeira_mol_L);
    const w = fracaoOxalatoPrevista(SIM.oxalato_por_Al_verdadeiro, SIM.hidratacao_verdadeira);
    return ((w * m) / MM.oxalato / 2.5 / SIM.c_kmno4_verdadeira_mol_L) * 1000;
  }
  /** Pesa na balança e coloca no erlenmeyer com 30 mL de água e 8 mL de H₂SO₄ 2 mol/L. */
  iniciarTitulacao(tipo: TipoTitulacao, massaLida_g: number) {
    const alvo = tipo === 'padrao' ? d.padronizacao_kmno4.massa_alvo_g : d.analise_amostra.massa_alvo_g;
    if (massaLida_g < alvo * 0.4 || massaLida_g > alvo * 1.6) {
      this.mensagem = { tipo: 'aviso', texto: `Longe de ${fmt(alvo, 3)} g: ou falta volume na bureta de 50 mL, ou ela esvazia antes do ponto final.` };
      return;
    }
    const m = massaLida_g + normal(this.aleatorio) * SIM.incerteza_balanca_g * 0.5; // a balança lê ± incerteza
    this.tit = { tipo, massa_g: Math.round(massaLida_g * 1e4) / 1e4, vol_mL: 0, aquecido: false, veqVerdadeiro_mL: this.veqVerdadeiro(tipo, m) };
    this.mensagem = null;
  }
  aquecer() {
    if (!this.tit) return;
    this.tit = { ...this.tit, aquecido: true };
    this.mensagem = { tipo: 'certo', texto: 'Solução a ≈ 60 °C, sob agitação: o Mn²⁺ que se formar vai catalisar a reação.' };
  }
  adicionar(mL: number) {
    if (!this.tit) { this.mensagem = { tipo: 'erro', texto: 'Pese e prepare o erlenmeyer antes de abrir a bureta.' }; return; }
    if (!this.tit.aquecido) { this.mensagem = { tipo: 'erro', texto: 'A frio o permanganato descora muito devagar (falta Mn²⁺ como catalisador). Aqueça a ≈ 60 °C.' }; return; }
    const v = Math.min(50, Math.max(0, this.tit.vol_mL + mL));
    this.tit = { ...this.tit, vol_mL: Math.round(v * 1000) / 1000 };
    this.mensagem = null;
  }
  /** Cor do erlenmeyer: rosa só quando há MnO₄⁻ em excesso (o próprio reagente é o indicador). */
  get excessoMnO4_mL() { return this.tit ? Math.max(0, this.tit.vol_mL - this.tit.veqVerdadeiro_mL) : 0; }
  get rosa() { return this.excessoMnO4_mL > 0; }
  anotarPontoFinal() {
    const t = this.tit;
    if (!t) return;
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
    });
  }

  /** Leva a bureta até 1 gota depois do ponto de equivalência (uma boa titulação). */
  private titularBem(tipo: TipoTitulacao, massa: number) {
    this.iniciarTitulacao(tipo, massa);
    this.aquecer();
    const alvo = this.tit!.veqVerdadeiro_mL;
    this.adicionar(Math.floor(alvo * 10) / 10 - 0.5); // rápido até perto do fim
    while (!this.rosa) this.adicionar(SIM.volume_gota_mL); // depois, gota a gota
    this.anotarPontoFinal();
  }
  // ---------- modo demonstração ----------
  roteiroDemonstracao(): (() => void)[] {
    const passos: (() => void)[] = ORDEM_SINTESE.map((id) => () => this.fazerPasso(id));
    passos.push(() => this.pesarProduto());
    for (const m of [0.08, 0.1, 0.125, 0.15]) passos.push(() => this.titularBem('padrao', m));
    passos.push(() => this.registrarPrevisao(this.veqHipotese));
    for (const m of [0.198, 0.205]) passos.push(() => this.titularBem('amostra', m));
    passos.push(() => this.iniciarSecagem(1.0));
    for (let k = 0; k < 8; k++) passos.push(() => this.aquecerCiclo());
    passos.push(() => { this.nOx = 3; this.xAgua = 3; this.conferirFormula(); });
    passos.push(() => this.lerFichas());
    for (const i of d.residuos.itens) passos.push(() => this.destinar(i.id, TRATAMENTO_CERTO[i.id]));
    return passos;
  }
}
