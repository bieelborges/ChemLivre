// ============================================================
// teste-de-chama.svelte.ts — o MOTOR do teste de chama: ajustar o bico, limpar o fio, levar gotas à chama, apontar o
// espectroscópio e casar o que se viu com os padrões. Modelo em src/lab/modelos/espectro-chama.ts.
// ============================================================
import d from '../../data/lab/teste-de-chama.json';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { chama, chamaAzul, composicao, elemento, limpar, notavel, somar, suja, type IdAmostra, type IdElemento, type Mistura } from '../modelos/espectro-chama';

export const SIM = d.simulacao;
export type Incognita = 'A' | 'B' | 'M';
export type Lugar = 'descanso' | 'hcl' | 'chama' | IdAmostra;
export const PADROES: IdElemento[] = ['li', 'na', 'k', 'ca', 'sr', 'ba', 'cu'];
export const INCOGNITAS: Incognita[] = ['A', 'B', 'M'];
export const nomeDe = (a: IdAmostra) => (a === 'A' || a === 'B' || a === 'M' ? `amostra ${a}` : elemento(a).sal);
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas: HCl 6 mol/L queima, sal de bário é tóxico. Óculos, luvas e cabelo preso perto do fogo.' },
  { id: 'chama', titulo: 'Chama azul', instrucao: 'Acenda o bico e gire o anel até entrar ar suficiente. A chama amarela brilha sozinha e esconde a cor do sal.' },
  { id: 'limpar', titulo: 'Limpar o fio', instrucao: 'Fio no HCl, fio na chama. Repita até a chama não mudar de cor.' },
  { id: 'padroes', titulo: 'Conhecer dois padrões', instrucao: 'Aponte o espectroscópio e teste um metal do grupo 1 e um entre Ca, Sr, Ba e Cu. Limpe o fio entre um e outro.' },
  { id: 'vermelhas', titulo: 'Duas chamas vermelhas', instrucao: 'Leve as amostras A e B à chama. É o mesmo metal? Dê o seu palpite.' },
  { id: 'linhas', titulo: 'Casar as linhas', instrucao: 'Compare o espectro de cada amostra com os padrões e toque no que casa.' },
  { id: 'mistura', titulo: 'O metal escondido', instrucao: 'A amostra M tem dois metais. A olho nu só se vê um: use o vidro azul ou o espectroscópio.' },
  { id: 'residuos', titulo: 'Fechar e recolher', instrucao: 'Feche o gás e leve as sobras ao destino certo: há bário e cobre nelas.' },
];
export const NOMES_ERROS: Record<string, string> = {
  suja: 'fio sujo na leitura (o resto anterior entrou na cor)', amarela: 'chama amarela (a fuligem escondeu o sal)', chute: 'resposta sem olhar as linhas', tubo: 'tubo levado para perto da chama', destino: 'sobras no destino errado',
};
export const DESTINOS = [{ id: 'metais', nome: 'Metais pesados' }, { id: 'aquosos', nome: 'Aquosos' }, { id: 'pia', nome: 'Pia' }] as const;
export interface Visto { cor: string; vidro: string | null; espectro: boolean; suja: boolean }

