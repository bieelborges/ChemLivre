// ============================================================
// bancada.svelte.ts — o MOTOR da bancada 1 ([Co(acac)3] + UV-Vis).
// Guarda o estado do experimento, as etapas (com a condição para
// avançar), os modos (tutorial, sozinho, livre, demonstração) e as
// estrelas. A química vem dos modelos testados em src/lab/modelos/;
// os números, de src/data/ (sempre com fonte). A tela só lê daqui.
// ============================================================
import b from '../../data/lab/co-acac3-bancada.json';
import co from '../../data/co-acac3.json';
import { epsilonEm } from '../modelos/cor';
import { concentracaoPelaCurva, regressaoLinear, type Reta } from '../modelos/espectro';
import { geradorAleatorio, ler, type Leitura } from '../modelos/instrumento';
import { massaMolar, mols } from '../modelos/sintese';

export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export type Cubeta = { tipo: 'vazia' } | { tipo: 'branco' } | { tipo: 'padrao'; k: number } | { tipo: 'amostra' };

const pesos = b.massas_atomicas as unknown as Record<string, number>;
export const MM = {
  nitrato: massaMolar({ Co: 1, N: 2, O: 12, H: 12 }, pesos), // Co(NO3)2·6H2O
  intermediario: massaMolar({ Na: 3, Co: 1, C: 3, O: 12, H: 6 }, pesos), // Na3[Co(CO3)3]·3H2O
  produto: massaMolar({ Co: 1, C: 15, H: 21, O: 6 }, pesos), // [Co(acac)3]
};
const curva = co.curva_visivel_etanol.pontos;
const caminhoCm = co.escolha_bancada.caminho_cm;
const instr = {
  faixaNm: b.espectrofotometro.faixa_nm as [number, number],
  sT: b.espectrofotometro.ruido.sT,
  perdaReflexao: b.espectrofotometro.perda_por_reflexao.fracao,
};
/** Amostra do produto: massa dissolvida e volume do balão (escolha didática, não do artigo). */
export const AMOSTRA = { massa_mg: 25.0, volume_mL: 25.0 };

export interface Etapa {
  id: string;
  titulo: string;
  /** o que fazer (texto do tutorial) */
  instrucao: string;
  /** aparelho a destacar na cena */
  foco?: 'fichas' | 'calculadora' | 'baloes' | 'seletor' | 'bloqueador' | 'cubeta' | 'caderno';
}

export const ETAPAS: Etapa[] = [
  { id: 'seguranca', titulo: 'Segurança', instrucao: 'Abra a ficha de cada reagente (links oficiais do PubChem) e confirme que leu as FISPQs e vai usar óculos, jaleco, luvas e capela.', foco: 'fichas' },
  { id: 'mols', titulo: 'Quantidade de matéria', instrucao: 'O procedimento usa 29,1 g de Co(NO₃)₂·6H₂O. Calcule quantos mols são.', foco: 'calculadora' },
  { id: 'teorico', titulo: 'Rendimento teórico', instrucao: 'Com 3,6 g de Na₃[Co(CO₃)₃]·3H₂O (o limitante), calcule a massa teórica de [Co(acac)₃].', foco: 'calculadora' },
  { id: 'padroes', titulo: 'Padrões', instrucao: 'Prepare pelo menos 4 padrões em etanol. Escolha concentrações que deem A entre 0,1 e 1 (ε ≈ 126 L mol⁻¹ cm⁻¹ em 595 nm).', foco: 'baloes' },
  { id: 'lambda', titulo: 'Comprimento de onda', instrucao: 'Ajuste o seletor para o máximo da banda d–d: 595 nm.', foco: 'seletor' },
  { id: 'zero', titulo: 'Ajuste de 0% T', instrucao: 'Sem cubeta no aparelho, o bloqueador fica no feixe: ajuste o 0% T.', foco: 'bloqueador' },
  { id: 'branco', titulo: 'Branco (100% T)', instrucao: 'Coloque a cubeta só com etanol e ajuste 100% T. Isso compensa a perda por reflexão da cubeta.', foco: 'cubeta' },
  { id: 'medir', titulo: 'Medir os padrões', instrucao: 'Coloque cada padrão na cubeta e registre a absorbância no caderno.', foco: 'cubeta' },
  { id: 'amostra', titulo: 'Medir o produto', instrucao: `Dissolva ${AMOSTRA.massa_mg} mg do produto em ${AMOSTRA.volume_mL} mL de etanol, meça e calcule a concentração pela curva.`, foco: 'cubeta' },
];

export class Bancada {
  modo = $state<Modo>('tutorial');
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<{ tipo: 'erro' | 'aviso' | 'certo'; texto: string } | null>(null);

  // pré-laboratório e síntese
  segurancaOk = $state(false);
  respMols = $state('');
  respTeorico = $state('');
  molsOk = $state(false);
  teoricoOk = $state(false);

