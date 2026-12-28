// ============================================================
// cinetica-arrhenius.svelte.ts — o MOTOR do relógio iodeto–persulfato: preparar os dois béqueres, igualar a temperatura
// no banho, verter, parar o cronômetro no azul, achar as ordens e puxar a reta de Arrhenius.
// Química em src/lab/modelos/cineticaArrhenius.ts; números em src/data/lab/cinetica-arrhenius.json.
// ============================================================
import d from '../../data/lab/cinetica-arrhenius.json';
import { fmt } from '../formato';
import { geradorAleatorio } from '../modelos/instrumento';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { PADRAO, concentracoes, energia, entropia, kDaCorrida, ordem, pontoArrhenius, pontoEyring, regressao, tempoAteAzul, velocidade, type Mistura } from '../modelos/cineticaArrhenius';

export const SIM = d.simulacao;
export type Reagente = 'I' | 'S';
export type Sinal = 'positivo' | 'zero' | 'negativo';
export type Defeito = 'frio' | 'agua';
export interface Corrida { mist: Mistura; T: number; Treal: number; dt: number; defeito: Defeito | null }
/** solução que está nos béqueres do banho */
export interface NoBanho { mist: Mistura; tio: boolean }
export const FATORES = [
  { id: 1.4, nome: '1,4 vez menor' },
  { id: 2, nome: 'a metade' },
  { id: 4, nome: 'um quarto' },
];

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. O persulfato sólido é oxidante e pode causar alergia.' },
  { id: 'padrao', titulo: 'Primeira corrida', instrucao: 'Prepare a mistura padrão, espere as soluções chegarem à temperatura do banho, verta A em B e pare o cronômetro quando ficar azul.' },
  { id: 'ordem-i', titulo: 'Dobrar o iodeto', instrucao: 'Na mesma temperatura, leve o KI de 5 para 10 mL. O sal que sai mantém a força iônica igual. Depois, diga a ordem.' },
  { id: 'ordem-s', titulo: 'Dobrar o persulfato', instrucao: 'Volte o KI a 5 mL e leve o persulfato a 10 mL. O tempo diz a ordem.' },
  { id: 'temperaturas', titulo: 'Mudar a temperatura', instrucao: 'Com a mistura padrão, corra em cinco temperaturas, de 15 a 45 °C. Antes, preveja quanto o tempo muda com 10 °C a mais.' },
  { id: 'reta', titulo: 'Reta de Arrhenius', instrucao: 'Leve as duas pontas da reta até ela passar pelos cinco pontos. A inclinação dá a energia de ativação.' },
  { id: 'eyring', titulo: 'Reta de Eyring', instrucao: 'Os mesmos pontos, com ln(k/T) no eixo. A inclinação dá a entalpia; a altura da reta dá a entropia.' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'Goteje tiossulfato no azul até ele sumir. Depois, leve o béquer à bombona de aquosos.' },
];
export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Ácidos/bases aquosos' },
  { id: 'organico', nome: 'Orgânico não halogenado' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const NOMES_ERROS: Record<string, string> = {
  frio: 'soluções vertidas antes de chegar à temperatura do banho',
  agua: 'mistura completada com água (força iônica diferente)',
  semTio: 'corrida sem tiossulfato (azul na hora, nada para medir)',
  antes: 'cronômetro parado antes do azul',
  perdeu: 'azul que passou sem ninguém parar o cronômetro',
  azul: 'resíduo ainda azul levado ao descarte',
  pia: 'resíduo na pia',
};
export const ehPadrao = (m: Mistura) => m.vI === PADRAO.vI && m.vS === PADRAO.vS;
const mesma = (a: Mistura, b: Mistura) => a.vI === b.vI && a.vS === b.vS && a.enche === b.enche;

export class BancadaArrhenius extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  receita = $state<Mistura>({ ...PADRAO });
  comTio = $state(true);
  noBanho = $state<NoBanho | null>(null);
  /** A já foi vertido em B */
  vertido = $state(false);
  azul = $state(false);
  Tbanho = $state(SIM.T_sala_C);
  Tsol = $state(SIM.T_sala_C);
  corrida = $state<{ dt: number; t: number; Treal: number } | null>(null);
  corridas = $state<Corrida[]>([]);
  ordens = $state<Record<Reagente, number | null>>({ I: null, S: null });
  previsao = $state<number | null>(null);
  /** altura da reta de Arrhenius nas duas pontas do gráfico */
  reta = $state<{ a: number; b: number }>({ a: -6, b: -6 });
  retaFeita = $state(false);
  sinal = $state<Sinal | null>(null);
  /** mL de mistura azul no béquer de resíduo, e quanto do azul já sumiu */
  residuo = $state(0);
  tratado = $state(0);
  recolhido = $state(false);
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) { super(); this.aleatorio = geradorAleatorio(semente); }

  // ---------- estado derivado ----------
  get equilibrado() { return Math.abs(this.Tbanho - this.Tsol) < SIM.dif_T_max_C; }
  /** primeira corrida padrão que vale; a temperatura dela serve às ordens */
  get base(): Corrida | null { return this.corridas.find((c) => ehPadrao(c.mist) && !c.defeito) ?? null; }
  par(r: Reagente): Corrida | null {
    const b = this.base, v = 2 * SIM.V_padrao_mL;
    return b ? (this.corridas.find((c) => c.T === b.T && c.defeito !== 'frio' && (r === 'I' ? c.mist.vI === v && c.mist.vS === PADRAO.vS : c.mist.vS === v && c.mist.vI === PADRAO.vI)) ?? null) : null;
  }
  /** quantas vezes a velocidade cresceu ao dobrar o reagente */
  razao(r: Reagente): number | null { const p = this.par(r); return p ? this.base!.dt / p.dt : null; }
  ordemMedida(r: Reagente): number | null {
    const p = this.par(r), b = this.base;
    return p ? ordem(1, velocidade(b!.mist, b!.dt), 2, velocidade(p.mist, p.dt)) : null;
  }
  /** corridas padrão que valem para a reta, da mais fria para a mais quente */
  get varredura(): Corrida[] { return this.corridas.filter((c) => ehPadrao(c.mist) && !c.defeito).sort((a, b) => a.T - b.T); }
  get suficiente() { const v = this.varredura; return v.length >= SIM.n_temperaturas && v.at(-1)!.T - v[0].T >= SIM.faixa_minima_C; }
  get proximaT(): number | null {
    return SIM.T_pedidas_C.find((T) => !this.varredura.some((c) => Math.abs(c.T - T) < 3)) ?? (this.suficiente ? null : SIM.T_pedidas_C.find((T) => !this.varredura.some((c) => c.T === T)) ?? null);
  }
  get ajuste() { return regressao(this.varredura.map((c) => pontoArrhenius(c.T, kDaCorrida(c.mist, c.dt)))); }
  get ajusteEyring() { return regressao(this.varredura.map((c) => pontoEyring(c.T, kDaCorrida(c.mist, c.dt)))); }
  get resultado(): { Ea: number; lnA: number; r2: number; dH: number; dS: number } | null {
    if (!this.retaFeita) return null;
    const a = this.ajuste, e = this.ajusteEyring;
    return { Ea: energia(a.b), lnA: a.a, r2: a.r2, dH: energia(e.b), dS: entropia(e.a) };
  }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'padrao': return !!this.base;
      case 'ordem-i': return this.ordens.I !== null;
      case 'ordem-s': return this.ordens.S !== null;
      case 'temperaturas': return this.suficiente;
      case 'reta': return this.retaFeita;
      case 'eyring': return this.sinal !== null;
      case 'residuos': return this.recolhido;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private livre(): boolean {
    if (this.corrida) return false;
    if (!this.fichasLidas) { this.avisar('erro', 'Antes, leia as fichas e ponha óculos, jaleco e luvas.'); return false; }
    return true;
  }

  // ---------- receita e banho ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  dosar(r: Reagente, v: number) {
    if (this.corrida) return;
    const V = SIM.V_opcoes_mL.reduce((m, x) => (Math.abs(x - v) < Math.abs(m - v) ? x : m));
    this.receita = r === 'I' ? { ...this.receita, vI: V } : { ...this.receita, vS: V };
  }
  completar(com: Mistura['enche']) { if (!this.corrida) this.receita = { ...this.receita, enche: com }; }
  usarTio(sim: boolean) { if (!this.corrida) this.comTio = sim; }
  /** a receita escolhida já está nos béqueres, sem verter */
  get pronto() { return !!this.noBanho && !this.vertido && mesma(this.noBanho.mist, this.receita) && this.noBanho.tio === this.comTio; }
  preparar(): boolean {
    if (!this.livre()) return false;
    if (this.pronto) { this.avisar('aviso', 'Os dois béqueres já têm esta mistura.'); return false; }
    this.recolherB();
    this.noBanho = { mist: { ...this.receita }, tio: this.comTio };
    this.recolhido = false;
    this.Tsol = SIM.T_sala_C;
    this.mensagem = this.receita.enche === 'agua' ? { tipo: 'aviso', texto: 'Completado com água: há menos íons em volta. Isso também muda a velocidade.' }
      : !this.comTio ? { tipo: 'aviso', texto: 'Sem tiossulfato, nada segura o iodo.' } : null;
    return true;
  }
  /** o que estava no béquer B vai para o béquer de resíduo */
  private recolherB() {
    if (this.vertido) { this.residuo += SIM.V_total_mL; this.tratado = 0; }
    this.noBanho = null; this.vertido = false; this.azul = false;
  }
  ajustarT(T: number) {
    if (this.corrida) return;
    this.Tbanho = Math.min(SIM.T_max_C, Math.max(SIM.T_min_C, Math.round(T)));
  }
  /** as soluções seguem o banho */
  aquecer(dt: number) {
    if (!this.noBanho || this.corrida || this.Tsol === this.Tbanho) return;
    this.Tsol += (this.Tbanho - this.Tsol) * (1 - Math.exp(-dt / SIM.tau_s));
    if (Math.abs(this.Tbanho - this.Tsol) < 0.02) this.Tsol = this.Tbanho;
  }
  prever(f: number) {
    this.previsao = f;
    this.avisar('aviso', 'Previsão guardada. Compare com o tempo que você vai medir.');
  }
  get faltaPrever() { return !!this.base && this.ordens.S !== null && this.previsao === null; }

  // ---------- corrida ----------
  motivoSemVerter(): string | null {
    if (this.corrida) return 'O relógio já está correndo.';
    if (!this.fichasLidas) return 'Antes, leia as fichas e ponha óculos, jaleco e luvas.';
    if (!this.noBanho || this.vertido) return 'Prepare antes os dois béqueres.';
    if (this.faltaPrever && this.Tbanho !== this.base!.T) return 'Antes, preveja: com 10 °C a mais, o tempo cai quanto?';
    return null;
  }
  /** verte A em B; o cronômetro dispara junto */
  verter(): boolean {
    const motivo = this.motivoSemVerter();
    if (motivo) { this.avisar('erro', motivo); return false; }
    this.vertido = true;
    if (!this.noBanho!.tio) {
      this.azul = true;
      this.erro('semTio');
      this.avisar('erro', 'Azul na hora. Sem tiossulfato não há espera, e sem espera não há tempo para medir.');
      return true;
    }
    if (!this.equilibrado) this.erro('frio');
    const dt = tempoAteAzul(this.noBanho!.mist, this.Tsol) * (1 + SIM.ruido_tempo * (2 * this.aleatorio() - 1));
    this.corrida = { dt, t: 0, Treal: this.Tsol };
    this.mensagem = null;
    return true;
  }
  /** segundos de bancada mostrados no cronômetro */
  avancar(t: number) {
    const c = this.corrida;
    if (!c) return;
    c.t = Math.max(c.t, t);
    if (c.t >= c.dt) this.azul = true;
  }
  /** o azul passou e ninguém parou o relógio */
  perder() {
    if (!this.corrida) return;
    this.corrida = null;
    this.erro('perdeu');
    this.avisar('erro', 'O azul passou e o relógio continuou. Prepare a mesma mistura e pare assim que a cor mudar.');
  }
  parar(): boolean {
    const c = this.corrida, n = this.noBanho;
    if (!c || !n) return false;
    this.corrida = null;
    if (!this.azul) {
      this.azul = true;
      this.erro('antes');
      this.avisar('erro', 'Ainda estava incolor: esse tempo não diz nada. Prepare de novo e espere o azul.');
      return false;
    }
    // atraso da mão: em segundos de verdade, por isso pesa mais nas corridas curtas
    const [m0, m1] = SIM.atraso_mao_s, T = this.Tbanho;
    const dt = Math.round((c.dt + m0 + (m1 - m0) * this.aleatorio()) * 10) / 10;
    const defeito: Defeito | null = n.mist.enche === 'agua' ? 'agua' : Math.abs(T - c.Treal) >= SIM.dif_T_max_C ? 'frio' : null;
    if (defeito === 'agua') this.erro('agua');
    const antes = this.base;
    this.corridas = [...this.corridas.filter((x) => !(x.T === T && x.mist.vI === n.mist.vI && x.mist.vS === n.mist.vS)), { mist: n.mist, T, Treal: c.Treal, dt, defeito }];
    this.relatar(this.corridas.at(-1)!, antes);
    this.conferir();
    return true;
  }
  private relatar(c: Corrida, antes: Corrida | null) {
    const s = `${fmt(c.dt, 1)} s`;
    if (c.defeito === 'frio') { this.avisar('erro', `${s}, mas a solução estava a ${fmt(c.Treal, 1)} °C, e não a ${c.T}. O ponto cai fora da reta: repita esperando o termômetro.`); return; }
    if (c.defeito === 'agua') { this.avisar('erro', `${s}. Com água no lugar do sal, os ânions se repelem mais e a reação fica mais lenta. Repita completando com sal.`); return; }
    if (!antes) { this.avisar('certo', `Azul em ${s}. É o tempo de gastar todo o tiossulfato a ${c.T} °C.`); return; }
    if (!ehPadrao(c.mist)) { this.avisar('certo', `${s}, contra ${fmt(antes.dt, 1)} s da mistura padrão.${this.par('I') === c || this.par('S') === c ? ' Que ordem é essa?' : ''}`); return; }
    const f = c.T > antes.T ? antes.dt / c.dt : c.dt / antes.dt, por10 = f ** (10 / Math.max(1, Math.abs(c.T - antes.T)));
    this.avisar('certo', c.T === antes.T ? `${s}.` : `${s} a ${c.T} °C. Cada 10 °C ${this.previsao === 2 ? 'muda mesmo o tempo' : 'muda o tempo'} por um fator perto de ${fmt(por10, 1)}.`);
    this.iniciarReta();
  }
  dizerOrdem(r: Reagente, n: number) {
    const x = this.razao(r), p = this.par(r);
    if (x === null || this.ordens[r] !== null) return;
    if (p!.defeito) { this.avisar('aviso', `Com água, a conta dá ordem ${fmt(this.ordemMedida(r)!, 1)}, que não é inteira: a força iônica mudou junto. Repita completando com sal.`); return; }
    if (n !== 1) { this.avisar('aviso', n === 0 ? 'Se a ordem fosse 0, o tempo não teria mudado.' : `Se a ordem fosse 2, a velocidade subiria 4 vezes. Ela subiu ${fmt(x, 1)}.`); return; }
    this.ordens = { ...this.ordens, [r]: 1 };
    this.avisar('certo', `Ordem 1: o dobro de ${r === 'I' ? 'iodeto' : 'persulfato'}, ${fmt(x, 2)} vezes a velocidade.`);
    this.conferir();
  }

  // ---------- retas ----------
  /** faixa do eixo x (1000/T) onde ficam as duas alças */
  readonly X: [number, number] = [3.1, 3.52];
  private iniciarReta() {
    if (this.retaFeita || !this.varredura.length) return;
    const y = this.varredura.map((c) => pontoArrhenius(c.T, kDaCorrida(c.mist, c.dt)).y), m = y.reduce((s, v) => s + v, 0) / y.length;
    this.reta = { a: m, b: m };
  }
  moverPonta(q: 'a' | 'b', y: number) { if (!this.retaFeita) this.reta = { ...this.reta, [q]: Math.min(-3, Math.max(-9, Math.round(y * 50) / 50)) }; }
  fecharReta() {
    if (this.retaFeita) return;
    if (!this.suficiente) { this.avisar('aviso', 'Faltam temperaturas: são cinco, de 15 a 45 °C.'); return; }
    const f = this.ajuste, [x0, x1] = this.X, b = (this.reta.b - this.reta.a) / (x1 - x0), v = this.varredura;
    const xm = v.reduce((s, c) => s + pontoArrhenius(c.T, 1).x, 0) / v.length, meio = this.reta.a + b * (xm - x0) - (f.a + f.b * xm);
    if (b >= 0) { this.avisar('aviso', 'Mais à direita é mais frio, e mais frio é mais lento: a reta desce.'); return; }
    if (Math.abs(b / f.b - 1) > SIM.tolerancia_reta) { this.avisar('aviso', Math.abs(b) < Math.abs(f.b) ? 'Está deitada demais para os pontos.' : 'Está em pé demais para os pontos.'); return; }
    if (Math.abs(meio) > SIM.tolerancia_altura) { this.avisar('aviso', `A inclinação está boa. Agora ${meio > 0 ? 'desça' : 'suba'} a reta inteira um pouco.`); return; }
    this.retaFeita = true;
    this.reta = { a: f.a + f.b * x0, b: f.a + f.b * x1 };
    this.avisar('certo', `A sua reta daria ${fmt(energia(b), 0)} kJ/mol. O ajuste por mínimos quadrados dá ${fmt(energia(f.b), 1)}; a literatura, ${fmt(d.literatura.Ea.valor_kJ_mol, 1)}.`);
    this.conferir();
  }
  dizerSinal(s: Sinal) {
    const r = this.resultado;
    if (!r || this.sinal) return;
    if (s !== 'negativo') { this.avisar('aviso', s === 'positivo' ? 'Positivo pediria que algo se soltasse no topo da barreira. Aqui dois ânions viram um só.' : 'Zero pediria a mesma ordem antes e depois. Duas espécies viram uma só.'); return; }
    this.sinal = s;
    this.avisar('certo', `Isso: ${fmt(r.dS, 0)} J/(mol·K). Dois ânions se juntam, e a carga maior prende mais água em volta.`);
    this.conferir();
  }

  // ---------- resíduo ----------
  gotejar(): boolean {
    if (this.corrida) return false;
    if (!this.cumprida('eyring') && this.modo !== 'livre') { this.avisar('aviso', 'Termine antes as corridas e os gráficos.'); return false; }
    this.recolherB();
    if (!this.residuo) { this.avisar('aviso', 'Não há mistura azul para tratar.'); return false; }
    this.tratado = Math.min(1, Math.round((this.tratado + 0.25) * 100) / 100);
    this.avisar(this.tratado < 1 ? 'aviso' : 'certo', this.tratado < 1 ? 'O azul enfraquece onde a gota cai. Continue.' : 'Incolor: todo o iodo voltou a iodeto.');
    return true;
  }
  esvaziar(destino: string): boolean {
    if (this.corrida || !this.residuo) return false;
    if (destino === 'pia') { this.erro('pia'); this.avisar('erro', 'Na pia, não: ainda há iodeto e persulfato aí.'); return false; }
    if (destino !== 'aquoso') { this.avisar('erro', 'É tudo água e sal: use a bombona de aquosos.'); return false; }
    if (this.tratado < 1) { this.erro('azul'); this.avisar('erro', 'Ainda está azul. Goteje tiossulfato até a cor sumir.'); return false; }
    this.residuo = 0; this.tratado = 0; this.recolhido = true;
    this.avisar('certo', 'Recolhido, com a bombona fechada.');
    this.conferir();
    return true;
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, receita: { ...PADRAO }, comTio: true, noBanho: null, vertido: false, azul: false,
      Tbanho: SIM.T_sala_C, Tsol: SIM.T_sala_C, corrida: null, corridas: [], ordens: { I: null, S: null }, previsao: null, reta: { a: -6, b: -6 }, retaFeita: false, sinal: null,
      residuo: 0, tratado: 0, recolhido: false, erros: [],
    });
  }

  // ---------- demonstração ----------
  /** uma corrida inteira, bem feita */
  private correr(m: Partial<Mistura>, T: number) {
    this.receita = { ...PADRAO, ...m };
    this.preparar();
    this.ajustarT(T);
    this.Tsol = this.Tbanho;
    if (this.verter()) { this.avancar(this.corrida!.dt); this.parar(); }
  }
  puxarReta() { const f = this.ajuste, [x0, x1] = this.X; this.moverPonta('a', f.a + f.b * x0); this.moverPonta('b', f.a + f.b * x1); this.fecharReta(); }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const T0 = SIM.T_pedidas_C[0];
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'preparar', executar: () => { this.preparar(); } },
      { id: 'padrao', executar: () => { if (this.verter()) { this.avancar(this.corrida!.dt); this.parar(); } } },
      { id: 'ordem-i', executar: () => { this.correr({ vI: 10 }, T0); this.dizerOrdem('I', 1); } },
      { id: 'ordem-s', executar: () => { this.correr({ vS: 10 }, T0); this.dizerOrdem('S', 1); } },
      { id: 'frio', executar: () => { this.prever(2); this.correr({}, SIM.T_pedidas_C[1]); } },
      { id: 'quente', executar: () => SIM.T_pedidas_C.slice(2).forEach((T) => this.correr({}, T)) },
      { id: 'reta', executar: () => this.puxarReta() },
      { id: 'eyring', executar: () => this.dizerSinal('negativo') },
      { id: 'tratar', executar: () => { for (let i = 0; i < 4; i++) this.gotejar(); } },
      { id: 'residuos', executar: () => { this.esvaziar('aquoso'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
export { concentracoes, kDaCorrida, velocidade };
