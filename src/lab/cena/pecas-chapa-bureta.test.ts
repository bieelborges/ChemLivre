// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import dados from '../../data/lab/pecas-chapa-bureta.json';
import { anguloBotao, brilhoPlaca, fracaoColuna, posicoesGelo, textoDisplay } from './chapa';
import { anguloTorneira, geometriaBureta, leituraBureta, restantesNoMenisco, tracosEscala, yMenisco, type DadosBureta } from './bureta';
import { alturaParaVolume, capacidadeTotal, geoErlenmeyer, volumeAteAltura, yMarcaProveta, type DadosErlenmeyer } from './erlenmeyer';

const D = dados as any;
const buretaDados = (v: 25 | 50): DadosBureta => ({ ...D.bureta.comum, ...D.bureta.variantes[String(v)] }) as DadosBureta;
const tamanho = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
const perto = (a: number, b: number, tol = 0.05) => expect(Math.abs(a - b) / b).toBeLessThan(tol);

// Sem WebGL nem DOM: canvas falso só para as texturas desenhadas.
beforeAll(() => {
  const ctx = new Proxy({}, { get: (_t, k) => (k === 'canvas' ? {} : () => ({ addColorStop() {} })), set: () => true });
  (globalThis as any).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
});

describe('JSON das peças', () => {
  const folhas: [string, any][] = [['bureta', D.bureta], ['erlenmeyer', D.erlenmeyer], ['proveta', D.proveta], ['chapa', D.chapa], ['termometro', D.termometro], ['banho_de_gelo', D.banho_de_gelo]];
  it('revisão "ia" e toda peça com fonte (norma, catálogo ou proporção aproximada declarada)', () => {
    expect(D.revisao).toBe('ia');
    for (const [nome, v] of folhas) {
      expect(typeof v.fonte, nome).toBe('string');
      expect(v.fonte.length, nome).toBeGreaterThan(10);
      if (v.aproximado) expect(v.fonte, nome).toMatch(/catálogo|genéric|aproximada|ISO|DIN/);
    }
  });
  it('bureta cita a ISO 385 e a tolerância classe A de 25/50 mL', () => {
    expect(D.bureta.fonte).toContain('ISO 385');
    expect(D.bureta.variantes['25'].tolerancia_classe_A_mL).toBe(0.03);
    expect(D.bureta.variantes['50'].tolerancia_classe_A_mL).toBe(0.05);
  });
});

describe('bureta (lógica pura)', () => {
  it('comprimento da escala = V / área e 0 fica acima da marca final', () => {
    for (const v of [25, 50] as const) {
      const g = geometriaBureta(buretaDados(v));
      expect(g.comprimentoEscala * g.areaPorCm).toBeCloseTo(v, 6);
      expect(g.yZero).toBeGreaterThan(g.yFim);
      expect(g.yTopo).toBeGreaterThan(g.yZero);
      expect(g.comprimentoEscala).toBeGreaterThan(25);
      expect(g.comprimentoEscala).toBeLessThan(70);
    }
  });
  it('menisco: cheia = zero, vazia = marca final; leitura 0 no topo', () => {
    const g = geometriaBureta(buretaDados(50));
    expect(yMenisco(g, 50)).toBeCloseTo(g.yZero, 6);
    expect(yMenisco(g, 0)).toBeCloseTo(g.yFim, 6);
    expect(leituraBureta(g, 50)).toBe(0);
    expect(leituraBureta(g, 37.25)).toBeCloseTo(12.75, 9);
    expect(restantesNoMenisco(g, yMenisco(g, 12.3))).toBeCloseTo(12.3, 6);
    // 1 mL = 1/área cm, e o menisco nunca sai do tubo
    expect(yMenisco(g, 11) - yMenisco(g, 10)).toBeCloseTo(1 / g.areaPorCm, 9);
    expect(yMenisco(g, 999)).toBeLessThan(g.yTopo);
    expect(yMenisco(g, -5)).toBeCloseTo(g.yFim, 6);
  });
  it('traços de 0,1 mL: 501 em 50 mL, inteiros a cada 10, espaçamento constante', () => {
    const g = geometriaBureta(buretaDados(50));
    const t = tracosEscala(g, 0.1, 0, 50);
    expect(t.length).toBe(501);
    expect(t.filter((x) => x.inteiro).length).toBe(51);
    expect(t[0].y).toBeCloseTo(g.yZero, 6);
    expect(t[500].y).toBeCloseTo(g.yFim, 6);
    expect(t[1].y - t[2].y).toBeCloseTo(t[10].y - t[11].y, 9);
  });
  it('torneira: limites 0..1 -> 0..90°', () => {
    expect(anguloTorneira(0)).toBe(0);
    expect(anguloTorneira(1)).toBeCloseTo(Math.PI / 2, 9);
    expect(anguloTorneira(-3)).toBe(0);
    expect(anguloTorneira(7)).toBeCloseTo(Math.PI / 2, 9);
    expect(anguloTorneira(0.5)).toBeCloseTo(Math.PI / 4, 9);
  });
});

