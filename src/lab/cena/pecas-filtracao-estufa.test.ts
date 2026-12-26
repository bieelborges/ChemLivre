import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import dados from '../../data/lab/pecas-filtracao-estufa.json';
import { alturaFiltrado, alturaTorta, conjuntoBuchner, estiloPapel, pissetaEtanol } from './funilBuchner';
import { cadinho, dessecador, estufa, limitarTemperatura, pesaFiltro, textoDisplay } from './estufa';
import { brilhoMufla, mufla, pincaDeCadinho } from './mufla';

const caixa = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
const perto = (v: number, esperado: number, tol = 0.05) => expect(Math.abs(v - esperado) / esperado).toBeLessThanOrEqual(tol);

describe('JSON das peças', () => {
  it('tem revisão ia e fonte (norma, catálogo ou proporção aproximada declarada) em cada peça', () => {
    expect(dados.revisao).toBe('ia');
    expect(dados.fonte.length).toBeGreaterThan(10);
    for (const [k, v] of Object.entries(dados)) {
      if (typeof v !== 'object') continue;
      const f = (v as { fonte?: string }).fonte;
      expect(f, k).toBeTruthy();
      expect(/ISO|DIN|catálogo|proporção aproximada/i.test(f!), k).toBe(true);
    }
  });
});

describe('lógica pura', () => {
  it('torta: 0 sem sólido, cresce e satura em 0,9 cm', () => {
    expect(alturaTorta(0)).toBe(0);
    expect(alturaTorta(0.5)).toBeGreaterThan(alturaTorta(0.1));
    expect(alturaTorta(5)).toBeCloseTo(0.9);
    expect(alturaTorta(-1)).toBe(0);
  });
  it('papel úmido é mais escuro/translúcido que o seco', () => {
    expect(estiloPapel('umido').opacidade).toBeLessThan(estiloPapel('seco').opacidade);
    expect(estiloPapel('seco').cor).not.toBe(estiloPapel('umido').cor);
  });
  it('filtrado limitado a 70% do corpo', () => {
    expect(alturaFiltrado(1, 10)).toBeCloseTo(7);
    expect(alturaFiltrado(2, 10)).toBeCloseTo(7);
    expect(alturaFiltrado(-1, 10)).toBe(0);
  });
  it('mufla: sem brilho abaixo de 525 °C, crescente até 1100 °C, com limites', () => {
    expect(brilhoMufla(25).intensidade).toBe(0);
    expect(brilhoMufla(500).intensidade).toBe(0);
    const a = brilhoMufla(600);
    const b = brilhoMufla(900);
    const c = brilhoMufla(1100);
    expect(a.intensidade).toBeGreaterThan(0);
    expect(b.intensidade).toBeGreaterThan(a.intensidade);
    expect(c.intensidade).toBeCloseTo(1);
    expect(c.g).toBeGreaterThan(a.g); // do vermelho ao laranja/amarelo
    expect(brilhoMufla(5000)).toEqual(c);
    for (const t of [525, 700, 1100]) {
      const x = brilhoMufla(t);
      for (const v of [x.r, x.g, x.b]) expect(v >= 0 && v <= 255).toBe(true);
    }
  });
  it('display e limite de temperatura', () => {
    expect(textoDisplay(105.4, true)).toBe('105');
    expect(textoDisplay(105, false)).toBe('---');
    expect(limitarTemperatura(1500, 1100)).toBe(1100);
    expect(limitarTemperatura(-5, 300)).toBe(0);
  });
});

describe('peças 3D em escala (sem WebGL)', () => {
  it('conjunto Büchner: altura do kitassato e alvos', () => {
    const p = conjuntoBuchner(dados as never);
    expect(Object.keys(p.alvos).sort()).toEqual(['buchner', 'kitassato', 'vacuo']);
    perto(caixa(p.alvos.kitassato).y, dados.kitassato.altura_mm / 10 + 0, 0.08); // inclui oliva dentro da altura
    perto(caixa(p.alvos.buchner).x, dados.buchner.funil_externo_mm / 10 + 0.4, 0.05);
    p.setSolido(0.6, '#7b4fa0');
    p.setFiltrado(0.5, '#c0d8ff');
    p.setPapel('umido');
    p.setVacuo(true);
    p.setFiltrando(true);
    p.atualizar!(0.1);
    p.destruir!();
  });
  it('piseta', () => {
    const p = pissetaEtanol();
    perto(caixa(p.grupo).x, 6.2, 0.1);
    expect(p.alvos.piseta).toBe(p.grupo);
  });
  it('estufa: largura e altura externas; porta e itens', () => {
    const e = estufa(dados.estufa);
    expect(Object.keys(e.alvos).sort()).toEqual(['estufa', 'estufa-display', 'estufa-porta']);
    const s = caixa(e.alvos.estufa);
    perto(s.x, dados.estufa.largura_cm);
    perto(s.y, dados.estufa.altura_cm, 0.05);
    const c = cadinho(dados.cadinho);
    e.colocar(c.grupo, 1);
    expect(c.grupo.parent).not.toBeNull();
    expect(e.retirar()).toBe(c.grupo);
    expect(e.retirar()).toBeNull();
    e.setPorta(true);
    for (let i = 0; i < 100; i++) e.atualizar!(0.05);
    expect(e.alvos['estufa-porta'].rotation.y).toBeLessThan(-1.5);
    e.setLigada(true);
    e.setTemperatura(105);
    e.setPorDentro(true);
  });
  it('mufla: dimensões, aquecimento e itens', () => {
    const m = mufla(dados.mufla);
    expect(Object.keys(m.alvos).sort()).toEqual(['mufla', 'mufla-display', 'mufla-porta']);
    const s = caixa(m.alvos.mufla);
    perto(s.x, dados.mufla.largura_cm);
    perto(s.z, dados.mufla.profundidade_cm);
    m.setLigada(true);
    m.setTemperatura(900);
    m.setPorta(true);
    for (let i = 0; i < 100; i++) m.atualizar!(0.05);
    expect(m.alvos['mufla-porta'].rotation.x).toBeGreaterThan(1.4);
    const o = new THREE.Object3D();
    m.colocar(o);
    expect(m.retirar()).toBe(o);
  });
  it('cadinho, pesa-filtro, dessecador, pinça', () => {
    const c = cadinho(dados.cadinho);
    perto(caixa(c.grupo).y, dados.cadinho.altura_mm / 10);
    perto(caixa(c.grupo).x, dados.cadinho.diametro_boca_mm / 10 + 0.24, 0.05);
    c.setConteudo('#222222', 0.5);
    c.setQuente(true);
    const pf = pesaFiltro(dados.pesa_filtro);
    perto(caixa(pf.grupo).x, dados.pesa_filtro.diametro_mm / 10 + 0.1, 0.06);
    pf.setTampa(true);
    const ds = dessecador(dados.dessecador);
    expect(ds.alvos.dessecador).toBeTruthy();
    const x = new THREE.Object3D();
    ds.colocar(x);
    expect(ds.retirar()).toBe(x);
    ds.setTampa(true);
    ds.atualizar!(1);
    const pi = pincaDeCadinho(dados.pinca_cadinho.comprimento_mm);
    perto(caixa(pi.grupo).z, dados.pinca_cadinho.comprimento_mm / 10, 0.08);
    expect(pi.alvos.pinca).toBeTruthy();
  });
});
