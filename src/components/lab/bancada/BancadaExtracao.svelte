<script lang="ts">
  // ============================================================
  // BancadaExtracao.svelte — bancada da extração ácido-base: três sólidos misturados,
  // separados no funil pelo pH e conferidos por CCD e ponto de fusão.
  // Estado e regras: src/lab/motor/extracao-acido-base.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/extracao-acido-base.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaExtracao, ERROS, ETAPAS, NOME, PROTO } from '../../../lab/motor/extracao-acido-base.svelte';
  import { COMPOSTOS, CONC_BIC, distribuicaoAmina, misturaDe, restaNaOrganica, SOLVENTES } from '../../../lab/modelos/extracao-acido-base';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';
  import PlacaCcd from './PlacaCcd.svelte';

  const b = new BancadaExtracao(2026);
  let cena3D = $state<Promise<typeof import('./Bancada3DExtracao.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DExtracao.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const n0 = misturaDe(PROTO.massa_mistura_g);
  const [Vo, Va] = [PROTO.volume_solvente_mL, PROTO.porcao_mL];
  const D6 = distribuicaoAmina(dados.compostos.na.pKa, PROTO.hcl_forte_mol_L);
  const q3 = 100 * restaNaOrganica(D6, Vo, Va, 3);
  const q1 = 100 * restaNaOrganica(D6, Vo, 3 * Va, 1);
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Fichas, EPI e capela.' },
    { id: 'pesar', fase: 'Preparo', titulo: 'Pesar', resumo: '≈ 3,0 g da mistura.', detalhe: `1,0 g de cada: ${tex(n0.ab, 1)} mmol de ácido benzoico, ${tex(n0.na, 1)} mmol de 4-nitroanilina e ${tex(n0.nf, 1)} mmol de naftaleno.` },
    { id: 'dissolver', fase: 'Preparo', titulo: 'Dissolver', resumo: `${Vo} mL de solvente, no funil.` },
    { id: 'previsao', fase: 'Extração', titulo: 'Prever', resumo: 'Água em cima ou embaixo?' },
    { id: 'bicarbonato', fase: 'Extração', titulo: 'NaHCO₃', resumo: `2 porções de ${Va} mL.`, perigo: true, detalhe: `$\\ce{C6H5CO2H + HCO3- -> C6H5CO2- + H2O + CO2 ^}$ Cada porção leva ${tex(CONC_BIC * Va, 1)} mmol de bicarbonato.` },
    { id: 'acido', fase: 'Extração', titulo: 'HCl 6 mol/L', resumo: `3 porções de ${Va} mL.`, perigo: true, detalhe: `$q = \\dfrac{D V_\\text{org}}{D V_\\text{org} + V_\\text{aq}}$, com $D \\approx ${tex(D6, 2)}$. Três porções deixam ${tex(q3, 1)}% da amina; uma só, de 75 mL, deixaria ${tex(q1, 0)}%.` },
    { id: 'recolher', fase: 'Extração', titulo: 'Fase orgânica', resumo: 'Vai para o Erlenmeyer.' },
    { id: 'secar', fase: 'Recuperação', titulo: 'Secar', resumo: 'Na₂SO₄ anidro.' },
    { id: 'evaporar', fase: 'Recuperação', titulo: 'Evaporar', resumo: 'Sobra o naftaleno.' },
    { id: 'acidificar', fase: 'Recuperação', titulo: 'Béquer 1 + HCl', resumo: 'pH ≤ 2, no gelo.', detalhe: '$\\ce{C6H5CO2- + H3O+ -> C6H5CO2H v + H2O}$' },
    { id: 'basificar', fase: 'Recuperação', titulo: 'Béquer 2 + NaOH', resumo: 'pH ≥ 10, no gelo.', detalhe: '$\\ce{O2N-C6H4-NH3+ + OH- -> O2N-C6H4-NH2 v + H2O}$' },
    { id: 'filtrar', fase: 'Recuperação', titulo: 'Filtrar', resumo: 'Büchner a vácuo.' },
    { id: 'massas', fase: 'Análise', titulo: 'Pesar', resumo: 'Quanto voltou?' },
    { id: 'ccd', fase: 'Análise', titulo: 'CCD', resumo: 'Uma mancha = puro.' },
    { id: 'pf', fase: 'Análise', titulo: 'Ponto de fusão', resumo: '122, 147 e 80 °C.' },
    { id: 'residuos', fase: 'Análise', titulo: 'Resíduos', resumo: 'Cada um na sua bombona.', perigo: true },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    'm-secante': b.pfs[2] ? `Você ${b.secante ? 'secou a solução' : 'pulou o Na₂SO₄'}, e o naftaleno fundiu entre ${fmt(b.pfs[2].inicio, 1)} e ${fmt(b.pfs[2].fim, 1)} °C.` : undefined,
    't-nitro': b.porcoes.hcl > 0 && b.neutro ? `Você usou ${b.porcoes.hcl} porções de HCl ${b.concHcl} mol/L. No naftaleno restou ${fmt(100 - (b.pureza(2) ?? 100), 1)}% de impureza (em mol).` : undefined,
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
        <p><strong>Objetivo:</strong> separar os três sólidos com NaHCO₃ e HCl e provar, por CCD e ponto de fusão, que cada um está puro.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado. Experimente inverter a ordem, usar HCl 1 mol/L ou trocar o solvente.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Três sólidos misturados. Como separar sem destilar?</strong> Um é ácido, um é base e um não reage. Mude o pH da água e mande cada um para o seu béquer.</p>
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
    <p class="legenda">Sequência inspirada na separação da apostila de Química Orgânica Experimental da UFSC (QMC5230, 2013, Exp. 5, p. 38–39), com outros compostos. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <p class="mono">mistura: {b.mistura === null ? '—' : `${fmt(b.mistura, 4)} g`} · solvente: {b.solvente ? SOLVENTES[b.solvente].nome : '—'} · NaHCO₃: {b.porcoes.bic} porções · HCl: {b.porcoes.hcl} porções</p>
      <div class="rolavel" role="region" aria-label="Tabela dos três sólidos"><table>
        <thead><tr><th>Sólido</th><th>Massa</th><th>Recuperado</th><th>Ponto de fusão</th></tr></thead>
        <tbody>
          {#each COMPOSTOS as c, i}
            <tr>
              <td>{NOME[c]}</td>
              <td class="mono">{b.massas ? `${fmt(b.massas[i], 3)} g` : '—'}</td>
              <td class="mono">{b.massas ? `${fmt(b.recuperacao(i) ?? 0, 0)}%` : '—'}</td>
              <td class="mono">{b.pfs[i] ? `${fmt(b.pfs[i]!.inicio, 1)}–${fmt(b.pfs[i]!.fim, 1)} °C` : '—'}<br /><span class="legenda">CRC: {fmt(dados.compostos[c].pf_C, 1)} °C</span></td>
            </tr>
          {/each}
        </tbody>
      </table></div>
      {#if b.pfs.every(Boolean)}
        <p class="legenda">No modelo, a pureza foi de {COMPOSTOS.map((_, i) => `${fmt(b.pureza(i) ?? 0, 1)}%`).join(', ')} em mol, na ordem da tabela.</p>
      {/if}
      <p class="contas"><FormulaPopover rotulo="como se calcula o recuperado" calculo={'$\\dfrac{n_\\text{do composto no sólido}}{n_\\text{do composto na mistura}} \\times 100$. A impureza que veio junto não conta.'} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => ERROS[e] ?? e).join('; ')}.</p>{/if}
    </section>
    <section class="cartao" aria-labelledby="t-ccd">
      <h3 id="t-ccd">Placa de CCD</h3>
      <PlacaCcd estado={b.placa} manchas={b.manchas} rf={dados.simulacao.rf} />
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
  .recomecar { justify-self: start; }
</style>
