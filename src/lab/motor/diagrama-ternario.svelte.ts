// ============================================================
// diagrama-ternario.svelte.ts — o MOTOR do diagrama ternário: titular até a turvação que fica, separar as camadas,
// traçar a linha de amarração e conferir a alavanca. Modelo em src/lab/modelos/diagrama-ternario.ts.
// ============================================================
import d from '../../data/lab/diagrama-ternario.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { CURVA, MISTURA, alavanca, fracaoAcido, naCurva, naTitulacao, type Comp, type Ramo } from '../modelos/diagrama-ternario';

export const SIM = d.simulacao, MIST = d.literatura.mistura;
const B = d.literatura.binodal;
const frasco = (ramo: Ramo, i: number) => ({ ramo, acido: B[ramo][i][0], Veq: B[ramo][i][1], ref: CURVA[ramo][i] });
/** seis frascos já preparados: três de água e três de acetato, com ácido crescente */
export const FRASCOS = [frasco('aq', 0), frasco('aq', 2), frasco('aq', 4), frasco('org', 0), frasco('org', 2), frasco('org', 5)];
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas. Acetato de etila pega fogo com facilidade: nenhuma chama por perto.' },
  { id: 'prever', titulo: 'Prever', instrucao: 'Água e acetato quase não se misturam. O que o ácido acético faz com isso?' },
  { id: 'agua', titulo: 'Água, gota a gota', instrucao: 'Frascos 1 a 3: água com cada vez mais ácido. Pingue acetato até a turvação que não some.' },
  { id: 'ester', titulo: 'Acetato, gota a gota', instrucao: 'Frascos 4 a 6: agora o frasco tem acetato e a bureta tem água. O outro lado da curva.' },
  { id: 'funil', titulo: 'Separar as camadas', instrucao: 'Uma mistura de dentro do domo: alivie, agite, tire a rolha e escoe a camada de baixo até a linha.' },
  { id: 'titular', titulo: 'Medir o ácido', instrucao: 'Titule 5 mL de cada camada com NaOH.' },
  { id: 'amarrar', titulo: 'Amarrar', instrucao: 'Leve cada ponta pela curva até o teor de ácido que você mediu.' },
  { id: 'pesar', titulo: 'Conferir a alavanca', instrucao: 'Pese as duas camadas e compare com os braços da linha.' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'A camada orgânica é inflamável. A aquosa ainda tem acetato dissolvido.' },
];
export const NOMES_ERROS: Record<string, string> = {
  passou: 'titulante além da turvação (ponto fora da curva)', local: 'ponto marcado sem agitar (turvação só onde a gota caiu)', pressao: 'funil agitado sem aliviar (rolha saltou)',
  interface: 'camada de cima escoada junto', destino: 'resíduo no destino errado',
};
export const DESTINOS = [{ id: 'organicos', nome: 'Orgânicos sem cloro' }, { id: 'aquosos', nome: 'Aquosos' }, { id: 'pia', nome: 'Pia' }] as const;
export type Efeito = 'mais' | 'menos' | 'igual';

