<script lang="ts">
  // ============================================================
  // BancadaRecristalizacao.svelte — recristalização da acetanilida em água, com ponto de fusão antes e depois.
  // Estado e regras: src/lab/motor/recristalizacao.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/recristalizacao-acetanilida.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { AC, BancadaRecristalizacao, ETAPAS, NOMES_ERROS } from '../../../lab/motor/recristalizacao.svelte';
  import { PF, S100, S20, cabe, recuperacaoMaxima, volumeMinimo } from '../../../lab/modelos/recristalizacao';
  import BalancoRecristalizacao from './BalancoRecristalizacao.svelte';
  import CurvaRecristalizacao from './CurvaRecristalizacao.svelte';
  import FusaoRecristalizacao from './FusaoRecristalizacao.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaRecristalizacao();
  let cena3D = $state<Promise<typeof import('./Bancada3DRecristalizacao.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DRecristalizacao.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Dissolver', titulo: 'Segurança', resumo: 'Ficha e EPI.' },
    { id: 'pf-bruto', fase: 'Dissolver', titulo: 'Fusão do bruto', resumo: 'A faixa mostra a impureza.' },
    { id: 'agua', fase: 'Dissolver', titulo: 'Água fervente', resumo: 'O mínimo, com uma folga pequena.', detalhe: '$V_\\text{mín} = \\dfrac{100\\,m}{S_{100}}$, com $S_{100} = 5{,}5\\ \\text{g/100 mL}$.' },
    { id: 'carvao', fase: 'Limpar', titulo: 'Carvão', resumo: 'Fora do fogo; depois, ferver.' },
    { id: 'filtrar', fase: 'Limpar', titulo: 'Filtrar a quente', resumo: 'Funil quente, papel pregueado.' },
    { id: 'resfriar', fase: 'Cristalizar', titulo: 'Esfriar', resumo: 'Bancada primeiro, gelo depois.', detalhe: 'Na água fria fica $m = \\dfrac{S_{20}\\,V}{100}$. O resto cristaliza.' },
    { id: 'buchner', fase: 'Cristalizar', titulo: 'Filtrar a frio', resumo: 'Büchner, vácuo, água gelada.' },
    { id: 'secar', fase: 'Conferir', titulo: 'Secar e pesar', resumo: 'Quanto voltou?', detalhe: '$\\text{recuperação} = \\dfrac{m_\\text{cristais}}{m_\\text{no começo}} \\times 100\\%$.' },
    { id: 'pf-final', fase: 'Conferir', titulo: 'Fusão do purificado', resumo: 'Está puro?' },
    { id: 'residuos', fase: 'Conferir', titulo: 'Resíduos', resumo: 'Papel e água-mãe.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const contaV = `$V_\\text{mín} = \\dfrac{100 \\times ${tex(AC, 2)}}{${tex(S100, 1)}} = ${tex(volumeMinimo(AC), 0)}\\ \\text{mL}$`;
  const contaR = $derived(b.filtrado
    ? `Com ${fmt(b.filtrado.V, 0)} mL, a água a 20 °C segura $\\dfrac{${tex(S20, 2)} \\times ${tex(b.filtrado.V, 0)}}{100} = ${tex(cabe(b.filtrado.V, 20), 2)}\\ \\text{g}$. O máximo que volta é $\\dfrac{${tex(AC, 2)} - ${tex(cabe(b.filtrado.V, 20), 2)}}{${tex(AC, 2)}} = ${tex(recuperacaoMaxima(AC, b.filtrado.V) * 100, 0)}\\%$.`
    : 'O que cabe na água fria não volta como cristal. Filtre a quente para ver a conta com o seu volume.');
  const faixa = (f: { ini: number; fim: number } | null) => (f ? `${fmt(f.ini, 1)} a ${fmt(f.fim, 1)} °C` : '—');
  const linhas = $derived([
    { nome: 'Fusão do bruto', seu: faixa(b.pfBruto), ref: `abaixo de ${fmt(PF, 2)} °C, larga` },
    { nome: 'Água usada', seu: b.V ? `${fmt(b.V, 0)} mL` : '—', ref: `mínimo de ${fmt(volumeMinimo(AC), 0)} mL` },
    { nome: 'Cristais', seu: b.pesagem ? `${fmt(b.pesagem.g, 4)} g${b.pesagem.umido ? ' (molhados)' : ''}` : '—', ref: `até ${fmt(AC * recuperacaoMaxima(AC, b.V || volumeMinimo(AC)), 2)} g` },
    { nome: 'Recuperação', seu: b.recuperacao !== null ? `${fmt(b.recuperacao * 100, 0)}%` : '—', ref: `até ${fmt(recuperacaoMaxima(AC, b.V || volumeMinimo(AC)) * 100, 0)}%` },
    { nome: 'Fusão do purificado', seu: faixa(b.pfFinal), ref: `${fmt(PF, 2)} °C` },
  ]);
  const csv = () => baixarCSV('recristalizacao-acetanilida', ['medida;valor;referência', ...linhas.map((l) => `${l.nome};${l.seu};${l.ref}`), ...b.balanco.map((x) => `acetanilida em ${x.nome} (g);${fmt(x.g, 3)};`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const f = b.filtrado;
    return {
      'm-nada': f && b.frio === 'lento' ? `A 20 °C, os seus ${fmt(f.V, 0)} mL seguram ${fmt(cabe(f.V, 20), 2)} g, e havia ${fmt(f.m, 2)} g dissolvidos. Só faltava o começo.` : f && b.frio ? 'Você foi direto ao gelo: o frio repentino fez o começo sozinho, com cristais miúdos.' : undefined,
      't-rend': b.recuperacao !== null && b.pfFinal && !b.pfFinal.umido ? `Você recuperou ${fmt(b.recuperacao * 100, 0)}%, com fusão de ${faixa(b.pfFinal)}.` : undefined,
      't-solv': b.V ? `Os seus ${fmt(b.V, 0)} mL dissolvem ${fmt(cabe(b.V, 100), 1)} g fervendo e só ${fmt(cabe(b.V, 20), 2)} g a 20 °C.` : undefined,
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
        <p><strong>Objetivo:</strong> limpar a acetanilida, perder o mínimo e provar que ela está pura.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> experimente os erros: carvão no líquido fervendo, funil frio, água demais, direto no gelo.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>O sólido está bege e funde cedo demais. Como limpar sem trocar nenhuma ligação?</strong> Dissolva a quente, filtre, deixe cristalizar e meça de novo.</p>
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
    <p class="legenda">Recristalização em água, pelo roteiro público da UC Santa Cruz (CHEM 8L). Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Medidas</h3>
      <CurvaRecristalizacao {b} />
      <BalancoRecristalizacao {b} />
      <FusaoRecristalizacao {b} />
      <button type="button" class="botao botao-secundario csv" disabled={!b.pfBruto} onclick={csv}>Baixar o caderno (CSV)</button>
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
      <p class="contas"><FormulaPopover rotulo="conta da água" calculo={contaV} /> <FormulaPopover rotulo="conta da recuperação" calculo={contaR} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">A recuperação é sobre os 4,75 g de acetanilida que havia nos 5,0 g do bruto. As perdas e o efeito de cada erro na fusão são simulados.</p>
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
