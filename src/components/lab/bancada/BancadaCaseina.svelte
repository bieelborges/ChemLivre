<script lang="ts">
  // ============================================================
  // BancadaCaseina.svelte — isolamento da caseína do leite no ponto isoelétrico.
  // Estado e regras: src/lab/motor/caseina-do-leite.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/caseina-do-leite.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaCaseina, ETAPAS, NOMES_ERROS } from '../../../lab/motor/caseina-do-leite.svelte';
  import { CASEINA_G, PI } from '../../../lab/modelos/caseina';
  import CurvaCaseina from './CurvaCaseina.svelte';
  import MassaCaseina from './MassaCaseina.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaCaseina();
  let cena3D = $state<Promise<typeof import('./Bancada3DCaseina.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DCaseina.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparar', titulo: 'Segurança', resumo: 'Fichas e EPI.' },
    { id: 'aquecer', fase: 'Preparar', titulo: 'Leite a 40 °C', resumo: '100 mL, desnatado.' },
    { id: 'prever', fase: 'Preparar', titulo: 'Prever', resumo: 'Em que pH talha?' },
    { id: 'acido', fase: 'Precipitar', titulo: 'Até pH 4,6', resumo: 'Fio, depois gotas.', detalhe: 'No ponto isoelétrico, $\\text{pI} \\approx 4{,}6$, a carga total da caseína é zero.' },
    { id: 'gelo', fase: 'Precipitar', titulo: 'Gelo', resumo: 'Flocos firmes.' },
    { id: 'filtrar', fase: 'Separar', titulo: 'Filtrar e lavar', resumo: 'Büchner, vácuo, água gelada.' },
    { id: 'secar', fase: 'Separar', titulo: 'Secar e pesar', resumo: 'Quanto da caseína veio?', detalhe: '$\\text{rendimento} = \\dfrac{m}{2{,}72\\ \\text{g}} \\times 100\\%$.' },
    { id: 'biureto', fase: 'Conferir', titulo: 'Biureto', resumo: 'No sólido e no soro.' },
    { id: 'residuos', fase: 'Conferir', titulo: 'Resíduos', resumo: 'Soro e cobre.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const contaE = `$m = 100 \\times \\dfrac{3{,}4}{100} \\times 0{,}80 = ${tex(CASEINA_G, 2)}\\ \\text{g}$. São 3,4% de proteína no leite desnatado, e 80% dela é caseína.`;
  const contaR = $derived(b.pesagem
    ? `$\\dfrac{${tex(b.pesagem.g, 2)}}{${tex(CASEINA_G, 2)}} \\times 100 = ${tex((b.pesagem.g / CASEINA_G) * 100, 0)}\\%$${b.pesagem.umido ? '. Molhado, o número não vale.' : ''}`
    : 'A massa seca dividida pela caseína esperada. Pese para ver com o seu número.');
  const linhas = $derived([
    { nome: 'pH previsto', seu: b.prev !== null ? fmt(b.prev, 1) : '—', ref: b.coleta ? fmt(PI, 1) : 'aparece depois' },
    { nome: 'pH na filtração', seu: b.coleta ? fmt(b.coleta.pH, 2) : '—', ref: fmt(PI, 1) },
    { nome: 'Ácido usado', seu: b.acido ? `${fmt(b.acido, 1)} mL` : '—', ref: 'depende do leite' },
    { nome: 'Sólido', seu: b.pesagem ? `${fmt(b.pesagem.g, 4)} g${b.pesagem.umido ? ' (molhado)' : ''}` : '—', ref: `${fmt(CASEINA_G, 2)} g` },
    { nome: 'Rendimento', seu: b.rendimento !== null ? `${fmt(b.rendimento * 100, 0)}%` : '—', ref: 'até 100%' },
    { nome: 'Biureto no soro', seu: b.biureto ? 'violeta' : '—', ref: b.biureto ? 'violeta' : 'aparece depois' },
  ]);
  const csv = () => baixarCSV('caseina-do-leite', ['medida;valor;referência', ...linhas.map((l) => `${l.nome};${l.seu};${l.ref}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    'm-soro': b.biureto ? 'Na sua bancada, os dois tubos ficaram violeta.' : undefined,
    't-acido': b.pHmin < 4.2 ? `Você chegou a pH ${fmt(b.pHmin, 1)}, e parte dos flocos sumiu.` : b.coleta ? `Você parou em pH ${fmt(b.coleta.pH, 2)}, perto do máximo de sólido.` : undefined,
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
        <p><strong>Objetivo:</strong> tirar a caseína do leite, chegar perto dos 2,72 g e provar o que sobrou no soro.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tente o leite integral, o HCl até pH 3, a chapa a 80 °C ou a filtração sem gelo.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Pingue ácido no leite e ele talha. Por que logo em pH 4,6, e não antes?</strong> Marque o seu palpite, pingue e olhe.</p>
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
    <p class="legenda">Precipitação isoelétrica, pelo roteiro do Triton College (LibreTexts). Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Medidas</h3>
      <CurvaCaseina {b} />
      <MassaCaseina {b} />
      <button type="button" class="botao botao-secundario csv" disabled={!b.posto} onclick={csv}>Baixar o caderno (CSV)</button>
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
      <p class="contas"><FormulaPopover rotulo="conta do esperado" calculo={contaE} /> <FormulaPopover rotulo="conta do rendimento" calculo={contaR} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">O teor vem do roteiro; o leite do mercado varia. O volume de ácido, as perdas e a forma da curva são simulados.</p>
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
