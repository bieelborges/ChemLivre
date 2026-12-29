<script lang="ts">
  // ============================================================
  // BancadaCiclo.svelte — ciclo do cobre: cinco reações, o mesmo cobre e a recuperação no fim.
  // Estado e regras: src/lab/motor/ciclo-do-cobre.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/ciclo-do-cobre.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaCiclo, ETAPAS, NOMES_ERROS } from '../../../lab/motor/ciclo-do-cobre.svelte';
  import { balanco, mmolCu } from '../../../lab/modelos/ciclo-cobre';
  import MapaCiclo from './MapaCiclo.svelte';
  import CobreCiclo from './CobreCiclo.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaCiclo();
  let cena3D = $state<Promise<typeof import('./Bancada3DCiclo.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DCiclo.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparar', titulo: 'Segurança', resumo: 'Fichas, EPI e capela.' },
    { id: 'pesar', fase: 'Preparar', titulo: 'Pesar', resumo: 'Cerca de 0,25 g de fio.' },
    { id: 'nitrato', fase: 'Dissolver', titulo: 'Nitrato', resumo: 'HNO₃, depois água quente.', detalhe: '$\\ce{Cu + 4 HNO3 -> Cu(NO3)2 + 2 NO2 + 2 H2O}$' },
    { id: 'hidroxido', fase: 'Trocar o par', titulo: 'Hidróxido', resumo: 'NaOH: sólido azul-claro.', detalhe: '$\\ce{Cu(NO3)2 + 2 NaOH -> Cu(OH)2 + 2 NaNO3}$. A soda gasta antes o ácido que sobrou.' },
    { id: 'oxido', fase: 'Trocar o par', titulo: 'Óxido', resumo: 'Calor, sempre agitando.', detalhe: '$\\ce{Cu(OH)2 ->[\\Delta] CuO + H2O}$' },
    { id: 'verter', fase: 'Trocar o par', titulo: 'Verter e lavar', resumo: 'O sólido fica.' },
    { id: 'sulfato', fase: 'Trocar o par', titulo: 'Sulfato', resumo: 'H₂SO₄: azul de novo.', detalhe: '$\\ce{CuO + H2SO4 -> CuSO4 + H2O}$' },
    { id: 'cobre', fase: 'Recuperar', titulo: 'Metal', resumo: 'Zinco devolve elétrons.', detalhe: '$\\ce{CuSO4 + Zn -> Cu + ZnSO4}$. O zinco reage também com o ácido: $\\ce{Zn + H2SO4 -> ZnSO4 + H2}$.' },
    { id: 'limpar', fase: 'Recuperar', titulo: 'Tirar o zinco', resumo: 'HCl até parar de borbulhar.', detalhe: '$\\ce{Zn + 2 HCl -> ZnCl2 + H2}$' },
    { id: 'balanca', fase: 'Recuperar', titulo: 'Secar e pesar', resumo: 'Quanto voltou?', detalhe: '$\\dfrac{m_\\text{final}}{m_\\text{inicial}} \\times 100\\%$' },
    { id: 'residuos', fase: 'Recuperar', titulo: 'Resíduos', resumo: 'Metais e sólidos.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const q = $derived(balanco(b.massa0 ?? 0));
  const contaM = $derived(b.massa0 !== null
    ? `$n = \\dfrac{${tex(b.massa0, 4)}}{63{,}546} = ${tex(q.cu, 2)}\\ \\text{mmol}$. Se nada se perde, dá ${tex(q.CuOH2_g, 3)} g de $\\ce{Cu(OH)2}$ e ${tex(q.CuO_g, 3)} g de $\\ce{CuO}$.`
    : 'Pese o fio para ver a conta com o seu número.');
  const contaS = $derived(b.massa0 !== null
    ? `$\\ce{HNO3}$: ${tex(q.hno3, 0)} mmol; o cobre gasta ${tex(4 * q.cu, 1)}. $\\ce{NaOH}$: ${tex(q.oh, 0)} mmol; o ácido que sobrou gasta ${tex(q.sobraH, 1)} e o cobre, ${tex(2 * q.cu, 1)}. $\\ce{H2SO4}$: ${tex(q.h2so4, 0)} mmol. $\\ce{Zn}$: ${tex(q.zn, 1)} mmol. Quem limita é sempre o cobre.`
    : 'Pese o fio para ver quem sobra em cada etapa.');
  const contaR = $derived(b.pesagem && b.massa0 ? `$\\dfrac{${tex(b.pesagem.g, 4)}}{${tex(b.massa0, 4)}} \\times 100 = ${tex((b.pesagem.g / b.massa0) * 100, 0)}\\%$` : 'A massa do fim dividida pela do começo. Pese para ver com o seu número.');
  const linhas = $derived([
    { nome: 'Cobre no começo', seu: b.massa0 !== null ? `${fmt(b.massa0, 4)} g` : '—', ref: 'cerca de 0,25 g' },
    { nome: 'Em mols', seu: b.massa0 !== null ? `${fmt(mmolCu(b.massa0), 2)} mmol` : '—', ref: 'o mesmo no fim' },
    { nome: 'Perdido', seu: b.massa0 !== null ? `${fmt(b.perdido * 100, 1)}%` : '—', ref: 'perto de zero' },
    { nome: 'Cobre no fim', seu: b.pesagem ? `${fmt(b.pesagem.g, 4)} g${b.pesagem.umido ? ' (úmido)' : ''}` : '—', ref: b.massa0 !== null ? `até ${fmt(b.massa0, 4)} g` : '—' },
    { nome: 'Recuperação', seu: b.pesagem && b.massa0 ? `${fmt((b.pesagem.g / b.massa0) * 100, 0)}%` : '—', ref: 'até 100%' },
    { nome: 'Cores previstas', seu: b.palpites.length ? `${b.palpites.filter((p) => p.certo).length} de ${b.palpites.length}` : '—', ref: '5 de 5' },
  ]);
  const csv = () => baixarCSV('ciclo-do-cobre', ['medida;valor;referência', ...linhas.map((l) => `${l.nome};${l.seu};${l.ref}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    'm-112': b.erros.includes('umido') ? 'Você pesou úmido: a massa passou da real por causa da água.' : b.pesagem?.zn ? 'Na sua pesagem ficou zinco no meio do cobre.' : b.recuperacao !== null ? `Você recuperou ${fmt(b.recuperacao * 100, 0)}%, com o cobre seco e sem zinco.` : undefined,
    't-zinco': b.massa0 !== null ? `Para os seus ${fmt(mmolCu(b.massa0), 2)} mmol de cobre, bastaria ${fmt((mmolCu(b.massa0) * 65.39) / 1000, 2)} g de zinco.` : undefined,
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
        <p><strong>Objetivo:</strong> passar o cobre pelas cinco formas e recuperar mais de 90% dele.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> dilua cedo demais, aqueça sem agitar, verta turvo ou pese úmido.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>O cobre some, fica azul, vira pó preto e volta a ser metal.</strong> Quanto dele você recupera?</p>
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
    <p class="legenda">Quantidades do roteiro da McMaster University. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">O caminho do cobre</h3>
      <MapaCiclo {b} />
      <CobreCiclo {b} />
      <button type="button" class="botao botao-secundario csv" disabled={b.massa0 === null} onclick={csv}>Baixar o caderno (CSV)</button>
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
      <p class="contas"><FormulaPopover rotulo="conta dos mols" calculo={contaM} /> <FormulaPopover rotulo="quem sobra" calculo={contaS} /> <FormulaPopover rotulo="conta da recuperação" calculo={contaR} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">As quantidades vêm do roteiro. O ritmo das reações e as perdas ao verter são simulados.</p>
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
