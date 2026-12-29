<script lang="ts">
  // ============================================================
  // BancadaChama.svelte — tela-mãe da bancada Teste de chama e espectros de linhas (Química Geral).
  // Estado e regras: src/lab/motor/teste-de-chama.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/teste-de-chama.json';
  import { url } from '../../../lib/caminhos';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaChama, ETAPAS, NOMES_ERROS } from '../../../lab/motor/teste-de-chama.svelte';
  import EspectroChama from './EspectroChama.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaChama();
  let cena3D = $state<Promise<typeof import('./Bancada3DChama.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DChama.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }

  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Fichas GHS, EPI e gás.' },
    { id: 'chama', fase: 'Preparo', titulo: 'Chama azul', resumo: 'Abrir o anel de ar até sumir o amarelo.' },
    { id: 'limpar', fase: 'Preparo', titulo: 'Limpar alça', resumo: 'HCl 6 M + chama até sumir Na⁺.' },
    { id: 'ensaio', fase: 'Espectro', titulo: 'Padrões', resumo: 'Testar metais e ler linhas/faixas.', detalhe: '$E = \\dfrac{hc}{\\lambda}$: para $\\ce{Na}$ ($589{,}59\\ \\text{nm}$), $E = 3{,}369\\times10^{-19}\\ \\text{J} = 2{,}103\\ \\text{eV}$.' },
    { id: 'vermelhas', fase: 'Desafios', titulo: 'Li × Sr', resumo: 'Separar duas chamas carmim pelas linhas.' },
    { id: 'mistura', fase: 'Desafios', titulo: 'Mistura Na + K', resumo: 'Revelar K⁺ com vidro azul ou espectroscópio.' },
    { id: 'encerrar', fase: 'Encerramento', titulo: 'Gás e resíduo', resumo: 'Fechar o gás; sais na bombona de metais.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  const calcEnergia = 'Para um fóton emitido no salto eletrônico:\n$E = \\dfrac{h\\,c}{\\lambda}$\nExemplos: $\\lambda = 589{,}59\\ \\text{nm} \\Rightarrow 3{,}369\\times10^{-19}\\ \\text{J}\\ (2{,}103\\ \\text{eV})$; $\\lambda = 670{,}78\\ \\text{nm} \\Rightarrow 2{,}961\\times10^{-19}\\ \\text{J}\\ (1{,}848\\ \\text{eV})$.';

  const csv = () => baixarCSV('teste-de-chama', [
    'Amostra;Cor (hex);Vidro cobalto;Espectroscopio;Lambda principal (nm);Energia (eV)',
    ...b.registros.map((r) => `${r.rotulo};${r.corHex};${r.cobalto ? 'sim' : 'nao'};${r.espectroscopio ? 'sim' : 'nao'};${r.lambdaPrincipalNm ? fmt(r.lambdaPrincipalNm, 2) : ''};${r.energiaEv ? fmt(r.energiaEv, 3) : ''}`),
  ]);

  const cartoes = $derived<CartaoDiscussao[]>(dados.discussao.cartoes as unknown as CartaoDiscussao[]);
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
        <p><strong>Experimento concluído.</strong> Veja o caderno de linhas e a discussão abaixo.</p>
      {:else if b.modo === 'tutorial' || b.ajudaVisivel}
        <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
      {:else if b.modo === 'sozinho'}
        <p><strong>Objetivo:</strong> ajustar a chama azul, limpar a alça, distinguir Li⁺ de Sr²⁺ pelas linhas e achar K⁺ na mistura com Na⁺.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> teste qualquer sal, deixe a alça suja de propósito ou feche o anel de ar para ver o contínuo amarelo.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Duas chamas vermelhas. É o mesmo metal?</strong> A cor engana; as linhas no espectroscópio não.</p>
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
        <p class="legenda" role="status">O 3D não carregou neste aparelho (WebGL). O espectroscópio, o fluxograma e a discussão continuam abaixo.</p>
        {@render lousas()}
      {/await}
    {/if}
  </section>

  <ListaSeguranca {reagentes} confirmado={b.fichasLidas} aoConfirmar={() => b.lerFichas()} />

  <section class="cartao" aria-labelledby="t-met">
    <h3 id="t-met">Metodologia</h3>
    <p class="legenda">Técnica baseada no roteiro da <a href="https://edu.rsc.org/resources/flame-tests-using-metal-salts/1875.article" target="_blank" rel="noopener">Royal Society of Chemistry</a>. Toque em “ver a conta” para ver $E = hc/\lambda$.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-esp">
      <h3 id="t-esp">Espectroscópio da bancada</h3>
      <EspectroChama {b} />
      <p class="legenda">Li, Na e K mostram linhas finas atômicas; Ca, Sr, Ba e Cu também exibem faixas moleculares largas (MOH e MCl).</p>
    </section>

    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <div class="rolavel" role="region" aria-label="Amostras testadas">
        <table>
          <thead><tr><th>Amostra</th><th>Cor</th><th>λ principal</th><th>E (eV)</th></tr></thead>
          <tbody>
            {#if b.registros.length === 0}
              <tr><td colspan="4" class="legenda">Nenhuma amostra levada à chama azul ainda.</td></tr>
            {:else}
              {#each b.registros as r}
                <tr>
                  <td>{r.rotulo}</td>
                  <td><span class="amostra-cor" style={`background:${r.corHex}`}></span> {r.cobalto ? 'cobalto' : 'direto'}</td>
                  <td class="mono">{r.lambdaPrincipalNm ? `${fmt(r.lambdaPrincipalNm, 2)} nm` : '—'}</td>
                  <td class="mono">{r.energiaEv ? fmt(r.energiaEv, 3) : '—'}</td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
      <p class="contas">
        <FormulaPopover rotulo="conta E = hc/λ" calculo={calcEnergia} />
        <button type="button" class="botao botao-secundario csv" disabled={b.registros.length === 0} onclick={csv}>Baixar leituras (CSV)</button>
      </p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">Ligações: <a href={url('/inorganica/estrutura-atomica')}>estrutura atômica</a> · <a href={url('/instrumental/emissao-atomica-icp-e-preparo')}>emissão atômica</a>.</p>
    </section>
  </div>

  <section class="cartao" aria-label="Discussão do experimento">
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
  .balao { padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-md); background: var(--destaque-suave); color: var(--texto); display: grid; gap: var(--espaco-2); justify-items: start; }
  .balao p { margin: 0; }
  .grade { display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(var(--espaco-6) * 5)), 1fr)); }
  .rolavel { overflow-x: auto; }
  .cartao { min-width: 0; display: grid; gap: var(--espaco-2); align-content: start; }
  .cartao h3, .cartao > p { margin: 0; }
  .contas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .msg { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); }
  .msg.erro { background: var(--erro-suave); color: var(--erro); }
  .msg.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  .amostra-cor { display: inline-block; width: 12px; height: 12px; border-radius: 50%; vertical-align: middle; border: 1px solid var(--borda); }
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