  // espectrofotometria
  padroes = $state<number[]>([]); // mmol/L preparados
  lambdaNm = $state(500);
  zeroFeito = $state(false);
  brancoFeito = $state(false);
  cubeta = $state<Cubeta>({ tipo: 'vazia' });
  medicoes = $state<{ c_mmol: number; A: number }[]>([]);
  leituraAmostra = $state<number | null>(null);
  ultimaLeitura = $state<Leitura | null>(null);

  private aleatorio: () => number;

  constructor(semente = 2026) {
    this.aleatorio = geradorAleatorio(semente);
  }

  // ---------- etapas ----------
  get atual(): Etapa {
    return ETAPAS[Math.min(this.etapa, ETAPAS.length - 1)];
  }
  get concluido() {
    return this.etapa >= ETAPAS.length;
  }
  /** A condição de cada etapa, lida do estado (o passo só avança quando é cumprida). */
  cumprida(id: string): boolean {
    switch (id) {
      case 'seguranca': return this.segurancaOk;
      case 'mols': return this.molsOk;
      case 'teorico': return this.teoricoOk;
      case 'padroes': return this.padroes.length >= 4;
      case 'lambda': return this.lambdaNm === 595;
      case 'zero': return this.zeroFeito;
      case 'branco': return this.brancoFeito;
      case 'medir': return this.padroes.length >= 4 && this.medicoes.length >= this.padroes.length;
      case 'amostra': return this.leituraAmostra !== null;
      default: return false;
    }
  }
  /** Avança automaticamente enquanto as etapas estiverem cumpridas (nos modos guiados). */
  conferir() {
    if (this.modo === 'livre') return;
    while (!this.concluido && this.cumprida(this.atual.id)) {
      this.etapa++;
      this.ajudaVisivel = false;
    }
  }
  pedirAjuda() {
    this.ajudas++;
    this.ajudaVisivel = true;
  }
  /** ★★★ sem ajuda, ★★ com até 2 ajudas, ★ com mais (docs/arquivo/LABORATORIO.md, seção 9). */
  get estrelas() {
    return this.ajudas === 0 ? 3 : this.ajudas <= 2 ? 2 : 1;
  }
  trocarModo(m: Modo) {
    this.modo = m;
    this.ajudaVisivel = m === 'tutorial';
  }

  // ---------- pré-laboratório ----------
  confirmarSeguranca() {
    this.segurancaOk = true;
    this.mensagem = null;
    this.conferir();
  }
  conferirMols() {
    const certo = mols(29.1, MM.nitrato);
    const v = Number(String(this.respMols).replace(',', '.'));
    this.molsOk = Math.abs(v - certo) <= 0.002;
    this.mensagem = this.molsOk
      ? { tipo: 'certo', texto: `Certo: M(Co(NO₃)₂·6H₂O) = ${MM.nitrato.toFixed(2).replace('.', ',')} g/mol, e 29,1 g são ${certo.toFixed(3).replace('.', ',')} mol, como no artigo (0,10 mol).` }
      : { tipo: 'erro', texto: 'Divida a massa pela massa molar do sal hidratado (conte as 6 águas de hidratação).' };
    this.conferir();
  }
  conferirTeorico() {
    const certo = mols(3.6, MM.intermediario) * MM.produto;
    const v = Number(String(this.respTeorico).replace(',', '.'));
    this.teoricoOk = Math.abs(v - certo) <= 0.05;
    this.mensagem = this.teoricoOk
      ? { tipo: 'certo', texto: `Certo: ${certo.toFixed(2).replace('.', ',')} g. No artigo, Bauer e Drinkard obtiveram 3,4 g (95%).` }
      : { tipo: 'erro', texto: 'Proporção 1:1 entre o complexo de partida e o produto: n(produto) = n(intermediário); depois multiplique pela massa molar do [Co(acac)₃].' };
    this.conferir();
  }

