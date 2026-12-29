// ============================================================
// recristalizacao.svelte.ts — o MOTOR da recristalização: medir o ponto de fusão do bruto, escolher a água, tratar com
// carvão, filtrar a quente, esfriar, filtrar a frio, secar, pesar e medir de novo.
// Química em src/lab/modelos/recristalizacao.ts; números em src/data/lab/recristalizacao-acetanilida.json.
// ============================================================
import d from '../../data/lab/recristalizacao-acetanilida.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { PF, cabe, faixaFusao, filtrarQuente, recuperacaoMaxima, volumeMinimo, type Faixa } from '../modelos/recristalizacao';

export const SIM = d.simulacao;
export const AC = SIM.acetanilida_g;
export type OndeA = 'chapa' | 'bancada' | 'vazio';
export type OndeB = 'funil' | 'bancada' | 'gelo' | 'vazio';

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia a ficha e confirme óculos, jaleco e luvas. O maior risco aqui é queimadura: água e vidro a 100 °C.' },
  { id: 'pf-bruto', titulo: 'Fusão do bruto', instrucao: 'Meça a faixa de fusão do sólido bege. Ela é a prova de que ele está impuro.' },
  { id: 'agua', titulo: 'Dissolver', instrucao: 'Com o Erlenmeyer na chapa, junte água fervente aos poucos e pare quando a acetanilida sumir. Um pouco de folga ajuda na filtração; demais, leva produto embora.' },
  { id: 'carvao', titulo: 'Carvão', instrucao: 'Tire o frasco da chapa e espere parar de ferver. Junte o carvão e volte à chapa para ferver de novo.' },
  { id: 'filtrar', titulo: 'Filtrar a quente', instrucao: 'Aqueça o funil com água fervente e, logo em seguida, passe a solução pelo papel pregueado.' },
  { id: 'resfriar', titulo: 'Cristalizar', instrucao: 'Deixe esfriar na bancada. Se nada aparecer, raspe o vidro com o bastão. Só depois leve ao gelo.' },
  { id: 'buchner', titulo: 'Filtrar a frio', instrucao: 'Verta os cristais no Büchner com o vácuo ligado e lave com pouca água gelada.' },
  { id: 'secar', titulo: 'Secar e pesar', instrucao: 'Deixe o ar passar pelos cristais até secar. Água pesa, e o sólido molhado parece render mais.' },
  { id: 'pf-final', titulo: 'Fusão do purificado', instrucao: 'Meça a faixa outra vez e compare com a do bruto.' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'O papel com carvão vai para os sólidos; a água-mãe, para a bombona de aquosos.' },
];
export const NOMES_ERROS: Record<string, string> = {
  transbordou: 'carvão no líquido fervendo (transbordou)',
  pouca: 'água de menos (sobrou acetanilida sem dissolver)',
  demais: 'água demais (mais produto ficou na água fria)',
  semCarvao: 'filtração sem carvão (o corante passou)',
  funilFrio: 'funil frio (cristalizou no papel)',
  rapido: 'direto no gelo (cristais pequenos, com impureza presa)',
  lavouQuente: 'lavagem com água quente (dissolveu cristais)',
  umido: 'medida com o sólido molhado',
  pia: 'resíduo na pia',
};
export const DESTINOS = [
  { id: 'aquoso', nome: 'Aquosos' },
  { id: 'solidos', nome: 'Sólidos contaminados' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;

export class BancadaRecristalizacao extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  pfBruto = $state<Faixa | null>(null);
  // ---- Erlenmeyer 1, na chapa ----
  ondeA = $state<OndeA>('chapa');
  V = $state(0);
  vertendo = $state(false);
  T = $state(SIM.T_sala_C);
  /** g de acetanilida dissolvida e perdida no transbordo */
  dissolvida = $state(0);
  transbordada = $state(0);
  carvao = $state(false);
  ferveu = $state(false);
  funilQuente = $state(false);
  // ---- Erlenmeyer 2, com o filtrado ----
  ondeB = $state<OndeB>('vazio');
  filtrado = $state<{ m: number; V: number; semDissolver: number; papel: number; limpo: boolean } | null>(null);
  Tb = $state(SIM.T_sala_C);
  frio = $state<'lento' | 'rapido' | null>(null);
  cristais = $state(0);
  // ---- Büchner e produto ----
  torta = $state<{ m: number; mae: number; manual: number } | null>(null);
  lavagem = $state<'gelada' | 'quente' | null>(null);
  lavada = $state(0);
  seco = $state(0);
  /** o que a balança marcou, e se estava seco */
  pesagem = $state<{ g: number; umido: boolean } | null>(null);
  pfFinal = $state<(Faixa & { umido: boolean }) | null>(null);
  papelFora = $state(false);
  maeFora = $state(false);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get restante() { return this.ondeA === 'vazio' ? 0 : Math.max(0, AC - this.transbordada - this.dissolvida); }
  get dissolvidoTudo() { return this.V > 0 && this.restante < 0.01; }
  get fervendo() { return this.ondeA === 'chapa' && this.V > 0 && this.T > 98.5; }
  get resfriado() { return this.Tb < SIM.T_sala_C + 1; }
  get impureza(): number {
    const i = SIM.impureza_pct;
    return i.base + (this.filtrado?.limpo ? 0 : i.sem_carvao) + (this.frio === 'rapido' ? i.rapido : 0) + (this.lavagem ? 0 : i.sem_lavar);
  }
  get produto() { return this.torta ? Math.max(0, this.torta.m - this.lavada) : 0; }
  get recuperacao(): number | null { return this.pesagem && !this.pesagem.umido ? this.pesagem.g / AC : null; }
  get maxima() { return this.V ? recuperacaoMaxima(AC, this.V) : null; }
  /** para onde foi cada grama de acetanilida */
  get balanco(): { id: string; nome: string; g: number }[] {
    const f = this.filtrado, t = this.torta;
    if (!f || !t) return [];
    return [
      { id: 'produto', nome: 'cristais', g: this.produto },
      { id: 'mae', nome: 'água fria', g: t.mae + this.lavada },
      { id: 'papel', nome: 'papel do funil', g: f.papel + f.semDissolver },
      { id: 'fora', nome: 'transbordou', g: this.transbordada },
      { id: 'mao', nome: 'vidro e espátula', g: t.manual },
    ].filter((x) => x.g > 0.004);
  }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'pf-bruto': return !!this.pfBruto;
      case 'agua': return (this.dissolvidoTudo && !this.vertendo && this.fervendo) || !!this.filtrado;
      case 'carvao': return (this.carvao && this.ferveu) || !!this.filtrado;
      case 'filtrar': return !!this.filtrado;
      case 'resfriar': return (this.cristais > 0 && this.ondeB === 'gelo') || !!this.torta;
      case 'buchner': return !!this.torta && !!this.lavagem;
      case 'secar': return !!this.pesagem && !this.pesagem.umido;
      case 'pf-final': return !!this.pfFinal && !this.pfFinal.umido;
      case 'residuos': return this.papelFora && this.maeFora;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private livre(): boolean {
    if (!this.fichasLidas) { this.avisar('erro', 'Antes, leia a ficha e ponha óculos, jaleco e luvas.'); return false; }
    return true;
  }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }

  // ---------- ponto de fusão ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  medirPF(): Faixa | null {
    if (!this.livre()) return null;
    if (!this.pfBruto) {
      this.pfBruto = faixaFusao(SIM.impureza_pct.bruto);
      const f = this.pfBruto;
      this.avisar('certo', `De ${fmt(f.ini, 1)} a ${fmt(f.fim, 1)} °C. A acetanilida pura funde a ${fmt(PF, 2)}, quase de uma vez.`);
      this.conferir();
      return f;
    }
    if (!this.torta) { this.nao('O bruto já foi medido. O aparelho volta no fim, com os cristais.'); return null; }
    const umido = this.seco < 1, f = faixaFusao(this.impureza, umido);
    this.pfFinal = { ...f, umido };
    if (umido) { this.erro('umido'); this.avisar('erro', `De ${fmt(f.ini, 1)} a ${fmt(f.fim, 1)} °C: a água funciona como impureza. Seque e meça de novo.`); return f; }
    const larg = f.fim - f.ini;
    this.avisar(larg < 2 ? 'certo' : 'aviso', larg < 2 ? `De ${fmt(f.ini, 1)} a ${fmt(f.fim, 1)} °C: faixa estreita e no lugar certo. O sólido está puro.` : `De ${fmt(f.ini, 1)} a ${fmt(f.fim, 1)} °C: melhorou, mas a faixa ainda é larga. Sobrou impureza.`);
    this.conferir();
    return f;
  }

  // ---------- dissolver ----------
  /** abre ou fecha o fio de água da chaleira */
  verter(liga = !this.vertendo): boolean {
    if (!liga) { if (this.vertendo) { this.vertendo = false; this.relatarAgua(); this.conferir(); } return true; }
    if (!this.livre()) return false;
    if (!this.pfBruto && this.modo !== 'livre') return this.nao('Antes, meça a faixa de fusão do bruto. Depois não dá mais para comparar.');
    if (this.ondeA !== 'chapa') return this.nao(this.ondeA === 'vazio' ? 'O primeiro frasco já foi usado.' : 'Volte o Erlenmeyer à chapa: a água fervente rende mais com ele quente.');
    if (this.V >= SIM.V_max_mL) return this.nao('O Erlenmeyer está cheio.');
    this.mensagem = null;
    this.vertendo = true;
    return true;
  }
  private relatarAgua() {
    const V = this.V, min = volumeMinimo(AC);
    if (V < min) this.avisar('aviso', `${fmt(V, 0)} mL: ainda há acetanilida no fundo. Junte mais um pouco.`);
    else if (V < min * 1.14) this.avisar('certo', `${fmt(V, 0)} mL: a acetanilida dissolveu, no limite. Uma folga de uns 15 mL evita que ela cristalize no funil.`);
    else if (V <= 135) this.avisar('certo', `${fmt(V, 0)} mL: tudo dissolvido, com uma folga pequena. Os grãos que sobraram são impureza insolúvel.`);
    else { this.erro('demais'); this.avisar('aviso', `${fmt(V, 0)} mL é bem mais que o necessário. Na água fria vão ficar ${fmt(cabe(V, 20), 2)} g de produto.`); }
    if (V <= 135) this.erros = this.erros.filter((e) => e !== 'demais');
  }
  /** passagem do tempo: água entrando, frascos aquecendo ou esfriando, sólido dissolvendo */
  passar(dt: number) {
    const k = 1 - Math.exp(-dt / SIM.tau_s);
    if (this.vertendo) {
      this.V = Math.min(SIM.V_max_mL, this.V + SIM.vazao_mL_s * dt);
      if (this.V >= SIM.V_max_mL) this.verter(false);
    }
    if (this.ondeA !== 'vazio' && this.V > 0) {
      const alvo = this.ondeA === 'chapa' ? 100 : 72;
      if (Math.abs(alvo - this.T) > 0.05) this.T += (alvo - this.T) * k * (this.ondeA === 'chapa' ? 1 : 0.35);
      const teto = Math.min(AC - this.transbordada, cabe(this.V, 100));
      if (this.ondeA === 'chapa' && this.dissolvida < teto) {
        this.dissolvida = Math.min(teto, this.dissolvida + (teto - this.dissolvida) * k + 0.02 * dt);
      }
      if (this.carvao && !this.ferveu && this.fervendo) { this.ferveu = true; if (!this.transbordada) this.avisar('certo', 'Ferveu de novo, com o corante preso no carvão. Agora, rápido: filtrar a quente.'); }
      this.conferir();
    }
    if (this.ondeB === 'gelo' || (this.ondeB === 'bancada' && this.frio)) {
      const alvo = this.ondeB === 'gelo' ? 2 : SIM.T_sala_C, antes = this.resfriado;
      if (Math.abs(this.Tb - alvo) > 0.05) this.Tb += (alvo - this.Tb) * k * (this.ondeB === 'gelo' ? 1.2 : 0.6);
      if (this.frio === 'rapido') this.cristais = Math.min(1, Math.max(0, (75 - this.Tb) / 55));
      else if (!antes && this.resfriado && !this.cristais) this.avisar('aviso', 'Está a 20 °C e continua límpida: supersaturada. Falta um ponto de partida para o cristal. Raspe o vidro.');
      else if (this.cristais > 0 && this.cristais < 1) this.cristais = Math.min(1, this.cristais + 0.35 * dt);
    }
  }

  // ---------- carvão e filtração a quente ----------
  moverA(destino: 'chapa' | 'bancada'): boolean {
    if (!this.livre()) return false;
    if (this.ondeA === 'vazio' || this.ondeA === destino) return false;
    if (this.vertendo) this.verter(false);
    this.ondeA = destino;
    this.mensagem = null;
    return true;
  }
  porCarvao(): boolean {
    if (!this.livre()) return false;
    if (this.carvao) return this.nao('O carvão já está na solução.');
    if (this.ondeA === 'vazio' || !this.V) return this.nao('Antes, dissolva a acetanilida.');
    if (!this.dissolvidoTudo) return this.nao('Ainda há acetanilida no fundo. Com o carvão preto na solução, não daria mais para ver.');
    this.carvao = true;
    this.ferveu = false;
    if (this.T > SIM.T_segura_carvao_C) {
      this.transbordada = AC * SIM.perda_fervura;
      this.dissolvida -= this.transbordada;
      this.erro('transbordou');
      this.avisar('erro', `Transbordou! Cada grão de carvão soltou bolhas de uma vez, e ${fmt(this.transbordada, 1)} g foram parar na chapa. Da próxima, tire do fogo e espere.`);
    } else this.avisar('certo', 'Sem susto. Volte à chapa e deixe ferver outra vez.');
    this.conferir();
    return true;
  }
  aquecerFunil(): boolean {
    if (!this.livre()) return false;
    if (this.filtrado) return this.nao('A filtração a quente já foi feita.');
    this.funilQuente = true;
    this.avisar('certo', 'Funil e papel quentes. Descarte essa água e filtre já.');
    return true;
  }
  filtrar(): boolean {
    if (!this.livre()) return false;
    if (this.filtrado) return this.nao('A filtração a quente já foi feita.');
    if (!this.V) return this.nao('Ainda não há solução para filtrar.');
    if (this.ondeA !== 'chapa' || !this.fervendo) return this.nao('A solução esfriou. Volte à chapa até ferver: o que cristalizar agora fica no papel.');
    if (this.carvao && !this.ferveu) return this.nao('Deixe ferver com o carvão antes de filtrar.');
    if (!this.carvao) this.erro('semCarvao');
    if (!this.funilQuente) this.erro('funilFrio');
    const semDissolver = this.restante, r = filtrarQuente(this.dissolvida, this.V, this.funilQuente ? SIM.T_funil_quente_C : SIM.T_funil_frio_C);
    if (semDissolver > 0.05) this.erro('pouca');
    this.filtrado = { m: r.passa, V: this.V, semDissolver, papel: r.papel, limpo: this.carvao };
    this.ondeA = 'vazio';
    this.ondeB = 'funil';
    this.Tb = 85;
    const papel = `${fmt(r.papel, 1)} g de acetanilida cristalizaram no papel`;
    if (!this.funilQuente) this.avisar('erro', `Funil frio: ${papel}.`);
    else if (r.papel > 0.05) this.avisar('aviso', `${papel}: faltou folga de água.`);
    else if (!this.carvao) this.avisar('aviso', 'Passou, mas amarelo: sem carvão, o corante foi junto.');
    else this.avisar('certo', 'Carvão e areia no papel, e um filtrado incolor embaixo.');
    this.conferir();
    return true;
  }

  // ---------- cristalizar ----------
  /** `gelo` com a solução ainda quente é o resfriamento rápido */
  resfriar(onde: 'bancada' | 'gelo'): boolean {
    if (!this.filtrado || this.ondeB === 'vazio') return this.nao('Antes, filtre a solução quente.');
    if (this.ondeB === 'gelo') return this.nao('O frasco já está no gelo.');
    if (onde === 'bancada') {
      if (this.frio) return this.nao('Já está esfriando na bancada.');
      this.frio = 'lento';
      this.ondeB = 'bancada';
      this.avisar('certo', 'Esfriando devagar, sem mexer.');
      return true;
    }
    if (this.frio === 'lento' && this.resfriado && !this.cristais) return this.nao('Ainda sem nenhum cristal. Raspe o vidro antes de levar ao gelo.');
    if (!this.frio || (!this.resfriado && !this.cristais)) {
      this.frio = 'rapido';
      this.erro('rapido');
      this.avisar('aviso', 'Nevou dentro do frasco: muitos cristais pequenos de uma vez, com impureza presa entre eles.');
    } else this.avisar('certo', 'No gelo, para terminar. A nossa conta usa a solubilidade a 20 °C, porque não há um valor confiável para mais frio.');
    this.ondeB = 'gelo';
    this.conferir();
    return true;
  }
  raspar(): boolean {
    if (!this.filtrado || this.torta) return this.nao('O bastão serve para raspar o vidro quando a solução fria não cristaliza.');
    if (this.cristais) return this.nao('Já há cristais. Agora é melhor não mexer.');
    if (!this.resfriado) return this.nao('Ainda está quente. Deixe chegar a 20 °C.');
    this.cristais = 0.05;
    this.avisar('certo', 'Apareceram! O risco no vidro serviu de ponto de partida, e os cristais crescem em agulhas e placas.');
    return true;
  }

  // ---------- Büchner ----------
  filtrarFrio(): boolean {
    const f = this.filtrado;
    if (!f || this.torta) return this.nao(f ? 'Os cristais já estão no funil.' : 'Ainda não há cristais.');
    if (this.ondeB !== 'gelo') return this.nao('Leve antes ao gelo.');
    if (this.Tb > 8 || this.cristais < 0.99) return this.nao('Espere o frasco esfriar no gelo.');
    const mae = Math.min(f.m, cabe(f.V, 20)), sai = f.m - mae, manual = sai * SIM.perda_manual;
    this.torta = { m: sai - manual, mae, manual };
    this.ondeB = 'vazio';
    this.seco = 0;
    this.avisar('certo', 'O vácuo puxou a água-mãe. Os cristais ainda estão molhados dela: lave.');
    this.conferir();
    return true;
  }
  lavar(com: 'gelada' | 'quente'): boolean {
    if (!this.torta) return this.nao('Primeiro, os cristais no funil.');
    if (this.lavagem) return this.nao('Uma lavagem basta. Cada mL leva um pouco de produto.');
    if (this.pesagem) return this.nao('Os cristais já saíram do funil.');
    this.lavagem = com;
    this.lavada = com === 'gelada' ? cabe(SIM.lavagem_mL, 20) : Math.min(this.torta.m, cabe(SIM.lavagem_quente_mL, 100));
    if (com === 'quente') { this.erro('lavouQuente'); this.avisar('erro', `A água quente dissolveu ${fmt(this.lavada, 2)} g dos seus cristais.`); }
    else this.avisar('certo', `Água-mãe enxaguada, com só ${fmt(this.lavada, 2)} g de produto junto.`);
    this.conferir();
    return true;
  }
  secar(): boolean {
    if (!this.torta) return this.nao('Primeiro, os cristais no funil.');
    if (this.seco >= 1) return this.nao('Já estão secos.');
    this.seco = 1;
    this.avisar('certo', 'Quase uma hora de ar puxado pelo vácuo (aqui, acelerada): secos e soltos.');
    return true;
  }
  pesar(): boolean {
    if (!this.torta) return this.nao('Ainda não há produto para pesar.');
    const umido = this.seco < 1;
    this.pesagem = { g: Math.round(this.produto * (umido ? 1 + SIM.agua_no_solido : 1) * 1e4) / 1e4, umido };
    if (umido) { this.erro('umido'); this.avisar('erro', `${fmt(this.pesagem.g, 2)} g, mas boa parte é água. Seque e pese de novo.`); }
    else this.avisar('certo', `${fmt(this.pesagem.g, 2)} g: recuperação de ${fmt(this.recuperacao! * 100, 0)}% da acetanilida. Com ${fmt(this.filtrado!.V, 0)} mL de água, o máximo seria ${fmt(this.maxima! * 100, 0)}%.`);
    this.conferir();
    return true;
  }

  // ---------- descarte ----------
  descartar(item: 'papel' | 'mae', destino: string): boolean {
    if (item === 'papel' ? !this.filtrado || this.papelFora : !this.torta || this.maeFora) return this.nao('Não há o que recolher aí ainda.');
    if (destino === 'pia') { this.erro('pia'); this.avisar('erro', item === 'mae' ? 'Na pia, não: a água-mãe leva acetanilida e corante.' : 'Papel e carvão entopem o ralo.'); return false; }
    if (item === 'papel' ? destino !== 'solidos' : destino !== 'aquoso') { this.avisar('erro', item === 'papel' ? 'Papel é sólido: use o recipiente de sólidos.' : 'É quase só água: use a bombona de aquosos.'); return false; }
    if (item === 'papel') this.papelFora = true; else this.maeFora = true;
    this.avisar('certo', this.papelFora && this.maeFora ? 'Tudo recolhido.' : item === 'papel' ? 'Papel nos sólidos. Falta a água-mãe.' : 'Água-mãe nos aquosos. Falta o papel com carvão.');
    this.conferir();
    return true;
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, pfBruto: null, ondeA: 'chapa', V: 0, vertendo: false, T: SIM.T_sala_C, dissolvida: 0, transbordada: 0,
      carvao: false, ferveu: false, funilQuente: false, ondeB: 'vazio', filtrado: null, Tb: SIM.T_sala_C, frio: null, cristais: 0, torta: null, lavagem: null, lavada: 0, seco: 0, pesagem: null, pfFinal: null,
      papelFora: false, maeFora: false, erros: [],
    });
  }

  // ---------- demonstração ----------
  /** deixa o tempo passar de uma vez */
  esperar(s: number) { for (let i = 0; i < s * 10; i++) this.passar(0.1); }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'pf-bruto', executar: () => { this.medirPF(); } },
      { id: 'agua', executar: () => { this.verter(true); while (this.vertendo && this.V < SIM.V_demo_mL) this.passar(0.1); this.verter(false); this.esperar(12); } },
      { id: 'carvao', executar: () => { this.moverA('bancada'); this.esperar(4); this.porCarvao(); } },
      { id: 'ferver', executar: () => { this.moverA('chapa'); this.esperar(10); } },
      { id: 'filtrar', executar: () => { this.aquecerFunil(); this.filtrar(); } },
      { id: 'esfriar', executar: () => { this.resfriar('bancada'); this.esperar(20); } },
      { id: 'raspar', executar: () => { this.raspar(); this.esperar(5); this.resfriar('gelo'); this.esperar(8); } },
      { id: 'buchner', executar: () => { this.filtrarFrio(); this.lavar('gelada'); } },
      { id: 'secar', executar: () => { this.secar(); this.pesar(); } },
      { id: 'pf-final', executar: () => { this.medirPF(); } },
      { id: 'residuos', executar: () => { this.descartar('papel', 'solidos'); this.descartar('mae', 'aquoso'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