describe('Erlenmeyer e proveta (lógica pura)', () => {
  for (const v of [125, 250] as const) {
    const e = { ...D.erlenmeyer.variantes[String(v)] } as DadosErlenmeyer;
    it(`${v} mL: volume cresce com a altura e a marca nominal cabe no cone`, () => {
      const g = geoErlenmeyer(e);
      expect(volumeAteAltura(g, 0)).toBe(0);
      expect(volumeAteAltura(g, 2)).toBeLessThan(volumeAteAltura(g, 4));
      expect(capacidadeTotal(g)).toBeGreaterThan(v);
      expect(capacidadeTotal(g)).toBeLessThan(v * 1.6);
      for (const m of e.graduacoes_mL!) expect(volumeAteAltura(g, alturaParaVolume(g, m))).toBeCloseTo(m, 3);
      expect(alturaParaVolume(g, v)).toBeLessThan(g.yCone - g.yFundo);
    });
  }
  it('cilindro de Pi*r^2*h confere com o volume do pescoço', () => {
    const g = geoErlenmeyer(D.erlenmeyer.variantes['250']);
    const hc = g.yCone - g.yFundo;
    const extra = volumeAteAltura(g, hc + 1) - volumeAteAltura(g, hc);
    expect(extra).toBeCloseTo(Math.PI * g.Rn * g.Rn, 6);
  });
  it('proveta: 100 mL ocupam a escala e a última marca cabe abaixo da borda', () => {
    for (const k of ['25', '50', '100']) {
      const p = D.proveta.variantes[k];
      const y = yMarcaProveta(p, p.volume_mL);
      expect(y).toBeLessThan(p.altura_total_mm / 10 - 1.5);
      expect(yMarcaProveta(p, 10) - yMarcaProveta(p, 0)).toBeGreaterThan(0);
    }
  });
});

describe('chapa, termômetro, banho (lógica pura)', () => {
  it('botão: 0 -> -135°, 1 -> +135°, saturado', () => {
    expect(anguloBotao(0)).toBeCloseTo(THREE.MathUtils.degToRad(-135), 9);
    expect(anguloBotao(1)).toBeCloseTo(THREE.MathUtils.degToRad(135), 9);
    expect(anguloBotao(9)).toBeCloseTo(anguloBotao(1), 9);
  });
  it('brilho da placa e mostrador', () => {
    expect(brilhoPlaca(25, false)).toBe(0);
    expect(brilhoPlaca(300, true)).toBe(1);
    expect(brilhoPlaca(180, true)).toBeCloseTo(0.5, 9);
    expect(textoDisplay(78.4, 600, false).linha1).toBe('');
    expect(textoDisplay(78.4, 600, true)).toEqual({ linha1: '78 °C', linha2: '600 rpm' });
  });
  it('coluna do termômetro e gelo determinístico', () => {
    expect(fracaoColuna(-10)).toBe(0);
    expect(fracaoColuna(110)).toBe(1);
    expect(fracaoColuna(50)).toBeCloseTo(0.5, 9);
    expect(posicoesGelo(8, 7)).toEqual(posicoesGelo(8, 7));
    for (const p of posicoesGelo(16, 7)) expect(Math.hypot(p.x, p.z)).toBeLessThanOrEqual(7.0001);
  });
});

