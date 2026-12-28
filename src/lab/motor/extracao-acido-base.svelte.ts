// ============================================================
// extracao-acido-base.svelte.ts — o MOTOR da bancada de extração ácido-base em 3D.
// Estado, etapas, modos e estrelas. Funil, béqueres e balão da fase orgânica são "Fases" do modelo
// (src/lab/modelos/extracao-acido-base.ts): o que se escoa e se mistura decide a pureza dos três sólidos.
// Números: src/data/lab/extracao-acido-base.json.
// ============================================================
import d from '../../data/lab/extracao-acido-base.json';
import { CAPACIDADE_FUNIL } from '../cena/funilLogica';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import { MotorBancada, type Etapa } from './base.svelte';
import {
  acido, aquosaEmbaixo, base, bicarbonato, COMPOSTOS, DADOS, equilibrar, escoar, fracaoMolar, juntar, M, massaDe, misturaDe, misturarPouco,
  perder, pontoDeFusao, pressaoCO2, principal, SOLVENTES, vazia, zero, type Composto, type Fase, type Solvente, type Trio,
} from '../modelos/extracao-acido-base';

export const SIM = d.simulacao;
export const PROTO = d.protocolo;
export const NOME: Record<Composto, string> = { ab: DADOS.ab.nome, na: DADOS.na.nome, nf: DADOS.nf.nome };

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas. A 4-nitroanilina é tóxica, HCl e NaOH são corrosivos e o acetato de etila é inflamável: óculos, luvas, jaleco e capela.' },
  { id: 'pesar', titulo: 'Pesar a mistura', instrucao: 'Tare a balança com o vidro de relógio e pese ≈ 3,0 g da mistura dos três sólidos.' },
  { id: 'dissolver', titulo: 'Dissolver no funil', instrucao: 'Feche a torneira do funil e só então ponha a mistura com 30 mL de solvente.' },
  { id: 'previsao', titulo: 'Prever antes de ver', instrucao: 'Quando entrar a solução aquosa, em que camada ela vai ficar: em cima ou embaixo? Compare as densidades.' },
  { id: 'bicarbonato', titulo: 'Tirar o ácido', instrucao: 'NaHCO₃ 5%: junte 25 mL, inverta e alivie o CO₂, agite, tire a rolha e recolha a camada aquosa no béquer 1. Faça 2 porções.' },
  { id: 'acido', titulo: 'Tirar a amina', instrucao: 'HCl: junte 25 mL, inverta e alivie, agite e recolha a camada aquosa no béquer 2. Faça 3 porções.' },
  { id: 'recolher', titulo: 'Recolher a fase orgânica', instrucao: 'Troque o recipiente pelo Erlenmeyer e escoe o que ficou no funil: é a solução de naftaleno.' },
  { id: 'secar', titulo: 'Secar com Na₂SO₄', instrucao: 'O Na₂SO₄ anidro captura a água que ficou na fase orgânica.' },
  { id: 'evaporar', titulo: 'Evaporar o solvente', instrucao: 'Banho-maria um pouco acima do ponto de ebulição do solvente. Quente demais, o naftaleno sublima e se perde.' },
  { id: 'acidificar', titulo: 'Recuperar o ácido', instrucao: 'Béquer 1 no gelo: junte HCl até pH 2 ou menos. O benzoato ganha H⁺ e o ácido benzoico precipita.' },
  { id: 'basificar', titulo: 'Recuperar a amina', instrucao: 'Béquer 2 no gelo: junte NaOH até pH 10 ou mais. O íon perde H⁺ e a 4-nitroanilina precipita, amarela.' },
  { id: 'filtrar', titulo: 'Filtrar a vácuo', instrucao: 'Filtre os dois béqueres no Büchner e seque os sólidos.' },
  { id: 'massas', titulo: 'Pesar os três sólidos', instrucao: 'Pese cada sólido e compare com o que havia na mistura.' },
  { id: 'ccd', titulo: 'Placa de CCD', instrucao: 'Aplique as amostras, corra a placa na cuba e olhe sob UV de 254 nm. Uma mancha só é sinal de composto puro.' },
  { id: 'pf', titulo: 'Ponto de fusão', instrucao: 'Meça os três sólidos. Impureza baixa e alarga a faixa.' },
  { id: 'residuos', titulo: 'Resíduos', instrucao: 'Leve cada resíduo à bombona certa: aquoso, solvente e sólidos. Nada vai para a pia.' },
];

