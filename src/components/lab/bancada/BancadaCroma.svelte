<script lang="ts">
  // ============================================================
  // BancadaCroma.svelte — cromatografia de aminoácidos em papel, revelada com ninidrina.
  // Estado e regras: src/lab/motor/cromatografia-aminoacidos.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/cromatografia-aminoacidos.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaCroma, ETAPAS, NOMES_ERROS } from '../../../lab/motor/cromatografia-aminoacidos.svelte';
  import { AA } from '../../../lab/modelos/cromatografia-papel';
  import FolhaCroma from './FolhaCroma.svelte';
  import LupaCroma from './LupaCroma.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaCroma();
  let cena3D = $state<Promise<typeof import('./Bancada3DCroma.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DCroma.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparar', titulo: 'Segurança', resumo: 'Fichas e luvas.' },
    { id: 'riscar', fase: 'Preparar', titulo: 'Riscar', resumo: 'Lápis, a 1,5 cm.' },
    { id: 'aplicar', fase: 'Preparar', titulo: 'Aplicar', resumo: 'Duas gotas em cada marca.' },
    { id: 'prever', fase: 'Preparar', titulo: 'Prever', resumo: 'Quem sobe mais?' },
    { id: 'enrolar', fase: 'Correr', titulo: 'Enrolar', resumo: 'Com um vão.' },
    { id: 'cuba', fase: 'Correr', titulo: 'Cuba', resumo: 'Eluente abaixo da base.' },
    { id: 'correr', fase: 'Correr', titulo: 'Correr', resumo: '10 cm de subida.' },
    { id: 'revelar', fase: 'Ler', titulo: 'Revelar', resumo: 'Ninidrina e calor.', detalhe: 'Duas ninidrinas para cada aminoácido. Saem $\\ce{CO2}$ e um aldeído; fica o corante roxo.' },
    { id: 'medir', fase: 'Ler', titulo: 'Medir', resumo: 'Régua sobre as manchas.', detalhe: '$R_f = \\dfrac{d_\\text{mancha}}{d_\\text{eluente}}$' },
    { id: 'identificar', fase: 'Ler', titulo: 'Identificar', resumo: 'Na mesma folha.' },
    { id: 'residuos', fase: 'Ler', titulo: 'Resíduos', resumo: 'Orgânicos e sólidos.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const contaR = $derived(b.rfDe(5) !== null
    ? `Desconhecido: $R_f = \\dfrac{${tex(b.medidas[5]!, 1)}}{${tex(b.frente, 1)}} = ${tex(b.rfDe(5)!, 2)}$.`
    : 'Meça as manchas para ver a conta com os seus números.');
  const linhas = $derived([...AA.map((a, i) => ({ nome: a.nome, seu: b.rfDe(i) !== null ? fmt(b.rfDe(i)!, 2) : '—', ref: fmt(a.rf, 2) })), { nome: 'Desconhecido', seu: b.rfDe(5) !== null ? fmt(b.rfDe(5)!, 2) : '—', ref: b.acertou ? AA[b.quem].nome.toLowerCase() : '?' }]);
  const csv = () => baixarCSV('cromatografia-aminoacidos', ['aminoácido;Rf;Rf publicado', ...linhas.map((l) => `${l.nome};${l.seu};${l.ref}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    'm-digital': b.digital && b.cor >= 1 ? 'Na sua folha apareceram duas: você mexeu nela sem luva.' : undefined,
    't-leucina': b.rfDe(0) !== null && b.rfDe(4) !== null ? `Na sua folha: leucina ${fmt(b.rfDe(4)!, 2)} e lisina ${fmt(b.rfDe(0)!, 2)}.` : undefined,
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
        <p><strong>Objetivo:</strong> descobrir qual dos cinco aminoácidos é o desconhecido.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> toque sem luva, encoste as bordas, mergulhe a base ou esqueça o calor.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Seis manchas invisíveis no papel. Uma delas é um desconhecido.</strong> Qual?</p>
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
    <p class="legenda">Roteiro do Skyline College, com outro eluente e outras amostras. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">A folha</h3>
      <FolhaCroma {b} />
      <LupaCroma {b} />
      <button type="button" class="botao botao-secundario csv" disabled={!b.medidos} onclick={csv}>Baixar o caderno (CSV)</button>
    </section>
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <div class="rolavel" role="region" aria-label="Valores medidos e esperados"><table>
        <thead><tr><th>Amostra</th><th>Seu Rf</th><th>Publicado</th></tr></thead>
        <tbody>
          {#each linhas as l}
            <tr><td>{l.nome}</td><td class="mono">{l.seu}</td><td>{l.ref}</td></tr>
          {/each}
        </tbody>
      </table></div>
      <p class="contas"><FormulaPopover rotulo="conta do Rf" calculo={contaR} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">Os valores publicados (Giri e Rao, 1953) são de papel circular e servem de guia: aqui a folha é vertical, e o Rf pode ser outro. Por isso a comparação é com os padrões da mesma folha.</p>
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
