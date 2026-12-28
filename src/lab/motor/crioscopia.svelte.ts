// ============================================================
// crioscopia.svelte.ts — o MOTOR da bancada de crioscopia: pesar o solvente, registrar a curva no gelo, achar a quebra
// com duas retas e calcular a massa molar do naftaleno e de um desconhecido.
// Química em src/lab/modelos/crioscopia.ts; números em src/data/lab/crioscopia.json.
// ============================================================
import d from '../../data/lab/crioscopia.json';
import { fmt } from '../formato';
import { geradorAleatorio } from '../modelos/instrumento';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import type { PontoT } from '../modelos/calorimetria';
import { KF, TF0, cruzamento, curva, massaMolar, molalidade, queda, retaEm } from '../modelos/crioscopia';

export const SIM = d.simulacao;
export const CANDIDATOS = d.candidatos;
export type Soluto = 'naftaleno' | 'desconhecido';
export type Tipo = 'puro' | Soluto;
export type Rumo = 'sobe' | 'igual' | 'desce';
export type Parcela = 'kf' | 'soluto' | 'dT' | 'solvente';
export interface Ensaio {
  tipo: Tipo; mSoluto: number; mSolvente: number; agitado: boolean; parede: boolean;
  curva: PontoT[]; solido: number[]; congelou: number | null; Treal: number;
  a: number; b: number; Tf: number | null;
}
const REAL = CANDIDATOS.find((c) => c.id === SIM.desconhecido)!;
export const M_REAL: Record<Soluto, number> = { naftaleno: d.literatura.naftaleno.M_g_mol, desconhecido: REAL.M_g_mol };
export const NOMES: Record<Tipo, string> = { puro: 'cicloexano puro', naftaleno: 'naftaleno', desconhecido: 'desconhecido' };

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. O cicloexano pega fogo fácil: capela ligada e nenhuma chama por perto.' },
  { id: 'solvente', titulo: 'Pesar o solvente', instrucao: 'Dentro da capela, ponha 20 g de cicloexano no tubo sobre a balança.' },
  { id: 'curva-puro', titulo: 'Congelar o solvente puro', instrucao: 'Ligue o agitador de arame e leve o tubo ao gelo. O ponto do solvente puro é medido com este mesmo termômetro, para que o erro dele se cancele na conta.' },
  { id: 'ler-puro', titulo: 'Ler o patamar', instrucao: 'Uma reta fica no líquido que esfria; leve a outra até o patamar. O ponto de congelamento está onde elas se cruzam.' },
  { id: 'soluto', titulo: 'Juntar o naftaleno', instrucao: 'Derreta o sólido na mão. Pese de 0,15 a 0,30 g de naftaleno, junte ao tubo e gire para o líquido lavar a parede.' },
  { id: 'curva-solucao', titulo: 'Congelar a solução', instrucao: 'Preveja para onde vai o ponto de congelamento e leve o tubo de volta ao gelo, agitando.' },
  { id: 'ler-quebra', titulo: 'Achar a quebra', instrucao: 'Agora não há patamar. Ponha a segunda reta logo depois da volta da temperatura, não no fim da curva.' },
  { id: 'conta', titulo: 'Calcular a massa molar', instrucao: 'Toque em cada grandeza para passá-la para cima ou para baixo da fração. As unidades mostram quando deu certo.' },
  { id: 'desconhecido', titulo: 'Medir o desconhecido', instrucao: 'Descarte a solução, pese cicloexano novo e repita com o sólido desconhecido.' },
  { id: 'identificar', titulo: 'Quem é ele?', instrucao: 'Compare a massa molar medida com a dos três candidatos.' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'Derreta e leve o tubo à bombona de orgânicos não halogenados.' },
];
export const TRATAMENTOS = [
  { id: 'organico', nome: 'Orgânico não halogenado' },
  { id: 'aquoso', nome: 'Ácidos/bases aquosos' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const NOMES_ERROS: Record<string, string> = {
  semAgitar: 'tubo sem agitação (sobrefusão funda)',
  parede: 'soluto seco na parede do tubo (menos soluto dissolvido, M alta)',
  demais: 'soluto demais (a solução nem congela no gelo, e a lei só vale diluída)',
  fim: 'reta no fim da curva em vez da quebra',
  invertida: 'fração montada ao contrário',
  pia: 'solvente orgânico na pia',
};
/** congelou tarde demais (ou não congelou): não sobra curva para a segunda reta */
const semCurva = (e: Ensaio) => e.congelou === null || e.congelou > SIM.fim_s - 110;
const CERTO: Record<Parcela, boolean> = { kf: true, soluto: true, dT: false, solvente: false };

export class BancadaCrioscopia extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  /** g de cicloexano no tubo */
  solvente = $state<number | null>(null);
  /** sólido na barquinha, sobre a balança */
  barquinha = $state<{ tipo: Soluto; m: number } | null>(null);
  /** sólido que já foi para o tubo; `parede` = parte dele ainda está seca, grudada no vidro */
  noTubo = $state<{ tipo: Soluto; m: number; parede: boolean } | null>(null);
  onde = $state<'suporte' | 'gelo'>('suporte');
  agitador = $state(false);
  previsao = $state<Rumo | null>(null);
  ensaios = $state<Partial<Record<Tipo, Ensaio>>>({});
  ultimo = $state<Tipo | null>(null);
  corrida = $state<{ visto: number } | null>(null);
  /** true = em cima da fração */
  lados = $state<Record<Parcela, boolean>>({ kf: true, soluto: true, dT: true, solvente: true });
  contaFeita = $state(false);
  identificado = $state(false);
  recolhido = $state(false);
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  /** erro fixo da sonda: o mesmo em todas as curvas, por isso some no ΔT */
  readonly desvio: number;
  constructor(semente = 2026) {
    super();
    this.aleatorio = geradorAleatorio(semente);
    this.desvio = (2 * this.aleatorio() - 1) * SIM.desvio_sonda_max_C;
  }

  // ---------- estado derivado ----------
  get conteudo(): Tipo { return this.noTubo?.tipo ?? 'puro'; }
  get emFoco(): Ensaio | null { return this.ultimo ? (this.ensaios[this.ultimo] ?? null) : null; }
  get curvaVisivel(): PontoT[] { const e = this.emFoco; return e ? (this.corrida ? e.curva.slice(0, this.corrida.visto) : e.curva) : []; }
  /** fração do solvente que já congelou no tubo que está no gelo */
  get solido(): number {
    const e = this.emFoco;
    return e && this.onde === 'gelo' ? (e.solido[(this.corrida ? this.corrida.visto : e.solido.length) - 1] ?? 0) : 0;
  }
  marcado(t: Tipo) { return this.ensaios[t]?.Tf != null; }
  get solutoDaVez(): Soluto { return this.contaFeita ? 'desconhecido' : 'naftaleno'; }
  dT(t: Soluto): number | null { const e = this.ensaios[t], p = this.ensaios.puro; return e?.Tf != null && p?.Tf != null ? p.Tf - e.Tf : null; }
  M(t: Soluto): number | null { const dT = this.dT(t), e = this.ensaios[t]; return dT === null ? null : massaMolar(e!.mSoluto, dT, e!.mSolvente); }
  /** valor e unidade da fração do jeito que está montada; null enquanto falta medir */
  get montada(): { valor: number; kg: number; K: number; g: number; mol: number } | null {
    const dT = this.dT('naftaleno'), e = this.ensaios.naftaleno;
    if (dT === null) return null;
    const s = (p: Parcela) => (this.lados[p] ? 1 : -1);
    return {
      valor: KF ** s('kf') * e!.mSoluto ** s('soluto') * dT ** s('dT') * (e!.mSolvente / 1000) ** s('solvente'),
      K: s('kf') + s('dT'), kg: s('kf') + s('solvente'), g: s('soluto'), mol: -s('kf'),
    };
  }

  cumprida(id: string): boolean {
    const pronto = (t: Tipo) => !!this.ensaios[t] && !(this.corrida && this.ultimo === t);
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'solvente': return this.solvente !== null || !!this.ensaios.puro;
      case 'curva-puro': return pronto('puro');
      case 'ler-puro': return this.marcado('puro');
      case 'soluto': return !!this.ensaios.naftaleno || (this.noTubo?.tipo === 'naftaleno' && !this.noTubo.parede);
      case 'curva-solucao': return pronto('naftaleno');
      case 'ler-quebra': return this.marcado('naftaleno');
      case 'conta': return this.contaFeita;
      case 'desconhecido': return this.marcado('desconhecido');
      case 'identificar': return this.identificado;
      case 'residuos': return this.recolhido;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  /** true quando pode mexer; senão explica */
  private livre(): boolean {
    if (this.corrida) return false;
    if (!this.fichasLidas) { this.avisar('erro', 'Antes, leia as fichas e ponha óculos, jaleco e luvas.'); return false; }
    return true;
  }

  // ---------- pesagem ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  pesarSolvente(): boolean {
    if (!this.livre()) return false;
    if (this.solvente !== null) { this.avisar('aviso', 'O tubo já tem cicloexano.'); return false; }
    this.solvente = Math.round((SIM.solvente_g + (2 * this.aleatorio() - 1) * SIM.solvente_var_g) * 1e4) / 1e4;
    this.barquinha = null;
    this.recolhido = false;
    this.avisar('certo', `${fmt(this.solvente, 4)} g de cicloexano no tubo. Não precisa ser 20 exatos: anote o que a balança marca.`);
    this.conferir();
    return true;
  }
  /** põe `m` gramas do sólido na barquinha */
  pesarSoluto(tipo: Soluto, m: number): boolean {
    if (!this.livre()) return false;
    if (!this.marcado('puro')) { this.avisar('aviso', 'Primeiro o ponto do cicloexano puro. Sem ele não há queda para medir.'); return false; }
    if (tipo !== this.solutoDaVez) { this.avisar('aviso', tipo === 'desconhecido' ? 'Antes, teste o método com o naftaleno, que tem massa molar conhecida.' : 'O naftaleno já foi medido. Agora é a vez do desconhecido.'); return false; }
    if (this.noTubo) { this.avisar('aviso', 'O sólido já está no tubo.'); return false; }
    if (m < 0.005) { this.barquinha = null; this.mensagem = null; return true; }
    this.barquinha = { tipo, m: Math.round(Math.min(SIM.soluto_max_g, Math.max(SIM.soluto_min_g, m)) * 100) / 100 };
    const q = this.barquinha.m;
    this.mensagem = q < SIM.soluto_bom_min_g ? { tipo: 'aviso', texto: 'Tão pouco assim, a queda fica perto do erro da leitura.' }
      : q > SIM.soluto_bom_max_g ? { tipo: 'aviso', texto: 'ΔT = Kf·b vale para solução diluída, e o gelo só esfria até 0 °C. Use menos.' } : null;
    return true;
  }
  juntar(): boolean {
    if (!this.livre()) return false;
    const s = this.barquinha;
    if (!s) { this.avisar('aviso', `Pese antes o ${NOMES[this.solutoDaVez]}.`); return false; }
    if (this.solvente === null) { this.avisar('aviso', 'O tubo está vazio: pese antes o cicloexano.'); return false; }
    if (this.onde === 'gelo') { this.avisar('erro', 'O tubo ainda está no gelo, com o solvente sólido. Derreta antes na mão.'); return false; }
    this.noTubo = { ...s, parede: true };
    this.barquinha = null;
    this.avisar('aviso', 'Parte do pó grudou na parede. Gire o tubo para o líquido lavar o vidro.');
    this.conferir();
    return true;
  }
  lavarParede() {
    if (this.corrida || !this.noTubo?.parede) return;
    if (this.onde === 'gelo') { this.avisar('aviso', 'Tire o tubo do gelo e derreta antes.'); return; }
    this.noTubo = { ...this.noTubo, parede: false };
    this.avisar('certo', 'Parede limpa: todo o sólido pesado está dissolvido.');
    this.conferir();
  }

  // ---------- gelo ----------
  agitar(liga: boolean) {
    if (this.corrida) return;
    this.agitador = liga;
    this.avisar(liga ? 'certo' : 'aviso', liga ? 'Arame subindo e descendo: a temperatura fica igual no tubo todo.' : 'Sem agitar, o líquido pode esfriar muito além do ponto antes de cristalizar.');
  }
  prever(p: Rumo) { this.previsao = p; this.mensagem = null; }
  get faltaPrever() { return this.noTubo?.tipo === 'naftaleno' && !this.previsao; }
  motivoSemGelo(): string | null {
    if (this.corrida) return 'Espere o registro terminar.';
    if (!this.fichasLidas) return 'Antes, leia as fichas e ponha óculos, jaleco e luvas.';
    if (this.onde === 'gelo') return 'O tubo já está no gelo.';
    if (this.solvente === null) return 'O tubo está vazio: pese antes o cicloexano.';
    if (!this.noTubo && this.marcado('puro')) return 'O solvente puro já foi medido. Junte o sólido antes.';
    if (this.noTubo && this.marcado(this.noTubo.tipo)) return 'Esta solução já foi medida.';
    if (this.noTubo && this.ensaios[this.noTubo.tipo]) return 'Esta solução tem soluto demais. Descarte e pese de novo.';
    if (this.faltaPrever) return 'Antes, preveja: com naftaleno, o ponto sobe, desce ou fica igual?';
    return null;
  }
  mergulhar(): boolean {
    const motivo = this.motivoSemGelo();
    if (motivo) { this.avisar('erro', motivo); return false; }
    const tipo = this.conteudo, mSolvente = this.solvente!, mSoluto = this.noTubo?.m ?? 0, parede = !!this.noTubo?.parede;
    const dissolvido = mSoluto * (parede ? 1 - SIM.parede_fracao : 1);
    const b = tipo === 'puro' ? 0 : molalidade(dissolvido, M_REAL[tipo], mSolvente);
    const [min, max] = this.agitador ? SIM.sobrefusao_agitando_C : SIM.sobrefusao_parado_C;
    const c = curva({ b, sobrefusao: min + this.aleatorio() * (max - min), desvio: this.desvio }, this.aleatorio);
    this.ensaios = { ...this.ensaios, [tipo]: {
      tipo, mSoluto, mSolvente, agitado: this.agitador, parede, curva: c.pontos, solido: c.solido, congelou: c.congelou,
      Treal: TF0 - queda(b) + this.desvio, a: SIM.marca_a_s, b: SIM.marca_b_s, Tf: null,
    } };
    this.ultimo = tipo;
    this.corrida = { visto: 1 };
    this.onde = 'gelo';
    this.mensagem = null;
    if (!this.agitador) this.erro('semAgitar');
    else if (semCurva(this.ensaios[tipo]!)) this.erro('demais');
    if (parede) this.erro('parede');
    return true;
  }
  /** mostra a fração `f` (0 a 1) do registro; em 1 ele termina */
  avancar(f: number) {
    const r = this.corrida, e = this.emFoco;
    if (!r || !e) return;
    r.visto = Math.max(r.visto, Math.min(e.curva.length, Math.ceil(f * e.curva.length)));
    if (f < 1) return;
    this.corrida = null;
    if (this.comDefeito(e.tipo)) this.avisar('erro', this.textoDefeito(e));
    else if (e.tipo === 'puro') this.avisar('certo', 'Caiu, passou um pouco do ponto, voltou e parou: enquanto congela, a temperatura não muda.');
    else if (e.tipo === 'naftaleno') this.avisar(this.previsao === 'desce' ? 'certo' : 'aviso', `${this.previsao === 'desce' ? 'Isso: desceu.' : 'Não foi dessa vez: desceu.'} E não há patamar, porque o líquido que sobra fica cada vez mais concentrado.`);
    else this.avisar('certo', 'Outra curva sem patamar. Ache a quebra.');
    this.conferir();
  }
  private textoDefeito(e: Ensaio): string {
    if (!e.agitado) return 'Sem agitar, o líquido passou uns 3 °C do ponto antes de cristalizar. A leitura não serve: derreta na mão e repita com o agitador.';
    if (semCurva(e)) return `Com ${fmt(e.mSoluto, 2)} g, ${e.congelou === null ? 'a solução não congelou em 8 minutos' : 'a solução só congelou no fim do registro'}: o ponto dela ficou perto demais do gelo. Descarte e use menos sólido.`;
    const M = massaMolar(e.mSoluto, queda(molalidade(e.mSoluto * (1 - SIM.parede_fracao), M_REAL[e.tipo as Soluto], e.mSolvente)), e.mSolvente);
    return `Um quarto do pó ficou seco na parede e não entrou na solução. ${e.tipo === 'naftaleno' ? `A conta daria M ≈ ${fmt(M, 0)}, alta demais. ` : ''}Derreta, lave a parede e repita.`;
  }
  /** curva que não serve para a conta e precisa ser refeita */
  comDefeito(t: Tipo | null) { const e = t && this.ensaios[t]; return !!e && (!e.agitado || e.parede || semCurva(e)); }
  get podeAquecer() { return !this.corrida && this.onde === 'gelo' && !!this.ultimo && (this.marcado(this.ultimo) || this.comDefeito(this.ultimo)); }
  /** tira do gelo e derrete com o calor da mão */
  aquecer(): boolean {
    if (this.corrida) return false;
    if (this.onde !== 'gelo') { this.avisar('aviso', 'O tubo já está fora do gelo, líquido.'); return false; }
    if (!this.podeAquecer) { this.avisar('erro', 'Leia antes o ponto de congelamento no gráfico.'); return false; }
    this.onde = 'suporte';
    const t = this.ultimo!, e = this.ensaios[t]!;
    // com soluto demais não adianta derreter e repetir: o tubo vai para o descarte
    if (this.comDefeito(t) && e.agitado && semCurva(e)) this.avisar('aviso', 'Derreteu, mas há soluto demais. Leve o tubo à bombona e recomece.');
    else if (this.comDefeito(t)) { this.apagar(t); this.avisar('certo', this.noTubo?.parede ? 'Líquido de novo. Agora lave a parede e repita.' : 'Líquido de novo. Repita, agora agitando.'); }
    else this.avisar('certo', 'O calor da mão bastou: líquido de novo.');
    this.conferir();
    return true;
  }
  /** apaga a curva defeituosa e volta à etapa dela */
  private apagar(t: Tipo) {
    const { [t]: _, ...resto } = this.ensaios;
    this.ensaios = resto;
    this.ultimo = null;
    this.erros = this.erros.filter((e) => !['semAgitar', 'parede', 'demais'].includes(e));
    const volta = t === 'puro' ? 'curva-puro' : t === 'desconhecido' ? 'desconhecido' : this.noTubo && !this.noTubo.parede ? 'curva-solucao' : 'soluto';
    this.etapa = Math.min(this.etapa, ETAPAS.findIndex((e) => e.id === volta));
  }

  // ---------- as duas retas ----------
  get lendo() { const e = this.emFoco; return !!e && e.Tf === null && !this.corrida && !this.comDefeito(e.tipo); }
  moverMarca(qual: 'a' | 'b', t: number) {
    const e = this.emFoco;
    if (e && this.lendo) e[qual] = Math.min(SIM.fim_s - 12, Math.max(12, Math.round(t / SIM.passo_s) * SIM.passo_s));
  }
  /** onde as duas retas se cruzam agora */
  get cruz(): PontoT | null { const e = this.emFoco; return e ? cruzamento(retaEm(e.curva, e.a), retaEm(e.curva, e.b)) : null; }
  marcar() {
    const e = this.emFoco;
    if (!e || !this.lendo) return;
    const c = this.cruz, tn = e.congelou!, puro = e.tipo === 'puro';
    if (e.b < tn) { this.avisar('aviso', `As duas retas estão no líquido que esfria. Leve a segunda para ${puro ? 'o patamar' : 'depois da volta da temperatura'}.`); return; }
    if (e.a > tn - SIM.janela_s / 2) { this.avisar('aviso', 'A primeira reta tem de ficar no líquido, antes do mergulho da curva.'); return; }
    if (!c || Math.abs(c.T - e.Treal) > (puro ? SIM.tolerancia_puro_C : SIM.tolerancia_solucao_C)) {
      if (e.b < tn + 28) this.avisar('aviso', 'Essa reta ainda pega a sobrefusão. Leve-a um pouco mais para a direita.');
      else if (puro || (e.b < tn + 90 && e.a < tn - 60)) this.avisar('aviso', 'Quase. A descida é um pouco curva: aproxime a primeira reta do fim dela.');
      else {
        this.erro('fim');
        const M = c && e.tipo === 'naftaleno' ? massaMolar(e.mSoluto, this.ensaios.puro!.Tf! - c.T, e.mSolvente) : null;
        this.avisar('erro', `No fim da curva o líquido já está bem mais concentrado${M ? `, e a conta daria M ≈ ${fmt(M, 0)}` : ''}. Volte a reta para perto da quebra.`);
      }
      return;
    }
    e.Tf = c.T;
    if (puro) this.avisar('certo', `Congela a ${fmt(e.Tf, 2)} °C neste termômetro. A tabela diz ${fmt(TF0, 1)}; usamos o seu valor, porque o erro da sonda se repete na próxima curva e se cancela.`);
    else if (e.tipo === 'naftaleno') this.avisar('certo', `Quebra em ${fmt(e.Tf, 2)} °C: ΔT = ${fmt(this.dT('naftaleno')!, 2)} K.`);
    else this.avisar('certo', `ΔT = ${fmt(this.dT('desconhecido')!, 2)} K, e a mesma conta dá M = ${fmt(this.M('desconhecido')!, 0)} g/mol.`);
    this.conferir();
  }

  // ---------- conta e identificação ----------
  virar(p: Parcela) { if (!this.contaFeita) this.lados = { ...this.lados, [p]: !this.lados[p] }; }
  fecharConta() {
    if (this.contaFeita || this.M('naftaleno') === null) return;
    const erradas = (Object.keys(CERTO) as Parcela[]).filter((p) => this.lados[p] !== CERTO[p]);
    if (erradas.length === 4) { this.erro('invertida'); this.avisar('erro', 'Está de cabeça para baixo: a unidade saiu mol/g.'); return; }
    if (erradas.length) { this.avisar('aviso', 'A unidade ainda não é g/mol. Veja o que sobra e troque de lado o que não se cancela.'); return; }
    this.contaFeita = true;
    const M = this.M('naftaleno')!;
    this.avisar('certo', `M = ${fmt(M, 0)} g/mol. Pela fórmula C₁₀H₈, ${fmt(M_REAL.naftaleno, 1)}: diferença de ${fmt(Math.abs(M / M_REAL.naftaleno - 1) * 100, 1)}%.`);
    this.conferir();
  }
  identificar(id: string) {
    const M = this.M('desconhecido');
    if (M === null || this.identificado) return;
    const c = CANDIDATOS.find((x) => x.id === id)!;
    if (id !== SIM.desconhecido) { this.avisar('aviso', `${c.nome} tem ${fmt(c.M_g_mol, 0)} g/mol, ${fmt(Math.abs(c.M_g_mol / M - 1) * 100, 0)}% longe do seu valor. Há um mais perto.`); return; }
    this.identificado = true;
    this.avisar('certo', `${c.nome}, ${fmt(c.M_g_mol, 1)} g/mol. A massa molar aponta o candidato; a prova final viria de outra medida, como o ponto de fusão.`);
    this.conferir();
  }

  // ---------- descarte ----------
  get podeDescartar() {
    const t = this.noTubo?.tipo;
    return !this.corrida && this.onde === 'suporte' && !!t && (this.comDefeito(t) || (t === 'naftaleno' ? this.contaFeita : this.identificado));
  }
  esvaziar(destino: string): boolean {
    if (this.corrida) return false;
    if (!this.podeDescartar) { this.avisar('aviso', this.onde === 'gelo' ? 'Derreta antes o conteúdo na mão.' : 'Ainda não: termine a medida e a conta com este tubo.'); return false; }
    if (destino === 'pia') { this.erro('pia'); this.avisar('erro', 'Cicloexano não se mistura com água, solta vapor inflamável no ralo e é tóxico para a vida aquática.'); return false; }
    if (destino !== 'organico') { this.avisar('erro', 'Aqui não há água: use a bombona de orgânicos não halogenados.'); return false; }
    const t = this.noTubo!.tipo;
    this.noTubo = null;
    this.solvente = null;
    if (this.comDefeito(t)) { this.apagar(t); this.avisar('certo', 'Tubo vazio e seco. Pese cicloexano novo e menos sólido.'); }
    else { this.recolhido = t === 'desconhecido'; this.avisar('certo', t === 'desconhecido' ? 'Recolhido, com a bombona fechada.' : 'Tubo vazio e seco. Pese cicloexano novo para o desconhecido.'); }
    this.conferir();
    return true;
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, solvente: null, barquinha: null, noTubo: null, onde: 'suporte', agitador: false, previsao: null,
      ensaios: {}, ultimo: null, corrida: null, lados: { kf: true, soluto: true, dT: true, solvente: true }, contaFeita: false, identificado: false, recolhido: false, erros: [],
    });
  }

  // ---------- demonstração ----------
  private correr() { if (this.mergulhar()) this.avancar(1); }
  /** retas nos lugares bons: perto do fim da descida e logo depois da volta */
  lerBem() {
    const e = this.emFoco;
    if (!e || e.congelou === null) return;
    this.moverMarca('a', e.congelou - 48);
    this.moverMarca('b', e.congelou + 54);
    this.marcar();
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'solvente', executar: () => { this.pesarSolvente(); } },
      { id: 'agitar', executar: () => this.agitar(true) },
      { id: 'curva-puro', executar: () => this.correr() },
      { id: 'ler-puro', executar: () => this.lerBem() },
      { id: 'soluto', executar: () => { this.aquecer(); this.pesarSoluto('naftaleno', SIM.soluto_demo_g); this.juntar(); } },
      { id: 'lavar', executar: () => this.lavarParede() },
      { id: 'curva-solucao', executar: () => { this.prever('desce'); this.correr(); } },
      { id: 'ler-quebra', executar: () => this.lerBem() },
      { id: 'conta', executar: () => { this.virar('dT'); this.virar('solvente'); this.fecharConta(); } },
      { id: 'trocar', executar: () => { this.aquecer(); this.esvaziar('organico'); this.pesarSolvente(); this.pesarSoluto('desconhecido', SIM.soluto_demo_g); this.juntar(); this.lavarParede(); } },
      { id: 'desconhecido', executar: () => { this.correr(); this.lerBem(); } },
      { id: 'identificar', executar: () => this.identificar(SIM.desconhecido) },
      { id: 'residuos', executar: () => { this.aquecer(); this.esvaziar('organico'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
