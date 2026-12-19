// Roda a demonstração do motor da bancada A-6a do início ao fim e testa os erros de bancada.
import { describe, expect, it } from 'vitest';
import { BancadaFluoreto, ETAPAS, SIM } from './fluoreto-ise.svelte';

function ate(b: BancadaFluoreto, id: string) {
  for (const p of b.roteiroNarrado()) { if (p.id === id) return; p.executar(); }
}

describe('Motor da bancada A-6a (3D)', () => {
  it('demonstração completa: com TISAB < 5% de erro, sem TISAB muito abaixo, sem erros de bancada', () => {
    const b = new BancadaFluoreto(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.resultado!.erroCom).toBeLessThan(SIM.erro_aceitavel_pct);
    expect(b.resultado!.cSem).toBeLessThan(SIM.cx_verdadeiro_mg_L * 0.7);
    expect(b.reta!.m).toBeLessThan(-55);
    expect(b.reta!.r2).toBeGreaterThan(0.999);
    expect(b.previsaoCerta).toBe(true);
    expect(b.erros).toEqual([]);
    expect(b.estrelas).toBe(3);
  });
  it('anotar antes de estabilizar registra o erro e a leitura ainda anda', () => {
    const b = new BancadaFluoreto(1);
    ate(b, 'padroes');
    b.colocarSolucao('p1'); b.juntarDiluente('tisab'); b.ligarAgitacao(true); b.imergirEletrodo(true);
    b.passarTempo(2);
    b.anotar();
    expect(b.erros).toContain('instavel');
    expect(b.mensagem?.tipo).toBe('aviso');
  });
  it('pH ácido sem TISAB: fora da janela, registra e a leitura sobe (menos F⁻ livre)', () => {
    const b = new BancadaFluoreto(1);
    b.colocarSolucao('p1'); b.juntarDiluente('agua'); b.ligarAgitacao(true); b.imergirEletrodo(true); b.esperarEstabilizar();
    const antes = b.eNoVisor!;
    b.ajustarPh('acido'); b.esperarEstabilizar();
    expect(b.eNoVisor!).toBeGreaterThan(antes);
    b.anotar();
    expect(b.erros).toContain('phFora');
  });
  it('adotar o resultado sem TISAB registra o erro e não deixa avançar sem resultado', () => {
    const b = new BancadaFluoreto(1);
    b.adotar('sem');
    expect(b.mensagem?.tipo).toBe('erro');
    ate(b, 'resultado');
    b.calcular(); b.adotar('sem');
    expect(b.erros).toContain('semTisab');
  });
  it('não mede sem diluir 1:1 nem com o béquer vazio', () => {
    const b = new BancadaFluoreto(1);
    b.imergirEletrodo(true);
    expect(b.imerso).toBe(false);
    b.colocarSolucao('p1'); b.imergirEletrodo(true); b.anotar();
    expect(b.nCal).toBe(0);
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('resíduos: sem ajuste de pH, basta a bombona de fluoretos', () => {
    const b = new BancadaFluoreto(1);
    ate(b, 'residuos');
    b.destinar('medidas', 'pia');
    expect(b.concluido).toBe(false);
    b.destinar('medidas', 'fluoretos');
    expect(b.concluido).toBe(true);
  });
});
