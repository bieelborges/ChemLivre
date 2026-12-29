// ============================================================
// corrosao-galvanica.svelte.ts — o MOTOR da corrosão em gel: lixar e montar os pregos, fazer o gel, pintar a previsão,
// verter na hora certa e deixar o tempo revelar ânodos e cátodos. Modelo em src/lab/modelos/corrosao-galvanica.ts.
// ============================================================
import d from '../../data/lab/corrosao-galvanica.json';
import { fmt } from '../formato';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { PLACAS, cor, ferroProtegido, halo, type Cor, type Placa, type Zona } from '../modelos/corrosao-galvanica';

export const SIM = d.simulacao;
export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas: luvas para os dois indicadores, e ferricianeto sempre longe de ácido.' },
  { id: 'pregos', titulo: 'Preparar os pregos', instrucao: 'Lixe até brilhar, dobre um prego e enrole cobre e zinco nos outros dois, bem apertados.' },
  { id: 'gel', titulo: 'Fazer o gel', instrucao: 'Sal e ágar na água fervendo. Desligue, espere amornar e pingue os dois indicadores.' },
  { id: 'prever', titulo: 'Pintar a previsão', instrucao: 'Azul onde o ferro sai, rosa onde o oxigênio reage. Pinte cada região antes de ver.' },
  { id: 'verter', titulo: 'Verter', instrucao: 'O gel vai morno: quente demais ainda escorre, frio demais endurece no béquer.' },
  { id: 'esperar', titulo: 'Esperar', instrucao: 'Deixe o tempo passar e veja onde nasce cada cor.' },
  { id: 'comparar', titulo: 'Explicar', instrucao: 'Abra as três placas e compare onde as correntes se cruzam.' },
  { id: 'residuos', titulo: 'Recolher', instrucao: 'Os metais se lavam e se guardam. O gel tem ferricianeto: escolha bem o destino.' },
];
export const NOMES_ERROS: Record<string, string> = {
  lixa: 'metais enrolados sem lixar (sem contato)', sal: 'gel sem sal (quase não conduz)', agar: 'gel sem ágar (cores misturadas)', quente: 'indicadores no gel fervendo', duro: 'gel endurecido no béquer', destino: 'gel no destino errado', hcn: 'ferricianeto junto de ácido (risco de HCN)',
};
export const DESTINOS = [{ id: 'solidos', nome: 'Sólidos' }, { id: 'acidos', nome: 'Ácidos' }, { id: 'pia', nome: 'Pia' }] as const;
export type Peca = 'dobra' | 'cobre' | 'zinco';
export const CHAVES = PLACAS.flatMap((p) => p.zonas.map((z) => `${p.id}-${z}`));

