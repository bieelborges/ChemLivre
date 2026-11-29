// vista.ts — escolhe o ângulo inicial da figura 2D para nenhum átomo esconder outro.
// Testa vários giros (azimute) e inclinações e fica com o que deixa os átomos
// mais afastados na tela (a maior "menor distância" entre dois átomos projetados).
// É só conforto visual: não muda nada da simetria.
import type { Vec } from '../../lib/simetria';

export function melhorVista(pos: Vec[]): { az: number; inc: number } {
  let melhor = { az: 25, inc: 20, nota: -1 };
  // inclinação pequena: vista quase de lado, para a figura mostrar a profundidade
  // (de cima, a NH3 pareceria plana como o BF3: erro de conceito induzido pelo desenho)
  for (const inc of [10, 15, 20]) {
    for (let az = 0; az < 180; az += 5) {
      const a = (az * Math.PI) / 180;
      const e = (inc * Math.PI) / 180;
      const p = pos.map(([x, y, z]) => {
        const x1 = x * Math.cos(a) - y * Math.sin(a);
        const y1 = x * Math.sin(a) + y * Math.cos(a);
        return [x1, z * Math.cos(e) - y1 * Math.sin(e)];
      });
      let menor = Infinity;
      for (let i = 0; i < p.length; i++)
        for (let j = i + 1; j < p.length; j++) menor = Math.min(menor, Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]));
      // preferência leve por vistas perto da padrão (25°, 20°), para as figuras não ficarem "de lado"
      const nota = menor - 0.002 * Math.abs(az - 25);
      if (nota > melhor.nota + 1e-6) melhor = { az, inc, nota };
    }
  }
  return { az: melhor.az, inc: melhor.inc };
}
