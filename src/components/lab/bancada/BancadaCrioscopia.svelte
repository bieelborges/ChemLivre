<script lang="ts">
  // ============================================================
  // BancadaCrioscopia.svelte — massa molar pela queda do ponto de congelamento do cicloexano.
  // Estado e regras: src/lab/motor/crioscopia.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/crioscopia.json';
  import { url } from '../../../lib/caminhos';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaCrioscopia, ETAPAS, M_REAL, NOMES_ERROS } from '../../../lab/motor/crioscopia.svelte';
  import { KF, TF0 } from '../../../lab/modelos/crioscopia';
  import GraficoCrioscopia from './GraficoCrioscopia.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaCrioscopia(2026);
  let cena3D = $state<Promise<typeof import('./Bancada3DCrioscopia.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DCrioscopia.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'O solvente', titulo: 'Segurança', resumo: 'Fichas, EPI e capela.' },
    { id: 'solvente', fase: 'O solvente', titulo: 'Pesar', resumo: '20 g de cicloexano no tubo.' },
    { id: 'curva-puro', fase: 'O solvente', titulo: 'Gelo', resumo: 'Agitar e registrar.' },
    { id: 'ler-puro', fase: 'O solvente', titulo: 'Patamar', resumo: 'Ponto do solvente puro.' },
    { id: 'soluto', fase: 'A solução', titulo: 'Naftaleno', resumo: 'Derreter, pesar, juntar, lavar a parede.' },
    { id: 'curva-solucao', fase: 'A solução', titulo: 'Gelo de novo', resumo: 'Prever e registrar.' },
    { id: 'ler-quebra', fase: 'A solução', titulo: 'Quebra', resumo: 'Cruzamento das duas retas.', detalhe: '$\\Delta T = T_{puro} - T_{solução}$. Os dois valores vêm do mesmo termômetro: o erro fixo dele se cancela.' },
    { id: 'conta', fase: 'Resultado', titulo: 'Massa molar', resumo: 'A fração que dá g/mol.', detalhe: '$\\Delta T = K_f\\,b$ e $b = \\dfrac{m/M}{m_{solv}}$, então $M = \\dfrac{K_f\\,m}{\\Delta T\\,m_{solv}}$.' },
    { id: 'desconhecido', fase: 'Resultado', titulo: 'Desconhecido', resumo: 'Tubo limpo, tudo de novo.' },
    { id: 'identificar', fase: 'Resultado', titulo: 'Quem é?', resumo: 'Comparar com três candidatos.' },
    { id: 'residuos', fase: 'Resultado', titulo: 'Resíduo', resumo: 'Orgânicos não halogenados.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const conta = (t: 'naftaleno' | 'desconhecido') => {
    const e = b.ensaios[t], dT = b.dT(t), M = b.M(t);
    return e && dT !== null && M !== null && (t === 'desconhecido' || b.contaFeita)
      ? `$M = \\dfrac{${tex(KF, 1)} \\times ${tex(e.mSoluto, 2)}}{${tex(dT, 2)} \\times ${tex(e.mSolvente / 1000, 4)}} = ${tex(M, 0)}\\ \\text{g/mol}$`
      : 'A constante vezes a massa do soluto, dividido por ΔT e pela massa do solvente em quilos. Meça para ver com os seus números.';
  };
  const linhas = $derived([
    { nome: 'Ponto do cicloexano puro', seu: b.marcado('puro') ? `${fmt(b.ensaios.puro!.Tf!, 2)} °C` : '—', ref: `${fmt(TF0, 1)} °C (tabela)` },
    { nome: 'ΔT com naftaleno', seu: b.dT('naftaleno') !== null ? `${fmt(b.dT('naftaleno')!, 2)} K` : '—', ref: b.ensaios.naftaleno ? `${fmt((KF * b.ensaios.naftaleno.mSoluto) / M_REAL.naftaleno / (b.ensaios.naftaleno.mSolvente / 1000), 2)} K` : 'Kf·b' },
    { nome: 'M do naftaleno', seu: b.contaFeita ? `${fmt(b.M('naftaleno')!, 0)} g/mol` : '—', ref: `${fmt(M_REAL.naftaleno, 1)} g/mol` },
    { nome: 'M do desconhecido', seu: b.M('desconhecido') !== null ? `${fmt(b.M('desconhecido')!, 0)} g/mol` : '—', ref: b.identificado ? `${fmt(M_REAL.desconhecido, 1)} g/mol (bifenila)` : 'aparece no fim' },
    { nome: 'Erro fixo da sonda', seu: 'some no ΔT', ref: b.concluido ? `${fmt(b.desvio, 2)} °C (simulado)` : 'aparece no fim' },
  ]);
  const csv = () => b.emFoco && baixarCSV(`crioscopia-${b.emFoco.tipo}`, ['tempo (s);T (°C)', ...b.emFoco.curva.map((p) => `${p.t};${fmt(p.T, 2)}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const dT = b.dT('naftaleno'), M = b.contaFeita ? b.M('naftaleno') : null, D = b.M('desconhecido');
    return {
      't-dobro': dT !== null ? `O seu ΔT com naftaleno foi ${fmt(dT, 2)} K. Com a mesma massa e o dobro de M, seria ${fmt(dT / 2, 2)} K.` : undefined,
      't-dimero': D !== null ? `O seu desconhecido deu ${fmt(D, 0)} g/mol. Se ele formasse pares, você teria lido perto de ${fmt(D * 2, 0)}.` : undefined,
      'm-agua': dT !== null && M !== null ? `Os seus ${fmt(dT, 2)} K virariam ${fmt((dT * 1.86) / KF, 2)} K com a constante da água.` : undefined,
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
        <p><strong>Objetivo:</strong> medir a massa molar do naftaleno e descobrir quem é o sólido desconhecido.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado. Experimente congelar sem agitar, deixar o pó na parede ou pesar soluto demais.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Dá para pesar uma molécula com um termômetro?</strong> Congele um solvente puro, depois com um soluto, e compare.</p>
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
    <p class="legenda">Crioscopia em cicloexano, adaptada de roteiros do Triton College e da Indiana University East. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Curva de resfriamento</h3>
      <GraficoCrioscopia {b} />
      <button type="button" class="botao botao-secundario csv" disabled={!b.emFoco || !!b.corrida} onclick={csv}>Baixar a curva (CSV)</button>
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
      <p class="contas"><FormulaPopover rotulo="conta do naftaleno" calculo={conta('naftaleno')} /> <FormulaPopover rotulo="conta do desconhecido" calculo={conta('desconhecido')} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">A curva é simulada com a lei da solução diluída ideal e o balanço de calor do cicloexano. Teoria: <a href={url('/fisico-quimica/potencial-quimico-e-fases-puras')}>potencial químico e fases puras</a>.</p>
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
