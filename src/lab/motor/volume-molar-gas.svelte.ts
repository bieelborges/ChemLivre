// ============================================================
// volume-molar-gas.svelte.ts — o MOTOR do volume molar do H₂: cortar e lixar a fita, encher e inverter o tubo, soltar as
// bolhas, esperar esfriar, nivelar e descontar o vapor. Modelo em src/lab/modelos/volume-molar.ts.
// ============================================================
import d from '../../data/lab/volume-molar-gas.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { R, molMg, noTubo, rMedido, vapor, volumeMolar, volumeMolarIdeal, volumeUmido } from '../modelos/volume-molar';

export const SIM = d.simulacao, PROC = d.literatura.procedimento;
export interface Medida { g: number; V: number }
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas. Ácido que queima e gás que pega fogo: óculos, luvas e nenhuma chama.' },
  { id: 'fita', titulo: 'Preparar a fita', instrucao: 'Corte até 0,0400 g de magnésio, lixe o óxido e pese.' },
  { id: 'prever', titulo: 'Prever', instrucao: 'Quantos mililitros de gás essa fita vai soltar?' },
  { id: 'montar', titulo: 'Encher o tubo', instrucao: 'Ácido no fundo, água devagar por cima, até a boca. Depois, a rolha com a fita.' },
  { id: 'reagir', titulo: 'Inverter', instrucao: 'Vire o tubo no béquer. O ácido desce até a fita, e o gás sobe. Solte as bolhas e espere esfriar.' },
  { id: 'nivelar', titulo: 'Nivelar e ler', instrucao: 'Leve à proveta alta e mova o tubo até a água de dentro e a de fora ficarem na mesma altura.' },
  { id: 'contas', titulo: 'Descontar o vapor', instrucao: 'O gás está úmido. Quanto da pressão é só do hidrogênio?' },
  { id: 'repetir', titulo: 'Repetir', instrucao: 'Mais duas fitas, menores. Se a ideia vale, os pontos caem na mesma reta.' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'A solução ainda é ácida. O fio de cobre se lava e volta a ser usado.' },
];
export const NOMES_ERROS: Record<string, string> = {
  oxido: 'fita pesada com óxido', escapou: 'fita grande demais (gás escapou)', bolhas: 'bolhas presas fora da leitura', quente: 'volume lido com o gás quente', desnivel: 'volume lido com desnível', vapor: 'vapor de água não descontado', destino: 'resíduo no destino errado',
};
export const DESTINOS = [{ id: 'aquosos', nome: 'Aquosos' }, { id: 'pia', nome: 'Pia' }] as const;

export class BancadaGas extends MotorBancada {
  protected readonly etapas = ETAPAS;

