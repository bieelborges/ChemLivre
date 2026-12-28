// ============================================================
// cinetica-enzimatica.svelte.ts — o MOTOR da bancada da fosfatase alcalina: pipetar as séries, disparar cada
// cubeta com a enzima, tirar v0 do começo do traço e ler Km, Vmáx e o efeito do fosfato.
// Química em src/lab/modelos/cinetica-enzimatica.ts; números em src/data/lab/cinetica-enzimatica.json.
// ============================================================
import d from '../../data/lab/cinetica-enzimatica.json';
import { fmt } from '../formato';
import { geradorAleatorio } from '../modelos/instrumento';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { ALFA, FOSFATO, KM, ajustar, cruzamento, naCubeta, retaInicial, traco, v0DeInclinacao, type PontoA } from '../modelos/cinetica-enzimatica';

export const SIM = d.simulacao;
export type Serie = 'a' | 'b';
export type Forma = 'reta' | 'curva';
export interface Cubeta { serie: Serie; volume: number; s: number; i: number; enzima: boolean; traco: PontoA[]; v0: number | null; ate: number }
export interface Corrida { serie: Serie; k: number; fim: number; todo: PontoA[]; visto: number }

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. O produto, p-nitrofenol, é tóxico e atravessa a pele.' },
  { id: 'aparelho', titulo: 'Zerar o aparelho', instrucao: 'Ajuste 405 nm, faça o 0% T sem cubeta e o 100% T com o branco: tampão e pNPP, sem enzima.' },
  { id: 'pipetar', titulo: 'Pipetar o substrato', instrucao: 'Gire a micropipeta e monte seis cubetas com volumes crescentes de pNPP. O tampão completa 3,00 mL.' },
  { id: 'primeira', titulo: 'Soltar a enzima', instrucao: 'Junte 50 µL de enzima gelada à primeira cubeta e siga 15 minutos de reação. Antes, preveja a forma do traço.' },
  { id: 'janela', titulo: 'O trecho reto', instrucao: 'Arraste o fim da reta até ela acompanhar só o começo do traço. A inclinação ali é a velocidade inicial.' },
  { id: 'serie', titulo: 'As outras cubetas', instrucao: 'Uma cubeta por vez: enzima, mistura e 60 segundos de leitura.' },
  { id: 'km', titulo: 'Ler Kₘ', instrucao: 'Na curva, arraste o marcador até a velocidade ser metade de Vmáx. O [S] desse ponto é o Kₘ.' },
  { id: 'fosfato', titulo: 'Repetir com fosfato', instrucao: 'Monte cinco cubetas com Na₂HPO₄ e meça de novo. O fosfato é um dos produtos da reação.' },
  { id: 'comparar', titulo: 'Comparar as retas', instrucao: 'No duplo recíproco, arraste o marcador até o cruzamento das duas retas.' },
  { id: 'residuos', titulo: 'Recolher as cubetas', instrucao: 'O p-nitrofenol é nocivo para a vida aquática: leve a estante à bombona de orgânicos.' },
];
export const TRATAMENTOS = [
  { id: 'organico', nome: 'Orgânico não halogenado' },
  { id: 'aquoso', nome: 'Ácidos/bases aquosos' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const NOMES_ERROS: Record<string, string> = {
  janela: 'reta tirada de um trecho longo (v₀ subestimado)',
  ph6: 'tampão de pH 6 (enzima parada e produto incolor)',
  enzimaMorna: 'enzima fora do bloco frio (perde atividade; Vmáx cai)',
  soAlto: 'nenhuma cubeta com [S] baixo (Kₘ sem apoio)',
  pia: 'p-nitrofenol na pia',
};
const nova = (serie: Serie, volume: number): Cubeta => ({ serie, volume, s: naCubeta(SIM.estoque_pnpp_mM, volume), i: serie === 'b' ? FOSFATO : 0, enzima: false, traco: [], v0: null, ate: SIM.tempo_curto_s });

export class BancadaCinetica extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  lambdaNm = $state(500);
  zeroFeito = $state(false);
  brancoFeito = $state(false);
  tampao = $state<'ph98' | 'ph6'>('ph98');
  /** volume marcado na micropipeta, em µL */
  volume = $state(100);
  cubetas = $state<Cubeta[]>([]);
  previsao = $state<Forma | null>(null);
  corrida = $state<Corrida | null>(null);
  ultima = $state<{ serie: Serie; k: number } | null>(null);
  gelo = $state(true);
  atividade = $state(1);
  marcaKm = $state(6);
  km = $state<number | null>(null);
  /** marcador do cruzamento, em 1/[S] (L/mmol) */
  marcaX = $state(1);
  resultado = $state<{ alfa: number; ki: number } | null>(null);
  destino = $state<string | null>(null);
  erros = $state<string[]>([]);

  private aleatorio: () => number;
  constructor(semente = 2026) {
    super();
    this.aleatorio = geradorAleatorio(semente);
  }

  // ---------- estado derivado ----------
  daSerie(s: Serie) { return this.cubetas.filter((c) => c.serie === s); }
  volumesDe(s: Serie) { return s === 'a' ? SIM.volumes_a_uL : SIM.volumes_b_uL; }
  completa(s: Serie) { return this.daSerie(s).length === this.volumesDe(s).length; }
  medida(s: Serie) { return this.completa(s) && this.daSerie(s).every((c) => c.v0 !== null); }
  /** série que se monta agora: a do fosfato só depois de ler o Km */
  get serieAtual(): Serie { return this.medida('a') && this.km !== null ? 'b' : 'a'; }
  proximaSemEnzima(s: Serie) { return this.daSerie(s).findIndex((c) => !c.enzima); }
  get aparelhoPronto() { return this.lambdaNm === SIM.lambda_nm && this.zeroFeito && this.brancoFeito; }
  pontosDe(s: Serie) { return this.daSerie(s).filter((c) => c.v0 !== null && c.v0 > 0).map((c) => ({ s: c.s, v0: c.v0! })); }
  get ajusteA() { return this.medida('a') ? ajustar(this.pontosDe('a')) : null; }
  get ajusteB() { return this.medida('b') ? ajustar(this.pontosDe('b')) : null; }
  get cruza() { const a = this.ajusteA, c = this.ajusteB; return a && c ? cruzamento(a, c) : null; }
  get emFoco(): Cubeta | null { return this.ultima ? (this.daSerie(this.ultima.serie)[this.ultima.k] ?? null) : null; }
  get tracoVisivel(): PontoA[] { return this.corrida ? this.corrida.todo.slice(0, this.corrida.visto) : (this.emFoco?.traco ?? []); }
  get noAparelho() { return this.corrida ? { serie: this.corrida.serie, k: this.corrida.k } : null; }
  absorbanciaDe(s: Serie, k: number) {
    const c = this.daSerie(s)[k];
    if (this.corrida?.serie === s && this.corrida.k === k) return this.tracoVisivel.at(-1)?.a ?? 0;
    return c?.traco.at(-1)?.a ?? 0;
  }
  /** a primeira cubeta da série sem fosfato é a do traço longo */
  get primeira() { return this.daSerie('a').find((c) => c.traco.some((p) => p.t > SIM.tempo_curto_s)) ?? null; }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'aparelho': return this.aparelhoPronto;
      case 'pipetar': return this.completa('a');
      case 'primeira': return this.primeira !== null;
      case 'janela': return this.primeira !== null && this.primeira.v0 !== null;
      case 'serie': return this.medida('a');
      case 'km': return this.km !== null;
      case 'fosfato': return this.medida('b');
      case 'comparar': return this.resultado !== null;
      case 'residuos': return this.destino === 'organico';
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }

  // ---------- aparelho ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  ajustarLambda(nm: number) {
    if (nm === this.lambdaNm) return;
    if (this.cubetas.some((c) => c.enzima)) { this.avisar('aviso', 'Trocar o comprimento de onda no meio da série misturaria leituras diferentes.'); return; }
    this.lambdaNm = nm;
    this.zeroFeito = this.brancoFeito = false;
    if (nm === SIM.lambda_nm) this.avisar('certo', '405 nm: a luz violeta que o p-nitrofenolato retém.');
    this.conferir();
  }
  fazerZero() {
    this.zeroFeito = true;
    this.avisar('certo', '0% T ajustado: sem cubeta, nenhuma luz chega ao detector.');
    this.conferir();
  }
  fazerBranco() {
    if (this.lambdaNm !== SIM.lambda_nm) { this.avisar('erro', 'Ajuste antes o comprimento de onda para 405 nm.'); return; }
    if (!this.zeroFeito) { this.avisar('erro', 'Faça antes o 0% T, sem cubeta.'); return; }
    this.brancoFeito = true;
    this.avisar('certo', '100% T com tampão e pNPP, sem enzima. A cor que aparecer agora vem só da reação.');
    this.conferir();
  }

  // ---------- pipetagem ----------
  girarPipeta(uL: number) { this.volume = Math.min(SIM.volume_max_uL, Math.max(SIM.volume_min_uL, Math.round(uL / SIM.passo_uL) * SIM.passo_uL)); }
  trocarTampao(t: 'ph98' | 'ph6') {
    if (this.cubetas.length) { this.avisar('aviso', 'O tampão já está nas cubetas. Descarte a série para trocar.'); return; }
    this.tampao = t;
    this.avisar(t === 'ph6' ? 'aviso' : 'certo', t === 'ph6' ? 'Você vai montar as cubetas em pH 6,0.' : 'Tampão dietanolamina, pH 9,8.');
  }
  pipetar(volume = this.volume) {
    const s = this.serieAtual;
    if (!this.aparelhoPronto) { this.avisar('erro', 'Zere o aparelho antes: depois da enzima não há tempo para isso.'); return; }
    if (this.completa(s)) { this.avisar('aviso', 'A série já está completa.'); return; }
    if (this.daSerie(s).some((c) => c.volume === volume)) { this.avisar('aviso', `Já há uma cubeta com ${volume} µL. Gire a micropipeta para outro volume.`); return; }
    const c = nova(s, volume);
    this.cubetas = [...this.cubetas, c];
    this.avisar('certo', `${volume} µL de pNPP${s === 'b' ? ` e ${SIM.volume_fosfato_uL} µL de fosfato` : ''} em 3,00 mL: [S] = ${fmt(c.s, 2)} mmol/L.`);
    if (this.completa(s)) this.fecharSerie(s);
    this.conferir();
  }
  pipetarResto() {
    const s = this.serieAtual;
    for (const v of this.volumesDe(s)) if (!this.completa(s) && !this.daSerie(s).some((c) => c.volume === v)) this.pipetar(v);
  }
  /** põe em ordem de [S] e confere se há pontos abaixo de Km */
  private fecharSerie(s: Serie) {
    const ordenada = this.daSerie(s).toSorted((x, y) => x.volume - y.volume);
    this.cubetas = [...this.cubetas.filter((c) => c.serie !== s), ...ordenada];
    if (s === 'a' && ordenada[0].s > SIM.s_baixo_max_km * KM) {
      this.erro('soAlto');
      this.avisar('aviso', 'Todas as cubetas têm muito substrato. A curva vai sair quase plana, e o Kₘ fica sem apoio.');
    }
  }
  /** joga a série fora (na bombona) e volta à pipetagem */
  novasCubetas() {
    if (this.corrida) return;
    Object.assign(this, { cubetas: [], corrida: null, ultima: null, previsao: null, km: null, resultado: null, marcaKm: 6, marcaX: 1, tampao: 'ph98', atividade: 1, gelo: true });
    this.erros = [];
    this.etapa = Math.min(this.etapa, ETAPAS.findIndex((e) => e.id === 'pipetar'));
    this.avisar('certo', 'Cubetas novas e enzima nova; as anteriores foram para a bombona. Tampão de volta ao pH 9,8.');
    this.conferir();
  }

  // ---------- enzima e leitura ----------
  prever(f: Forma) { this.previsao = f; }
  guardarEnzima(noGelo: boolean) {
    this.gelo = noGelo;
    this.avisar(noGelo ? 'certo' : 'aviso', noGelo ? 'Enzima no bloco frio. A atividade que ela já perdeu não volta.' : 'Enzima fora do frio: a cada cubeta ela perde atividade.');
  }
  motivoSemEnzima(s: Serie, k: number): string | null {
    const c = this.daSerie(s)[k];
    if (this.corrida) return 'Espere a leitura em andamento terminar.';
    if (!this.aparelhoPronto) return 'Zere o aparelho antes de juntar a enzima.';
    if (!this.completa(s)) return 'Monte a série inteira antes: a enzima dispara a reação na hora.';
    if (!c || c.enzima) return 'Esta cubeta já reagiu. Use a próxima.';
    if (s === 'a' && !this.primeira && this.previsao === null) return 'Antes, escolha: o traço vai ser reto ou curvo?';
    if (this.primeira && this.primeira.v0 === null) return 'Marque primeiro o trecho reto da cubeta que você já mediu.';
    return null;
  }
  porEnzima(s: Serie, k: number): boolean {
    const motivo = this.motivoSemEnzima(s, k);
    if (motivo) { this.avisar('erro', motivo); return false; }
    if (!this.gelo) { this.atividade *= SIM.atividade_fora_do_gelo; this.erro('enzimaMorna'); }
    const c = this.daSerie(s)[k];
    c.enzima = true;
    const longa = s === 'a' && !this.primeira;
    const errado = this.tampao === 'ph6';
    const fim = longa ? SIM.tempo_longo_s : SIM.tempo_curto_s;
    const todo = traco({ s: c.s, i: c.i, atividade: errado ? 0 : this.atividade, pH: errado ? SIM.pH_errado : SIM.pH, fim, passo: longa ? SIM.passo_longo_s : SIM.passo_curto_s }, this.aleatorio);
    this.corrida = { serie: s, k, fim, todo, visto: 1 };
    this.ultima = { serie: s, k };
    this.mensagem = null;
    return true;
  }
  /** mostra a fração `f` (0 a 1) do traço; em 1 a leitura termina */
  avancar(f: number) {
    const r = this.corrida;
    if (!r) return;
    r.visto = Math.max(r.visto, Math.min(r.todo.length, Math.ceil(f * r.todo.length)));
    if (f < 1) return;
    const c = this.daSerie(r.serie)[r.k];
    c.traco = r.todo;
    this.corrida = null;
    if (this.tampao === 'ph6') {
      this.erro('ph6');
      this.avisar('erro', 'Nada amarelou. Em pH 6,0 esta enzima quase não trabalha, e o p-nitrofenol que se formasse ficaria incolor. Descarte e refaça em pH 9,8.');
      c.v0 = 0;
      c.ate = SIM.tempo_curto_s;
    } else if (r.fim > SIM.tempo_curto_s) {
      c.ate = SIM.tempo_longo_s;
      this.avisar(this.previsao === 'curva' ? 'certo' : 'erro', `${this.previsao === 'curva' ? 'Isso.' : 'Não foi dessa vez.'} O traço começa reto e vai deitando: o substrato está acabando.`);
    } else {
      c.v0 = v0DeInclinacao(retaInicial(c.traco, SIM.tempo_curto_s).b);
      this.avisar('certo', `[S] = ${fmt(c.s, 2)} mmol/L: v₀ = ${fmt(c.v0, 1)} µmol/L por minuto.`);
    }
    this.conferir();
  }

  // ---------- trecho reto ----------
  moverJanela(s: number) {
    const c = this.primeira;
    if (!c || c.v0 !== null) return;
    c.ate = Math.min(SIM.tempo_longo_s, Math.max(SIM.janela_min_s, Math.round(s / SIM.passo_longo_s) * SIM.passo_longo_s));
  }
  marcarJanela() {
    const c = this.primeira;
    if (!c || c.v0 !== null) return;
    if (c.ate > SIM.janela_max_s) {
      this.erro('janela');
      this.avisar('aviso', `Em ${fmt(c.ate / 60, 1)} min a reta já corta a curva e a inclinação sai menor. Traga o fim para perto do começo.`);
      return;
    }
    c.v0 = v0DeInclinacao(retaInicial(c.traco, c.ate).b);
    this.avisar('certo', `v₀ = ${fmt(c.v0, 1)} µmol/L por minuto. Daqui em diante bastam 60 segundos por cubeta.`);
    this.conferir();
  }

  // ---------- Km e comparação ----------
  moverKm(s: number) { if (this.km === null) this.marcaKm = Math.round(Math.min(15, Math.max(0.1, s)) * 100) / 100; }
  marcarKm() {
    const a = this.ajusteA;
    if (!a || this.km !== null) return;
    if (Math.abs(this.marcaKm / a.km - 1) > SIM.tolerancia_km) {
      this.avisar('aviso', `Em ${fmt(this.marcaKm, 2)} mmol/L a velocidade ainda não é a metade de Vmáx. Leve o marcador para a ${this.marcaKm < a.km ? 'direita' : 'esquerda'}.`);
      return;
    }
    this.km = a.km;
    this.marcaKm = a.km;
    this.avisar('certo', `Kₘ = ${fmt(a.km, 2)} mmol/L e Vmáx = ${fmt(a.vmax, 1)} µmol/L por minuto, pelo ajuste da curva.`);
    this.conferir();
  }
  moverX(x: number) { if (!this.resultado) this.marcaX = Math.round(Math.min(1.6, Math.max(-0.6, x)) * 100) / 100; }
  marcarCruzamento() {
    const a = this.ajusteA, c = this.ajusteB, x = this.cruza;
    if (!a || !c || !x || this.resultado) return;
    if (Math.abs(this.marcaX - x.x) > SIM.tolerancia_cruzamento_1_mM) {
      this.avisar('aviso', `Aqui as retas ainda estão separadas. Leve o marcador para a ${this.marcaX < x.x ? 'direita' : 'esquerda'}.`);
      return;
    }
    const alfa = c.km / a.km;
    this.resultado = { alfa, ki: FOSFATO / (alfa - 1) };
    this.avisar('certo', `Cruzam no eixo vertical: mesmo Vmáx. O Kₘ aparente subiu ${fmt(alfa, 1)} vezes, e Kᵢ = ${fmt(this.resultado.ki, 1)} mmol/L.`);
    this.conferir();
  }

  // ---------- resíduo ----------
  destinar(destino: string) {
    if (!this.resultado) { this.avisar('erro', 'Compare as duas retas antes de descartar.'); return; }
    if (destino === 'pia') { this.erro('pia'); this.avisar('erro', 'Na pia, não: o p-nitrofenol é nocivo para a vida aquática.'); return; }
    if (destino !== 'organico') { this.avisar('erro', 'Há p-nitrofenol e dietanolamina nas cubetas: use a bombona de orgânicos não halogenados.'); return; }
    this.destino = destino;
    this.avisar('certo', 'Cubetas recolhidas. A enzima volta para o frio.');
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, lambdaNm: 500, zeroFeito: false, brancoFeito: false, tampao: 'ph98',
      volume: 100, cubetas: [], previsao: null, corrida: null, ultima: null, gelo: true, atividade: 1, marcaKm: 6, km: null, marcaX: 1, resultado: null, destino: null, erros: [],
    });
  }

  // ---------- demonstração ----------
  private correr(s: Serie, k: number) { if (this.porEnzima(s, k)) this.avancar(1); }
  private correrTodas(s: Serie) { for (let k = this.proximaSemEnzima(s); k >= 0 && !this.motivoSemEnzima(s, k); k = this.proximaSemEnzima(s)) this.correr(s, k); }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'lambda', executar: () => this.ajustarLambda(SIM.lambda_nm) },
      { id: 'zero', executar: () => this.fazerZero() },
      { id: 'branco', executar: () => this.fazerBranco() },
      { id: 'pipetar', executar: () => { this.girarPipeta(SIM.volumes_a_uL[0]); this.pipetar(); } },
      { id: 'resto', executar: () => this.pipetarResto() },
      { id: 'primeira', executar: () => { this.prever('curva'); this.correr('a', 0); } },
      { id: 'janela', executar: () => { this.moverJanela(60); this.marcarJanela(); } },
      { id: 'serie', executar: () => this.correrTodas('a') },
      { id: 'km', executar: () => { if (this.ajusteA) this.moverKm(this.ajusteA.km); this.marcarKm(); } },
      { id: 'fosfato', executar: () => { this.pipetarResto(); this.correrTodas('b'); } },
      { id: 'comparar', executar: () => { if (this.cruza) this.moverX(this.cruza.x); this.marcarCruzamento(); } },
      { id: 'residuos', executar: () => this.destinar('organico') },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
export { ALFA };
