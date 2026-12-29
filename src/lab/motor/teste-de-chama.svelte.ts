// ============================================================
// teste-de-chama.svelte.ts — MOTOR da bancada Teste de chama e espectros de linhas (Química Geral).
// Química e óptica em src/lab/modelos/espectro-chama.ts; números em src/data/lab/teste-de-chama.json.
// ============================================================
import d from '../../data/lab/teste-de-chama.json';
import { MotorBancada, type Etapa, type Mensagem } from './base.svelte';
import {
  composicaoAmostra,
  corDaChama,
  curvaEspectro,
  elemento,
  energiaFoton,
  type IdAmostra,
  type IdElemento,
} from '../modelos/espectro-chama';

export const SIM = d.simulacao;

export interface AmostraInfo {
  id: IdAmostra;
  rotulo: string;
  subtitulo: string;
  desafio?: boolean;
}

export const AMOSTRAS: AmostraInfo[] = [
  { id: 'na', rotulo: 'NaCl', subtitulo: 'Sódio (padrão)' },
  { id: 'k', rotulo: 'KCl', subtitulo: 'Potássio (padrão)' },
  { id: 'li', rotulo: 'LiCl', subtitulo: 'Lítio (padrão)' },
  { id: 'ca', rotulo: 'CaCl₂', subtitulo: 'Cálcio (padrão)' },
  { id: 'sr', rotulo: 'SrCl₂', subtitulo: 'Estrôncio (padrão)' },
  { id: 'ba', rotulo: 'BaCl₂', subtitulo: 'Bário (padrão)' },
  { id: 'cu', rotulo: 'CuCl₂', subtitulo: 'Cobre (padrão)' },
  { id: 'vermelha-a', rotulo: 'Vermelha A', subtitulo: 'Incógnita 1', desafio: true },
  { id: 'vermelha-b', rotulo: 'Vermelha B', subtitulo: 'Incógnita 2', desafio: true },
  { id: 'mistura-na-k', rotulo: 'Mistura M', subtitulo: 'Desafio Na + K', desafio: true },
];

export const ETAPAS: Etapa[] = [
  { id: 'fichas', titulo: 'Segurança', instrucao: 'Leia as fichas e confirme óculos, jaleco e luvas. HCl 6 mol/L é corrosivo, BaCl₂ é tóxico e o bico usa gás inflamável.' },
  { id: 'chama', titulo: 'Ajustar a chama', instrucao: 'Acenda o bico de Bunsen e abra o anel de ar até a chama ficar azul não luminosa.' },
  { id: 'limpar', titulo: 'Limpar a alça', instrucao: 'Mergulhe a alça de níquel-cromo no HCl e flambe na chama até sumir o brilho amarelo de sódio.' },
  { id: 'ensaio', titulo: 'Ensaio e espectroscópio', instrucao: 'Molhe a alça num padrão, leve à borda da chama e aponte o espectroscópio para ver as linhas (e faixas em Ca, Sr, Ba ou Cu). Faça ao menos dois padrões.' },
  { id: 'vermelhas', titulo: 'Duas chamas vermelhas', instrucao: 'Teste Vermelha A e Vermelha B com o espectroscópio e identifique qual é Li⁺ e qual é Sr²⁺.' },
  { id: 'mistura', titulo: 'Mistura Na + K', instrucao: 'Teste a Mistura M na chama. Use o vidro azul de cobalto ou o espectroscópio para provar que há K⁺ escondido sob o Na⁺.' },
  { id: 'encerrar', titulo: 'Fechar gás e descartar', instrucao: 'Feche o gás do bico de Bunsen e leve os resíduos de sais/HCl à bombona de metais pesados (nunca à pia).' },
];

export const TRATAMENTOS = [
  { id: 'metais', nome: 'Metais pesados' },
  { id: 'aquoso', nome: 'Ácidos/bases aquosos' },
  { id: 'pia', nome: 'Direto na pia' },
] as const;

export const NOMES_ERROS: Record<string, string> = {
  alcaSuja: 'alça sem limpar no HCl (o sódio residual deixou tudo amarelo)',
  chamaAmarela: 'chama amarela com entrada de ar fechada (a fuligem escondeu a cor)',
  chuteVermelho: 'tentou distinguir Li e Sr só pela cor, sem usar o espectroscópio',
  frascoPerto: 'aproximou o frasco de reagente direto da chama',
  pia: 'sais de bário/cobre descartados na pia',
};

export interface RegistroEnsaio {
  amostra: IdAmostra;
  rotulo: string;
  corHex: string;
  cobalto: boolean;
  espectroscopio: boolean;
  lambdaPrincipalNm: number | null;
  energiaEv: number | null;
}