  sala = $state(0);
  fichasLidas = $state(false);
  comp_cm = $state(SIM.comp_ini_cm);
  lixada = $state(false);
  pesada = $state(false);
  palpite = $state(20);
  previsto = $state(false);
  acido = $state(false);
  agua = $state(false);
  fechado = $state(false);
  invertido = $state(false);
  /** segundos desde a inversão (o ácido leva um tempo até a fita) e fração da fita que já reagiu */
  s = $state(0);
  x = $state(0);
  quente = $state(0);
  presas = $state(0);
  naProveta = $state(false);
  topo = $state(22);
  lido = $state<number | null>(null);
  desconta = $state<boolean | null>(null);
  extras = $state<Medida[]>([]);
  fora = $state(false);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get amb() { return SIM.salas[this.sala % SIM.salas.length]; }
  get massa() { return Math.round(this.comp_cm * SIM.g_por_cm * 1e4) / 1e4; }
  /** o óxido pesa, mas não solta gás */
  get n() { return molMg(this.massa * (this.lixada ? 1 : 1 - SIM.oxido)); }
  get T() { return this.amb.T_C + this.quente; }
  get gas() {
    const g = noTubo(this.n * this.x, this.T, this.amb.P_kPa, this.topo), V = Math.max(0, Math.min(PROC.tubo_mL, g.V - this.presas));
    return { V, h: this.topo - V / SIM.area_cm2, Pgas: this.amb.P_kPa - d.literatura.coluna.kPa_por_cm * (this.topo - V / SIM.area_cm2) };
  }
  get pronto() { return this.x >= 0.995; }
  get frio() { return this.pronto && this.quente < SIM.morno_C; }
  get Pv() { return vapor(this.amb.T_C); }
  get P_H2() { return this.amb.P_kPa - (this.desconta === false ? 0 : this.Pv); }
  get medidas(): Medida[] { return this.lido === null ? [] : [{ g: this.massa, V: this.lido }, ...this.extras]; }
  r(m: Medida) { return rMedido(this.P_H2, m.V, molMg(m.g), this.amb.T_C); }
  get Rmedio() { const x = this.medidas.map((m) => this.r(m)); return x.length ? x.reduce((a, v) => a + v, 0) / x.length : null; }
  vm(m: Medida) { return volumeMolar(this.P_H2, m.V, molMg(m.g), this.amb.P_kPa); }
  get Vmedio() { const x = this.medidas.map((m) => this.vm(m)); return x.length ? x.reduce((a, v) => a + v, 0) / x.length : null; }
  get Videal() { return volumeMolarIdeal(this.amb.T_C, this.amb.P_kPa); }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'fita': return this.pesada;
      case 'prever': return this.previsto;
      case 'montar': return this.fechado;
      case 'reagir': return this.naProveta;
      case 'nivelar': return this.lido !== null;
      case 'contas': return this.desconta !== null;
      case 'repetir': return this.extras.length >= 2;
      case 'residuos': return this.fora;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }
  private feito(texto: string, tipo: Mensagem['tipo'] = 'certo') { this.avisar(tipo, texto); this.conferir(); return true; }
  private get guiado() { return this.modo !== 'livre'; }

  lerFichas() { this.fichasLidas = true; this.conferir(); }

  // ---------- fita ----------
  cortar(cm: number) { if (!this.pesada) this.comp_cm = Math.max(SIM.comp_min_cm, Math.min(SIM.comp_max_cm, Math.round(cm * 10) / 10)); }
  lixar(): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    if (this.pesada) return this.nao('Já pesada: lixar agora mudaria a massa.');
    if (this.lixada) return this.nao('Já está brilhando.');
    this.lixada = true;
    return this.feito('O cinza saiu: era óxido de magnésio. Agora brilha.');
  }
  pesar(): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    if (this.pesada) return this.nao('Já pesada.');
    const grande = this.massa > PROC.Mg_max_g;
    if (this.guiado && grande) return this.nao(`${fmt(this.massa, 4)} g: gás demais para o tubo. Corte até 0,0400 g.`);
    if (!this.lixada) { if (this.guiado) return this.nao('A fita está fosca de óxido. Lixe antes de pesar.'); this.erro('oxido'); }
    this.pesada = true;
    return this.feito(`${fmt(this.massa, 4)} g de magnésio: ${fmt(molMg(this.massa) * 1000, 2)} mmol.`, grande || !this.lixada ? 'aviso' : 'certo');
  }
  prever(mL: number) { if (!this.previsto) this.palpite = Math.max(0, Math.min(PROC.tubo_mL, Math.round(mL))); }
  confirmar(): boolean {
    if (!this.pesada) return this.nao('Antes, pese a fita.');
    if (this.previsto) return this.nao('Palpite já dado.');
    this.previsto = true;
    return this.feito(`Seu palpite: ${this.palpite} mL.`);
  }

  // ---------- tubo ----------
  porAcido(): boolean {
    if (!this.pesada) return this.nao('Antes, prepare e pese a fita.');
    if (this.acido) return this.nao('O ácido já está no fundo.');
    this.acido = true;
    return this.feito('10 mL de HCl 6 mol/L no fundo.');
  }
  porAgua(): boolean {
    if (!this.acido) return this.nao('Primeiro o ácido, que é mais denso e fica embaixo.');
    if (this.agua) return this.nao('Já está cheio.');
    this.agua = true;
    return this.feito('Água escorrida pela parede: ela fica por cima, quase sem misturar.');
  }
  fechar(): boolean {
    if (!this.agua) return this.nao('Encha até a boca: ar preso entraria na conta.');
    if (this.fechado) return this.nao('Já fechado.');
    this.fechado = true;
    return this.feito('Rolha furada no lugar, com a fita presa na alça de cobre. A água sai pelo furo; o gás, não.');
  }
  inverter(): boolean {
    if (!this.fechado) return this.nao('Falta a rolha com a fita.');
    if (this.invertido) return this.nao('Já está invertido.');
    this.invertido = true;
    return this.feito('O ácido, mais denso, desce até a fita.');
  }
  bater(): boolean {
    if (!this.invertido) return this.nao('Nada para soltar ainda.');
    if (!this.pronto) return this.nao('Ainda sai gás. Espere a fita sumir.');
    if (this.presas <= 0) return this.nao('Nenhuma bolha presa.');
    this.presas = 0;
    return this.feito('As bolhas da parede subiram e se juntaram ao gás.');
  }
  levar(): boolean {
    if (!this.pronto) return this.nao(this.invertido ? 'Espere a fita acabar.' : 'Antes, a reação.');
    if (this.naProveta) return this.nao('Já está na proveta alta.');
    if (this.guiado && this.presas > 0) return this.nao('Há bolhas presas na parede. Bata de leve.');
    if (this.guiado && !this.frio) return this.nao(`O gás está a ${fmt(this.T, 1)} °C. Espere chegar à temperatura da sala.`);
    this.naProveta = true; this.topo = Math.min(SIM.topo_max_cm, this.gas.V / SIM.area_cm2 + 8);
    return this.feito('Na proveta alta. A água de dentro está mais alta que a de fora.');
  }
  mover(cm: number) { if (this.naProveta && this.lido === null) this.topo = Math.max(SIM.topo_min_cm, Math.min(SIM.topo_max_cm, Math.round(cm * 10) / 10)); }
  ler(): boolean {
    if (!this.naProveta) return this.nao('Leve o tubo à proveta alta.');
    if (this.lido !== null) return this.nao('Já lido.');
    const { V, h } = this.gas;
    if (Math.abs(h) > SIM.nivel_ok_cm) {
      if (this.guiado) return this.nao(h > 0 ? 'A água de dentro está mais alta. Desça o tubo.' : 'A água de dentro está mais baixa. Suba o tubo.');
      this.erro('desnivel');
    }
    if (this.presas > 0) this.erro('bolhas');
    if (!this.frio) this.erro('quente');
    if (this.n * SIM.area_cm2 && volumeUmido(this.n, this.T, this.amb.P_kPa) > PROC.tubo_mL) this.erro('escapou');
    this.lido = Math.round(V * 10) / 10;
    return this.feito(`${fmt(this.lido, 1)} mL de gás. Seu palpite era ${this.palpite} mL.`);
  }

  // ---------- contas ----------
  descontar(sim: boolean): boolean {
    if (this.lido === null) return this.nao('Antes, leia o volume.');
    if (this.desconta !== null) return this.nao('Já decidido.');
    if (!sim) { if (this.guiado) return this.nao('Dentro do tubo há água líquida: parte da pressão é do vapor dela.'); this.erro('vapor'); }
    this.desconta = sim;
    const e = (this.r(this.medidas[0]) / R - 1) * 100;
    return this.feito(`R = ${fmt(this.r(this.medidas[0]), 2)} J/(mol K): ${fmt(Math.abs(e), 1)}% ${e >= 0 ? 'acima' : 'abaixo'} do valor aceito.`, Math.abs(e) < 2 ? 'certo' : 'aviso');
  }
  repetir(): boolean {
    if (this.desconta === null) return this.nao('Antes, termine a primeira conta.');
    if (this.extras.length) return this.nao('As três medidas já estão no gráfico.');
    this.extras = SIM.repetir_g.map((g, i) => ({ g, V: Math.round((volumeUmido(molMg(g), this.amb.T_C, this.amb.P_kPa) + (i ? -0.2 : 0.2)) * 10) / 10 }));
    return this.feito('Menos magnésio, menos gás, na mesma proporção: os pontos ficam numa reta.');
  }
  descartar(destino: string): boolean {
    if (this.extras.length < 2 || this.fora) return this.nao('Não há o que recolher ainda.');
    if (destino !== 'aquosos') { this.erro('destino'); this.avisar('erro', 'Ainda há ácido de sobra na solução: bombona de aquosos.'); return false; }
    this.fora = true;
    return this.feito('Solução na bombona. O fio de cobre, lavado, volta para a gaveta.');
  }

  /** passagem do tempo: o ácido desce, a fita reage, o gás esquenta e esfria */
  passar(dt: number) {
    if (!this.invertido) return;
    this.s += dt;
    if (this.s < SIM.descida_s) return;
    if (this.x < 1) {
      const antes = this.pronto, dx = Math.min(1 - this.x, (dt / SIM.tau_reacao_s) * Math.max(0.12, 1 - this.x));
      this.x += dx; if (this.x > 0.995) this.x = 1;
      this.quente += SIM.aquece_C * dx; this.presas = SIM.presas_mL * this.x;
      if (!antes && this.pronto) this.avisar('certo', 'A fita sumiu. Solte as bolhas e espere o gás esfriar.');
    }
    this.quente = Math.max(0, this.quente - (this.quente * dt) / SIM.tau_esfria_s);
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, sala: this.sala + 1, fichasLidas: false, comp_cm: SIM.comp_ini_cm, lixada: false, pesada: false, palpite: 20, previsto: false, acido: false, agua: false, fechado: false, invertido: false,
      s: 0, x: 0, quente: 0, presas: 0, naProveta: false, topo: 22, lido: null, desconta: null, extras: [], fora: false, erros: [],
    });
  }

  // ---------- demonstração ----------
  private ate(fim: () => boolean) { for (let i = 0; i < 4000 && !fim(); i++) this.passar(0.05); }
  /** acha a altura em que os níveis se igualam */
  igualar() { for (let i = 0; i < 40; i++) this.topo -= this.gas.h; this.topo = Math.round(this.topo * 10) / 10; }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'fita', executar: () => { this.cortar(3.8); this.lixar(); this.pesar(); } },
      { id: 'prever', executar: () => { this.prever(35); this.confirmar(); } },
      { id: 'montar', executar: () => { this.porAcido(); this.porAgua(); this.fechar(); } },
      { id: 'reagir', executar: () => { this.inverter(); this.ate(() => this.pronto); this.bater(); this.ate(() => this.frio); this.levar(); } },
      { id: 'nivelar', executar: () => { this.igualar(); this.ler(); } },
      { id: 'contas', executar: () => { this.descontar(true); } },
      { id: 'repetir', executar: () => { this.repetir(); } },
      { id: 'residuos', executar: () => { this.descartar('aquosos'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
