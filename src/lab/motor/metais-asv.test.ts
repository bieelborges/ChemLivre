// Roda a demonstração do motor da bancada A-6b do início ao fim e testa os erros de bancada.
import { describe, expect, it } from 'vitest';
import { BancadaMetais, ETAPAS, SIM } from './metais-asv.svelte';

function ate(b: BancadaMetais, id: string) {
  for (const p of b.roteiroNarrado()) { if (p.id === id) return; p.executar(); }
}
const montada = () => { const b = new BancadaMetais(1); b.colocarAmostra(); b.juntarEletrolito(); b.fecharCelula(); return b; };
const purgar = (b: BancadaMetais) => { b.ajustarValvula('borbulha'); for (let k = 0; k < 8; k++) b.purgar(); b.ajustarValvula('cobertor'); };

describe('Motor da bancada A-6b (3D)', () => {
  it('demonstração completa: três metais < 5% de erro, sem erros de bancada', () => {
    for (const semente of [2026, 1, 7]) {
      const b = new BancadaMetais(semente);
      for (const passo of b.roteiroDemonstracao()) passo();
      expect(b.etapa).toBe(ETAPAS.length);
      for (const r of b.resultado!) expect(r.erroPct).toBeLessThan(SIM.erro_aceitavel_pct);
      expect(b.previsaoCerta).toBe(true);
      expect(b.erros).toEqual([]);
      expect(b.estrelas).toBe(3);
    }
  });
  it('varrer sem purga registra semPurga', () => {
    const b = montada();
    b.ligarAgitacao(true); b.depositar(); b.repousar(); b.varrer();
    expect(b.erros).toEqual(['semPurga']);
  });
  it('sem repouso e com N₂ borbulhando: registra os dois erros', () => {
    const b = montada(); purgar(b);
    b.ajustarValvula('borbulha');
    b.ligarAgitacao(true); b.depositar(); b.varrer();
    expect(b.erros).toContain('semRepouso');
    expect(b.erros).toContain('varreduraAgitada');
  });
  it('mudar o tempo de deposição entre corridas registra o erro e piora o resultado', () => {
    const b = new BancadaMetais(1);
    ate(b, 'corridas');
    b.ligarAgitacao(true); b.depositar(); b.repousar(); b.varrer();
    for (const k of [1, 2]) {
      b.adicionarPadrao(); b.ajustarValvula('borbulha'); for (let j = 0; j < 8; j++) b.purgar(); b.ajustarValvula('cobertor');
      if (k === 2) b.escolherTdep(240);
      b.ligarAgitacao(true); b.depositar(); b.repousar(); b.varrer();
    }
    expect(b.erros).toContain('mudouDeposicao');
    b.calcular();
    expect(Math.max(...b.resultado!.map((r) => r.erroPct))).toBeGreaterThan(20);
  });
  it('regras: sem agitação não deposita; não adiciona sem medir; purga só borbulhando', () => {
    const b = montada();
    b.depositar();
    expect(b.depositado).toBe(false);
    b.adicionarPadrao();
    expect(b.nAdic).toBe(0);
    b.purgar();
    expect(b.o2).toBe(1);
  });
  it('resíduos: o mercúrio exige o frasco selado', () => {
    const b = new BancadaMetais(1);
    ate(b, 'residuos');
    b.destinar('medidas', 'metais'); b.destinar('mercurio', 'metais');
    expect(b.concluido).toBe(false);
    b.destinar('mercurio', 'mercurio');
    expect(b.concluido).toBe(true);
  });
});
