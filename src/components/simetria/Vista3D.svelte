<script lang="ts">
  // ============================================================
  // Vista3D.svelte — a mesma cena da Vista2D, em 3D com o 3Dmol.js.
  // Este arquivo só é baixado quando o aluno escolhe "3D" (import()
  // dinâmico no OperacoesSimetria), e o 3Dmol (~574 KB) só desce aqui.
  // Tudo é desenhado como formas (esferas, cilindros, planos), não como
  // "modelo" do 3Dmol: assim os átomos podem ANDAR durante a animação
  // sem o 3Dmol recalcular ligações no meio do caminho.
  // ============================================================
  import { onDestroy, onMount } from 'svelte';
  import desenho from '../../data/elementos-desenho.json';
  import type { Vec } from '../../lib/simetria';
  import type { AtomoDesenho, ElementoDesenho } from './tipos';

  interface Props {
    atomos: AtomoDesenho[];
    ligacoes: [number, number][];
    centro: Vec;
    raio: number;
    elementos?: ElementoDesenho[];
    fantasmas?: Vec[];
    aoTocar?: (i: number) => void;
    realce?: number | null;
    /** muda quando troca a molécula: aí reenquadra a câmera */
    chave: string;
    descricao: string;
  }
  let { atomos, ligacoes, centro, raio, elementos = [], fantasmas = [], aoTocar, realce = null, chave, descricao }: Props = $props();

  let caixa: HTMLDivElement;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let visor: any = null;
  let erro = $state('');
  let pronto = $state(false);
  let ultimaChave = '';
  let encolher = 1;
  let vistaInicial: number[] | null = null;
  let observador: MutationObserver | null = null;
  const temaSistema = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  // Cores da marca, lidas dos tokens (acompanham o tema claro/escuro).
  const token = (nome: string) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  // Br ainda não está em elementos-desenho.json: usa o do Cl ([PENDENTE], ver relatório).
  const estilo = (el: string) => desenho.elementos[el as keyof typeof desenho.elementos] ?? desenho.elementos.Cl;
  const xyz = (p: Vec) => ({ x: p[0], y: p[1], z: p[2] });
  const soma = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const esc = (a: Vec, s: number): Vec => [a[0] * s, a[1] * s, a[2] * s];
  const norm = (a: Vec): Vec => esc(a, 1 / Math.hypot(...a));
  const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  onMount(async () => {
    try {
      const biblioteca3D = await import('3dmol');
      visor = biblioteca3D.createViewer(caixa, { backgroundAlpha: 0, antialias: true });
      pronto = true;
      desenhar();
      observador = new MutationObserver(desenhar);
      observador.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
      temaSistema?.addEventListener('change', desenhar);
    } catch {
      erro = 'Não foi possível carregar o 3D neste aparelho. Use a versão leve (2D).';
    }
  });
  onDestroy(() => {
    observador?.disconnect();
    temaSistema?.removeEventListener('change', desenhar);
    visor?.clear();
  });

  // Redesenha sempre que as posições ou os elementos mudam (a animação muda as posições a cada quadro).
  $effect(() => {
    // lê as props para o Svelte saber quando repetir
    void [atomos, ligacoes, elementos, fantasmas, realce, chave];
    if (pronto) desenhar();
  });

  function desenhar() {
    if (!visor) return;
    visor.removeAllShapes();
    visor.removeAllLabels();
    const corTexto = token('--texto');
    const corSec = token('--texto-secundario');
    const corDestaque = token('--destaque-texto');
    const corPlano = token('--destaque-texto');
    // ligações
    for (const [i, j] of ligacoes) {
      visor.addCylinder({ start: xyz(atomos[i].pos), end: xyz(atomos[j].pos), radius: 0.07, color: corSec, fromCap: 1, toCap: 1 });
    }
    // Encolhe as esferas quando as ligações são mais curtas que a soma dos raios covalentes
    // (o [B12H12]²⁻ do JSON está em escala ilustrativa): assim os átomos não se engolem.
    // (calculado só ao trocar de molécula: na animação as distâncias mudam e as esferas não podem "pulsar")
    const novaMolecula = chave !== ultimaChave;
    if (novaMolecula) encolher = Math.min(
      1,
      ...ligacoes.map(([i, j]) => Math.hypot(...(atomos[i].pos.map((v, k) => v - atomos[j].pos[k]) as Vec)) / ((estilo(atomos[i].el).raio_pm + estilo(atomos[j].el).raio_pm) / 100)),
    );
    // átomos (esfera = 0,45 × raio covalente; tocáveis para a previsão)
    atomos.forEach((a, i) => {
      const s = { ...estilo(a.el), raio_pm: estilo(a.el).raio_pm * encolher };
      visor.addSphere({
        center: xyz(a.pos),
        radius: (s.raio_pm / 100) * 0.45,
        color: token(s.cor === '--superficie' ? '--borda' : s.cor),
        clickable: !!aoTocar,
        callback: aoTocar ? () => aoTocar?.(i) : undefined,
      });
      if (realce === i) visor.addSphere({ center: xyz(a.pos), radius: (s.raio_pm / 100) * 0.45 + 0.08, color: corDestaque, opacity: 0.35 });
      if (a.rotulo)
        visor.addLabel(a.rotulo, {
          position: xyz(a.pos),
          fontSize: 13,
          fontColor: corTexto,
          backgroundColor: token('--superficie'),
          backgroundOpacity: 0.85,
          borderThickness: 0,
          inFront: true,
          alignment: 'bottomLeft',
        });
    });
    // lugares de partida
    for (const f of fantasmas) visor.addSphere({ center: xyz(f), radius: 0.12, color: corSec, opacity: 0.5 });
    // elementos de simetria
    for (const e of elementos) {
      const cor = e.destaque ? corDestaque : corSec;
      if ((e.op.tipo === 'Cn' || e.op.tipo === 'Sn') && e.op.eixo) {
        const u = norm(e.op.eixo);
        const a = soma(centro, esc(u, raio * 1.35));
        const b = soma(centro, esc(u, -raio * 1.35));
        visor.addCylinder({ start: xyz(a), end: xyz(b), radius: e.destaque ? 0.03 : 0.015, color: cor, dashed: true, dashLength: 0.18, gapLength: 0.12 });
        if (e.destaque) visor.addLabel(e.nome, { position: xyz(a), fontSize: 14, fontColor: corDestaque, backgroundOpacity: 0, inFront: true });
      }
      if ((e.op.tipo === 'sigma' && e.op.normal) || (e.op.tipo === 'Sn' && e.op.eixo)) {
        const n = norm((e.op.normal ?? e.op.eixo)!);
        const aux: Vec = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
        const u = norm(cross(n, aux));
        const v = norm(cross(n, u));
        const R = raio * 1.2;
        const cantos = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([p, q]) => xyz(soma(centro, soma(esc(u, p * R), esc(v, q * R)))));
        visor.addCustom({
          vertexArr: cantos,
          normalArr: cantos.map(() => xyz(n)),
          faceArr: [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2], // as duas faces (vista de qualquer lado)
          color: corPlano,
          opacity: e.destaque ? 0.4 : 0.15,
        });
        if (e.destaque && e.op.tipo === 'sigma') visor.addLabel(e.nome, { position: cantos[0], fontSize: 14, fontColor: corDestaque, backgroundOpacity: 0, inFront: true });
      }
      if (e.op.tipo === 'i') visor.addSphere({ center: xyz(centro), radius: 0.09, color: cor });
    }
    if (novaMolecula) {
      ultimaChave = chave;
      visor.resize();
      // um "modelo" invisível com os átomos de partida só para o 3Dmol enquadrar a câmera
      visor.removeAllModels();
      visor.addModel(`${atomos.length}\n\n` + atomos.map((a) => `${a.el} ${a.pos[0]} ${a.pos[1]} ${a.pos[2]}`).join('\n'), 'xyz');
      visor.setStyle({}, {});
      visor.setView([0, 0, 0, 0, 0, 0, 0, 1]); // vista neutra antes de girar
      visor.zoomTo();
      visor.rotate(-90, 'x'); // o eixo z dos dados (eixo principal) fica na vertical da tela
      visor.rotate(25, 'z');
      // distância da câmera proporcional ao tamanho da cena (o zoomTo do 3Dmol deixa as
      // moléculas pequenas minúsculas). No 3Dmol 2.5, o 4º número da vista é 150 − distância.
      const vista = visor.getView();
      vista[3] = 150 - 12 * Math.max(raio, 0.6);
      visor.setView(vista);
      vistaInicial = visor.getView();
    }
    visor.render();
  }

  // Alternativa de teclado ao arraste: girar 15° de cada vez.
  const girar = (eixo: 'x' | 'y', g: number) => {
    visor?.rotate(g, eixo);
    visor?.render();
  };
  const reiniciar = () => {
    if (visor && vistaInicial) {
      visor.setView(vistaInicial);
      visor.render();
    }
  };
