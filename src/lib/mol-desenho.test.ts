import { describe, expect, it } from 'vitest';
import { desenharMol } from './mol-desenho';

const molEtanol = ['', '  t', '', '  3  2  0  0  0  0  0  0  0  0999 V2000',
  '   -1.2990   -0.7500    0.0000 C   0  0', '    0.0000    0.0000    0.0000 C   0  0', '    1.2990   -0.7500    0.0000 O   0  0',
  '  1  2  1  0', '  2  3  1  0', 'M  END'].join('\n');

describe('mol-desenho', () => {
  it('rotula só o heteroátomo, com H, e usa tokens (sem hex)', () => {
    const { svg } = desenharMol(molEtanol);
    expect(svg).toContain('OH');
    expect(svg).toContain('var(--coordenacao)');
    expect(svg).not.toMatch(/(stroke|fill)="#[0-9a-f]{3,6}"/i);
    expect((svg.match(/<text/g) ?? []).length).toBe(1);
  });
});
