<script lang="ts">
  // ============================================================
  // BancadaGas.svelte — volume molar do hidrogênio: magnésio, ácido e um tubo invertido.
  // Estado e regras: src/lab/motor/volume-molar-gas.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/volume-molar-gas.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaGas, ETAPAS, NOMES_ERROS } from '../../../lab/motor/volume-molar-gas.svelte';
  import { M_MG, R, molMg } from '../../../lab/modelos/volume-molar';
  import GraficoGas from './GraficoGas.svelte';
  import LupaGas from './LupaGas.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaGas();
  let cena3D = $state<Promise<typeof import('./Bancada3DGas.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DGas.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparar', titulo: 'Segurança', resumo: 'Corrosivo e inflamável.' },
    { id: 'fita', fase: 'Preparar', titulo: 'Fita', resumo: 'Cortar, lixar, pesar.', detalhe: '$n_{\\ce{H2}} = n_{\\ce{Mg}} = \\dfrac{m}{24{,}305}$' },
    { id: 'prever', fase: 'Preparar', titulo: 'Prever', resumo: 'Quantos mL de gás?' },
    { id: 'montar', fase: 'Recolher', titulo: 'Encher', resumo: 'Ácido embaixo, água em cima.' },
    { id: 'reagir', fase: 'Recolher', titulo: 'Inverter', resumo: 'O gás sobe e fica.', detalhe: '$\\ce{Mg + 2 H+ -> Mg^2+ + H2 ^}$' },
    { id: 'nivelar', fase: 'Recolher', titulo: 'Nivelar', resumo: 'Dentro igual a fora.', detalhe: '$P_\\text{gás} = P_\\text{atm} - \\rho g h$' },
    { id: 'contas', fase: 'Calcular', titulo: 'Vapor', resumo: 'Tirar a parte da água.', detalhe: '$P_{\\ce{H2}} = P_\\text{atm} - P_{\\ce{H2O}}$' },
    { id: 'repetir', fase: 'Calcular', titulo: 'Repetir', resumo: 'Três pontos, uma reta.' },
    { id: 'residuos', fase: 'Calcular', titulo: 'Resíduos', resumo: 'Ainda é ácido.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const contaR = $derived.by(() => {
    if (b.lido === null || b.desconta === null) return 'Leia o volume e decida sobre o vapor para ver a conta.';
    const n = molMg(b.massa), T = b.amb.T_C + 273.15;
    return `$n = \\dfrac{${tex(b.massa, 4)}}{${tex(M_MG, 3)}} = ${tex(n * 1000, 3)} \\times 10^{-3}\\ \\text{mol}$. $R = \\dfrac{${tex(b.P_H2, 1)} \\times 0{,}0${tex(b.lido * 10, 0).padStart(3, '0')}}{${tex(n * 1000, 3)} \\times 10^{-3} \\times ${tex(T, 1)}} = ${tex(b.r(b.medidas[0]), 2)}\\ \\text{J/(mol K)}$, com kPa e L.`;
  });
  const contaV = $derived(b.lido !== null && b.desconta !== null
    ? `$V_m = \\dfrac{V}{n} \\cdot \\dfrac{P_{\\ce{H2}}}{P_\\text{atm}} = ${tex(b.vm(b.medidas[0]), 1)}\\ \\text{L/mol}$, o volume que um mol do gás seco teria à pressão da sala.`
    : 'Termine a primeira medida para ver a conta.');
  const linhas = $derived([
    ...b.medidas.map((m, i) => ({ nome: `Fita ${i + 1}: ${fmt(m.g, 4)} g`, seu: `${fmt(m.V, 1)} mL`, ref: b.desconta === null ? '' : `R = ${fmt(b.r(m), 2)}` })),
    { nome: 'Seu palpite', seu: b.previsto ? `${b.palpite} mL` : '—', ref: '' },
    { nome: 'Volume molar na sala', seu: b.desconta !== null ? `${fmt(b.Vmedio!, 1)} L/mol` : '—', ref: `ideal ${fmt(b.Videal, 1)}` },
    { nome: 'R médio, J/(mol K)', seu: b.desconta !== null ? fmt(b.Rmedio!, 2) : '—', ref: fmt(R, 3) },
  ]);
  const csv = () => baixarCSV('volume-molar-gas', ['medida;seu valor;referência', ...linhas.map((l) => `${l.nome};${l.seu};${l.ref}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-desnivel': b.erros.includes('desnivel') ? 'Você leu com desnível: era essa coluna que faltou zerar.' : undefined,
    'm-excesso': b.pesada ? `A sua fita tinha ${fmt(molMg(b.massa) * 1000, 2)} mmol: bastavam ${fmt(molMg(b.massa) * 2000, 1)} dos 60 mmol de ácido.` : undefined,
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
        <p><strong>Objetivo:</strong> medir o volume de um mol de hidrogênio nesta sala, e achar R.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> não lixe, corte demais, leia quente, com bolhas, com desnível ou esqueça o vapor.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Quanto espaço ocupa um mol de gás?</strong> Um pedacinho de metal e um tubo com água respondem.</p>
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
    <p class="legenda">Roteiro do Los Medanos College. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Níveis e a reta</h3>
      <GraficoGas {b} tipo="nivel" />
      <GraficoGas {b} tipo="reta" />
      <LupaGas />
      <button type="button" class="botao botao-secundario csv" disabled={b.lido === null} onclick={csv}>Baixar o caderno (CSV)</button>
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
      <p class="contas"><FormulaPopover rotulo="conta do volume molar" calculo={contaV} /><FormulaPopover rotulo="conta de R" calculo={contaR} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">Temperatura e pressão da sala, óxido, aquecimento e bolhas são simulados. As duas repetições já vêm feitas com cuidado.</p>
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
