<script lang="ts">
  // ============================================================
  // BancadaFischer.svelte — esterificação de Fischer: acetato de isoamila, do refluxo à destilação.
  // Estado e regras: src/lab/motor/acetato-de-isoamila.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/acetato-de-isoamila.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaFischer, ETAPAS, NOMES_ERROS } from '../../../lab/motor/acetato-de-isoamila.svelte';
  import { N_ALCOOL, TEORICA_g, conversao, molAcido } from '../../../lab/modelos/esterificacao-fischer';
  import GraficoFis from './GraficoFis.svelte';
  import LupaFis from './LupaFis.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaFischer();
  let cena3D = $state<Promise<typeof import('./Bancada3DFischer.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DFischer.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Reagir', titulo: 'Segurança', resumo: 'Inflamável e corrosivo.' },
    { id: 'prever', fase: 'Reagir', titulo: 'Escolher', resumo: 'Quanto ácido? Quanto éster?', detalhe: '$K = \\dfrac{x \\cdot x}{(1-x)(r-x)} \\approx 4$, com $r$ de ácido para 1 de álcool.' },
    { id: 'montar', fase: 'Reagir', titulo: 'Montar', resumo: 'Catalisador, pedras, água.' },
    { id: 'refluxo', fase: 'Reagir', titulo: 'Refluxo', resumo: 'Uma hora, sem perder nada.' },
    { id: 'lavar', fase: 'Purificar', titulo: 'Lavar', resumo: 'Água e bicarbonato.', detalhe: '$\\ce{CH3COOH + HCO3- -> CH3COO- + H2O + CO2 ^}$' },
    { id: 'secar', fase: 'Purificar', titulo: 'Secar', resumo: 'Sulfato de magnésio.' },
    { id: 'destilar', fase: 'Purificar', titulo: 'Destilar', resumo: 'Troca a 134 °C.' },
    { id: 'pesar', fase: 'Conferir', titulo: 'Pesar', resumo: 'Massa contra o teto.', detalhe: '$\\text{rendimento} = \\dfrac{m_\\text{obtida}}{m_\\text{teórica}}$' },
    { id: 'residuos', fase: 'Conferir', titulo: 'Resíduos', resumo: 'Três destinos.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const pc = (x: number) => fmt(x * 100, 0);
  const r = $derived(molAcido(b.acido_mL) / N_ALCOOL);
  const contaE = $derived(b.junto
    ? `Com $r = \\dfrac{${tex(molAcido(b.acido_mL), 3)}}{${tex(N_ALCOOL, 3)}} = ${tex(r, 2)}$, a equação $\\dfrac{x^2}{(1-x)(${tex(r, 2)}-x)} = 4$ dá $x = ${tex(b.teto, 2)}$. Com quantidades iguais, daria $${tex(conversao(1), 2)}$.`
    : 'Junte os reagentes para ver a conta com o seu excesso.');
  const contaR = $derived(b.pesado
    ? `Teórica: $${tex(N_ALCOOL, 3)} \\times 130{,}185 = ${tex(TEORICA_g, 1)}\\ \\text{g}$. Rendimento: $\\dfrac{${tex(b.produto.massa, 1)}}{${tex(TEORICA_g, 1)}} = ${tex(b.rendimento * 100, 0)}\\%$.`
    : 'Pese o éster para ver o rendimento.');
  const linhas = $derived([
    { nome: 'Ácido por álcool (mol)', seu: b.junto ? fmt(r, 2) : '—', ref: '2,5 no roteiro' },
    { nome: 'Álcool convertido', seu: b.refluxado ? `${pc(b.conv)}%` : '—', ref: b.refluxado ? `teto ${pc(b.teto)}%` : '?' },
    { nome: 'Seu palpite', seu: b.junto ? `${b.palpite}%` : '—', ref: '' },
    { nome: 'Troca do frasco', seu: b.troca === null ? '—' : `${fmt(b.troca, 1)} mL`, ref: '134 °C' },
    { nome: 'Massa de éster', seu: b.pesado ? `${fmt(b.produto.massa, 1)} g` : '—', ref: `${fmt(TEORICA_g, 1)} g (teórica)` },
  ]);
  const csv = () => baixarCSV('acetato-de-isoamila', ['medida;seu valor;referência', ...linhas.map((l) => `${l.nome};${l.seu};${l.ref}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-agua': b.refluxado ? `Na sua bancada, a reação parou em ${pc(b.conv)}% com a água dentro do balão.` : undefined,
    'm-bicarbonato': b.erros.includes('rolha') ? 'No seu funil, a rolha saltou: era esse CO₂.' : undefined,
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
        <p><strong>Objetivo:</strong> preparar acetato de isoamila e chegar o mais perto possível do teto do equilíbrio.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> aqueça sem pedras, esqueça a água, agite sem aliviar ou troque o frasco cedo.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Cheiro de banana, feito de dois líquidos que não cheiram a banana.</strong> Por que a reação para antes do fim?</p>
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
    <p class="legenda">Roteiro da University of Missouri–St. Louis, com as lavagens resumidas a duas. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Refluxo e destilação</h3>
      <GraficoFis {b} tipo="refluxo" />
      <GraficoFis {b} tipo="destilacao" />
      <LupaFis />
      <button type="button" class="botao botao-secundario csv" disabled={!b.junto} onclick={csv}>Baixar o caderno (CSV)</button>
    </section>
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <div class="rolavel" role="region" aria-label="Valores medidos e esperados"><table>
        <thead><tr><th>Medida</th><th>Seu valor</th><th>Referência</th></tr></thead>
        <tbody>
          {#each linhas as l}
            <tr><td>{l.nome}</td><td class="mono">{l.seu}</td><td>{l.ref}</td></tr>
          {/each}
        </tbody>
      </table></div>
      <p class="contas"><FormulaPopover rotulo="conta do equilíbrio" calculo={contaE} /><FormulaPopover rotulo="conta do rendimento" calculo={contaR} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">K = 4 é o valor do acetato de etila a 100 °C, usado aqui como aproximação. As perdas de cada etapa e o ritmo da reação são simulados.</p>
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
