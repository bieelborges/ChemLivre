// botoes-iso.mjs — controles desenhados NO aparelho (botão que gira, chave de duas posições, texto vivo), em isométrico.
// Uso: const { botaoFrontal, botaoTopo, chave, texto } = criarControles({ k, G, P, at, S, L, cm }); (padrão do gerar-cg.mjs)
// Os quadros ficam como <g data-frame="i"> (botões, adaptador `botao()` de modelos/botoes.ts) ou <g data-mostra="grupo=valor"> (chaves, `escolha()`).
export const NQ = 21; // posições do ponteiro; 270° de giro
const ANG0 = -135, ANG1 = 135;
export function criarControles({ k, G, P, at, S, L, cm }) {
  const angulo = (i) => ((ANG0 + ((ANG1 - ANG0) * i) / (NQ - 1)) * Math.PI) / 180;
  const pts = (a, b) => `M${at(a).map((n) => n.toFixed(1)).join(' ')}L${at(b).map((n) => n.toFixed(1)).join(' ')}`;
  const texto = (p, t, { size = 7.5, saida = '', cor = 'var(--anatomy-lit)' } = {}) => {
    const [x, y] = at(p);
    return `<text class="cl-mono"${saida ? ` data-saida="${saida}"` : ''} x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" style="font-size:${size}px;font-weight:600;fill:${cor};pointer-events:none">${t}</text>`;
  };
  // botão na face da frente (normal +y): ponteiro gira no plano x–z
  function botaoFrontal(nome, xc, zcen, r, y) {
    const c = S(G.disc(0, cm(0.9), r, G.frameAlong([xc, y, zcen], [0, 1, 0]), P), { tone: 'hi' });
    let q = '';
    for (let i = 0; i < NQ; i++) {
      const a = angulo(i);
      q += `<g data-frame="${i}"${i === 0 ? '' : ' style="display:none"'}>${L(pts([xc + r * 0.25 * Math.sin(a), y + cm(0.95), zcen + r * 0.25 * Math.cos(a)], [xc + r * 0.92 * Math.sin(a), y + cm(0.95), zcen + r * 0.92 * Math.cos(a)]), { tone: 'lit', free: true })}</g>`;
    }
    return `<g data-botao="${nome}" data-frames="${nome}">${c}${q}</g>`;
  }
  // volante virado para cima (eixo z): ponteiro gira no plano x–y
  function botaoTopo(nome, xc, yc, zt, r) {
    const c = S(k.cylinder(xc, yc, r, zt - cm(0.7), cm(0.7), P, 20), { tone: 'hi', lit: true });
    let q = '';
    for (let i = 0; i < NQ; i++) {
      const a = angulo(i);
      q += `<g data-frame="${i}"${i === 0 ? '' : ' style="display:none"'}>${L(pts([xc + r * 0.2 * Math.sin(a), yc - r * 0.2 * Math.cos(a), zt + 0.3], [xc + r * 0.9 * Math.sin(a), yc - r * 0.9 * Math.cos(a), zt + 0.3]), { tone: 'lo', free: true })}</g>`;
    }
    return `<g data-botao="${nome}" data-frames="${nome}">${c}${q}</g>`;
  }
  // chave de duas posições na face da frente; alavanca em cima (valor a) ou embaixo (valor b)
  function chave(grupo, a, b, xc, zcen, y) {
    let c = S(k.slabOf({ x: xc - cm(0.9), y, w: cm(1.8), d: cm(0.4), r: 0.5 }, zcen - cm(1.5), cm(3), P, 2), { tone: 'lo' });
    c += S(G.disc(0, cm(0.3), cm(0.5), G.frameAlong([xc, y + cm(0.4), zcen], [0, 1, 0]), P), { tone: 'mid' });
    for (const [v, dz] of [[a, 1], [b, -1]]) {
      const ponta = at([xc, y + cm(1.2), zcen + dz * cm(1.1)]);
      c += `<g data-mostra="${grupo}=${v}"${v === a ? '' : ' style="display:none"'}>${L(pts([xc, y + cm(0.7), zcen], [xc, y + cm(1.2), zcen + dz * cm(1.1)]), { tone: 'lit', free: true })}<circle cx="${ponta[0].toFixed(1)}" cy="${ponta[1].toFixed(1)}" r="2.4" style="fill:var(--anatomy-lit);stroke:none"/></g>`;
    }
    return `<g data-escolha="${grupo}" data-ciclo="${a},${b}">${c}</g>`;
  }
  return { botaoFrontal, botaoTopo, chave, texto };
}