export type Recipiente = 'bq1' | 'bq2' | 'erl';
export type Reagente = 'bic' | 'hcl';
export const RESIDUOS = d.residuos.itens;
export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Bombona de ácidos/bases aquosos' },
  { id: 'organico', nome: 'Bombona de orgânico não halogenado' },
  { id: 'halogenado', nome: 'Bombona de orgânico halogenado' },
  { id: 'solidos', nome: 'Bombona de sólidos contaminados' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const ERROS: Record<string, string> = {
  torneiraAberta: 'pôs a solução no funil com a torneira aberta',
  semAlivio: 'agitou sem aliviar o CO₂',
  comRolha: 'abriu a torneira com a rolha no lugar',
  semAgitar: 'separou as camadas sem agitar',
  camadaErrada: 'deixou passar a camada orgânica para um béquer',
  semSecante: 'evaporou sem secar com Na₂SO₄',
  banhoQuente: 'banho quente demais na evaporação',
  semGelo: 'precipitou sem gelo',
  phErrado: 'filtrou fora da faixa de pH',
};
const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
export interface Produto { n: Trio; umido: boolean }

export class BancadaExtracao extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  taraFeita = $state(false);
  massaNaBalanca = $state(0);
  mistura = $state<number | null>(null);
  // funil
  solvente = $state<Solvente | null>(null);
  /** o funil vem lavado, com a torneira meio aberta */
  abertura = $state(0.4);
  rolha = $state(false);
  funil = $state.raw<Fase>(vazia());
  frascos = $state.raw<Record<Recipiente, Fase>>({ bq1: vazia(), bq2: vazia(), erl: vazia() });
  recipiente = $state<Recipiente>('bq1');
  previsao = $state<'cima' | 'baixo' | null>(null);
  concHcl = $state<number>(PROTO.hcl_forte_mol_L);
  porcoes = $state<Record<Reagente, number>>({ bic: 0, hcl: 0 });
  /** desde a última porção: o gás foi aliviado? as camadas foram agitadas? */
  aliviado = $state(true);
  agitado = $state(true);
  // fase orgânica
  secante = $state<boolean | null>(null);
  banhoC = $state(25);
  neutro = $state.raw<Produto | null>(null);
  // recuperação
  gelo = $state<Record<'bq1' | 'bq2', boolean>>({ bq1: false, bq2: false });
  vHcl = $state(0);
  vNaoh = $state(0);
  filtrados = $state.raw<{ bq1: Produto | null; bq2: Produto | null }>({ bq1: null, bq2: null });
  // análises
  massas = $state<number[] | null>(null);
  placa = $state<'vazia' | 'aplicada' | 'corrida' | 'revelada'>('vazia');
  pfs = $state<({ inicio: number; fim: number; puro: number } | null)[]>([null, null, null]);
  residuos = $state<Record<string, string>>({});
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) {
    super();
    this.aleatorio = geradorAleatorio(semente);
  }

  // ---------- o que a química diz agora ----------
  get inicial(): Trio { return misturaDe(this.mistura ?? PROTO.massa_mistura_g); }
  get aquosaEmbaixo() { return aquosaEmbaixo(this.solvente ?? 'acetato'); }
  get volumeFunil() { return this.funil.Vaq + this.funil.Vorg; }
  /** CO2 que se solta ao misturar as camadas (mmol) */
  get gasPreso() { return this.agitado ? 0 : equilibrar(this.funil).gas_mmol; }
  get pressao() { return pressaoCO2(this.gasPreso, CAPACIDADE_FUNIL - this.volumeFunil); }
  private eqBequer(q: 'bq1' | 'bq2') { return equilibrar(this.frascos[q], this.gelo[q]); }
  ph(q: 'bq1' | 'bq2') { return this.eqBequer(q).pH; }
  /** sólido suspenso no béquer (mmol) */
  solidoEm(q: 'bq1' | 'bq2'): Trio { return this.eqBequer(q).fase.solido; }
  /** produtos na ordem: ácido benzoico, 4-nitroanilina, naftaleno */
  get produtos(): (Produto | null)[] { return [this.filtrados.bq1, this.filtrados.bq2, this.neutro]; }
  recuperacao(i: number): number | null {
    const p = this.produtos[i];
    const c = COMPOSTOS[i];
    return p ? (100 * p.n[c]) / this.inicial[c] : null;
  }
  pureza(i: number): number | null {
    const p = this.produtos[i];
    return p ? 100 * fracaoMolar(p.n)[COMPOSTOS[i]] : null;
  }
  /** manchas da placa: por raia (mistura, 3 produtos), cada composto acima do limite de detecção */
  get manchas(): { raia: number; composto: Composto; fracao: number }[] {
    if (this.placa === 'vazia') return [];
    return [this.inicial, ...this.produtos.map((p) => p?.n ?? zero())].flatMap((t, raia) => {
      const x = fracaoMolar(t);
      return COMPOSTOS.filter((c) => x[c] > SIM.limiar_mancha).map((composto) => ({ raia, composto, fracao: x[composto] }));
    });
  }

  // ---------- etapas ----------
  cumprida(id: string): boolean {
    const semAgua = this.funil.Vaq < SIM.limiar_camada_mL;
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'pesar': return this.mistura !== null;
      case 'dissolver': return this.solvente !== null;
      case 'previsao': return this.previsao !== null || this.porcoes.bic > 0;
      case 'bicarbonato': return (this.porcoes.bic >= PROTO.porcoes_bicarbonato && semAgua && this.funil.Vorg > 1) || this.porcoes.hcl > 0 || this.secante !== null;
      case 'acido': return (this.porcoes.hcl >= PROTO.porcoes_hcl && semAgua) || this.secante !== null;
      case 'recolher': return (this.volumeFunil < SIM.limiar_camada_mL && this.frascos.erl.Vorg > 5) || this.secante !== null;
      case 'secar': return this.secante !== null;
      case 'evaporar': return this.neutro !== null;
      case 'acidificar': return this.filtrados.bq1 !== null || (this.gelo.bq1 && this.vHcl > 0 && (this.ph('bq1') ?? 14) <= PROTO.pH_acidificar_max);
      case 'basificar': return this.filtrados.bq2 !== null || (this.gelo.bq2 && this.vNaoh > 0 && (this.ph('bq2') ?? 0) >= PROTO.pH_basificar_min);
      case 'filtrar': return !!this.filtrados.bq1 && !!this.filtrados.bq2;
      case 'massas': return this.massas !== null;
      case 'ccd': return this.placa === 'revelada';
      case 'pf': return this.pfs.every(Boolean);
      case 'residuos': return RESIDUOS.every((i) => this.residuos[i.id] === this.destinoCerto(i.id));
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private diz(tipo: 'erro' | 'aviso' | 'certo', texto: string) { this.mensagem = { tipo, texto }; }
  private nao(texto: string) { this.diz('erro', texto); return false; }

  // ---------- preparo ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  get leituraBalanca() { return (this.taraFeita ? 0 : SIM.massa_vidro_relogio_g) + this.massaNaBalanca; }
  tararBalanca() {
    if (this.mistura !== null) return;
    this.taraFeita = true;
    this.massaNaBalanca = 0;
    this.diz('certo', 'Tara feita com o vidro de relógio vazio: o visor volta a 0,0000 g.');
  }
  definirMassa(m: number) {
    if (this.mistura !== null) return;
    if (!this.taraFeita) return void this.nao('Tare a balança com o vidro de relógio antes de pôr o sólido.');
    const ruido = m > 0 ? normal(this.aleatorio) * SIM.incerteza_balanca_g : 0;
    this.massaNaBalanca = Math.max(0, Math.round((m + ruido) * 1e4) / 1e4);
  }
  guardarMistura() {
    if (this.mistura !== null) return;
    if (this.massaNaBalanca < 0.5) return void this.nao('Há pouco sólido no vidro: arraste a espátula.');
    this.mistura = this.massaNaBalanca;
    this.diz('certo', `${fmt(this.mistura, 4)} g de mistura, com massas iguais dos três: dois sólidos brancos e um amarelo.`);
    this.conferir();
  }

  // ---------- funil ----------
  girarTorneira(a: number) {
    const v = Math.min(1, Math.max(0, a));
    if (v > 0 && this.abertura === 0 && this.volumeFunil > 0 && this.rolha) {
      this.erro('comRolha');
      return void this.nao('Com a rolha no lugar o ar não entra: forma-se vácuo e o líquido não desce. Tire a rolha antes.');
    }
    if (v > 0 && this.volumeFunil > 0 && !this.agitado) {
      this.erro('semAgitar');
      this.funil = misturarPouco(this.funil, SIM.mistura_sem_agitar);
      this.agitado = this.aliviado = true;
      this.diz('aviso', 'As camadas mal se tocaram: sem agitar, quase nada passou para a água.');
    }
    this.abertura = v;
    this.conferir();
  }
  dissolver(s: Solvente) {
    if (this.solvente) return;
    if (this.mistura === null) return void this.nao('Pese a mistura antes de dissolver.');
    this.solvente = s;
    this.funil = { ...vazia(), Vorg: PROTO.volume_solvente_mL, org: this.inicial };
    if (this.abertura > 0) {
      this.erro('torneiraAberta');
      this.funil = perder(this.funil, SIM.perda_torneira_aberta);
      this.abertura = 0;
      this.diz('erro', `A torneira estava aberta: parte da solução caiu na bancada antes de você fechar (≈ ${fmt(SIM.perda_torneira_aberta * 100, 0)}% perdido).`);
    } else this.diz('certo', `Os três sólidos dissolveram em ${SOLVENTES[s].nome} (${fmt(SOLVENTES[s].densidade_g_mL, 2)} g/mL). O amarelo é da 4-nitroanilina.`);
    this.conferir();
  }
  prever(p: 'cima' | 'baixo') {
    if (this.porcoes.bic > 0) return;
    this.previsao = p;
    this.diz('aviso', 'Previsão anotada. Junte o NaHCO₃ e confira.');
    this.conferir();
  }
  porRecipiente(r: Recipiente) {
    if (this.abertura > 0) return void this.nao('Feche a torneira antes de trocar o recipiente.');
    this.recipiente = r;
  }
  porRolha(on: boolean) { this.rolha = on; }
  setConcHcl(c: number) { if (this.agitado) this.concHcl = c; }
  /** uma porção de solução aquosa no funil */
  juntarPorcao(qual: Reagente): boolean {
    if (!this.solvente) return this.nao('Dissolva a mistura no funil primeiro.');
    if (this.secante !== null) return this.nao('A fase orgânica já saiu do funil.');
    if (this.abertura > 0) return this.nao('Feche a torneira antes de juntar a solução.');
    if (this.funil.Vorg < 1) return this.nao('A fase orgânica está fora do funil: devolva-a antes da próxima porção.');
    if (!this.agitado) return this.nao('Agite e separe a porção que já está no funil.');
    if (this.modo !== 'livre') {
      if (qual === 'bic' && this.previsao === null) return this.nao('Antes, a previsão: toque no funil e diga em que camada a água vai ficar.');
      if (qual === 'hcl' && this.porcoes.bic === 0) return this.nao('Primeiro o NaHCO₃: ele tira o ácido benzoico. O HCl vem depois, para a amina.');
    }
    if (this.volumeFunil + PROTO.porcao_mL > CAPACIDADE_FUNIL * 0.75) return this.nao('O funil passaria de três quartos: recolha a camada aquosa antes de juntar mais.');
    this.rolha = false;
    this.funil = juntar(this.funil, qual === 'bic' ? bicarbonato(PROTO.porcao_mL) : acido(PROTO.porcao_mL, this.concHcl));
    this.porcoes = { ...this.porcoes, [qual]: this.porcoes[qual] + 1 };
    this.agitado = false;
    this.aliviado = false;
    if (qual === 'bic' && this.porcoes.bic === 1) {
      const certa = this.aquosaEmbaixo ? 'baixo' : 'cima';
      const acertou = this.previsao === null ? '' : this.previsao === certa ? ' Você acertou.' : ' Não foi o que você previu.';
      this.diz(this.previsao !== null && this.previsao !== certa ? 'aviso' : 'certo', `A camada aquosa ficou ${certa === 'baixo' ? 'embaixo' : 'em cima'}: o ${SOLVENTES[this.solvente].nome} tem ${fmt(SOLVENTES[this.solvente].densidade_g_mL, 2)} g/mL, ${certa === 'baixo' ? 'menos' : 'mais'} que a água.${acertou}`);
    } else this.diz('certo', `Porção ${this.porcoes[qual]}: ${PROTO.porcao_mL} mL de ${qual === 'bic' ? 'NaHCO₃ 5%' : `HCl ${this.concHcl} mol/L`} no funil.`);
    this.conferir();
    return true;
  }
  aliviar() {
    if (this.volumeFunil < 1) return void this.nao('O funil está vazio.');
    this.rolha = true;
    const g = this.gasPreso;
    this.aliviado = true;
    this.diz('certo', g > SIM.gas_sem_alivio_mmol
      ? `Funil invertido, torneira para cima: saem ≈ ${fmt(g * 24.5, 0)} mL de CO₂. Presos, somariam ≈ ${fmt(this.pressao, 1)} atm.`
      : 'Funil invertido, torneira para cima: sai só um pouco de vapor do solvente.');
  }
  agitar() {
    if (this.volumeFunil < 1) return void this.nao('O funil está vazio.');
    this.rolha = true;
    if (this.agitado) return void this.diz('aviso', 'As camadas já estão em equilíbrio: agitar de novo não muda nada.');
    const { fase, gas_mmol } = equilibrar(this.funil);
    const p = this.pressao;
    this.funil = fase;
    this.agitado = true;
    if (!this.aliviado && gas_mmol > SIM.gas_sem_alivio_mmol) {
      this.erro('semAlivio');
      this.funil = perder(this.funil, SIM.perda_sem_alivio);
      this.rolha = false;
      this.diz('erro', `A rolha saltou: o CO₂ preso somou ≈ ${fmt(p, 1)} atm e jogou parte da mistura fora. Inverta de leve e abra a torneira antes de agitar.`);
    } else this.diz('certo', 'Agitado e em repouso: as camadas se separaram. Tire a rolha antes de abrir a torneira.');
    this.aliviado = true;
    this.conferir();
  }
  /** a torneira deixa passar `mL` (chamado a cada quadro pela cena) */
  drenar(mL: number) {
    if (this.abertura <= 0 || !this.solvente) return;
    const r = escoar(this.funil, this.frascos[this.recipiente], mL, this.solvente);
    this.funil = r.de;
    this.frascos = { ...this.frascos, [this.recipiente]: r.para };
    if (this.recipiente !== 'erl' && r.para.Vorg > SIM.limiar_camada_mL && !this.erros.includes('camadaErrada')) {
      this.erro('camadaErrada');
      this.abertura = 0;
      this.diz('erro', 'Passou camada orgânica para o béquer. Ainda dá para salvar: devolva o conteúdo ao funil e separe de novo.');
    }
    if (this.volumeFunil < 1e-3) {
      this.funil = vazia();
      this.abertura = 0;
    }
    this.conferir();
  }
  /** volume que falta escoar até a linha entre as camadas */
  get ateAInterface() { return this.aquosaEmbaixo ? this.funil.Vaq : this.funil.Vorg; }
  devolverAoFunil(r: Recipiente = this.recipiente) {
    const f = this.frascos[r];
    if (f.Vaq + f.Vorg < 0.5) return void this.nao('Não há nada para devolver.');
    if (this.abertura > 0) return void this.nao('Feche a torneira antes.');
    if (this.secante !== null) return void this.nao('A extração já terminou.');
    if (this.volumeFunil + f.Vaq + f.Vorg > CAPACIDADE_FUNIL * 0.95) return void this.nao('Não cabe tudo no funil: esvazie-o antes.');
    this.funil = juntar(this.funil, f);
    this.frascos = { ...this.frascos, [r]: vazia() };
    this.rolha = false;
    this.diz('certo', 'Conteúdo de volta ao funil. Deixe as camadas se separarem.');
    this.conferir();
  }
  /** separa as duas camadas com cuidado: a aquosa vai ao béquer `destino` e a orgânica termina no funil */
  separar(destino: 'bq1' | 'bq2') {
    this.porRolha(false);
    if (this.aquosaEmbaixo) {
      this.porRecipiente(destino);
      this.escoarAteALinha();
      return;
    }
    this.porRecipiente('erl');
    this.escoarAteALinha();
    this.porRecipiente(destino);
    this.girarTorneira(1);
    this.drenar(this.volumeFunil);
    this.devolverAoFunil('erl');
  }
  escoarAteALinha() {
    this.girarTorneira(1);
    if (this.abertura === 0) return;
    const duas = this.funil.Vaq > 0.5 && this.funil.Vorg > 0.5;
    this.drenar(duas ? this.ateAInterface : this.volumeFunil);
    this.abertura = 0;
    this.diz('certo', duas ? 'Torneira fechada bem na linha entre as camadas.' : 'O funil escoou por inteiro.');
    this.conferir();
  }
  /** mais uma porção igual, com o ciclo inteiro (liberado depois da primeira feita à mão) */
  repetirPorcao(qual: Reagente) {
    if (this.funil.Vaq > 0.5) return void this.nao('Recolha antes a camada aquosa que está no funil.');
    if (!this.juntarPorcao(qual)) return;
    this.aliviar();
    this.agitar();
    this.separar(qual === 'bic' ? 'bq1' : 'bq2');
    const q = qual === 'bic' ? 'ab' : 'na';
    const resta = (100 * (this.funil.org[q] + this.funil.aq[q])) / this.inicial[q];
    this.diz('certo', `Porção ${this.porcoes[qual]} feita: resta no funil ${fmt(resta, resta < 1 ? 2 : 0)}% ${qual === 'bic' ? 'do ácido benzoico' : 'da 4-nitroanilina'}.`);
    this.conferir();
  }

  // ---------- fase orgânica ----------
  secar(com: boolean) {
    if (this.secante !== null || !this.solvente) return;
    if (this.frascos.erl.Vorg < 5) return void this.nao('Recolha a fase orgânica no Erlenmeyer primeiro.');
    this.secante = com;
    if (com) this.diz('certo', 'O Na₂SO₄ anidro prende a água e empelota. Quando sobra pó solto, a solução está seca; o sólido fica no filtro.');
    else { this.erro('semSecante'); this.diz('aviso', 'Sem o secante, a água dissolvida no solvente vai ficar no naftaleno.'); }
    this.conferir();
  }
  ajustarBanho(T: number) { this.banhoC = Math.min(100, Math.max(25, Math.round(T))); }
  get banhoIdeal() { return SOLVENTES[this.solvente ?? 'acetato'].pe_C; }
  evaporar() {
    if (this.neutro || !this.solvente) return;
    if (this.secante === null) return void this.nao('Decida antes sobre o Na₂SO₄: toque no frasco dele.');
    if (this.banhoC < this.banhoIdeal) return void this.nao(`O ${SOLVENTES[this.solvente].nome} ferve a ${this.banhoIdeal} °C: com o banho a ${this.banhoC} °C ele quase não evapora.`);
    let n = equilibrar({ ...this.frascos.erl, Vaq: 0, Vorg: 1 }).fase.org;
    const quente = this.banhoC > SIM.banho_max_C;
    if (quente) { this.erro('banhoQuente'); n = { ...n, nf: n.nf * (1 - SIM.perda_naftaleno_quente) }; }
    this.neutro = { n, umido: !this.secante };
    this.diz(quente ? 'aviso' : 'certo', quente
      ? 'Banho quente demais: o naftaleno sublima com facilidade, e parte dele foi embora com o solvente.'
      : `O ${SOLVENTES[this.solvente].nome} evaporou, na capela, e sobrou um sólido branco.`);
    this.conferir();
  }

  // ---------- recuperação ----------
  porNoGelo(q: 'bq1' | 'bq2', on: boolean) { if (!this.filtrados[q]) { this.gelo = { ...this.gelo, [q]: on }; this.conferir(); } }
  /** volume total de HCl no béquer 1 ou de NaOH no béquer 2 (só aumenta: o que foi vertido não volta) */
  verter(q: 'bq1' | 'bq2', V: number) {
    if (this.filtrados[q]) return;
    if (this.frascos[q].Vaq < 1) return void this.nao(`O béquer ${q === 'bq1' ? 1 : 2} está vazio: faça antes a extração.`);
    const antes = q === 'bq1' ? this.vHcl : this.vNaoh;
    const dV = Math.round((V - antes) * 100) / 100;
    if (dV <= 0) return;
    this.frascos = { ...this.frascos, [q]: juntar(this.frascos[q], q === 'bq1' ? acido(dV, PROTO.hcl_forte_mol_L) : base(dV, PROTO.naoh_mol_L)) };
    if (q === 'bq1') this.vHcl = V;
    else this.vNaoh = V;
    const s = massaDe(this.solidoEm(q));
    if (s > 0.02) this.diz('certo', q === 'bq1' ? `Sólido branco no béquer: o benzoato virou ácido benzoico, que quase não se dissolve em água.` : 'Volta o amarelo, agora como sólido: a 4-nitroanilina neutra quase não se dissolve em água.');
    this.conferir();
  }
  filtrar(q: 'bq1' | 'bq2') {
    if (this.filtrados[q]) return;
    const { fase, pH } = this.eqBequer(q);
    if (massaDe(fase.solido) < 0.005) return void this.nao(q === 'bq1' ? 'Não há sólido no béquer 1: o benzoato ainda está dissolvido. Junte HCl.' : 'Não há sólido no béquer 2: a amina ainda está protonada. Junte NaOH.');
    if (!this.gelo[q]) this.erro('semGelo');
    const fora = q === 'bq1' ? pH! > PROTO.pH_acidificar_max : pH! < PROTO.pH_basificar_min;
    if (fora) this.erro('phErrado');
    // gotas de fase orgânica que vieram junto deixam no papel o que estava dissolvido nelas
    const n = Object.fromEntries(COMPOSTOS.map((c) => [c, fase.solido[c] * SIM.recuperacao_filtracao + fase.org[c] * 0.5])) as Trio;
    this.filtrados = { ...this.filtrados, [q]: { n, umido: false } };
    this.diz(fora || !this.gelo[q] ? 'aviso' : 'certo', fora
      ? `Filtrou com pH ${fmt(pH!, 1)}: parte do produto ainda era íon e foi embora com a água.`
      : !this.gelo[q] ? 'Filtrou sem gelo: mais produto ficou dissolvido na água-mãe.' : `${q === 'bq1' ? 'Ácido benzoico' : '4-Nitroanilina'} no papel, lavado com pouca água gelada.`);
    this.conferir();
  }

  // ---------- análises ----------
  private get temTres() { return this.produtos.every(Boolean); }
  pesarProdutos() {
    if (this.massas) return;
    if (!this.temTres) return void this.nao('Faltam sólidos: evapore a fase orgânica e filtre os dois béqueres.');
    this.massas = this.produtos.map((p) => Math.round((massaDe(p!.n) + normal(this.aleatorio) * SIM.incerteza_balanca_g) * 1e4) / 1e4);
    const ini = (this.mistura ?? 0) / 3;
    this.diz('certo', `Havia ≈ ${fmt(ini, 2)} g de cada. Você tem ${this.massas.map((m) => fmt(m, 2)).join(' g, ')} g. A massa sozinha não prova a pureza.`);
    this.conferir();
  }
  correrPlaca() {
    if (!this.temTres) return void this.nao('A placa compara a mistura com os três produtos: termine a separação antes.');
    if (this.placa === 'vazia') { this.placa = 'aplicada'; this.diz('certo', 'Quatro raias aplicadas a lápis: mistura, ácido benzoico, 4-nitroanilina e naftaleno.'); }
    else if (this.placa === 'aplicada') { this.placa = 'corrida'; this.diz('certo', 'A frente do eluente subiu. A olho nu só se vê o amarelo: use a lâmpada UV.'); }
  }
  revelar() {
    if (this.placa !== 'corrida') return void this.nao('Corra a placa antes de acender a lâmpada.');
    this.placa = 'revelada';
    const sujas = [1, 2, 3].filter((r) => this.manchas.filter((m) => m.raia === r).length > 1).map((r) => NOME[COMPOSTOS[r - 1]]);
    this.diz(sujas.length ? 'aviso' : 'certo', sujas.length ? `Mais de uma mancha em: ${sujas.join(', ')}. A separação não foi completa.` : 'Uma mancha em cada produto, na altura da mancha correspondente da mistura.');
    this.conferir();
  }
  medirPf(i: number) {
    const p = this.produtos[i];
    if (!p) return void this.nao('Esse sólido ainda não foi isolado.');
    if (this.pfs[i]) return;
    const r = pontoDeFusao(p.n, p.umido);
    this.pfs = this.pfs.map((x, k) => (k === i ? r : x));
    const ok = r.puro - r.fim < 2;
    const c = principal(p.n);
    this.diz(ok ? 'certo' : 'aviso', `Fundiu entre ${fmt(r.inicio, 1)} e ${fmt(r.fim, 1)} °C; o CRC dá ${fmt(r.puro, 1)} °C para ${NOME[c]}. ${ok ? 'Faixa estreita e perto do valor: sinal de pureza.' : 'Mais baixo e mais largo: há impureza.'}`);
    this.conferir();
  }

  // ---------- resíduos ----------
  destinoCerto(id: string) { return id === 'solvente' ? SOLVENTES[this.solvente ?? 'acetato'].residuo : id === 'aguas' ? 'aquoso' : 'solidos'; }
  get residuosDisponiveis(): string[] {
    return [this.filtrados.bq1 && this.filtrados.bq2 ? 'aguas' : '', this.neutro ? 'solvente' : '', this.placa === 'revelada' ? 'solidos' : ''].filter(Boolean);
  }
  destinar(id: string, destino: string) {
    this.residuos = { ...this.residuos, [id]: destino };
    this.mensagem = destino === this.destinoCerto(id) ? null : { tipo: 'aviso', texto: destino === 'pia' ? 'Pia não: há solvente, amina tóxica e ácido nesses resíduos.' : id === 'solvente' && this.solvente === 'dcm' ? 'O diclorometano tem cloro: vai para a bombona de halogenados.' : 'Esse destino não serve: pense no que o resíduo contém.' };
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, taraFeita: false, massaNaBalanca: 0, mistura: null,
      solvente: null, abertura: 0.4, rolha: false, funil: vazia(), frascos: { bq1: vazia(), bq2: vazia(), erl: vazia() }, recipiente: 'bq1', previsao: null,
      concHcl: PROTO.hcl_forte_mol_L, porcoes: { bic: 0, hcl: 0 }, aliviado: true, agitado: true, secante: null, banhoC: 25, neutro: null,
      gelo: { bq1: false, bq2: false }, vHcl: 0, vNaoh: 0, filtrados: { bq1: null, bq2: null }, massas: null, placa: 'vazia', pfs: [null, null, null], residuos: {}, erros: [],
    });
  }

  // ---------- demonstração (passos mais finos que as etapas: o funil merece um quadro por gesto) ----------
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    add('fichas', () => this.lerFichas());
    add('pesar', () => this.tararBalanca(), () => this.definirMassa(PROTO.massa_mistura_g), () => this.guardarMistura());
    add('dissolver', () => this.girarTorneira(0), () => this.dissolver('acetato'));
    add('previsao', () => this.prever('baixo'));
    add('bic-juntar', () => this.juntarPorcao('bic'));
    add('bic-aliviar', () => this.aliviar());
    add('bic-agitar', () => this.agitar());
    add('bic-separar', () => this.separar('bq1'));
    add('bic-repetir', () => this.repetirPorcao('bic'));
    add('hcl-juntar', () => this.juntarPorcao('hcl'));
    add('hcl-agitar', () => this.aliviar(), () => this.agitar());
    add('hcl-separar', () => this.separar('bq2'));
    add('hcl-repetir', () => this.repetirPorcao('hcl'), () => this.repetirPorcao('hcl'));
    add('recolher', () => this.porRolha(false), () => this.porRecipiente('erl'), () => this.girarTorneira(1), () => this.drenar(this.volumeFunil));
    add('secar', () => this.secar(true));
    add('evaporar', () => this.ajustarBanho(this.banhoIdeal + 5), () => this.evaporar());
    add('acidificar', () => this.porNoGelo('bq1', true), () => this.verter('bq1', 10));
    add('basificar', () => this.porNoGelo('bq2', true), () => this.verter('bq2', 78));
    add('filtrar', () => this.filtrar('bq1'), () => this.filtrar('bq2'));
    add('massas', () => this.pesarProdutos());
    add('ccd', () => this.correrPlaca(), () => this.correrPlaca(), () => this.revelar());
    add('pf', () => this.medirPf(0), () => this.medirPf(1), () => this.medirPf(2));
    add('residuos', ...RESIDUOS.map((i) => () => this.destinar(i.id, this.destinoCerto(i.id))));
    return g;
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
export { M, COMPOSTOS };