export class BancadaCorrosao extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  lixados = $state(false);
  /** estava lixado quando enrolou: sem isso não há contato */
  contato = $state(true);
  pecas = $state<Peca[]>([]);
  chapa = $state(false);
  T = $state(SIM.T_sala_C);
  sal = $state(false);
  agar = $state(false);
  indicadores = $state(false);
  previsao = $state<Partial<Record<string, Cor>>>({});
  previsto = $state(false);
  vertido = $state(false);
  min = $state(0);
  corre = $state(false);
  vistas = $state<Placa[]>([]);
  fora = $state(false);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get montados() { return this.pecas.length === 3; }
  get gelPronto() { return this.sal && this.agar && this.indicadores; }
  get halo() { return this.vertido ? halo(this.min, this.sal) : 0; }
  get misturado() { return this.vertido && !this.agar; }
  get duro() { return !this.vertido && this.agar && !this.chapa && this.T < SIM.T_firme_C; }
  corDe(p: Placa, z: Zona): Cor { return cor(p, z, this.contato); }
  /** previsões certas, contra o que a teoria dá com bom contato */
  get acertos() { return CHAVES.filter((k) => { const [p, z] = k.split('-') as [Placa, Zona]; return this.previsao[k] === cor(p, z); }).length; }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'pregos': return this.montados;
      case 'gel': return this.indicadores;
      case 'prever': return this.previsto;
      case 'verter': return this.vertido;
      case 'esperar': return this.min >= SIM.min_total;
      case 'comparar': return this.vistas.length === 3;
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

  // ---------- pregos ----------
  lixar(): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    if (this.lixados) return this.nao('Já estão brilhando.');
    if (this.pecas.length) return this.nao('Agora os metais já estão enrolados.');
    this.lixados = true;
    return this.feito('Pregos e metais brilhando: metal encosta em metal.');
  }
  montar(p: Peca): boolean {
    if (!this.fichasLidas) return this.nao('Antes, leia as fichas.');
    if (this.pecas.includes(p)) return this.nao('Este já está pronto.');
    if (!this.lixados) { if (this.guiado) return this.nao('Lixe antes: o óxido fica no meio e corta o contato.'); this.erro('lixa'); this.contato = false; }
    this.pecas = [...this.pecas, p];
    return this.feito(p === 'dobra' ? 'Prego dobrado: ali o metal ficou deformado.' : p === 'cobre' ? 'Fio de cobre em duas voltas apertadas.' : 'Tira de zinco em duas voltas apertadas.');
  }

  // ---------- gel ----------
  ligar(): boolean {
    if (this.vertido) return this.nao('O gel já está nas placas.');
    if (!this.montados && this.guiado) return this.nao('Antes, prepare os três pregos.');
    this.chapa = !this.chapa;
    return this.feito(this.chapa ? '250 mL de água esquentando.' : 'Chapa desligada. O gel começa a esfriar.');
  }
  porSal(): boolean {
    if (this.sal || this.vertido) return this.nao(this.sal ? 'O sal já está na água.' : 'O gel já está nas placas.');
    if (!this.montados && this.guiado) return this.nao('Antes, prepare os três pregos.');
    this.sal = true;
    return this.feito('7,5 g de NaCl: os íons vão fechar o circuito.');
  }
  porAgar(): boolean {
    if (this.agar || this.vertido) return this.nao(this.agar ? 'O ágar já está dissolvido.' : 'O gel já está nas placas.');
    if (this.T < 90) return this.nao('O ágar só se dissolve com a água fervendo.');
    this.agar = true;
    return this.feito('5,0 g de ágar, aos poucos, mexendo. Agora desligue a chapa.');
  }
  pingar(): boolean {
    if (this.indicadores || this.vertido) return this.nao('Os indicadores já foram.');
    if (this.guiado && !(this.sal && this.agar)) return this.nao(this.sal ? 'Falta o ágar.' : 'Falta o sal.');
    if (this.chapa || this.T > SIM.T_pinga_C) {
      if (this.guiado) return this.nao(this.chapa ? 'Desligue a chapa e espere amornar.' : `${fmt(this.T, 0)} °C: espere baixar de ${SIM.T_pinga_C} °C.`);
      this.erro('quente');
    }
    this.indicadores = true;
    return this.feito('Gotas de ferricianeto e de fenolftaleína. O gel fica amarelo-claro.');
  }

  // ---------- previsão ----------
  pintar(chave: string, c?: Cor) {
    if (this.previsto || this.vertido || !CHAVES.includes(chave)) return;
    const ordem: (Cor | undefined)[] = [undefined, 'azul', 'rosa', 'nada'], atual = this.previsao[chave];
    this.previsao = { ...this.previsao, [chave]: c ?? ordem[(ordem.indexOf(atual) + 1) % 4] ?? 'azul' };
  }
  confirmar(): boolean {
    if (!this.indicadores) return this.nao('Antes, termine o gel.');
    if (this.previsto) return this.nao('Previsão já guardada.');
    const falta = CHAVES.filter((k) => !this.previsao[k]).length;
    if (falta) return this.nao(`Faltam ${falta} ${falta === 1 ? 'região' : 'regiões'} para pintar.`);
    this.previsto = true;
    return this.feito('Previsão guardada. Agora, a química responde.');
  }

  // ---------- placas ----------
  verter(): boolean {
    if (this.vertido) return this.nao('O gel já está nas placas.');
    if (!this.montados) return this.nao('Faltam pregos nas placas.');
    if (!this.indicadores) return this.nao('Sem indicadores não se vê nada. Pingue os dois.');
    if (this.guiado && !this.previsto) return this.nao('Antes, pinte a sua previsão.');
    if (this.duro) { this.erro('duro'); return this.nao('Endureceu no béquer. Ligue a chapa para derreter.'); }
    if (this.chapa || this.T > SIM.T_verte_C) { if (this.guiado) return this.nao(this.chapa ? 'Desligue a chapa: o gel precisa amornar.' : `${fmt(this.T, 0)} °C: ainda ralo. Espere chegar a ${SIM.T_verte_C} °C.`); }
    if (!this.sal) this.erro('sal');
    if (!this.agar) this.erro('agar');
    this.vertido = true; this.chapa = false; this.min = 0;
    return this.feito('Gel sobre os três pregos, com quase 1 cm. Vai firmando.');
  }
  soltarTempo(): boolean {
    if (!this.vertido) return this.nao('Verta o gel primeiro.');
    if (this.min >= SIM.min_total) return this.nao('A hora já passou.');
    this.corre = true;
    return this.feito('Relógio andando.');
  }
  abrir(p: Placa): boolean {
    if (this.min < SIM.min_total) return this.nao('Espere as cores aparecerem.');
    if (!this.vistas.includes(p)) this.vistas = [...this.vistas, p];
    if (!this.contato && p !== 'dobrado') return this.feito('Sem contato, o metal enrolado não fez diferença: o prego se comportou como se estivesse sozinho.', 'aviso');
    return this.feito(p === 'dobrado' ? 'Azul na cabeça, na dobra e na ponta; rosa na haste. Um prego só, e já é uma pilha.' : ferroProtegido(p) ? 'Nada de azul: o zinco cedeu os elétrons, e o ferro ficou inteiro.' : 'O ferro azulou mais, e o rosa foi todo para o cobre.');
  }
  descartar(destino: string): boolean {
    if (this.vistas.length < 3 || this.fora) return this.nao('Não há o que recolher ainda.');
    if (destino !== 'solidos') {
      this.erro(destino === 'acidos' ? 'hcn' : 'destino');
      this.avisar('erro', destino === 'acidos' ? 'Pare! Ferricianeto com ácido pode liberar HCN, um gás muito tóxico.' : 'Na pia, não: o gel entope e leva ferricianeto para a água.');
      return false;
    }
    this.fora = true;
    return this.feito('Gel nos sólidos, longe de ácidos. Pregos lavados e secos.');
  }

  /** passagem do tempo: o béquer esquenta ou esfria, e os halos crescem */
  passar(dt: number) {
    if (!this.vertido) {
      const alvo = this.chapa ? SIM.T_ferve_C + 2 : SIM.T_sala_C, tau = this.chapa ? SIM.tau_esquenta_s : SIM.tau_esfria_s, antes = this.T;
      this.T = Math.min(SIM.T_ferve_C, this.T + (alvo - this.T) * Math.min(1, dt / tau));
      // à espera da previsão, o gel não passa do ponto na bancada guiada
      if (this.guiado && this.agar && !this.chapa) this.T = Math.max(this.T, this.previsto ? SIM.T_firme_C + 4 : SIM.T_verte_C - 4);
      if (antes >= SIM.T_firme_C && this.duro) this.avisar('aviso', 'O gel firmou no béquer.');
      return;
    }
    if (this.corre && this.min < SIM.min_total) {
      this.min = Math.min(SIM.min_total, this.min + SIM.min_por_s * dt);
      if (this.min >= SIM.min_total) { this.corre = false; this.feito(this.misturado ? 'Sem ágar, a água circulou e borrou tudo.' : !this.sal ? 'Uma hora, e quase nada: sem sal o circuito mal fecha.' : `Uma hora. Você acertou ${this.acertos} de ${CHAVES.length} regiões.`, this.misturado || !this.sal ? 'aviso' : 'certo'); }
    }
  }

  recomecar() {
    this.geracao++;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, lixados: false, contato: true, pecas: [], chapa: false, T: SIM.T_sala_C, sal: false, agar: false, indicadores: false, previsao: {}, previsto: false, vertido: false, min: 0, corre: false, vistas: [], fora: false, erros: [],
    });
  }

  // ---------- demonstração ----------
  private ate(fim: () => boolean) { for (let i = 0; i < 6000 && !fim(); i++) this.passar(0.05); }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    return [
      { id: 'fichas', executar: () => this.lerFichas() },
      { id: 'pregos', executar: () => { this.lixar(); this.montar('dobra'); this.montar('cobre'); this.montar('zinco'); } },
      { id: 'gel', executar: () => { this.porSal(); this.ligar(); this.ate(() => this.T >= SIM.T_ferve_C); this.porAgar(); this.ligar(); this.ate(() => this.T <= SIM.T_pinga_C); this.pingar(); } },
      { id: 'prever', executar: () => { CHAVES.forEach((k) => { const [p, z] = k.split('-') as [Placa, Zona]; this.pintar(k, cor(p, z)); }); this.confirmar(); } },
      { id: 'verter', executar: () => { this.ate(() => this.T <= SIM.T_verte_C); this.verter(); } },
      { id: 'esperar', executar: () => { this.soltarTempo(); this.ate(() => this.min >= SIM.min_total); } },
      { id: 'comparar', executar: () => PLACAS.forEach((p) => this.abrir(p.id)) },
      { id: 'residuos', executar: () => { this.descartar('solidos'); } },
    ];
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
