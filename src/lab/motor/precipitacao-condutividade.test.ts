import { describe, expect, it } from 'vitest';
import { brilhoLampada } from '../modelos/condutividade-precipitacao';
import { BancadaCondutividade, ETAPAS, SIM, V_EQ } from './precipitacao-condutividade.svelte';

/** roda a demonstração até (sem incluir) o passo `fim`, pulando `pular` */
function ate(b: BancadaCondutividade, fim: string, pular: string[] = []) {
  for (const p of b.roteiroNarrado()) {
    if (p.id === fim) return;
    if (!pular.includes(p.id)) p.executar();
  }
}

describe('Motor da bancada de precipitação e condutividade', () => {
  it('demonstração completa: mínimo e equivalência em 10,00 ± 0,05 mL, com qualquer ruído', () => {
    expect(V_EQ).toBeCloseTo(10, 9);
    for (const semente of [2026, 1, 2, 3, 4, 5]) {
      const b = new BancadaCondutividade(semente);
      for (const p of b.roteiroDemonstracao()) p();
      expect(b.etapa).toBe(ETAPAS.length);
      expect(b.erros).toEqual([]);
      const min = b.pontos.reduce((m, p) => (p.k < m.k ? p : m));
      expect(Math.abs(min.v - V_EQ)).toBeLessThanOrEqual(0.05 + 1e-9);
      expect(Math.abs(b.resultado!.v - V_EQ)).toBeLessThanOrEqual(0.05 + 1e-9);
    }
  });
  it('a lâmpada acende, apaga no ponto e volta', () => {
    const b = new BancadaCondutividade(1);
    ate(b, 'descida');
    expect(brilhoLampada(b.kNoVisor!)).toBeGreaterThan(0.95);
    ate(b, 'subida');
    expect(brilhoLampada(b.kNoVisor!)).toBe(0);
    b.roteiroNarrado().find((p) => p.id === 'subida')!.executar();
    expect(brilhoLampada(b.kNoVisor!)).toBeGreaterThan(0.4);
  });
  it('tubos: previsão errada ensina e não trava; par repetido não conta duas vezes', () => {
    const b = new BancadaCondutividade(1);
    b.lerFichas();
    b.misturarTubos('nacl', 'agno3', 'limpido');
    expect(b.mensagem?.tipo).toBe('erro');
    b.misturarTubos('agno3', 'nacl', 'turvo');
    expect(b.tubos).toHaveLength(1);
    expect(b.paresFeitos).toBe(1);
    b.misturarTubos('agno3', 'kno3', 'limpido'); // par livre
    expect(b.paresFeitos).toBe(1);
    ate(b, 'celula', ['fichas']);
    expect(b.atual.id).toBe('celula');
  });
  it('célula sem lavar: a lâmpada não apaga, mas o cruzamento não anda', () => {
    const b = new BancadaCondutividade(1);
    ate(b, 'celula');
    b.calibrar();
    ate(b, 'subida', ['fichas', 'celula']);
    expect(b.erros).toEqual(['celulaSuja']);
    expect(brilhoLampada(b.kNoVisor!)).toBeGreaterThan(0);
    for (const id of ['subida', 'equivalencia']) b.roteiroNarrado().find((p) => p.id === id)!.executar();
    expect(Math.abs(b.resultado!.v - V_EQ)).toBeLessThanOrEqual(0.05 + 1e-9);
  });
  it('em jato: passa do mínimo, e as retas ainda acham a equivalência', () => {
    const b = new BancadaCondutividade(1);
    ate(b, 'descida');
    while (b.vAcido < V_EQ + 1) b.adicionarAcido(0.25, true);
    expect(b.mensagem?.texto).toContain('Rápido demais'); // o aviso não some na gota seguinte
    while (b.vAcido < SIM.volume_final_mL) b.adicionarAcido(0.25, true);
    expect(b.erros).toEqual(['rapido']);
    b.moverMarca(b.retas!.v);
    b.marcarEquivalencia();
    expect(Math.abs(b.resultado!.v - V_EQ)).toBeLessThan(0.2);
  });
  it('célula fora do líquido: o ácido entra sem pontos, e um béquer novo conserta', () => {
    const b = new BancadaCondutividade(1);
    ate(b, 'mergulhar');
    while (b.vAcido < SIM.volume_final_mL) b.adicionarAcido(0.2);
    expect(b.erros).toEqual(['celulaFora']);
    expect(b.pontos).toEqual([]);
    b.marcarEquivalencia();
    expect(b.resultado).toBeNull();
    b.novoBequer();
    expect(b.erros).toEqual([]);
    expect(b.atual.id).toBe('celula');
    ate(b, 'residuos', ['fichas']);
    expect(b.resultado).not.toBeNull();
  });
  it('marcador longe do cruzamento não vale; sem condições o ácido não entra', () => {
    const b = new BancadaCondutividade(1);
    b.adicionarAcido(1);
    expect(b.vAcido).toBe(0);
    expect(b.mensagem?.tipo).toBe('erro');
    ate(b, 'equivalencia');
    b.moverMarca(8);
    b.marcarEquivalencia();
    expect(b.resultado).toBeNull();
    for (let i = 0; i < 99; i++) b.adicionarAcido(0.5, true);
    expect(b.vAcido).toBeLessThanOrEqual(SIM.volume_limite_mL);
  });
  it('resíduo: pia e aquosos são recusados; só a bombona de metais encerra', () => {
    const b = new BancadaCondutividade(1);
    ate(b, 'residuos');
    b.destinar('aquoso');
    b.destinar('pia');
    expect(b.destino).toBeNull();
    expect(b.erros).toEqual(['pia']);
    b.destinar('metais');
    expect(b.concluido).toBe(true);
  });
});