  // ---------- espectrofotometria ----------
  /** Absorbância verdadeira (sem ruído) de uma solução c (mmol/L) no λ atual. */
  aVerdadeira(c_mmol: number) {
    return epsilonEm(this.lambdaNm, curva) * caminhoCm * (c_mmol / 1000);
  }
  prepararPadrao(c_mmol: number) {
    if (!(c_mmol > 0) || this.padroes.includes(c_mmol)) return;
    this.padroes = [...this.padroes, c_mmol].sort((x, y) => x - y);
    const a = epsilonEm(595, curva) * caminhoCm * (c_mmol / 1000);
    this.mensagem =
      a < 0.1 || a > 1
        ? { tipo: 'aviso', texto: `Esse padrão dá A ≈ ${a.toFixed(2).replace('.', ',')} em 595 nm, fora de 0,1–1: a precisão piora (Skoog, Tabela 13-4).` }
        : null;
    this.conferir();
  }
  ajustarLambda(l: number) {
    this.lambdaNm = l;
    // trocar o λ desfaz os ajustes: 0% T e 100% T valem para um λ
    this.zeroFeito = false;
    this.brancoFeito = false;
    this.conferir();
  }
  colocar(c: Cubeta) {
    this.cubeta = c;
  }
  fazerZero() {
    if (this.cubeta.tipo !== 'vazia') {
      this.mensagem = { tipo: 'erro', texto: 'O 0% T se faz sem cubeta: ao retirá-la, o bloqueador cai no feixe.' };
      return;
    }
    this.zeroFeito = true;
    this.mensagem = null;
    this.conferir();
  }
  fazerBranco() {
    if (this.cubeta.tipo !== 'branco') {
      this.mensagem = { tipo: 'erro', texto: 'O 100% T se faz com o branco: a cubeta só com o solvente (etanol).' };
      return;
    }
    if (!this.zeroFeito) {
      this.mensagem = { tipo: 'erro', texto: 'Faça antes o 0% T.' };
      return;
    }
    this.brancoFeito = true;
    this.mensagem = null;
    this.conferir();
  }
  /**
   * Leitura AO VIVO no mostrador (não anota no caderno): o aparelho real lê
   * o tempo todo. Sem cubeta, o bloqueador está no feixe: T = 0.
   */
  espiar() {
    const c = this.cubeta;
    if (c.tipo === 'vazia') {
      this.ultimaLeitura = this.zeroFeito ? { ok: true, T: 0, A: Infinity } : { ok: false, motivo: 'Ajuste o 0% T.' };
      return;
    }
    const cmm = c.tipo === 'padrao' ? this.padroes[c.k] : c.tipo === 'amostra' ? this.cAmostraVerdadeira : 0;
    this.ultimaLeitura = ler(this.aVerdadeira(cmm), { lambdaNm: this.lambdaNm, zeroFeito: this.zeroFeito, brancoFeito: this.brancoFeito }, instr, this.aleatorio);
  }
  /** Lê o que está na cubeta e registra no caderno. */
  medir() {
    const c = this.cubeta;
    if (c.tipo === 'vazia') {
      this.mensagem = { tipo: 'erro', texto: 'Coloque uma cubeta com solução no aparelho.' };
      return;
    }
    const cmm = c.tipo === 'padrao' ? this.padroes[c.k] : c.tipo === 'amostra' ? this.cAmostraVerdadeira : 0;
    const l = ler(this.aVerdadeira(cmm), { lambdaNm: this.lambdaNm, zeroFeito: this.zeroFeito, brancoFeito: this.brancoFeito }, instr, this.aleatorio);
    this.ultimaLeitura = l;
    if (!l.ok) {
      this.mensagem = { tipo: 'erro', texto: l.motivo };
      return;
    }
    this.mensagem = this.brancoFeito ? null : { tipo: 'aviso', texto: 'Sem o branco, a perda por reflexão da cubeta entra na leitura (Skoog: ≈ 8,5%).' };
    if (c.tipo === 'padrao') {
      this.medicoes = [...this.medicoes.filter((m) => m.c_mmol !== cmm), { c_mmol: cmm, A: l.A }].sort((x, y) => x.c_mmol - y.c_mmol);
    } else if (c.tipo === 'amostra') {
      this.leituraAmostra = l.A;
    }
    this.conferir();
  }
  get reta(): Reta | null {
    return this.medicoes.length >= 2 ? regressaoLinear(this.medicoes.map((m) => ({ x: m.c_mmol / 1000, y: m.A }))) : null;
  }
  /** Concentração verdadeira da amostra do produto (mmol/L) = massa / M / V. */
  get cAmostraVerdadeira() {
    return (AMOSTRA.massa_mg / 1000 / MM.produto / (AMOSTRA.volume_mL / 1000)) * 1000;
  }
  /** Concentração calculada pelo aluno, pela curva (mmol/L). */
  get cAmostraMedida(): number | null {
    return this.reta && this.leituraAmostra !== null ? concentracaoPelaCurva(this.leituraAmostra, this.reta) * 1000 : null;
  }

  recomecar() {
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, segurancaOk: false, respMols: '', respTeorico: '',
      molsOk: false, teoricoOk: false, padroes: [], lambdaNm: 500, zeroFeito: false, brancoFeito: false, cubeta: { tipo: 'vazia' },
      medicoes: [], leituraAmostra: null, ultimaLeitura: null,
    });
  }

  // ---------- modo demonstração: a bancada se executa sozinha ----------
  /** Lista de ações da demonstração (cada uma é um passo de ~1,2 s). */
  roteiroDemonstracao(): (() => void)[] {
    const passos: (() => void)[] = [
      () => this.confirmarSeguranca(),
      () => { this.respMols = mols(29.1, MM.nitrato).toFixed(3); this.conferirMols(); },
      () => { this.respTeorico = (mols(3.6, MM.intermediario) * MM.produto).toFixed(2); this.conferirTeorico(); },
      ...[1, 2, 4, 6, 7].map((c) => () => this.prepararPadrao(c)),
      () => this.ajustarLambda(595),
      () => { this.colocar({ tipo: 'vazia' }); this.fazerZero(); },
      () => { this.colocar({ tipo: 'branco' }); this.fazerBranco(); },
    ];
    for (let k = 0; k < 5; k++) passos.push(() => { this.colocar({ tipo: 'padrao', k }); this.medir(); });
    passos.push(() => { this.colocar({ tipo: 'amostra' }); this.medir(); });
    return passos;
  }
}
