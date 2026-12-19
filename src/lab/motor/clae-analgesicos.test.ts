import { describe, expect, it } from 'vitest';
import { BancadaClae, ETAPAS, SIM } from './clae-analgesicos.svelte';

const novo = (modo: 'tutorial' | 'livre' = 'tutorial') => { const b = new BancadaClae(); b.trocarModo(modo); return b; };
const rodarDemo = (b: BancadaClae) => b.roteiroDemonstracao().forEach((f) => f());

describe('A-5 motor: fluxo ideal', () => {
  it('a demonstração conclui as 10 etapas e acerta os três teores (< 5%)', () => {
    const b = novo();
    rodarDemo(b);
    expect(b.concluido).toBe(true);
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.resultado!.every((r) => r.erroPct < SIM.erro_aceitavel_pct)).toBe(true);
    expect(b.erros).toEqual([]);
  });
  it('tutorial: etapas só avançam quando a condição vale', () => {
    const b = novo();
    expect(b.atual.id).toBe('fichas');
    b.lerFichas();
    expect(b.atual.id).toBe('previsao');
    b.tararBalanca(); // fora de ordem não avança
    expect(b.atual.id).toBe('previsao');
  });
});

describe('A-5 motor: erros com consequência nos dados', () => {
  const ate = (b: BancadaClae, id: string) => { for (const p of b.roteiroNarrado()) { if (p.id === id) return; p.executar(); } };
  it('aplicar sem condicionar: recuperação 60% e erro grande no resultado', () => {
    const b = novo('livre');
    ate(b, 'spe');
    b.aplicarSPE(); b.eluirSPE(); b.filtrar();
    for (const p of b.roteiroNarrado().filter((x) => ['fasemovel', 'injetar', 'resultado'].includes(x.id))) p.executar();
    expect(b.erros).toContain('semCondicionar');
    expect(Math.max(...b.resultado!.map((r) => r.erroPct))).toBeGreaterThan(30);
  });
  it('sem filtrar: coluna suja, pressão sobe e a bomba desarma em injeções seguidas', () => {
    const b = novo('livre');
    ate(b, 'filtrar');
    b.encherVialDireto();
    b.escolherPh(2.5); b.desgaseificar(); b.ligarBomba();
    b.injetar('p1'); b.injetar('p2'); b.injetar('amostra');
    expect(b.sujo).toBe(true);
    expect(b.erros).toContain('semFiltro');
    b.injetar('p3'); b.injetar('p3'); b.injetar('p3');
    expect(b.erros).toContain('pressao');
    expect(b.bombaLigada).toBe(false);
    b.trocarPrecoluna();
    expect(b.sujo).toBe(false);
  });
  it('sem desgaseificar: áreas dispersas e espículas no cromatograma', () => {
    const b = novo('livre');
    ate(b, 'fasemovel');
    b.escolherPh(2.5); b.ligarBomba();
    expect(b.erros).toContain('semDesgaseificar');
    expect(b.espiculas.length).toBeGreaterThan(0);
  });
  it('pH 7: AAS sai colado ao solvente e a área infla', () => {
    const b = novo('livre');
    ate(b, 'fasemovel');
    b.escolherPh(7); b.desgaseificar(); b.ligarBomba();
    expect(b.erros).toContain('phAlto');
    expect(b.picoNaFrente).toBe(true);
    b.injetar('p2');
    expect(b.erros).toContain('phAlto');
  });
  it('φ alto demais: erro registrado e cromatograma ao vivo reage (picos mais cedo)', () => {
    const b = novo('livre');
    ate(b, 'injetar');
    b.injetar('p2');
    const antes = b.cromatograma.picos.map((p) => p.tR);
    b.ajustarPhi(0.75);
    const depois = b.cromatograma.picos.map((p) => p.tR);
    depois.forEach((t, i) => expect(t).toBeLessThan(antes[i]));
    expect(b.previsaoCerta).toBe(true); // a previsão 'cedo' da demo
    expect(b.erros).toContain('phiAlto');
  });
  it('previsão "mais cedo" confirma depois de mexer em φ com cromatograma na tela', () => {
    const b = novo();
    ate(b, 'injetar');
    b.prever('cedo');
    b.injetar('p2');
    b.ajustarPhi(0.5);
    expect(b.previsaoCerta).toBe(true);
  });
  it('válvula: sem alça cheia ou sem bomba não injeta', () => {
    const b = novo('livre');
    b.girarValvula('inject');
    expect(b.valvula).toBe('load');
    expect(b.mensagem?.tipo).toBe('erro');
  });
  it('resíduos: pia não conclui', () => {
    const b = novo('livre');
    b.destinar('efluente', 'pia');
    expect(b.cumprida('residuos')).toBe(false);
  });
  it('massa fora da faixa não registra', () => {
    const b = novo('livre');
    b.tararBalanca(); b.colherPo(900); b.registrarMassa();
    expect(b.massaPesada).toBeNull();
  });
});
