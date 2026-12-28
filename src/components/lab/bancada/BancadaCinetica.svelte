<script lang="ts">
  // ============================================================
  // BancadaCinetica.svelte — bancada da fosfatase alcalina: velocidade inicial, Km, Vmáx e inibição por fosfato.
  // Estado e regras: src/lab/motor/cinetica-enzimatica.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/cinetica-enzimatica.json';
  import { url } from '../../../lib/caminhos';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { ALFA, BancadaCinetica, ETAPAS, NOMES_ERROS } from '../../../lab/motor/cinetica-enzimatica.svelte';
  import { KI, KM, VMAX, retaInicial } from '../../../lab/modelos/cinetica-enzimatica';
  import GraficoCinetica from './GraficoCinetica.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaCinetica(2026);
  let cena3D = $state<Promise<typeof import('./Bancada3DCinetica.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DCinetica.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Fichas e EPI.' },
    { id: 'aparelho', fase: 'Preparo', titulo: 'Aparelho', resumo: '405 nm, 0% T e branco sem enzima.' },
    { id: 'pipetar', fase: 'Preparo', titulo: 'Substrato', resumo: 'Seis volumes de pNPP, 3,00 mL cada.', detalhe: 'Com 20 µL do estoque: $[S] = \\dfrac{50 \\times 20}{3000} = 0{,}33\\ \\text{mmol/L}$. Com 900 µL, 15 mmol/L.' },
    { id: 'primeira', fase: 'Velocidade', titulo: 'Enzima', resumo: '50 µL e 15 min de traço.' },
    { id: 'janela', fase: 'Velocidade', titulo: 'Trecho reto', resumo: 'Só o começo do traço.', detalhe: '$v_0 = \\dfrac{\\Delta A/\\Delta t}{\\varepsilon\\, b}$, com $\\varepsilon = 18{,}5\\ \\text{mmol}^{-1}\\,\\text{L}\\,\\text{cm}^{-1}$ e $b = 1\\ \\text{cm}$.' },
    { id: 'serie', fase: 'Velocidade', titulo: 'Série', resumo: 'Mais cinco, 60 s cada.' },
    { id: 'km', fase: 'Resultado', titulo: 'Kₘ e Vmáx', resumo: 'Metade de Vmáx na curva.' },
    { id: 'fosfato', fase: 'Resultado', titulo: 'Com fosfato', resumo: 'Cinco cubetas a 3,6 mmol/L.' },
    { id: 'comparar', fase: 'Resultado', titulo: 'Duas retas', resumo: 'Onde se cruzam?', detalhe: '$\\alpha = 1 + \\dfrac{[I]}{K_I} = 1 + \\dfrac{3{,}6}{1{,}8} = 3$' },
    { id: 'residuos', fase: 'Resultado', titulo: 'Resíduo', resumo: 'Bombona de orgânicos.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const p1 = $derived(b.primeira);
  const a = $derived(b.ajusteA), f = $derived(b.ajusteB), r = $derived(b.resultado);
  const inclina = $derived(p1?.v0 != null ? retaInicial(p1.traco, p1.ate).b * 60 : null);
  const calcV = $derived(p1?.v0 != null && inclina !== null
    ? `Na primeira cubeta, a reta sobe ${tex(inclina, 3)} por minuto:\n$v_0 = \\dfrac{${tex(inclina, 3)}}{0{,}0185 \\times 1} = ${tex(p1.v0, 1)}\\ \\mu\\text{mol/L por min}$`
    : 'A inclinação do trecho reto, em absorbância por minuto, dividida por $\\varepsilon b$. Marque o trecho para ver com os seus números.');
  const calcI = $derived(r && a && f
    ? `$\\alpha = \\dfrac{${tex(f.km, 2)}}{${tex(a.km, 2)}} = ${tex(r.alfa, 2)}$\n$K_I = \\dfrac{[I]}{\\alpha - 1} = \\dfrac{3{,}6}{${tex(r.alfa - 1, 2)}} = ${tex(r.ki, 1)}\\ \\text{mmol/L}$`
    : 'O fosfato multiplica $K_m$ por $\\alpha = 1 + [I]/K_I$. Compare as duas retas para ver com os seus números.');
  const linhas = $derived([
    { nome: 'v₀ da primeira', seu: p1?.v0 != null ? fmt(p1.v0, 1) : '—', ref: '7,3 µmol/L por min' },
    { nome: 'Vmáx', seu: a ? fmt(a.vmax, 1) : '—', ref: `${fmt(VMAX, 0)} µmol/L por min` },
    { nome: 'Kₘ', seu: b.km !== null ? `${fmt(b.km, 2)} mmol/L` : '—', ref: `${fmt(KM, 1)} mmol/L` },
    { nome: 'Kₘ com fosfato', seu: r && f ? `${fmt(f.km, 1)} mmol/L` : '—', ref: `${fmt(KM * ALFA, 1)} mmol/L` },
    { nome: 'Kᵢ do fosfato', seu: r ? `${fmt(r.ki, 1)} mmol/L` : '—', ref: `${fmt(KI, 1)} mmol/L` },
  ]);
  const medidas = $derived(b.cubetas.filter((c) => c.v0 !== null));
  const csv = () => baixarCSV('cinetica-enzimatica', ['[S] (mmol/L);[fosfato] (mmol/L);v0 (umol/L por min)', ...medidas.map((c) => `${fmt(c.s, 3)};${fmt(c.i, 1)};${fmt(c.v0!, 2)}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const inteiro = p1 ? (p1.traco.at(-1)!.a / 15 / 0.0185) : null;
    return {
      'm-inicio': p1?.v0 != null && inteiro !== null ? `Na sua cubeta, o começo deu ${fmt(p1.v0, 1)}. Usando os 15 minutos inteiros, daria ${fmt(inteiro, 1)}.` : undefined,
      't-cruzam': r && a && f ? `Seu Vmáx foi ${fmt(a.vmax, 0)} sem fosfato e ${fmt(f.vmax, 0)} com ele.` : undefined,
      'm-baixo': a ? `Sua menor cubeta tinha ${fmt(b.daSerie('a')[0].s / a.km, 1)} vezes o Kₘ; a maior, ${fmt(b.daSerie('a').at(-1)!.s / a.km, 0)}.` : undefined,
    };
  });
  const cartoes = $derived<CartaoDiscussao[]>(dados.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })));
</script>

<div class="bancada">
  <div class="topo">
    <div class="modos" role="group" aria-label="Modo do experimento">
      {#each MODOS as m}
        <button type="button" class="botao botao-secundario" aria-pressed={b.modo === m.id} onclick={() => escolherModo(m.id)}>{m.nome}</button>
      {/each}
    </div>
    <p class="mono progresso" aria-live="polite">
      Etapa {Math.min(b.etapa + 1, ETAPAS.length)}/{ETAPAS.length}{#if b.modo === 'sozinho'} · {'★'.repeat(b.estrelas)}{'☆'.repeat(3 - b.estrelas)}{/if}
    </p>
  </div>

  {#if b.modo !== 'demonstracao'}
    <div class="balao" aria-live="polite">
      {#if b.concluido}
        <p><strong>Experimento concluído.</strong> Veja o caderno e a discussão abaixo.</p>
      {:else if b.modo === 'tutorial' || b.ajudaVisivel}
        <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
      {:else if b.modo === 'sozinho'}
        <p><strong>Objetivo:</strong> medir Kₘ e Vmáx da fosfatase alcalina e descobrir como o fosfato a atrapalha.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado. Experimente outros volumes, o tampão de pH 6 ou a enzima fora do bloco frio.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>A cubeta fica amarela por 15 minutos. Por que só o começo conta?</strong> Solte a enzima, siga a cor e descubra.</p>
        <button type="button" class="botao botao-principal" onclick={entrar3D}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega o 3D (cerca de 700 KB além da página). Os quatro quadros ficam nas paredes da sala; aqui também:</p>
        {@render lousas()}
      </div>
    {:else}
      {#await cena3D}
        <p class="legenda" role="status">Carregando a bancada…</p>
      {:then mod}
        <mod.default {b} aoQuadro={quadros.abrir} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho (WebGL). O fluxograma e a discussão abaixo continuam valendo.</p>
        {@render lousas()}
      {/await}
    {/if}
  </section>

  <ListaSeguranca {reagentes} confirmado={b.fichasLidas} aoConfirmar={() => b.lerFichas()} />

  <section class="cartao" aria-labelledby="t-met">
    <h3 id="t-met">Metodologia</h3>
    <p class="legenda">Ensaio contínuo em tampão dietanolamina, adaptado do protocolo da Sigma-Aldrich. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Gráficos</h3>
      <GraficoCinetica {b} />
      <button type="button" class="botao botao-secundario csv" disabled={medidas.length < 2} onclick={csv}>Baixar as velocidades (CSV)</button>
    </section>
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <div class="rolavel" role="region" aria-label="Valores medidos e esperados"><table>
        <thead><tr><th>Valor</th><th>Seu</th><th>Esperado</th></tr></thead>
        <tbody>
          {#each linhas as l}
            <tr><td>{l.nome}</td><td class="mono">{l.seu}</td><td>{l.ref}</td></tr>
          {/each}
        </tbody>
      </table></div>
      <p class="contas"><FormulaPopover rotulo="conta de v₀" calculo={calcV} /> <FormulaPopover rotulo="conta de Kᵢ" calculo={calcI} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">Kₘ depende da enzima, do pH e do tampão: o Skoog traz 0,1 mmol/L para este mesmo substrato. Teoria: <a href={url('/bioquimica/enzimas-michaelis-menten')}>enzimas e Michaelis–Menten</a>.</p>
    </section>
  </div>

  <section class="cartao" aria-label="Discussão do experimento">
    <p class="legenda">A explicação de cada cartão usa o que você fez na bancada.</p>
    <DiscussaoExperimento {cartoes} />
  </section>

  <button type="button" class="botao botao-secundario recomecar" onclick={() => b.recomecar()}>Recomeçar o experimento</button>
</div>

{#snippet lousas()}
  <div class="lousas" role="group" aria-label="Quadros da sala">
    {#each quadros.itens as q}<button type="button" class="botao botao-secundario" onclick={() => quadros.abrir(q.alvo)}>{q.titulo}</button>{/each}
  </div>
{/snippet}

<QuadroAmpliado titulo={quadros.atual.titulo} texto={quadros.texto} bind:aberto={quadros.aberto} />

<style>
  .bancada { display: grid; gap: var(--espaco-3); }
  .topo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--espaco-3); }
  .modos { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .modos [aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  .progresso { margin: 0; }
  .balao {
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-md);
    background: var(--destaque-suave);
    color: var(--texto);
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
  }
  .balao p { margin: 0; }
  .grade { display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(var(--espaco-6) * 5)), 1fr)); }
  .rolavel { overflow-x: auto; }
  .cartao > * { min-width: 0; }
  .cartao { min-width: 0; display: grid; gap: var(--espaco-2); align-content: start; }
  .cartao h3 { margin: 0; }
  .cartao > p { margin: 0; }
  .contas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .msg { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); }
  .msg.erro { background: var(--erro-suave); color: var(--erro); }
  .msg.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  td.mono { white-space: nowrap; }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: var(--espaco-1) var(--espaco-2); border-bottom: var(--borda-fina) solid var(--borda); }
  .principal { display: grid; grid-template-columns: minmax(0, 1fr); }
  .poster { display: grid; min-width: 0; gap: var(--espaco-2); justify-items: start; padding: var(--espaco-4); border-radius: var(--raio-md); background: var(--fundo); }
  .poster p { margin: 0; max-width: 62ch; }
  .lousas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  @media (max-width: 700px) { .principal { margin-inline: calc(var(--espaco-2) * -1); } }
  .recomecar, .csv { justify-self: start; }
</style>
