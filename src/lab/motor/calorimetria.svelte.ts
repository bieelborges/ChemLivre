// ============================================================
// calorimetria.svelte.ts — o MOTOR da bancada de calorimetria: medir a constante do copo com água, misturar ácido
// e base, levar a reta de resfriamento até a mistura e fechar a conta do calor por mol.
// Química em src/lab/modelos/calorimetria.ts; números em src/data/lab/calorimetria-neutralizacao.json.
// ============================================================
import d from '../../data/lab/calorimetria-neutralizacao.json';
import { fmt } from '../formato';
import { geradorAleatorio } from '../modelos/instrumento';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { DH_NEUTRO, MOL_ACIDO, MOL_BASE, base, constanteDoCopo, dhDoAcido, entalpia, naReta, registro, retaDepois, sortearCopo, tEspera, tMistura, type Acido, type PontoT } from '../modelos/calorimetria';

export const SIM = d.simulacao;
export type { Acido };
export type Tipo = 'agua' | Acido;
export type Meio = 'meio' | 'menos' | 'mais';
export type Troca = 'menor' | 'igual' | 'maior';
export interface Ensaio { tipo: Tipo; T2: number; tampa: boolean; curva: PontoT[]; marca: number; Tm: number | null }
export const ACIDOS: { id: Acido; nome: string; sal: string }[] = [
  { id: 'hcl', nome: 'HCl', sal: 'Cl⁻' },
  { id: 'hno3', nome: 'HNO₃', sal: 'NO₃⁻' },
  { id: 'hac', nome: 'ácido acético', sal: 'acetato' },
];
export const nomeDe = (t: Tipo) => (t === 'agua' ? 'água' : ACIDOS.find((a) => a.id === t)!.nome);

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. O NaOH 1 mol/L queima a pele e os olhos.' },
  { id: 'fria', titulo: 'Água fria no copo', instrucao: 'Ponha 50 mL de água da sala no copo de isopor. Primeiro medimos o próprio copo, sem reação.' },
  { id: 'quente', titulo: 'Aquecer outra porção', instrucao: 'Aqueça mais 50 mL de água até ficar de 15 a 20 °C acima da água do copo.' },
  { id: 'misturar', titulo: 'Misturar as águas', instrucao: 'Preveja a temperatura final, tampe o copo e despeje a água quente de uma vez.' },
  { id: 'constante', titulo: 'Voltar à mistura', instrucao: 'Arraste a reta de resfriamento até o instante da mistura. Ali está a temperatura sem a perda para a sala.' },
  { id: 'solucoes', titulo: 'Base e ácido', instrucao: 'Esvazie o copo, ponha 50 mL de NaOH nele e 50 mL de HCl no béquer. Espere as duas ficarem à mesma temperatura.' },
  { id: 'neutralizar', titulo: 'Neutralizar', instrucao: 'Com a tampa pronta, despeje o ácido de uma vez e siga a temperatura por cinco minutos.' },
  { id: 'salto', titulo: 'Ler o ΔT', instrucao: 'De novo, leve a reta até o instante da mistura.' },
  { id: 'conta', titulo: 'Fechar a conta', instrucao: 'Escolha o que recebeu calor e quantos mols reagiram. O ΔH aparece na hora.' },
  { id: 'repetir', titulo: 'Trocar o ácido', instrucao: 'Esvazie o copo na bombona e repita com HNO₃. Antes, preveja: o calor por mol muda?' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'Sobrou ácido na mistura, pH perto de 1,3: leve o copo à bombona de ácidos e bases.' },
];
export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Ácidos/bases aquosos' },
  { id: 'organico', nome: 'Orgânico não halogenado' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const NOMES_ERROS: Record<string, string> = {
  semTampa: 'copo sem tampa (o calor escapa e |ΔH| sai baixo)',
  temperaturas: 'soluções em temperaturas diferentes (o ΔT mistura calor da reação com calor que já estava lá)',
  semCopo: 'conta sem a constante do copo (|ΔH| sai baixo)',
  excesso: 'divisão pelos mols do reagente em excesso',
  pia: 'solução ácida direto na pia',
};

export class BancadaCalorimetria extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  /** o que está no copo antes da mistura */
  porcao = $state<'agua' | 'naoh' | null>(null);
  /** ensaio que está no copo, já misturado */
  noCopo = $state<Tipo | null>(null);
  /** o que está no béquer, pronto para despejar */
  noBequer = $state<Tipo | null>(null);
  tQuente = $state(SIM.T_sala_C);
  /** minutos que os ácidos já passaram na bancada */
  espera = $state(0);
  tampa = $state(false);
  previsaoMeio = $state<Meio | null>(null);
  previsaoAcido = $state<Troca | null>(null);
  ensaios = $state<Partial<Record<Tipo, Ensaio>>>({});
  ultimo = $state<Tipo | null>(null);
  corrida = $state<{ tipo: Tipo; visto: number } | null>(null);
  comAgua = $state(true);
  comCopo = $state(false);
  divisor = $state<'base' | 'acido' | null>(null);
  contaFeita = $state(false);
  recolhido = $state(false);
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  /** capacidade verdadeira do copo simulado; só aparece no caderno, no fim */
  readonly copoReal: number;
  constructor(semente = 2026) {
    super();
    this.aleatorio = geradorAleatorio(semente);
    this.copoReal = sortearCopo(this.aleatorio);
  }

  // ---------- estado derivado ----------
  get tAcido() { return tEspera(SIM.T_acido_C, SIM.T_sala_C, this.espera); }
  get tBequer(): number { return this.noBequer === 'agua' ? this.tQuente : this.noBequer ? this.tAcido : SIM.T_sala_C; }
  get emFoco(): Ensaio | null { return this.ultimo ? (this.ensaios[this.ultimo] ?? null) : null; }
  get curvaVisivel(): PontoT[] { const e = this.emFoco; return e ? (this.corrida ? e.curva.slice(0, this.corrida.visto) : e.curva) : []; }
  marcado(t: Tipo) { return this.ensaios[t]?.Tm != null; }
  get acidosMarcados() { return ACIDOS.map((a) => a.id).filter((a) => this.marcado(a)); }
  /** a conta é feita com o ácido que foi marcado primeiro */
  get acidoDaConta(): Acido | null { return this.acidosMarcados[0] ?? null; }
  /** ácido forte que ainda falta medir */
  get acidoDaVez(): Acido { return this.marcado('hcl') && !this.marcado('hno3') ? 'hno3' : this.marcado('hcl') ? 'hac' : 'hcl'; }
  dT(t: Tipo): number | null { const e = this.ensaios[t]; return e && e.Tm !== null ? e.Tm - base(e.curva) : null; }
  get C(): number | null { const e = this.ensaios.agua; return e && e.Tm !== null ? constanteDoCopo(base(e.curva), e.T2, e.Tm) : null; }
  dH(a: Acido, comCopo = true, mol = MOL_BASE): number | null {
    const dT = this.dT(a);
    return dT === null || (comCopo && this.C === null) ? null : entalpia(dT, comCopo ? this.C! : 0, mol);
  }
  /** resultado da conta como o aluno a montou agora */
  get dHMontado(): number | null {
    const a = this.acidoDaConta;
    return a && this.divisor && this.comAgua ? this.dH(a, this.comCopo, this.divisor === 'base' ? MOL_BASE : MOL_ACIDO) : null;
  }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'fria': return this.porcao === 'agua' || !!this.ensaios.agua;
      case 'quente': return !!this.ensaios.agua || (this.noBequer === 'agua' && this.quenteNaFaixa);
      case 'misturar': return !!this.ensaios.agua && !this.corrida;
      case 'constante': return this.marcado('agua');
      case 'solucoes': return this.algumAcido || (this.porcao === 'naoh' && !!this.noBequer && this.noBequer !== 'agua' && this.mesmaT);
      case 'neutralizar': return this.algumAcido && !this.corrida;
      case 'salto': return this.acidosMarcados.length > 0;
      case 'conta': return this.contaFeita;
      case 'repetir': return this.marcado('hcl') && this.marcado('hno3');
      case 'residuos': return this.recolhido;
      default: return false;
    }
  }
  private get algumAcido() { return ACIDOS.some((a) => this.ensaios[a.id]); }
  get quenteNaFaixa() { const x = this.tQuente - SIM.T_sala_C; return x >= SIM.dif_quente_min_C && x <= SIM.dif_quente_max_C; }
  get mesmaT() { return Math.abs(this.tAcido - SIM.T_sala_C) <= SIM.dif_solucoes_max_C; }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }

  // ---------- copo e béquer ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  /** 50 mL no copo */
  porNoCopo(o: 'agua' | 'naoh'): boolean {
    if (this.corrida) return false;
    if (!this.fichasLidas) { this.avisar('erro', 'Antes, leia as fichas e ponha óculos, jaleco e luvas.'); return false; }
    if (this.noCopo) { this.avisar('erro', 'O copo ainda tem a mistura anterior. Esvazie antes.'); return false; }
    if (this.porcao) { this.avisar('aviso', 'O copo já tem 50 mL.'); return false; }
    if (o === 'naoh' && !this.marcado('agua')) { this.avisar('aviso', 'Primeiro a constante do copo, só com água.'); return false; }
    this.porcao = o;
    if ((this.noBequer === 'agua') !== (o === 'agua')) this.noBequer = null;
    this.avisar('certo', o === 'agua' ? `50 mL de água a ${fmt(SIM.T_sala_C, 1)} °C no copo.` : `50 mL de NaOH 1,0 mol/L no copo: ${fmt(MOL_BASE, 4)} mol.`);
    this.conferir();
    return true;
  }
  /** 50 mL no béquer que vai ser despejado */
  porNoBequer(o: Tipo): boolean {
    if (this.corrida) return false;
    if (!this.fichasLidas) { this.avisar('erro', 'Antes, leia as fichas e ponha óculos, jaleco e luvas.'); return false; }
    if (o !== 'agua' && !this.marcado('agua')) { this.avisar('aviso', 'Primeiro a constante do copo, só com água.'); return false; }
    if (o !== 'agua' && this.noCopo) { this.avisar('aviso', 'Esvazie o copo antes de preparar a próxima mistura.'); return false; }
    this.noBequer = o;
    if (o === 'agua') this.tQuente = SIM.T_sala_C;
    else this.avisar('certo', `50 mL de ${nomeDe(o)} 1,1 mol/L no béquer: ${fmt(MOL_ACIDO, 4)} mol. O termômetro marca ${fmt(this.tAcido, 1)} °C.`);
    this.conferir();
    return true;
  }
  /** botão da chapa: a sonda dela leva a água à temperatura pedida */
  aquecer(T: number) {
    if (this.corrida || this.ensaios.agua) return;
    if (this.noBequer !== 'agua') { if (!this.porNoBequer('agua')) return; }
    this.tQuente = Math.min(SIM.T_quente_max_C, Math.max(SIM.T_quente_min_C, Math.round(T)));
    this.mensagem = this.quenteNaFaixa ? { tipo: 'certo', texto: `Água a ${this.tQuente} °C, ${this.tQuente - SIM.T_sala_C} °C acima da fria. Já serve.` } : null;
    this.conferir();
  }
  esperar(min: number) {
    if (min <= this.espera) return;
    this.espera = Math.min(SIM.espera_max_min, min);
    if (this.mesmaT) this.avisar('certo', `Ácido a ${fmt(this.tAcido, 1)} °C e base a ${fmt(SIM.T_sala_C, 1)} °C: a diferença não atrapalha mais.`);
    this.conferir();
  }
  trocarTampa(posta: boolean) {
    if (this.corrida) return;
    this.tampa = posta;
    this.avisar(posta ? 'certo' : 'aviso', posta ? 'Tampa pronta: ela fecha assim que o líquido cair.' : 'Sem tampa, o calor sai por cima do copo.');
  }

  // ---------- mistura ----------
  prever(p: Meio) { this.previsaoMeio = p; this.mensagem = null; }
  preverAcido(p: Troca) { this.previsaoAcido = p; this.mensagem = null; }
  /** falta a previsão desta mistura? */
  get faltaPrever(): 'meio' | 'acido' | null {
    if (!this.porcao || !this.noBequer) return null;
    if (this.noBequer === 'agua') return this.previsaoMeio ? null : 'meio';
    return this.contaFeita && !this.previsaoAcido ? 'acido' : null;
  }
  motivoSemMistura(): string | null {
    if (this.corrida) return 'Espere o registro terminar.';
    if (this.noCopo) return 'O copo já tem uma mistura. Esvazie antes.';
    if (!this.porcao) return 'O copo está vazio.';
    if (!this.noBequer) return 'O béquer está vazio.';
    if (this.noBequer === 'agua' && !this.quenteNaFaixa) return `Deixe a água do béquer de ${SIM.dif_quente_min_C} a ${SIM.dif_quente_max_C} °C mais quente que a do copo.`;
    if (this.algumAcido && !this.contaFeita) return 'Feche antes a conta da neutralização que você já fez.';
    if (this.faltaPrever) return this.faltaPrever === 'meio' ? 'Antes, preveja a temperatura final.' : 'Antes, preveja: o calor por mol muda com outro ácido?';
    return null;
  }
  misturar(): boolean {
    const motivo = this.motivoSemMistura();
    if (motivo) { this.avisar('erro', motivo); return false; }
    const tipo = this.noBequer!, T1 = SIM.T_sala_C, T2 = this.tBequer;
    const calor = tipo === 'agua' ? 0 : -dhDoAcido(tipo) * 1000 * MOL_BASE;
    const curva = registro({ Ti: T1, Tm: tMistura(T1, T2, this.copoReal, calor), tampa: this.tampa, Tsala: SIM.T_sala_C }, this.aleatorio);
    this.ensaios = { ...this.ensaios, [tipo]: { tipo, T2, tampa: this.tampa, curva, marca: SIM.marca_inicial_s, Tm: null } };
    this.ultimo = tipo;
    this.corrida = { tipo, visto: 1 };
    this.noCopo = tipo;
    this.porcao = this.noBequer = null;
    this.recolhido = false;
    this.mensagem = null;
    if (!this.tampa) this.erro('semTampa');
    if (tipo !== 'agua' && Math.abs(T2 - T1) > SIM.dif_solucoes_max_C) this.erro('temperaturas');
    return true;
  }
  /** mostra a fração `f` (0 a 1) do registro; em 1 ele termina */
  avancar(f: number) {
    const r = this.corrida, e = this.emFoco;
    if (!r || !e) return;
    r.visto = Math.max(r.visto, Math.min(e.curva.length, Math.ceil(f * e.curva.length)));
    if (f < 1) return;
    this.corrida = null;
    const frio = e.tipo !== 'agua' && Math.abs(e.T2 - SIM.T_sala_C) > SIM.dif_solucoes_max_C;
    if (!e.tampa) this.avisar('erro', 'Sem a tampa, a temperatura despenca, e nem a reta recupera tudo. Esvazie e refaça com a tampa.');
    else if (frio) this.avisar('erro', `O ácido entrou a ${fmt(e.T2, 1)} °C e a base estava a ${fmt(SIM.T_sala_C, 1)} °C. Parte do salto não veio da reação: esvazie e refaça.`);
    else if (e.tipo === 'agua') this.avisar(this.previsaoMeio === 'menos' ? 'certo' : 'aviso', `${this.previsaoMeio === 'menos' ? 'Isso.' : 'Não foi dessa vez.'} Ficou abaixo do meio do caminho, ${fmt((SIM.T_sala_C + e.T2) / 2, 1)} °C: o copo também esquentou.`);
    else this.avisar('certo', 'A temperatura saltou e já começou a cair. Leve a reta até o instante da mistura.');
    this.conferir();
  }
  /** ensaio que saiu com erro de execução e merece ser refeito */
  comDefeito(t: Tipo | null) {
    const e = t && this.ensaios[t];
    return !!e && (!e.tampa || (t !== 'agua' && Math.abs(e.T2 - SIM.T_sala_C) > SIM.dif_solucoes_max_C));
  }

  // ---------- reta até a mistura ----------
  moverMarca(t: number) {
    const e = this.emFoco;
    if (!e || e.Tm !== null || this.corrida) return;
    e.marca = Math.min(SIM.fim_s, Math.max(0, Math.round(t / SIM.passo_s) * SIM.passo_s));
  }
  marcar() {
    const e = this.emFoco;
    if (!e || e.Tm !== null || this.corrida) return;
    const falta = e.marca - SIM.mistura_s;
    if (Math.abs(falta) > SIM.tolerancia_mistura_s) {
      this.avisar('aviso', falta > 0 ? `Aqui já se passaram ${fmt(falta, 0)} s da mistura, e o copo vinha perdendo calor. Volte mais.` : 'Você passou da mistura: antes dela não havia nada quente no copo.');
      return;
    }
    e.Tm = naReta(retaDepois(e.curva), SIM.mistura_s);
    if (e.tipo === 'agua') this.avisar('certo', `Sem perda, a mistura estaria a ${fmt(e.Tm, 2)} °C. O copo absorve C = ${fmt(this.C!, 0)} J a cada grau.`);
    else this.avisar('certo', this.contaFeita ? this.textoTroca(e.tipo) : `ΔT = ${fmt(this.dT(e.tipo)!, 2)} °C, já sem a perda para a sala.`);
    this.conferir();
  }
  private textoTroca(a: Acido) {
    const acertou = this.previsaoAcido === 'igual';
    return `${acertou ? 'Como você previu:' : 'Não mudou:'} ΔH = ${fmt(this.dH(a)!, 1)} kJ/mol com ${nomeDe(a)}. ${a === 'hac' ? 'Ionizar esse ácido custa quase nada.' : 'A reação de verdade é a mesma, H⁺ com OH⁻.'}`;
  }

  // ---------- conta ----------
  alternarParte(p: 'agua' | 'copo') { if (this.contaFeita) return; if (p === 'agua') this.comAgua = !this.comAgua; else this.comCopo = !this.comCopo; }
  dividirPor(x: 'base' | 'acido') { if (!this.contaFeita) this.divisor = x; }
  fecharConta() {
    const a = this.acidoDaConta;
    if (!a || this.contaFeita) return;
    if (!this.comAgua) { this.avisar('aviso', 'A água recebeu a maior parte do calor. Toque nela para somar.'); return; }
    if (!this.divisor) { this.avisar('aviso', 'Falta dividir pelos mols que reagiram. Toque num dos béqueres.'); return; }
    if (this.divisor === 'acido') { this.erro('excesso'); this.avisar('erro', `Dos ${fmt(MOL_ACIDO, 4)} mol de ácido, sobraram 0,0050 sem reagir. Quem acabou foi o NaOH.`); return; }
    if (!this.comCopo) { this.erro('semCopo'); this.avisar('erro', `${fmt(this.dHMontado!, 1)} kJ/mol está baixo em módulo: o copo também esquentou, e esse calor ficou de fora.`); return; }
    this.contaFeita = true;
    this.avisar('certo', `ΔH = ${fmt(this.dH(a)!, 1)} kJ/mol. Pelas tabelas, ${fmt(DH_NEUTRO, 1)}.`);
    this.conferir();
  }

  // ---------- esvaziar ----------
  esvaziar(destino: string): boolean {
    if (this.corrida) return false;
    const t = this.noCopo;
    if (!t) { this.avisar('aviso', 'Não há mistura no copo para descartar.'); return false; }
    const refazer = this.comDefeito(t);
    if (!refazer && !this.marcado(t)) { this.avisar('erro', 'Leia antes a temperatura no gráfico: leve a reta até a mistura.'); return false; }
    if (t === 'agua') {
      if (destino !== 'pia') { this.avisar('aviso', 'É só água: pode ir para a pia, sem encher a bombona.'); return false; }
    } else {
      if (destino === 'pia') { this.erro('pia'); this.avisar('erro', 'Ainda há 5 mmol de ácido em 100 mL, pH perto de 1,3. Na pia, não.'); return false; }
      if (destino !== 'aquoso') { this.avisar('erro', 'Não há solvente orgânico aqui: use a bombona de ácidos e bases aquosos.'); return false; }
    }
    this.noCopo = null;
    if (refazer) this.desfazer(t);
    else {
      this.avisar('certo', t === 'agua' ? 'Copo vazio e seco. Agora a base e o ácido.' : 'Mistura recolhida e copo enxaguado.');
      this.recolhido = t !== 'agua';
    }
    this.conferir();
    return true;
  }
  /** apaga o ensaio defeituoso e volta à etapa em que ele começa */
  private desfazer(t: Tipo) {
    const { [t]: _, ...resto } = this.ensaios;
    this.ensaios = resto;
    this.ultimo = null;
    this.erros = this.erros.filter((e) => e !== 'semTampa' && e !== 'temperaturas');
    if (t === 'agua') this.previsaoMeio = null;
    if (!this.acidosMarcados.length) { this.contaFeita = false; this.comCopo = false; this.divisor = null; }
    const volta = t === 'agua' ? 'fria' : this.contaFeita ? 'repetir' : 'solucoes';
    this.etapa = Math.min(this.etapa, ETAPAS.findIndex((e) => e.id === volta));
    this.avisar('certo', 'Copo vazio e enxaguado. Refaça a mistura com calma.');
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, porcao: null, noCopo: null, noBequer: null, tQuente: SIM.T_sala_C, espera: 0, tampa: false,
      previsaoMeio: null, previsaoAcido: null, ensaios: {}, ultimo: null, corrida: null, comAgua: true, comCopo: false, divisor: null, contaFeita: false, recolhido: false, erros: [],
    });
  }

  // ---------- demonstração ----------
  private correr() { if (this.misturar()) this.avancar(1); }
  private levarReta() { this.moverMarca(SIM.mistura_s); this.marcar(); }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'fria', executar: () => { this.porNoCopo('agua'); } },
      { id: 'quente', executar: () => this.aquecer(SIM.T_quente_demo_C) },
      { id: 'tampa', executar: () => this.trocarTampa(true) },
      { id: 'misturar', executar: () => { this.prever('menos'); this.correr(); } },
      { id: 'constante', executar: () => this.levarReta() },
      { id: 'solucoes', executar: () => { this.esvaziar('pia'); this.porNoCopo('naoh'); this.porNoBequer('hcl'); } },
      { id: 'esperar', executar: () => this.esperar(20) },
      { id: 'neutralizar', executar: () => this.correr() },
      { id: 'salto', executar: () => this.levarReta() },
      { id: 'conta', executar: () => { this.comCopo = true; this.dividirPor('base'); this.fecharConta(); } },
      { id: 'trocar', executar: () => { this.esvaziar('aquoso'); this.porNoCopo('naoh'); this.porNoBequer('hno3'); this.preverAcido('igual'); } },
      { id: 'repetir', executar: () => { this.correr(); this.levarReta(); } },
      { id: 'residuos', executar: () => { this.esvaziar('aquoso'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
