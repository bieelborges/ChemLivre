// ============================================================
// caseina-do-leite.svelte.ts — o MOTOR do isolamento da caseína: aquecer, prever, acidificar até 4,6, gelar, filtrar,
// secar, testar com biureto e recolher. Química em src/lab/modelos/caseina.ts; números em src/data/lab/caseina-do-leite.json.
// ============================================================
import d from '../../data/lab/caseina-do-leite.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { CASEINA_G, PI, composicao, fracaoSolida, phDoLeite } from '../modelos/caseina';

export const SIM = d.simulacao;
export type Reagente = 'acetico' | 'hcl' | 'naoh';
export type Leite = 'desnatado' | 'integral';
export const REAGENTES: Record<Reagente, string> = { acetico: 'ácido acético 5%', hcl: 'HCl 0,2 mol/L', naoh: 'NaOH 0,1 mol/L' };

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. O biureto tem cobre em base forte.' },
  { id: 'aquecer', titulo: 'Aquecer o leite', instrucao: 'Ponha 100 mL de leite desnatado no béquer e gire o botão da chapa até 40 °C. Quente demais, outras proteínas entram no sólido.' },
  { id: 'prever', titulo: 'Prever', instrucao: 'O leite está em pH 6,6. Em que pH ele vai talhar? Marque na régua antes de pingar.' },
  { id: 'acido', titulo: 'Acidificar', instrucao: 'Junte o ácido com o eletrodo mergulhado. Comece em fio e passe para gotas quando os flocos aparecerem. Pare em 4,6.' },
  { id: 'gelo', titulo: 'Gelar', instrucao: 'Leve o béquer ao gelo. Frios, os flocos ficam firmes e não atravessam o papel.' },
  { id: 'filtrar', titulo: 'Filtrar e lavar', instrucao: 'Verta no Büchner com o vácuo ligado e lave com água gelada, que leva o resto do soro.' },
  { id: 'secar', titulo: 'Secar e pesar', instrucao: 'Deixe secar ao ar e só então pese. Compare com os 2,72 g esperados.' },
  { id: 'biureto', titulo: 'Teste de biureto', instrucao: 'O violeta do biureto indica proteína. Preveja: ele aparece só no sólido, ou no soro também?' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'O soro é quase só água e açúcar. Os tubos têm cobre.' },
];
export const NOMES_ERROS: Record<string, string> = {
  quente: 'leite acima de 65 °C (proteínas do soro entraram no sólido)',
  frio: 'ácido no leite frio (flocos finos)',
  passou: 'pH abaixo de 4,2 (parte da caseína voltou a dissolver)',
  integral: 'leite integral (gordura no sólido)',
  semGelo: 'filtração sem gelo (flocos perdidos no papel)',
  semLavar: 'sólido sem lavar (soro seco junto)',
  umido: 'pesagem com o sólido molhado',
  destino: 'resíduo no destino errado',
};
export const DESTINOS = [
  { id: 'pia', nome: 'Pia, com água' },
  { id: 'aquoso', nome: 'Aquosos' },
  { id: 'metais', nome: 'Metais pesados' },
] as const;
export const PREVISOES = [
  { id: 'solido', nome: 'Só no sólido' },
  { id: 'dois', nome: 'Nos dois' },
  { id: 'soro', nome: 'Só no soro' },
] as const;

