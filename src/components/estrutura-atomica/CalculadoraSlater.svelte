<script lang="ts">
  // ============================================================
  // CalculadoraSlater.svelte — a Z_ef pelas regras de Slater, passo a passo (apoio da âncora do módulo 1).
  //
  // A ideia (a "lacuna" que as calculadoras prontas deixam): o aluno não recebe o número; ele FAZ a conta.
  //  1. AGRUPA os subníveis como Slater: (1s)(2s,2p)(3s,3p)(3d)... Tocando na junção entre dois subníveis
  //     ela alterna entre ")(" (grupos separados) e "," (mesmo grupo); ou ARRASTA um subnível sobre o vizinho
  //     para juntar (e para fora, para separar). Tocar num subnível escolhe o ELÉTRON estudado.
  //  2. Escolhe o FATOR de cada grupo (0; 0,35; 0,85; 1,00 — e 0,30 se o elétron é 1s), tocando no fator.
  //  3. Vê a barra: Z (carga do núcleo) menos a blindagem de cada grupo = Z_ef.
  // Errou? A tela diz POR QUÊ (o texto vem do modelo, com a página do Miessler): no agrupamento, num CARTÃO colado
  // à linha dos grupos (CartaoItem, regra do Gabriel de 09/12/2026); nos fatores, na própria linha do grupo errado.
  // Alternador "Teste: comparar com Clementi–Raimondi": mostra o Z_ef de 1963 ao lado do de Slater.
  //
  // Teclado: Tab chega às junções, aos subníveis e aos fatores; Enter ou espaço alterna; nos fatores,
  // ↑ e ↓ também trocam o valor. A química toda está em src/lib/estrutura-atomica.ts.
  // ============================================================
  import { untrack } from 'svelte';
  import './escala.css';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    ELEMENTOS,
    Z_MAX_CLEMENTI,
    alvoMaisExterno,
    blindagemSlater,
    comSobrescritos,
    conferirAgrupamento,
    explicarFator,
    fatoresPossiveis,
    formatar,
    gruposDeSlater,
    nomeSubnivel,
    porSimbolo,
    porZ,
    subniveis,
    variaveisDaEscala,
    zefClementi,
    type Alvo,
    type Letra,
    type Subnivel,
  } from '../../lib/estrutura-atomica';
  import { selecaoAtomica } from '../../lib/estrutura-atomica-selecao.svelte';

  interface Props {
    /** símbolo do elemento ao abrir (ex.: "Cl") */
    elemento?: string;
    /** subnível do elétron estudado ao abrir (ex.: "3p"); se não houver elétron ali, vale o mais externo */
    alvo?: string;
    /** começa com a comparação com Clementi–Raimondi ligada */
    comparar?: boolean;
    /** texto que descreve o recurso para quem usa leitor de tela (obrigatório) */
    descricao: string;
    area?: string;
  }
  let { elemento = 'Cl', alvo = '3p', comparar = false, descricao, area = 'estrutura' }: Props = $props();
  const uid = $props.id();

  const ler = (nome: string): Alvo => ({ n: Number(nome[0]), l: nome[1] as Letra });

  // ---------- estado ----------
  let Z = $state(porSimbolo(untrack(() => elemento))?.Z ?? 17);
  let alvoNome = $state('');
  let juntos = $state<boolean[]>([]); // juntos[k]: o subnível k e o k+1 estão no mesmo grupo
  let etapa = $state<'agrupar' | 'fatores' | 'pronto'>('agrupar');
  let problemas = $state<string[]>([]);
  let fatores = $state<(number | null)[]>([]); // fator escolhido pelo aluno para cada grupo
  let conferiuFatores = $state(false);
  let mostrouResposta = $state(false);
  let compararAtivo = $state(untrack(() => comparar));

  const el = $derived(porZ(Z)!);
  const subs = $derived(subniveis(el.configuracao));
  const alvoAtual = $derived(ler(alvoNome || '1s'));

  /** Recomeça com outro elemento (ou o mesmo). */
  function reiniciar(novoZ: number, alvoPreferido?: string) {
    Z = novoZ;
    const s = subniveis(porZ(novoZ)!.configuracao);
    const existe = alvoPreferido && s.some((x) => nomeSubnivel(x) === alvoPreferido);
    alvoNome = existe ? alvoPreferido! : nomeSubnivel(alvoMaisExterno(s));
    juntos = Array(Math.max(0, s.length - 1)).fill(false);
    etapa = s.length === 1 ? 'fatores' : 'agrupar'; // o H e o He têm um subnível só: nada a agrupar
    problemas = [];
    fatores = Array(gruposDeSlater(s).length).fill(null);
    conferiuFatores = false;
    mostrouResposta = false;
  }
  reiniciar(untrack(() => Z), untrack(() => alvo));

  // A Tabela periódica pode mandar um elemento (ver estrutura-atomica-selecao.svelte.ts). Se ela mandou antes de a
  // calculadora acordar (client:visible), o pedido é lido aqui na primeira vez.
  $effect(() => {
    const pedido = selecaoAtomica.Z;
    if (pedido !== null && pedido !== untrack(() => Z)) reiniciar(pedido);
  });

  // ---------- ETAPA 1: grupos do aluno ----------
  const gruposDoAluno = $derived.by(() => {
    const g: Subnivel[][] = [];
    subs.forEach((s, k) => {
      if (k === 0 || !juntos[k - 1]) g.push([s]);
      else g[g.length - 1].push(s);
    });
    return g;
  });
  function alternarJuncao(k: number) {
    if (etapa !== 'agrupar') return;
    juntos[k] = !juntos[k];
    problemas = [];
    cartaoGrupos?.fechar();
  }
  // o cartão do erro de agrupamento abre colado à linha dos grupos (o "item" que o aluno montou)
  let cartaoGrupos: CartaoItem | undefined = $state();
  let linhaGrupos: HTMLElement | undefined = $state();
  function conferirGrupos() {
    const r = conferirAgrupamento(subs, gruposDoAluno.map((g) => g.map(nomeSubnivel)));
    problemas = r.problemas;
    if (r.certo) {
      etapa = 'fatores';
      cartaoGrupos?.fechar();
    } else if (linhaGrupos) cartaoGrupos?.abrir(linhaGrupos);
  }
  function mostrarGrupos() {
    // junta k e k+1 sempre que o modelo os põe no mesmo grupo
    const certos = gruposDeSlater(subs).map((g) => g.subniveis.map(nomeSubnivel));
    juntos = subs.slice(0, -1).map((s, k) => certos.some((g) => g.includes(nomeSubnivel(s)) && g.includes(nomeSubnivel(subs[k + 1]))));
    problemas = [];
    etapa = 'fatores';
    mostrouResposta = true;
  }

  // ---------- escolher o elétron estudado ----------
  function escolherAlvo(nome: string) {
    if (nome === alvoNome) return;
    alvoNome = nome;
    // os fatores dependem do elétron escolhido: recomeça a etapa 2 (o agrupamento continua valendo)
    if (etapa !== 'agrupar') {
      etapa = 'fatores';
      fatores = fatores.map(() => null);
      conferiuFatores = false;
    }
  }

  // ---------- arrastar (ponteiro: mouse, toque, caneta) ----------
  let arrasto = $state<{ k: number; x0: number; y0: number; dx: number; dy: number; moveu: boolean } | null>(null);
  function aoApertar(ev: PointerEvent, k: number) {
    if (ev.button !== 0) return;
    arrasto = { k, x0: ev.clientX, y0: ev.clientY, dx: 0, dy: 0, moveu: false };
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  }
  function aoMover(ev: PointerEvent) {
    if (!arrasto) return;
    arrasto.dx = ev.clientX - arrasto.x0;
    arrasto.dy = ev.clientY - arrasto.y0;
    if (Math.hypot(arrasto.dx, arrasto.dy) > 8) arrasto.moveu = true;
  }
  function aoSoltar(ev: PointerEvent) {
    if (!arrasto) return;
    const { k, moveu } = arrasto;
    arrasto = null;
    if (!moveu) {
      escolherAlvo(nomeSubnivel(subs[k])); // foi um toque: escolhe o elétron
      return;
    }
    if (etapa !== 'agrupar') return;
    // onde o subnível foi solto?
    // (o próprio subnível arrastado está embaixo do dedo: pula ele e procura outro)
    const embaixo = document
      .elementsFromPoint(ev.clientX, ev.clientY)
      .find((n) => (n as HTMLElement).dataset?.chip !== undefined && Number((n as HTMLElement).dataset.chip) !== k) as HTMLElement | undefined;
    const destino = embaixo ? Number(embaixo.dataset.chip) : null;
    if (destino !== null && Math.abs(destino - k) === 1) {
      juntos[Math.min(k, destino)] = true; // solto sobre o vizinho: juntam
    } else if (destino === null) {
      if (k > 0) juntos[k - 1] = false; // solto fora: sai do grupo
      if (k < juntos.length) juntos[k] = false;
    }
    problemas = [];
  }
  function teclaChip(ev: KeyboardEvent, k: number) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      escolherAlvo(nomeSubnivel(subs[k]));
    }
  }

  // ---------- ETAPA 2: fatores ----------
  const resposta = $derived(blindagemSlater(subs, alvoAtual, el.Z));
  const opcoes = $derived(fatoresPossiveis(alvoAtual));
  function proximoFator(j: number, passo = 1) {
    const atual = fatores[j];
    const i = atual === null ? (passo > 0 ? -1 : 0) : opcoes.indexOf(atual);
    fatores[j] = opcoes[(i + passo + opcoes.length) % opcoes.length];
    conferiuFatores = false;
  }
  function teclaFator(ev: KeyboardEvent, j: number) {
    if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') {
      ev.preventDefault();
      proximoFator(j, 1);
    }
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') {
      ev.preventDefault();
      proximoFator(j, -1);
    }
  }
  const fatorCerto = (j: number) => fatores[j] !== null && Math.abs((fatores[j] as number) - resposta.contribuicoes[j].fator) < 1e-9;
  function conferirFatores() {
    conferiuFatores = true;
    if (resposta.contribuicoes.every((_, j) => fatorCerto(j))) etapa = 'pronto';
  }
  function mostrarFatores() {
    fatores = resposta.contribuicoes.map((c) => c.fator);
    conferiuFatores = true;
    mostrouResposta = true;
    etapa = 'pronto';
  }
  const faltam = $derived(fatores.filter((f) => f === null).length);

  // ---------- resultado ----------
  const parcelas = $derived(resposta.contribuicoes.filter((c) => c.total > 0));
  const conta = $derived(parcelas.map((c) => `${c.eletrons} × ${formatar(c.fator, 2)}`).join(' + ') || '0');
  const clementi = $derived(zefClementi(el.Z, alvoAtual));
  // comparação de todos os subníveis ocupados (Slater × Clementi), para ver onde o Slater erra mais
  const comparacao = $derived(
    subs.map((s) => ({ nome: nomeSubnivel(s), slater: blindagemSlater(subs, s, el.Z).zef, clementi: zefClementi(el.Z, s) })),
  );
  const escalaZ = $derived(Math.max(el.Z, 1));
  const nomeAlvo = $derived(nomeSubnivel(alvoAtual));
  const sobrescrito = (k: number) => String(k).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);

  // navegação entre elementos
  const indice = $derived(ELEMENTOS.findIndex((e) => e.Z === Z));
  const irPara = (i: number) => reiniciar(ELEMENTOS[(i + ELEMENTOS.length) % ELEMENTOS.length].Z);
  // Escolha do elemento SEM formulário (regra do Gabriel): ‹ e › andam de um em um; no mostrador, as setas andam de um,
  // PageUp/PageDown de 10 e Home/End vão ao primeiro e ao último. A Tabela periódica também pode mandar um elemento.
  function teclaElemento(ev: KeyboardEvent) {
    const passos: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
    if (ev.key in passos) irPara(Math.min(ELEMENTOS.length - 1, Math.max(0, indice + passos[ev.key])));
    else if (ev.key === 'Home') irPara(0);
    else if (ev.key === 'End') irPara(ELEMENTOS.length - 1);
    else return;
    ev.preventDefault();
  }