describe('peças 3D em escala (THREE sem WebGL)', () => {
  it('Erlenmeyer: base e altura ≈ JSON (±5%)', async () => {
    const { erlenmeyer } = await import('./erlenmeyer');
    for (const v of ['125', '250']) {
      const e = D.erlenmeyer.variantes[v];
      const p = erlenmeyer(e);
      const s = tamanho(p.grupo);
      perto(s.x, e.diametro_base_mm / 10);
      perto(s.y, e.altura_mm / 10);
      expect(Object.keys(p.alvos)).toEqual(['erlenmeyer']);
      p.setNivel(0.5);
      p.setCorSuave('#ff0000');
      p.atualizar!(0.1);
      p.setAgitando(true);
      p.atualizar!(0.1);
    }
  });
  it('proveta: altura e diâmetro ≈ JSON', async () => {
    const { provetaGraduada } = await import('./erlenmeyer');
    const p = D.proveta.variantes['100'];
    const s = tamanho(provetaGraduada(p).grupo);
    perto(s.y, p.altura_total_mm / 10);
    perto(s.x, (p.diametro_externo_mm / 10) * 1.45 * 2 / 2, 0.06); // pé = 1,45 × diâmetro
  });
  it('bureta: alvos, altura do tubo, menisco e torneira', async () => {
    const { suporteComBureta } = await import('./bureta');
    for (const v of [25, 50] as const) {
      const p = suporteComBureta(buretaDados(v));
      expect(Object.keys(p.alvos).sort()).toEqual(['bureta', 'suporte', 'torneira']);
      const g = p.geometria;
      const tubo = new THREE.Box3().setFromObject(p.alvos.bureta);
      perto(tubo.max.y - tubo.min.y, g.yTopo - g.yPonta, 0.03);
      p.setVolume(10);
      p.setTorneira(1);
      expect(p.alvos.torneira.rotation.z).toBeCloseTo(Math.PI / 2, 9);
      p.setTorneira(2);
      expect(p.alvos.torneira.rotation.z).toBeCloseTo(Math.PI / 2, 9);
      p.setAlturaQueda(5);
      p.gota();
      for (let i = 0; i < 40; i++) p.atualizar!(0.02);
      expect(p.grupo.children.length).toBeGreaterThan(5);
      expect(p.pontaPos.y).toBeCloseTo(g.yPonta, 9);
    }
  });
  it('chapa: alvos, corpo ≈ JSON e mostrador', async () => {
    const { chapaAgitadora, termometro, banhoDeGelo } = await import('./chapa');
    const c = chapaAgitadora(D.chapa);
    expect(Object.keys(c.alvos).sort()).toEqual(['chapa', 'chapa-agit', 'chapa-liga', 'chapa-temp']);
    const s = tamanho(c.alvos.chapa);
    perto(s.x, D.chapa.corpo_cm.largura);
    perto(s.z, D.chapa.corpo_cm.profundidade);
    perto(s.y, D.chapa.corpo_cm.altura);
    c.setLigada(true);
    c.setTemperatura(80);
    c.setAgitacao(600);
    c.setPotencia(0.5);
    c.atualizar!(0.5);
    const t = termometro(D.termometro);
    t.setTemperatura(60);
    perto(tamanho(t.grupo).y, D.termometro.comprimento_cm, 0.02);
    const b = banhoDeGelo(D.banho_de_gelo);
    perto(tamanho(b.alvos['banho-gelo']).y, D.banho_de_gelo.altura_cm, 0.03);
    b.setGelo(0.5);
    b.setGelo(0);
  });
});