export class BancadaChama extends MotorBancada {
  protected readonly etapas = ETAPAS;

  fichasLidas = $state(false);
  gasLigado = $state(false);
  /** abertura do anel de ar do bico de Bunsen (0 = fechado/amarela, 1 = aberto/azul) */
  ar = $state(0.15);
  /** alça começa com traço de sódio até passar por HCl + chama */
  alcaSuja = $state(true);
  molhadaHcl = $state(false);
  amostraNaAlca = $state<IdAmostra | null>(null);
  alcaNaChama = $state(false);
  espectroscopioApontado = $state(false);
  vidroCobalto = $state(false);

  /** amostras já observadas com chama azul + alça limpa + espectroscópio */
  observadasEspectro = $state<IdAmostra[]>([]);
  /** amostras já vistas na chama */
  testadas = $state<IdAmostra[]>([]);
  registros = $state<RegistroEnsaio[]>([]);

  vermelhasResolvidas = $state(false);
  misturaResolvida = $state(false);
  destino = $state<string | null>(null);
  erros = $state<string[]>([]);

  // ---------- estado derivado ----------
  get chamaAzul() { return this.gasLigado && this.ar >= SIM.ar_minimo_azul; }
  get elementosAtivos() {
    if (!this.gasLigado || !this.alcaNaChama) return [];
    if (!this.amostraNaAlca) return [];
    return composicaoAmostra(this.amostraNaAlca);
  }
  get entradaEspectro() {
    const suja = this.alcaNaChama && this.alcaSuja;
    return {
      elementos: this.elementosAtivos,
      cobalto: this.vidroCobalto,
      ar: this.ar,
      alcaSuja: suja,
    };
  }
  get corChamaHex() {
    if (!this.gasLigado) return '#1e293b';
    return corDaChama(this.entradaEspectro);
  }
  get curvaAtual() {
    if (!this.gasLigado) return [];
    return curvaEspectro(this.entradaEspectro);
  }
  get padroesObservados() {
    return this.observadasEspectro.filter((id) => !['vermelha-a', 'vermelha-b', 'mistura-na-k'].includes(id)).length;
  }

  cumprida(id: string): boolean {
    switch (id) {
      case 'fichas': return this.fichasLidas;
      case 'chama': return this.chamaAzul;
      case 'limpar': return !this.alcaSuja;
      case 'ensaio': return this.padroesObservados >= 2;
      case 'vermelhas': return this.vermelhasResolvidas;
      case 'mistura': return this.misturaResolvida;
      case 'encerrar': return !this.gasLigado && this.destino === 'metais';
      default: return false;
    }
  }

  private erro(id: string) { if (!this.erros.includes(id)) this.erros = [...this.erros, id]; }
  private avisar(tipo: Mensagem['tipo'], texto: string) { this.mensagem = { tipo, texto }; }

  // ---------- ações ----------
  lerFichas() {
    this.fichasLidas = true;
    this.avisar('certo', 'EPI confirmado. Agora acenda o bico de Bunsen e abra a entrada de ar.');
    this.conferir();
  }

  ligarGas(on: boolean) {
    this.gasLigado = on;
    if (!on) {
      this.alcaNaChama = false;
      this.avisar('info', 'Gás fechado. Chama apagada.');
    } else if (this.ar < SIM.ar_minimo_azul) {
      this.avisar('aviso', 'Bico aceso, mas a chama está amarela (falta oxigênio). Abra o anel de ar.');
    } else {
      this.avisar('certo', 'Chama azul não luminosa pronta.');
    }
    this.conferir();
  }

  ajustarAr(valor: number) {
    this.ar = Math.max(0, Math.min(1, valor));
    if (this.gasLigado && this.ar >= SIM.ar_minimo_azul) {
      this.avisar('certo', 'Entrada de ar aberta: chama azul não luminosa pronta para o teste.');
    }
    this.conferir();
  }

  molharHcl() {
    this.molhadaHcl = true;
    this.amostraNaAlca = null;
    this.alcaNaChama = false;
    this.avisar('info', 'Alça mergulhada no HCl 6 mol/L. Agora leve à chama para volatilizar os resíduos.');
  }

  flambarAlca() {
    if (!this.gasLigado) {
      this.avisar('aviso', 'Acenda o bico de Bunsen antes de flambar a alça.');
      return;
    }
    this.alcaNaChama = true;
    if (!this.molhadaHcl && this.alcaSuja) {
      this.erro('alcaSuja');
      this.avisar('erro', 'A alça ainda brilha amarelo de sódio! Mergulhe primeiro no HCl 6 mol/L para formar cloretos voláteis.');
      return;
    }
    this.alcaSuja = false;
    this.molhadaHcl = false;
    this.amostraNaAlca = null;
    this.avisar('certo', 'Alça limpa na chama: sem brilho amarelo residual.');
    this.conferir();
  }

