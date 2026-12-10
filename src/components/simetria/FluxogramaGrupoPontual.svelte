<script lang="ts">
  import { formulaUnicode } from '../../lib/formula-unicode';
  // ============================================================
  // FluxogramaGrupoPontual.svelte — o aluno classifica a molécula
  // respondendo às perguntas do fluxograma do livro (Miessler, Fischer
  // e Tarr, 5ª ed., Fig. 4.7, p. 81), que está em src/data/simetria.json.
  // Cada resposta é conferida com o MODELO (src/lib/simetria.ts), que
  // achou os elementos por busca numérica. Errou? A figura mostra o
  // elemento que a pergunta procura e o motivo; o aluno tenta de novo.
  // Dois modos para comparar: "painel" (o fluxograma inteiro à vista)
  // e "passo a passo" (uma pergunta por vez, bom no celular).
  // ============================================================
  import desenho from '../../data/elementos-desenho.json';
  import {
    FLUXOGRAMA,
    MOLECULAS,
    centro as centroDe,
    classificar,
    elementosDeSimetria,
    grupoDaFolha,
    ligacoesPorDistancia,
    molecula as buscar,
    noDoFluxograma,
    nomeDoElemento,
    type Vec,
  } from '../../lib/simetria';
  import { untrack } from 'svelte';
  import Vista2D from './Vista2D.svelte';
  import EscolhaMolecula from './EscolhaMolecula.svelte';
  import { ESCOLHER_MOLECULA, pedidoEhParaMim, type PedidoDeMolecula } from './eventos';
  import { melhorVista } from './vista';
  import type { ElementoDesenho } from './tipos';

  interface Props {
    /** id da molécula em src/data/simetria.json (ex.: "NH3") */
    molecula: string;
    /** descrição em texto do recurso (obrigatória, para leitor de tela) */
    descricao: string;
  }
  let { molecula: inicial, descricao }: Props = $props();

  const subscrito = (f: string) => f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
  // svelte-ignore state_referenced_locally
  let molId = $state(buscar(inicial) ? inicial : 'NH3');
  const mol = $derived(buscar(molId)!);
  const c0 = $derived(centroDe(mol));
  const raioCena = $derived(Math.max(...mol.atomos.map((a) => Math.hypot(a.x - c0[0], a.y - c0[1], a.z - c0[2]))));
  const raioEl = (el: string) => (desenho.elementos[el as keyof typeof desenho.elementos] ?? desenho.elementos.Cl).raio_pm / 100;
  const ligacoes = $derived(ligacoesPorDistancia(mol, raioEl));

  // A resposta certa de cada pergunta, calculada pelo modelo.
  const certo = $derived(classificar(mol));
  const elementos = $derived(elementosDeSimetria(mol).map((op) => ({ op, nome: nomeDoElemento(mol, op) })));

  // ---------- estado do aluno ----------
  let passos = $state<{ no: string; resposta: boolean | number; errosAntes: number }[]>([]);
  let atual = $state<string>(FLUXOGRAMA.inicio);
  let erros = $state(0); // erros na pergunta atual
  let errosTotal = $state(0);
  let aviso = $state<string | null>(null);
  let dica = $state(false);
  let az = $state(25);
  let inc = $state(20);

  function recomecar() {
    passos = [];
    atual = FLUXOGRAMA.inicio;
    erros = 0;
    errosTotal = 0;
    aviso = null;
    dica = false;
  }
  $effect(() => {
    void molId;
    untrack(() => {
      recomecar();
      ({ az, inc } = melhorVista(buscar(molId)!.atomos.map((a) => [a.x, a.y, a.z] as Vec)));
    });
  });

  const respostaCerta = (no: string) => certo.respostas.find((r) => r.no === no);
  const fim = $derived(!noDoFluxograma(atual));
  const nPrincipal = $derived(certo.eixoPrincipal?.cn ?? 1);

  function responder(r: boolean | number) {
    const c = respostaCerta(atual);
    if (!c) return;
    if (c.resposta === r) {
      passos = [...passos, { no: atual, resposta: r, errosAntes: erros }];
      const no = noDoFluxograma(atual)!;
      atual = (r === false ? no.nao : no.sim) ?? '';
      erros = 0;
      aviso = null;
      dica = false;
    } else {
      erros++;
      errosTotal++;
      dica = true; // a figura passa a mostrar o que a pergunta procura
      const certa = typeof c.resposta === 'number' ? `C${c.resposta}` : c.resposta ? 'sim' : 'não';
      aviso = `Ainda não: a resposta é ${certa}. ${c.motivo.replace(/^(Sim|Não): /, '').replace(/^./, (x) => x.toUpperCase())} Veja na figura o que a pergunta procura.`;
    }
  }

  // ---------- o grupo no fim ----------
  const folha = $derived(fim ? atual : null);
  const grupo = $derived(folha ? grupoDaFolha(folha, nPrincipal) : null);

  // ---------- o que a figura realça em cada pergunta ----------
  const paralelo = (a: Vec, b: Vec) => Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b)) > 0.999;
  function procurados(no: string): ElementoDesenho[] {
    const p = certo.eixoPrincipal?.eixo;
    const ehPrincipal = (e: { op: { tipo: string; eixo?: Vec } }) => !!p && e.op.tipo === 'Cn' && !!e.op.eixo && paralelo(e.op.eixo, p);
    const sel = (f: (e: (typeof elementos)[number]) => boolean) => elementos.filter(f);
    let lista: typeof elementos;
    switch (no) {
      case 'baixa':
      case 'baixa_E':
      case 'baixa_plano':
        lista = sel((e) => e.op.tipo !== 'E');
        break;
      case 'alta':
      case 'alta_linear':
      case 'alta_c5':
      case 'alta_c4':
        lista = sel((e) => e.op.tipo === 'Cn' && (e.op.n ?? 0) >= 3);
        break;
      case 'alta_linear_i':
        lista = sel((e) => e.op.tipo === 'i');
        break;
      case 'principal':
        lista = sel(ehPrincipal);
        break;
      case 'c2perp':
        lista = sel((e) => ehPrincipal(e) || e.nome === 'C2′' || e.nome === 'C2″');
        break;
      case 'sh_D':
      case 'sh_C':
        lista = sel((e) => ehPrincipal(e) || e.nome === 'σh');
        break;
      case 'sd_D':
      case 'sv_C':
        lista = sel((e) => ehPrincipal(e) || e.nome === 'σv' || e.nome === 'σd');
        break;
      case 's2n':
        lista = sel((e) => ehPrincipal(e) || (e.op.tipo === 'Sn' && !!p && paralelo(e.op.eixo!, p)));
        break;
      default:
        lista = [];
    }
    return lista.map((e) => ({ ...e, destaque: true }));
  }
  const realcados = $derived(dica && !fim ? procurados(atual) : []);

  // ---------- textos ----------
  const ehIdentificar = (id: string) => noDoFluxograma(id)?.tipo === 'identificar';
  const textoResposta = (r: boolean | number) => (typeof r === 'number' ? `C${r}` : r ? 'Sim' : 'Não');
  const paginaTabela = (t: { fonte: string }) => t.fonte.match(/p\. \d+/)?.[0] ?? '';
  const paginaMol = $derived(mol.grupo_no_livro.replace(/^.*\(Pearson, 2014\), /, '').replace(/ \(.*\)$/, ''));

  // ---------- o desenho do fluxograma (SVG) ----------
  // A figura do livro (Fig. 4.7) tem 9 perguntas e os grupos no fim. As perguntas de "complemento" (grupos de simetria baixa e
  // alta, Tab. 4.2–4.3) viram DUAS caixas ("C1·Cs·Ci" e "Td·Oh·Ih·C∞v·D∞h"): a pergunta aparece na barra, a caixa acende.
  const BAIXA = ['C1', 'Cs', 'Ci'];
  const ALTA = ['Td', 'Oh', 'Ih', 'C∞v', 'D∞h'];
  /** Qual caixa do desenho representa este nó ou este grupo final. */
  const forma = (id: string) => {
    if (id === 'baixa_E' || id === 'baixa_plano' || BAIXA.includes(id)) return 'T_baixa';
    if (id.startsWith('alta_') || ALTA.includes(id)) return 'T_alta';
    return id;
  };
  type Tipo = 'losango' | 'retangulo' | 'caixa' | 'folha';
  // x, y do centro; meia-largura e meia-altura de cada tipo
  const MEIA: Record<Tipo, [number, number]> = { losango: [58, 29], retangulo: [46, 22], caixa: [56, 20], folha: [26, 13] };
  const FORMAS: Record<string, { x: number; y: number; tipo: Tipo; rotulo: string[] }> = {
    baixa: { x: 66, y: 50, tipo: 'losango', rotulo: ['simetria', 'muito baixa?'] },
    alta: { x: 216, y: 50, tipo: 'losango', rotulo: ['simetria', 'muito alta?'] },
    principal: { x: 366, y: 50, tipo: 'retangulo', rotulo: ['eixo principal', 'Cn (maior n)'] },
    c2perp: { x: 516, y: 50, tipo: 'losango', rotulo: ['n eixos C₂', '⟂ a Cn?'] },
    sh_D: { x: 666, y: 50, tipo: 'losango', rotulo: ['plano σh?'] },
    sd_D: { x: 816, y: 50, tipo: 'losango', rotulo: ['planos σd?'] },
    sh_C: { x: 516, y: 190, tipo: 'losango', rotulo: ['plano σh?'] },
    sv_C: { x: 666, y: 190, tipo: 'losango', rotulo: ['planos σv?'] },
    s2n: { x: 816, y: 190, tipo: 'losango', rotulo: ['eixo S₂ₙ', 'colinear?'] },
    T_baixa: { x: 66, y: 140, tipo: 'caixa', rotulo: ['C1 · Cs · Ci'] },
    T_alta: { x: 216, y: 140, tipo: 'caixa', rotulo: ['Td · Oh · Ih', 'C∞v · D∞h'] },
    Dnh: { x: 666, y: 118, tipo: 'folha', rotulo: ['Dnh'] },
    Dnd: { x: 816, y: 118, tipo: 'folha', rotulo: ['Dnd'] },
    Dn: { x: 925, y: 50, tipo: 'folha', rotulo: ['Dn'] },
    Cnh: { x: 516, y: 285, tipo: 'folha', rotulo: ['Cnh'] },
    Cnv: { x: 666, y: 285, tipo: 'folha', rotulo: ['Cnv'] },
    S2n: { x: 816, y: 285, tipo: 'folha', rotulo: ['S2n'] },
    Cn: { x: 925, y: 190, tipo: 'folha', rotulo: ['Cn'] },
  };
  const NOS_DESENHADOS = ['baixa', 'alta', 'principal', 'c2perp', 'sh_D', 'sd_D', 'sh_C', 'sv_C', 's2n'];
  // setas: saem dos dados (sim/não de cada pergunta), nada digitado à mão
  const setas = NOS_DESENHADOS.flatMap((id) => {
    const no = noDoFluxograma(id)!;
    const alvos: { para: string; rot: string }[] = [{ para: forma(no.sim ?? ''), rot: ehIdentificar(id) ? '' : 'sim' }];
    if (no.nao) alvos.push({ para: forma(no.nao), rot: 'não' });
    return alvos.map((a) => {
      const A = FORMAS[id];
      const B = FORMAS[a.para];
      const [ah, av] = MEIA[A.tipo];
      const [bh, bv] = MEIA[B.tipo];
      const horizontal = Math.abs(B.x - A.x) > Math.abs(B.y - A.y);
      const sx = Math.sign(B.x - A.x);
      const sy = Math.sign(B.y - A.y);
      const x1 = horizontal ? A.x + sx * ah : A.x;
      const y1 = horizontal ? A.y : A.y + sy * av;
      const x2 = horizontal ? B.x - sx * bh : B.x;
      const y2 = horizontal ? B.y : B.y - sy * bv;
      return { de: id, para: a.para, rot: a.rot, x1, y1, x2, y2, lx: horizontal ? (x1 + x2) / 2 : x1 + 12, ly: horizontal ? y1 - 5 : (y1 + y2) / 2 + 4 };
    });
  });
  const percorrida = (de: string, para: string) =>
    passos.some((p) => {
      const no = noDoFluxograma(p.no)!;
      const dest = p.resposta === false ? no.nao : no.sim;
      return forma(p.no) === de && forma(dest ?? '') === para;
    });
  const formaAtual = $derived(fim ? null : forma(atual));
  const estadoForma = (id: string) => {
    if (id === formaAtual) return 'atual';
    if (fim && folha && forma(folha) === id) return 'chegou';
    if (passos.some((p) => forma(p.no) === id)) return 'feito';
    return 'outro';
  };
  /** O que está escrito na forma: a resposta já dada (C3) ou, na folha, o grupo de verdade (D3h no lugar de Dnh). */
  const rotuloDaForma = (id: string): string[] => {
    const f = FORMAS[id];
    if (estadoForma(id) === 'chegou' && grupo) return [grupo];
    if (id === 'principal') {
      const dado = passos.find((p) => p.no === 'principal');
      if (dado) return ['eixo principal', textoResposta(dado.resposta)];
    }
    return f.rotulo;
  };
  const uid = $props.id();

  let raiz: HTMLElement | undefined = $state();
  // A ficha da galeria pode pedir uma molécula ("ver as operações do XeF₄"): ouvimos o recado na janela.
  $effect(() => {
    const ouvir = (e: Event) => {
      const pedido = (e as CustomEvent<PedidoDeMolecula>).detail;
      if (pedido.alvo === 'fluxograma' && pedidoEhParaMim(pedido, raiz) && buscar(pedido.molecula)) molId = pedido.molecula;
    };
    window.addEventListener(ESCOLHER_MOLECULA, ouvir);
    return () => window.removeEventListener(ESCOLHER_MOLECULA, ouvir);
  });