</script>

<div class="vista3d">
  <div class="caixa" bind:this={caixa} role="img" aria-label={descricao}></div>
  {#if erro}
    <p class="legenda" role="status">{erro}</p>
  {:else if !pronto}
    <p class="legenda" role="status">Carregando o 3D…</p>
  {:else}
    <div class="controles" role="group" aria-label="Girar a vista 3D">
      <button type="button" class="botao botao-secundario" onclick={() => girar('y', -15)} aria-label="Girar para a esquerda">←</button>
      <button type="button" class="botao botao-secundario" onclick={() => girar('y', 15)} aria-label="Girar para a direita">→</button>
      <button type="button" class="botao botao-secundario" onclick={() => girar('x', -15)} aria-label="Girar para cima">↑</button>
      <button type="button" class="botao botao-secundario" onclick={() => girar('x', 15)} aria-label="Girar para baixo">↓</button>
      <button type="button" class="botao botao-secundario" onclick={reiniciar}>Vista inicial</button>
    </div>
  {/if}
</div>

<style>
  .vista3d {
    display: grid;
    gap: var(--espaco-2);
  }
  .caixa {
    position: relative;
    width: 100%;
    aspect-ratio: 320 / 280;
    max-height: 420px;
    touch-action: none;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .controles .botao {
    min-width: var(--altura-toque);
    padding-inline: var(--espaco-3);
  }
</style>