  molharAmostra(id: IdAmostra) {
    if (this.amostraNaAlca && this.amostraNaAlca !== id && this.testadas.includes(this.amostraNaAlca)) {
      // Trocar de amostra sem passar pelo HCl deixa traço de contaminação se a anterior tinha Na
      if (this.amostraNaAlca === 'na' || this.amostraNaAlca === 'mistura-na-k') {
        this.alcaSuja = true;
      }
    }
    this.amostraNaAlca = id;
    this.alcaNaChama = false;
    const info = AMOSTRAS.find((a) => a.id === id)!;
    this.avisar('info', `Alça molhada em ${info.rotulo}. Leve à borda externa da chama.`);
  }

  levarAChama() {
    if (!this.gasLigado) {
      this.avisar('aviso', 'Acenda o bico de Bunsen primeiro.');
      return;
    }
    this.alcaNaChama = true;
    if (!this.amostraNaAlca) {
      this.flambarAlca();
      return;
    }
    if (this.ar < SIM.ar_minimo_azul) {
      this.erro('chamaAmarela');
      this.avisar('erro', 'A chama amarela (ar fechado) mascara a emissão do metal. Abra o anel de ar.');
      return;
    }
    if (this.alcaSuja) {
      this.erro('alcaSuja');
      this.avisar('erro', 'Alça contaminada com sódio! Tudo parece amarelo. Limpe a alça no HCl e flambe antes de testar.');
      return;
    }
    const id = this.amostraNaAlca;
    if (!this.testadas.includes(id)) this.testadas = [...this.testadas, id];
    if (this.espectroscopioApontado && !this.observadasEspectro.includes(id)) {
      this.observadasEspectro = [...this.observadasEspectro, id];
    }
    this.registrarLeitura(id);
    const info = AMOSTRAS.find((a) => a.id === id)!;
    const extra = id === 'mistura-na-k' && !this.vidroCobalto
      ? ' O amarelo do Na⁺ domina a olho nu — tente o vidro azul de cobalto ou o espectroscópio.'
      : '';
    this.avisar('certo', `${info.rotulo} na chama.${extra}`);
    this.conferir();
  }

  apontarEspectroscopio(on: boolean) {
    this.espectroscopioApontado = on;
    if (on && this.alcaNaChama && this.amostraNaAlca && this.chamaAzul && !this.alcaSuja) {
      if (!this.observadasEspectro.includes(this.amostraNaAlca)) {
        this.observadasEspectro = [...this.observadasEspectro, this.amostraNaAlca];
      }
      this.registrarLeitura(this.amostraNaAlca);
      this.avisar('certo', 'Espectroscópio apontado para a chama: compare as linhas atômicas e eventuais faixas largas.');
    } else if (on) {
      this.avisar('info', 'Espectroscópio posicionado. Leve uma amostra à chama azul para ler o espectro.');
    }
    this.conferir();
  }

  usarCobalto(on: boolean) {
    this.vidroCobalto = on;
    if (on && this.alcaNaChama && this.amostraNaAlca === 'mistura-na-k') {
      this.avisar('certo', 'Vidro azul de cobalto na frente da chama: o 589 nm do Na⁺ sumiu e o lilás do K⁺ apareceu.');
    } else if (on) {
      this.avisar('info', 'Vidro azul de cobalto posicionado diante da chama.');
    }
    this.conferir();
  }

  aproximarFrascoDaChama() {
    this.erro('frascoPerto');
    this.avisar('erro', 'Nunca leve o frasco de reagente até a chama! Use sempre a alça de níquel-cromo.');
  }

  identificarVermelhas(palpiteA: IdElemento, palpiteB: IdElemento) {
    const viuAmbas = this.observadasEspectro.includes('vermelha-a') && this.observadasEspectro.includes('vermelha-b');
    if (!viuAmbas) {
      this.erro('chuteVermelho');
      this.avisar('erro', 'Olhar só a cor engana: aponte o espectroscópio para Vermelha A e Vermelha B antes de responder.');
      return;
    }
    if (palpiteA === 'li' && palpiteB === 'sr') {
      this.vermelhasResolvidas = true;
      this.avisar('certo', 'Certo! Vermelha A é Li⁺ (linhas finas em 670,8 e 610,4 nm) e Vermelha B é Sr²⁺ (460,7 nm + faixas largas de SrOH/SrCl).');
      this.conferir();
    } else {
      this.avisar('erro', 'Confira no espectroscópio: Li⁺ tem só linhas finas (670,8 nm), enquanto Sr²⁺ tem linha azul em 460,7 nm e faixas largas.');
    }
  }

