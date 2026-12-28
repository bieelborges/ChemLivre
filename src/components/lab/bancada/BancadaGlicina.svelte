<script lang="ts">
  // ============================================================
  // BancadaGlicina.svelte — bancada da titulação da glicina: dois pKa, o ponto isoelétrico e a prova da carga
  // na fita de eletroforese. Estado e regras: src/lab/motor/titulacao-glicina.svelte.ts.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/titulacao-glicina.json';
  import { url } from '../../../lib/caminhos';
  import { MODOS, type Modo } from '../../../lab/motor/base.svelte';
  import { fmt, tex } from '../../../lab/formato';
  import { baixarCSV } from '../../../lab/tela/csv';
  import { QuadrosDaParede } from '../../../lab/tela/quadros.svelte';
  import { BancadaGlicina, ETAPAS, FITAS, NOMES_ERROS, SIM, V_PROTON } from '../../../lab/motor/titulacao-glicina.svelte';
  import { PI, PK1, PK2, paraOndeAnda } from '../../../lab/modelos/titulacao-glicina';
  import CurvaGlicina from './CurvaGlicina.svelte';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaGlicina(2026);
  let cena3D = $state<Promise<typeof import('./Bancada3DGlicina.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DGlicina.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') { b.recomecar(); b.trocarModo('demonstracao'); entrar3D(); return; }
    b.trocarModo(m);
  }
  const quadros = new QuadrosDaParede(dados.quadros.itens);
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.pictogramas, cid: String(r.cid), url: r.url }));
  const { crc } = dados.literatura;

  // ---------- fluxograma ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Fichas e EPI.' },
    { id: 'calibrar', fase: 'Preparo', titulo: 'Calibrar', resumo: 'Tampões 7,00, 4,01 e 10,01.' },
    { id: 'bureta', fase: 'Preparo', titulo: 'Bureta', resumo: 'NaOH 0,2000 mol/L.' },
    { id: 'preparar', fase: 'Preparo', titulo: 'Protonar', resumo: '25 mL de glicina + 25 mL de HCl.', detalhe: '$25{,}00\\ \\text{mL} \\times 0{,}1000\\ \\text{mol/L} = 2{,}50\\ \\text{mmol}$ de cada um: um H⁺ por molécula. $\\ce{^{+}H3N-CH2-COO- + H+ <=> ^{+}H3N-CH2-COOH}$' },
    { id: 'patamar1', fase: 'Titulação', titulo: '1º patamar', resumo: 'Sai o H⁺ do –COOH.', detalhe: `$V = \\dfrac{2{,}50\\ \\text{mmol}}{0{,}2000\\ \\text{mol/L}} = ${tex(V_PROTON, 1)}\\ \\text{mL}$ para tirar um próton de toda a glicina.` },
    { id: 'salto', fase: 'Titulação', titulo: 'Salto', resumo: 'Gota a gota: aqui está o pI.' },
    { id: 'patamar2', fase: 'Titulação', titulo: '2º patamar', resumo: 'Sai o H⁺ do –NH₃⁺.', detalhe: `Meio do segundo patamar: $${tex(V_PROTON, 1)} + ${tex(V_PROTON / 2, 2)} = ${tex(1.5 * V_PROTON, 2)}\\ \\text{mL}$. Ali metade perdeu o próton e $\\text{pH} = \\mathrm{p}K_2$.` },
    { id: 'fita', fase: 'Prova', titulo: 'Eletroforese', resumo: 'Para onde ela anda?' },
    { id: 'residuos', fase: 'Prova', titulo: 'Resíduo', resumo: 'pH 6–8, aquosos.' },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- contas com os números do aluno ----------
  const r = $derived(b.resultado);
  const calcPk1 = $derived.by(() => {
    if (!r || r.lido1 === null || r.pK1 === null || !b.salto) return 'No meio do primeiro patamar, $[\\text{zwitterion}] = c/2 + [\\ce{H+}]$ e $[\\text{cátion}] = c/2 - [\\ce{H+}]$. Titule até o fim para ver a conta com os seus números.';
    const v1 = b.salto.v - V_PROTON / 2;
    const c = (SIM.volume_glicina_mL * SIM.c_glicina_mol_L) / (SIM.volume_glicina_mL + SIM.volume_hcl_mL + v1);
    const h = 10 ** -r.lido1;
    return `Em ${fmt(v1, 2)} mL você leu pH ${fmt(r.lido1, 2)}. Nesse pH, $[\\ce{H+}] = ${tex(h, 4)}\\ \\text{mol/L}$, que não é desprezível perto de $c/2 = ${tex(c / 2, 4)}$.\n$\\mathrm{p}K_1 = ${tex(r.lido1, 2)} - \\log\\dfrac{${tex(c / 2, 4)} + ${tex(h, 4)}}{${tex(c / 2, 4)} - ${tex(h, 4)}} = ${tex(r.pK1, 2)}$`;
  });
  const calcPi = $derived(r && r.pI !== null && r.pK1 !== null
    ? `$\\mathrm{pI} = \\dfrac{${tex(r.pK1, 2)} + ${tex(r.pK2, 2)}}{2} = ${tex(r.pI, 2)}$`
    : '$\\mathrm{pI} = \\dfrac{\\mathrm{p}K_1 + \\mathrm{p}K_2}{2}$');
  const acertosFita = $derived(FITAS.filter((p) => b.previsoes[p] === paraOndeAnda(p)).length);
  const fitasFeitas = $derived(FITAS.filter((p) => b.previsoes[p]).length);
  const linhas = $derived([
    { nome: 'pK₁', seu: r?.pK1 ?? null, livro: PK1, crc: crc.pK1 },
    { nome: 'pK₂', seu: r?.pK2 ?? null, livro: PK2, crc: crc.pK2 },
    { nome: 'pI (média)', seu: r?.pI ?? null, livro: PI, crc: crc.pI },
  ]);
  const csv = () => baixarCSV('titulacao-glicina', ['V NaOH (mL);pH', ...b.pontos.map((p) => `${fmt(p.v, 2)};${fmt(p.pH, 2)}`)]);

  // ---------- discussão ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-cargas': b.previsoes[6] ? `Na sua fita em pH 6, a mancha ficou na origem. Você tinha previsto ${b.previsoes[6] === 'parado' ? 'isso mesmo' : 'que ela andaria'}.` : undefined,
    'm-tampao': b.salto && r ? `Na sua curva, o salto está em ${fmt(b.salto.v, 2)} mL e o meio do segundo patamar, em pH ${fmt(r.pK2, 2)}.` : undefined,
    't-lisina': r && r.pI !== null ? `Na glicina, você achou pI = ${fmt(r.pI, 2)} com os dois únicos pKa que ela tem.` : undefined,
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
        <p><strong>Objetivo:</strong> achar os dois pKa e o pI da glicina e provar, na fita, que a carga muda com o pH.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado. Experimente titular sem o HCl, sem calibrar ou com a torneira toda aberta no salto.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>Em que pH a glicina não anda para nenhum lado num campo elétrico?</strong> Ela tem um grupo ácido e um básico na mesma molécula. Titule e descubra quando as cargas se anulam.</p>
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
    <p class="legenda">Adaptada do roteiro de <a href="https://bc2-iitk.vlabs.ac.in/exp/potentiometric-method/procedure.html" target="_blank" rel="noopener">titulação potenciométrica do Virtual Labs</a> (IIT Kanpur, em inglês). Toque numa caixa com “ver a conta”.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
  </section>

  <div class="grade">
    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Curva de titulação</h3>
      <CurvaGlicina {b} />
      <p class="legenda">Faixas claras: onde a glicina é tampão (pKa ± 1). À direita, a carga média da molécula.</p>
      <button type="button" class="botao botao-secundario csv" disabled={b.pontos.length < 2} onclick={csv}>Baixar os pontos (CSV)</button>
    </section>
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <div class="rolavel" role="region" aria-label="Valores medidos e da literatura"><table>
        <thead><tr><th>Valor</th><th>Seu</th><th>Lehninger</th><th>CRC</th></tr></thead>
        <tbody>
          {#each linhas as l}
            <tr><td>{l.nome}</td><td class="mono">{l.seu === null ? '—' : fmt(l.seu, 2)}</td><td class="mono">{fmt(l.livro, 2)}</td><td class="mono">{fmt(l.crc, 2)}</td></tr>
          {/each}
        </tbody>
      </table></div>
      <p class="mono">salto: {b.salto ? `${fmt(b.salto.v, 2)} mL, ${b.salto.pH === null ? 'pH perdido' : `pH ${fmt(b.salto.pH, 1)}`}` : '—'} · fita: {fitasFeitas ? `${acertosFita} de ${fitasFeitas} previsões certas` : '—'}</p>
      <p class="contas"><FormulaPopover rotulo="conta do pK₁" calculo={calcPk1} /> <FormulaPopover rotulo="conta do pI" calculo={calcPi} /></p>
      {#if b.erros.length}<p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>{/if}
      <p class="legenda">Teoria: <a href={url('/bioquimica/agua-tampoes-aminoacidos')}>água, tampões e aminoácidos</a>.</p>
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
