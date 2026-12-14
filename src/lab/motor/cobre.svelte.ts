// ============================================================
// cobre.svelte.ts — o MOTOR da bancada I-3 (carboxilatos de cobre(II): citrato).
// Guarda o estado, as etapas (condição para avançar), os modos (tutorial, sozinho, livre,
// demonstração) e as estrelas. A química vem de src/lab/modelos/cobre-carboxilato.ts; os números,
// de src/data/lab/carboxilatos-cobre-bancada.json (provisórios, [PENDENTE_FONTE]).
// "Verdade" da simulação (fórmula escondida, rendimento) = bloco `simulacao` do JSON: o aluno só
// vê as leituras de balança, nunca esses valores.
// ============================================================
import d from '../../data/lab/carboxilatos-cobre-bancada.json';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import {
  avaliarFormula, cicloMassaConstante, fracaoAguaMedida, fracaoAguaPrevista, fracaoCuOPrevista, fracaoCuPrevista,
  gravimetriaPorReta, massaMolarCitrato, rendimento, sequenciaSecagem, teoricoSintese, volumeNaOH_mL,
  type PontoCalcinacao,
} from '../modelos/cobre-carboxilato';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export const SIM = d.simulacao;

export interface Etapa { id: string; titulo: string; instrucao: string }
export const ETAPAS: Etapa[] = [
  { id: 'sintese', titulo: 'Síntese', instrucao: 'Marque os passos na ordem certa: neutralizar o ácido cítrico, dissolver o cobre, juntar e aquecer, resfriar, filtrar, lavar e secar.' },
  { id: 'estequiometria', titulo: 'Prever a base', instrucao: 'Antes de ver: que volume de NaOH 2 mol/L neutraliza o ácido cítrico pesado? Lembre que ele tem três grupos COOH.' },
  { id: 'pesar', titulo: 'Pesar o produto', instrucao: 'Pese o sólido seco na balança. O rendimento só fecha depois que você souber a fórmula.' },
  { id: 'agua', titulo: 'Água de hidratação', instrucao: 'Pulverize ≈ 1,000 g, aqueça na estufa e pese a cada ciclo até a massa ficar constante.' },
  { id: 'calcinacao', titulo: 'Gravimetria de Cu como CuO', instrucao: 'Calcine pelo menos 3 massas diferentes na mufla, cada uma até massa constante: a reta m(CuO) × m(amostra) dá a fração de CuO e o % Cu.' },
  { id: 'formula', titulo: 'Propor a fórmula', instrucao: 'Escolha quantos Cu por citrato e quantas águas; confira com o % Cu e o % de água que você mediu.' },
  { id: 'rendimento', titulo: 'Rendimento', instrucao: 'Com a fórmula confirmada, calcule a massa teórica (limitante) e o rendimento.' },
  { id: 'seguranca', titulo: 'Segurança e resíduos', instrucao: 'Abra as fichas GHS (PubChem) e destine cada resíduo, com o cobre fora da pia.' },
];

