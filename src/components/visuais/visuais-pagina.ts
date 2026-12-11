// ============================================================
// visuais-pagina.ts — o ÚNICO script que dá vida aos <Termo> e às janelas "Entenda melhor" de uma página.
//
// Por que um script só: uma página de módulo pode ter dezenas de termos e de janelas. Em vez de cada um trazer o seu
// código (repetido dezenas de vezes), este arquivo escuta a página inteira uma vez ("delegação de eventos") e descobre,
// a cada clique ou tecla, em qual termo ou janela a pessoa mexeu. Analogia: um porteiro na entrada do prédio, em vez de
// um porteiro em cada porta.
//
// O conteúdo (definições, texto longo, fórmulas) já vem pronto do servidor, escondido; aqui só mostramos, escondemos e
// posicionamos. Sem biblioteca.
// ============================================================

const MARGEM = 8; // px de folga entre a janela/cartão e a borda do que os contém
const ALTURA_MINIMA_JANELA = 260; // px: abaixo disso o texto da janela fica apertado demais para ler
const celular = matchMedia('(max-width: 640px)'); // no celular a janela vira painel embaixo do botão (não arrasta)
const semAnimacao = matchMedia('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------
// 1. TERMOS: <button popovertarget> + cartão com o atributo `popover`.
// O navegador já cuida de abrir/fechar, de fechar com Esc ou com clique fora ("light dismiss") e de pôr o cartão
// por cima de tudo (a "camada do topo", que nenhum overflow corta). Aqui só: aria-expanded e a posição do cartão.
// ---------------------------------------------------------------
const botaoDoCartao = (cartao: HTMLElement) =>
  document.querySelector<HTMLButtonElement>(`[popovertarget="${CSS.escape(cartao.id)}"]`);

/** Põe o cartão logo abaixo da palavra (ou acima, se não couber), sem sair da tela. */
function posicionarCartao(cartao: HTMLElement) {
  const botao = botaoDoCartao(cartao);
  if (!botao) return;
  const r = botao.getBoundingClientRect();
  const c = cartao.getBoundingClientRect();
  const larguraTela = document.documentElement.clientWidth; // sem a barra de rolagem
  const left = Math.min(Math.max(r.left, MARGEM * 2), larguraTela - c.width - MARGEM * 2);
  let top = r.bottom + 6;
  if (top + c.height > innerHeight - MARGEM && r.top - 6 - c.height >= MARGEM) top = r.top - 6 - c.height; // vira para cima
  top = Math.max(MARGEM, Math.min(top, innerHeight - c.height - MARGEM));
  cartao.style.left = `${Math.max(MARGEM, left)}px`;
  cartao.style.top = `${top}px`;
  cartao.style.bottom = 'auto';
}

// O evento "toggle" não sobe pela página; escutando na fase de captura (true), o documento ouve todos.
document.addEventListener(
  'toggle',
  (e) => {
    const cartao = e.target as HTMLElement;
    if (!cartao.matches?.('[data-termo-cartao]')) return;
    const aberto = (e as ToggleEvent).newState === 'open';
    botaoDoCartao(cartao)?.setAttribute('aria-expanded', String(aberto));
    if (aberto) posicionarCartao(cartao);
  },
  true,
);

// Rolou a página (ou o texto de uma janela): o cartão acompanha a palavra; se ela saiu da tela, o cartão fecha.
let quadroPendente = 0;
const acompanhar = () => {
  cancelAnimationFrame(quadroPendente);
  quadroPendente = requestAnimationFrame(() => {
    for (const cartao of document.querySelectorAll<HTMLElement>('[data-termo-cartao]:popover-open')) {
      const r = botaoDoCartao(cartao)?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > innerHeight) cartao.hidePopover();
      else posicionarCartao(cartao);
    }
  });
};
addEventListener('scroll', acompanhar, { capture: true, passive: true });
addEventListener('resize', acompanhar);

