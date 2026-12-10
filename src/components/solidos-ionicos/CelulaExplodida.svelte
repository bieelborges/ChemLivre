<script lang="ts">
  // ============================================================
  // CelulaExplodida.svelte — ÂNCORA do módulo 6: contar os íons de uma célula unitária.
  //
  // O que o aluno faz (sem formulário, só tocar):
  //   1. escolhe a estrutura (NaCl, CsCl, ZnS, CaF₂);
  //   2. toca num tipo de lugar de um íon ("8 nos vértices"): esses íons se acendem no desenho;
  //   3. PREVÊ a fração que pertence à célula (⅛, ¼, ½ ou 1). Se errar, a tela diz por quê (quantas células dividem o íon);
  //      se acertar, o íon "se abre": a fatia que é da célula se destaca e o resto fica tracejado (a célula explodida);
  //   4. com todas as parcelas, aparece a fórmula da célula, a fórmula mínima, o Z e a conferência da carga.
  // Cada íon tem uma ficha (CartaoItem, colada ao botão) com carga, N.C., raio e a constante de Madelung da estrutura.
  //
  // Toda a química vem do modelo (src/lib/solidos-ionicos.ts): posições, frações, contagem, fórmula. Aqui só se desenha.
  //
  // Desenho: SVG leve, projeção ortográfica da célula girada (azimute 25°, elevação 22°), sem Three.js.
  // Não usamos a isométrica pura de propósito: nela o vértice (0,0,0), o (1,1,1) e o CENTRO da célula caem no mesmo ponto
  // da tela, e o Cs⁺ do CsCl sumiria atrás do vértice. A fatia é a fração em ÁREA do disco (⅛ do disco), não a perspectiva.
  //
  // Acessibilidade: o SVG é só imagem (role="img", sem nada focável dentro); todos os controles são botões HTML fora dele.
  // Teclado: Tab nos botões; ← → trocam a estrutura quando o foco está nos botões de estrutura. Esc fecha a ficha.
  // Movimento: a fatia aparece com um esmaecimento curto; com "reduzir movimento" aparece na hora.
  //
  // Props:
  //   descricao  (obrigatório) frase para leitor de tela
  //   estrutura  (opcional) 'NaCl' (padrão) | 'CsCl' | 'ZnS-blenda' | 'CaF2'
  // ============================================================
  import { untrack } from 'svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    ESTRUTURAS,
    FRACAO,
    FRACAO_TEXTO,
    NOME_DO_TIPO,
    NO_LUGAR,
    TIPOS,
    contagemNaCelula,
    estrutura as acharEstrutura,
    explicarFracao,
    madelung,
    type TipoPosicao,
  } from '../../lib/solidos-ionicos';

  interface Props {
    descricao: string;
    estrutura?: string;
  }
  let { descricao, estrutura: inicial = 'NaCl' }: Props = $props();

  // nomes curtos para os botões de estrutura (a ordem é a do livro, 7.1.2)
  const ROTULO: Record<string, string> = { NaCl: 'NaCl', CsCl: 'CsCl', 'ZnS-blenda': 'ZnS (blenda)', CaF2: 'CaF₂' };
  const IDS = ESTRUTURAS.map((e) => e.id).filter((id) => id in ROTULO);

  let idEst = $state(untrack(() => (IDS.includes(inicial) ? inicial : 'NaCl')));
  const est = $derived(acharEstrutura(idEst)!);
  const contagem = $derived(contagemNaCelula(est));
  const mad = $derived(madelung(idEst));

  // ---------- o que o aluno já respondeu ----------
  // chave "íon:tipo" → fração escolhida por último e se estava certa
  let respostas = $state<Record<string, { escolhida: number; certo: boolean }>>({});
  let ativo = $state<{ ion: string; tipo: TipoPosicao } | null>(null);
  let mensagem = $state('Toque num grupo de íons (por exemplo, "nos vértices") para começar a contar.');

  const chave = (ion: string, tipo: TipoPosicao) => `${ion}:${tipo}`;
  const confirmada = (ion: string, tipo: TipoPosicao) => respostas[chave(ion, tipo)]?.certo === true;
  const totalParcelas = $derived(contagem.ions.reduce((s, i) => s + i.parcelas.length, 0));
  const parcelasFeitas = $derived(contagem.ions.reduce((s, i) => s + i.parcelas.filter((p) => confirmada(i.id, p.tipo)).length, 0));
  const terminou = $derived(totalParcelas > 0 && parcelasFeitas === totalParcelas);

  function trocarEstrutura(id: string) {
    if (id === idEst) return;
    idEst = id;
    respostas = {};
    ativo = null;
    mensagem = `${ROTULO[id]}: toque num grupo de íons para começar a contar.`;
  }
  function teclaEstrutura(ev: KeyboardEvent) {
    if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
    ev.preventDefault();
    const i = IDS.indexOf(idEst);
    const novo = IDS[(i + (ev.key === 'ArrowRight' ? 1 : IDS.length - 1)) % IDS.length];
    trocarEstrutura(novo);
    const grupo = (ev.currentTarget as HTMLElement).closest('.estruturas');
    queueMicrotask(() => grupo?.querySelector<HTMLElement>(`[data-id="${novo}"]`)?.focus());
  }

  function escolherGrupo(ion: string, tipo: TipoPosicao) {
    ativo = { ion, tipo };
    const simb = est.ions.find((i) => i.id === ion)!.simbolo;
    const n = est.ions.find((i) => i.id === ion)!.posicoes.filter((p) => p.tipo === tipo).length;
    mensagem = confirmada(ion, tipo)
      ? `${n} ${simb} ${NO_LUGAR[tipo]}: já contado(s).`
      : `${n} ${simb} ${NO_LUGAR[tipo]}: aceso(s) no desenho. Quanto de cada um fica dentro desta célula?`;
  }

  function responder(f: number) {
    if (!ativo) return;
    const r = explicarFracao(ativo.tipo, f);
    respostas = { ...respostas, [chave(ativo.ion, ativo.tipo)]: { escolhida: f, certo: r.certo } };
    mensagem = (r.certo ? 'Isso. ' : 'Ainda não. ') + r.motivo;
  }

  function verResposta() {
    const todas: typeof respostas = {};
    for (const i of contagem.ions) for (const p of i.parcelas) todas[chave(i.id, p.tipo)] = { escolhida: p.fracao, certo: true };
    respostas = todas;
    ativo = null;
    mensagem = 'Todas as parcelas preenchidas.';
  }
  function recomecar() {
    respostas = {};
    ativo = null;
    mensagem = 'Contagem zerada: toque num grupo de íons.';
  }

  // ---------- projeção da célula (ortográfica girada) ----------
  const LADO = 190; // px por aresta da célula
  const AZ = (25 * Math.PI) / 180;
  const EL = (22 * Math.PI) / 180;
  function projetar(p: readonly number[]) {
    const x = p[0] - 0.5;
    const y = p[1] - 0.5;
    const z = p[2] - 0.5;
    const xr = x * Math.cos(AZ) - y * Math.sin(AZ);
    const yr = x * Math.sin(AZ) + y * Math.cos(AZ); // profundidade (para longe do leitor)
    const cima = z * Math.cos(EL) + yr * Math.sin(EL);
    const prof = yr * Math.cos(EL) - z * Math.sin(EL);
    return { sx: xr * LADO, sy: -cima * LADO, prof };
  }
  const VERTICES: number[][] = [];
  for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) VERTICES.push([a, b, c]);
  const ARESTAS: [number, number][] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const d = VERTICES[i].reduce((s, v, k) => s + Math.abs(v - VERTICES[j][k]), 0);
    if (d === 1) ARESTAS.push([i, j]);
  }
  const cantos = VERTICES.map(projetar);
  const centro = projetar([0.5, 0.5, 0.5]);
  const MARGEM = 34;
  const xs = cantos.map((c) => c.sx);
  const ys = cantos.map((c) => c.sy);
  const vb = {
    x: Math.min(...xs) - MARGEM,
    y: Math.min(...ys) - MARGEM,
    w: Math.max(...xs) - Math.min(...xs) + 2 * MARGEM,
    h: Math.max(...ys) - Math.min(...ys) + 2 * MARGEM,
  };
  // aresta "de trás" (as três que saem do vértice mais distante) fica tracejada
  const maisLonge = cantos.reduce((m, c, i) => (c.prof > cantos[m].prof ? i : m), 0);

  // raio desenhado: proporcional ao raio iônico do livro, encolhido (esferas que se tocam esconderiam o interior)
  const raioMax = $derived(Math.max(1, ...est.ions.map((i) => i.raio_pm ?? 0)));
  const temRaios = $derived(est.ions.every((i) => typeof i.raio_pm === 'number'));
  const raioDesenho = (r?: number) => (temRaios && r ? 17 * (r / raioMax) : 13);

  interface Bolinha {
    chave: string;
    ion: string;
    tipo: TipoPosicao;
    cation: boolean;
    sx: number;
    sy: number;
    prof: number;
    r: number;
    /** ângulo (rad) que aponta para o centro da célula, na tela */
    ang: number;
  }
  const bolinhas = $derived.by(() => {
    const lista: Bolinha[] = [];
    for (const ion of est.ions) {
      ion.posicoes.forEach((p, k) => {
        const q = projetar(p.xyz);
        const dx = centro.sx - q.sx;
        const dy = centro.sy - q.sy;
        lista.push({
          chave: `${ion.id}-${k}`,
          ion: ion.id,
          tipo: p.tipo,
          cation: ion.carga > 0,
          ...q,
          r: raioDesenho(ion.raio_pm),
          ang: Math.hypot(dx, dy) < 1e-6 ? 0 : Math.atan2(dy, dx),
        });
      });
    }
    return lista.sort((a, b) => b.prof - a.prof); // o mais distante primeiro
  });

  /** Fatia de disco com fração f, centrada no ângulo `ang`, deslocada `d` px nessa direção. */
  function fatia(b: Bolinha, f: number, d: number) {
    const cx = b.sx + d * Math.cos(b.ang);
    const cy = b.sy + d * Math.sin(b.ang);
    if (f >= 1 - 1e-9) return `M ${cx - b.r} ${cy} a ${b.r} ${b.r} 0 1 0 ${2 * b.r} 0 a ${b.r} ${b.r} 0 1 0 ${-2 * b.r} 0 Z`;
    const meio = Math.PI * f; // metade da abertura
    const a1 = b.ang - meio;
    const a2 = b.ang + meio;
    const grande = f > 0.5 ? 1 : 0;
    const p1 = `${cx + b.r * Math.cos(a1)} ${cy + b.r * Math.sin(a1)}`;
    const p2 = `${cx + b.r * Math.cos(a2)} ${cy + b.r * Math.sin(a2)}`;
    return `M ${cx} ${cy} L ${p1} A ${b.r} ${b.r} 0 ${grande} 1 ${p2} Z`;
  }

  const ehAtivo = (b: Bolinha) => ativo?.ion === b.ion && ativo?.tipo === b.tipo;

  const descricaoDesenho = $derived(
    `Célula unitária de ${ROTULO[idEst]} vista em perspectiva: ` +
      contagem.ions
        .map((i) => `${i.simbolo}: ${i.parcelas.map((p) => `${p.quantos} ${NO_LUGAR[p.tipo]}`).join(', ')}`)
        .join('; ') +
      (ativo ? `. Acesos: ${est.ions.find((i) => i.id === ativo!.ion)?.simbolo} ${NO_LUGAR[ativo.tipo]}.` : '.'),
  );

  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(3).replace('.', ','));
  const fracaoTexto = (f: number) => TIPOS.map((t) => [FRACAO[t], FRACAO_TEXTO[t]] as const).find(([v]) => Math.abs(v - f) < 1e-9)?.[1] ?? fmt(f);
  const OPCOES: { f: number; rotulo: string; nome: string }[] = [
    { f: 1 / 8, rotulo: '⅛', nome: 'um oitavo' },
    { f: 1 / 4, rotulo: '¼', nome: 'um quarto' },
    { f: 1 / 2, rotulo: '½', nome: 'metade' },
    { f: 1, rotulo: '1', nome: 'inteiro' },
  ];

  // ---------- ficha do íon ----------
  let cartao: CartaoItem;
  let ficha = $state<string | null>(null);
  const ionFicha = $derived(ficha ? est.ions.find((i) => i.id === ficha) : undefined);
  function abrirFicha(id: string, el: HTMLElement) {
    ficha = id;
    cartao.abrir(el);
  }
  const cargaTexto = (c: number) => `${Math.abs(c) === 1 ? '' : Math.abs(c)}${c > 0 ? '+' : '−'}`;
