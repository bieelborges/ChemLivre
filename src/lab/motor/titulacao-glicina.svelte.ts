// ============================================================
// titulacao-glicina.svelte.ts — o MOTOR da bancada da glicina: titular a glicina protonada com NaOH,
// achar o pI no salto e os dois pKa no meio dos patamares, e conferir a carga numa fita de eletroforese.
// Química em src/lab/modelos/titulacao-glicina.ts; números em src/data/lab/titulacao-glicina.json.
// ============================================================
import d from '../../data/lab/titulacao-glicina.json';
import type { Migracao } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
import { fmt } from '../formato';
import { geradorAleatorio, normal } from '../modelos/instrumento';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import { PI, PK1, PK2, acharSalto, carga, paraOndeAnda, phDaSolucao, phNoPatamar, pk1Corrigido, type PontoPH } from '../modelos/titulacao-glicina';

export const SIM = d.simulacao;
const N_GLY = SIM.volume_glicina_mL * SIM.c_glicina_mol_L; // mmol
const N_HCL = SIM.volume_hcl_mL * SIM.c_hcl_mol_L;
/** volume de NaOH que tira UM próton de toda a glicina */
export const V_PROTON = N_GLY / SIM.c_naoh_mol_L;
export const V_PI = N_HCL / SIM.c_naoh_mol_L;
export const FITAS = SIM.fita_pH;

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. HCl e NaOH são diluídos, mas irritam os olhos.' },
  { id: 'calibrar', titulo: 'Calibrar o pHmetro', instrucao: 'Calibre com os tampões 7,00, 4,01 e 10,01 e lave o eletrodo com água destilada.' },
  { id: 'bureta', titulo: 'Encher a bureta', instrucao: 'Encha com NaOH 0,2000 mol/L, solte o ar da ponta e zere.' },
  { id: 'preparar', titulo: 'Protonar a glicina', instrucao: 'Pipete 25,00 mL de glicina e 25,00 mL de HCl no béquer: sem o HCl, o primeiro patamar não aparece. Ligue a agitação, mergulhe o eletrodo e solte a bolha do bulbo.' },
  { id: 'patamar1', titulo: 'Primeiro patamar', instrucao: 'Abra a torneira. O pH quase não sobe: a base está tirando o próton do –COOH.' },
  { id: 'salto', titulo: 'O salto do meio', instrucao: 'Vá gota a gota. O pH dispara quando a carga média chega a zero. Passe de pH 8 e marque o meio do salto no pHmetro.' },
  { id: 'patamar2', titulo: 'Segundo patamar', instrucao: 'Siga até pH 11: agora sai o próton do –NH₃⁺. Depois leia os pKa no pHmetro.' },
  { id: 'fita', titulo: 'A glicina no campo elétrico', instrucao: 'Em cada pH, arraste a mancha para onde você acha que ela vai e ligue a fonte.' },
  { id: 'residuos', titulo: 'Neutralizar e destinar', instrucao: 'Junte HCl até pH 6–8 e leve o béquer à bombona de aquosos.' },
];