// ---------------------------------------------------------------
// 2. JANELAS "ENTENDA MELHOR": abrem dentro da cena, arrastam pela alça (mouse, toque ou setas), fecham com ✕ ou Esc.
// ---------------------------------------------------------------
type Estado = { x: number; y: number }; // quanto a pessoa arrastou a janela desde que abriu
const deslocamento = new WeakMap<HTMLElement, Estado>(); // o deslocamento PEDIDO (pelo arrasto ou pelas setas)
const aplicado = new WeakMap<HTMLElement, Estado>(); // o deslocamento que está de fato desenhado na tela agora

const partes = (raiz: HTMLElement) => ({
  botao: raiz.querySelector<HTMLButtonElement>('[data-entenda-botao]')!,
  janela: raiz.querySelector<HTMLElement>('[data-janela]')!,
  // a janela fica presa ao "corpo" da cena (figura + legenda); fora de uma <Cena>, ao próprio bloco
  quadro: raiz.closest<HTMLElement>('[data-cena-corpo]') ?? raiz.parentElement!,
});

/** Mantém a janela inteira dentro do quadro da cena (como a legenda do espectrofotômetro). */
function prender(janela: HTMLElement, quadro: HTMLElement) {
  const d = { ...(deslocamento.get(janela) ?? { x: 0, y: 0 }) };
  if (celular.matches) { janela.style.transform = ''; aplicado.delete(janela); return; } // no celular a janela não flutua
  const r = janela.getBoundingClientRect(), q = quadro.getBoundingClientRect();
  // onde a janela estaria sem arrasto: a posição na tela menos o deslocamento que JÁ está desenhado (não o pedido)
  const ja = aplicado.get(janela) ?? { x: 0, y: 0 };
  const baseX = r.left - ja.x, baseY = r.top - ja.y;
  const minX = q.left + MARGEM - baseX, maxX = q.right - MARGEM - r.width - baseX;
  const minY = q.top + MARGEM - baseY, maxY = q.bottom - MARGEM - r.height - baseY;
  d.x = Math.min(Math.max(d.x, Math.min(minX, maxX)), Math.max(minX, maxX));
  d.y = Math.min(Math.max(d.y, Math.min(minY, maxY)), Math.max(minY, maxY));
  deslocamento.set(janela, d);
  aplicado.set(janela, d);
  janela.style.transform = `translate(${d.x}px, ${d.y}px)`;
}

/**
 * Ao abrir, a janela fica logo ABAIXO do botão (que agora mora na linha da legenda, em cima da figura) e cobre a figura,
 * sem cobrir o botão nem a legenda. Se a figura for baixa demais para caber uma janela legível, a cena ganha um respiro
 * embaixo só enquanto a janela está aberta.
 */
function ajustar(botao: HTMLElement, janela: HTMLElement, quadro: HTMLElement) {
  quadro.style.paddingBottom = '';
  janela.style.maxHeight = '';
  janela.style.top = '';
  if (celular.matches) { janela.style.transform = ''; aplicado.delete(janela); return; }
  const topo = botao.getBoundingClientRect().bottom - quadro.getBoundingClientRect().top + MARGEM;
  janela.style.top = `${topo}px`;
  const espaco = () => quadro.getBoundingClientRect().height - topo - MARGEM;
  const falta = ALTURA_MINIMA_JANELA - espaco();
  if (falta > 0) quadro.style.paddingBottom = `${falta}px`;
  janela.style.maxHeight = `${espaco()}px`;
  prender(janela, quadro);
}

function abrir(raiz: HTMLElement) {
  const { botao, janela, quadro } = partes(raiz);
  // só uma janela aberta por cena: fecha a vizinha, se houver
  for (const outra of quadro.querySelectorAll<HTMLElement>('[data-entenda]')) if (outra !== raiz) fechar(outra, false);
  deslocamento.set(janela, { x: 0, y: 0 });
  janela.style.transform = '';
  aplicado.delete(janela);
  janela.hidden = false;
  botao.setAttribute('aria-expanded', 'true');
  raiz.dataset.aberta = '';
  ajustar(botao, janela, quadro);
  janela.focus({ preventScroll: true }); // o leitor de tela anuncia o título da janela
  // se a janela abriu fora da tela (no computador ela fica ABAIXO do botão), rola só o necessário para ela aparecer
  janela.scrollIntoView({ block: 'nearest', behavior: semAnimacao.matches ? 'auto' : 'smooth' });
}