</script>

<section class="celula cartao" data-area="solidos" aria-label={descricao}>
  <div class="estruturas" role="group" aria-label="Estrutura (setas ← → trocam)">
    {#each IDS as id (id)}
      <button type="button" class="botao opcao" data-id={id} aria-pressed={idEst === id} onclick={() => trocarEstrutura(id)} onkeydown={teclaEstrutura}>
        {ROTULO[id]}
      </button>
    {/each}
  </div>

  <div class="corpo">
    <figure class="desenho">
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="img" aria-label={descricaoDesenho}>
        <!-- arestas da célula: as três de trás tracejadas -->
        {#each ARESTAS as [i, j]}
          <line
            x1={cantos[i].sx}
            y1={cantos[i].sy}
            x2={cantos[j].sx}
            y2={cantos[j].sy}
            class="aresta"
            class:atras={i === maisLonge || j === maisLonge}
          />
        {/each}
        {#each bolinhas as b (b.chave)}
          {@const feito = confirmada(b.ion, b.tipo)}
          <g class="ion" class:cation={b.cation} class:anion={!b.cation} class:aceso={ehAtivo(b)} class:apagado={ativo !== null && !ehAtivo(b)}>
            {#if feito}
              <!-- a célula "explode": o resto do íon fica tracejado e a fatia que é da célula desliza para dentro -->
              <circle cx={b.sx} cy={b.sy} r={b.r} class="resto" />
              <path d={fatia(b, FRACAO[b.tipo], b.tipo === 'interior' ? 0 : 5)} class="fatia" />
            {:else}
              <circle cx={b.sx} cy={b.sy} r={b.r} class="inteiro" />
            {/if}
            {#if ehAtivo(b)}<circle cx={b.sx} cy={b.sy} r={b.r + 4} class="anel" />{/if}
          </g>
        {/each}
      </svg>
      <figcaption class="legenda">
        <span class="chave"><span class="amostra cation" aria-hidden="true"></span>cátion</span>
        <span class="chave"><span class="amostra anion" aria-hidden="true"></span>ânion</span>
        <span>{temRaios ? 'Tamanhos proporcionais aos raios do livro, encolhidos.' : 'Sem raios no livro para este par: tamanhos iguais.'} A fatia é a fração do íon que fica na célula.</span>
      </figcaption>
    </figure>

    <div class="contagem">
      {#each contagem.ions as ion (ion.id)}
        <div class="ion-bloco">
          <div class="ion-topo">
            <strong class="formula">{ion.simbolo}</strong>
            <span class="tipo-ion">{ion.carga > 0 ? 'cátion' : 'ânion'}</span>
            <button type="button" class="ficha" aria-label={`Ficha do ${ion.simbolo}: carga, número de coordenação e raio`} onclick={(e) => abrirFicha(ion.id, e.currentTarget)}>ficha</button>
          </div>
          <div class="grupos">
            {#each ion.parcelas as p (p.tipo)}
              {@const r = respostas[chave(ion.id, p.tipo)]}
              <button
                type="button"
                class="grupo"
                class:feito={r?.certo}
                class:errado={r && !r.certo}
                aria-pressed={ativo?.ion === ion.id && ativo?.tipo === p.tipo}
                onclick={() => escolherGrupo(ion.id, p.tipo)}
              >
                {#if r?.certo}
                  <span class="mono">{p.quantos} × {FRACAO_TEXTO[p.tipo]} = {fmt(p.soma)}</span>
                  <span class="lugar">{NOME_DO_TIPO[p.tipo]}</span>
                {:else}
                  <span class="mono">{p.quantos} × ?</span>
                  <span class="lugar">{p.tipo === 'aresta' || p.tipo === 'face' ? (p.quantos === 1 ? 'na' : 'nas') : p.quantos === 1 ? 'no' : 'nos'} {p.tipo === 'interior' ? 'interior' : NOME_DO_TIPO[p.tipo] + (p.quantos === 1 ? '' : 's')}</span>
                {/if}
              </button>
            {/each}
          </div>
          <p class="soma mono">
            {#if ion.parcelas.every((p) => confirmada(ion.id, p.tipo))}
              total: {fmt(ion.total)} {ion.simbolo}
            {:else}
              total: …
            {/if}
          </p>
        </div>
      {/each}

      <div class="fracoes" role="group" aria-label="Fração de cada íon aceso que pertence à célula">
        {#each OPCOES as o (o.rotulo)}
          {@const r = ativo ? respostas[chave(ativo.ion, ativo.tipo)] : undefined}
          <button
            type="button"
            class="botao fracao"
            class:certa={r?.certo && Math.abs(r.escolhida - o.f) < 1e-9}
            class:errada={r && !r.certo && Math.abs(r.escolhida - o.f) < 1e-9}
            disabled={!ativo}
            aria-label={`${o.nome} (${o.rotulo})`}
            onclick={() => responder(o.f)}>{o.rotulo}</button
          >
        {/each}
      </div>

      <p class="mensagem" aria-live="polite">{mensagem}</p>

      {#if terminou}
        <div class="resultado" aria-live="polite">
          <p class="mono grande">{contagem.formulaDaCelula} = {contagem.z} × {contagem.formulaMinima}</p>
          <p>
            Z = {contagem.z} fórmula(s) por célula. Carga: {contagem.ions.map((i) => `${fmt(i.total)} × (${i.carga > 0 ? '+' : '−'}${Math.abs(i.carga)})`).join(' + ')} = {contagem.cargaTotal}.
          </p>
        </div>
      {/if}

      <div class="acoes">
        <button type="button" class="botao botao-area" onclick={recomecar}>Recomeçar</button>
        {#if !terminou}<button type="button" class="botao botao-area" onclick={verResposta}>Ver a contagem pronta</button>{/if}
      </div>
    </div>
  </div>

  <CartaoItem bind:this={cartao} rotulo={`Ficha do íon ${ionFicha?.simbolo ?? ''}`} titulo={ionFicha ? `${ionFicha.simbolo} em ${ROTULO[idEst]}` : ''}>
    {#if ionFicha}
      <p>Carga {cargaTexto(ionFicha.carga)} · número de coordenação {ionFicha.nc}.</p>
      {#if ionFicha.raio_pm}
        <p>Raio iônico: {ionFicha.raio_pm} pm <span class="fonte">({ionFicha.fonte_raio})</span></p>
      {:else}
        <p>Raio: o livro não dá o valor para esta estrutura.</p>
      {/if}
      {#if mad}
        <p>Constante de Madelung de {ROTULO[idEst]}: <span class="mono">{mad.M.toFixed(5).replace('.', ',')}</span> <span class="fonte">({mad.fonte.split(' (')[0]})</span></p>
      {/if}
      <p class="fonte">Estrutura: {est.fonte.split('. Posições')[0]}.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .celula {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .estruturas,
  .fracoes,
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .opcao {
    min-width: 5.5rem;
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--texto);
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 720px) {
    .corpo {
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  .desenho {
    margin: 0;
    display: grid;
    gap: var(--espaco-2);
  }
  .desenho svg {
    width: 100%;
    max-width: 26rem;
    height: auto;
    margin-inline: auto;
  }
  .aresta {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .aresta.atras {
    stroke-dasharray: 4 4;
  }
  .ion .inteiro,
  .ion .fatia {
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .ion .fatia {
    animation: surgir 250ms ease-out;
  }
  @keyframes surgir {
    from {
      opacity: 0;
    }
  }
  .ion.cation .inteiro,
  .ion.cation .fatia {
    fill: var(--area);
  }
  .ion.anion .inteiro,
  .ion.anion .fatia {
    fill: var(--texto-secundario);
  }
  .ion .resto {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1;
    stroke-dasharray: 3 3;
  }
  .ion.apagado {
    opacity: 0.35;
  }
  .ion .anel {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2.5;
  }
  .legenda {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-3);
    align-items: center;
  }
  .chave {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .amostra {
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
  }
  .amostra.cation {
    background: var(--area);
  }
  .amostra.anion {
    background: var(--texto-secundario);
  }
  .contagem {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .ion-bloco {
    display: grid;
    gap: var(--espaco-2);
  }
  .ion-topo {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  .formula {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-formula);
    color: var(--texto);
  }
  .tipo-ion {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .ficha {
    margin-left: auto;
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: none;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .grupos {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .grupo {
    display: grid;
    justify-items: start;
    min-height: var(--altura-toque);
    min-width: 7.5rem; /* largura fixa: o botão não muda de tamanho ao mostrar a conta */
    padding: var(--espaco-1) var(--espaco-3);
    font: inherit;
    text-align: left;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .grupo[aria-pressed='true'] {
    border-color: var(--texto);
    box-shadow: inset 0 0 0 1px var(--texto);
  }
  .grupo.feito {
    background: var(--area-suave);
  }
  .grupo.errado {
    border-style: dashed;
    border-color: var(--erro);
  }
  .lugar {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .soma {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
  .fracao {
    min-width: 3.5rem;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-corpo);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .fracao:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .fracao.certa {
    background: var(--area-suave);
    border-color: var(--area);
  }
  .fracao.errada {
    border: 2px dashed var(--erro);
  }
  .mensagem {
    margin: 0;
    min-height: 3em; /* reserva espaço: os controles não pulam quando a frase muda */
    color: var(--texto-corpo);
  }
  .resultado {
    display: grid;
    gap: var(--espaco-1);
    padding: var(--espaco-3);
    background: var(--area-suave);
    border-radius: var(--raio-sm);
    color: var(--texto);
  }
  .resultado p {
    margin: 0;
  }
  .grande {
    font-size: var(--tamanho-h3);
  }
  .fonte {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .opcao:focus-visible,
  .grupo:focus-visible,
  .fracao:focus-visible,
  .ficha:focus-visible,
  .acoes .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .ion .fatia {
      animation: none;
    }
  }
</style>
