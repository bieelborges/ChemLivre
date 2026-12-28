<script lang="ts">
  // ============================================================
  // BancadaCondutividade.svelte — bancada de reações em solução: prever precipitados em tubos e seguir
  // Ba(OH)2 + H2SO4 pela condutividade. Estado e regras: src/lab/motor/precipitacao-condutividade.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/precipitacao-condutividade.json';
  import { url } from '../../../lib/caminhos';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaCondutividade, ETAPAS, NOMES_ERROS, SIM, V_EQ } from '../../../lab/motor/precipitacao-condutividade.svelte';
  import { solucao, textoCondutividade } from '../../../lab/modelos/condutividade-precipitacao';
  import CurvaCondutividade from './CurvaCondutividade.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaCondutividade(2026);
  let cena3D = $state<Promise<typeof import('./Bancada3DCondutividade.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DCondutividade.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Fichas e EPI.' },
    { id: 'tubos', fase: 'Tubos', titulo: 'Prever e misturar', resumo: 'Três pares: turva ou não?', detalhe: 'Volumes iguais a 0,010 mol/L: cada íon cai à metade. $Q = [\\ce{Ag+}][\\ce{Cl-}] = (5{,}0\\times10^{-3})^2 = 2{,}5\\times10^{-5}$, muito acima de $K_{ps} = 1{,}77\\times10^{-10}$.' },
    { id: 'celula', fase: 'Condutividade', titulo: 'Célula', resumo: 'Calibrar no KCl e lavar.' },
    { id: 'bureta', fase: 'Condutividade', titulo: 'Bureta', resumo: 'H₂SO₄ 0,1000 mol/L.' },
    { id: 'montar', fase: 'Condutividade', titulo: 'Béquer', resumo: '100 mL de Ba(OH)₂ 0,0100 mol/L.' },
    { id: 'descida', fase: 'Condutividade', titulo: 'Descida', resumo: 'Os íons viram sólido e água.', detalhe: '$\\ce{Ba^2+ + 2 OH- + 2 H+ + SO4^2- -> BaSO4(s) + 2 H2O(l)}$' },
    { id: 'minimo', fase: 'Condutividade', titulo: 'Mínimo', resumo: 'Gota a gota: a lâmpada apaga.', detalhe: `$V = \\dfrac{100{,}0\\ \\text{mL} \\times 0{,}0100\\ \\text{mol/L}}{0{,}1000\\ \\text{mol/L}} = ${tex(V_EQ, 2)}\\ \\text{mL}$` },
    { id: 'subida', fase: 'Condutividade', titulo: 'Subida', resumo: 'Sobra H⁺.' },
    { id: 'equivalencia', fase: 'Resultado', titulo: 'Equivalência', resumo: 'Cruzamento das duas retas.' },
    { id: 'residuos', fase: 'Resultado', titulo: 'Resíduo', resumo: 'Bário: bombona de metais.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const r = $derived(b.resultado);
  const min = $derived(b.vAcido > V_EQ && b.pontos.length ? b.pontos.reduce((m, p) => (p.k < m.k ? p : m)) : null);
  const calcC = $derived(r
    ? `Na equivalência há um $\\ce{H2SO4}$ para cada $\\ce{Ba(OH)2}$:\n$c = \\dfrac{${tex(r.v, 2)} \\times 0{,}1000}{100{,}0} = ${tex(r.c, 5)}\\ \\text{mol/L}$`
    : 'Na equivalência há um $\\ce{H2SO4}$ para cada $\\ce{Ba(OH)2}$: $c_{base} = \\dfrac{V_{eq}\\, c_{ácido}}{V_{base}}$. Marque o cruzamento para ver com os seus números.');
  const calcDil = 'O ácido também acrescenta água, e isso sozinho já baixaria a leitura. Para as retas ficarem retas, cada ponto é multiplicado por $\\dfrac{100 + V}{100}$. O visor mostra o valor sem correção.';
  const acertos = $derived(b.tubos.filter((t) => t.previsao === t.real).length);
  const linhas = $derived([
    { nome: 'κ inicial', seu: b.pontos.length ? textoCondutividade(b.pontos[0].k) : '—', ref: '5,23 mS/cm (soma dos íons)' },
    { nome: 'κ no mínimo', seu: min ? textoCondutividade(min.k) : '—', ref: 'perto de zero' },
    { nome: 'Equivalência', seu: r ? `${fmt(r.v, 2)} mL` : '—', ref: `${fmt(V_EQ, 2)} mL` },
    { nome: 'c do Ba(OH)₂', seu: r ? `${fmt(r.c, 5)} mol/L` : '—', ref: `${fmt(SIM.c_baoh2_mol_L, 4)} mol/L (rótulo)` },
  ]);
  const csv = () => baixarCSV('precipitacao-condutividade', ['V H2SO4 (mL);kappa lida (mS/cm);kappa corrigida (mS/cm)', ...b.pontos.map((p) => `${fmt(p.v, 2)};${fmt(p.k, 4)};${fmt(p.kc, 4)}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const nada = b.tuboDoPar('nacl', 'kno3');
    return {
      't-hcl': min ? `No seu béquer, com H₂SO₄, a leitura chegou a ${textoCondutividade(min.k)}.` : undefined,
      't-na2so4': b.pontos.length ? `Você começou em ${textoCondutividade(b.pontos[0].k)}: três quartos disso eram do OH⁻.` : undefined,
      'm-nada': nada ? `No seu tubo, ficou límpido. Você tinha previsto ${nada.previsao === 'limpido' ? 'isso mesmo' : 'que turvaria'}.` : undefined,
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
        <p><strong>Objetivo:</strong> prever quais misturas formam sólido e achar, pela condutividade, quanto ácido consome todo o Ba(OH)₂.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado. Experimente outros pares de tubos, a célula sem lavar ou a torneira toda aberta no mínimo.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>A lâmpada apaga quando você junta ácido a uma base. Para onde foram os íons?</strong> Misture, pingue e siga cada um deles.</p>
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
    <p class="legenda">A parte do béquer é adaptada de uma <a href="https://www.colorado.edu/lab/lecture-demo-manual/e790-prep-notes" target="_blank" rel="noopener">demonstração da University of Colorado Boulder</a> (em inglês). Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Curva de condutividade</h3>
      <CurvaCondutividade {b} />
      <p class="legenda">Descida: Ba²⁺ e OH⁻ sumindo. Subida: H⁺ sobrando. Valores corrigidos da diluição.</p>
      <button type="button" class="botao botao-secundario csv" disabled={b.pontos.length < 2} onclick={csv}>Baixar os pontos (CSV)</button>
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
      <p class="mono">{b.tubos.length ? b.tubos.map((t) => `${solucao(t.a).formula} + ${solucao(t.b).formula}: ${t.real === 'turvo' ? 'sólido' : 'nada'}`).join(' · ') : 'tubos: —'}</p>
      {#if b.tubos.length}<p class="mono">previsões certas: {acertos} de {b.tubos.length}</p>{/if}
      <p class="contas"><FormulaPopover rotulo="conta da concentração" calculo={calcC} /> <FormulaPopover rotulo="correção da diluição" calculo={calcDil} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">Os valores esperados somam os íons à diluição infinita. Numa medida real, a 0,01 mol/L, a leitura fica alguns por cento abaixo. Teoria: <a href={url('/quimica-geral/reacoes-em-solucao')}>reações em solução</a>.</p>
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
