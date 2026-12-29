<script lang="ts">
  // ============================================================
  // BancadaMedidas.svelte — medidas, algarismos significativos e densidade.
  // Estado e regras: src/lab/motor/medidas-e-densidade.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/medidas-e-densidade.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaMedidas, CILINDROS, ETAPAS, NOMES_ERROS } from '../../../lab/motor/medidas-e-densidade.svelte';
  import { METAIS, RHO_AGUA, VIDRARIAS, amplitude, media } from '../../../lab/modelos/medidas-densidade';
  import GraficoMed from './GraficoMed.svelte';
  import LupaMed from './LupaMed.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaMedidas();
  let cena3D = $state<Promise<typeof import('./Bancada3DMedidas.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DMedidas.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);


  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'prever', fase: 'Água', titulo: 'Prever', resumo: 'Em qual vidraria confiar?' },
    { id: 'tarar', fase: 'Água', titulo: 'Tarar', resumo: 'Só a água conta.' },
    { id: 'agua', fase: 'Água', titulo: 'Medir', resumo: '3 vidrarias, 3 vezes.', detalhe: '$V = \\dfrac{m_\\text{água}}{\\rho_\\text{água}}$, com $\\rho = 0{,}9982\\ \\text{g/mL}$ a 20 °C.' },
    { id: 'metais', fase: 'Metal', titulo: 'Deslocar', resumo: 'O nível que sobe é o volume.', detalhe: '$V = V_2 - V_1$' },
    { id: 'encaixar', fase: 'Metal', titulo: 'Identificar', resumo: 'Densidade contra a tabela.', detalhe: '$\\rho = \\dfrac{m}{V_2 - V_1}$' },
    { id: 'guardar', fase: 'Metal', titulo: 'Guardar', resumo: 'Água limpa: para onde?' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const contaV = $derived.by(() => {
    const m = b.massas.pipeta[0] ?? b.massas.proveta[0] ?? b.massas.bequer[0];
    return m ? `$V = \\dfrac{${tex(m, 4)}}{${tex(RHO_AGUA, 4)}} = ${tex(m / RHO_AGUA, 2)}\\ \\text{mL}$. A massa tem seis algarismos: quem erra é a vidraria.` : 'Meça a água para ver a conta.';
  });
  const contaR = $derived.by(() => {
    const c = CILINDROS.find((x) => b.volume(x.id) !== null);
    if (!c) return 'Meça um cilindro para ver a conta.';
    const m = b.medidas[c.id]!, V = b.volume(c.id)!;
    return `$V = ${tex(m.v2!, 1)} - ${tex(m.v1!, 1)} = ${tex(V, 1)}\\ \\text{mL}$ e $\\rho = \\dfrac{${tex(m.m, 4)}}{${tex(V, 1)}} = ${b.densidadeTexto(c.id).replace(',', '{,}')}\\ \\text{g/mL}$. O volume tem menos algarismos, e é ele que manda.`;
  });
  const linhas = $derived([
    ...VIDRARIAS.map((v) => { const x = b.volumes(v.id); return { nome: v.nome, seu: x.length ? `${fmt(media(x), 2)} mL (espalha ${fmt(amplitude(x), 2)})` : '—', ref: `10 ± ${fmt(v.tol_mL, 2)} mL` }; }),
    ...CILINDROS.map((c) => { const n = b.nomes[c.id]; return { nome: `Cilindro ${c.id}`, seu: b.volume(c.id) !== null ? `${b.densidadeTexto(c.id)} g/mL` : '—', ref: n ? `${n}: ${fmt(METAIS.find((m) => m.id === n)!.rho, 2)}` : '?' }; }),
  ]);
  const csv = () => baixarCSV('medidas-e-densidade', ['medida;seu valor;referência', ...linhas.map((l) => `${l.nome};${l.seu};${l.ref}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-parcela': b.volume('A') !== null ? `Na sua bancada, o cilindro A deslocou ${fmt(b.volume('A')!, 1)} mL, e a densidade ficou em ${b.densidadeTexto('A')} g/mL.` : undefined,
    'm-tara': b.erros.includes('paralaxe') ? 'Você anotou um menisco lido fora do nível: era esse tipo de erro.' : undefined,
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
        <p><strong>Objetivo:</strong> comparar três vidrarias e dar nome a três cilindros de metal.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> esqueça a tara, leia o menisco de cima, solte o cilindro na vertical ou deixe a bolha.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Três cilindros de metal, quase a mesma massa.</strong> Qual é qual, sem riscar nem dissolver?</p>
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



  <section class="cartao" aria-labelledby="t-met">
    <h3 id="t-met">Metodologia</h3>
    <p class="legenda">Água por medida direta e metal por deslocamento, como no roteiro do Skyline College. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Volumes e densidades</h3>
      <GraficoMed {b} tipo="agua" />
      <GraficoMed {b} tipo="metais" />
      <LupaMed />
      <button type="button" class="botao botao-secundario csv" disabled={!b.tarada} onclick={csv}>Baixar o caderno (CSV)</button>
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
      <p class="contas"><FormulaPopover rotulo="conta do volume" calculo={contaV} /><FormulaPopover rotulo="conta da densidade" calculo={contaR} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">“Espalha” é a distância entre a maior e a menor medida. Os desvios são simulados, sempre dentro da tolerância de cada vidraria.</p>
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
