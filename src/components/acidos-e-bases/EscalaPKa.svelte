<script lang="ts">
  // ============================================================
  // EscalaPKa.svelte — a régua de acidez do módulo 5, em cinco "focos" (um por cena do MDX).
  //   foco="par"          pares ácido–base conjugados (HF/F⁻, NH₄⁺/NH₃, H₃O⁺/H₂O): perder H⁺ dá a base conjugada;
  //   foco="pka"          todos os ácidos com pKa em água num eixo, cor em espectro (mais forte = mais escuro);
  //   foco="nivelamento"  o mesmo eixo + botão "Dissolver na água" (os mais fortes que H₃O⁺ colapsam em H₃O⁺)
  //                       e a troca para ácido acético glacial, que DIFERENCIA a ordem (Miessler, p. 171);
  //   foco="solventes"    janela de cada solvente (0 a pKíon, cada um NA SUA escala; nunca compare números entre barras);
  //   foco="tendencias"   hidretos, oxiácidos do cloro e aqua-íons, cada painel no seu eixo.
  // Os números vêm do JSON (com fonte) e a classificação do modelo (src/lib/acidos-e-bases.ts); aqui só se desenha.
  // Tocar num item abre um cartão COLADO a ele (CartaoItem). Teclado: Tab entra, ↑ ↓ trocam de linha, Enter abre, Esc fecha.
  //
  // Props:
  //   descricao  (obrigatório) frase para leitor de tela
  //   foco       um dos cinco acima (padrão 'pka')
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import EspectroLegenda from '../visuais/EspectroLegenda.svelte';
  import PontosPKa, { type LinhaPontos } from './PontosPKa.svelte';
  import '../estrutura-atomica/escala.css';
  import {
    ACIDOS_PKA,
    ORDEM_EM_ACETICO,
    SOLVENTES,
    especie,
    janelaDoSolvente,
    nivelamentoEmAgua,
    pKaEmAgua,
    solvente,
    type AcidoPKa,
  } from '../../lib/acidos-e-bases';
  import { celulasDeEscala, formatar, legendaDaEscala, variaveisDaEscala } from '../../lib/estrutura-atomica';
  import dados from '../../data/acidos-e-bases.json';

  type Foco = 'par' | 'pka' | 'nivelamento' | 'solventes' | 'tendencias';
  interface Props {
    descricao: string;
    foco?: Foco;
  }
  let { descricao, foco = 'pka' }: Props = $props();

  // ---------- o cartão (uma ficha só, trocada a cada toque) ----------
  interface Ficha {
    titulo: string;
    linhas: string[];
    fonte?: string;
    aviso?: string;
  }
  let ficha = $state<Ficha>({ titulo: '', linhas: [] });
  let cartao: CartaoItem;
  const mostrar = (f: Ficha, el: HTMLElement) => {
    ficha = f;
    cartao.abrir(el);
  };

  const num = (v: number, casas = 2) => formatar(v, casas);
  /** "7,05" sem zeros a mais: mostra o número como o livro (até 3 casas, sem zero final) */
  const curto = (v: number) => String(v).replace('.', ',');

  // fórmulas de quem não tem o campo `formula` no JSON (HCl e HNO₃ estão pendentes)
  const FORMULA_FALTANTE: Record<string, string> = { HCl: 'HCl', HNO3: 'HNO₃' };
  const formulaDe = (a: AcidoPKa) => a.formula ?? FORMULA_FALTANTE[a.id] ?? a.id;

  // ---------- cor: mais forte (pKa menor) = mais escuro. A escala é sequencial sobre −pKa. ----------
  function cores(xs: (number | null)[]) {
    const cel = celulasDeEscala(xs.map((x) => (x === null ? null : -x)), 'sequencial');
    return cel.map((c) => c.fundo);
  }
  /** Legenda em espectro: a esquerda é o pKa MENOR (ácido forte, cor forte). */
  function faixasLegenda(xs: number[]) {
    return legendaDaEscala(xs.map((x) => -x))
      .reverse()
      .map((f) => ({ de: -f.ate, ate: -f.de, fundo: f.fundo }));
  }

  // ====================== foco "par" ======================
  const PARES = [
    { acido: 'H₃O⁺', base: 'H₂O', baseId: 'H2O', pKa: 0, nota: 'pKa = 0 por convenção da escala em água: H₃O⁺ é o ácido do próprio solvente.' },
    { acido: 'HF', base: 'F⁻', baseId: 'F-', pKa: pKaEmAgua('HF'), nota: 'CRC Handbook, p. 8-44, 25 °C.' },
    { acido: 'NH₄⁺', base: 'NH₃', baseId: 'NH3', pKa: pKaEmAgua('NH4+'), nota: 'CRC Handbook, p. 8-44, 25 °C (confere com Miessler, p. 174).' },
  ];

  // ====================== focos "pka" e "nivelamento" ======================
  const comNumero = ACIDOS_PKA.filter((a) => typeof a.pKa === 'number').sort((a, b) => (a.pKa as number) - (b.pKa as number));
  const semNumero = ACIDOS_PKA.filter((a) => typeof a.pKa !== 'number');

  let solventeAtivo = $state<'H2O' | 'CH3COOH'>('H2O');
  let dissolvido = $state(false);

  /** O que o aluno vê em cada linha do eixo de água. */
  const linhasAgua = $derived.by((): LinhaPontos[] => {
    const nivelados = comNumero.filter((a) => nivelamentoEmAgua(a.id)?.estado === 'nivelado');
    const colapsar = foco === 'nivelamento' && dissolvido;
    const base = colapsar ? comNumero.filter((a) => !nivelados.includes(a)) : comNumero;
    const xs: (number | null)[] = [...base.map((a) => a.pKa as number), ...(colapsar ? [0] : [])];
    const fundos = cores(xs);
    const linhas: LinhaPontos[] = base.map((a, k) => ({
      id: a.id,
      rotulo: formulaDe(a),
      x: a.pKa as number,
      valorTexto: curto(a.pKa as number),
      fundo: fundos[k],
      nivelada: nivelamentoEmAgua(a.id)?.estado === 'nivelado',
    }));
    if (colapsar) {
      const nomes = [...nivelados, ...semNumero.filter((s) => nivelamentoEmAgua(s.id)?.estado === 'nivelado')].map(formulaDe).join(', ');
      linhas.unshift({ id: 'H3O+', rotulo: 'H₃O⁺', x: 0, valorTexto: 'todos viram H₃O⁺', fundo: fundos[fundos.length - 1], nivelada: true, nota: nomes });
    }
    if (!colapsar) {
      for (const a of semNumero) {
        const niv = nivelamentoEmAgua(a.id)?.estado === 'nivelado';
        linhas.push({ id: a.id, rotulo: formulaDe(a), x: null, valorTexto: a.limite === '<0' ? 'só se sabe que é < 0' : 'valor pendente na fonte', nivelada: niv });
      }
    } else {
      for (const a of semNumero.filter((s) => nivelamentoEmAgua(s.id)?.estado !== 'nivelado')) {
        linhas.push({ id: a.id, rotulo: formulaDe(a), x: null, valorTexto: 'valor pendente na fonte' });
      }
    }
    return linhas;
  });
  /** parte 0 = primeira metade, 1 = segunda */
  const metade = (ls: LinhaPontos[], i: number) => {
    const corte = Math.ceil(ls.length / 2);
    return i === 0 ? ls.slice(0, corte) : ls.slice(corte);
  };
  const faixas = $derived(faixasLegenda(comNumero.map((a) => a.pKa as number)));

  function fichaDeAcido(id: string): Ficha {
    if (id === 'H3O+') {
      const lista = linhasAgua.find((l) => l.id === 'H3O+')?.nota ?? '';
      return {
        titulo: 'H₃O⁺ (o ácido da água)',
        linhas: [
          `Na água, qualquer ácido mais forte que H₃O⁺ cede o próton ao solvente por completo. Aqui colapsaram: ${lista}.`,
          'Por isso, em água, eles não se distinguem: a espécie ácida que sobra é H₃O⁺.',
        ],
        fonte: 'Miessler, 5ª ed., p. 170–171.',
      };
    }
    const a = ACIDOS_PKA.find((x) => x.id === id)!;
    const niv = nivelamentoEmAgua(id);
    const linhas: string[] = [];
    if (typeof a.pKa === 'number') linhas.push(`pKa em água${a.temperatura_C ? ` a ${a.temperatura_C} °C` : ''}: ${curto(a.pKa)}${a.passo > 1 ? ` (${a.passo}ª ionização)` : ''}.`);
    else if (a.limite) linhas.push(`Só se sabe que o pKa é ${a.limite} (1ª ionização).`);
    else linhas.push('O valor do pKa ainda está pendente de fonte.');
    if (niv) linhas.push(niv.estado === 'nivelado' ? `Em água é nivelado: vira ${niv.vira}.` : 'Em água é diferenciado: a água distingue a força deste ácido.');
    const f: Ficha = { titulo: `${formulaDe(a)} (${a.nome})`, linhas, fonte: a.fonte };
    if (a.outra_fonte) f.aviso = `Outra fonte: ${a.outra_fonte}`;
    return f;
  }

  // ---------- ácido acético glacial: a ordem que a água esconde ----------
  const SOBRE_ORDEM = 'Em ácido acético glacial (base muito mais fraca que a água) o livro dá a ordem de força HClO₄ > HCl > H₂SO₄ > HNO₃. Em água, todos viram H₃O⁺ e a diferença some. Só a ordem é dada (sem valores de pKa nesse solvente).';

  // ====================== foco "solventes" ======================
  const protico = SOLVENTES.filter((s) => s.pK_autoprotolise !== null).sort((a, b) => (a.pK_autoprotolise as number) - (b.pK_autoprotolise as number));
  const apróticos = SOLVENTES.filter((s) => s.pK_autoprotolise === null);
  const MAX_SOLVENTE = 35; // eixo: 0 a 35 (a maior janela é a da acetonitrila, 34,4)

  function fichaDeSolvente(id: string): Ficha {
    const s = solvente(id)!;
    const j = janelaDoSolvente(s);
    if (!j) return { titulo: s.nome, linhas: [s.nota ?? 'Aprótico: sem janela de pKa.', 'Sem ácido ou base de Brønsted do próprio solvente, não há efeito nivelador.'], fonte: s.fonte };
    const linhas = [
      `pKíon ${s.pK_aproximado ? '≈ ' : ''}${curto(j.max)}${s.temperatura_C !== undefined ? ` (${s.temperatura_C} °C)` : ''}: janela de 0 a ${curto(j.max)}, na escala DESTE solvente.`,
      `Ácidos mais fortes que ${s.cation_acido} são nivelados e viram ${s.cation_acido}.`,
      `Bases mais fortes que ${s.anion_basico} são niveladas e viram ${s.anion_basico}.`,
    ];
    const f: Ficha = { titulo: s.nome, linhas, fonte: s.fonte };
    if (s.id === 'NH3') f.aviso = 'A tabela do livro diz 25 °C, mas a amônia líquida ferve a −33,4 °C: confira a temperatura antes de afirmar.';
    return f;
  }

  // ====================== foco "tendencias" ======================
  const oxi = dados.oxiacidos_cloro.itens;
  const painelOxi = $derived.by(() => {
    const itens = [...oxi].sort((a, b) => a.pKa - b.pKa);
    const f = cores(itens.map((i) => i.pKa));
    return itens.map((i, k): LinhaPontos => ({ id: `ox:${i.formula}`, rotulo: i.formula, x: i.pKa, valorTexto: `${curto(i.pKa)}${i.entre_parenteses ? ' (estim.)' : ''}`, fundo: f[k] }));
  });
  const hidretos = [
    { f: 'HF', id: 'HF' },
    { f: 'H₂S', id: 'H2S' },
    { f: 'H₂O', id: 'H2O' },
  ];
  const painelHid = $derived.by(() => {
    const itens = hidretos.map((h) => ({ ...h, pKa: pKaEmAgua(h.id) as number }));
    const f = cores(itens.map((i) => i.pKa));
    const linhas: LinhaPontos[] = itens.map((i, k) => ({ id: `hi:${i.f}`, rotulo: i.f, x: i.pKa, valorTexto: curto(i.pKa), fundo: f[k] }));
    linhas.push({ id: 'hi:NH₃', rotulo: 'NH₃', x: null, valorTexto: 'sem valor na fonte' }, { id: 'hi:H₂Se', rotulo: 'H₂Se', x: null, valorTexto: 'sem valor na fonte' });
    return linhas;
  });
  const aqua = dados.cations_aquosos_ka.itens.map((i) => ({ ...i, pKa: -Math.log10(i.Ka) })).sort((a, b) => a.pKa - b.pKa);
  const painelAqua = $derived.by(() => {
    const f = cores(aqua.map((i) => i.pKa));
    return aqua.map((i, k): LinhaPontos => ({ id: `aq:${i.ion}`, rotulo: i.ion.replace('3+', '³⁺').replace('2+', '²⁺'), x: i.pKa, valorTexto: `${num(i.pKa, 1)}`, fundo: f[k] }));
  });

  const comoCientifica = (v: number) => {
    const e = Math.floor(Math.log10(v));
    const m = v / 10 ** e;
    return `${String(Number(m.toFixed(2))).replace('.', ',')}×10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)])}`;
  };

  function fichaTendencia(id: string): Ficha {
    if (id.startsWith('ox:')) {
      const i = oxi.find((o) => `ox:${o.formula}` === id)!;
      return {
        titulo: i.formula,
        linhas: [`pKa ${i.entre_parenteses ? '≈ ' : ''}${curto(i.pKa)} a 298 K.`, 'Cada oxigênio terminal a mais puxa elétrons e deixa o H⁺ sair com mais facilidade.', ...(i.entre_parenteses ? ['O livro imprime esse valor entre parênteses: é estimado (em água, o HClO₄ é nivelado).'] : [])],
        fonte: dados.oxiacidos_cloro.fonte,
      };
    }
    if (id.startsWith('hi:')) {
      const f = id.slice(3);
      const h = hidretos.find((x) => x.f === f);
      if (!h) return { titulo: f, linhas: ['A fonte usada neste módulo não traz o pKa deste hidreto, e nada foi estimado por conta própria.'], fonte: 'CRC Handbook (tabela de constantes de dissociação inorgânicas), p. 8-44' };
      const a = ACIDOS_PKA.find((x) => x.id === h.id)!;
      return { titulo: `${h.f} em água`, linhas: [`pKa ${curto(a.pKa as number)} a ${a.temperatura_C} °C.`, 'Descendo no grupo (H₂O → H₂S) a acidez cresce; no período, HF é bem mais ácido que H₂O.'], fonte: a.fonte };
    }
    const i = aqua.find((x) => `aq:${x.ion}` === id)!;
    return {
      titulo: `[${i.ion.replace('3+', '³⁺').replace('2+', '²⁺')}(H₂O)ₘ]`,
      linhas: [`Ka = ${comoCientifica(i.Ka)} a 298 K (pKa ≈ ${num(i.pKa, 1)}, calculado como −log Ka).`, 'A água ligada ao cátion perde H⁺: quanto mais carregado e menor o cátion, mais ácido o aqua-íon.'],
      fonte: dados.cations_aquosos_ka.fonte,
    };
  }

  // ---------- roteador do toque ----------
  function aoTocarAcido(id: string, el: HTMLElement) {
    mostrar(fichaDeAcido(id), el);
  }
