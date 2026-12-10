<script lang="ts">
  // ============================================================
  // FrostClicavel.svelte — a ÂNCORA do módulo 7: diagrama de Frost em que o aluno TOCA numa espécie.
  //
  // O que acontece ao escolher uma espécie (no Latimer de cima ou no ponto do gráfico):
  //   1. a reta tracejada entre as duas vizinhas aparece, e os dois E° vizinhos (as inclinações) acendem no Latimer;
  //   2. antes do veredito, o aluno PREVÊ: o ponto está acima da reta (desproporciona) ou abaixo (estável)?
  //   3. o veredito vem com o porquê (E° da direita × E° da esquerda, a regra do Miessler, p. 251), e o
  //      cartão colado ao ponto (Enter ou clique) traz fórmula, estado de oxidação, nE° e as etapas com fonte.
  // O Latimer fica em cima e se atualiza junto: o mesmo dado lido de dois jeitos.
  //
  // Eixo x DECRESCENTE (+5 à esquerda, −3 à direita), como na Fig. 8.4 do Miessler (p. 251): assim o lado
  // oxidado fica à esquerda nos dois diagramas. Muitos livros desenham o eixo crescente; a tela avisa.
  //
  // Honestidade dos dados:
  //   · etapa "derivada" (calculada com duas semirreações do livro, ex.: ClO⁻/Cl₂ em base) → ponto vazado + "calc.";
  //   · etapa sem fonte ("lacuna", [PENDENTE_FONTE]) → seta tracejada "sem fonte" e o pedaço sem eixo comum NÃO é
  //     desenhado (o Mn em base não é oferecido por isso).
  //
  // Toda a química vem do modelo (src/lib/redox.ts); aqui só se desenha.
  // Teclado: Tab chega ao Latimer e ao gráfico (um ponto de parada cada, "tabindex móvel"); ← → percorrem as espécies;
  // Enter no ponto abre o cartão; Esc fecha. Toque: alvos de 44 px no celular.
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  //   elemento  (opcional) 'N' (padrão) | 'Cl' | 'Mn' | 'Cr'
  //   meio      (opcional) 'acido' (padrão) | 'basico'
  // ============================================================
  import { tick, untrack } from 'svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    MEIOS_DISPONIVEIS,
    NOME_DO_ELEMENTO,
    eCurto,
    faixaDoEixo,
    frostDeLatimer,
    latimer,
    vereditoDaEspecie,
    volts,
    type Meio,
  } from '../../lib/redox';

  type El = 'N' | 'Cl' | 'Mn' | 'Cr';
  interface Props {
    descricao: string;
    elemento?: El;
    meio?: Meio;
  }
  let { descricao, elemento: elInicial = 'N', meio: meioInicial = 'acido' }: Props = $props();
  const uid = $props.id();

  const ELEMENTOS: El[] = ['N', 'Cl', 'Mn', 'Cr'];
  const MEIOS: Meio[] = ['acido', 'basico'];
  const ROTULO_MEIO: Record<Meio, string> = { acido: 'Ácido (pH 0)', basico: 'Básico (pH 14)' };
  /** Por que um meio falta: dito na tela, não escondido. */
  const SEM_MEIO: Record<El, string> = {
    N: 'Nitrogênio: o módulo usa só o meio ácido (Fig. 8.4 do Miessler).',
    Cl: '',
    Mn: 'Manganês em meio básico: falta o E° de MnO₂ → Mn(OH)₃ com fonte; veja o cromo.',
    Cr: '',
  };
  const FONTE: Record<El, string> = {
    N: 'Miessler, Fischer e Tarr, 5ª ed., p. 251 (Fig. 8.4)',
    Cl: 'CRC Handbook, "Electrochemical Series" (página pendente)',
    Mn: 'CRC Handbook, "Electrochemical Series" (página pendente)',
    Cr: 'CRC Handbook, "Electrochemical Series" (página pendente)',
  };

  /** o marcador técnico do JSON nunca aparece na tela: vira "página pendente" */
  const textoFonte = (t: string) => t.replace(/página impressa \[PENDENTE_FONTE\]/g, 'página pendente').replace(/\[PENDENTE_FONTE\]/g, 'pendente');

  const meioValido = (e: El, m: Meio): Meio => (MEIOS_DISPONIVEIS[e].includes(m) ? m : 'acido');
  let el = $state<El>(untrack(() => (ELEMENTOS.includes(elInicial) ? elInicial : 'N')));
  let meio = $state<Meio>(untrack(() => meioValido(el, meioInicial)));
  let sobrepor = $state(false);

  const lat = $derived(latimer(el, meio)!);
  const frost = $derived(frostDeLatimer(lat));
  /** só o pedaço que contém a referência tem eixo; o resto (se houver lacuna) não é desenhado */
  const segRef = $derived(frost.pontos.find((p) => p.id === lat.referencia)?.segmento ?? 0);
  const pontos = $derived(frost.pontos.filter((p) => p.segmento === segRef));
  const doisMeios = $derived(MEIOS_DISPONIVEIS[el].length === 2);
  const outroMeio = $derived<Meio>(meio === 'acido' ? 'basico' : 'acido');
  const outro = $derived.by(() => {
    if (!doisMeios) return [];
    const l = latimer(el, outroMeio);
    return l ? frostDeLatimer(l).pontos : [];
  });

  // espécie escolhida (índice no Latimer); começa na do meio da escada, que tem dois vizinhos
  let sel = $state(untrack(() => Math.floor((latimer(el, meio)?.especies.length ?? 1) / 2)));
  const atual = $derived(lat.especies[Math.min(sel, lat.especies.length - 1)]);
  const veredito = $derived(vereditoDaEspecie(lat, Math.min(sel, lat.especies.length - 1)));
  const temVizinhos = $derived(veredito.tipo === 'desproporciona' || veredito.tipo === 'comproporciona');

  // palpites: chave "Cl-basico-Cl2" → o que o aluno previu (e se já revelou)
  let palpites = $state<Record<string, 'acima' | 'abaixo' | 'ver'>>({});
  const chave = $derived(`${el}-${meio}-${atual.id}`);
  const palpite = $derived(palpites[chave]);
  const revelado = $derived(!temVizinhos || palpite !== undefined);

  function trocarElemento(e: El) {
    if (e === el) return;
    el = e;
    meio = meioValido(e, meio);
    sel = Math.floor(lat.especies.length / 2);
    if (!doisMeios) sobrepor = false;
    cartao?.fechar();
  }
  function trocarMeio(m: Meio) {
    if (m === meio || !MEIOS_DISPONIVEIS[el].includes(m)) return;
    const id = atual.id;
    meio = m;
    // a mesma espécie, se existir no outro meio (Cl₂, Cl⁻...); senão a do mesmo estado de oxidação; senão o meio da escada
    const porId = lat.especies.findIndex((s) => s.id === id);
    const porOx = lat.especies.findIndex((s) => s.estado_de_oxidacao === atual.estado_de_oxidacao);
    sel = porId >= 0 ? porId : porOx >= 0 ? porOx : Math.floor(lat.especies.length / 2);
    cartao?.fechar();
  }
  function prever(p: 'acima' | 'abaixo' | 'ver') {
    palpites = { ...palpites, [chave]: p };
  }
  const acertou = $derived(
    palpite === 'acima' ? veredito.tipo === 'desproporciona' : palpite === 'abaixo' ? veredito.tipo === 'comproporciona' : null,
  );

  // ---------- teclado: ← → movem a escolha (no Latimer e no gráfico) ----------
  let raizLatimer: HTMLElement | undefined = $state();
  let raizGrafico: SVGElement | undefined = $state();
  async function mover(ev: KeyboardEvent, onde: 'latimer' | 'grafico') {
    const n = lat.especies.length;
    let novo = sel;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') novo = Math.min(n - 1, sel + 1);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') novo = Math.max(0, sel - 1);
    else if (ev.key === 'Home') novo = 0;
    else if (ev.key === 'End') novo = n - 1;
    else if (onde === 'grafico' && (ev.key === 'Enter' || ev.key === ' ')) {
      ev.preventDefault();
      abrirFicha(ev.currentTarget as HTMLElement);
      return;
    } else return;
    ev.preventDefault();
    sel = novo;
    await tick();
    const raiz = onde === 'latimer' ? raizLatimer : raizGrafico;
    (raiz?.querySelector(`[data-i="${novo}"]`) as HTMLElement | SVGElement | null)?.focus();
  }

  // ---------- cartão colado ao ponto ----------
  let cartao: CartaoItem | undefined = $state();
  function abrirFicha(alvo: Element) {
    cartao?.abrir(alvo as HTMLElement);
  }
  function tocarPonto(i: number, ev: MouseEvent) {
    sel = i;
    abrirFicha(ev.currentTarget as Element);
  }
  const etapaEsq = $derived(sel > 0 ? lat.etapas[sel - 1] : undefined);
  const etapaDir = $derived(sel < lat.etapas.length ? lat.etapas[sel] : undefined);
  const pontoAtual = $derived(frost.pontos[sel]);

  // ---------- geometria ----------
  let largura = $state(0);
  const estreita = $derived(largura > 0 && largura < 520);
  const ALTURA = $derived(estreita ? 300 : 360);
  const M_TOPO = 16;
  const M_BASE = 44;
  const M_ESQ = 44;
  const M_DIR = 20;
  const oxMax = $derived(Math.max(...lat.especies.map((s) => s.estado_de_oxidacao)));
  const oxMin = $derived(Math.min(...lat.especies.map((s) => s.estado_de_oxidacao)));
  const passoX = $derived((largura - M_ESQ - M_DIR) / Math.max(1, oxMax - oxMin));
  // eixo DECRESCENTE: o estado mais alto fica à esquerda
  const x = (ox: number) => M_ESQ + (oxMax - ox) * passoX;
  // a escala usa os dois meios do elemento: trocar de meio mostra a mudança no MESMO eixo
  const faixa = $derived(faixaDoEixo([...pontos.map((p) => p.nE), ...outro.map((p) => p.nE)], 0.4));
  const y = (v: number) => M_TOPO + ((faixa.max - v) / (faixa.max - faixa.min)) * (ALTURA - M_TOPO - M_BASE);
  const passoY = $derived(faixa.max - faixa.min > 8 ? 2 : 1);
  const marcasY = $derived.by(() => {
    const m: number[] = [];
    for (let v = Math.ceil(faixa.min / passoY) * passoY; v <= faixa.max + 1e-9; v += passoY) m.push(v);
    return m;
  });
  const marcasX = $derived.by(() => {
    const m: number[] = [];
    for (let o = oxMax; o >= oxMin; o--) m.push(o);
    return m;
  });
  const todosRotulos = $derived(passoX >= 56);
  const raioToque = 22; // 44 px de alvo; alvos vizinhos podem se tocar (o mais próximo do dedo é desenhado por cima)
  const caminho = (ps: { estado: number; nE: number }[]) => ps.map((p, i) => `${i ? 'L' : 'M'} ${x(p.estado)} ${y(p.nE)}`).join(' ');

  /** rótulo do ponto: acima dele, exceto num "vale" (os dois vizinhos mais altos), onde vai abaixo e não cruza a linha */
  function rotuloAcima(i: number) {
    const p = frost.pontos[i];
    const viz = [frost.pontos[i - 1], frost.pontos[i + 1]].filter(Boolean);
    return viz.length === 0 || !viz.every((v) => v.nE > p.nE);
  }

  const fmtOx = (o: number) => (o > 0 ? `+${o}` : o < 0 ? `−${-o}` : '0');

  const descricaoDesenho = $derived(
    `Diagrama de Frost do ${NOME_DO_ELEMENTO[el]} em meio ${meio === 'acido' ? 'ácido' : 'básico'}; eixo x: estado de oxidação, de ${fmtOx(oxMax)} a ${fmtOx(oxMin)}; eixo y: nE° em volts. ` +
      pontos.map((p) => `${p.formula} (${fmtOx(p.estado)}; ${volts(p.nE, 2)})`).join(', ') +
      `. Escolhido: ${atual.formula}. Use as setas para percorrer e Enter para abrir a ficha.`,
  );
