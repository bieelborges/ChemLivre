// ============================================================
// acetato-de-isoamila.svelte.ts — o MOTOR da esterificação de Fischer: escolher o excesso, refluxar até parar,
// lavar aliviando o CO₂, secar, destilar trocando o frasco na hora. Modelo em src/lab/modelos/esterificacao-fischer.ts.
// ============================================================
import d from '../../data/lab/acetato-de-isoamila.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { TEORICA_g, avanco, bruto, colhido, conversaoComAcido, temperatura } from '../modelos/esterificacao-fischer';

export const SIM = d.simulacao, REC = d.literatura.receita;
export const ACIDO_MIN = 8, ACIDO_MAX = 35;
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas. Líquidos inflamáveis e ácido concentrado: capela, óculos e luvas.' },
  { id: 'prever', titulo: 'Escolher e prever', instrucao: 'Quanto ácido acético para 15 mL de álcool? E quanto do álcool vai virar éster?' },
  { id: 'montar', titulo: 'Montar o refluxo', instrucao: 'Junte H₂SO₄ devagar e as pedras de ebulição. Ligue a água do condensador antes do calor.' },
  { id: 'refluxo', titulo: 'Refluxo', instrucao: 'Ferva até o éster parar de crescer. O vapor sobe, condensa e volta.' },
  { id: 'lavar', titulo: 'Lavar', instrucao: 'Primeiro água, depois bicarbonato. Alivie o gás antes de agitar e escoe a camada de baixo.' },
  { id: 'secar', titulo: 'Secar', instrucao: 'Sulfato de magnésio, até o líquido ficar límpido.' },
  { id: 'destilar', titulo: 'Destilar', instrucao: 'O álcool sai primeiro. Troque o frasco a 134 °C e pare antes de o balão secar.' },
  { id: 'pesar', titulo: 'Pesar', instrucao: 'Compare a massa com a teórica e com o teto do equilíbrio.' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'Águas de lavagem, primeira fração e sulfato vão para lugares diferentes.' },
];
export const NOMES_ERROS: Record<string, string> = {
  seco: 'refluxo sem água no condensador (vapor perdido)', salto: 'aquecimento sem pedras de ebulição (saltou)', pressa: 'refluxo parado antes do equilíbrio', rolha: 'funil agitado sem aliviar o CO₂',
  interface: 'camada orgânica escoada junto', cedo: 'frasco trocado antes de 134 °C (álcool no produto)', tarde: 'frasco trocado tarde (éster na primeira fração)', balao: 'balão destilado até secar', destino: 'resíduo no destino errado',
};
export const DESTINOS = [{ id: 'organicos', nome: 'Orgânicos sem cloro' }, { id: 'aquosos', nome: 'Aquosos' }, { id: 'solidos', nome: 'Sólidos' }, { id: 'pia', nome: 'Pia' }] as const;
export type Residuo = 'aguas' | 'cabeca' | 'sal';
const CERTO: Record<Residuo, string> = { aguas: 'aquosos', cabeca: 'organicos', sal: 'solidos' };