</script>

<section
  id="calculadora-slater"
  tabindex="-1"
  class="calc escala-viva cartao"
  data-area={area}
  style={variaveisDaEscala()}
  aria-labelledby={`${uid}-titulo`}
  aria-describedby={`${uid}-descricao`}
>
  <header class="topo">
    <h3 id={`${uid}-titulo`}>Calculadora de Slater</h3>
    <p id={`${uid}-descricao`} class="so-leitor">{descricao}</p>
    <div class="escolha-elemento">
      <button type="button" class="botao botao-secundario seta" aria-label="Elemento anterior" onclick={() => irPara(indice - 1)}>‹</button>
      <span
        class="mostrador"
        role="spinbutton"
        tabindex="0"
        aria-label="Elemento (setas mudam; PageUp e PageDown pulam 10)"
        aria-valuemin={ELEMENTOS[0].Z}
        aria-valuemax={ELEMENTOS[ELEMENTOS.length - 1].Z}
        aria-valuenow={Z}
        aria-valuetext={`${el.nome}, Z = ${Z}`}
        onkeydown={teclaElemento}
      ><span class="mono">{Z}</span> · <strong>{el.simbolo}</strong> · {el.nome}</span>
      <button type="button" class="botao botao-secundario seta" aria-label="Próximo elemento" onclick={() => irPara(indice + 1)}>›</button>
    </div>
  </header>

  <p class="config">
    <strong>{el.nome}</strong> (Z = {el.Z}): <span class="mono">{comSobrescritos(el.configuracao)}</span>
  </p>

  <!-- ===== ETAPA 1: agrupar ===== -->
  <div class="etapa">
    <h4 class="rotulo">1 · Agrupe os subníveis como Slater e toque no elétron que quer estudar</h4>
    <p class="legenda">
      Escritos em ordem de n e depois de l. Toque na junção entre dois subníveis para alternar entre
      <span class="mono">)(</span> (grupos separados) e <span class="mono">,</span> (mesmo grupo), ou arraste um subnível sobre o
      vizinho. Elétron estudado: <strong class="mono">{nomeAlvo}</strong>.
    </p>
    <div class="linha-grupos" role="group" aria-label="Subníveis e grupos de Slater" bind:this={linhaGrupos}>
      <span class="parentese" aria-hidden="true">(</span>
      {#each subs as s, k (nomeSubnivel(s))}
        {@const nome = nomeSubnivel(s)}
        <button
          type="button"
          class="chip"
          class:alvo={nome === nomeAlvo}
          class:arrastando={arrasto?.k === k && arrasto.moveu}
          style={arrasto?.k === k && arrasto.moveu ? `transform: translate(${arrasto.dx}px, ${arrasto.dy}px)` : ''}
          data-chip={k}
          aria-pressed={nome === nomeAlvo}
          aria-label={`${nome}, ${s.eletrons} ${s.eletrons === 1 ? 'elétron' : 'elétrons'}${nome === nomeAlvo ? ', elétron estudado' : ''}. Enter escolhe este elétron.`}
          onpointerdown={(ev) => aoApertar(ev, k)}
          onpointermove={aoMover}
          onpointerup={aoSoltar}
          onpointercancel={() => (arrasto = null)}
          onkeydown={(ev) => teclaChip(ev, k)}
        >
          <span class="mono">{s.n}{s.l}{sobrescrito(s.eletrons)}</span>
          {#if nome === nomeAlvo}<span class="marca" aria-hidden="true">e⁻</span>{/if}
        </button>
        {#if k < subs.length - 1}
          <button
            type="button"
            class="juncao mono"
            class:unida={juntos[k]}
            disabled={etapa !== 'agrupar'}
            aria-pressed={juntos[k]}
            aria-label={`Junção entre ${nome} e ${nomeSubnivel(subs[k + 1])}: ${juntos[k] ? 'mesmo grupo' : 'grupos separados'}. Toque para ${juntos[k] ? 'separar' : 'juntar'}.`}
            onclick={() => alternarJuncao(k)}
          >{juntos[k] ? ',' : ')('}</button>
        {/if}
      {/each}
      <span class="parentese" aria-hidden="true">)</span>
    </div>

    {#if etapa === 'agrupar'}
      <div class="acoes">
        <button type="button" class="botao botao-principal" onclick={conferirGrupos}>Conferir os grupos</button>
        <button type="button" class="botao botao-secundario" onclick={mostrarGrupos}>Mostrar os grupos de Slater</button>
      </div>
      <CartaoItem bind:this={cartaoGrupos} rotulo="Por que o agrupamento não confere" titulo="Confira os grupos">
        <ul class="mensagens">
          {#each problemas as p}<li>{p}</li>{/each}
        </ul>
      </CartaoItem>
    {:else}
      <p class="msg certo" role="status">
        <strong>Grupos de Slater:</strong>
        <span class="mono">{gruposDeSlater(subs).map((g) => `(${g.chave})`).join(' ')}</span>
      </p>
    {/if}
  </div>

  <!-- ===== ETAPA 2: fatores ===== -->
  {#if etapa !== 'agrupar'}
    <div class="etapa">
      <h4 class="rotulo">2 · Quanto cada grupo blinda um elétron {nomeAlvo}?</h4>
      <p class="legenda">Toque no fator de cada grupo para trocá-lo (ou use ↑ e ↓). Depois confira.</p>
      <ol class="fatores">
        {#each resposta.contribuicoes as c, j (c.grupo)}
          {@const f = fatores[j]}
          {@const ok = conferiuFatores && fatorCerto(j)}
          {@const errado = conferiuFatores && !fatorCerto(j)}
          <li class:ok class:errado>
            <span class="mono grupo">({c.grupo})</span>
            <span class="qtd">
              {c.eletrons} {c.eletrons === 1 ? 'elétron' : 'elétrons'}{c.relacao === 'mesmo' ? ' (sem contar o estudado)' : ''}
            </span>
            <span class="mono vezes" aria-hidden="true">×</span>
            <button
              type="button"
              class="fator mono"
              disabled={etapa === 'pronto'}
              aria-label={`Fator do grupo (${c.grupo}): ${f === null ? 'ainda não escolhido' : formatar(f, 2)}. Toque para trocar.`}
              onclick={() => proximoFator(j)}
              onkeydown={(ev) => teclaFator(ev, j)}
            >{f === null ? '?' : formatar(f, 2)}</button>
            <span class="mono total">= {f === null ? '…' : formatar(c.eletrons * f, 2)}</span>
            {#if errado}
              <span class="porque"><strong>Confira:</strong> {explicarFator(c.relacao, alvoAtual)}</span>
            {:else if ok && etapa === 'pronto'}
              <span class="porque legenda">{explicarFator(c.relacao, alvoAtual)}</span>
            {/if}
          </li>
        {/each}
      </ol>
      {#if etapa === 'fatores'}
        <div class="acoes">
          <button type="button" class="botao botao-principal" onclick={conferirFatores} disabled={faltam > 0}>
            {faltam > 0 ? `Escolha os fatores (faltam ${faltam})` : 'Conferir os fatores'}
          </button>
          <button type="button" class="botao botao-secundario" onclick={mostrarFatores}>Mostrar os fatores</button>
        </div>
      {/if}
    </div>
  {/if}

  <!-- ===== ETAPA 3: resultado ===== -->
  {#if etapa === 'pronto'}
    <div class="etapa" aria-live="polite">
      <h4 class="rotulo">3 · Carga nuclear efetiva do elétron {nomeAlvo}</h4>
      <!-- barra: o comprimento todo é Z; cada parte cinza-azulada é a blindagem de um grupo; o resto é Z_ef -->
      <div class="barra" role="img" aria-label={`Barra de comprimento Z = ${el.Z}: a blindagem σ = ${formatar(resposta.sigma, 2)} ocupa ${Math.round((resposta.sigma / escalaZ) * 100)}% e a Z_ef = ${formatar(resposta.zef, 2)} o resto.`}>
        {#each parcelas as c, k (c.grupo)}
          <span class="parte sigma" style={`width: ${(c.total / escalaZ) * 100}%; background: color-mix(in srgb, var(--texto-secundario) var(--escala-${k % 2 === 0 ? 2 : 3}), var(--superficie))`} title={`(${c.grupo}): ${formatar(c.total, 2)}`}></span>
        {/each}
        <span class="parte zef" style={`width: ${(resposta.zef / escalaZ) * 100}%`}></span>
      </div>
      <div class="legenda-barra legenda" aria-hidden="true">
        <span><span class="amostra sigma"></span> blindagem σ, grupo a grupo</span>
        <span><span class="amostra zef"></span> Z<sub>ef</sub></span>
      </div>
      <p class="mono equacao">σ = {conta} = {formatar(resposta.sigma, 2)}</p>
      <p class="mono equacao destaque-final">Z<sub>ef</sub> = Z − σ = {el.Z} − {formatar(resposta.sigma, 2)} = <strong>{formatar(resposta.zef, 2)}</strong></p>
      {#if mostrouResposta}
        <p class="legenda">Você pediu para ver uma parte da resposta. Escolha outro elemento e tente sozinho.</p>
      {:else}
        <p class="msg certo"><strong>Muito bem:</strong> agrupamento e fatores conferem com as regras de Slater (Miessler, p. 30–33).</p>
      {/if}

      <!-- alternador "teste": comparar com Clementi–Raimondi (decisão do Gabriel pendente) -->
      <div class="comparar">
        <button type="button" class="pilula teste" aria-pressed={compararAtivo} onclick={() => (compararAtivo = !compararAtivo)}>
          Teste: comparar com Clementi–Raimondi
        </button>
        {#if compararAtivo}
          {#if el.Z > Z_MAX_CLEMENTI}
            <p class="legenda">
              Sem dado para comparar: a tabela de Clementi e Raimondi (1963) vai até Z = {Z_MAX_CLEMENTI}. Os elementos de Z = 37 a 86
              estão num artigo de 1967, ainda não consultado (pendente).
            </p>
          {:else}
            <p>
              Clementi e Raimondi (1963), a partir de cálculos de campo autoconsistente: Z<sub>ef</sub> do {nomeAlvo} =
              <strong class="mono">{clementi === null ? 'sem dado' : formatar(clementi, 3)}</strong>
              {#if clementi !== null}(Slater: <span class="mono">{formatar(resposta.zef, 2)}</span>; diferença de
                <span class="mono">{formatar(Math.abs(clementi - resposta.zef), 2)}</span>).{/if}
            </p>
            <table class="tabela-comparacao">
              <caption class="legenda">Z<sub>ef</sub> de cada subnível do {el.simbolo}: Slater × Clementi–Raimondi</caption>
              <thead>
                <tr><th scope="col">Subnível</th><th scope="col">Slater</th><th scope="col">Clementi–Raimondi</th><th scope="col"><span class="so-leitor">Barras</span></th></tr>
              </thead>
              <tbody>
                {#each comparacao as linha (linha.nome)}
                  <tr class:estudado={linha.nome === nomeAlvo}>
                    <th scope="row" class="mono">{linha.nome}</th>
                    <td class="mono">{formatar(linha.slater, 2)}</td>
                    <td class="mono">{linha.clementi === null ? 's/d' : formatar(linha.clementi, 3)}</td>
                    <td class="barras" aria-hidden="true">
                      <span class="b slater" style={`width: ${(linha.slater / escalaZ) * 100}%`}></span>
                      {#if linha.clementi !== null}<span class="b clementi" style={`width: ${(linha.clementi / escalaZ) * 100}%`}></span>{/if}
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
            <p class="legenda">
              Barra cheia = Slater; barra contornada = Clementi–Raimondi. Repare: Slater dá o MESMO valor para ns e np (estão no
              mesmo grupo), mas o cálculo distingue os dois, porque o elétron s penetra mais perto do núcleo.
              Fonte: E. Clementi e D. L. Raimondi, J. Chem. Phys. 38, 2686 (1963); valores lidos numa tabela secundária, ainda a conferir no artigo.
            </p>
          {/if}
        {/if}
      </div>
    </div>
  {/if}
</section>

<style>
  .calc {
    display: grid;
    grid-template-columns: minmax(0, 1fr); /* a grade larga rola dentro do cartão, sem alargá-lo */
    gap: var(--espaco-3);
    scroll-margin-top: var(--espaco-5);
  }
  .calc:focus {
    outline: none;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .topo h3 {
    margin: 0;
  }
  .escolha-elemento {
    display: flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .seta {
    min-width: var(--altura-toque);
    padding: 0;
    font-size: var(--tamanho-h3);
  }
  .mostrador {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
    min-height: var(--altura-toque);
    min-width: 10rem;
    justify-content: center;
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
  }
  .mostrador:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .config {
    margin: 0;
  }
  h4 {
    margin: 0;
    color: var(--area);
  }
  .etapa {
    display: grid;
    gap: var(--espaco-2);
    padding-top: var(--espaco-3);
    border-top: var(--borda-fina) solid var(--borda);
  }
  .etapa p {
    margin: 0;
  }

  /* ----- linha dos grupos: ( 1s² )( 2s² , 2p⁶ )( ... ) ----- */
  .linha-grupos {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    row-gap: var(--espaco-2);
    padding: var(--espaco-2) 0;
  }
  .parentese {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-h3);
    color: var(--texto-secundario);
  }
  .chip {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: grab;
    touch-action: none; /* o arraste no toque não rola a página */
    user-select: none;
  }
  .chip.alvo {
    border-color: var(--area);
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
  }
  .chip.arrastando {
    z-index: 2;
    cursor: grabbing;
    box-shadow: 0 4px 12px color-mix(in srgb, var(--texto) 18%, transparent);
  }
  .marca {
    font-size: var(--tamanho-legenda);
  }
  .juncao {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--texto-secundario);
    font-size: var(--tamanho-h3);
    cursor: pointer;
  }
  .juncao.unida {
    min-width: var(--espaco-5);
    color: var(--area);
    font-weight: 700;
  }
  .juncao:not(:disabled):hover {
    color: var(--area);
  }
  .juncao:disabled {
    cursor: default;
  }

  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .mensagens {
    display: grid;
    gap: var(--espaco-2);
    margin: 0;
    padding-left: var(--espaco-3);
  }
  .msg {
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
  }
  .msg.certo {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }

  /* ----- fatores ----- */
  .fatores {
    display: grid;
    gap: var(--espaco-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .fatores li {
    display: grid;
    grid-template-columns: minmax(5rem, auto) 1fr auto auto minmax(4rem, auto);
    align-items: center;
    gap: var(--espaco-1) var(--espaco-2);
    padding: var(--espaco-1) var(--espaco-2);
    border-radius: var(--raio-sm);
  }
  .fatores li.errado {
    background: var(--aviso-suave);
  }
  .fatores li.ok {
    background: var(--destaque-suave);
  }
  .grupo {
    font-weight: 700;
    color: var(--texto);
  }
  .qtd {
    font-size: var(--tamanho-rotulo);
  }
  .fator {
    min-width: calc(var(--altura-toque) * 1.6);
    min-height: var(--altura-toque);
    border: var(--borda-fina) dashed var(--area);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--area);
    font-weight: 700;
    cursor: pointer;
  }
  .fator:disabled {
    border-style: solid;
    cursor: default;
  }
  .total {
    text-align: right;
  }
  .porque {
    grid-column: 1 / -1;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .errado .porque {
    color: var(--aviso);
  }

  /* ----- barra Z = σ + Z_ef ----- */
  .barra {
    display: flex;
    height: var(--espaco-5);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    overflow: hidden;
    background: var(--superficie);
  }
  .parte {
    height: 100%;
  }
  .parte + .parte {
    border-left: var(--borda-fina) solid var(--superficie);
  }
  .parte.zef {
    background: var(--area);
  }
  .legenda-barra {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
  }
  .legenda-barra > span {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .amostra {
    width: var(--espaco-3);
    height: var(--espaco-3);
    border-radius: 4px;
  }
  .amostra.sigma {
    background: color-mix(in srgb, var(--texto-secundario) var(--escala-3), var(--superficie));
  }
  .amostra.zef {
    background: var(--area);
  }
  .equacao {
    overflow-wrap: anywhere;
  }
  .destaque-final strong {
    color: var(--area);
  }

  /* ----- comparação ----- */
  .comparar {
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
  }
  .pilula {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) dashed var(--aviso);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--aviso);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--aviso-suave);
    border-style: solid;
  }
  .tabela-comparacao {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--tamanho-rotulo);
  }
  .tabela-comparacao caption {
    text-align: left;
    padding-bottom: var(--espaco-1);
  }
  .tabela-comparacao th,
  .tabela-comparacao td {
    padding: var(--espaco-1) var(--espaco-2);
    border-bottom: var(--borda-fina) solid var(--borda);
    text-align: left;
  }
  .tabela-comparacao tr.estudado {
    background: var(--area-suave);
  }
  .barras {
    width: 40%;
  }
  .b {
    display: block;
    height: var(--espaco-2);
    border-radius: 4px;
  }
  .b + .b {
    margin-top: 2px;
  }
  .b.slater {
    background: var(--area);
  }
  .b.clementi {
    border: var(--borda-fina) solid var(--area);
    background: var(--superficie);
  }

  @media (max-width: 767px) {
    .fatores li {
      grid-template-columns: auto 1fr auto;
    }
    .qtd {
      grid-column: 2 / -1;
      grid-row: 1;
    }
    .vezes {
      display: none;
    }
    .barras {
      display: none;
    }
  }
</style>
