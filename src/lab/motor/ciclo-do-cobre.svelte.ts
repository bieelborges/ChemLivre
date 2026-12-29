// ============================================================
// ciclo-do-cobre.svelte.ts — o MOTOR do ciclo do cobre: cinco transformações num béquer só, com a cor prevista antes de
// cada uma e o líquido vertido inclinando o béquer. Química em src/lab/modelos/ciclo-cobre.ts.
// ============================================================
import d from '../../data/lab/ciclo-do-cobre.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { aparencia, massaFinal, mmolCu, perdaPorSegundo, vazao, type Especie } from '../modelos/ciclo-cobre';

export const SIM = d.simulacao, QTD = d.literatura.quantidades;
export type Reagente = 'hno3' | 'naoh' | 'h2so4' | 'zn' | 'hcl';
export type Cor = 'azul' | 'pastel' | 'preto' | 'cobre';
export const CICLO: { id: Exclude<Especie, 'metal'>; formula: string; nome: string; por: string; cor: Cor }[] = [
  { id: 'nitrato', formula: 'Cu(NO₃)₂', nome: 'nitrato', por: 'HNO₃', cor: 'azul' },
  { id: 'hidroxido', formula: 'Cu(OH)₂', nome: 'hidróxido', por: 'NaOH', cor: 'pastel' },
  { id: 'oxido', formula: 'CuO', nome: 'óxido', por: 'calor', cor: 'preto' },
  { id: 'sulfato', formula: 'CuSO₄', nome: 'sulfato', por: 'H₂SO₄', cor: 'azul' },
  { id: 'cobre', formula: 'Cu', nome: 'cobre', por: 'Zn', cor: 'cobre' },
];
export const OPCOES: { id: Cor; nome: string }[] = [
  { id: 'azul', nome: 'Líquido azul' }, { id: 'pastel', nome: 'Sólido azul-claro' }, { id: 'preto', nome: 'Sólido preto' }, { id: 'cobre', nome: 'Sólido avermelhado' },
];
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. O ácido nítrico concentrado e o gás castanho ficam na capela.' },
  { id: 'pesar', titulo: 'Pesar o cobre', instrucao: 'Pese o fio e ponha no béquer. Esse número é o que você vai tentar recuperar.' },
  { id: 'nitrato', titulo: 'Dissolver', instrucao: 'Diga que cor vem, junte o ácido nítrico e espere o fio sumir. Só então dilua com água quente.' },
  { id: 'hidroxido', titulo: 'Precipitar', instrucao: 'Preveja a cor e junte a soda.' },
  { id: 'oxido', titulo: 'Aquecer', instrucao: 'Preveja a cor, ligue a agitação e aqueça. Nada mais entra no béquer.' },
  { id: 'verter', titulo: 'Verter e lavar', instrucao: 'Pare a chapa, espere assentar e incline devagar. Lave com água quente e verta de novo.' },
  { id: 'sulfato', titulo: 'Dissolver de novo', instrucao: 'Preveja a cor e junte o ácido sulfúrico ao sólido preto.' },
  { id: 'cobre', titulo: 'Trazer o metal', instrucao: 'Preveja e junte o zinco, na capela. Espere o líquido perder a cor.' },
  { id: 'limpar', titulo: 'Tirar o zinco', instrucao: 'Verta o líquido, junte HCl até parar de borbulhar, verta e enxágue.' },
  { id: 'balanca', titulo: 'Secar e pesar', instrucao: 'Seque no banho quente e pese. Quanto do cobre voltou?' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'Os líquidos têm zinco e cobre. O metal vai para os sólidos.' },
];
export const NOMES_ERROS: Record<string, string> = {
  cedo: 'diluição com fio ainda no béquer (metal que não reagiu)',
  parado: 'aquecimento sem agitar (sólido projetado)',
  turvo: 'líquido vertido antes de o sólido assentar',
  demais: 'béquer inclinado demais (sólido foi junto)',
  zinco: 'zinco deixado no cobre',
  umido: 'cobre pesado úmido',
  destino: 'resíduo no destino errado',
};
export const DESTINOS = [
  { id: 'metais', nome: 'Metais pesados' },
  { id: 'solidos', nome: 'Sólidos' },
  { id: 'pia', nome: 'Pia' },
] as const;

