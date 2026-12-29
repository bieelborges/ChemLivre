<script lang="ts">
  // ============================================================
  // BancadaCorrosao.svelte — corrosão galvânica: três pregos em gel com indicadores.
  // Estado e regras: src/lab/motor/corrosao-galvanica.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/corrosao-galvanica.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaCorrosao, CHAVES, ETAPAS, NOMES_ERROS, SIM } from '../../../lab/motor/corrosao-galvanica.svelte';
  import { E0, PLACAS, cor, type Cor, type Placa } from '../../../lab/modelos/corrosao-galvanica';
  import { ZONAS } from '../../../lab/cena/zonasPrego';
  import GraficoCorrosao from './GraficoCorrosao.svelte';
  import PlacasCorrosao from './PlacasCorrosao.svelte';
  import LupaCorrosao from './LupaCorrosao.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaCorrosao();
  let cena3D = $state<Promise<typeof import('./Bancada3DCorrosao.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DCorrosao.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparar', titulo: 'Segurança', resumo: 'Ferricianeto longe de ácido.' },
    { id: 'pregos', fase: 'Preparar', titulo: 'Pregos', resumo: 'Lixar, dobrar, enrolar.' },
    { id: 'gel', fase: 'Preparar', titulo: 'Gel', resumo: 'Sal, ágar e indicadores.' },
    { id: 'prever', fase: 'Revelar', titulo: 'Prever', resumo: 'Azul, rosa ou sem cor?' },
    { id: 'verter', fase: 'Revelar', titulo: 'Verter', resumo: 'Morno, quase firmando.' },
    { id: 'esperar', fase: 'Revelar', titulo: 'Esperar', resumo: 'As cores nascem no lugar.', detalhe: '$\\ce{Fe -> Fe^2+ + 2 e-}$ (azul) e $\\ce{O2 + 2 H2O + 4 e- -> 4 OH-}$ (rosa)' },
    { id: 'comparar', fase: 'Explicar', titulo: 'Explicar', resumo: 'Onde as retas se cruzam.', detalhe: '$I_\\text{oxidação} = I_\\text{redução}$' },
    { id: 'residuos', fase: 'Explicar', titulo: 'Resíduos', resumo: 'Gel nos sólidos.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas ----------
  let aberta = $state<Placa>('dobrado');
  const contaCu = `$\\Delta E^\\circ = E^\\circ_{\\ce{O2/OH-}} - E^\\circ_{\\ce{Fe^2+/Fe}} = ${tex(E0.O2, 3)} - (${tex(E0.Fe, 3)}) = ${tex(E0.O2 - E0.Fe, 3)}\\ \\text{V}$. Positivo: o ferro cede elétrons ao oxigênio espontaneamente. O cobre não muda essa força; ele oferece uma superfície onde o oxigênio reage mais depressa.`;
  const contaZn = `$E^\\circ_{\\ce{Zn^2+/Zn}} = ${tex(E0.Zn, 4)}\\ \\text{V}$, menor que $${tex(E0.Fe, 3)}\\ \\text{V}$ do ferro. Encostados, a diferença é de $${tex(E0.Fe - E0.Zn, 3)}\\ \\text{V}$ e os elétrons vão do zinco para o ferro.`;
  const NOME: Record<Cor, string> = { azul: 'azul', rosa: 'rosa', nada: 'sem cor' };
  const linhas = $derived(PLACAS.flatMap((p) => ZONAS[p.id].map((z) => ({
    nome: `${p.nome}: ${z.nome}`, seu: b.previsao[`${p.id}-${z.id}`] ? NOME[b.previsao[`${p.id}-${z.id}`]!] : '—',
    ref: b.min < SIM.min_total ? '—' : b.misturado ? 'borrado' : !b.sal ? 'quase nada' : NOME[b.corDe(p.id, z.id)], certo: b.min >= SIM.min_total && b.previsao[`${p.id}-${z.id}`] === cor(p.id, z.id),
  }))));
  const csv = () => baixarCSV('corrosao-galvanica', ['região;previsão;apareceu', ...linhas.map((l) => `${l.nome};${l.seu};${l.ref}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-dobra': b.previsao['dobrado-dobra'] ? `Na dobra você previu: ${NOME[b.previsao['dobrado-dobra']]}.` : undefined,
    'm-agar': b.misturado ? 'Você fez o gel sem ágar, e as cores se borraram.' : undefined,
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
        <p><strong>Objetivo:</strong> descobrir, em três pregos, onde o ferro se perde e o que o protege.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> enrole sem lixar, esqueça o sal ou o ágar, pingue no gel fervendo ou deixe endurecer.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Um prego dobrado enferruja igual em todo lugar?</strong> Um gel que muda de cor mostra a resposta.</p>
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
    <p class="legenda">Roteiro da Universidade de Illinois. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">As três placas</h3>
      <p class="legenda">Sua previsão</p>
      <PlacasCorrosao {b} mostra="previsao" />
      <p class="legenda">O que apareceu</p>
      <PlacasCorrosao {b} mostra="real" />
      <div class="contas" role="group" aria-label="Placa no gráfico">{#each PLACAS as p}<button type="button" class="botao botao-secundario" aria-pressed={aberta === p.id} onclick={() => (aberta = p.id)}>{p.nome}</button>{/each}</div>
      <GraficoCorrosao placa={aberta} />
      <LupaCorrosao />
      <button type="button" class="botao botao-secundario csv" disabled={b.min < SIM.min_total} onclick={csv}>Baixar o caderno (CSV)</button>
    </section>
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <div class="rolavel" role="region" aria-label="Previsão e resultado por região"><table>
        <thead><tr><th>Região</th><th>Previsão</th><th>Apareceu</th></tr></thead>
        <tbody>
          {#each linhas as l}
            <tr><td>{l.nome}</td><td>{l.seu}{l.certo ? ' ✓' : ''}</td><td>{l.ref}</td></tr>
          {/each}
        </tbody>
      </table></div>
      {#if b.min >= SIM.min_total}<p><strong>{b.acertos} de {CHAVES.length}</strong> regiões previstas.</p>{/if}
      <p class="contas"><FormulaPopover rotulo="ferro e oxigênio" calculo={contaCu} /><FormulaPopover rotulo="zinco e ferro" calculo={contaZn} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">O ritmo das cores e as temperaturas do gel são simulados: no roteiro de origem, as placas ficam até o dia seguinte.</p>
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
  .contas [aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  .contas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .msg { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); }
  .msg.erro { background: var(--erro-suave); color: var(--erro); }
  .msg.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: var(--espaco-1) var(--espaco-2); border-bottom: var(--borda-fina) solid var(--borda); }
  .principal { display: grid; grid-template-columns: minmax(0, 1fr); }
  .poster { display: grid; min-width: 0; gap: var(--espaco-2); justify-items: start; padding: var(--espaco-4); border-radius: var(--raio-md); background: var(--fundo); }
  .poster p { margin: 0; max-width: 62ch; }
  .lousas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  @media (max-width: 700px) { .principal { margin-inline: calc(var(--espaco-2) * -1); } }
  .recomecar, .csv { justify-self: start; }
</style>