export class BancadaFischer extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  acido_mL = $state(REC.acido_mL);
  palpite = $state(50);
  junto = $state(false);
  h2so4 = $state(false);
  pedras = $state(false);
  agua = $state(false);
  manta = $state(false);
  t = $state(0);
  refluxado = $state(false);
  retido = $state(1);
  /** lavagens já terminadas (0 a 2) e o que está no funil */
  lavagens = $state(0);
  cheio = $state(false);
  aliviado = $state(false);
  agitado = $state(false);
  rolha = $state(true);
  tornFunil = $state(0);
  Vaq = $state(0);
  Vorg = $state(0);
  escoado = $state(0);
  vazou = $state(0);
  sulfato = $state(false);
  secagem = $state(0);
  v = $state(0);
  troca = $state<number | null>(null);
  parado = $state(false);
  pesado = $state(false);
  fora = $state<Residuo[]>([]);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get teto() { return conversaoComAcido(this.acido_mL); }
  get conv() { return this.junto ? avanco(this.acido_mL, this.t) : 0; }
  get lavado() { return this.lavagens >= 2; }
  get seco() { return this.secagem >= 1; }
  get bruto() { return bruto(this.conv, this.retido); }
  get T() { return this.v > 0 || this.manta ? temperatura(this.bruto, this.v) : 25; }
  get destilando() { return this.seco && this.manta && !this.parado; }
  get resta() { return Math.max(0, this.bruto.total - this.v); }
  get produto() { return colhido(this.bruto, this.troca ?? this.v, this.v); }
  get rendimento() { return this.produto.massa / TEORICA_g; }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'prever': return this.junto;
      case 'montar': return this.h2so4 && ((this.pedras && this.agua) || this.t > 0);
      case 'refluxo': return this.refluxado;
      case 'lavar': return this.lavado;
      case 'secar': return this.seco;
      case 'destilar': return this.parado;
      case 'pesar': return this.pesado;
      case 'residuos': return this.fora.length === 3;
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }
  private nao(texto: string) { this.avisar('aviso', texto); return false; }
  private feito(texto: string, tipo: Mensagem['tipo'] = 'certo') { this.avisar(tipo, texto); this.conferir(); return true; }
  private get guiado() { return this.modo !== 'livre'; }

  lerFichas() { this.fichasLidas = true; this.conferir(); }

  // ---------- reação ----------
  medir(mL: number) { if (!this.junto) this.acido_mL = Math.max(ACIDO_MIN, Math.min(ACIDO_MAX, Math.round(mL))); }
  prever(p: number) { if (!this.junto) this.palpite = Math.max(0, Math.min(100, Math.round(p))); }
  juntar(): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    if (this.junto) return this.nao('Já está no balão.');
    this.junto = true;
    return this.feito(`${fmt(this.acido_mL, 0)} mL de ácido e 15 mL de álcool no balão. Seu palpite: ${this.palpite}% do álcool.`);
  }
  porH2so4(): boolean {
    if (!this.junto) return this.nao('Primeiro, ácido acético e álcool no balão.');
    if (this.h2so4) return this.nao('O catalisador já está no balão.');
    this.h2so4 = true;
    return this.feito('4 mL de H₂SO₄, devagar, girando o balão: ele esquenta.');
  }
  porPedras(): boolean {
    if (!this.junto) return this.nao('Primeiro, os líquidos.');
    if (this.pedras) return this.nao('Já há pedras de ebulição.');
    if (this.manta || this.t > 0) return this.nao('Nunca em líquido quente: ele salta de uma vez.');
    this.pedras = true;
    return this.feito('Pedras no fundo: as bolhas vão nascer nelas, pequenas.');
  }
  abrirAgua(): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    if (this.agua && this.manta && this.guiado) return this.nao('Com a manta ligada, a água fica aberta.');
    this.agua = !this.agua;
    return this.feito(this.agua ? 'Água entrando por baixo: a camisa enche e esfria por inteiro.' : 'Água fechada.', this.agua ? 'certo' : 'aviso');
  }
  ligarManta(): boolean {
    if (this.seco) return this.ligarDestilacao();
    if (this.refluxado) return this.nao('O refluxo terminou. Falta lavar e secar.');
    if (this.manta) return this.pararRefluxo();
    if (!this.h2so4) return this.nao(this.junto ? 'Falta o catalisador, H₂SO₄.' : 'O balão está vazio.');
    if (!this.pedras) {
      if (this.guiado) return this.nao('Faltam as pedras de ebulição: sem elas, o líquido salta.');
      this.erro('salto'); this.retido *= 1 - SIM.perda_salto;
    }
    if (!this.agua && this.guiado) return this.nao('Abra a água do condensador antes do calor.');
    this.manta = true;
    return this.feito(!this.pedras ? 'Saltou! Sem pedras, o líquido superaqueceu e ferveu de uma vez. Parte se perdeu.' : this.agua ? 'Fervendo. O vapor sobe até o condensador e volta em gotas.' : 'Sem água fria, o vapor atravessa o condensador e vai embora.', this.pedras && this.agua ? 'certo' : 'erro');
  }
  pararRefluxo(): boolean {
    if (this.t < SIM.parado_min) {
      if (this.guiado) return this.nao('A curva ainda sobe. Espere ela parar.');
      this.erro('pressa');
    }
    this.manta = false; this.refluxado = true;
    return this.feito(`${fmt(this.t, 0)} min: ${fmt(this.conv * 100, 0)}% do álcool virou éster. ${this.t < SIM.parado_min ? `Parou cedo: o teto era ${fmt(this.teto * 100, 0)}%.` : 'Mais tempo não ajuda: ida e volta empataram.'}`, this.t < SIM.parado_min ? 'aviso' : 'certo');
  }

  // ---------- lavagens ----------
  verter(): boolean {
    if (!this.refluxado) return this.nao('Antes, o refluxo.');
    if (this.lavado) return this.nao('Já lavado.');
    if (this.cheio) return this.nao('Escoe a camada de baixo antes.');
    const n = this.lavagens;
    this.cheio = true; this.aliviado = this.agitado = false; this.rolha = true; this.vazou = 0;
    this.Vorg = Math.max(8, this.bruto.total);
    this.Vaq = n === 0 ? REC.agua_mL + this.acido_mL : REC.bicarbonato_mL;
    return this.feito(n === 0 ? 'Água fria: leva o H₂SO₄ e quase todo o ácido acético.' : 'NaHCO₃ a 5%: borbulha, porque ainda havia ácido.');
  }
  aliviar(): boolean {
    if (!this.cheio || this.agitado) return this.nao(this.agitado ? 'Já aliviado.' : 'O funil está vazio.');
    this.aliviado = true;
    return this.feito(this.lavagens === 1 ? 'Funil invertido, torneira para cima: o CO₂ saiu chiando.' : 'Funil invertido e aliviado.');
  }
  agitar(): boolean {
    if (!this.cheio || this.agitado) return this.nao(this.agitado ? 'Já agitado.' : 'O funil está vazio.');
    if (!this.aliviado) {
      if (this.guiado) return this.nao('Alivie a pressão antes de agitar.');
      if (this.lavagens === 1) { this.erro('rolha'); this.retido *= 1 - SIM.perda_rolha; this.Vorg *= 1 - SIM.perda_rolha; }
    }
    this.agitado = true;
    const saltou = !this.aliviado && this.lavagens === 1;
    return this.feito(saltou ? 'A rolha saltou: o CO₂ fez pressão e levou parte do éster.' : 'Agitado e em repouso. O éster, menos denso, fica em cima.', saltou ? 'erro' : 'certo');
  }
  tirarRolha(): boolean {
    if (!this.cheio) return this.nao('O funil está vazio.');
    this.rolha = !this.rolha; this.mensagem = null;
    return true;
  }
  girarFunil(a: number): boolean {
    if (a > 0 && this.tornFunil === 0) {
      if (!this.cheio) return this.nao('Nada para escoar agora.');
      if (!this.agitado) return this.nao('Agite antes de escoar.');
      if (this.rolha) return this.nao('Com a rolha posta não entra ar. Tire a rolha.');
      this.mensagem = null;
    }
    const estava = this.tornFunil > 0;
    this.tornFunil = Math.max(0, Math.min(1, a));
    if (estava && this.tornFunil === 0) this.fecharFunil();
    return true;
  }
  private fecharFunil() {
    if (this.Vaq > SIM.linha_mL) return void this.avisar('aviso', `Ainda há ${fmt(this.Vaq, 0)} mL da camada de baixo.`);
    const levou = this.vazou > SIM.linha_mL;
    if (levou) { this.erro('interface'); this.retido *= 1 - this.vazou / (this.vazou + this.Vorg); }
    this.retido *= 1 - SIM.perda_lavagem;
    this.cheio = false; this.Vaq = 0; this.rolha = true; this.lavagens++;
    this.feito(levou ? `Foram ${fmt(this.vazou, 1)} mL de éster junto com a água.` : this.lavado ? 'Lavado. O papel indicador já não acusa ácido.' : 'A água saiu. Agora, o bicarbonato.', levou ? 'aviso' : 'certo');
  }
  secar(): boolean {
    if (!this.lavado) return this.nao('Antes, as duas lavagens.');
    if (this.sulfato) return this.nao('O sulfato já está no frasco.');
    this.sulfato = true;
    this.avisar('certo', 'O sulfato prende a água. O turvo vai sumindo.');
    return true;
  }

  // ---------- destilação ----------
  private ligarDestilacao(): boolean {
    if (this.parado) return this.nao('A destilação terminou.');
    if (this.manta) return this.pararDestilacao();
    if (!this.agua) { if (this.guiado) return this.nao('Abra a água do condensador.'); this.erro('seco'); this.retido *= 1 - SIM.perda_sem_agua; }
    this.manta = true;
    return this.feito('Aquecendo. As primeiras gotas são de álcool, com um pouco de éster.');
  }
  trocarFrasco(): boolean {
    if (!this.seco || !(this.v > 0) || this.parado) return this.nao('Nada destilando agora.');
    if (this.troca !== null) return this.nao('O frasco do éster já está no lugar.');
    if (this.T < SIM.T_troca - 0.5) {
      if (this.guiado) return this.nao(`${fmt(this.T, 0)} °C: ainda sai álcool. Espere 134 °C.`);
      this.erro('cedo');
    } else if (this.v > this.bruto.cabeca + 1.5) this.erro('tarde');
    this.troca = this.v;
    return this.feito(`Frasco trocado a ${fmt(this.T, 1)} °C.${this.v > this.bruto.cabeca + 1.5 ? ' Um tanto tarde: já saía éster.' : ''}`);
  }
  pararDestilacao(): boolean {
    if (this.troca === null) return this.nao('Falta trocar o frasco: tudo caiu na primeira fração.');
    if (this.resta > 3.5 && this.guiado) return this.nao('Ainda há bastante éster no balão.');
    this.manta = false; this.parado = true;
    return this.feito(this.resta < 0.05 ? 'O balão secou.' : `Parado com ${fmt(this.resta, 1)} mL no balão: vidro seco e quente racha, e o resíduo queima.`);
  }
  pesar(): boolean {
    if (!this.parado) return this.nao('Termine a destilação.');
    if (this.pesado) return this.nao('Já pesado.');
    this.pesado = true;
    const m = this.produto;
    return this.feito(`${fmt(m.massa, 1)} g com cheiro de banana: ${fmt(this.rendimento * 100, 0)}% do teórico.${m.alcool > 0.03 ? ` Mas ${fmt(m.alcool * 100, 0)}% é álcool.` : ''}`, m.alcool > 0.03 ? 'aviso' : 'certo');
  }
  descartar(item: Residuo, destino: string): boolean {
    if (!this.pesado || this.fora.includes(item)) return this.nao('Não há o que recolher aí ainda.');
    if (destino !== CERTO[item]) {
      this.erro('destino');
      this.avisar('erro', destino === 'pia' ? 'Na pia, não: ácido, sal e líquido inflamável têm recipiente próprio.' : item === 'aguas' ? 'É água com ácido e sais: aquosos.' : item === 'cabeca' ? 'É líquido orgânico inflamável, sem cloro.' : 'É um sólido molhado de éster: sólidos.');
      return false;
    }
    this.fora = [...this.fora, item];
    return this.feito(this.fora.length === 3 ? 'Tudo recolhido.' : 'Certo. Falta mais.');
  }

  /** passagem do tempo: refluxo, funil, secagem e destilação */
  passar(dt: number) {
    if (this.manta && !this.refluxado) {
      const antes = this.t;
      this.t = Math.min(REC.refluxo_min, this.t + SIM.min_por_s * dt);
      if (!this.agua && this.t < REC.refluxo_min) { this.erro('seco'); this.retido *= 1 - (SIM.perda_sem_agua * SIM.min_por_s * dt) / 30; }
      if (antes < SIM.parado_min && this.t >= SIM.parado_min) this.avisar('certo', 'A curva ficou plana. Pode desligar a manta.');
    }
    if (this.tornFunil > 0) {
      let q = SIM.funil_mL_s * this.tornFunil * dt * (this.Vaq < 8 && this.guiado ? 0.25 : 1);
      const a = Math.min(q, this.Vaq); this.Vaq -= a; this.escoado += a; q -= a;
      const o = Math.min(q, this.Vorg); this.Vorg -= o; this.vazou += o; this.escoado += o;
      if (this.Vaq <= SIM.linha_mL && this.vazou < SIM.linha_mL) this.avisar('certo', 'A linha chegou à torneira. Feche!');
    }
    if (this.sulfato && this.secagem < 1) {
      this.secagem = Math.min(1, this.secagem + dt / 2.5);
      if (this.seco) this.feito('Límpido: está seco. O líquido vai para o balão de destilação.');
    }
    if (this.destilando) {
      const antes = this.T;
      this.v = Math.min(this.bruto.total, this.v + SIM.dest_mL_s * dt);
      if (antes < SIM.T_troca && this.T >= SIM.T_troca && this.troca === null) this.avisar('certo', '134 °C. Troque o frasco!');
      if (this.resta <= SIM.resto_mL && this.guiado) { if (this.troca === null) this.v = this.bruto.total - SIM.resto_mL; else this.pararDestilacao(); }
      if (this.resta <= 0) { this.erro('balao'); this.troca ??= this.v; this.pararDestilacao(); }
    }
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, acido_mL: REC.acido_mL, palpite: 50, junto: false, h2so4: false, pedras: false, agua: false, manta: false, t: 0, refluxado: false, retido: 1,
      lavagens: 0, cheio: false, aliviado: false, agitado: false, rolha: true, tornFunil: 0, Vaq: 0, Vorg: 0, escoado: 0, vazou: 0, sulfato: false, secagem: 0, v: 0, troca: null, parado: false, pesado: false, fora: [], erros: [],
    });
  }

  // ---------- demonstração ----------
  private ate(fim: () => boolean, dt = 0.05) { for (let n = 0; n < 5000 && !fim(); n++) this.passar(dt); }
  lavar() {
    this.verter(); this.aliviar(); this.agitar(); this.tirarRolha(); this.girarFunil(0.6);
    this.ate(() => this.Vaq <= 0.4, 0.02); this.girarFunil(0);
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'prever', executar: () => { this.medir(20); this.prever(75); this.juntar(); } },
      { id: 'montar', executar: () => { this.porH2so4(); this.porPedras(); this.abrirAgua(); } },
      { id: 'refluxo', executar: () => { this.ligarManta(); this.ate(() => this.t >= REC.refluxo_min); this.ligarManta(); } },
      { id: 'lavar', executar: () => { this.lavar(); this.lavar(); } },
      { id: 'secar', executar: () => { this.secar(); this.ate(() => this.seco); } },
      { id: 'destilar', executar: () => { this.ligarManta(); this.ate(() => this.T >= SIM.T_troca); this.trocarFrasco(); this.ate(() => this.parado); } },
      { id: 'pesar', executar: () => { this.pesar(); } },
      { id: 'residuos', executar: () => { this.descartar('aguas', 'aquosos'); this.descartar('cabeca', 'organicos'); this.descartar('sal', 'solidos'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
