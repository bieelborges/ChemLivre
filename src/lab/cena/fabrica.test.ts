import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { criarRegistroDeVisoes, criarTweens, portasDoArmario, V, type Peca } from './fabrica';

describe('fábrica de cena (lógica pura)', () => {
  it('registro de visões cai na geral e exige a geral', () => {
    const r = criarRegistroDeVisoes();
    expect(() => r.obter('x')).toThrow();
    r.registrar('geral', () => V([1, 2, 3], [0, 0, 0]));
    r.registrar('painel', () => V([4, 5, 6], [0, 1, 0]));
    expect(r.obter('painel').pos.x).toBe(4);
    expect(r.obter('inexistente').pos.z).toBe(3);
    expect(r.nomes()).toEqual(['geral', 'painel']);
  });

  it('visão é recalculada a cada chamada (câmera dinâmica)', () => {
    const r = criarRegistroDeVisoes();
    let x = 0;
    r.registrar('geral', () => V([x, 0, 0], [0, 0, 0]));
    x = 9;
    expect(r.obter('geral').pos.x).toBe(9);
  });

  it('tweens avançam, terminam e resolvem a promessa', async () => {
    const t = criarTweens();
    const ks: number[] = [];
    const p = t.tween(1, (k) => ks.push(k));
    t.passo(0.5);
    expect(t.pendentes()).toBe(1);
    t.passo(0.6);
    await p;
    expect(t.pendentes()).toBe(0);
    expect(ks).toEqual([0.5, 1]);
  });

  it('portas do armário: 156 cm reproduz as 4 portas da bancada 1', () => {
    expect(portasDoArmario(156, 0)).toEqual([-55.5, -18.5, 18.5, 55.5]);
    expect(portasDoArmario(200, 10)).toHaveLength(5);
  });

  it('interface Peca: alvos nomeados num grupo', () => {
    const g = new THREE.Group();
    const botao = new THREE.Object3D();
    g.add(botao);
    let t = 0;
    const p: Peca = { grupo: g, alvos: { botao }, atualizar: (dt) => (t += dt) };
    p.atualizar?.(0.1);
    expect(t).toBeCloseTo(0.1);
    expect(p.alvos.botao.parent).toBe(g);
  });
});