</script>

<section class="escala cartao escala-viva" data-area="acidos" style={variaveisDaEscala()} aria-label={descricao}>
  {#if foco === 'par'}
    <p class="dica">Toque num par: o ácido perde H⁺ e vira a sua base conjugada.</p>
    <ul class="pares">
      {#each PARES as p}
        <li>
          <button
            type="button"
            class="par"
            aria-label={`Par ${p.acido} e ${p.base}`}
            onclick={(ev) =>
              mostrar(
                {
                  titulo: `${p.acido} / ${p.base}`,
                  linhas: [
                    `Ácido: ${p.acido}. Base conjugada: ${p.base} (o ácido menos um H⁺).`,
                    `pKa do ácido em água: ${curto(p.pKa as number)}. ${p.nota}`,
                    `Base conjugada ${p.base}: classe ${especie(p.baseId)?.classe_hsab === 'duro' ? 'dura' : especie(p.baseId)?.classe_hsab}.`,
                    'Quanto mais forte o ácido, mais fraca a sua base conjugada.',
                  ],
                  fonte: 'Miessler, 5ª ed., p. 169 (Brønsted–Lowry e base conjugada).',
                },
                ev.currentTarget,
              )}
          >
            <span class="especie">{p.acido}</span>
            <span class="seta"><span class="rotulo-seta">− H⁺</span>→</span>
            <span class="especie">{p.base}</span>
            <span class="pka-par">pKa {curto(p.pKa as number)}</span>
          </button>
        </li>
      {/each}
    </ul>
  {:else if foco === 'pka' || (foco === 'nivelamento' && solventeAtivo === 'H2O')}
    {#if foco === 'nivelamento'}
      <div class="barra-solvente" role="group" aria-label="Solvente">
        <button type="button" class="botao" aria-pressed={solventeAtivo === 'H2O'} onclick={() => (solventeAtivo = 'H2O')}>Água</button>
        <button type="button" class="botao" aria-pressed={false} onclick={() => (solventeAtivo = 'CH3COOH')}>Ácido acético glacial</button>
      </div>
      <p class="dica">Aposte: em água, HClO₄, HCl e HNO₃ ainda diferem? Depois toque em "Dissolver".</p>
      <button type="button" class="botao principal" aria-pressed={dissolvido} onclick={() => (dissolvido = !dissolvido)}>{dissolvido ? 'Desfazer' : 'Dissolver na água'}</button>
    {:else}
      <p class="dica">Toque num ácido: mais à esquerda e mais escuro é mais forte.</p>
    {/if}
    <!-- duas colunas: a mesma lista, partida ao meio, para a figura ficar larga e baixa -->
    <div class="duas">
      {#each [metade(linhasAgua, 0), metade(linhasAgua, 1)] as parte, k}
        <PontosPKa
          linhas={parte}
          min={-3}
          max={15}
          passo={6}
          zonaAte={0}
          rotuloZona="nivelado em água"
          rotuloEixo={k === 0 ? 'pKa em água, 25 °C' : 'pKa em água (continua)'}
          descricao={`Ácidos em ordem de pKa em água, parte ${k + 1} de 2`}
          aoTocar={aoTocarAcido}
        />
      {/each}
    </div>
    <EspectroLegenda faixas={faixas} casas={0} unidade="pKa (esq.: forte)" comSemDado={false} />
  {:else if foco === 'nivelamento'}
    <div class="barra-solvente" role="group" aria-label="Solvente">
      <button type="button" class="botao" aria-pressed={false} onclick={() => (solventeAtivo = 'H2O')}>Água</button>
      <button type="button" class="botao" aria-pressed={true} onclick={() => (solventeAtivo = 'CH3COOH')}>Ácido acético glacial</button>
    </div>
    <p class="dica">Em ácido acético glacial a ordem aparece. Toque num ácido.</p>
    <ol class="ordem">
      {#each ORDEM_EM_ACETICO as f, k}
        <li>
          <button type="button" class="botao-ordem" style={`--passo: ${k}`} onclick={(ev) => mostrar({ titulo: f, linhas: [`${k + 1}º em força ácida entre os quatro, em ácido acético glacial.`, SOBRE_ORDEM], fonte: 'Miessler, 5ª ed., p. 171.' }, ev.currentTarget)}>
            <span class="posicao" aria-hidden="true">{k + 1}º</span> <span class="especie">{f}</span>
            {#if k === 0}<span class="ponta">mais forte</span>{:else if k === ORDEM_EM_ACETICO.length - 1}<span class="ponta">mais fraco</span>{/if}
          </button>
        </li>
      {/each}
    </ol>
  {:else if foco === 'solventes'}
    <p class="dica">Cada barra vai de 0 ao pKíon do solvente, na escala dele.</p>
    <ul class="barras">
      {#each protico as s}
        {@const j = janelaDoSolvente(s)!}
        <li>
          <button type="button" class="barra-linha" onclick={(ev) => mostrar(fichaDeSolvente(s.id), ev.currentTarget)} aria-label={`${s.nome}: janela de 0 a ${curto(j.max)}`}>
            <span class="nome">{s.nome}</span>
            <span class="trilho" aria-hidden="true">
              <span class="barra" style={`width: ${(j.max / MAX_SOLVENTE) * 100}%`}></span>
              <span class="valor-barra" style={`left: ${(j.max / MAX_SOLVENTE) * 100}%`}>{j.aproximada ? '≈ ' : ''}{curto(j.max)}</span>
            </span>
          </button>
        </li>
      {/each}
    </ul>
    <p class="dica">Apróticos (sem janela):</p>
    <div class="aproticos">
      {#each apróticos as s}
        <button type="button" class="botao" onclick={(ev) => mostrar(fichaDeSolvente(s.id), ev.currentTarget)}>{s.nome}</button>
      {/each}
    </div>
  {:else if foco === 'tendencias'}
    <div class="paineis">
      <div class="painel">
        <h3>Hidretos binários</h3>
        <PontosPKa linhas={painelHid} min={0} max={15} passo={5} rotuloEixo="pKa em água" descricao="pKa de hidretos binários em água" aoTocar={(id, el) => mostrar(fichaTendencia(id), el)} />
      </div>
      <div class="painel">
        <h3>Oxiácidos do cloro</h3>
        <PontosPKa linhas={painelOxi} min={-12} max={10} passo={4} rotuloEixo="pKa a 298 K" descricao="pKa dos oxiácidos do cloro" aoTocar={(id, el) => mostrar(fichaTendencia(id), el)} />
      </div>
      <div class="painel">
        <h3>Aqua-íons</h3>
        <PontosPKa linhas={painelAqua} min={0} max={11} passo={5} rotuloEixo="pKa = −log Ka do aqua-íon" descricao="pKa de aqua-íons metálicos" aoTocar={(id, el) => mostrar(fichaTendencia(id), el)} />
      </div>
    </div>
    <p class="dica">Mais à esquerda é mais ácido; cada eixo é independente.</p>
  {/if}
</section>

<CartaoItem bind:this={cartao} rotulo={`Ficha: ${ficha.titulo}`} titulo={ficha.titulo}>
  {#each ficha.linhas as l}<p>{l}</p>{/each}
  {#if ficha.aviso}<p class="aviso-cartao">{ficha.aviso}</p>{/if}
  {#if ficha.fonte}<p class="fonte-cartao">Fonte: {ficha.fonte}</p>{/if}
</CartaoItem>

<style>
  .escala {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-2);
  }
  .dica {
    margin: 0;
    max-width: var(--largura-leitura);
    color: var(--texto-secundario);
  }
  .botao,
  .botao-ordem,
  .par,
  .barra-linha {
    font: inherit;
    color: var(--texto);
    cursor: pointer;
  }
  .botao {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    font-weight: 600;
  }
  .botao.principal {
    justify-self: start;
    min-width: 11rem; /* posição e largura fixas, mesmo trocando o texto */
    background: var(--area);
    color: var(--superficie);
    border-color: var(--area);
  }
  .botao:focus-visible,
  .botao-ordem:focus-visible,
  .par:focus-visible,
  .barra-linha:focus-visible {
    outline: var(--contorno-foco) solid var(--texto);
    outline-offset: 2px;
  }
  .barra-solvente,
  .aproticos {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  /* par conjugado */
  .pares {
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  }
  .pares,
  .ordem,
  .barras {
    display: grid;
    gap: var(--espaco-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .par {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-3);
    width: 100%;
    min-height: var(--altura-toque);
    padding: var(--espaco-2) var(--espaco-3);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
  }
  .par:hover,
  .botao-ordem:hover,
  .barra-linha:hover {
    background: var(--area-suave);
  }
  .especie {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-corpo);
  }
  .seta {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    color: var(--texto-secundario);
  }
  .rotulo-seta {
    font-size: var(--tamanho-legenda);
  }
  .pka-par {
    margin-left: auto;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  /* ordem em ácido acético: degraus descendo */
  .botao-ordem {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
    width: calc(100% - var(--passo) * var(--espaco-4));
    margin-left: calc(var(--passo) * var(--espaco-4));
    min-height: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--area);
    border-radius: var(--raio-sm);
  }
  .posicao {
    font-family: var(--fonte-mono);
    color: var(--texto-secundario);
  }
  .ponta {
    margin-left: auto;
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  /* solventes */
  .barras {
    grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
    gap: 0 var(--espaco-3);
  }
  .duas {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
    gap: var(--espaco-3);
  }
  .barra-linha {
    display: grid;
    grid-template-columns: minmax(5rem, 8rem) 1fr;
    align-items: center;
    gap: var(--espaco-2);
    width: 100%;
    min-height: 2.75rem;
    padding: 0 var(--espaco-1);
    text-align: left;
    background: none;
    border: var(--borda-fina) solid transparent;
    border-radius: var(--raio-sm);
  }
  .nome {
    font-size: var(--tamanho-rotulo);
  }
  .trilho {
    position: relative;
    height: 1.1rem;
    margin-right: 3rem; /* sobra à direita para o número da barra mais larga */
  }
  .barra {
    position: absolute;
    inset-block: 0;
    left: 0;
    background: var(--area-suave);
    border: 2px solid var(--area);
    border-radius: var(--raio-sm);
  }
  .valor-barra {
    position: absolute;
    top: 50%;
    transform: translate(0.4rem, -50%);
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    white-space: nowrap;
  }
  /* tendências */
  .paineis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
    gap: var(--espaco-3);
  }
  .painel h3 {
    margin: 0 0 var(--espaco-1);
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
  .aviso-cartao {
    padding: var(--espaco-1) var(--espaco-2);
    background: var(--aviso-suave);
    color: var(--texto);
    border-radius: var(--raio-sm);
  }
  .fonte-cartao {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
</style>
