<script lang="ts">
  // ============================================================
  // BancadaAas.svelte — a bancada O-2 do laboratório virtual:
  // síntese do ácido acetilsalicílico, teste de FeCl₃, PF e FTIR-ATR.
  // Estado e regras: src/lab/motor/sintese-aas.svelte.ts. Aqui: modos,
  // a bancada 3D no topo, segurança, fluxograma, caderno, espectro e discussão.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/sintese-aas-bancada.json';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaAas, BANHO, ENTRADA, ERROS, ETAPAS, TEORICO, TUBOS } from '../../../lab/motor/sintese-aas.svelte';
  import { MM, RHO_ANIDRIDO, economiaAtomica, fracaoSa } from '../../../lab/modelos/sintese-aas';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';
  import EspectroIvAas from './EspectroIvAas.svelte';

  const b = new BancadaAas(2026);


  let cena3D = $state<Promise<typeof import('./Bancada3DAas.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DAas.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') {
      b.recomecar();
      b.trocarModo('demonstracao');
      entrar3D();
      return;
    }
    b.trocarModo(m);
  }

  // ---------- quadros ----------
  const quadros = new QuadrosDaParede(dados.quadros.itens);

  // ---------- segurança ----------
  const formulas = ['C7H6O3', '(CH3CO)2O', 'H3PO4', 'C2H5OH', 'FeCl3', 'C9H8O4'];
  const reagentes = dados.reagentes_seguranca.lista.map((r, k) => ({ nome: r.nome, formula: formulas[k], ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const nSa = TEORICO.nSa * 1000;
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Fichas, EPI e capela.' },
    { id: 'vidraria', fase: 'Preparo', titulo: 'Vidraria seca', resumo: 'Erlenmeyer de 125 mL seco.', detalhe: '$\\ce{(CH3CO)2O + H2O -> 2 CH3COOH}$: a água gasta o anidrido antes do ácido salicílico.' },
    { id: 'pesar', fase: 'Preparo', titulo: 'Pesar', resumo: `≈ ${fmt(ENTRADA.mSa_g, 1)} g de ácido salicílico.`, detalhe: `$n = \\dfrac{m}{M} = \\dfrac{${tex(ENTRADA.mSa_g, 1)}\\ \\text{g}}{${tex(MM.sa, 2)}\\ \\text{g/mol}} = ${tex(nSa, 1)}\\ \\text{mmol}$ (CRC, 84ª ed.)` },
    { id: 'capela', fase: 'Reação', titulo: 'Capela', resumo: 'Exaustão ligada.', perigo: true },
    { id: 'anidrido', fase: 'Reação', titulo: 'Anidrido', resumo: `${fmt(ENTRADA.vAnidrido_mL, 0)} mL na capela.`, perigo: true, detalhe: `$n = \\dfrac{\\rho V}{M} = \\dfrac{${tex(RHO_ANIDRIDO, 3)} \\times ${tex(ENTRADA.vAnidrido_mL, 1)}}{${tex(MM.anidrido, 2)}} = ${tex(TEORICO.nAnidrido * 1000, 1)}\\ \\text{mmol}$ (${tex(TEORICO.excesso, 1)} vezes o ácido salicílico)` },
    { id: 'catalisador', fase: 'Reação', titulo: 'Catalisador', resumo: `${ENTRADA.gotas} gotas de H₃PO₄ 85%.`, perigo: true },
    { id: 'aquecer', fase: 'Reação', titulo: 'Banho-maria', resumo: `${BANHO.min}–${BANHO.max} °C, 15 min.`, detalhe: '$\\ce{HOC6H4COOH + (CH3CO)2O ->[H+] CH3COOC6H4COOH + CH3COOH}$' },
    { id: 'agua', fase: 'Isolamento', titulo: 'Água gelada', resumo: '50 mL: destrói o excesso.' },
    { id: 'resfriar', fase: 'Isolamento', titulo: 'Gelo', resumo: 'Mais cristais a frio.' },
    { id: 'filtrar', fase: 'Isolamento', titulo: 'Filtrar', resumo: 'Büchner a vácuo.' },
    { id: 'lavar', fase: 'Isolamento', titulo: 'Lavar', resumo: 'Água gelada.' },
    { id: 'recristalizar', fase: 'Isolamento', titulo: 'Recristalizar', resumo: 'Etanol morno + água.' },
    { id: 'secar', fase: 'Isolamento', titulo: 'Secar', resumo: 'Vidro de relógio.' },
    { id: 'rendimento', fase: 'Análise', titulo: 'Rendimento', resumo: 'Obtido ÷ teórico.', detalhe: `$m_\\text{teórica} = ${tex(nSa, 2)}\\ \\text{mmol} \\times ${tex(MM.aas, 2)}\\ \\text{g/mol} = ${tex(TEORICO.teorico_g, 2)}\\ \\text{g}$` },
    { id: 'previsao', fase: 'Análise', titulo: 'Prever', resumo: 'Qual tubo fica violeta?' },
    { id: 'fecl3', fase: 'Análise', titulo: 'FeCl₃', resumo: 'Violeta = fenol livre.' },
    { id: 'pf', fase: 'Análise', titulo: 'Ponto de fusão', resumo: 'AAS: 136 °C.' },
    { id: 'ftir', fase: 'Análise', titulo: 'FTIR-ATR', resumo: 'C=O de éster ≈ 1735 cm⁻¹.' },
    { id: 'residuos', fase: 'Análise', titulo: 'Resíduos', resumo: 'Três bombonas.', perigo: true },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- suas contas ----------
  const t = $derived(b.teoricoReal);
  const calcN = $derived(`$n(\\text{AS}) = ${tex(t.nSa * 1000, 2)}\\ \\text{mmol}$; $n(\\text{anidrido}) = ${tex(t.nAnidrido * 1000, 2)}\\ \\text{mmol}$`);
  const calcLim = $derived(`Limitante: ${t.limitante}. $m_\\text{teórica} = ${tex(t.nProduto * 1000, 2)}\\ \\text{mmol} \\times ${tex(MM.aas, 2)}\\ \\text{g/mol} = ${tex(t.teorico_g, 3)}\\ \\text{g}$`);
  const calcRend = $derived(
    b.massaProduto !== null
      ? `$\\eta = \\dfrac{${tex(b.massaProduto, 4)}\\ \\text{g}}{${tex(t.teorico_g, 3)}\\ \\text{g}} \\times 100 = ${tex(b.rendimentoPct ?? 0, 1)}\\,\\%$`
      : '$\\eta = \\dfrac{m_\\text{obtida}}{m_\\text{teórica}} \\times 100$ (pese o produto para calcular).',
  );
  const calcEco = `$\\dfrac{M(\\text{AAS})}{M(\\text{AS}) + M(\\text{anidrido})} = \\dfrac{${tex(MM.aas, 2)}}{${tex(MM.sa, 2)} + ${tex(MM.anidrido, 2)}} = ${tex(economiaAtomica(), 1)}\\,\\%$`;

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    'm-anidrido': b.vAnidrido !== null ? `Você usou ${fmt(b.vAnidrido, 1)} mL de anidrido: ${fmt(t.excesso, 1)} vezes a quantidade de ácido salicílico.` : undefined,
    'm-fervura': b.feito('recristalizar') ? (b.erros.includes('fervura') ? 'Você ferveu em água: o tubo do recristalizado ficou violeta.' : 'Você recristalizou com etanol morno, sem ferver.') : undefined,
    't-economia': `Economia atômica desta reação: ${fmt(economiaAtomica(), 1)}%${b.rendimentoPct !== null ? `; seu rendimento: ${fmt(b.rendimentoPct, 1)}%.` : '.'}`,
  }));
  const cartoes = $derived<CartaoDiscussao[]>(dados.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })));
  const pctSa = $derived(b.massaProduto !== null ? b.fracoesTubos.map((x) => x * 100) : null);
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
        <p><strong>Objetivo:</strong> sintetizar e recristalizar o AAS e provar que ele está puro (FeCl₃, ponto de fusão e IV).</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro nem previsão obrigatória.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}
    <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
  {/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>A aspirina que você comprou é pura? Como provar?</strong> Sintetize o ácido acetilsalicílico, recristalize e teste: o FeCl₃ denuncia o fenol que sobrou, o ponto de fusão cai com impureza e o infravermelho mostra o éster.</p>
        <button type="button" class="botao botao-principal" onclick={entrar3D}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega o 3D (cerca de 700 KB além da página). Os quatro quadros ficam nas paredes da sala; aqui também:</p>
        <div class="lousas" role="group" aria-label="Quadros da sala">
          {#each quadros.itens as q}<button type="button" class="botao botao-secundario" onclick={() => quadros.abrir(q.alvo)}>{q.titulo}</button>{/each}
        </div>
      </div>
    {:else}
      {#await cena3D}
        <p class="legenda" role="status">Carregando a bancada…</p>
      {:then mod}
        <mod.default {b} aoQuadro={quadros.abrir} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho (WebGL). O fluxograma, as contas e a discussão abaixo continuam valendo.</p>
        <div class="lousas" role="group" aria-label="Quadros">
          {#each quadros.itens as q}<button type="button" class="botao botao-secundario" onclick={() => quadros.abrir(q.alvo)}>{q.titulo}</button>{/each}
        </div>
      {/await}
    {/if}
  </section>

  <ListaSeguranca {reagentes} confirmado={b.fichasLidas} aoConfirmar={() => b.lerFichas()} />

  <section class="cartao" aria-labelledby="t-sin">
    <h3 id="t-sin">Metodologia</h3>
    <p class="legenda">Receita da apostila de Química Orgânica Experimental da UFSC (QMC5230, 2013, Exp. 13, p. 76–77), escrita com palavras próprias; propriedades do CRC Handbook, 84ª ed. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
    <p class="contas">
      <span class="legenda">Suas contas:</span>
      <FormulaPopover rotulo="quantidades (mmol)" calculo={calcN} />
      <FormulaPopover rotulo="limitante e m teórica" calculo={calcLim} />
      <FormulaPopover rotulo="rendimento" calculo={calcRend} />
      <FormulaPopover rotulo="economia atômica" calculo={calcEco} />
    </p>
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <p class="mono">ácido salicílico: {b.saPesado === null ? '—' : `${fmt(b.saPesado, 4)} g`} · anidrido: {b.vAnidrido === null ? '—' : `${fmt(b.vAnidrido, 1)} mL`} · H₃PO₄: {b.gotas} gotas · banho: {b.banhoUsado === null ? '—' : `${b.banhoUsado} °C`}</p>
      {#if b.massaProduto !== null}
        <p><strong>Produto:</strong> <span class="mono">{fmt(b.massaProduto, 4)} g</span> de {fmt(t.teorico_g, 3)} g teóricos = <span class="mono">{fmt(b.rendimentoPct ?? 0, 1)}%</span></p>
      {/if}
      <table>
        <thead><tr><th>Amostra</th><th>FeCl₃</th></tr></thead>
        <tbody>
          {#each TUBOS as nome, i}
            <tr>
              <td>{nome}</td>
              <td>{#if b.tubos[i]}<span class="amostra" style:background={b.tubos[i]}></span> {fracaoSa(i === 0 ? { nAas: 0, nSa: 1 } : i === 1 ? b.bruto : b.final) > 0.005 ? 'violeta' : 'amarelo'}{:else}—{/if}</td>
            </tr>
          {/each}
        </tbody>
      </table>
      <p class="mono">PF: {b.pf ? `${fmt(b.pf.inicio, 1)}–${fmt(b.pf.fim, 1)} °C` : '—'} (AAS puro: 136 °C; ácido salicílico: 158,6 °C)</p>
      {#if pctSa && b.tubos.every(Boolean)}
        <p class="legenda">No modelo: o bruto tinha {fmt(pctSa[1], 1)}% de ácido salicílico (em mol); o recristalizado, {fmt(pctSa[2], 2)}%.</p>
      {/if}
      {#if b.erros.length}
        <p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => ERROS[e] ?? e).join('; ')}.</p>
      {/if}
    </section>

    <section class="cartao" aria-labelledby="t-ir">
      <h3 id="t-ir">Espectro IV (ATR)</h3>
      <EspectroIvAas espectro={b.espectro} padrao={b.espectro ? b.espectroPadrao : null} />
      <p class="legenda">Esquemático: bandas nas faixas típicas do McMurry (7ª ed., Tab. 12.1, p. 425; Seç. 21.10, p. 823), pesadas pela composição da amostra. Não é o espectro medido do AAS.</p>
    </section>
  </div>

  <section class="cartao" aria-label="Discussão do experimento">
    <p class="legenda">A explicação de cada cartão usa o que você fez na bancada.</p>
    <DiscussaoExperimento {cartoes} />
  </section>

  <button type="button" class="botao botao-secundario recomecar" onclick={() => b.recomecar()}>Recomeçar o experimento</button>
</div>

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
  .cartao { display: grid; gap: var(--espaco-2); align-content: start; }
  .cartao h3 { margin: 0; }
  .cartao > p { margin: 0; }
  .contas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .msg { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); }
  .msg.erro { background: var(--erro-suave); color: var(--erro); }
  .msg.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: var(--espaco-1) var(--espaco-2); border-bottom: var(--borda-fina) solid var(--borda); }
  .amostra { display: inline-block; width: 1em; height: 1em; border-radius: 50%; border: var(--borda-fina) solid var(--borda); vertical-align: middle; }
  .principal { display: grid; grid-template-columns: minmax(0, 1fr); }
  .poster { display: grid; min-width: 0; gap: var(--espaco-2); justify-items: start; padding: var(--espaco-4); border-radius: var(--raio-md); background: var(--fundo); }
  .poster p { margin: 0; max-width: 62ch; }
  .lousas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  @media (max-width: 700px) { .principal { margin-inline: calc(var(--espaco-2) * -1); } }
  .recomecar { justify-self: start; }
</style>