export class BancadaTernario extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  previsao = $state<Efeito | null>(null);
  ativo = $state(0);
  V = $state(0);
  agitando = $state(false);
  abertura = $state(0);
  pontos = $state<(number | null)[]>(Array(6).fill(null));
  carregado = $state(false);
  aliviado = $state(false);
  agitado = $state(false);
  rolha = $state(true);
  tornFunil = $state(0);
  Vaq = $state(0);
  Vorg = $state(0);
  colhido = $state(0);
  junto = $state(0);
  separado = $state(false);
  titulado = $state(false);
  pontas = $state<{ aq: number; org: number }>({ aq: 0.55, org: 0.55 });
  amarrada = $state(false);
  pesado = $state(false);
  fora = $state<string[]>([]);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get frasco() { return FRASCOS[this.ativo]; }
  get comp(): Comp { return naTitulacao(this.frasco.ramo, this.frasco.acido, this.V); }
  get persiste() { return this.V >= this.frasco.Veq; }
  /** o que se vê, de 0 (límpido) a 1 (leitoso) */
  get turvo() {
    const v = this.V / this.frasco.Veq;
    if (this.persiste) return Math.min(1, 0.45 + 1.6 * (v - 1));
    if (!this.agitando) return v > SIM.turva_local ? 0.5 : 0;
    return this.abertura > 0 && v > SIM.passageira ? 0.3 * (v - SIM.passageira) / (1 - SIM.passageira) + 0.08 : 0;
  }
  composicao(i: number): Comp | null { const V = this.pontos[i]; return V === null ? null : naTitulacao(FRASCOS[i].ramo, FRASCOS[i].acido, V); }
  get feitos() { return this.pontos.filter((p) => p !== null).length; }
  get acido() { return { aq: fracaoAcido(MIST.aq.NaOH_mL, MIST.aq.g, MIST.aq.mL), org: fracaoAcido(MIST.org.NaOH_mL, MIST.org.g, MIST.org.mL) }; }
  get linha() { return { aq: naCurva('aq', this.pontas.aq), org: naCurva('org', this.pontas.org) }; }
  noTeor(f: Ramo) { return Math.abs(this.linha[f][0] - this.acido[f]) <= SIM.tol_acido; }
  get pelaAlavanca() { return alavanca(this.linha.aq, this.linha.org, MISTURA); }
  get pelaBalanca() { return MIST.aq.g / (MIST.aq.g + MIST.org.g); }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'prever': return this.previsao !== null;
      case 'agua': return this.pontos.slice(0, 3).every((p) => p !== null);
      case 'ester': return this.pontos.slice(3).every((p) => p !== null);
      case 'funil': return this.separado;
      case 'titular': return this.titulado;
      case 'amarrar': return this.amarrada;
      case 'pesar': return this.pesado;
      case 'residuos': return this.fora.length === 2;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }
  private feito(texto: string, tipo: Mensagem['tipo'] = 'certo') { this.avisar(tipo, texto); this.conferir(); return true; }
  private livre(): boolean { return this.fichasLidas || this.nao('Antes, leia as fichas.'); }

  lerFichas() { this.fichasLidas = true; this.conferir(); }
  prever(p: Efeito): boolean {
    if (this.previsao || this.feitos) return false;
    this.previsao = p;
    return this.feito('Anotado. A bureta responde.');
  }

  // ---------- binodal ----------
  escolher(i: number): boolean {
    if (!this.livre()) return false;
    if (!this.previsao && this.modo !== 'livre') return this.nao('Primeiro, o seu palpite.');
    if (this.modo !== 'livre' && i > 2 && !this.cumprida('agua')) return this.nao('Termine antes os frascos 1 a 3.');
    this.abertura = 0;
    this.ativo = i; this.V = 0;
    this.mensagem = null;
    return true;
  }
  agitar(): boolean {
    if (!this.livre()) return false;
    this.agitando = !this.agitando;
    this.mensagem = null;
    return true;
  }
  girar(a: number): boolean {
    if (a > 0) {
      if (!this.livre()) return false;
      if (!this.previsao && this.modo !== 'livre') return this.nao('Primeiro, o seu palpite.');
      if (this.pontos[this.ativo] !== null) return this.nao('Este frasco já deu o seu ponto. Escolha outro.');
      if (!this.agitando && this.modo !== 'livre') return this.nao('Ligue a agitação: sem ela, turva só onde a gota cai.');
    }
    this.abertura = Math.max(0, Math.min(1, a));
    return true;
  }
  /** "turvou e ficou": marca o ponto com o volume da bureta */
  marcar(): boolean {
    const { Veq, ramo } = this.frasco, folga = Math.max(SIM.folga_mL, SIM.folga_rel * Veq);
    this.abertura = 0;
    if (this.pontos[this.ativo] !== null) return this.nao('Este ponto já está no triângulo.');
    if (this.turvo < 0.4) return this.nao(this.V > 0.3 ? 'Límpido: ainda é uma fase só. Pingue mais.' : 'Abra a torneira da bureta.');
    if (!this.persiste) {
      this.erro('local');
      this.avisar('erro', 'Sem agitar, turvou só onde a gota caiu. O ponto saiu dentro da região límpida.');
    } else if (this.V > Veq + folga) {
      this.erro('passou');
      if (this.modo !== 'livre') { const x = this.V; this.V = 0; return this.nao(`Passou: ${fmt(x, 1)} mL já é bem dentro do domo. Repita o frasco e feche aos primeiros sinais.`); }
    }
    this.pontos = this.pontos.map((p, i) => (i === this.ativo ? this.V : p));
    const c = this.composicao(this.ativo)!, prox = this.pontos.findIndex((p, i) => p === null && (i > 2) === (this.ativo > 2));
    const t = `${fmt(this.V, 1)} mL de ${ramo === 'aq' ? 'acetato' : 'água'}. Ponto com ${fmt(c[0] * 100, 0)}% de ácido.`;
    if (this.ativo === 2 && this.previsao) return this.feito(`${t} Com ácido, coube ${this.previsao === 'mais' ? 'mais acetato, como você previu' : 'mais acetato, não o que você previu'}: ${fmt(this.pontos[0] ?? 2.5, 1)}, depois ${fmt(this.V, 1)} mL.`);
    if (this.feitos === 6) return this.feito(`${t} Os seis desenham um domo.`);
    this.conferir();
    if (this.mensagem?.tipo !== 'erro') this.avisar('certo', prox >= 0 ? `${t} Próximo: frasco ${prox + 1}.` : t);
    return true;
  }

  // ---------- funil ----------
  carregar(): boolean {
    if (!this.livre()) return false;
    if (this.carregado) return this.nao('A mistura já está no funil.');
    if (this.modo !== 'livre' && !this.cumprida('ester')) return this.nao('Antes, os seis pontos da curva.');
    this.carregado = true; this.Vaq = MIST.aq.mL; this.Vorg = MIST.org.mL;
    return this.feito('23 mL de água, 2 mL de ácido e 25 mL de acetato: um ponto dentro do domo.');
  }
  aliviar(): boolean {
    if (!this.carregado || this.agitado) return this.nao(this.agitado ? 'Já agitado e aliviado.' : 'O funil está vazio.');
    if (!this.rolha) return this.nao('Ponha a rolha antes de inverter.');
    this.aliviado = true;
    return this.feito('Funil invertido, torneira aberta para cima: o vapor do acetato saiu.');
  }
  agitarFunil(): boolean {
    if (!this.carregado || this.agitado) return this.nao(this.agitado ? 'Já está em equilíbrio.' : 'O funil está vazio.');
    if (!this.rolha) return this.nao('Ponha a rolha antes de agitar.');
    if (!this.aliviado) {
      if (this.modo !== 'livre') return this.nao('Inverta e alivie a pressão antes de agitar.');
      this.erro('pressao'); this.Vaq *= 1 - SIM.perda_pressao; this.Vorg *= 1 - SIM.perda_pressao;
    }
    this.agitado = true;
    return this.feito(this.aliviado ? 'Misturou, descansou e voltou a separar: agora cada camada tem a sua parte do ácido.' : 'A rolha saltou: o vapor do acetato fez pressão e parte da mistura se perdeu.', this.aliviado ? 'certo' : 'erro');
  }
  alternarRolha(): boolean {
    if (!this.carregado || this.separado) return this.nao('Nada para tampar agora.');
    this.rolha = !this.rolha;
    this.mensagem = null;
    return true;
  }
  girarFunil(a: number): boolean {
    if (a > 0 && this.tornFunil === 0) {
      if (!this.carregado || this.separado) return this.nao('Nada para escoar agora.');
      if (!this.agitado) return this.nao('Agite antes: as camadas ainda não trocaram ácido.');
      if (this.rolha) return this.nao('Com a rolha posta, não escoa: não entra ar. Tire a rolha.');
      this.mensagem = null;
    }
    const estava = this.tornFunil > 0;
    this.tornFunil = Math.max(0, Math.min(1, a));
    if (estava && this.tornFunil === 0) this.fecharFunil();
    return true;
  }
  private fecharFunil() {
    if (this.Vaq > SIM.linha_mL) { this.avisar('aviso', `Ainda há ${fmt(this.Vaq, 0)} mL da camada de baixo.`); return; }
    if (this.junto > SIM.linha_mL) this.erro('interface');
    this.separado = true;
    this.feito(this.junto > SIM.linha_mL ? `Passaram ${fmt(this.junto, 1)} mL da camada de cima. Aqui, os números usam as camadas do artigo.` : 'Fechou na linha. Embaixo saiu a aquosa; a orgânica foi para outro frasco.', this.junto > SIM.linha_mL ? 'aviso' : 'certo');
  }

  // ---------- medir e traçar ----------
  titular(): boolean {
    if (!this.separado) return this.nao('Separe as camadas antes.');
    if (this.titulado) return this.nao('Já titulado.');
    this.titulado = true;
    return this.feito(`NaOH: ${fmt(MIST.aq.NaOH_mL, 2)} mL na aquosa e ${fmt(MIST.org.NaOH_mL, 2)} mL na orgânica. Ácido: ${fmt(this.acido.aq * 100, 1)}% e ${fmt(this.acido.org * 100, 1)}%.`);
  }
  mover(f: Ramo, u: number): boolean {
    if (!this.titulado) return this.nao('Falta medir o ácido de cada camada.');
    if (this.amarrada) return false;
    this.pontas = { ...this.pontas, [f]: Math.max(0, Math.min(1, u)) };
    if (this.noTeor('aq') && this.noTeor('org')) { this.mensagem = { tipo: 'certo', texto: 'As duas pontas estão no teor medido. Trace a linha.' }; } else this.mensagem = null;
    return true;
  }
  tracar(): boolean {
    if (this.amarrada) return false;
    if (!this.noTeor('aq') || !this.noTeor('org')) return this.nao(`A ponta ${this.noTeor('aq') ? 'da orgânica' : 'da aquosa'} ainda não está no teor medido.`);
    this.amarrada = true;
    return this.feito('A linha passa pelo ponto da mistura. Tinha de passar: nada se perdeu.');
  }
  pesar(): boolean {
    if (!this.amarrada) return this.nao('Trace a linha antes de conferir.');
    if (this.pesado) return this.nao('Já pesadas.');
    this.pesado = true;
    return this.feito(`Balança: ${fmt(this.pelaBalanca * 100, 0)}% na aquosa. Alavanca: ${fmt(this.pelaAlavanca * 100, 0)}%.`);
  }
  descartar(item: 'aquosa' | 'organica', destino: string): boolean {
    if (!this.pesado || this.fora.includes(item)) return this.nao('Não há o que recolher aí ainda.');
    if (destino !== (item === 'aquosa' ? 'aquosos' : 'organicos')) {
      this.erro('destino');
      this.avisar('erro', destino === 'pia' ? 'Na pia, não: há acetato de etila, inflamável, mesmo na camada de água.' : item === 'aquosa' ? 'É quase toda água: bombona de aquosos.' : 'É quase toda acetato de etila: orgânicos sem cloro.');
      return false;
    }
    this.fora = [...this.fora, item];
    return this.feito(this.fora.length === 2 ? 'Tudo recolhido.' : item === 'aquosa' ? 'Aquosa recolhida. Falta a orgânica.' : 'Orgânica recolhida. Falta a aquosa.');
  }

  /** passagem do tempo: bureta e funil */
  passar(dt: number) {
    if (this.abertura > 0) {
      const antes = this.persiste;
      this.V = Math.min(30, this.V + SIM.vazao_mL_s * this.abertura ** 2 * dt);
      if (!antes && this.persiste && this.agitando) this.avisar('certo', 'Turvou, e não some mais. Feche e marque.');
    }
    if (this.tornFunil > 0) {
      let q = SIM.funil_mL_s * this.tornFunil * dt * (this.Vaq < 3 && this.modo !== 'livre' ? 0.3 : 1);
      const a = Math.min(q, this.Vaq);
      this.Vaq -= a; this.colhido += a; q -= a;
      const o = Math.min(q, this.Vorg);
      this.Vorg -= o; this.junto += o; this.colhido += o;
      if (this.Vaq <= SIM.linha_mL && this.junto < SIM.linha_mL) this.avisar('certo', 'A linha chegou à torneira. Feche!');
    }
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, previsao: null, ativo: 0, V: 0, agitando: false, abertura: 0, pontos: Array(6).fill(null),
      carregado: false, aliviado: false, agitado: false, rolha: true, tornFunil: 0, Vaq: 0, Vorg: 0, colhido: 0, junto: 0, separado: false, titulado: false, pontas: { aq: 0.55, org: 0.55 }, amarrada: false, pesado: false, fora: [], erros: [],
    });
  }

  // ---------- demonstração ----------
  /** titula o frasco `i` como um bom operador: rápido no começo, gota a gota perto do fim */
  titularFrasco(i: number) {
    if (!this.escolher(i)) return;
    if (!this.agitando) this.agitar();
    for (let n = 0; n < 4000 && !this.persiste; n++) { this.girar(this.V < 0.75 * this.frasco.Veq ? 0.8 : 0.15); this.passar(0.05); }
    this.marcar();
  }
  escoarTudo() { for (this.girarFunil(0.7); this.tornFunil > 0 && this.Vaq > 0.3; ) this.passar(0.03); this.girarFunil(0); }
  /** posição na curva com o teor de ácido medido */
  uDoTeor(f: Ramo) { let m = 0; for (let u = 0; u <= 1; u += 0.005) if (Math.abs(naCurva(f, u)[0] - this.acido[f]) < Math.abs(naCurva(f, m)[0] - this.acido[f])) m = u; return m; }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'prever', executar: () => { this.prever('mais'); } },
      { id: 'agua', executar: () => [0, 1, 2].forEach((i) => this.titularFrasco(i)) },
      { id: 'ester', executar: () => [3, 4, 5].forEach((i) => this.titularFrasco(i)) },
      { id: 'funil', executar: () => { this.carregar(); this.aliviar(); this.agitarFunil(); this.alternarRolha(); this.escoarTudo(); } },
      { id: 'titular', executar: () => { this.titular(); } },
      { id: 'amarrar', executar: () => { this.mover('aq', this.uDoTeor('aq')); this.mover('org', this.uDoTeor('org')); this.tracar(); } },
      { id: 'pesar', executar: () => { this.pesar(); } },
      { id: 'residuos', executar: () => { this.descartar('aquosa', 'aquosos'); this.descartar('organica', 'organicos'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