  identificarMistura(temNa: boolean, temK: boolean) {
    const viuMistura = this.testadas.includes('mistura-na-k');
    if (!viuMistura) {
      this.avisar('aviso', 'Leve a Mistura M à chama antes de concluir.');
      return;
    }
    if (!this.vidroCobalto && !this.observadasEspectro.includes('mistura-na-k')) {
      this.avisar('aviso', 'A olho nu só aparece o amarelo. Use o vidro azul de cobalto ou o espectroscópio para checar se há outro metal.');
      return;
    }
    if (temNa && temK) {
      this.misturaResolvida = true;
      this.avisar('certo', 'Exato! A Mistura M contém Na⁺ (589 nm) e K⁺ (766,5 / 404,4 nm), revelado pelo vidro de cobalto e pelo espectroscópio.');
      this.conferir();
    } else {
      this.avisar('erro', 'Olhe novamente com o vidro azul de cobalto ou no espectroscópio: há dois metais alcalinos presentes.');
    }
  }

  destinar(destino: string) {
    if (destino === 'pia') {
      this.erro('pia');
      this.avisar('erro', 'Nunca na pia! Bário e cobre são metais pesados: leve à bombona de metais.');
      return;
    }
    if (destino !== 'metais') {
      this.avisar('aviso', 'Há sais de Ba²⁺, Sr²⁺ e Cu²⁺ nas soluções: o destino correto é a bombona de metais pesados.');
      return;
    }
    this.destino = 'metais';
    this.avisar('certo', this.gasLigado ? 'Resíduos recolhidos na bombona de metais. Falta só fechar o gás.' : 'Resíduos recolhidos e gás fechado. Experimento concluído!');
    this.conferir();
  }

  private registrarLeitura(id: IdAmostra) {
    const info = AMOSTRAS.find((a) => a.id === id)!;
    const comp = composicaoAmostra(id);
    const prim = comp.length === 1 ? elemento(comp[0].id).linhas[0]?.nm ?? null : 589.59;
    const ev = prim ? energiaFoton(prim).ev : null;
    const reg: RegistroEnsaio = {
      amostra: id,
      rotulo: info.rotulo,
      corHex: this.corChamaHex,
      cobalto: this.vidroCobalto,
      espectroscopio: this.espectroscopioApontado,
      lambdaPrincipalNm: prim,
      energiaEv: ev,
    };
    const idx = this.registros.findIndex((r) => r.amostra === id);
    if (idx >= 0) {
      const novo = [...this.registros];
      novo[idx] = reg;
      this.registros = novo;
    } else {
      this.registros = [...this.registros, reg];
    }
  }

  override recomecar() {
    this.fichasLidas = false;
    this.gasLigado = false;
    this.ar = 0.15;
    this.alcaSuja = true;
    this.molhadaHcl = false;
    this.amostraNaAlca = null;
    this.alcaNaChama = false;
    this.espectroscopioApontado = false;
    this.vidroCobalto = false;
    this.observadasEspectro = [];
    this.testadas = [];
    this.registros = [];
    this.vermelhasResolvidas = false;
    this.misturaResolvida = false;
    this.destino = null;
    this.erros = [];
    super.recomecar();
  }

  roteiroDemonstracao(): (() => void)[] {
    return [
      () => this.lerFichas(),
      () => { this.ligarGas(true); this.ajustarAr(1); },
      () => { this.molharHcl(); this.flambarAlca(); },
      () => { this.apontarEspectroscopio(true); this.molharAmostra('na'); this.levarAChama(); },
      () => { this.molharHcl(); this.flambarAlca(); this.molharAmostra('ba'); this.levarAChama(); },
      () => { this.molharHcl(); this.flambarAlca(); this.molharAmostra('vermelha-a'); this.levarAChama(); },
      () => { this.molharHcl(); this.flambarAlca(); this.molharAmostra('vermelha-b'); this.levarAChama(); },
      () => this.identificarVermelhas('li', 'sr'),
      () => { this.molharHcl(); this.flambarAlca(); this.molharAmostra('mistura-na-k'); this.levarAChama(); this.usarCobalto(true); },
      () => this.identificarMistura(true, true),
      () => { this.usarCobalto(false); this.ligarGas(false); this.destinar('metais'); },
    ];
  }
}
