// Roda a demonstração do motor da bancada A-4 do início ao fim e testa os erros de bancada.
import { describe, expect, it } from 'vitest';
import { BancadaFerro, ETAPAS, SIM } from './ferro-fenantrolina.svelte';

function ate(b: BancadaFerro, id: string) {
  for (const p of b.roteiroNarrado()) { if (p.id === id) return; p.executar(); }
}

describe('Motor da bancada A-4 (3D)', () => {
  it('demonstração completa: adição de padrão < 5% de erro, externa ≈ −20%, sem erros de bancada', () => {
    const b = new BancadaFerro(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.resultado!.adi.erroPct).toBeLessThan(SIM.erro_aceitavel_pct);
    expect(b.resultado!.ext.erroPct).toBeGreaterThan(15);
    expect(b.resultado!.ext.cx).toBeLessThan(SIM.cx_verdadeiro_mg_L);
    expect(b.resultado!.adi.r2).toBeGreaterThan(0.995);
    expect(b.resultado!.ext.r2).toBeGreaterThan(0.995);
    expect(b.previsaoCerta).toBe(true);
    expect(b.erros).toEqual([]);
    expect(b.estrelas).toBe(3);
  });
  it('sem hidroxilamina: a adição subestima o teor e o erro fica registrado', () => {
    const b = new BancadaFerro(1);
    ate(b, 'preparar');
    b.montarSeries(); b.juntarFen(); b.juntarTampao(); b.avolumar();
    expect(b.erros).toContain('semRedutor');
    ate(b, 'medir');
    b.ajustarLambda(510); b.fazerZero(); b.colocar({ tipo: 'balao', serie: 'ext', k: 0 }); b.fazerBranco(); b.medirSerie();
    b.calcular();
    expect(b.resultado!.adi.cx).toBeLessThan(SIM.cx_verdadeiro_mg_L * 0.5);
  });
  it('branco de água: superestima a adição e registra o erro', () => {
    const b = new BancadaFerro(1);
    ate(b, 'lambda');
    b.ajustarLambda(510); b.colocar({ tipo: 'vazia' }); b.fazerZero();
    b.colocar({ tipo: 'agua' }); b.fazerBranco();
    expect(b.brancoTipo).toBe('agua');
    b.medirSerie();
    expect(b.erros).toContain('brancoAgua');
    b.calcular();
    expect(b.resultado!.adi.cx).toBeGreaterThan(SIM.cx_verdadeiro_mg_L * 1.1);
  });
  it('passo grande (4 mL): luz espúria satura, avisa e a curva externa perde R²', () => {
    const b = new BancadaFerro(1);
    ate(b, 'preparar');
    b.trocarPasso(4);
    expect(b.mensagem?.tipo).toBe('aviso');
    b.montarSeries(); b.juntarRedutor(); b.juntarFen(); b.juntarTampao(); b.avolumar();
    b.ajustarLambda(510); b.fazerZero(); b.colocar({ tipo: 'balao', serie: 'ext', k: 0 }); b.fazerBranco(); b.medirSerie();
    expect(b.erros).toContain('saturada');
    expect(Math.max(...(b.ext as number[]))).toBeLessThan(2.4);
    b.calcular();
    expect(b.resultado!.ext.r2).toBeLessThan(0.99);
  });
  it('cubeta pelas faces ópticas soma erro e fica registrada', () => {
    const b = new BancadaFerro(1);
    ate(b, 'lambda');
    b.ajustarLambda(510); b.fazerZero(); b.colocar({ tipo: 'balao', serie: 'ext', k: 0 }); b.fazerBranco();
    b.trocarFaces('opticas');
    b.medir();
    expect(b.erros).toContain('faces');
    expect(b.ext[0]!).toBeGreaterThan(0.03);
  });
  it('só dá para ler com 0% T e branco; trocar o λ desfaz tudo', () => {
    const b = new BancadaFerro(1);
    ate(b, 'lambda');
    b.ajustarLambda(510);
    b.colocar({ tipo: 'balao', serie: 'ext', k: 1 });
    b.medir();
    expect(b.mensagem?.tipo).toBe('erro');
    expect(b.ext[1]).toBeNull();
    b.colocar({ tipo: 'vazia' }); b.fazerZero(); b.colocar({ tipo: 'balao', serie: 'ext', k: 0 }); b.fazerBranco(); b.medirSerie();
    expect(b.cadernoCompleto).toBe(true);
    b.ajustarLambda(520);
    expect(b.zeroFeito).toBe(false);
    expect(b.nMedidos).toBe(0);
  });
  it('adotar só a curva externa na matriz é erro; resíduos na pia não fecham a etapa', () => {
    const b = new BancadaFerro(1);
    for (const p of b.roteiroNarrado()) { if (p.id === 'resultado') break; p.executar(); }
    b.calcular(); b.adotar('externa');
    expect(b.erros).toContain('soExterna');
    b.destinar('medidas', 'pia');
    expect(b.cumprida('residuos')).toBe(false);
  });
  it('sem fenantrolina e tampão não há cor para medir', () => {
    const b = new BancadaFerro(1);
    b.montarSeries();
    b.avolumar();
    expect(b.avolumado).toBe(false);
    expect(b.mensagem?.tipo).toBe('erro');
  });
});
