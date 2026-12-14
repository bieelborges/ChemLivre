// Roda a demonstração do motor da bancada I-3 (carboxilatos de cobre) do início ao fim.
import { describe, expect, it } from 'vitest';
import { BancadaCobre, ETAPAS, M_ACIDO_g, SIM, TEORICO_VERDADEIRO, V_NAOH_mL } from './cobre.svelte';
import { fracaoCuPrevista } from '../modelos/cobre-carboxilato';

describe('Motor da bancada de carboxilatos de cobre', () => {
  it('demonstração completa: R² > 0,99, erro < 5%, fórmula confere, rendimento esperado', () => {
    const b = new BancadaCobre(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.pontos).toHaveLength(4);
    expect(b.gravimetria!.reta.r2).toBeGreaterThan(0.99);
    expect(b.erroCuPct!).toBeLessThan(5);
    const real = fracaoCuPrevista(2, 2);
    expect(Math.abs(b.wCuMedida! - real) / real).toBeLessThan(0.05);
    expect(b.formulaOk).toBe(true);
    expect(b.rendimentoPct!).toBeGreaterThan(73);
    expect(b.rendimentoPct!).toBeLessThan(77);
    expect(TEORICO_VERDADEIRO.limitante).toBe('Cu²⁺');
    expect(V_NAOH_mL).toBeCloseTo(20.3, 1);
    expect(SIM.hidratacao_verdadeira).toBe(2);
    expect(b.estrelas).toBe(3);
  });
  it('passo fora de ordem é recusado', () => {
    const b = new BancadaCobre(1);
    b.fazerPasso('filtrar');
    expect(b.passosFeitos).toEqual([]);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('previsão errada da base não avança', () => {
    const b = new BancadaCobre(1);
    b.registrarPrevisaoBase(7);
    expect(b.previsaoBaseOk).toBe(false);
    expect(b.etapa).toBe(0);
  });
  it('sem massa constante o cadinho não vira ponto da reta', () => {
    const b = new BancadaCobre(1);
    b.iniciarCalcinacao(1);
    b.calcinarCiclo();
    b.registrarCadinho();
    expect(b.pontos).toHaveLength(0);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('fórmula errada não confirma; rendimento só depois da fórmula', () => {
    const b = new BancadaCobre(1);
    b.calcularRendimento();
    expect(b.rendimentoVisto).toBe(false);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('cobre na pia não conclui a etapa final', () => {
    const b = new BancadaCobre(1);
    b.lerFichas();
    b.destinar('filtrado', 'pia');
    expect(b.cumprida('seguranca')).toBe(false);
    expect(b.mensagem?.tipo).toBe('aviso');
  });
  it('pedir ajuda reduz as estrelas', () => {
    const b = new BancadaCobre(1);
    b.pedirAjuda(); b.pedirAjuda(); b.pedirAjuda();
    expect(b.estrelas).toBe(1);
  });

  // ---------- erros de bancada da cena 3D ----------
  const acidoNoErlen = (b: BancadaCobre) => {
    b.abrirBalanca(true); b.pegarReagente('citrico'); b.ajustarMassa(M_ACIDO_g); b.abrirBalanca(false); b.transferir('citrato');
  };
  it('porta aberta: a massa não é transferida (leitura instável)', () => {
    const b = new BancadaCobre(1);
    b.abrirBalanca(true); b.pegarReagente('citrico'); b.ajustarMassa(M_ACIDO_g);
    expect(b.leituraBalanca.estavel).toBe(false);
    b.transferir('citrato');
    expect(b.acidoNoErlen).toBe(false);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('massa fora da tolerância é recusada; reagente trocado contamina', () => {
    const b = new BancadaCobre(1);
    b.abrirBalanca(true); b.pegarReagente('citrico'); b.ajustarMassa(3.4); b.abrirBalanca(false);
    b.transferir('citrato');
    expect(b.acidoNoErlen).toBe(false);
    b.abrirBalanca(true); b.pegarReagente('cobre');
    expect(b.erros).toContain('contaminacao');
  });
  it('passar do ponto final da base marca excesso e exige refazer', () => {
    const b = new BancadaCobre(1);
    acidoNoErlen(b);
    b.pingarIndicador();
    b.adicionarNaOH(V_NAOH_mL + 2.5);
    expect(b.excessoBase).toBe(true);
    expect(b.erros).toContain('excesso-base');
    expect(b.passosFeitos).toEqual([]);
    b.refazerCitrato();
    expect(b.excessoBase).toBe(false);
    expect(b.acidoNoErlen).toBe(false);
  });
  it('éter com a chapa ligada é recusado', () => {
    const b = new BancadaCobre(1);
    b.passosFeitos = ['titular', 'dissolver', 'misturar', 'resfriar', 'filtrar'];
    b.funil.vacuo = true; b.funil.despejado = true; b.enxaguou = true;
    b.lavar('etanol');
    b.ajustarChapa({ ligada: true });
    b.lavar('eter');
    expect(b.erros).toContain('eter-chama');
    expect(b.funil.lavagens).toEqual(['etanol']);
  });
  it('filtrar sem esfriar é recusado; sem agitação o tempo não conta; ferver perde produto', () => {
    const b = new BancadaCobre(1);
    b.passosFeitos = ['titular', 'dissolver'];
    b.reacao.misturado = true; b.cobreNoErlen = true;
    b.ligarVacuo(true); b.despejarNoFunil();
    expect(b.erros).toContain('filtrou-quente');
    b.ajustarChapa({ ligada: true, setpoint: 60, rpm: 0 });
    b.esperar(30);
    expect(b.minAquecido).toBe(0);
    expect(b.erros).toContain('sem-agitacao');
    b.ajustarChapa({ setpoint: 200, rpm: 400 });
    b.esperar(60);
    expect(b.fervido).toBe(true);
    expect(b.perda).toBeGreaterThan(0);
  });
  it('pesar o item quente é recusado e tirar do forno sem pinça queima', () => {
    const b = new BancadaCobre(1);
    b.massaProduto = 3; b.pesagens = [0.8]; b.m0Agua = 0.8;
    b.item = { tipo: 'agua', local: 'estufa', T: 150, aquecidos: 1, fim: false };
    b.portaForno('estufa', true);
    b.levarItem('balanca');
    expect(b.erros).toContain('queimadura');
    b.usarPinca(true);
    b.abrirBalanca(true); b.levarItem('balanca'); b.abrirBalanca(false);
    b.pesarItem();
    expect(b.erros).toContain('pesou-quente');
    expect(b.pesagens).toHaveLength(1);
    b.esperar(60 * 6); // a bancada esfria devagar; o dessecador, mais rápido
    expect(b.item!.T).toBeLessThan(SIM.T_quente_C + 5);
  });
  it('cadinho de CuO só vai à mufla; vidro não vai à mufla', () => {
    const b = new BancadaCobre(1);
    b.item = { tipo: 'agua', local: 'balanca', T: 22, aquecidos: 0, fim: false };
    b.portaForno('mufla', true); b.usarPinca(true); b.balanca.porta = true;
    b.levarItem('mufla');
    expect(b.erros).toContain('vidro-na-mufla');
    expect(b.item!.local).toBe('balanca');
  });
  it('resíduo de cobre na pia marca o erro; bombona certa fecha a etapa', () => {
    const b = new BancadaCobre(1);
    b.funil.despejado = true; b.fichasLidas = true;
    b.descartar('filtrado', 'pia');
    expect(b.erros).toContain('cobre-na-pia');
    expect(b.residuos.filtrado).toBe('pia');
    b.descartar('filtrado', 'metais');
    expect(b.residuos.filtrado).toBe('metais'); // sem precipitar: ainda não serve
    b.precipitarFiltrado();
    b.descartar('filtrado', 'metais');
    expect(b.residuos.filtrado).toBe('precipitar');
  });
  it('recomeçar zera o estado dos objetos', () => {
    const b = new BancadaCobre(1);
    acidoNoErlen(b);
    b.ajustarChapa({ ligada: true });
    b.esperar(20);
    b.recomecar();
    expect(b.acidoNoErlen).toBe(false);
    expect(b.chapa.ligada).toBe(false);
    expect(b.tempoMin).toBe(0);
    expect(b.reacao.onde).toBe('chapa');
  });
  it('demonstração narrada: cada passo tem legenda e objeto; voltar e refazer dá o mesmo resultado', () => {
    const b = new BancadaCobre(2026);
    const passos = b.passosNarrados();
    expect(passos.length).toBeGreaterThanOrEqual(15);
    for (const p of passos) {
      expect(p.legenda.length).toBeGreaterThan(40);
      expect(p.objeto).toBeTruthy();
    }
    const rodar = (x: BancadaCobre, ate: number) => { for (const p of x.passosNarrados().slice(0, ate + 1)) p.acoes.forEach((a) => a()); };
    rodar(b, 9);
    const pesagens = [...b.pesagens];
    const T = b.reacao.T;
    b.recomecar(true);
    rodar(b, 9);
    expect(b.reacao.T).toBeCloseTo(T, 6);
    expect(b.pesagens).toEqual(pesagens);
    b.recomecar(true);
    rodar(b, passos.length - 1);
    expect(b.etapa).toBe(ETAPAS.length);
  });
});