export const TRATAMENTOS = [
  { id: 'aquoso', nome: 'Ácidos/bases aquosos' },
  { id: 'organico', nome: 'Orgânicos não halogenados' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;
export const NOMES_ERROS: Record<string, string> = {
  semCalibrar: 'pHmetro sem calibrar (curva deslocada)', bolha: 'bolha no bulbo do eletrodo (leitura instável)',
  semHcl: 'titulação sem HCl (primeiro patamar perdido)', salto: 'base demais no salto (pI perdido)',
};
export interface Resultado { lido1: number | null; pK1: number | null; pK2: number; pI: number | null }

const arred = (x: number, n = 4) => Math.round(x * 10 ** n) / 10 ** n;
const DESTINO: Record<Migracao, string> = { catodo: 'para o eletrodo negativo (cátodo)', anodo: 'para o eletrodo positivo (ânodo)', parado: 'a lugar nenhum' };

export class BancadaGlicina extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  calibrado = $state(false);
  lavado = $state(false);
  imerso = $state(false);
  bolha = $state(false);
  buretaCheia = $state(false);
  gasto = $state(0);
  agitando = $state(false);
  glicina = $state(false);
  hcl = $state(false);
  /** mL de NaOH no béquer */
  vBase = $state(0);
  pontos = $state<PontoPH[]>([]);
  salto = $state<{ v: number; pH: number | null } | null>(null);
  resultado = $state<Resultado | null>(null);
  /** mL de HCl postos para neutralizar o resíduo */
  vAcido = $state(0);
  previsoes = $state<Record<number, Migracao>>({});
  destino = $state<string | null>(null);
  erros = $state<string[]>([]);

  private pendente = 0; // gota ainda se formando na ponta
  private aleatorio: () => number;
  constructor(semente = 2026) {
    super();
    this.aleatorio = geradorAleatorio(semente);
  }

  // ---------- estado derivado ----------
  get volume() { return (this.glicina ? SIM.volume_glicina_mL : 0) + (this.hcl ? SIM.volume_hcl_mL : 0) + this.vBase + this.vAcido; }
  get phReal(): number | null {
    if (!this.glicina) return null;
    return phDaSolucao({ gly: N_GLY, cl: (this.hcl ? N_HCL : 0) + this.vAcido * SIM.c_hcl_mol_L, na: this.vBase * SIM.c_naoh_mol_L, V: this.volume });
  }
  get cargaMedia(): number | null { return this.phReal === null ? null : carga(this.phReal); }
  get phNoVisor(): number | null {
    return this.imerso && this.phReal !== null ? this.phReal + (this.calibrado ? 0 : SIM.desvio_phmetro_sem_calibrar) : null;
  }
  get restantes() { return SIM.volume_bureta_mL - this.gasto; }
  get residuoPronto() { const p = this.phReal; return this.resultado !== null && p !== null && p >= SIM.ph_residuo_min && p <= SIM.ph_residuo_max; }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'calibrar': return this.calibrado && this.lavado;
      case 'bureta': return this.buretaCheia;
      case 'preparar': return this.glicina && this.hcl && this.agitando && this.imerso && !this.bolha;
      case 'patamar1': return this.hcl && (this.phReal ?? 0) >= SIM.pH_fim_patamar1;
      case 'salto': return this.salto !== null;
      case 'patamar2': return this.resultado !== null;
      case 'fita': return FITAS.every((p) => this.previsoes[p]);
      case 'residuos': return this.destino === 'aquoso';
      default: return false;
    }
  }
  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }

  // ---------- preparo ----------
  lerFichas() { this.fichasLidas = true; this.conferir(); }
  calibrar() {
    if (this.pontos.length > 1) { this.avisar('aviso', 'Calibrar no meio quebraria a curva. Prepare um béquer novo e calibre antes.'); return; }
    this.calibrado = true;
    this.lavado = false;
    this.imerso = false;
    this.avisar('certo', 'Calibrado em 7,00, 4,01 e 10,01. Agora lave o eletrodo: ele saiu molhado de tampão.');
    this.conferir();
  }
  lavarEletrodo() {
    this.lavado = true;
    this.avisar('certo', 'Eletrodo lavado com água destilada e seco com papel macio, sem esfregar o bulbo.');
    this.conferir();
  }
  encherBureta() {
    if (this.vBase > 0 && !this.resultado) { this.avisar('erro', 'Há uma titulação em andamento: reencher agora perderia o volume.'); return; }
    this.buretaCheia = true;
    this.gasto = 0;
    this.pendente = 0;
    this.avisar('certo', 'Bureta cheia de NaOH 0,2000 mol/L, sem ar na ponta e zerada.');
    this.conferir();
  }
  pipetarGlicina() {
    if (this.glicina) return;
    this.glicina = true;
    this.avisar('certo', `25,00 mL de glicina no béquer: ${fmt(N_GLY, 2)} mmol, quase toda como zwitterion.`);
    this.conferir();
  }
  pipetarHcl() {
    if (this.hcl) return;
    if (this.vBase > 0) { this.avisar('erro', 'A base já entrou. Prepare um béquer novo para começar da glicina protonada.'); return; }
    this.hcl = true;
    this.avisar('certo', `25,00 mL de HCl: ${fmt(N_HCL, 2)} mmol de H⁺, um para cada glicina. O –COO⁻ vira –COOH.`);
    this.conferir();
  }
  ligarAgitacao(sim: boolean) { this.agitando = sim; this.conferir(); }
  mergulhar(sim: boolean) {
    if (!sim) { this.imerso = false; return; }
    if (!this.glicina) { this.avisar('erro', 'O béquer está vazio: não há o que medir.'); return; }
    if (!this.lavado) { this.avisar('erro', 'Lave o eletrodo antes: resto de tampão contamina a glicina.'); return; }
    this.imerso = true;
    this.bolha = this.vBase === 0;
    if (!this.calibrado) { this.erro('semCalibrar'); this.avisar('aviso', 'Este pHmetro não foi calibrado: a curva inteira vai sair deslocada.'); }
    else if (this.bolha) this.avisar('aviso', 'Ficou uma bolha presa no bulbo. Dê um toque no eletrodo para soltá-la.');
    this.conferir();
  }
  soltarBolha() {
    if (!this.imerso) return;
    this.bolha = false;
    this.avisar('certo', 'Bolha solta: o bulbo inteiro toca a solução e a leitura para de oscilar.');
    this.conferir();
  }
  /** joga fora a tentativa e volta ao preparo */
  novoBequer() {
    Object.assign(this, { glicina: false, hcl: false, vBase: 0, pontos: [], salto: null, resultado: null, vAcido: 0, imerso: false, bolha: false, buretaCheia: false, gasto: 0 });
    this.pendente = 0;
    this.erros = this.erros.filter((e) => e === 'semCalibrar' && !this.calibrado);
    this.etapa = Math.min(this.etapa, ETAPAS.findIndex((e) => e.id === 'bureta'));
    this.avisar('certo', 'Béquer limpo. Encha a bureta e prepare outra alíquota.');
    this.conferir();
  }

  // ---------- titulação ----------
  get motivoSemBase(): string | null {
    if (this.resultado) return 'A titulação terminou. Feche a torneira.';
    if (!this.buretaCheia) return 'A bureta está vazia: encha com o NaOH do frasco.';
    if (!this.glicina) return 'Pipete a glicina no béquer antes.';
    if (!this.agitando) return 'Ligue a agitação: sem ela a base se acumula num ponto só.';
    if (!this.imerso) return 'Mergulhe o eletrodo: é ele que anota a curva.';
    if (this.restantes <= 0.001) return 'A bureta acabou.';
    if ((this.phReal ?? 0) >= SIM.pH_limite) return 'Já passou de pH 11: a curva está completa. Feche a torneira e leia os pKa.';
    return null;
  }
  /** Pingando, o líquido cai em gotas inteiras; em jato, corre direto e o eletrodo só acompanha a cada 1 mL. */
  adicionarBase(mL: number, jorro = false) {
    const motivo = this.motivoSemBase;
    if (motivo) { this.avisar('erro', motivo); return; }
    if (this.pontos.length === 0) {
      this.anotar();
      if (!this.hcl) { this.erro('semHcl'); this.avisar('aviso', 'Sem HCl, a glicina começou perto de pH 6, já como zwitterion. O primeiro patamar não vai aparecer.'); }
      else if (this.bolha) { this.erro('bolha'); this.avisar('aviso', 'Há uma bolha no bulbo: a leitura está pulando e a curva vai sair tremida.'); }
      else this.mensagem = null;
    } else if (this.pontos.length > 3) this.mensagem = null; // o aviso já foi lido: libera a vista
    if (jorro) { this.verter(mL, true); this.conferir(); return; }
    this.pendente += mL;
    while (this.pendente >= SIM.volume_gota_mL - 1e-9) {
      this.pendente -= SIM.volume_gota_mL;
      this.verter(SIM.volume_gota_mL, false);
    }
    this.conferir();
  }
  private verter(mL: number, jorro: boolean) {
    mL = Math.min(mL, this.restantes);
    this.vBase = arred(this.vBase + mL);
    this.gasto = arred(this.gasto + mL);
    const ult = this.pontos[this.pontos.length - 1];
    const dv = this.vBase - ult.v;
    if (jorro ? dv >= SIM.passo_jorro_mL : dv >= SIM.passo_gotas_mL - 1e-6 || Math.abs((this.phNoVisor ?? 0) - ult.pH) >= SIM.passo_pH) this.anotar();
  }
  private anotar() {
    const p = this.phNoVisor;
    if (p === null) return;
    const ruido = this.bolha ? SIM.ruido_bolha : SIM.ruido_phmetro;
    this.pontos = [...this.pontos, { v: this.vBase, pH: arred(p + normal(this.aleatorio) * ruido, 2) }];
  }

  // ---------- leitura da curva ----------
  marcarSalto() {
    if (this.salto) return;
    if (!this.hcl) { this.avisar('erro', 'Esta curva não tem o salto do meio: ela já começou nele. Prepare um béquer novo, com HCl.'); return; }
    const s = (this.phReal ?? 0) >= SIM.pH_depois_do_salto ? acharSalto(this.pontos) : null;
    if (!s) { this.avisar('aviso', 'O salto ainda não acabou: siga gota a gota até passar de pH 8.'); return; }
    if (s.ate - s.de > SIM.salto_maximo_pH) {
      this.erro('salto');
      this.salto = { v: s.v, pH: null };
      this.avisar('aviso', `O pH pulou de ${fmt(s.de, 1)} para ${fmt(s.ate, 1)} entre duas leituras: entrou base demais e o pI se perdeu no meio. Ainda dá para calculá-lo pelos dois pKa.`);
    } else {
      this.salto = { v: s.v, pH: s.pH };
      this.avisar('certo', `Meio do salto: ${fmt(s.v, 2)} mL, pH ${fmt(s.pH, 1)}. Aqui cada gota muda o pH em cerca de uma unidade, por isso o pI sai melhor pela média dos pKa.`);
    }
    this.conferir();
  }
  lerPkas() {
    if (this.resultado) return;
    if ((this.phReal ?? 0) < SIM.pH_final) { this.avisar('aviso', 'Siga até pH 11: falta curva para achar o meio do segundo patamar.'); return; }
    if (this.hcl && !this.salto) { this.avisar('erro', 'Marque antes o meio do salto: os dois patamares são contados a partir dele.'); return; }
    const v0 = this.salto?.v ?? 0;
    const pK2 = phNoPatamar(this.pontos, v0 + V_PROTON / 2);
    if (pK2 === null) { this.avisar('erro', 'Faltam pontos no segundo patamar. Prepare um béquer novo.'); return; }
    const v1 = v0 - V_PROTON / 2;
    const lido1 = this.hcl ? phNoPatamar(this.pontos, v1) : null;
    const pK1 = lido1 === null ? null : pk1Corrigido(lido1, N_GLY / (SIM.volume_glicina_mL + SIM.volume_hcl_mL + v1));
    this.resultado = { lido1, pK1, pK2, pI: pK1 === null ? null : (pK1 + pK2) / 2 };
    const r = this.resultado;
    if (r.pI === null) this.avisar('aviso', `Só deu para ler pK₂ = ${fmt(pK2, 2)}. Sem o primeiro patamar não há pK₁ nem pI.`);
    else {
      const longe = Math.abs(r.pI - PI) > 0.15;
      this.avisar(longe ? 'aviso' : 'certo', `pK₁ = ${fmt(r.pK1!, 2)}, pK₂ = ${fmt(pK2, 2)} e pI = ${fmt(r.pI, 2)}. No livro: ${fmt(PK1, 2)}; ${fmt(PK2, 2)}; ${fmt(PI, 2)}.${longe ? (this.calibrado ? ' A curva saiu imprecisa.' : ' O pHmetro sem calibrar deslocou tudo.') : ''}`);
    }
    this.conferir();
  }

  // ---------- fita de eletroforese ----------
  correrFita(pH: number, previsao: Migracao) {
    if (this.previsoes[pH]) return;
    const real = paraOndeAnda(pH);
    this.previsoes = { ...this.previsoes, [pH]: previsao };
    const z = carga(pH);
    const s = Math.abs(z) < 0.05 ? '0' : `${z > 0 ? '+' : '−'}${fmt(Math.abs(z), 2)}`;
    this.avisar(previsao === real ? 'certo' : 'erro', `${previsao === real ? 'Isso.' : 'Não foi dessa vez.'} Em pH ${pH} a carga média é ${s}, e a glicina vai ${DESTINO[real]}.`);
    this.conferir();
  }

  // ---------- resíduo ----------
  neutralizar(mL: number) {
    if (!this.resultado) return;
    this.vAcido = mL;
    this.mensagem = null;
  }
  destinar(destino: string) {
    if (!this.resultado) { this.avisar('erro', 'Termine a titulação antes de descartar.'); return; }
    const p = this.phReal ?? 0;
    if (destino === 'aquoso' && !this.residuoPronto) { this.avisar('erro', `O béquer está em pH ${fmt(p, 1)}: leve a pH 6–8 com HCl antes de descartar.`); return; }
    if (destino !== 'aquoso') { this.avisar('erro', 'Destino errado: é uma solução aquosa neutralizada. Ela vai à bombona de ácidos e bases aquosos.'); return; }
    this.destino = destino;
    this.imerso = false;
    this.avisar('certo', 'Resíduo neutralizado e na bombona certa.');
    this.conferir();
  }

  recomecar() {
    this.geracao++;
    this.pendente = 0;
    Object.assign(this, {
      etapa: 0, ajudas: 0, ajudaVisivel: this.modo === 'tutorial', mensagem: null, fichasLidas: false, calibrado: false, lavado: false, imerso: false, bolha: false,
      buretaCheia: false, gasto: 0, agitando: false, glicina: false, hcl: false, vBase: 0, pontos: [], salto: null, resultado: null, vAcido: 0, previsoes: {}, destino: null, erros: [],
    });
  }

  // ---------- demonstração ----------
  private dosarAte(pronto: () => boolean, passo: number) {
    for (let i = 0; i < 2000 && !pronto() && !this.motivoSemBase; i++) this.adicionarBase(passo);
  }
  roteiroNarrado(): { id: string; executar: () => void }[] {
    const g: { id: string; executar: () => void }[] = [];
    const add = (id: string, ...fs: (() => void)[]) => g.push({ id, executar: () => fs.forEach((f) => f()) });
    add('fichas', () => this.lerFichas());
    add('calibrar', () => this.calibrar(), () => this.lavarEletrodo());
    add('bureta', () => this.encherBureta());
    add('glicina', () => this.pipetarGlicina());
    add('hcl', () => this.pipetarHcl());
    add('eletrodo', () => this.ligarAgitacao(true), () => this.mergulhar(true), () => this.soltarBolha());
    add('patamar1', () => this.dosarAte(() => this.vBase >= V_PROTON / 2, 0.5));
    add('patamar1-fim', () => this.dosarAte(() => (this.phReal ?? 0) >= SIM.pH_fim_patamar1, 0.1));
    add('salto', () => this.dosarAte(() => (this.phReal ?? 0) >= SIM.pH_depois_do_salto, 0.05), () => this.marcarSalto());
    add('patamar2', () => this.dosarAte(() => (this.phReal ?? 0) >= SIM.pH_final, 0.2));
    add('pkas', () => this.lerPkas());
    for (const p of FITAS) add(`fita-${p}`, () => this.correrFita(p, paraOndeAnda(p)));
    add('neutralizar', () => { for (let v = 0; v <= SIM.hcl_neutralizar_max_mL && !this.residuoPronto; v += 0.25) this.neutralizar(v); });
    add('residuos', () => this.destinar('aquoso'));
    return g;
  }
  roteiroDemonstracao() { return this.roteiroNarrado().map((x) => x.executar); }
}
