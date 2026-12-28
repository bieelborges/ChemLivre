<script lang="ts">
  // ============================================================
  // BancadaBradford.svelte — dosagem de proteínas: padrões de BSA, corante, reta de calibração e diluição da amostra.
  // Estado e regras: src/lab/motor/dosagem-de-proteinas.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/dosagem-de-proteinas.json';
  import { url } from '../../../lib/caminhos';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaBradford, ETAPAS, NOMES_ERROS } from '../../../lab/motor/dosagem-de-proteinas.svelte';
  import GraficoBradford from './GraficoBradford.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaBradford(2026);
  let cena3D = $state<Promise<typeof import('./Bancada3DBradford.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DBradford.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Fichas e EPI.' },
    { id: 'padrao', fase: 'Preparo', titulo: 'BSA diluída', resumo: '50 µL + 150 µL de água.', detalhe: '$c = \\dfrac{2 \\times 50}{200} = 0{,}5\\ \\text{mg/mL}$' },
    { id: 'serie', fase: 'Preparo', titulo: 'Padrões', resumo: '10 a 50 µL em 1000 µL.', detalhe: 'Com 10 µL: $c = \\dfrac{0{,}5 \\times 10}{1000}\\ \\text{mg/mL} = 5\\ \\mu\\text{g/mL}$. Com 50 µL, 25.' },
    { id: 'amostra', fase: 'Preparo', titulo: 'Amostra', resumo: 'Ponteira nova e 50 µL.' },
    { id: 'reagente', fase: 'Cor', titulo: 'Corante', resumo: '200 µL em cada uma.' },
    { id: 'esperar', fase: 'Cor', titulo: 'Espera', resumo: 'De 10 a 30 min.' },
    { id: 'aparelho', fase: 'Cor', titulo: 'Aparelho', resumo: '595 nm, 0% T e branco com reagente.' },
    { id: 'ler', fase: 'Cor', titulo: 'Leituras', resumo: 'Padrões e amostra.' },
    { id: 'reta', fase: 'Resultado', titulo: 'Reta', resumo: 'A contra c, só até 25 µg/mL.', detalhe: '$A = a + b\\,c$, por mínimos quadrados, com o branco em $c = 0$.' },
    { id: 'diluir', fase: 'Resultado', titulo: 'Diluir', resumo: 'Trazer a amostra para a faixa.' },
    { id: 'resultado', fase: 'Resultado', titulo: 'Concentração', resumo: 'Voltar da cor ao frasco.', detalhe: '$c_{\\text{frasco}} = \\dfrac{A - a}{b} \\times \\dfrac{1000}{50} \\times \\text{diluição}$' },
    { id: 'residuos', fase: 'Resultado', titulo: 'Resíduo', resumo: 'Bombona de ácidos e bases.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const r = $derived(b.resultado), q = $derived(b.reta);
  const calcC = $derived(r && q && b.alvo?.a != null
    ? `$c = \\dfrac{${tex(b.alvo.a, 3)} - (${tex(q.a, 3)})}{${tex(q.b, 4)}} = ${tex(r.c, 1)}\\ \\mu\\text{g/mL}$\n$c_{\\text{frasco}} = ${tex(r.c, 1)} \\times 20 \\times ${tex(r.fator, r.fator % 1 ? 1 : 0)} = ${tex(r.mg_mL * 1000, 0)}\\ \\mu\\text{g/mL} = ${tex(r.mg_mL, 2)}\\ \\text{mg/mL}$`
    : 'Da absorbância à concentração pela reta, e depois as diluições: vezes 20 da cubeta e vezes a diluição da amostra. Termine a leitura para ver com os seus números.');
  const erroPct = $derived(r ? (r.mg_mL / b.verdadeira - 1) * 100 : null);
  const sinal = (v: number) => `${v < 0 ? '−' : '+'}${fmt(Math.abs(v), 1)}%`;
  const linhas = $derived([
    { nome: 'A do padrão de 25 µg/mL', seu: b.padroes.find((c) => c.volume === 50)?.a != null ? fmt(b.padroes.find((c) => c.volume === 50)!.a!, 2) : '—', ref: 'perto de 0,80' },
    { nome: 'R² da reta', seu: q ? fmt(q.r2, 4) : '—', ref: 'acima de 0,99' },
    { nome: 'A da amostra sem diluir', seu: b.amostra?.a != null ? fmt(b.amostra.a, 2) : '—', ref: 'fora da faixa' },
    { nome: 'Pela reta esticada', seu: b.extrapolado !== null ? `${fmt(b.extrapolado, 2)} mg/mL` : 'opcional', ref: 'menor que o real' },
    { nome: 'Proteína no frasco', seu: r ? `${fmt(r.mg_mL, 2)} mg/mL` : '—', ref: r ? `${fmt(b.verdadeira, 2)} mg/mL (simulado)` : 'aparece no fim' },
    { nome: 'Desvio', seu: erroPct !== null ? sinal(erroPct) : '—', ref: 'até 5%' },
  ]);
  const medidas = $derived(b.cubetas.filter((c) => c.a !== null));
  const csv = () => baixarCSV('dosagem-de-proteinas', ['cubeta;c nominal (ug/mL);diluicao;A 595 nm', ...medidas.map((c) => `${c.tipo};${c.tipo === 'padrao' ? fmt(c.nominal, 1) : ''};${fmt(c.fator, 1)};${fmt(c.a!, 3)}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived<Record<string, string | undefined>>({
    't-bsa': r ? `Na sua bancada a amostra era de albumina, e o desvio foi de ${sinal(erroPct!)}.` : undefined,
    'm-alta': b.amostra?.a != null ? `A sua amostra sem diluir deu ${fmt(b.amostra.a, 2)}.${b.extrapolado !== null ? ` Pela reta esticada, seriam ${fmt(b.extrapolado, 2)} mg/mL.` : ''}` : undefined,
    'm-detergente': b.erros.includes('brancoAgua') ? 'Você zerou com água pura e viu a cor do reagente entrar em todas as leituras. Aqui é parecido.' : undefined,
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
        <p><strong>Objetivo:</strong> descobrir quantos mg/mL de proteína há na amostra.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado. Experimente não trocar a ponteira, ler cedo demais ou zerar com água pura.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>O corante era castanho e ficou azul. Quanta proteína há no tubo?</strong> Monte os padrões, trace a reta e descubra.</p>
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
    <p class="legenda">Ensaio em cubetas de 1000 µL, conforme o protocolo da Georgia Tech. Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Curva de calibração</h3>
      <GraficoBradford {b} />
      <button type="button" class="botao botao-secundario csv" disabled={medidas.length < 2} onclick={csv}>Baixar as leituras (CSV)</button>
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
      <p class="contas"><FormulaPopover rotulo="conta da concentração" calculo={calcC} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">O resultado vale em equivalentes de BSA. Teoria: <a href={url('/bioquimica/estrutura-proteinas')}>estrutura de proteínas</a>.</p>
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