</script>

<section bind:this={raiz} class="fluxograma cartao" aria-labelledby={`${uid}-t`}>
  <header class="topo">
    <h3 id={`${uid}-t`}>Qual é o grupo de ponto?</h3>
    <EscolhaMolecula bind:valor={molId} rotulo="Molécula do fluxograma" />
  </header>
  <p class="so-leitor">{descricao}</p>

  <div class="alto">
    <div class="molecula">
      <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
      <div
        class="quadro"
        tabindex="0"
        role="group"
        aria-label="Figura da molécula. Use as setas para girar."
        onkeydown={(e) => {
          const k: Record<string, () => void> = { ArrowLeft: () => (az -= 15), ArrowRight: () => (az += 15), ArrowUp: () => (inc = Math.min(85, inc + 15)), ArrowDown: () => (inc = Math.max(-85, inc - 15)) };
          if (k[e.key]) {
            e.preventDefault();
            k[e.key]();
          }
        }}
      >
        <Vista2D
          atomos={mol.atomos.map((a) => ({ el: a.el, pos: [a.x, a.y, a.z] as Vec }))}
          {ligacoes}
          centro={c0}
          raio={raioCena}
          {az}
          {inc}
          elementos={realcados}
          pequeno
          descricao={`${formulaUnicode(mol.formula ?? mol.id)}, ${mol.nome}${realcados.length ? `; realçados: ${realcados.map((e) => e.nome).join(', ')}` : ''}`}
        />
      </div>
      <div class="controles" role="group" aria-label="Girar a figura">
        <button type="button" class="botao botao-secundario" onclick={() => (az -= 15)} aria-label="Girar para a esquerda">←</button>
        <button type="button" class="botao botao-secundario" onclick={() => (az += 15)} aria-label="Girar para a direita">→</button>
        <button type="button" class="botao botao-secundario" onclick={() => (inc = Math.min(85, inc + 15))} aria-label="Olhar mais de cima">↑</button>
        <button type="button" class="botao botao-secundario" onclick={() => (inc = Math.max(-85, inc - 15))} aria-label="Olhar mais de baixo">↓</button>
        <button type="button" class="opcao" aria-pressed={dica} disabled={fim} onclick={() => (dica = !dica)}>Mostrar o que procuro</button>
      </div>
    </div>

    <!-- A barra de pergunta tem altura fixa: o que muda é o conteúdo, os botões não saem do lugar -->
    <div class="barra" aria-live="polite">
      {#if fim && grupo}
        <p class="rotulo">Grupo de ponto</p>
        <p class="grupo mono">{grupo}</p>
        <p class="resumo">
          {grupo === certo.grupo ? 'Confere com o modelo' : 'Diferente do modelo: avise-nos'}{grupo === mol.grupo ? ` e com o livro (${paginaMol})` : ''}.
          {errosTotal === 0 ? 'Sem erros.' : `Erros no caminho: ${errosTotal}.`}
        </p>
        <div class="respostas">
          <button type="button" class="botao botao-principal" onclick={recomecar}>Classificar de novo</button>
        </div>
      {:else}
        {@const no = noDoFluxograma(atual)!}
        <p class="rotulo">Pergunta {passos.length + 1}{no.complemento ? ' · detalhe das Tab. 4.2–4.3' : ''}</p>
        <p class="pergunta">{no.pergunta.replace(/\(Cn, o eixo principal\)/, '(o eixo principal)')}</p>
        <div class="respostas" role="group" aria-label={ehIdentificar(atual) ? 'Ordem do eixo principal' : 'Responda sim ou não'}>
          {#if ehIdentificar(atual)}
            {#each [2, 3, 4, 5, 6] as n}
              <button type="button" class="botao botao-secundario" onclick={() => responder(n)}>C{subscrito(String(n))}</button>
            {/each}
          {:else}
            <button type="button" class="botao botao-secundario" onclick={() => responder(true)}>Sim</button>
            <button type="button" class="botao botao-secundario" onclick={() => responder(false)}>Não</button>
          {/if}
        </div>
        {#if aviso}<p class="msg erro">{aviso}</p>{/if}
      {/if}
    </div>
  </div>

  <!-- O FLUXOGRAMA: nós, setas, decisões sim/não; o caminho percorrido fica em destaque -->
  <div class="rolagem" tabindex="0" role="group" aria-label="Fluxograma dos grupos de ponto (role para o lado, se precisar)">
    <svg viewBox="0 0 960 310" class="desenho" role="img" aria-label="Fluxograma: perguntas em losangos, resposta sim ou não nas setas, grupos de ponto no fim. O caminho já respondido está destacado.">
      <defs>
        <marker id={`${uid}-a`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="ponta" /></marker>
        <marker id={`${uid}-b`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" class="ponta feita" /></marker>
      </defs>
      {#each setas as s}
        {@const feita = percorrida(s.de, s.para)}
        <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} class="seta" class:feita marker-end={`url(#${uid}-${feita ? 'b' : 'a'})`} />
        {#if s.rot}<text x={s.lx} y={s.ly} class="rot-seta" class:feita text-anchor="middle">{s.rot}</text>{/if}
      {/each}
      {#each Object.entries(FORMAS) as [id, f]}
        {@const est = estadoForma(id)}
        {@const [mh, mv] = MEIA[f.tipo]}
        {@const linhas = rotuloDaForma(id)}
        <g class={`no ${est} ${f.tipo}`}>
          {#if f.tipo === 'losango'}
            <polygon points={`${f.x},${f.y - mv} ${f.x + mh},${f.y} ${f.x},${f.y + mv} ${f.x - mh},${f.y}`} />
          {:else}
            <rect x={f.x - mh} y={f.y - mv} width={mh * 2} height={mv * 2} rx={f.tipo === 'folha' ? 13 : 6} />
          {/if}
          {#each linhas as l, k}
            <text x={f.x} y={f.y + (k - (linhas.length - 1) / 2) * 13 + 4} text-anchor="middle">{formulaUnicode(l)}</text>
          {/each}
        </g>
      {/each}
    </svg>
  </div>
  <p class="legenda fonte">Perguntas: Miessler, Fischer e Tarr, 5ª ed., Fig. 4.7, p. 81 (grupos de simetria baixa e alta: Tab. 4.2–4.3, p. 82–83).</p>
</section>

<style>
  .fluxograma {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-3);
  }
  .topo h3 {
    margin: 0;
  }
  .alto {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  @media (min-width: 720px) {
    .alto {
      grid-template-columns: 15rem minmax(0, 1fr);
      align-items: start;
    }
  }
  .molecula {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .quadro {
    border-radius: var(--raio-sm);
    background: var(--fundo);
    max-width: 15rem;
  }
  .controles,
  .respostas {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .controles .botao {
    min-width: var(--altura-toque);
    padding-inline: var(--espaco-3);
  }
  .opcao {
    min-height: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
    cursor: pointer;
  }
  .opcao[aria-pressed='true'] {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    border-color: var(--destaque-texto);
  }
  .barra {
    display: grid;
    align-content: start;
    gap: var(--espaco-2);
    min-height: 13rem; /* altura fixa: os botões não mudam de lugar entre perguntas */
    padding: var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--destaque-suave);
  }
  .barra p {
    margin: 0;
  }
  .pergunta {
    color: var(--texto);
  }
  .grupo {
    font-size: var(--tamanho-h2);
    line-height: var(--linha-h2);
    color: var(--destaque-texto);
  }
  .msg.erro {
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--erro-suave);
    color: var(--erro);
  }
  .rolagem {
    overflow-x: auto;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
  }
  .rolagem:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .desenho {
    display: block;
    width: 100%;
    min-width: 640px;
    height: auto;
    font-size: 12px;
  }
  .seta {
    stroke: var(--borda);
    stroke-width: 1.5;
  }
  .seta.feita {
    stroke: var(--destaque-texto);
    stroke-width: 3;
  }
  .ponta {
    fill: var(--texto-secundario);
  }
  .ponta.feita {
    fill: var(--destaque-texto);
  }
  .rot-seta {
    font-size: 11px;
    fill: var(--texto-secundario);
  }
  .rot-seta.feita {
    fill: var(--destaque-texto);
    font-weight: 700;
  }
  .no polygon,
  .no rect {
    fill: var(--superficie);
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .no text {
    fill: var(--texto);
  }
  .no.outro {
    opacity: 0.75;
  }
  .no.feito polygon,
  .no.feito rect {
    stroke: var(--destaque-texto);
    stroke-width: 2.5;
  }
  .no.atual polygon,
  .no.atual rect {
    fill: var(--destaque-suave);
    stroke: var(--destaque-texto);
    stroke-width: 3.5;
  }
  .no.chegou polygon,
  .no.chegou rect {
    fill: var(--destaque-texto);
    stroke: var(--destaque-texto);
  }
  .no.chegou text {
    fill: var(--superficie);
    font-weight: 700;
  }
  .fonte {
    margin: 0;
  }
</style>
