// Escolhas desenhadas no aparelho (chaves, frascos, alavancas): sem formulário.
// No SVG: `data-escolha="grupo"` + `data-valor="v"` (um item entre vários) ou `data-ciclo="a,b"` (um item que alterna);
// qualquer elemento com `data-mostra="grupo=v"` só aparece quando esse for o valor atual.
// Clique, toque, Enter e Espaço escolhem; o clique não sobe ao quadro (não abre a legenda nem desmonta).
export function escolha(palco: HTMLElement, grupo: string, rotulo: string, inicial: string, mudou: (v: string) => void) {
  const itens = [...palco.querySelectorAll<SVGGElement>(`[data-escolha="${grupo}"]`)];
  let atual = inicial;
  const mostrar = (v: string) => {
    atual = v;
    for (const el of palco.querySelectorAll<SVGElement>('[data-mostra]')) {
      const [g, val] = el.dataset.mostra!.split('=');
      if (g === grupo) el.style.display = val === v ? '' : 'none';
    }
    for (const el of itens) {
      const marcado = el.dataset.valor ? el.dataset.valor === v : true;
      el.setAttribute('aria-checked', String(marcado));
    }
  };
  const proximo = (el: SVGGElement) => {
    if (el.dataset.valor) return el.dataset.valor;
    const lista = el.dataset.ciclo!.split(',');
    return lista[(lista.indexOf(atual) + 1) % lista.length];
  };
  for (const el of itens) {
    el.setAttribute('role', el.dataset.ciclo ? 'switch' : 'radio');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', el.dataset.valor ? `${rotulo}: ${el.dataset.valor.replace('.', ',')}` : rotulo);
    el.style.cursor = 'pointer';
    const aplicar = () => { const v = proximo(el); if (v !== atual) { mostrar(v); mudou(v); } };
    el.addEventListener('click', (e) => { e.stopPropagation(); aplicar(); });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); aplicar(); }
    });
  }
  mostrar(inicial);
  return { mostrar };
}
