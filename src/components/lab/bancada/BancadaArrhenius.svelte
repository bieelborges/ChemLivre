<script lang="ts">
  // ============================================================
  // BancadaArrhenius.svelte — relógio iodeto–persulfato: ordens, energia de ativação e parâmetros de Eyring.
  // Estado e regras: src/lab/motor/cinetica-arrhenius.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/cinetica-arrhenius.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaArrhenius, ETAPAS, NOMES_ERROS, kDaCorrida, velocidade } from '../../../lab/motor/cinetica-arrhenius.svelte';
  import { DH, DS, EA, LN_A, constante, concentracoes } from '../../../lab/modelos/cineticaArrhenius';
  import GraficoArrhenius from './GraficoArrhenius.svelte';
  import TemposArrhenius from './TemposArrhenius.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaArrhenius(2026);
  let cena3D = $state<Promise<typeof import('./Bancada3DArrhenius.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DArrhenius.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'O relógio', titulo: 'Segurança', resumo: 'Fichas e EPI.' },
    { id: 'padrao', fase: 'O relógio', titulo: 'Corrida padrão', resumo: 'Igualar, verter, parar no azul.', detalhe: '$v = \\dfrac{[\\ce{S2O3^2-}]_0}{2\\,\\Delta t}$. A dose de tiossulfato é a mesma em todas as corridas.' },
    { id: 'ordem-i', fase: 'As ordens', titulo: 'Dobrar o iodeto', resumo: 'Mesma temperatura, mesma força iônica.', detalhe: '$\\dfrac{v_2}{v_1} = 2^m$, então $m = \\log_2(\\Delta t_1/\\Delta t_2)$.' },
    { id: 'ordem-s', fase: 'As ordens', titulo: 'Dobrar o persulfato', resumo: 'E o iodeto volta a 5 mL.' },
    { id: 'temperaturas', fase: 'A barreira', titulo: 'Cinco temperaturas', resumo: 'De 15 a 45 °C, só com a mistura padrão.', detalhe: '$k = \\dfrac{v}{[\\ce{S2O8^2-}]\\,[\\ce{I-}]}$, um valor para cada temperatura.' },
    { id: 'reta', fase: 'A barreira', titulo: 'Arrhenius', resumo: 'ln k contra 1/T.', detalhe: '$E_a = -R \\times \\text{inclinação}$.' },
    { id: 'eyring', fase: 'A barreira', titulo: 'Eyring', resumo: 'ln(k/T) contra 1/T.', detalhe: '$\\Delta^\\ddagger H^\\circ = -R \\times \\text{inclinação}$ e $\\Delta^\\ddagger S^\\circ = R\\,[\\text{interseção} - \\ln(k_B/h)]$.' },
    { id: 'residuos', fase: 'A barreira', titulo: 'Resíduo', resumo: 'Tirar o azul e recolher.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const contaK = $derived.by(() => {
    const c = b.base;
    if (!c) return 'A dose de tiossulfato dividida por duas vezes o tempo dá a velocidade; dividida pelas duas concentrações, dá k. Faça a primeira corrida para ver com os seus números.';
    const q = concentracoes(c.mist);
    return `$v = \\dfrac{${tex(q.tio * 1e4, 1)} \\times 10^{-4}}{2 \\times ${tex(c.dt, 1)}} = ${tex(velocidade(c.mist, c.dt) * 1e6, 2)} \\times 10^{-6}$ e $k = \\dfrac{v}{${tex(q.S2O8, 3)} \\times ${tex(q.I, 3)}} = ${tex(kDaCorrida(c.mist, c.dt) * 1e3, 2)} \\times 10^{-3}\\ \\text{L/(mol·s)}$`;
  });
  const contaEa = $derived(b.resultado
    ? `$E_a = 8{,}314 \\times ${tex((b.resultado.Ea * 1000) / 8.31447, 0)} = ${tex(b.resultado.Ea, 1)}\\ \\text{kJ/mol}$`
    : 'A inclinação da reta vezes R, com o sinal trocado. Puxe a reta para ver com os seus números.');
  const linhas = $derived.by(() => {
    const r = b.resultado, c = b.base, o = (q: 'I' | 'S') => (b.ordens[q] !== null ? fmt(b.ordemMedida(q)!, 2) : '—');
    return [
      { nome: `k a ${c ? c.T : 22} °C`, seu: c ? `${fmt(kDaCorrida(c.mist, c.dt) * 1e3, 2)}×10⁻³` : '—', ref: `${fmt(constante(c ? c.T : 22) * 1e3, 2)}×10⁻³ L/(mol·s)` },
      { nome: 'Ordem do iodeto', seu: o('I'), ref: '1' },
      { nome: 'Ordem do persulfato', seu: o('S'), ref: '1' },
      { nome: 'Energia de ativação', seu: r ? `${fmt(r.Ea, 1)} kJ/mol` : '—', ref: `${fmt(EA, 1)} kJ/mol` },
      { nome: 'ln A', seu: r ? fmt(r.lnA, 1) : '—', ref: fmt(LN_A, 1) },
      { nome: 'ΔH‡', seu: r ? `${fmt(r.dH, 1)} kJ/mol` : '—', ref: `${fmt(DH, 1)} kJ/mol` },
      { nome: 'ΔS‡', seu: r && b.sinal ? `${fmt(r.dS, 0)} J/(mol·K)` : '—', ref: b.sinal ? `${fmt(DS, 0)} J/(mol·K)` : 'aparece no fim' },
    ];
  });
  const csv = () => baixarCSV('cinetica-arrhenius', ['KI (mL);K2S2O8 (mL);T banho (°C);tempo (s);k (L/mol/s);observação', ...b.corridas.map((c) => `${fmt(c.mist.vI, 1)};${fmt(c.mist.vS, 1)};${c.T};${fmt(c.dt, 1)};${fmt(kDaCorrida(c.mist, c.dt), 6)};${c.defeito === 'frio' ? 'vertida fora da temperatura' : c.defeito === 'agua' ? 'completada com água' : ''}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const c = b.base, r = b.resultado, q = b.varredura.at(-1);
    return {
      'm-tio': c ? `Na sua corrida padrão, o azul veio em ${fmt(c.dt, 1)} s. Com metade do tiossulfato, viria perto de ${fmt(c.dt / 2, 0)} s, e a velocidade seria a mesma.` : undefined,
      't-entropia': r ? `A sua reta de Eyring deu ΔS‡ = ${fmt(r.dS, 0)} J/(mol·K).` : undefined,
      'm-frio': q && r ? `O seu ponto mais quente foi a ${q.T} °C, em ${fmt(q.dt, 1)} s. Com a solução a 28 °C, teria levado perto de ${fmt((q.dt * constante(q.T)) / constante(28), 0)} s.` : undefined,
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
        <p><strong>Objetivo:</strong> achar as duas ordens e medir a energia de ativação.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado. Experimente verter antes da hora, completar com água ou tirar o tiossulfato.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Incolor, incolor e, de repente, azul: o que esse relógio mede?</strong> Mude a mistura e a temperatura e descubra a altura da barreira.</p>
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
    <p class="legenda">Relógio de iodo com as soluções do roteiro do MIT (LibreTexts). Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Corridas</h3>
      <TemposArrhenius {b} />
      <GraficoArrhenius {b} />
      <button type="button" class="botao botao-secundario csv" disabled={!b.corridas.length} onclick={csv}>Baixar as corridas (CSV)</button>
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
      <p class="contas"><FormulaPopover rotulo="conta de k" calculo={contaK} /> <FormulaPopover rotulo="conta da energia" calculo={contaEa} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">Os tempos são simulados com a constante e a energia de ativação da literatura, mais um pequeno atraso da mão.</p>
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