export class BancadaCiclo extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  massa0 = $state<number | null>(null);
  especie = $state<Especie>('metal');
  /** avanço da reação em curso */
  x = $state(0);
  diluido = $state(false);
  /** cobre que não reagiu com o HNO₃ e ficou como fio, e cobre que saiu do béquer (frações do inicial) */
  fio = $state(0);
  perdido = $state(0);
  V = $state(0);
  susp = $state(0);
  tilt = $state(0);
  T = $state(SIM.T_sala_C);
  aquecendo = $state(false);
  agitando = $state(false);
  /** mL já vertidos no coletor */
  coletado = $state(0);
  lavagens = $state(0);
  vertidas = $state(0);
  zn = $state(0);
  hcl = $state(false);
  enxagues = $state(0);
  seco = $state(false);
  pesagem = $state<{ g: number; umido: boolean; zn: boolean } | null>(null);
  previsao = $state<Cor | null>(null);
  palpites = $state<{ id: string; cor: Cor; certo: boolean }[]>([]);
  semAgitar = $state(0);
  fora = $state<string[]>([]);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get resta() { return Math.max(0, 1 - this.perdido); }
  get mmol() { return mmolCu(this.massa0 ?? 0) * this.resta; }
  get visual() { return aparencia(this.especie, this.x, this.diluido); }
  get proxima() { return CICLO[this.especie === 'metal' ? 0 : CICLO.findIndex((c) => c.id === this.especie) + 1] ?? null; }
  get reagindo() { return this.especie !== 'metal' && this.x < 1; }
  /** há sólido para guardar enquanto o líquido sai? */
  get decantavel() { return (this.especie === 'oxido' || this.especie === 'cobre') && this.x >= 1 && this.V > SIM.V_fundo_mL; }
  get quase() { return this.V <= SIM.V_fundo_mL + 2; }
  get recuperacao() { return this.pesagem && !this.pesagem.umido && this.massa0 ? this.pesagem.g / this.massa0 : null; }

  cumprida(id: string): boolean {
    const i = CICLO.findIndex((c) => c.id === this.especie), passou = (k: number) => i > k || (i === k && this.x >= 1);
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'pesar': return this.massa0 !== null;
      case 'nitrato': return i > 0 || (passou(0) && this.diluido);
      case 'hidroxido': return passou(1);
      case 'oxido': return passou(2);
      case 'verter': return i > 2 || (this.lavagens > 0 && this.vertidas > 1 && this.quase && this.tilt === 0);
      case 'sulfato': return passou(3);
      case 'cobre': return passou(4);
      case 'limpar': return this.hcl && this.zn < 0.02 && this.enxagues > 0 && this.quase && this.tilt === 0;
      case 'balanca': return !!this.pesagem && !this.pesagem.umido;
      case 'residuos': return this.fora.length === 2;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }
  private feito(texto: string, tipo: Mensagem['tipo'] = 'certo') { this.avisar(tipo, texto); this.conferir(); return true; }
  private livre(): boolean {
    if (!this.fichasLidas) { this.avisar('erro', 'Antes, leia as fichas e ponha óculos, jaleco e luvas.'); return false; }
    return true;
  }

  lerFichas() { this.fichasLidas = true; this.conferir(); }
  pesarFio(): boolean {
    if (!this.livre()) return false;
    if (this.massa0 !== null) return this.nao('O fio já está no béquer.');
    this.massa0 = SIM.Cu_g;
    return this.feito(`${fmt(SIM.Cu_g, 4)} g de cobre, ${fmt(mmolCu(SIM.Cu_g), 2)} mmol. É essa quantidade que vai mudar de cor cinco vezes.`);
  }
  prever(cor: Cor): boolean {
    if (!this.proxima || this.reagindo) return false;
    this.previsao = cor;
    this.mensagem = null;
    return true;
  }
  /** começa a transformação seguinte; confere o palpite */
  private iniciar(id: Especie) {
    const alvo = CICLO.find((c) => c.id === id)!;
    if (this.previsao) this.palpites = [...this.palpites, { id, cor: this.previsao, certo: this.previsao === alvo.cor }];
    this.previsao = null;
    this.especie = id;
    this.x = 0;
  }
  private falta(): boolean { return this.previsao === null && this.modo !== 'livre'; }

  // ---------- reagentes ----------
  juntar(r: Reagente): boolean {
    if (!this.livre()) return false;
    if (this.massa0 === null) return this.nao('O béquer está sem o cobre.');
    if (this.reagindo) return this.nao('Espere a reação acabar.');
    if (this.tilt > 0) return this.nao('Endireite o béquer antes.');
    if (r === 'hcl') {
      if (this.especie !== 'cobre') return this.nao('O HCl serve para tirar o zinco, no fim.');
      if (this.hcl) return this.nao('O HCl já entrou.');
      if (!this.quase) return this.nao('Antes, verta o líquido.');
      this.hcl = true; this.V += QTD.HCl_mL + 5; this.susp = 0.5;
      this.avisar('certo', 'O HCl come o zinco e solta H₂. O cobre não reage com ele. Espere as bolhas pararem.');
      return true;
    }
    const alvo: Especie = ({ hno3: 'nitrato', naoh: 'hidroxido', h2so4: 'sulfato', zn: 'cobre' } as const)[r];
    if (this.proxima?.id !== alvo) return this.nao(({ hno3: 'O cobre já se dissolveu.', naoh: this.especie === 'metal' ? 'A soda não ataca o cobre metálico. Primeiro, o ácido nítrico.' : 'A soda já fez a parte dela.', h2so4: 'O ácido sulfúrico entra depois, sobre o sólido preto.', zn: 'O zinco entra no fim, quando o cobre estiver dissolvido como sulfato.' } as Record<string, string>)[r]);
    if (r === 'naoh' && !this.diluido) return this.nao('Dilua antes: soda em ácido concentrado espirra.');
    if (r === 'h2so4' && this.modo !== 'livre' && !this.cumprida('verter')) return this.nao(this.lavagens ? 'Verta a água da lavagem antes.' : 'Antes, verta o líquido e lave o sólido.');
    if (this.falta()) return this.nao('Que cor vem agora? Marque no mapa antes de juntar.');
    this.iniciar(alvo);
    this.V += r === 'hno3' ? QTD.HNO3_mL : r === 'naoh' ? QTD.NaOH_mL : r === 'h2so4' ? QTD.H2SO4_mL : 0;
    if (r === 'zn') { this.zn = 1; this.susp = 1; } else this.susp = 1;
    if (r === 'h2so4') { this.aquecendo = false; }
    this.avisar('certo', ({ hno3: 'Gás castanho: é NO₂, tóxico. A capela o leva. Espere o fio sumir.', naoh: 'A soda gasta o ácido que sobrou e depois precipita o cobre.', h2so4: 'O sólido preto se dissolve.', zn: 'O zinco entrega elétrons ao cobre e, ao mesmo tempo, borbulha com o ácido.' } as Record<string, string>)[r]);
    return true;
  }
  diluir(): boolean {
    if (!this.livre()) return false;
    if (this.especie === 'nitrato' && !this.diluido) {
      if (this.x < 1) {
        if (this.modo !== 'livre') return this.nao('Ainda há fio no béquer. Diluído, o ácido quase não o ataca: espere.');
        this.erro('cedo'); this.fio = 1 - this.x; this.perdido += this.fio; this.x = 1;
      }
      this.diluido = true; this.V += QTD.agua_mL;
      return this.feito(this.fio > 0.02 ? `Diluiu cedo: ${fmt(this.fio * 100, 0)}% do fio parou de reagir e ficou de fora.` : 'Diluído, fica azul: é o Cu²⁺ rodeado de água.', this.fio > 0.02 ? 'aviso' : 'certo');
    }
    if (this.especie === 'oxido' && this.x >= 1) {
      if (!this.quase) return this.nao('Verta o líquido antes de lavar.');
      if (this.lavagens > 1) return this.nao('Duas lavagens bastam.');
      this.lavagens++; this.V += SIM.V_lava_mL; this.susp = 1;
      return this.feito('A água quente leva o sódio e o nitrato. Espere assentar de novo.');
    }
    if (this.especie === 'cobre' && this.hcl && this.zn < 0.02) {
      if (!this.quase) return this.nao('Verta o ácido antes de enxaguar.');
      if (this.enxagues > 1) return this.nao('Dois enxágues bastam.');
      this.enxagues++; this.V += SIM.V_enxague_mL; this.susp = 0.4;
      return this.feito('Água para tirar o ácido e o cloreto de zinco.');
    }
    return this.nao('A água quente não entra agora.');
  }

  // ---------- chapa ----------
  aquecer(): boolean {
    if (!this.livre()) return false;
    if (this.aquecendo) { this.aquecendo = false; this.mensagem = null; this.conferir(); return true; }
    if (this.especie !== 'hidroxido' && this.especie !== 'oxido') return this.nao('Nada para aquecer agora.');
    if (this.reagindo) return this.nao('Espere precipitar tudo.');
    if (this.especie === 'hidroxido' && this.falta()) return this.nao('Que cor vem agora? Marque no mapa antes de aquecer.');
    if (!this.agitando && this.modo !== 'livre') return this.nao('Ligue antes a agitação: parado, o béquer projeta sólido para fora.');
    this.aquecendo = true;
    this.mensagem = null;
    return true;
  }
  agitar(): boolean {
    if (!this.livre()) return false;
    if (this.V < 1) return this.nao('O béquer está vazio.');
    this.agitando = !this.agitando;
    this.mensagem = null;
    return true;
  }

  // ---------- verter ----------
  inclinar(t: number): boolean {
    const v = Math.max(0, Math.min(1, t));
    if (v > 0 && !this.decantavel && this.tilt === 0) return this.nao(this.reagindo || this.V <= SIM.V_fundo_mL ? 'Não há líquido para verter agora.' : 'Aqui o cobre está no líquido: verter seria jogá-lo fora.');
    if (v > 0 && this.tilt === 0) {
      if (this.agitando || this.aquecendo) return this.nao('Desligue a chapa e a agitação: o sólido precisa assentar.');
      if (this.especie === 'cobre' && this.hcl && this.zn > 0.02 && this.modo !== 'livre') return this.nao('Ainda borbulha: há zinco. Espere.');
      if (this.susp > SIM.susp_ok) { if (this.modo !== 'livre') return this.nao('Espere o sólido assentar. Turvo, ele vai embora com o líquido.'); this.erro('turvo'); }
      this.antes = this.perdido;
      this.mensagem = null;
    }
    const estava = this.tilt > 0;
    this.tilt = v;
    if (v === 0 && estava) this.endireitar();
    return true;
  }
  private antes = 0;
  private endireitar() {
    const foi = this.perdido - this.antes;
    if (this.quase) this.vertidas++;
    const txt = foi > 0.005 ? `${fmt(foi * 100, 1)}% do cobre foi junto.` : 'O sólido ficou quase todo.';
    if (!this.quase) { this.avisar('aviso', `Ainda há ${fmt(this.V, 0)} mL. ${txt}`); return; }
    if (this.hcl && this.enxagues === 0) this.feito(`Ácido fora. ${txt} Agora, enxágue.`);
    else this.feito(txt, foi > 0.03 ? 'aviso' : 'certo');
  }

  /** passagem do tempo: reações, calor, sólido assentando e líquido saindo */
  passar(dt: number) {
    const alvo = this.aquecendo ? SIM.T_chapa_C : SIM.T_sala_C;
    if (Math.abs(alvo - this.T) > 0.05) this.T += (alvo - this.T) * (1 - Math.exp(-dt / SIM.tau_T_s));
    if (this.reagindo) {
      const dur = this.especie === 'nitrato' ? SIM.HNO3_min / SIM.min_por_s : this.especie === 'oxido' ? SIM.oxido_s : this.especie === 'cobre' ? SIM.zn_s : 1.2;
      if (this.especie !== 'oxido' || this.T > SIM.T_oxido_C) this.x = Math.min(1, this.x + dt / dur);
      if (this.x >= 1) this.acabou();
    }
    if (this.aquecendo && this.especie === 'hidroxido' && this.x >= 1 && this.T > SIM.T_oxido_C) this.iniciar('oxido');
    if (this.aquecendo && !this.agitando && this.T > SIM.T_oxido_C && !this.erros.includes('parado')) {
      this.semAgitar += dt;
      if (this.semAgitar > 0.8) { this.erro('parado'); this.perdido += SIM.projecao * this.resta; this.avisar('erro', 'Projetou: uma bolha subiu de uma vez e jogou sólido para fora do béquer.'); }
    }
    if (this.hcl && this.zn > 0) { this.zn = Math.max(0, this.zn - dt / SIM.hcl_s); if (this.zn === 0) this.feito('Parou de borbulhar: o zinco acabou. O que ficou é cobre.'); }
    if (this.susp > 0.001 && !this.agitando && !(this.reagindo)) this.susp *= Math.exp(-dt / SIM.assentar_tau_s);
    else if (this.agitando && this.especie !== 'nitrato') this.susp = 1;
    if (this.tilt > 0 && this.V > 0) {
      const p = perdaPorSegundo(this.tilt, this.susp, this.V) * dt * this.resta;
      this.perdido = Math.min(1, this.perdido + p);
      if (p / dt > 0.06) this.erro('demais');
      const V = Math.max(Math.min(this.V, SIM.V_fundo_mL * 0.4), this.V - vazao(this.tilt) * dt);
      this.coletado += this.V - V;
      this.V = V;
    }
  }
  private acabou() {
    const u = this.palpites.at(-1), p = u && u.id === this.especie ? (u.certo ? ' Como você previu.' : ' Não era o seu palpite.') : '';
    const t = ({ nitrato: 'O fio sumiu. Agora, água quente.', hidroxido: 'Sólido azul-claro: Cu(OH)₂.', oxido: 'Preto: Cu(OH)₂ perdeu água e virou CuO.', sulfato: 'Azul de novo: CuSO₄.', cobre: 'Líquido sem cor e sólido avermelhado: o cobre voltou a ser metal.' } as Record<string, string>)[this.especie];
    this.feito(t + p);
  }

  // ---------- fim ----------
  secar(): boolean {
    if (!this.livre()) return false;
    if (this.especie !== 'cobre' || this.x < 1) return this.nao('Ainda não há cobre para secar.');
    if (this.seco) return this.nao('Já está seco.');
    if (!this.quase) return this.nao('Verta o líquido antes.');
    if (this.zn > 0.02) { if (this.modo !== 'livre') return this.nao('Ainda há zinco no meio do cobre: falta o HCl.'); this.erro('zinco'); }
    if (this.modo !== 'livre' && !this.enxagues) return this.nao('Enxágue antes de secar.');
    this.seco = true; this.V = 0;
    return this.feito('Seco no banho quente (aqui, acelerado).');
  }
  pesar(): boolean {
    if (this.massa0 === null) return this.pesarFio();
    if (this.especie !== 'cobre' || this.x < 1) return this.nao('O cobre ainda não voltou a ser metal.');
    if (!this.quase && !this.seco) return this.nao('Verta o líquido antes.');
    if (this.zn > 0.02) this.erro('zinco');
    const g = massaFinal(this.mmol * (1 - SIM.perda_transferencia), this.zn, !this.seco);
    this.pesagem = { g: Math.round(g * 1e4) / 1e4, umido: !this.seco, zn: this.zn > 0.02 };
    const r = this.pesagem.g / this.massa0, t = `${fmt(this.pesagem.g, 4)} g, ${fmt(r * 100, 0)}% do começo`;
    if (this.pesagem.umido) { this.erro('umido'); return this.feito(`${t}. Está úmido: parte disso é água. Seque e pese de novo.`, 'erro'); }
    return this.feito(this.pesagem.zn ? `${t}. Há zinco no meio.` : `${t}.${r < 0.9 ? ' O que falta saiu com os líquidos.' : ' Quase tudo voltou.'}`, this.pesagem.zn ? 'aviso' : 'certo');
  }
  descartar(item: 'liquidos' | 'cobre', destino: string): boolean {
    if (!this.pesagem || this.pesagem.umido || this.fora.includes(item)) return this.nao('Não há o que recolher aí ainda.');
    if (destino !== (item === 'liquidos' ? 'metais' : 'solidos')) {
      this.erro('destino');
      this.avisar('erro', item === 'cobre' ? 'O cobre é um sólido: recipiente de sólidos. Dá até para reaproveitar.' : destino === 'pia' ? 'Na pia, não: zinco e cobre dissolvidos matam a vida na água.' : 'São líquidos com metais: bombona de metais pesados.');
      return false;
    }
    this.fora = [...this.fora, item];
    return this.feito(this.fora.length === 2 ? 'Tudo recolhido.' : item === 'liquidos' ? 'Líquidos nos metais pesados. Falta o cobre.' : 'Cobre nos sólidos. Faltam os líquidos.');
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, massa0: null, especie: 'metal', x: 0, diluido: false, fio: 0, perdido: 0, V: 0, susp: 0, tilt: 0, T: SIM.T_sala_C,
      aquecendo: false, agitando: false, coletado: 0, lavagens: 0, vertidas: 0, zn: 0, hcl: false, enxagues: 0, seco: false, pesagem: null, previsao: null, palpites: [], semAgitar: 0, fora: [], erros: [], antes: 0,
    });
  }

  // ---------- demonstração ----------
  esperar(ate: () => boolean) { for (let i = 0; i < 600 && !ate(); i++) this.passar(0.05); }
  verterTudo(t = 0.55) {
    this.esperar(() => this.susp < 0.02);
    if (!this.inclinar(t)) return;
    for (let i = 0; i < 600 && !this.quase; i++) this.passar(0.03);
    this.inclinar(0);
  }
  private passo(cor: Cor, r: Reagente) { this.prever(cor); this.juntar(r); this.esperar(() => !this.reagindo); }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'pesar', executar: () => { this.pesarFio(); } },
      { id: 'nitrato', executar: () => { this.passo('azul', 'hno3'); this.diluir(); } },
      { id: 'hidroxido', executar: () => this.passo('pastel', 'naoh') },
      { id: 'oxido', executar: () => { this.prever('preto'); if (!this.agitando) this.agitar(); this.aquecer(); this.esperar(() => this.especie === 'oxido' && this.x >= 1); } },
      { id: 'verter', executar: () => { this.aquecer(); this.agitar(); this.verterTudo(); this.diluir(); this.verterTudo(); } },
      { id: 'sulfato', executar: () => this.passo('azul', 'h2so4') },
      { id: 'cobre', executar: () => this.passo('cobre', 'zn') },
      { id: 'limpar', executar: () => { this.verterTudo(); this.juntar('hcl'); this.esperar(() => this.zn === 0); this.verterTudo(); this.diluir(); this.verterTudo(); } },
      { id: 'balanca', executar: () => { this.secar(); this.pesar(); } },
      { id: 'residuos', executar: () => { this.descartar('liquidos', 'metais'); this.descartar('cobre', 'solidos'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