export class BancadaCaseina extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  leite = $state<Leite>('desnatado');
  posto = $state(false);
  Talvo = $state(SIM.T_sala_C);
  T = $state(SIM.T_sala_C);
  Tmax = $state(SIM.T_sala_C);
  prev = $state<number | null>(null);
  add = $state({ acetico: 0, hcl: 0, naoh: 0 });
  fluxo = $state<{ reag: Reagente; modo: 'fio' | 'gotas' } | null>(null);
  /** menor pH por onde o leite já passou: até onde a curva foi vista */
  pHmin = $state(d.literatura.leite.pH);
  onde = $state<'chapa' | 'gelo' | 'vazio'>('chapa');
  coleta = $state<{ pH: number; gelo: boolean } | null>(null);
  lavada = $state(false);
  seco = $state(false);
  pesagem = $state<{ g: number; umido: boolean } | null>(null);
  prevBiureto = $state<string | null>(null);
  biureto = $state(false);
  soroFora = $state(false);
  tubosFora = $state(false);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  pH = $derived(phDoLeite(this.add));
  get acido() { return this.add.acetico + this.add.hcl; }
  get volume() { return this.posto && this.onde !== 'vazio' ? SIM.V_leite_mL + this.acido + this.add.naoh : 0; }
  get solido() { return this.posto ? fracaoSolida(this.pH) : 0; }
  get noPonto() { return Math.abs(this.pH - PI) <= SIM.faixa_pH; }
  get quente() { return this.Tmax > SIM.T_soro_C; }
  get partes() { return this.coleta ? composicao({ pH: this.coleta.pH, integral: this.leite === 'integral', quente: this.quente, gelo: this.coleta.gelo, lavada: this.lavada }) : null; }
  get produto() { const p = this.partes; return p ? p.caseina + p.gordura + p.soro : 0; }
  get rendimento(): number | null { return this.pesagem && !this.pesagem.umido ? this.pesagem.g / CASEINA_G : null; }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'aquecer': return this.posto && (Math.abs(this.T - SIM.T_alvo_C) <= SIM.T_folga_C || this.acido > 0);
      case 'prever': return this.prev !== null || !!this.coleta;
      case 'acido': return (this.noPonto && !this.fluxo && this.acido > 0) || !!this.coleta;
      case 'gelo': return (this.onde === 'gelo' && this.T < 8) || !!this.coleta;
      case 'filtrar': return !!this.coleta && (this.lavada || this.seco);
      case 'secar': return !!this.pesagem && !this.pesagem.umido;
      case 'biureto': return this.biureto;
      case 'residuos': return this.soroFora && this.tubosFora;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private livre(): boolean {
    if (!this.fichasLidas) { this.avisar('erro', 'Antes, leia as fichas e ponha óculos, jaleco e luvas.'); return false; }
    return true;
  }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }

  // ---------- leite e calor ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  porLeite(qual: Leite): boolean {
    if (!this.livre()) return false;
    if (this.posto) return this.nao('O leite já está no béquer. Para trocar, recomece.');
    this.leite = qual;
    this.posto = true;
    if (qual === 'integral') { this.erro('integral'); this.avisar('aviso', '100 mL de leite integral: a gordura vai descer junto com a caseína e pesar na balança.'); }
    else this.avisar('certo', '100 mL de leite desnatado, em pH 6,6.');
    this.conferir();
    return true;
  }
  ajustarT(T: number) {
    if (this.onde !== 'chapa') return;
    this.Talvo = Math.max(SIM.T_sala_C, Math.min(SIM.T_max_C, Math.round(T)));
  }
  /** marca, antes do ácido, o pH em que o leite vai talhar */
  prever(pH: number): boolean {
    if (!this.livre()) return false;
    if (this.acido > 0) return this.nao('O ácido já entrou: agora é olhar.');
    this.prev = Math.round(pH * 10) / 10;
    this.avisar('certo', `Previsão marcada: pH ${fmt(this.prev, 1)}. Agora pingue e veja.`);
    this.conferir();
    return true;
  }

  // ---------- ácido ----------
  abrir(reag: Reagente, modo: 'fio' | 'gotas' = 'fio'): boolean {
    if (!this.livre()) return false;
    if (!this.posto) return this.nao('Antes, ponha o leite no béquer.');
    if (this.onde !== 'chapa') return this.nao('O béquer já saiu da chapa.');
    if (reag === 'naoh' && !this.acido) return this.nao('A base serve só para voltar, se o pH passar do ponto.');
    if (this.prev === null && this.modo !== 'livre') return this.nao('Antes de pingar, marque na régua em que pH o leite vai talhar.');
    if (this.acido === 0 && this.T < SIM.T_alvo_C - SIM.T_folga_C) this.erro('frio');
    this.mensagem = null;
    this.fluxo = { reag, modo };
    return true;
  }
  fechar(): boolean {
    if (!this.fluxo) return false;
    this.fluxo = null;
    const p = fmt(this.pH, 2);
    if (this.noPonto) {
      const acerto = this.prev !== null ? (Math.abs(this.prev - PI) <= 0.3 ? ' Bem perto da sua previsão.' : ` Você previu ${fmt(this.prev, 1)}.`) : '';
      this.avisar('certo', `pH ${p}: flocos de um lado, soro amarelado do outro.${acerto}`);
    } else if (this.pH > PI) this.avisar('aviso', this.solido > 0.05 ? `pH ${p}: já talha, mas o líquido segue leitoso. Falta ácido.` : `pH ${p}: ainda é leite. A caseína tem carga e continua suspensa.`);
    else this.avisar('aviso', `pH ${p}: passou. A caseína ganha carga positiva e começa a voltar para a água. Pingue NaOH para subir até 4,6.`);
    this.conferir();
    return true;
  }
  /** passagem do tempo: calor, frio e líquido entrando */
  passar(dt: number) {
    const alvo = this.onde === 'gelo' ? 2 : this.onde === 'chapa' ? this.Talvo : SIM.T_sala_C;
    if (this.posto && this.onde !== 'vazio' && Math.abs(alvo - this.T) > 0.05) {
      this.T += (alvo - this.T) * (1 - Math.exp(-dt / SIM.tau_s));
      if (this.T > this.Tmax) this.Tmax = this.T;
      if (this.quente && !this.erros.includes('quente') && !this.coleta) { this.erro('quente'); this.avisar('erro', 'Passou de 65 °C: as proteínas do soro se desenrolam e vão descer junto com a caseína.'); }
      this.conferir();
    }
    if (this.fluxo) {
      const { reag, modo } = this.fluxo, novo = this.add[reag] + (modo === 'fio' ? SIM.fio_mL_s : SIM.gotas_mL_s) * dt;
      this.add = { ...this.add, [reag]: Math.min(SIM.V_acido_max_mL, novo) };
      if (this.pH < this.pHmin) this.pHmin = this.pH;
      if (this.pH < SIM.passou_pH) this.erro('passou');
      if (novo >= SIM.V_acido_max_mL) this.fechar();
    }
  }

  // ---------- gelo, filtração e balança ----------
  gelar(): boolean {
    if (!this.livre()) return false;
    if (this.onde !== 'chapa') return this.nao(this.onde === 'gelo' ? 'O béquer já está no gelo.' : 'O béquer já foi esvaziado.');
    if (this.fluxo) this.fechar();
    if (this.solido < 0.05) return this.nao('Ainda é leite: não há flocos para gelar.');
    if (!this.noPonto && this.modo !== 'livre') return this.nao('Acerte antes o pH em 4,6: fora dele, parte da caseína continua na água.');
    this.onde = 'gelo';
    this.avisar('certo', 'Cinco minutos parado e dez no gelo (aqui, acelerados).');
    return true;
  }
  filtrar(): boolean {
    if (!this.livre()) return false;
    if (this.coleta) return this.nao('Os flocos já estão no funil.');
    if (this.solido < 0.05) return this.nao('Ainda é leite: passaria inteiro pelo papel.');
    if (this.onde === 'chapa' && this.modo !== 'livre') return this.nao('Antes, o gelo: os flocos quentes são moles e entopem o papel.');
    if (this.onde === 'gelo' && this.T > 9) return this.nao('Espere esfriar.');
    const gelo = this.onde === 'gelo';
    if (!gelo) this.erro('semGelo');
    if (this.fluxo) this.fluxo = null;
    this.coleta = { pH: this.pH, gelo };
    this.onde = 'vazio';
    this.avisar(gelo ? 'certo' : 'aviso', gelo ? 'Caseína no papel, soro no Kitasato.' : 'Filtrou, mas parte dos flocos moles atravessou o papel.');
    this.conferir();
    return true;
  }
  lavar(): boolean {
    if (!this.coleta) return this.nao('Primeiro, os flocos no funil.');
    if (this.lavada) return this.nao('Uma lavagem basta.');
    if (this.pesagem) return this.nao('O sólido já saiu do funil.');
    this.lavada = true;
    this.avisar('certo', 'A água gelada levou lactose, sais e proteína do soro.');
    this.conferir();
    return true;
  }
  secar(): boolean {
    if (!this.coleta) return this.nao('Primeiro, os flocos no funil.');
    if (this.seco) return this.nao('Já está seco.');
    if (!this.lavada) this.erro('semLavar');
    this.seco = true;
    this.avisar('certo', 'Uma noite ao ar (aqui, acelerada): o sólido encolheu e ficou amarelado.');
    this.conferir();
    return true;
  }
  pesar(): boolean {
    if (!this.coleta) return this.nao('Ainda não há sólido para pesar.');
    const umido = !this.seco;
    this.pesagem = { g: Math.round(this.produto * (umido ? 1 + SIM.agua_no_solido : 1) * 1e4) / 1e4, umido };
    const g = fmt(this.pesagem.g, 2);
    if (umido) { this.erro('umido'); this.avisar('erro', `${g} g: mais do que havia de caseína no leite. É água. Seque e pese de novo.`); }
    else if (this.pesagem.g > CASEINA_G) this.avisar('aviso', `${g} g, ${fmt(this.rendimento! * 100, 0)}% do esperado: acima de 100%, há outra coisa junto. ${this.leite === 'integral' ? 'Aqui, gordura.' : 'Aqui, proteína do soro.'}`);
    else this.avisar('certo', `${g} g: ${fmt(this.rendimento! * 100, 0)}% dos ${fmt(CASEINA_G, 2)} g esperados em 100 mL de leite desnatado.`);
    this.conferir();
    return true;
  }

  // ---------- biureto e descarte ----------
  preverBiureto(id: string): boolean {
    if (this.biureto) return false;
    this.prevBiureto = id;
    return true;
  }
  testar(): boolean {
    if (!this.livre()) return false;
    if (!this.coleta) return this.nao('Falta o sólido e o soro da filtração.');
    if (this.biureto) return this.nao('Os dois tubos já reagiram.');
    if (!this.prevBiureto && this.modo !== 'livre') return this.nao('Antes, diga onde o violeta vai aparecer.');
    this.biureto = true;
    this.avisar(!this.prevBiureto || this.prevBiureto === 'dois' ? 'certo' : 'aviso', 'Violeta nos dois. O soro ainda tem um quinto da proteína do leite, a que não precipita em pH 4,6.');
    this.conferir();
    return true;
  }
  descartar(item: 'soro' | 'tubos', destino: string): boolean {
    if (item === 'soro' ? !this.coleta || this.soroFora : !this.biureto || this.tubosFora) return this.nao('Não há o que recolher aí ainda.');
    if (item === 'tubos' && destino !== 'metais') { this.erro('destino'); this.avisar('erro', 'O biureto tem cobre, tóxico para a vida na água. Vai para metais pesados.'); return false; }
    if (item === 'soro' && destino === 'metais') { this.erro('destino'); this.avisar('erro', 'O soro não tem metal pesado: encheria a bombona à toa.'); return false; }
    if (item === 'soro') this.soroFora = true; else this.tubosFora = true;
    this.avisar('certo', this.soroFora && this.tubosFora ? 'Tudo recolhido.' : item === 'soro' ? (destino === 'pia' ? 'Soro na pia, com bastante água, se a norma do seu laboratório permitir. Faltam os tubos.' : 'Na bombona de aquosos também serve. Faltam os tubos.') : 'Tubos nos metais pesados. Falta o soro.');
    this.conferir();
    return true;
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, leite: 'desnatado', posto: false, Talvo: SIM.T_sala_C, T: SIM.T_sala_C, Tmax: SIM.T_sala_C, prev: null,
      add: { acetico: 0, hcl: 0, naoh: 0 }, fluxo: null, pHmin: d.literatura.leite.pH, onde: 'chapa', coleta: null, lavada: false, seco: false, pesagem: null, prevBiureto: null, biureto: false, soroFora: false, tubosFora: false, erros: [],
    });
  }

  // ---------- demonstração ----------
  esperar(s: number) { for (let i = 0; i < s * 10; i++) this.passar(0.1); }
  pingarAte(pH: number, reag: Reagente = 'acetico', modo: 'fio' | 'gotas' = 'fio') {
    this.abrir(reag, modo);
    for (let i = 0; i < 6000 && this.fluxo && (reag === 'naoh' ? this.pH < pH : this.pH > pH); i++) this.passar(0.05);
    this.fechar();
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'aquecer', executar: () => { this.porLeite('desnatado'); this.ajustarT(SIM.T_alvo_C); this.esperar(14); } },
      { id: 'prever', executar: () => { this.prever(5); } },
      { id: 'talha', executar: () => this.pingarAte(5.05) },
      { id: 'ponto', executar: () => this.pingarAte(PI + 0.02, 'acetico', 'gotas') },
      { id: 'gelo', executar: () => { this.gelar(); this.esperar(14); } },
      { id: 'filtrar', executar: () => { this.filtrar(); this.lavar(); } },
      { id: 'secar', executar: () => { this.secar(); this.pesar(); } },
      { id: 'biureto', executar: () => { this.preverBiureto('dois'); this.testar(); } },
      { id: 'residuos', executar: () => { this.descartar('soro', 'pia'); this.descartar('tubos', 'metais'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