export class BancadaChama extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  gas = $state(false);
  /** abertura do anel de ar, 0 a 1 */
  ar = $state(SIM.ar_inicial);
  lugar = $state<Lugar>('descanso');
  acido = $state(false);
  carga = $state<IdAmostra | null>(null);
  /** o que ficou grudado no fio: começa com o sódio dos dedos */
  resto = $state<Mistura>({ na: 1 });
  espectro = $state(false);
  vidro = $state(false);
  vistos = $state<Partial<Record<IdAmostra, Visto>>>({});
  palpite = $state<'mesmo' | 'outro' | null>(null);
  respostas = $state<Partial<Record<Incognita, IdElemento[]>>>({});
  leituras = $state<Partial<Record<IdAmostra, number>>>({});
  fora = $state(false);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get azul() { return this.gas && chamaAzul(this.ar); }
  get suja() { return suja(this.resto); }
  /** o que está queimando agora */
  get emite(): Mistura { return this.gas && this.lugar === 'chama' ? somar(this.carga ? composicao(this.carga) : {}, notavel(this.resto)) : {}; }
  get cor() { return chama(this.emite, this.vidro); }
  get dominante(): IdAmostra | null { return this.lugar === 'chama' ? this.carga : null; }
  resolvida(a: Incognita) { return Object.keys(composicao(a)).every((id) => this.respostas[a]?.includes(id as IdElemento)); }
  get viuLinhas() { return (['li', 'na', 'k'] as const).some((a) => this.vistos[a]?.espectro); }
  get viuFaixas() { return (['ca', 'sr', 'ba', 'cu'] as const).some((a) => this.vistos[a]?.espectro); }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'chama': return this.azul;
      case 'limpar': return !this.suja;
      case 'padroes': return this.viuLinhas && this.viuFaixas;
      case 'vermelhas': return this.palpite !== null;
      case 'linhas': return this.resolvida('A') && this.resolvida('B');
      case 'mistura': return this.resolvida('M');
      case 'residuos': return this.fora && !this.gas;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }
  private feito(texto: string, tipo: Mensagem['tipo'] = 'certo') { this.avisar(tipo, texto); this.conferir(); return true; }
  private get guiado() { return this.modo !== 'livre'; }

  lerFichas() { this.fichasLidas = true; this.conferir(); }

  // ---------- bico ----------
  acender(): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    if (this.gas) {
      if (this.guiado && this.atual.id !== 'residuos') return this.nao('Ainda vamos usar a chama.');
      if (this.lugar === 'chama') this.pousar();
      this.gas = false;
      return this.feito('Gás fechado.');
    }
    if (this.fora) return this.nao('O experimento terminou: deixe o gás fechado.');
    this.gas = true;
    return this.feito(this.azul ? 'Chama azul.' : 'Acesa, mas amarela: falta ar. Gire o anel.', this.azul ? 'certo' : 'aviso');
  }
  girarAr(v: number) {
    const antes = this.azul;
    this.ar = Math.min(1, Math.max(0, v));
    if (this.azul && !antes) this.feito('Azul e quase sem brilho: agora qualquer cor é do sal.');
    else if (antes && !this.azul) this.avisar('aviso', 'Sem ar, a fuligem quente brilha em amarelo.');
    if (this.azul) this.anotar();
  }

  // ---------- fio ----------
  /** ao sair da chama ou trocar de líquido, o que estava na argola vira resto */
  private assentar() {
    if (this.carga) { const m = somar(this.resto, composicao(this.carga)); this.resto = Object.fromEntries(Object.entries(m).map(([k, q]) => [k, Math.min(1, q!)])) as Mistura; }
    this.carga = null;
  }
  private pousar() { this.assentar(); this.lugar = 'descanso'; }
  molhar(em: 'hcl' | IdAmostra): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    if (this.guiado && !this.azul) return this.nao('Antes, deixe a chama azul.');
    if (em === 'hcl') {
      this.assentar();
      this.acido = true; this.lugar = 'hcl';
      return this.feito('O HCl leva o que grudou no fio. Agora, chama.');
    }
    if (this.guiado) {
      if (this.suja || this.carga) return this.nao(this.carga ? `O fio já tem ${nomeDe(this.carga)}. ${this.lugar === 'chama' ? 'Limpe antes de trocar.' : 'Leve à chama.'}` : 'Fio sujo. Primeiro HCl e chama.');
      const vez = ETAPAS.findIndex((e) => e.id === (em === 'M' ? 'mistura' : 'vermelhas'));
      if ((em === 'A' || em === 'B' || em === 'M') && this.etapa < vez) return this.nao('Essa é um desafio: primeiro conheça os padrões.');
    }
    this.assentar();
    this.acido = false; this.carga = em; this.lugar = em;
    return this.feito(`Uma gota de ${nomeDe(em)} na argola.`);
  }
  levar(): boolean {
    if (!this.gas) return this.nao('O bico está apagado.');
    if (this.guiado && !this.azul) return this.nao('Chama amarela esconde a cor. Abra o ar.');
    if (this.lugar === 'chama') return this.nao(this.carga ? 'Já está na chama.' : 'O fio já está na chama. Para limpar mais, volte ao HCl.');
    this.lugar = 'chama';
    if (this.carga) return this.anotar();
    if (this.acido) {
      this.acido = false; this.resto = limpar(this.resto);
      return this.suja ? this.feito('Ainda amarelo: o sódio insiste. HCl de novo.', 'aviso') : this.feito('A chama não mudou de cor. Fio limpo.');
    }
    return this.suja ? this.feito('Colorida, sem amostra nenhuma: é resto no fio. Mergulhe no HCl.', 'aviso') : this.feito('Fio limpo, chama azul.');
  }
  /** guarda o que está à vista agora: cor a olho, cor pelo vidro e se houve espectro */
  private anotar(): boolean {
    const a = this.carga;
    if (!a || this.lugar !== 'chama' || !this.gas) return true;
    if (!this.azul) { this.erro('amarela'); return this.feito('Só se vê o amarelo da fuligem. Abra o ar.', 'aviso'); }
    if (this.suja) this.erro('suja');
    const v = this.vistos[a];
    this.vistos = { ...this.vistos, [a]: { cor: chama(this.emite).cor, vidro: this.vidro ? chama(this.emite, true).cor : (v?.vidro ?? null), espectro: this.espectro || !!v?.espectro, suja: this.suja } };
    if (this.suja) return this.feito('O fio estava sujo: a cor é da amostra mais o resto.', 'aviso');
    return this.feito(this.falar(a));
  }
  private falar(a: IdAmostra): string {
    if (a === 'M') return this.vidro ? 'Sem o amarelo, aparece um lilás rosado. Quem estava escondido?' : this.espectro ? 'Uma linha no amarelo e um par no vermelho extremo.' : 'Amarelo forte. Será só sódio?';
    if (a === 'A' || a === 'B') return this.espectro && (this.palpite || !this.guiado) ? (a === 'A' ? 'Vermelho com linhas finas.' : 'Vermelho com faixas largas e uma linha azul.') : 'Chama vermelha.';
    const e = elemento(a);
    return `${e.sal}: ${this.vidro ? `chama ${e.cor_nome} a olho nu; pelo vidro, muda` : `chama ${e.cor_nome}`}${this.espectro ? (e.faixas.length ? ', com faixas largas' : ', só linhas finas') : ''}.`;
  }

  // ---------- olhar ----------
  apontar(): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    this.espectro = !this.espectro;
    if (this.espectro && this.carga && this.lugar === 'chama') return this.anotar();
    return this.feito(this.espectro ? 'Fenda apontada para a chama.' : 'Espectroscópio de lado.');
  }
  porVidro(): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    this.vidro = !this.vidro;
    if (this.vidro && this.carga && this.lugar === 'chama') return this.anotar();
    return this.feito(this.vidro ? 'Vidro azul na frente da chama.' : 'Vidro de lado.');
  }
  ler(nm: number) { if (this.dominante) this.leituras = { ...this.leituras, [this.dominante]: nm }; }

  // ---------- respostas ----------
  prever(p: 'mesmo' | 'outro'): boolean {
    if (!this.vistos.A || !this.vistos.B) return this.nao('Leve A e B à chama antes de responder.');
    if (this.palpite) return this.nao('Palpite já guardado.');
    this.palpite = p;
    return this.feito('Palpite guardado. As linhas vão dizer.');
  }
  casar(a: Incognita, id: IdElemento): boolean {
    const v = this.vistos[a];
    if (!(v?.espectro || (a === 'M' && v?.vidro))) { this.erro('chute'); return this.nao(a === 'M' ? 'Só pela cor, não dá. Use o vidro azul ou o espectroscópio.' : 'Só pela cor, não dá: aponte o espectroscópio.'); }
    if (this.respostas[a]?.includes(id)) return this.nao('Esse já está marcado.');
    if (!(id in composicao(a))) {
      const e = elemento(id), nm = e.faixas.length ? Math.max(...e.faixas[0].picos.filter((p) => p[1] === 100).map((p) => p[0])) : Math.round(e.linhas[0].nm);
      return this.nao(`${e.simbolo} mostraria ${e.faixas.length ? 'uma faixa' : 'uma linha'} em ${nm} nm. Compare de novo.`);
    }
    this.respostas = { ...this.respostas, [a]: [...(this.respostas[a] ?? []), id] };
    if (a === 'M') return this.feito(this.resolvida('M') ? 'Sódio e potássio. O amarelo escondia o lilás.' : `${elemento(id).simbolo} está lá. Falta um.`);
    return this.feito(a === 'A' ? 'A é lítio: linha fina em 671 nm.' : 'B é estrôncio: faixas de SrOH e SrCl e a linha azul em 461 nm.');
  }

  // ---------- fim ----------
  aproximarTubo(): boolean { this.erro('tubo'); this.avisar('erro', 'O tubo fica na estante: perto do fogo ele espirra ou quebra. Só o fio vai à chama.'); return false; }
  descartar(destino: string): boolean {
    if (this.fora) return this.nao('Já foi recolhido.');
    if (this.guiado && !this.resolvida('M')) return this.nao('Ainda vamos usar as soluções.');
    if (destino !== 'metais') { this.erro('destino'); this.avisar('erro', destino === 'pia' ? 'Na pia, não: há bário, tóxico, e cobre, que mata a vida na água.' : 'Tem bário, estrôncio e cobre: vai na bombona de metais.'); return false; }
    this.fora = true;
    return this.feito(this.gas ? 'Sobras recolhidas. Falta fechar o gás.' : 'Sobras recolhidas e gás fechado.');
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, gas: false, ar: SIM.ar_inicial, lugar: 'descanso', acido: false, carga: null, resto: { na: 1 }, espectro: false, vidro: false, vistos: {}, palpite: null, respostas: {}, leituras: {}, fora: false, erros: [],
    });
  }

  // ---------- demonstração ----------
  private lavar() { for (let i = 0; i < 4 && (this.suja || this.carga); i++) { this.molhar('hcl'); this.levar(); } }
  private testar(a: IdAmostra) { this.lavar(); this.molhar(a); this.levar(); }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'acender', executar: () => { this.acender(); } },
      { id: 'chama', executar: () => this.girarAr(1) },
      { id: 'limpar', executar: () => this.lavar() },
      { id: 'linha', executar: () => { this.apontar(); this.testar('k'); } },
      { id: 'faixa', executar: () => this.testar('ba') },
      { id: 'A', executar: () => { this.apontar(); this.testar('A'); } },
      { id: 'B', executar: () => { this.testar('B'); this.prever('outro'); } },
      { id: 'linhas', executar: () => { this.apontar(); this.testar('A'); this.casar('A', 'li'); this.testar('B'); this.casar('B', 'sr'); } },
      { id: 'M', executar: () => { this.apontar(); this.testar('M'); } },
      { id: 'mistura', executar: () => { this.porVidro(); this.casar('M', 'k'); this.casar('M', 'na'); } },
      { id: 'residuos', executar: () => { this.porVidro(); this.acender(); this.descartar('metais'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
