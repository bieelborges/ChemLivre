<script lang="ts">
  // ============================================================
  // BancadaCalorimetria.svelte — bancada do calorímetro de copos: constante do copo e entalpia de neutralização.
  // Estado e regras: src/lab/motor/calorimetria.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/calorimetria-neutralizacao.json';
  import { url } from '../../../lib/caminhos';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaCalorimetria, ETAPAS, NOMES_ERROS } from '../../../lab/motor/calorimetria.svelte';
  import { DH_NEUTRO, MC, base, dhDoAcido } from '../../../lab/modelos/calorimetria';
  import GraficoTemperatura from './GraficoTemperatura.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaCalorimetria(2026);
  let cena3D = $state<Promise<typeof import('./Bancada3DCalorimetria.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DCalorimetria.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'O copo', titulo: 'Segurança', resumo: 'Fichas e EPI.' },
    { id: 'fria', fase: 'O copo', titulo: 'Água fria', resumo: '50 mL no copo.' },
    { id: 'quente', fase: 'O copo', titulo: 'Água quente', resumo: 'Mais 50 mL, 15 a 20 °C acima.' },
    { id: 'misturar', fase: 'O copo', titulo: 'Mistura', resumo: 'De uma vez, e tampa.' },
    { id: 'constante', fase: 'O copo', titulo: 'Constante C', resumo: 'Reta até a mistura.', detalhe: '$C = \\dfrac{m\\,c\\,(T_q - T_m)}{T_m - T_f} - m\\,c$, com $m\\,c = 50 \\times 4{,}18 = 209\\ \\text{J/K}$.' },
    { id: 'solucoes', fase: 'A reação', titulo: 'Base e ácido', resumo: 'Mesma temperatura, até 0,5 °C.' },
    { id: 'neutralizar', fase: 'A reação', titulo: 'Neutralizar', resumo: 'O ácido cai, a tampa fecha.' },
    { id: 'salto', fase: 'A reação', titulo: 'ΔT', resumo: 'Outra reta até a mistura.' },
    { id: 'conta', fase: 'Resultado', titulo: 'ΔH por mol', resumo: 'Água e copo, dividido pelo NaOH.', detalhe: '$\\Delta H = -\\dfrac{(2\\,m\\,c + C)\\,\\Delta T}{n}$, com $n = 0{,}0500\\ \\text{mol}$ de NaOH, o limitante.' },
    { id: 'repetir', fase: 'Resultado', titulo: 'Outro ácido', resumo: 'HNO₃ no lugar do HCl.' },
    { id: 'residuos', fase: 'Resultado', titulo: 'Resíduo', resumo: 'Bombona de ácidos e bases.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const agua = $derived(b.marcado('agua') ? b.ensaios.agua! : null);
  const C = $derived(b.C);
  const ac = $derived(b.contaFeita ? b.acidoDaConta : null);
  const calcC = $derived(agua && C !== null
    ? `$C = \\dfrac{${tex(MC, 0)} \\times (${tex(agua.T2, 1)} - ${tex(agua.Tm!, 2)})}{${tex(agua.Tm!, 2)} - ${tex(base(agua.curva), 2)}} - ${tex(MC, 0)} = ${tex(C, 0)}\\ \\text{J/K}$`
    : 'O calor que a água quente perde, menos o que a fria ganha, dividido pelo que o copo esquentou. Meça para ver com os seus números.');
  const calcH = $derived(ac && C !== null && b.dH(ac) !== null
    ? `$q = (${tex(2 * MC, 0)} + ${tex(C, 0)}) \\times ${tex(b.dT(ac)!, 2)} = ${tex(((2 * MC + C) * b.dT(ac)!) / 1000, 2)}\\ \\text{kJ}$\n$\\Delta H = -\\dfrac{${tex(((2 * MC + C) * b.dT(ac)!) / 1000, 2)}}{0{,}0500} = ${tex(b.dH(ac)!, 1)}\\ \\text{kJ/mol}$`
    : 'Calor da água mais calor do copo, dividido pelos mols de NaOH. Feche a conta para ver com os seus números.');
  const linhas = $derived([
    { nome: 'Constante do copo', seu: C !== null ? `${fmt(C, 0)} J/K` : '—', ref: b.concluido ? `${fmt(b.copoReal, 0)} J/K (simulado)` : 'aparece no fim' },
    { nome: 'ΔH com HCl', seu: b.contaFeita && b.dH('hcl') !== null ? `${fmt(b.dH('hcl')!, 1)} kJ/mol` : '—', ref: `${fmt(DH_NEUTRO, 1)} kJ/mol` },
    { nome: 'ΔH com HNO₃', seu: b.contaFeita && b.dH('hno3') !== null ? `${fmt(b.dH('hno3')!, 1)} kJ/mol` : '—', ref: `${fmt(DH_NEUTRO, 1)} kJ/mol` },
    { nome: 'ΔH com ácido acético', seu: b.contaFeita && b.dH('hac') !== null ? `${fmt(b.dH('hac')!, 1)} kJ/mol` : 'opcional', ref: `${fmt(dhDoAcido('hac'), 1)} kJ/mol` },
    { nome: 'HCl, sem contar o copo', seu: b.contaFeita && b.dH('hcl') !== null ? `${fmt(b.dH('hcl', false)!, 1)} kJ/mol` : '—', ref: 'módulo menor' },
  ]);
  const csv = () => b.emFoco && baixarCSV(`calorimetria-${b.emFoco.tipo}`, ['tempo (s);T (°C)', ...b.emFoco.curva.map((p) => `${p.t};${fmt(p.T, 2)}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const dT = ac ? b.dT(ac) : null;
    return {
      't-dobro': dT !== null && C !== null ? `Com 50 mL de cada, o seu ΔT foi ${fmt(dT, 2)} °C. Com 100 mL, seria ${fmt((dT * 2 * (2 * MC + C)) / (4 * MC + C), 2)} °C no mesmo copo.` : undefined,
      't-acetico': b.contaFeita && b.dH('hac') !== null ? `Você mediu ${fmt(b.dH('hac')!, 1)} kJ/mol com ácido acético.` : undefined,
      'm-tabela': ac && b.dH(ac) !== null ? `O seu ficou a ${fmt(Math.abs(b.dH(ac)! / dhDoAcido(ac) - 1) * 100, 1)}% do valor da tabela.` : undefined,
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
        <p><strong>Objetivo:</strong> medir o calor por mol da neutralização com dois ácidos fortes.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado. Experimente deixar o copo aberto, misturar o ácido ainda morno ou usar ácido acético.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Ácido forte com base forte: trocar o ácido muda o calor por mol?</strong> Misture num copo de isopor, siga a temperatura e descubra.</p>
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
    <p class="legenda">Calorímetro de copos de isopor, adaptado de roteiros da UCCS e do Triton College. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Temperatura no tempo</h3>
      <GraficoTemperatura {b} />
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
      <p class="contas"><FormulaPopover rotulo="conta do copo" calculo={calcC} /> <FormulaPopover rotulo="conta do ΔH" calculo={calcH} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">A constante do copo é simulada e sorteada pelo site; a reação usa o valor das tabelas. Teoria: <a href={url('/fisico-quimica/primeira-lei-e-termoquimica')}>primeira lei e termoquímica</a>.</p>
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
