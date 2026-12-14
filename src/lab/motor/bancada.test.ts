// Testa o motor da bancada rodando a demonstração do início ao fim (npm run testar).
import { describe, expect, it } from 'vitest';
import { Bancada, ETAPAS } from './bancada.svelte';
import dados from '../../data/lab/co-acac3-bancada.json';

describe('Motor da bancada 1', () => {
  it('a demonstração completa todas as etapas e chega a um resultado coerente', () => {
    const b = new Bancada(2026);
    for (const passo of b.roteiroDemonstracao()) passo();
    expect(b.etapa).toBe(ETAPAS.length);
    expect(b.reta!.r2).toBeGreaterThan(0.99);
    const erro = Math.abs(b.cAmostraMedida! - b.cAmostraVerdadeira) / b.cAmostraVerdadeira;
    expect(erro).toBeLessThan(0.05); // ruído de 0,3% T → erros de poucos %
    expect(b.estrelas).toBe(3);
  });
  it('sem o branco, todas as leituras sobem ≈ 0,039 (intercepto deslocado)', () => {
    const b = new Bancada(1);
    b.trocarModo('livre');
    [1, 2, 4, 6].forEach((c) => b.prepararPadrao(c));
    b.ajustarLambda(595);
    b.colocar({ tipo: 'vazia' });
    b.fazerZero();
    for (let k = 0; k < 4; k++) { b.colocar({ tipo: 'padrao', k }); b.medir(); }
    expect(b.reta!.intercepto).toBeGreaterThan(0.025);
  });
  it('trocar o λ desfaz o 0% T e o branco', () => {
    const b = new Bancada(1);
    b.colocar({ tipo: 'vazia' });
    b.fazerZero();
    b.ajustarLambda(595);
    expect(b.zeroFeito).toBe(false);
  });
  it('pedir ajuda reduz as estrelas', () => {
    const b = new Bancada(1);
    b.pedirAjuda(); b.pedirAjuda(); b.pedirAjuda();
    expect(b.estrelas).toBe(1);
  });
});

describe('Leitura ao vivo (espiar)', () => {
  it('sem cubeta e com 0% T feito, o mostrador marca T = 0 (bloqueador no feixe)', () => {
    const b = new Bancada(1);
    b.colocar({ tipo: 'vazia' });
    b.fazerZero();
    b.espiar();
    expect(b.ultimaLeitura?.ok && b.ultimaLeitura.T).toBe(0);
  });
  it('espiar não anota no caderno', () => {
    const b = new Bancada(1);
    b.prepararPadrao(4);
    b.ajustarLambda(595);
    b.fazerZero();
    b.colocar({ tipo: 'branco' });
    b.fazerBranco();
    b.colocar({ tipo: 'padrao', k: 0 });
    b.espiar();
    expect(b.medicoes.length).toBe(0);
    expect(b.ultimaLeitura?.ok).toBe(true);
  });
  it('cada passo da demonstração tem legenda narrada e câmera (JSON), e os quadros e cartões existem', () => {
    const passos = new Bancada(1).roteiroDemonstracao();
    expect(dados.demonstracao.passos).toHaveLength(passos.length);
    for (const p of dados.demonstracao.passos) {
      expect(p.legenda.length).toBeGreaterThan(40);
      expect(p.camera).toBeTruthy();
    }
    expect(dados.quadros.itens.map((q) => q.alvo)).toEqual(['quadro-1', 'quadro-2', 'quadro-3', 'quadro-4']);
    expect(dados.discussao.cartoes.length).toBeGreaterThanOrEqual(6);
    for (const c of dados.discussao.cartoes) expect(c.cenarios.filter((x) => x.correto)).toHaveLength(1);
  });
});
