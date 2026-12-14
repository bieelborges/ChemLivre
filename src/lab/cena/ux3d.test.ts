import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { areaInterseccao, candidatasDeOrbita, distanciaParaEnquadrar, escolherLadoJanela, msPorPasso, prioridadeRotulo, resolverAnticolisao, sobrepoe } from './ux3d';

const R = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });

describe('retângulos e anticolisão de rótulos', () => {
  it('detecta sobreposição e área', () => {
    expect(sobrepoe(R(0, 0, 10, 10), R(5, 5, 10, 10))).toBe(true);
    expect(sobrepoe(R(0, 0, 10, 10), R(10, 0, 10, 10))).toBe(false);
    expect(sobrepoe(R(0, 0, 10, 10), R(11, 0, 10, 10), 2)).toBe(true);
    expect(areaInterseccao(R(0, 0, 10, 10), R(5, 5, 10, 10))).toBe(25);
    expect(areaInterseccao(R(0, 0, 4, 4), R(9, 9, 2, 2))).toBe(0);
  });
  it('o ativo vence o mais próximo; o recolhido é o de menor prioridade', () => {
    const itens = [
      { id: 'perto', ret: R(0, 0, 50, 20), prioridade: prioridadeRotulo(false, 10) },
      { id: 'ativo', ret: R(20, 5, 50, 20), prioridade: prioridadeRotulo(true, 200) },
      { id: 'longe', ret: R(300, 0, 50, 20), prioridade: prioridadeRotulo(false, 500) },
    ];
    const o = resolverAnticolisao(itens);
    expect([...o]).toEqual(['perto']);
  });
  it('encadeamento: quem sobrepõe só a um oculto continua visível', () => {
    const o = resolverAnticolisao([
      { id: 'a', ret: R(0, 0, 30, 10), prioridade: 3 },
      { id: 'b', ret: R(25, 0, 30, 10), prioridade: 2 },
      { id: 'c', ret: R(50, 0, 30, 10), prioridade: 1 },
    ]);
    expect([...o]).toEqual(['b']);
  });
});

describe('janela de ações', () => {
  const palco = { w: 1000, h: 600 };
  const jan = { w: 300, h: 200 };
  it('desktop: à direita do objeto, sem cobri-lo', () => {
    const p = escolherLadoJanela(R(100, 200, 200, 150), palco, jan);
    expect(p.lado).toBe('direita');
    expect(p.cobre).toBe(false);
    expect(sobrepoe({ x: p.left, y: p.top, w: 300, h: 200 }, R(100, 200, 200, 150))).toBe(false);
  });
  it('sem espaço à direita, vai à esquerda', () => {
    const p = escolherLadoJanela(R(700, 200, 250, 150), palco, jan);
    expect(p.lado).toBe('esquerda');
    expect(p.left + 300).toBeLessThanOrEqual(700);
  });
  it('celular: abaixo (ou acima) do objeto, dentro do palco', () => {
    const p = escolherLadoJanela(R(100, 60, 180, 150), { w: 390, h: 800 }, { w: 374, h: 260 });
    expect(p.lado).toBe('abaixo');
    expect(p.top + 260).toBeLessThanOrEqual(800);
    const q = escolherLadoJanela(R(100, 450, 180, 150), { w: 390, h: 800 }, { w: 374, h: 260 });
    expect(q.lado).toBe('acima');
  });
  it('objeto enorme: avisa que cobre', () => {
    expect(escolherLadoJanela(R(0, 0, 1000, 600), palco, jan).cobre).toBe(true);
  });
});

describe('enquadramento e órbita', () => {
  it('distância cresce com o raio e com a margem', () => {
    const d1 = distanciaParaEnquadrar(5, 40, 1.5);
    expect(distanciaParaEnquadrar(10, 40, 1.5)).toBeCloseTo(2 * d1, 5);
    expect(distanciaParaEnquadrar(5, 40, 1.5, 1.5)).toBeGreaterThan(d1);
  });
  it('janela estreita (retrato) pede mais distância que a larga', () => {
    expect(distanciaParaEnquadrar(5, 55, 0.5)).toBeGreaterThan(distanciaParaEnquadrar(5, 55, 1.8));
  });
  it('órbita: mantém a distância, começa na posição atual e só sobe até ~60°', () => {
    const alvo = new THREE.Vector3(0, 5, 0);
    const pos = new THREE.Vector3(0, 25, 40);
    const c = candidatasDeOrbita(pos, alvo, 60, 10);
    expect(c[0].distanceTo(pos)).toBeLessThan(1e-6);
    for (const p of c) expect(p.distanceTo(alvo)).toBeCloseTo(pos.distanceTo(alvo), 4);
    const elev = (p: THREE.Vector3) => Math.asin((p.y - alvo.y) / p.distanceTo(alvo));
    expect(Math.max(...c.map(elev))).toBeLessThanOrEqual((80 * Math.PI) / 180 + 1e-6);
    expect(c.length).toBeGreaterThan(10);
  });
});

describe('demonstração', () => {
  it('1× dá ao menos 6 s por passo; 0,5× mais devagar; 2× mais rápido', () => {
    expect(msPorPasso(1)).toBeGreaterThanOrEqual(6000);
    expect(msPorPasso(0.5)).toBe(12000);
    expect(msPorPasso(2)).toBe(3000);
  });
});
