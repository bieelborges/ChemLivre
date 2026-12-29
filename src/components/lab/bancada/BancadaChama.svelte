<script lang="ts">
  // ============================================================
  // BancadaChama.svelte — tela-mãe do teste de chama e espectros de linhas (Química Geral).
  // Estado e regras: src/lab/motor/teste-de-chama.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/teste-de-chama.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaChama, ETAPAS, INCOGNITAS, NOMES_ERROS, PADROES } from '../../../lab/motor/teste-de-chama.svelte';
  import { composicao, elemento, energiaFoton, picos, type IdAmostra } from '../../../lab/modelos/espectro-chama';
  import FaixaEspectro from './FaixaEspectro.svelte';
  import LupaChama from './LupaChama.svelte';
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

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparar', titulo: 'Segurança', resumo: 'Ácido, bário e fogo.' },
    { id: 'chama', fase: 'Preparar', titulo: 'Chama azul', resumo: 'Abrir o anel de ar.' },
    { id: 'limpar', fase: 'Preparar', titulo: 'Limpar o fio', resumo: 'HCl e chama, até não dar cor.' },
    { id: 'padroes', fase: 'Olhar', titulo: 'Padrões', resumo: 'Um de linhas, um de faixas.', detalhe: '$E = \\dfrac{hc}{\\lambda}$' },
    { id: 'vermelhas', fase: 'Olhar', titulo: 'Duas vermelhas', resumo: 'O mesmo metal?' },
    { id: 'linhas', fase: 'Identificar', titulo: 'Casar as linhas', resumo: 'Amostra contra padrão.' },
    { id: 'mistura', fase: 'Identificar', titulo: 'Metal escondido', resumo: 'Vidro azul contra o sódio.' },
    { id: 'residuos', fase: 'Identificar', titulo: 'Resíduos', resumo: 'Gás fechado, sais na bombona.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas e caderno ----------
  const conta = (nm: number, s: string) => `$E = \\dfrac{hc}{\\lambda} = \\dfrac{6{,}626\\times10^{-34} \\times 2{,}998\\times10^{8}}{${tex(nm, 2)}\\times10^{-9}} = ${tex(energiaFoton(nm).J * 1e19, 3)}\\times10^{-19}\\ \\text{J} = ${tex(energiaFoton(nm).eV, 3)}\\ \\text{eV}$ (${s})`;
  const nomeAmostra = (a: IdAmostra) => (a === 'A' || a === 'B' || a === 'M' ? `Amostra ${a}` : elemento(a).sal);
  const linhas = $derived(([...PADROES, ...INCOGNITAS] as IdAmostra[]).filter((a) => b.vistos[a]).map((a) => {
    const v = b.vistos[a]!, nm = b.leituras[a], perto = nm ? picos(composicao(a)).map((p) => p.nm).sort((x, y) => Math.abs(x - nm) - Math.abs(y - nm)).filter((x) => Math.abs(x - nm) < 6)[0] : undefined;
    const resp = a === 'A' || a === 'B' || a === 'M' ? (b.respostas[a] ?? []).map((x) => elemento(x).simbolo).join(' + ') : elemento(a).simbolo;
    return { nome: nomeAmostra(a), v, nm, perto, resp };
  }));
  const csv = () => baixarCSV('teste-de-chama', ['amostra;cor calculada;pelo vidro azul;linha medida (nm);linha de referência (nm);metal', ...linhas.map((l) => `${l.nome};${l.v.cor};${l.v.vidro ?? ''};${l.nm ? fmt(l.nm, 1) : ''};${l.perto ? fmt(l.perto, 2) : ''};${l.resp}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-potassio': b.vistos.k ? 'Você viu o potássio na chama: lilás fraco sobre o azul do bico.' : undefined,
    'm-anion': b.leituras.A ? `Na amostra A você mediu ${fmt(b.leituras.A, 1)} nm.` : undefined,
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
        <p><strong>Objetivo:</strong> descobrir que metais há nas amostras A, B e M.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> teste qualquer sal, feche o ar, deixe o fio sujo ou veja cada chama pelo vidro azul.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Duas chamas vermelhas. É o mesmo metal?</strong> A cor engana; as linhas, não.</p>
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
    <p class="legenda">Técnica dos roteiros do Los Medanos College e de M. A. Malik (LibreTexts). Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">A assinatura de cada metal</h3>
      <p class="legenda">Linhas finas são átomos; faixas largas, moléculas. De 400 a 780 nm.</p>
      <div class="padroes">{#each PADROES as p}<b>{elemento(p).simbolo}</b><FaixaEspectro ps={picos(composicao(p))} alto={18} rotulo={`Espectro de ${elemento(p).nome}`} />{/each}</div>
      <LupaChama />
    </section>
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      {#if linhas.length}
      <div class="rolavel" role="region" aria-label="Amostras vistas na chama"><table>
        <thead><tr><th>Amostra</th><th>A olho nu</th><th>Vidro azul</th><th>Medida</th><th>Metal</th></tr></thead>
        <tbody>
          {#each linhas as l}
            <tr><td>{l.nome}{l.v.suja ? ' (fio sujo)' : ''}</td><td><span class="cor" style={`background:${l.v.cor}`}></span></td><td>{#if l.v.vidro}<span class="cor" style={`background:${l.v.vidro}`}></span>{:else}—{/if}</td><td class="mono">{l.nm ? `${fmt(l.nm, 1)} nm` : '—'}{#if l.nm && l.perto}<br /><span class="legenda">ref. {fmt(l.perto, 1)}</span>{/if}</td><td>{l.resp || '—'}</td></tr>
          {/each}
        </tbody>
      </table></div>
      {:else}<p class="legenda">Nenhuma amostra na chama ainda.</p>{/if}
      <p class="contas"><FormulaPopover rotulo="fóton do sódio" calculo={conta(589.59, 'sódio')} /><FormulaPopover rotulo="fóton do lítio" calculo={conta(670.78, 'lítio')} /></p>
      <button type="button" class="botao botao-secundario csv" disabled={!linhas.length} onclick={csv}>Baixar o caderno (CSV)</button>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">As cores são calculadas: o que o metal emite somado pela sensibilidade do olho (CIE 1931). O potássio é muito mais fraco para o olho do que o desenho mostra.</p>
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
  .cor { display: inline-block; width: 1.6rem; height: 1.6rem; border-radius: 50%; border: 1px solid #1d2430; vertical-align: middle; }
  .padroes { display: grid; grid-template-columns: 2rem minmax(0, 1fr); gap: 4px; align-items: center; }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: var(--espaco-1) var(--espaco-2); border-bottom: var(--borda-fina) solid var(--borda); }
  .principal { display: grid; grid-template-columns: minmax(0, 1fr); }
  .poster { display: grid; min-width: 0; gap: var(--espaco-2); justify-items: start; padding: var(--espaco-4); border-radius: var(--raio-md); background: var(--fundo); }
  .poster p { margin: 0; max-width: 62ch; }
  .lousas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  @media (max-width: 700px) { .principal { margin-inline: calc(var(--espaco-2) * -1); } }
  .recomecar, .csv { justify-self: start; }
</style>