</script>

<section class="frost cartao" data-area="redox" aria-label={descricao}>
  <div class="controles">
    <div class="grupo" role="group" aria-label="Elemento">
      {#each ELEMENTOS as e (e)}
        <button type="button" class="botao opcao" aria-pressed={el === e} onclick={() => trocarElemento(e)}>{e}</button>
      {/each}
    </div>
    <div class="grupo" role="group" aria-label="Meio">
      {#each MEIOS as m (m)}
        <button type="button" class="botao opcao meio" aria-pressed={meio === m} disabled={!MEIOS_DISPONIVEIS[el].includes(m)} onclick={() => trocarMeio(m)}>
          {ROTULO_MEIO[m]}
        </button>
      {/each}
      <button type="button" class="botao opcao" aria-pressed={sobrepor} disabled={!doisMeios} onclick={() => (sobrepor = !sobrepor)}>
        Sobrepor o outro meio
      </button>
    </div>
  </div>
  <p class="aviso-meio">{SEM_MEIO[el] || ' '}</p>

  <!-- Latimer: as mesmas espécies, do mais oxidado (esquerda) ao mais reduzido; o número é o E° de cada redução -->
  <div class="latimer" role="group" aria-label={`Diagrama de Latimer do ${NOME_DO_ELEMENTO[el]} (setas ← → escolhem a espécie)`} bind:this={raizLatimer}>
    {#each lat.especies as s, i (s.id)}
      <button
        type="button"
        class="especie"
        class:escolhida={i === sel}
        data-i={i}
        tabindex={i === sel ? 0 : -1}
        aria-pressed={i === sel}
        onclick={() => (sel = i)}
        onkeydown={(ev) => mover(ev, 'latimer')}
      >
        <span class="ox">{fmtOx(s.estado_de_oxidacao)}</span>
        <span class="formula">{s.formula}</span>
        <span class="so-leitor">, {s.nome}</span>
      </button>
      {#if i < lat.etapas.length}
        {@const e = lat.etapas[i]}
        <span class="seta" class:vizinha={temVizinhos && (i === sel - 1 || i === sel)} class:lacuna={e.E === null} class:derivada={e.tipo === 'derivada'}>
          <span class="valor">{e.E === null ? 'sem fonte' : eCurto(e.E) + (e.tipo === 'derivada' ? '*' : '')}</span>
          <span class="traco" aria-hidden="true">→</span>
        </span>
      {/if}
    {/each}
  </div>

  <div class="corpo">
    <div class="quadro" bind:clientWidth={largura}>
      {#if largura > 0}
        <svg
          width={largura}
          height={ALTURA}
          viewBox={`0 0 ${largura} ${ALTURA}`}
          role="group"
          aria-label={descricaoDesenho}
          bind:this={raizGrafico}
        >
          <!-- grade e eixos -->
          {#each marcasY as v (v)}
            <line x1={M_ESQ} x2={largura - M_DIR} y1={y(v)} y2={y(v)} class={v === 0 ? 'zero' : 'grade'} />
            <text x={M_ESQ - 6} y={y(v) + 4} class="eixo" text-anchor="end">{v < 0 ? `−${-v}` : v}</text>
          {/each}
          {#each marcasX as o (o)}
            <text x={x(o)} y={ALTURA - M_BASE + 16} class="eixo" text-anchor="middle">{fmtOx(o)}</text>
          {/each}
          <text x={(M_ESQ + largura - M_DIR) / 2} y={ALTURA - 6} class="titulo-eixo" text-anchor="middle">estado de oxidação (decresce →)</text>
          <text x={12} y={M_TOPO + (ALTURA - M_TOPO - M_BASE) / 2} class="titulo-eixo" text-anchor="middle" transform={`rotate(-90 12 ${M_TOPO + (ALTURA - M_TOPO - M_BASE) / 2})`}>nE° (V)</text>

          <!-- o outro meio, pontilhado fino, para comparar no mesmo eixo -->
          {#if sobrepor && outro.length > 0}
            {@const ult = outro[0]}
            <path d={caminho(outro)} class="outro" />
            <text x={x(ult.estado) + 8} y={y(ult.nE) - 8} class="rotulo-outro">{outroMeio === 'acido' ? 'ácido' : 'básico'} (pontilhado)</text>
          {/if}

          <!-- a linha do Frost: liga vizinhas do Latimer; a inclinação de cada trecho é o E° da etapa -->
          <path d={caminho(pontos)} class="linha" />

          <!-- a reta entre as vizinhas da escolhida + os E° das duas etapas -->
          {#if temVizinhos}
            {@const a = frost.pontos[sel - 1]}
            {@const c = frost.pontos[sel + 1]}
            <line x1={x(a.estado)} y1={y(a.nE)} x2={x(c.estado)} y2={y(c.nE)} class="reta" />

          {/if}

          <!-- os pontos: tocáveis; tabindex móvel (só o escolhido entra no Tab) -->
          {#each pontos as p (p.id)}
            {@const i = p.indice}
            {@const acima = rotuloAcima(i)}
            <g
              class="ponto"
              class:escolhido={i === sel}
              class:calculado={p.calculado}
              role="button"
              data-i={i}
              tabindex={i === sel ? 0 : -1}
              aria-label={`${p.nome}, ${p.formula}: estado ${fmtOx(p.estado)}, nE° ${volts(p.nE, 2)} V${p.calculado ? ', posição calculada' : ''}. Enter abre a ficha.`}
              aria-pressed={i === sel}
              onclick={(ev) => tocarPonto(i, ev)}
              onkeydown={(ev) => mover(ev, 'grafico')}
            >
              <circle cx={x(p.estado)} cy={y(p.nE)} r={raioToque} class="alvo" />
              <circle cx={x(p.estado)} cy={y(p.nE)} r={i === sel ? 8 : 6} class="marca" />
              {#if todosRotulos || i === sel}
                <text x={x(p.estado) + (p.estado === oxMax ? -4 : p.estado === oxMin ? 4 : 0)} y={y(p.nE) + (acima ? -12 : 22)} class="rotulo" text-anchor={p.estado === oxMax ? 'start' : p.estado === oxMin ? 'end' : 'middle'}>{p.formula}</text>
              {/if}
              {#if p.calculado}
                <text x={x(p.estado) + 10} y={y(p.nE) + (acima ? 16 : -10)} class="calc">calc.</text>
              {/if}
            </g>
          {/each}
        </svg>
      {/if}
      <p class="nota">
        Eixo x decrescente, como na Fig. 8.4 do Miessler (muitos livros o desenham crescente). O E° de cada etapa é a inclinação do trecho, Δ(nE°) ÷ Δ(estado de oxidação); neste eixo, E° positivo desce para a direita.
        {#if frost.pontos.some((p) => p.calculado)}Ponto vazado (calc.) e E° com *: etapa calculada a partir de duas semirreações do CRC, que não traz o par direto.{/if}
        Fonte: {FONTE[el]}.
      </p>
    </div>

    <div class="lado">
      <p class="pergunta"><strong>{atual.formula}</strong> ({atual.nome}, {fmtOx(atual.estado_de_oxidacao)})</p>
      {#if temVizinhos && !revelado}
        <p class="instrucao">Preveja: o ponto fica acima ou abaixo da reta tracejada entre as vizinhas?</p>
        <div class="grupo" role="group" aria-label="Seu palpite">
          <button type="button" class="botao botao-area" onclick={() => prever('acima')}>Acima: desproporciona</button>
          <button type="button" class="botao botao-area" onclick={() => prever('abaixo')}>Abaixo: estável</button>
          <button type="button" class="botao opcao" onclick={() => prever('ver')}>Só mostrar</button>
        </div>
      {:else}
        <div class="veredito" class:sobe={veredito.tipo === 'desproporciona'} aria-live="polite">
          {#if acertou !== null}
            <p class="resultado">{acertou ? 'Acertou.' : 'Não foi desta vez.'}</p>
          {/if}
          <p>{veredito.texto}</p>
          {#if temVizinhos && etapaEsq?.E != null && etapaDir?.E != null}
            <p class="porque">
              Por quê: no Latimer, E° da direita ({eCurto(etapaDir.E)} V) {etapaDir.E > etapaEsq.E ? '>' : '<'} E° da esquerda ({eCurto(etapaEsq.E)} V).
              {#if etapaDir.E > etapaEsq.E}
                {atual.formula} se reduz a {lat.especies[sel + 1].formula} com mais facilidade do que {lat.especies[sel - 1].formula} se reduz a {atual.formula}: uma parte do {atual.formula} oxida a outra.
              {:else}
                {lat.especies[sel - 1].formula} se reduz a {atual.formula} com mais facilidade do que {atual.formula} se reduz a {lat.especies[sel + 1].formula}: os vizinhos reagem e param em {atual.formula}.
              {/if}
            </p>
          {/if}
        </div>
      {/if}
    </div>
  </div>

  <CartaoItem bind:this={cartao} rotulo={`Ficha de ${atual.formula}`} titulo={`${atual.formula}: ${atual.nome}`}>
    <p>Estado de oxidação {fmtOx(atual.estado_de_oxidacao)} · nE° = <span class="mono">{pontoAtual ? volts(pontoAtual.nE, 3) : '—'}</span> V (referência: {lat.especies.find((s) => s.id === lat.referencia)?.formula} em 0).</p>
    {#each [etapaEsq, etapaDir] as e, k (k)}
      {#if e}
        <p>
          {k === 0 ? 'Chega de' : 'Vai para'}
          {k === 0 ? lat.especies[sel - 1].formula : lat.especies[sel + 1].formula}:
          E° = <span class="mono">{e.E === null ? 'sem fonte' : `${eCurto(e.E)} V`}</span>{e.tipo === 'derivada' ? ' (calculado)' : ''}.
          <span class="fonte">{textoFonte(e.fonte)}</span>
        </p>
      {/if}
    {/each}
  </CartaoItem>
</section>

<style>
  .frost {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2) var(--espaco-4);
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .opcao {
    min-width: 3rem;
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .opcao.meio {
    min-width: 8.5rem;
  }
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .botao:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .aviso-meio {
    margin: 0;
    min-height: var(--linha-legenda);
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  /* ---------- Latimer ---------- */
  .latimer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1);
  }
  .especie {
    display: grid;
    justify-items: center;
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    padding: 2px var(--espaco-2);
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .especie.escolhida {
    background: var(--area-suave);
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .ox {
    font-family: var(--fonte-mono);
    font-size: 12px;
    color: var(--texto-secundario);
  }
  .formula {
    font-weight: 600;
  }
  .seta {
    display: grid;
    justify-items: center;
    font-family: var(--fonte-mono);
    font-size: 12px;
    line-height: 1.1;
    color: var(--texto-secundario);
    padding: 0 2px;
    border-radius: var(--raio-sm);
  }
  .seta.vizinha {
    color: var(--texto);
    font-weight: 700;
    background: var(--area-suave);
  }
  .seta.lacuna {
    border: var(--borda-fina) dashed var(--texto-secundario);
    padding: 0 var(--espaco-1);
  }
  /* ---------- gráfico ---------- */
  .corpo {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  .quadro {
    min-width: 0;
  }
  .quadro svg {
    display: block;
    overflow: visible;
  }
  .grade {
    stroke: var(--borda);
    stroke-width: 1;
  }
  .zero {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .eixo,
  .titulo-eixo,
  .rotulo,
  .calc,
  .rotulo-outro {
    font-size: 12px;
    fill: var(--texto);
  }
  .eixo,
  .calc {
    font-family: var(--fonte-mono);
  }
  .titulo-eixo,
  .rotulo-outro,
  .calc {
    fill: var(--texto-secundario);
  }
  .rotulo {
    font-weight: 600;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 4px;
  }
  .linha {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2;
  }
  .outro {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 1 4;
    stroke-linecap: round;
  }
  .reta {
    stroke: var(--area);
    stroke-width: 2;
    stroke-dasharray: 7 5;
  }
  .ponto {
    cursor: pointer;
    outline: none;
  }
  .alvo {
    fill: transparent;
  }
  .marca {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 2;
  }
  .calculado .marca {
    fill: var(--superficie);
    stroke: var(--area);
    stroke-width: 2.5;
  }
  .escolhido .marca {
    stroke: var(--texto);
    stroke-width: 2.5;
  }
  .ponto:focus-visible .alvo {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .nota {
    margin: var(--espaco-1) 0 0;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  /* ---------- lado: palpite e veredito (altura reservada: os botões não pulam) ---------- */
  .lado {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-height: 12rem;
    min-width: 0;
  }
  .lado p {
    margin: 0;
  }
  .pergunta {
    color: var(--texto);
  }
  .instrucao,
  .porque {
    color: var(--texto-corpo);
  }
  .porque {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
  }
  .veredito {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border-left: 4px solid var(--borda);
    background: var(--fundo);
    border-radius: var(--raio-sm);
    color: var(--texto);
  }
  .veredito.sobe {
    border-left-color: var(--area);
    background: var(--area-suave);
  }
  .resultado {
    font-weight: 700;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .fonte {
    display: block;
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .opcao:focus-visible,
  .especie:focus-visible,
  .lado .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  @media (max-width: 639px) {
    .especie {
      min-height: var(--altura-toque);
    }
  }
</style>
