<script lang="ts">
  // ============================================================
  // BancadaTernario.svelte — diagrama ternário de água, ácido acético e acetato de etila.
  // Estado e regras: src/lab/motor/diagrama-ternario.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/diagrama-ternario.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaTernario, ETAPAS, FRASCOS, MIST, NOMES_ERROS } from '../../../lab/motor/diagrama-ternario.svelte';
  import { MISTURA } from '../../../lab/modelos/diagrama-ternario';
  import TrianguloTern from './TrianguloTern.svelte';
  import LupaTern from './LupaTern.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaTernario();
  let cena3D = $state<Promise<typeof import('./Bancada3DTernario.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DTernario.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparar', titulo: 'Segurança', resumo: 'Inflamável e corrosivo.' },
    { id: 'prever', fase: 'Preparar', titulo: 'Prever', resumo: 'O ácido ajuda a misturar?' },
    { id: 'agua', fase: 'Curva', titulo: 'Lado da água', resumo: 'Acetato até turvar.' },
    { id: 'ester', fase: 'Curva', titulo: 'Lado do acetato', resumo: 'Água até turvar.' },
    { id: 'funil', fase: 'Linha', titulo: 'Separar', resumo: 'Aliviar, agitar, escoar.' },
    { id: 'titular', fase: 'Linha', titulo: 'Medir o ácido', resumo: 'NaOH em 5 mL de cada.', detalhe: '$w_\\text{ácido} = \\dfrac{V_\\text{NaOH}\\,c\\,M}{m_\\text{alíquota}}$' },
    { id: 'amarrar', fase: 'Linha', titulo: 'Amarrar', resumo: 'Duas pontas, uma linha.' },
    { id: 'pesar', fase: 'Linha', titulo: 'Alavanca', resumo: 'Braços contra balança.', detalhe: '$m_\\alpha\\,l_\\alpha = m_\\beta\\,l_\\beta$' },
    { id: 'residuos', fase: 'Linha', titulo: 'Resíduos', resumo: 'Nada na pia.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const contaA = $derived(b.titulado
    ? `Aquosa: $w = \\dfrac{${tex(MIST.aq.NaOH_mL / 1000, 4)} \\times 1 \\times 60{,}05}{${tex((5 * MIST.aq.g) / MIST.aq.mL, 2)}} = ${tex(b.acido.aq, 3)}$.`
    : 'Titule as camadas para ver a conta com os números delas.');
  const contaL = $derived(b.pesado
    ? `Balança: $\\dfrac{${tex(MIST.aq.g, 2)}}{${tex(MIST.aq.g + MIST.org.g, 2)}} = ${tex(b.pelaBalanca, 3)}$. Pelos braços da sua linha: $${tex(b.pelaAlavanca, 3)}$.`
    : 'Trace a linha e pese as camadas para comparar.');
  const pc = (x: number) => fmt(x * 100, 1);
  const linhas = $derived(FRASCOS.map((f, i) => { const c = b.composicao(i); return { nome: `${i + 1}`, V: b.pontos[i] === null ? '—' : fmt(b.pontos[i]!, 1), ref: fmt(f.Veq, 1), comp: c ? `${pc(c[0])} / ${pc(c[1])} / ${pc(c[2])}` : '—' }; }));
  const csv = () => baixarCSV('diagrama-ternario', ['frasco;titulante (mL);publicado (mL);ácido / água / acetato (%)', ...linhas.map((l) => `${l.nome};${l.V};${l.ref};${l.comp}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-ponte': b.pontos[0] !== null && b.pontos[2] !== null ? `Na sua bureta: ${fmt(b.pontos[0]!, 1)} mL de acetato sem ácido e ${fmt(b.pontos[2]!, 1)} mL com 8 mL de ácido.` : undefined,
    'm-agitar': b.erros.includes('local') ? 'Você marcou um ponto sem agitar: ele caiu na região límpida.' : undefined,
    't-linha': b.pesado ? `A sua mistura tinha ${pc(MISTURA[0])}% de ácido e deu ${fmt(b.pelaBalanca * 100, 0)}% de camada aquosa.` : undefined,
  }));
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
        <p><strong>Objetivo:</strong> desenhar a curva que separa uma fase de duas e prever a massa de cada camada.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> titule sem agitar, passe do ponto, agite sem aliviar ou escoe demais.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Água e acetato de etila não se misturam.</strong> E se pingarmos ácido acético?</p>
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
    <p class="legenda">Titulação até a turvação, como no artigo de Madeira (2019). Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">O triângulo</h3>
      <TrianguloTern {b} inteiro />
      <LupaTern {b} />
      <button type="button" class="botao botao-secundario csv" disabled={!b.feitos} onclick={csv}>Baixar o caderno (CSV)</button>
    </section>
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <div class="rolavel" role="region" aria-label="Valores medidos e esperados"><table>
        <thead><tr><th>Frasco</th><th>Seu volume (mL)</th><th>Publicado</th><th>Ácido / água / acetato (%)</th></tr></thead>
        <tbody>
          {#each linhas as l}
            <tr><td>{l.nome}</td><td class="mono">{l.V}</td><td>{l.ref}</td><td class="mono">{l.comp}</td></tr>
          {/each}
        </tbody>
      </table></div>
      <p class="contas"><FormulaPopover rotulo="conta do ácido" calculo={contaA} /><FormulaPopover rotulo="conta da alavanca" calculo={contaL} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">O domo tracejado e as medidas das camadas são de Madeira (2019), a 25 °C. A linha é a da mistura C do artigo.</p>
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
