// ============================================================
// aldolica-cruzada.svelte.ts — o MOTOR da síntese da dibenzalacetona: base, previsão, duas seringas, duas adições,
// filtração com lavagens, recristalização, fusão, RMN e resíduos. Química em src/lab/modelos/aldolica-cruzada.ts.
// ============================================================
import d from '../../data/lab/aldolica-cruzada.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { J_HZ, conversao, faixaFusao, impureza_pct, massa, razao, recristalizar, solido, teorico_g } from '../modelos/aldolica-cruzada';

export const SIM = d.simulacao;
export type Residuo = 'filtrado' | 'mae' | 'tubo';
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. A base queima, e os solventes pegam fogo.' },
  { id: 'base', titulo: 'Preparar a base', instrucao: 'Verta a solução de NaOH em água e etanol no Erlenmeyer e ligue a agitação, sem aquecer.' },
  { id: 'prever', titulo: 'Prever', instrucao: 'A acetona tem CH₃ dos dois lados. Quantos benzaldeídos cada acetona vai prender?' },
  { id: 'medir', titulo: 'Medir', instrucao: 'Puxe os êmbolos até a proporção da sua receita: dois benzaldeídos para cada acetona. Depois, misture os dois.' },
  { id: 'juntar', titulo: 'Juntar', instrucao: 'Ponha metade da mistura na base, espere 15 min e ponha o resto. Olhe a cor.' },
  { id: 'filtrar', titulo: 'Filtrar e lavar', instrucao: 'Verta no Büchner e lave com água até o papel indicador deixar de azular.' },
  { id: 'pesar', titulo: 'Secar e pesar', instrucao: 'Seque ao ar e pese o sólido bruto. Guarde uma pitada para a fusão.' },
  { id: 'recristalizar', titulo: 'Recristalizar', instrucao: 'Dissolva o bruto em acetato de etila quente, esfrie e filtre.' },
  { id: 'fusao', titulo: 'Comparar as fusões', instrucao: 'Meça as duas faixas: a do bruto e a dos cristais.' },
  { id: 'rmn', titulo: 'RMN', instrucao: 'Ponha a amostra no tubo e meça a distância entre as duas linhas de um dubleto.' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'Três resíduos, três bombonas. Um deles tem cloro.' },
];
export const NOMES_ERROS: Record<string, string> = {
  acetona: 'acetona demais (parou na benzalacetona)',
  benzaldeido: 'benzaldeído demais (produto pegajoso)',
  parado: 'mistura sem agitação (reação lenta e desigual)',
  pressa: 'filtração antes de a reação terminar',
  semLavar: 'sólido com soda',
  umido: 'pesagem com o sólido molhado',
  destino: 'resíduo no destino errado',
};
export const DESTINOS = [
  { id: 'aquoso', nome: 'Aquosos' },
  { id: 'organico', nome: 'Orgânicos sem cloro' },
  { id: 'halogenado', nome: 'Halogenados' },
] as const;
const CERTO: Record<Residuo, string> = { filtrado: 'aquoso', mae: 'organico', tubo: 'halogenado' };