function fechar(raiz: HTMLElement, devolverFoco = true) {
  const { botao, janela, quadro } = partes(raiz);
  if (janela.hidden) return;
  janela.hidden = true;
  botao.setAttribute('aria-expanded', 'false');
  delete raiz.dataset.aberta;
  quadro.style.paddingBottom = '';
  if (devolverFoco) botao.focus(); // o foco volta para onde a pessoa estava
}

document.addEventListener('click', (e) => {
  const alvo = e.target as Element;
  const botao = alvo.closest('[data-entenda-botao]');
  if (botao) {
    const raiz = botao.closest<HTMLElement>('[data-entenda]')!;
    if (partes(raiz).janela.hidden) abrir(raiz); else fechar(raiz);
    return;
  }
  const x = alvo.closest('[data-janela-fechar]');
  if (x) fechar(x.closest<HTMLElement>('[data-entenda]')!);
});

document.addEventListener('keydown', (e) => {
  const alvo = e.target as Element;
  const raiz = alvo.closest?.<HTMLElement>('[data-entenda][data-aberta]');
  if (!raiz) return;
  const { janela, quadro } = partes(raiz);

  if (e.key === 'Escape') {
    // um cartão de <Termo> aberto dentro da janela fecha primeiro (o navegador cuida dele); a janela fica
    if (janela.querySelector('[data-termo-cartao]:popover-open')) return;
    e.preventDefault();
    fechar(raiz);
    return;
  }
  // setas na alça movem a janela (Shift = passos maiores)
  if (alvo.closest('[data-alca]') && !celular.matches) {
    const passo = e.shiftKey ? 48 : 16;
    const mov: Record<string, [number, number]> = { ArrowLeft: [-passo, 0], ArrowRight: [passo, 0], ArrowUp: [0, -passo], ArrowDown: [0, passo] };
    if (!mov[e.key]) return;
    e.preventDefault();
    const d = deslocamento.get(janela) ?? { x: 0, y: 0 };
    deslocamento.set(janela, { x: d.x + mov[e.key][0], y: d.y + mov[e.key][1] });
    prender(janela, quadro);
  }
});

// arrastar pela alça, com mouse, caneta ou dedo (Pointer Events cobrem os três)
let arrasto: { janela: HTMLElement; quadro: HTMLElement; px: number; py: number; x: number; y: number; id: number } | null = null;
document.addEventListener('pointerdown', (e) => {
  const alca = (e.target as Element).closest<HTMLElement>('[data-alca]');
  if (!alca || celular.matches || e.button !== 0) return;
  const { janela, quadro } = partes(alca.closest<HTMLElement>('[data-entenda]')!);
  const d = deslocamento.get(janela) ?? { x: 0, y: 0 };
  arrasto = { janela, quadro, px: e.clientX, py: e.clientY, x: d.x, y: d.y, id: e.pointerId };
  alca.setPointerCapture(e.pointerId);
  janela.dataset.arrastando = '';
  e.preventDefault(); // não seleciona texto enquanto arrasta
});
document.addEventListener('pointermove', (e) => {
  if (!arrasto || e.pointerId !== arrasto.id) return;
  deslocamento.set(arrasto.janela, { x: arrasto.x + e.clientX - arrasto.px, y: arrasto.y + e.clientY - arrasto.py });
  prender(arrasto.janela, arrasto.quadro);
});
const soltar = (e: PointerEvent) => {
  if (!arrasto || e.pointerId !== arrasto.id) return;
  delete arrasto.janela.dataset.arrastando;
  arrasto = null;
};
document.addEventListener('pointerup', soltar);
document.addEventListener('pointercancel', soltar);

// a tela mudou de tamanho (girar o celular, redimensionar): reajusta as janelas abertas
const reajustar = () => {
  for (const raiz of document.querySelectorAll<HTMLElement>('[data-entenda][data-aberta]')) {
    const { botao, janela, quadro } = partes(raiz);
    ajustar(botao, janela, quadro);
  }
};
addEventListener('resize', reajustar);
celular.addEventListener('change', reajustar);