export const ORDEM_SINTESE = d.sintese.passos.map((p) => p.id);
export const TRATAMENTOS = [
  { id: 'precipitar', nome: 'Precipitar o Cu como hidróxido/carbonato e segregar como metal pesado' },
  { id: 'solvente', nome: 'Frasco de solvente orgânico' },
  { id: 'metais', nome: 'Frasco de sólidos com metais pesados' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
const TRATAMENTO_CERTO: Record<string, string> = { filtrado: 'precipitar', lavagem: 'solvente', cuo: 'metais' };

const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
const S = d.sintese.reagentes;
export const ENTRADA = { mAcido_g: S[0].massa_g!, nCu_mol: S[2].n_mol!, nCuPorCitrato: SIM.cu_por_citrato_verdadeiro, x: SIM.hidratacao_verdadeira };
export const TEORICO_VERDADEIRO = teoricoSintese(ENTRADA);
export const V_NAOH_mL = volumeNaOH_mL(S[0].massa_g!, S[1].c_mol_L!);

interface Cadinho { m0: number; pesagens: number[]; mFinal: number }

export class BancadaCobre {
  modo = $state<Modo>('tutorial');
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  passosFeitos = $state<string[]>([]);
  previsaoBaseOk = $state(false);
  massaProduto = $state<number | null>(null);
  m0Agua = $state<number | null>(null);
  pesagens = $state<number[]>([]);
  cadinho = $state<Cadinho | null>(null);
  pontos = $state<PontoCalcinacao[]>([]);
  nCu = $state(2);
  xAgua = $state(0);
  formulaOk = $state(false);
  rendimentoVisto = $state(false);
  fichasLidas = $state(false);
  residuos = $state<Record<string, string>>({});

  private aleatorio: () => number;
  private mFinalAgua = 0;
  constructor(semente = 2026) { this.aleatorio = geradorAleatorio(semente); }

  // ---------- etapas ----------
  get atual(): Etapa { return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)]; }
  get concluido() { return this.etapa >= ETAPAS.length; }
  cumprida(id: string): boolean {
    switch (id) {
      case 'sintese': return this.passosFeitos.length === ORDEM_SINTESE.length;
      case 'estequiometria': return this.previsaoBaseOk;
      case 'pesar': return this.massaProduto !== null;
      case 'agua': return this.massaConstante;
      case 'calcinacao': return this.pontos.length >= 3;
      case 'formula': return this.formulaOk;
      case 'rendimento': return this.rendimentoVisto;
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

  // ---------- síntese, base e produto ----------
  fazerPasso(id: string) {
    const prox = ORDEM_SINTESE[this.passosFeitos.length];
    if (prox === undefined || this.passosFeitos.includes(id)) return;
    if (id !== prox) {
      this.mensagem = { tipo: 'erro', texto: 'Fora de ordem: o ácido precisa estar neutralizado (carboxilato) antes de ir ao cobre, e só se filtra depois de esfriar.' };
      return;
    }
    this.passosFeitos = [...this.passosFeitos, id];
    this.mensagem = null;
    this.conferir();
  }
  registrarPrevisaoBase(v_mL: number) {
    const erro = Math.abs(v_mL - V_NAOH_mL) / V_NAOH_mL;
    this.previsaoBaseOk = erro <= 0.1;
    this.mensagem = this.previsaoBaseOk
      ? { tipo: 'certo', texto: `Perto: 3 × ${fmt(TEORICO_VERDADEIRO.nAcido * 1000, 2)} mmol ÷ 2 mol/L = ${fmt(V_NAOH_mL, 1)} mL.` }
      : { tipo: 'erro', texto: 'Mols de ácido = massa ÷ M (192,1 g/mol); 3 H⁺ por molécula; volume = mols de base ÷ concentração.' };
    this.conferir();
  }
  /** Massa verdadeira do produto seco (g): rendimento didático × teórico da fórmula escondida. */
  get massaVerdadeiraProduto() { return TEORICO_VERDADEIRO.teorico_g * SIM.rendimento_didatico; }
  pesarProduto() {
    const lido = this.massaVerdadeiraProduto + normal(this.aleatorio) * SIM.incerteza_balanca_g;
    this.massaProduto = Math.round(lido * 1e4) / 1e4;
    this.mensagem = { tipo: 'certo', texto: `Produto seco: ${fmt(this.massaProduto, 4)} g. O rendimento fica para depois da fórmula.` };
    this.conferir();
  }

  // ---------- água de hidratação ----------
  iniciarSecagem(m0Lida_g: number) {
    if (m0Lida_g < 0.5 || m0Lida_g > 1.5) { this.mensagem = { tipo: 'aviso', texto: 'Use perto de 1,000 g (béquer de 50 mL).' }; return; }
    const w = fracaoAguaPrevista(SIM.cu_por_citrato_verdadeiro, SIM.hidratacao_verdadeira);
    this.m0Agua = Math.round(m0Lida_g * 1e4) / 1e4;
    this.pesagens = [this.m0Agua];
    this.mFinalAgua = this.m0Agua * (1 - w);
    this.mensagem = null;
  }
  aquecerCiclo() {
    if (this.m0Agua === null) { this.mensagem = { tipo: 'erro', texto: 'Pese a amostra antes de ir à estufa.' }; return; }
    if (this.massaConstante) return;
    const k = this.pesagens.length;
    const seq = sequenciaSecagem(this.m0Agua, this.mFinalAgua, SIM.razao_secagem_por_ciclo, k);
    this.pesagens = [...this.pesagens, Math.round(seq[k] * 1e4) / 1e4];
    this.mensagem = null;
    this.conferir();
  }
  get massaConstante() { return this.pesagens.length >= 2 && cicloMassaConstante(this.pesagens, SIM.tolerancia_massa_constante_g) !== -1; }
  get fAguaMedida(): number | null { return this.massaConstante && this.m0Agua !== null ? fracaoAguaMedida(this.m0Agua, this.pesagens[this.pesagens.length - 1]) : null; }

  // ---------- calcinação ----------
  iniciarCalcinacao(mLida_g: number) {
    if (this.cadinho) { this.mensagem = { tipo: 'aviso', texto: 'Termine o cadinho que está na mufla (massa constante) antes de pesar outro.' }; return; }
    if (mLida_g < 0.4 || mLida_g > 1.6) { this.mensagem = { tipo: 'aviso', texto: 'Use de 0,4 a 1,6 g: pouco demais aumenta o erro relativo; muito demais demora a queimar.' }; return; }
    const m0 = Math.round(mLida_g * 1e4) / 1e4;
    const w = fracaoCuOPrevista(SIM.cu_por_citrato_verdadeiro, SIM.hidratacao_verdadeira);
    this.cadinho = { m0, pesagens: [m0], mFinal: m0 * w };
    this.mensagem = null;
  }
  get cadinhoConstante() { return !!this.cadinho && this.cadinho.pesagens.length >= 2 && cicloMassaConstante(this.cadinho.pesagens, SIM.tolerancia_massa_constante_g) !== -1; }
  calcinarCiclo() {
    const c = this.cadinho;
    if (!c) { this.mensagem = { tipo: 'erro', texto: 'Pese a amostra no cadinho antes de levar à mufla.' }; return; }
    if (this.cadinhoConstante) return;
    const k = c.pesagens.length;
    const seq = sequenciaSecagem(c.m0, c.mFinal, SIM.razao_calcinacao_por_ciclo, k);
    this.cadinho = { ...c, pesagens: [...c.pesagens, Math.round(seq[k] * 1e4) / 1e4] };
    this.mensagem = null;
  }
  /** Fecha o cadinho: a última massa (com a incerteza da balança) vira ponto da reta. */
  registrarCadinho() {
    const c = this.cadinho;
    if (!c) return;
    if (!this.cadinhoConstante) { this.mensagem = { tipo: 'erro', texto: 'Ainda não há massa constante: leve de novo à mufla, esfrie no dessecador e pese.' }; return; }
    const cuo = Math.round((c.pesagens[c.pesagens.length - 1] + normal(this.aleatorio) * SIM.incerteza_balanca_g) * 1e4) / 1e4;
    this.pontos = [...this.pontos, { amostra_g: c.m0, cuo_g: cuo }];
    this.cadinho = null;
    this.mensagem = { tipo: 'certo', texto: `Anotado: ${fmt(c.m0, 4)} g de amostra → ${fmt(cuo, 4)} g de CuO.` };
    this.conferir();
  }
  get gravimetria() { return this.pontos.length >= 3 ? gravimetriaPorReta(this.pontos) : null; }
  /** Fração mássica de Cu medida (pelo fator gravimétrico). */
  get wCuMedida(): number | null { const g = this.gravimetria; return g ? g.percentCu / 100 : null; }
  get erroCuPct() { const w = this.wCuMedida; if (w === null) return null; const r = fracaoCuPrevista(SIM.cu_por_citrato_verdadeiro, SIM.hidratacao_verdadeira); return (100 * Math.abs(w - r)) / r; }

  // ---------- fórmula e rendimento ----------
  get massaMolarProposta() { return massaMolarCitrato(this.nCu, this.xAgua); }
  conferirFormula() {
    const w = this.wCuMedida, f = this.fAguaMedida;
    if (w === null || f === null) { this.mensagem = { tipo: 'erro', texto: 'Faltam dados: meça a perda de água e calcine pelo menos 3 massas.' }; return; }
    const a = avaliarFormula(this.nCu, this.xAgua, w, f, SIM.tolerancia_formula);
    this.formulaOk = a.confere;
    this.mensagem = a.confere
      ? { tipo: 'certo', texto: `Confere: Cu previsto ${fmt(100 * fracaoCuPrevista(this.nCu, this.xAgua), 1)}% (medido ${fmt(100 * w, 1)}%); água prevista ${fmt(100 * fracaoAguaPrevista(this.nCu, this.xAgua), 1)}% (medida ${fmt(100 * f, 1)}%).` }
      : { tipo: 'erro', texto: `Não confere: Cu ${fmt(100 * a.desvioCu, 1)}% e água ${fmt(100 * a.desvioAgua, 1)}% de desvio. Ajuste n e x.` };
    this.conferir();
  }
  /** Limitante e teórico com a fórmula que o aluno confirmou. */
  get teoricoProposto() { return teoricoSintese({ ...ENTRADA, nCuPorCitrato: this.nCu, x: this.xAgua }); }
  get rendimentoPct() { return this.massaProduto === null || !this.formulaOk ? null : rendimento(this.massaProduto, this.teoricoProposto.teorico_g); }
  calcularRendimento() {
    if (!this.formulaOk || this.massaProduto === null) { this.mensagem = { tipo: 'erro', texto: 'Confirme a fórmula e pese o produto primeiro: o teórico depende da fórmula.' }; return; }
    this.rendimentoVisto = true;
    this.mensagem = { tipo: 'certo', texto: `Rendimento = ${fmt(this.massaProduto, 3)} g ÷ ${fmt(this.teoricoProposto.teorico_g, 3)} g = ${fmt(this.rendimentoPct!, 1)}% (limitante: ${this.teoricoProposto.limitante}).` };
    this.conferir();
  }

  // ---------- segurança e resíduos ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  destinar(id: string, tratamento: string) {
    this.residuos = { ...this.residuos, [id]: tratamento };
    this.mensagem = tratamento === TRATAMENTO_CERTO[id] ? null : { tipo: 'aviso', texto: 'Esse destino não serve: cobre é metal pesado (nunca na pia) e solvente orgânico não vai misturado a metais.' };
    this.conferir();
  }

  recomecar() {
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, passosFeitos: [], previsaoBaseOk: false,
      massaProduto: null, m0Agua: null, pesagens: [], cadinho: null, pontos: [], nCu: 2, xAgua: 0, formulaOk: false,
      rendimentoVisto: false, fichasLidas: false, residuos: {},
    });
  }

  private calcinarAteConstante(m: number) {
    this.iniciarCalcinacao(m);
    for (let k = 0; k < 20 && !this.cadinhoConstante; k++) this.calcinarCiclo();
    this.registrarCadinho();
  }
  // ---------- modo demonstração ----------
  roteiroDemonstracao(): (() => void)[] {
    const passos: (() => void)[] = ORDEM_SINTESE.map((id) => () => this.fazerPasso(id));
    passos.push(() => this.registrarPrevisaoBase(V_NAOH_mL));
    passos.push(() => this.pesarProduto());
    passos.push(() => this.iniciarSecagem(1.0));
    for (let k = 0; k < 8; k++) passos.push(() => this.aquecerCiclo());
    for (const m of [0.6, 0.8, 1.0, 1.2]) passos.push(() => this.calcinarAteConstante(m));
    passos.push(() => { this.nCu = SIM.cu_por_citrato_verdadeiro; this.xAgua = SIM.hidratacao_verdadeira; this.conferirFormula(); });
    passos.push(() => this.calcularRendimento());
    passos.push(() => this.lerFichas());
    for (const i of d.residuos.itens) passos.push(() => this.destinar(i.id, TRATAMENTO_CERTO[i.id]));
    return passos;
  }
}