export class BancadaAldolica extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  base = $state(false);
  agitando = $state(false);
  prev = $state<number | null>(null);
  benz = $state(0);
  acet = $state(0);
  misturada = $state(false);
  /** metades da mistura já postas na base e minutos simulados desde cada uma */
  metades = $state(0);
  min1 = $state(0);
  min2 = $state(0);
  coleta = $state<{ conv: number } | null>(null);
  lavagens = $state(0);
  seco = $state(false);
  pesagem = $state<{ g: number; umido: boolean } | null>(null);
  puro = $state<{ g: number; imp_pct: number } | null>(null);
  pfBruto = $state<[number, number] | null>(null);
  pfPuro = $state<[number, number] | null>(null);
  tubo = $state(false);
  J = $state<number | null>(null);
  fora = $state<Residuo[]>([]);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get razao() { return razao(this.benz, this.acet); }
  get noAlvo() { return this.razao >= SIM.razao_min && this.razao <= SIM.razao_max && this.benz >= 1; }
  get teorico() { return teorico_g(this.benz, this.acet); }
  /** fração do total já convertida, com as duas metades contadas à parte */
  get conv() { return this.metades === 0 ? 0 : (conversao(this.min1) + (this.metades > 1 ? conversao(this.min2) : 0)) / 2; }
  get pH() { return SIM.pH_lavagem[Math.min(this.lavagens, SIM.pH_lavagem.length - 1)]; }
  get bruto() { return this.coleta ? solido(this.benz, this.acet, this.coleta.conv, this.lavagens) : null; }
  get rendimento() { return this.pesagem && !this.pesagem.umido ? this.pesagem.g / this.teorico : null; }
  get rendFinal() { return this.puro ? this.puro.g / this.teorico : null; }
  /** fração de benzalacetona na amostra que vai ao RMN */
  get fracBA() { const s = this.bruto; if (!s || !(s.dba + s.ba)) return 0; const f = s.ba / (s.dba + s.ba); return this.puro ? (f < 0.05 ? 0 : f * 0.3) : f; }
  /** minutos de espera da metade em curso, já cumpridos? */
  get pronta() { return this.metades === 1 ? this.min1 >= SIM.espera_min[0] : this.metades === 2 && this.min2 >= SIM.espera_min[1]; }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'base': return this.base && this.agitando;
      case 'prever': return this.prev !== null || this.metades > 0;
      case 'medir': return this.misturada;
      case 'juntar': return (this.metades === 2 && this.pronta) || !!this.coleta;
      case 'filtrar': return !!this.coleta && (this.pH <= SIM.pH_neutro || this.seco);
      case 'pesar': return !!this.pesagem && !this.pesagem.umido;
      case 'recristalizar': return !!this.puro;
      case 'fusao': return !!this.pfBruto && !!this.pfPuro;
      case 'rmn': return this.J !== null;
      case 'residuos': return this.fora.length === 3;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }
  private livre(): boolean {
    if (!this.fichasLidas) { this.avisar('erro', 'Antes, leia as fichas e ponha óculos, jaleco e luvas.'); return false; }
    return true;
  }
  private feito(texto: string, tipo: Mensagem['tipo'] = 'certo') { this.avisar(tipo, texto); this.conferir(); return true; }

  // ---------- base e seringas ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  porBase(): boolean {
    if (!this.livre()) return false;
    if (this.base) return this.nao('A base já está no Erlenmeyer.');
    this.base = true;
    return this.feito('2,5 g de NaOH em 25 mL de água e 20 mL de etanol. O etanol dissolve o benzaldeído, que a água sozinha não dissolve.');
  }
  agitar(): boolean {
    if (!this.livre()) return false;
    if (!this.base) return this.nao('Antes, ponha a base no Erlenmeyer.');
    this.agitando = !this.agitando;
    this.mensagem = null;
    this.conferir();
    return true;
  }
  prever(n: number): boolean {
    if (this.metades) return this.nao('A reação já começou: agora é olhar.');
    this.prev = n;
    return this.feito(n === 2 ? 'Dois: um de cada lado. Meça para dar dois benzaldeídos por acetona.' : n === 1 ? 'Palpite marcado: um. Compare com o desenho: a acetona tem dois lados livres.' : 'Palpite marcado: três. Conte no desenho quantos lados a acetona oferece.', n === 2 ? 'certo' : 'aviso');
  }
  medir(qual: 'benz' | 'acet', mL: number): boolean {
    if (this.misturada) return this.nao('Os dois já estão misturados.');
    this[qual] = Math.round(Math.max(0, Math.min(SIM.V_max_mL, mL)) / SIM.passo_mL) * SIM.passo_mL;
    return true;
  }
  misturar(): boolean {
    if (!this.livre()) return false;
    if (this.misturada) return this.nao('Já estão misturados.');
    if (!this.benz || !this.acet) return this.nao('Falta encher uma das seringas.');
    if (!this.noAlvo && this.modo !== 'livre') return this.nao(this.razao < SIM.razao_min ? 'Falta benzaldeído: há acetonas com um lado vazio.' : this.razao > SIM.razao_max ? 'Sobra benzaldeído: o excesso deixa o produto pegajoso.' : 'Pouco reagente para uma síntese. Puxe mais.');
    this.misturada = true;
    if (this.razao < SIM.razao_min) this.erro('acetona');
    if (this.razao > SIM.razao_pegajoso) this.erro('benzaldeido');
    return this.feito(`Misturados: ${fmt(this.razao, 1)} benzaldeídos por acetona. Sem base, nada reage.`, this.noAlvo ? 'certo' : 'aviso');
  }

  // ---------- reação ----------
  juntar(): boolean {
    if (!this.livre()) return false;
    if (!this.misturada) return this.nao('Antes, meça e misture o benzaldeído e a acetona.');
    if (!this.base) return this.nao('Falta a base no Erlenmeyer: sem ela, nada reage.');
    if (this.metades === 2) return this.nao('A seringa está vazia.');
    if (this.coleta) return this.nao('A mistura já foi filtrada.');
    if (this.metades === 1 && !this.pronta && this.modo !== 'livre') return this.nao('Espere os 15 min da primeira metade.');
    if (!this.agitando) this.erro('parado');
    this.metades++;
    this.avisar(this.agitando ? 'certo' : 'aviso', !this.agitando ? 'Sem agitação, o benzaldeído fica em gotas no fundo e reage devagar.' : this.metades === 1 ? 'Metade dentro. Olhe a cor nos primeiros minutos.' : 'Tudo dentro. Mais 30 min de agitação.');
    return true;
  }
  /** `dt` segundos de tela; o relógio da reação corre a SIM.min_por_s minutos por segundo */
  passar(dt: number) {
    if (!this.metades || this.coleta) return;
    const m = dt * SIM.min_por_s * (this.agitando ? 1 : 0.25), antes = this.pronta;
    if (this.metades === 1 && this.min1 < SIM.espera_min[0]) {
      const turva = this.min1 < SIM.turva_min && this.min1 + m >= SIM.turva_min;
      this.min1 = Math.min(SIM.espera_min[0], this.min1 + m);
      if (turva) this.avisar('certo', 'Nuvem amarela: o produto já passou do que o líquido dissolve.');
    } else if (this.metades === 2 && this.min2 < SIM.espera_min[1]) {
      this.min1 += m;
      this.min2 = Math.min(SIM.espera_min[1], this.min2 + m);
    }
    if (!antes && this.pronta) this.feito(this.metades === 1 ? '15 min: flocos amarelos. Agora, a outra metade.' : this.razao > SIM.razao_pegajoso ? '45 min: uma massa amarela e pegajosa. Sobrou benzaldeído.' : '45 min: uma papa amarela. Hora de filtrar.', this.metades === 2 && this.razao > SIM.razao_pegajoso ? 'aviso' : 'certo');
  }

  // ---------- filtração, lavagem e massa ----------
  filtrar(): boolean {
    if (!this.livre()) return false;
    if (this.coleta) return this.nao('O sólido já está no funil.');
    if (this.conv < 0.1) return this.nao('Ainda não há sólido para filtrar.');
    const cedo = this.metades < 2 || !this.pronta;
    if (cedo && this.modo !== 'livre') return this.nao(this.metades < 2 ? 'Falta a outra metade da mistura.' : 'Espere os 30 min: ainda há benzalacetona no caminho.');
    if (cedo) this.erro('pressa');
    this.coleta = { conv: this.conv };
    return this.feito('Sólido amarelo no papel. O líquido que passou está cheio de soda.', cedo ? 'aviso' : 'certo');
  }
  lavar(): boolean {
    if (!this.coleta) return this.nao('Primeiro, o sólido no funil.');
    if (this.seco || this.pesagem) return this.nao('O sólido já foi seco ou pesado.');
    if (this.pH <= SIM.pH_neutro) return this.nao('O papel já não azula: pode secar.');
    this.lavagens++;
    return this.feito(this.pH <= SIM.pH_neutro ? `pH ${fmt(this.pH, 1)}: a soda saiu. O produto não se dissolve em água e ficou todo no papel.` : `O papel indicador ainda azula: pH ${fmt(this.pH, 0)}. Mais uma.`, this.pH <= SIM.pH_neutro ? 'certo' : 'aviso');
  }
  secar(): boolean {
    if (!this.coleta) return this.nao('Primeiro, o sólido no funil.');
    if (this.seco) return this.nao('Já está seco.');
    if (this.pH > SIM.pH_neutro) { if (this.modo !== 'livre') return this.nao('O papel ainda azula: lave antes de secar.'); this.erro('semLavar'); }
    this.seco = true;
    return this.feito('Seco ao ar até a massa parar de cair (aqui, acelerado).');
  }
  pesar(): boolean {
    const s = this.bruto;
    if (!s) return this.nao('Ainda não há sólido para pesar.');
    if (this.puro) return this.nao('O bruto já foi recristalizado.');
    const umido = !this.seco;
    this.pesagem = { g: Math.round(massa(s) * (umido ? 1 + SIM.agua_no_solido : 1) * 1e4) / 1e4, umido };
    const g = fmt(this.pesagem.g, 2);
    if (umido) { this.erro('umido'); return this.feito(`${g} g: mais do que os ${fmt(this.teorico, 2)} g possíveis. É água. Seque e pese de novo.`, 'erro'); }
    return this.feito(`${g} g de bruto: ${fmt(this.rendimento! * 100, 0)}% dos ${fmt(this.teorico, 2)} g possíveis.`);
  }

  // ---------- pureza ----------
  recristalizar(): boolean {
    if (!this.livre()) return false;
    if (this.puro) return this.nao('Já recristalizado.');
    if (!this.pesagem || this.pesagem.umido) return this.nao('Antes, seque e pese o bruto.');
    this.puro = recristalizar(this.bruto!);
    return this.feito(`Cristais: ${fmt(this.puro.g, 2)} g. Um quinto ficou no acetato de etila, com as impurezas.`);
  }
  medirPf(qual: 'bruto' | 'puro'): boolean {
    if (qual === 'bruto' ? !this.pesagem || this.pesagem.umido : !this.puro) return this.nao(qual === 'bruto' ? 'Antes, seque e pese o bruto.' : 'Ainda não há cristais recristalizados.');
    const f = faixaFusao(qual === 'bruto' ? impureza_pct(this.bruto!) : this.puro!.imp_pct);
    if (qual === 'bruto') this.pfBruto = f; else this.pfPuro = f;
    return this.feito(`${qual === 'bruto' ? 'Bruto' : 'Cristais'}: ${fmt(f[0], 1)} a ${fmt(f[1], 1)} °C.${this.pfBruto && this.pfPuro && f[1] - f[0] < 2 ? ' Mais alta e mais estreita: está pura.' : ''}`);
  }
  porTubo(): boolean {
    if (!this.livre()) return false;
    if (this.tubo) return this.nao('O espectro já está no painel.');
    if (!this.puro && (this.modo !== 'livre' || !this.pesagem || this.pesagem.umido)) return this.nao('Antes, prepare um sólido seco e puro.');
    this.tubo = true;
    return this.feito(this.fracBA > 0.02 ? 'Espectro pronto. Há um pico sozinho em 2,4 ppm: um CH₃ que não reagiu.' : 'Espectro pronto. Nenhum pico perto de 2 ppm: não sobrou CH₃.');
  }
  medirJ(hz: number): boolean {
    if (!this.tubo) return false;
    if (Math.abs(hz - J_HZ) > 1.2) return this.nao(`${fmt(hz, 1)} Hz: os traços ainda não estão no topo das duas linhas.`);
    this.J = hz;
    return this.feito(`J = ${fmt(hz, 1)} Hz: os dois H estão em lados opostos da C=C. É trans.`);
  }

  // ---------- resíduos ----------
  descartar(item: Residuo, destino: string): boolean {
    const existe = item === 'filtrado' ? !!this.coleta : item === 'mae' ? !!this.puro : this.tubo;
    if (!existe || this.fora.includes(item)) return this.nao('Não há o que recolher aí ainda.');
    if (destino !== CERTO[item]) {
      this.erro('destino');
      this.avisar('erro', item === 'tubo' ? 'O CDCl₃ é clorofórmio com deutério: tem cloro. Vai para os halogenados.' : item === 'mae' ? 'O acetato de etila não tem cloro e pega fogo: orgânicos sem cloro.' : 'O filtrado é água com soda e um pouco de etanol: aquosos, para neutralizar.');
      return false;
    }
    this.fora = [...this.fora, item];
    return this.feito(this.fora.length === 3 ? 'Tudo recolhido.' : item === 'filtrado' ? 'Filtrado nos aquosos, para neutralizar depois.' : item === 'mae' ? 'Acetato de etila nos orgânicos sem cloro.' : 'Tubo nos halogenados.');
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, base: false, agitando: false, prev: null, benz: 0, acet: 0, misturada: false, metades: 0, min1: 0, min2: 0,
      coleta: null, lavagens: 0, seco: false, pesagem: null, puro: null, pfBruto: null, pfPuro: null, tubo: false, J: null, fora: [], erros: [],
    });
  }

  // ---------- demonstração ----------
  esperar() { for (let i = 0; i < 400 && !this.pronta; i++) this.passar(0.1); }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'base', executar: () => { this.porBase(); this.agitar(); } },
      { id: 'prever', executar: () => { this.prever(2); } },
      { id: 'medir', executar: () => { this.medir('benz', SIM.alvo_benz_mL); this.medir('acet', SIM.alvo_acet_mL); this.misturar(); } },
      { id: 'metade', executar: () => { this.juntar(); this.esperar(); } },
      { id: 'resto', executar: () => { this.juntar(); this.esperar(); } },
      { id: 'filtrar', executar: () => { this.filtrar(); while (this.pH > SIM.pH_neutro) this.lavar(); } },
      { id: 'pesar', executar: () => { this.secar(); this.pesar(); } },
      { id: 'recristalizar', executar: () => { this.recristalizar(); } },
      { id: 'fusao', executar: () => { this.medirPf('bruto'); this.medirPf('puro'); } },
      { id: 'rmn', executar: () => { this.porTubo(); this.medirJ(J_HZ); } },
      { id: 'residuos', executar: () => { this.descartar('filtrado', 'aquoso'); this.descartar('mae', 'organico'); this.descartar('tubo', 'halogenado'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
