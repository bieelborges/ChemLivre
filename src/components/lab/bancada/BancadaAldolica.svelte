<script lang="ts">
  // ============================================================
  // BancadaAldolica.svelte — condensação aldólica cruzada: dibenzalacetona, com fusão e RMN.
  // Estado e regras: src/lab/motor/aldolica-cruzada.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/aldolica-cruzada.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaAldolica, ETAPAS, NOMES_ERROS } from '../../../lab/motor/aldolica-cruzada.svelte';
  import { molAcet, molBenz } from '../../../lab/modelos/aldolica-cruzada';
  import FusaoAldolica from './FusaoAldolica.svelte';
  import RmnAldolica from './RmnAldolica.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaAldolica();
  let cena3D = $state<Promise<typeof import('./Bancada3DAldolica.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DAldolica.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparar', titulo: 'Segurança', resumo: 'Fichas e EPI.' },
    { id: 'base', fase: 'Preparar', titulo: 'Base', resumo: 'NaOH, água e etanol.' },
    { id: 'prever', fase: 'Preparar', titulo: 'Prever', resumo: 'Quantos por acetona?' },
    { id: 'medir', fase: 'Preparar', titulo: 'Medir', resumo: 'Dois para um.', detalhe: '$n = \\dfrac{V \\cdot d}{M}$. Benzaldeído: 1,0401 g/mL e 106,1 g/mol. Acetona: 0,7845 g/mL e 58,08 g/mol.' },
    { id: 'juntar', fase: 'Reagir', titulo: 'Juntar', resumo: 'Metade por vez, 20 a 25 °C.', detalhe: '$\\ce{2 C6H5CHO + CH3COCH3 ->[NaOH] (C6H5CH=CH)2CO + 2 H2O}$' },
    { id: 'filtrar', fase: 'Separar', titulo: 'Filtrar e lavar', resumo: 'Até o papel não azular.' },
    { id: 'pesar', fase: 'Separar', titulo: 'Secar e pesar', resumo: 'Rendimento do bruto.' },
    { id: 'recristalizar', fase: 'Separar', titulo: 'Recristalizar', resumo: 'Acetato de etila quente.' },
    { id: 'fusao', fase: 'Conferir', titulo: 'Fusão', resumo: 'Bruto e cristais.' },
    { id: 'rmn', fase: 'Conferir', titulo: 'RMN', resumo: 'Cis ou trans?', detalhe: '$J = \\Delta\\delta \\times 250\\ \\text{Hz}$' },
    { id: 'residuos', fase: 'Conferir', titulo: 'Resíduos', resumo: 'Três bombonas.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const contaT = $derived(b.misturada
    ? `$n_{\\text{benz}} = \\dfrac{${tex(b.benz, 2)} \\times 1{,}0401}{106{,}1} = ${tex(molBenz(b.benz) * 1000, 1)}\\ \\text{mmol}$; $n_{\\text{acet}} = \\dfrac{${tex(b.acet, 2)} \\times 0{,}7845}{58{,}08} = ${tex(molAcet(b.acet) * 1000, 1)}\\ \\text{mmol}$. O menor entre $n_{\\text{benz}}/2$ e $n_{\\text{acet}}$, vezes 234,3 g/mol: ${tex(b.teorico, 2)} g.`
    : 'Meça os dois reagentes para ver a conta com os seus números.');
  const contaR = $derived(b.rendimento !== null ? `$\\dfrac{${tex(b.pesagem!.g, 2)}}{${tex(b.teorico, 2)}} \\times 100 = ${tex(b.rendimento * 100, 0)}\\%$` : 'A massa seca dividida pela massa possível. Pese para ver com o seu número.');
  const faixa = (f: [number, number] | null) => (f ? `${fmt(f[0], 0)}–${fmt(f[1], 0)} °C` : '—');
  const linhas = $derived([
    { nome: 'Proporção', seu: b.misturada ? `${fmt(b.razao, 2)} : 1` : '—', ref: '2 : 1' },
    { nome: 'Bruto', seu: b.pesagem ? `${fmt(b.pesagem.g, 2)} g${b.pesagem.umido ? ' (molhado)' : ''}` : '—', ref: b.misturada ? `até ${fmt(b.teorico, 2)} g` : 'depende da medida' },
    { nome: 'Rendimento bruto', seu: b.rendimento !== null ? `${fmt(b.rendimento * 100, 0)}%` : '—', ref: '90 a 94%' },
    { nome: 'Cristais', seu: b.puro ? `${fmt(b.puro.g, 2)} g` : '—', ref: '80% do bruto' },
    { nome: 'Fusão, bruto', seu: faixa(b.pfBruto), ref: '104–107 °C' },
    { nome: 'Fusão, cristais', seu: faixa(b.pfPuro), ref: '110–111 °C' },
    { nome: 'J do dubleto', seu: b.J !== null ? `${fmt(b.J, 1)} Hz` : '—', ref: b.J !== null ? '15,9 Hz' : 'aparece depois' },
  ]);
  const csv = () => baixarCSV('aldolica-cruzada', ['medida;valor;referência', ...linhas.map((l) => `${l.nome};${l.seu};${l.ref}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    'm-lavar': b.erros.includes('semLavar') ? 'Você secou antes de a soda sair, e a fusão caiu.' : b.pfBruto ? `Lavado, o seu bruto fundiu em ${faixa(b.pfBruto)}.` : undefined,
    't-para': b.conv > 0.5 ? 'Na sua bancada, o amarelo apareceu sem aquecer.' : undefined,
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
        <p><strong>Objetivo:</strong> fazer dibenzalacetona, purificar e provar, pela fusão e pelo RMN, que é ela.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tente um para um, benzaldeído sobrando, a chapa parada ou o sólido sem lavar.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Dois líquidos incolores dão um sólido amarelo. De onde vem a cor?</strong> Meça, misture, junte a base e olhe.</p>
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
    <p class="legenda">Receita do Organic Syntheses em escala de 1/40. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Medidas</h3>
      <FusaoAldolica {b} />
      <RmnAldolica {b} />
      <button type="button" class="botao botao-secundario csv" disabled={!b.misturada} onclick={csv}>Baixar o caderno (CSV)</button>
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
      <p class="contas"><FormulaPopover rotulo="conta da massa possível" calculo={contaT} /> <FormulaPopover rotulo="conta do rendimento" calculo={contaR} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">Rendimentos e fusões de referência vêm do Organic Syntheses. O que sai fora de dois para um é simulado, com repartição estatística.</p>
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
