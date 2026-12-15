<script lang="ts">
  // ============================================================
  // BalancoMassaECarga.svelte — cena 4: monte o balanço de carga numa balança e confira o balanço de massa.
  //
  // O aluno toca nas espécies para pô-las nos pratos (cátions à esquerda, ânions à direita). Cada uma pesa |z|·[X]
  // (Skoog et al., 8ª ed., Seção 11A.2, p. 288–289); com a chave "pesar pela carga" desligada, o erro clássico aparece.
  // Espécie neutra não vai ao prato. O balanço de massa fica numa barra à parte (Seção 11A.1, p. 286–287).
  // As concentrações vêm do modelo (solucoesDaBalanca em src/lib/analitica-atividade.ts); os valores analíticos são exemplos nossos.
  // Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { balancoDeCarga, cientifico, solucoesDaBalanca } from '../../lib/analitica-atividade';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const SOLUCOES = solucoesDaBalanca();
  let iSol = $state(0);
  let usarCarga = $state(true);
  let postos = $state<string[]>([]);
  let aviso = $state('');

  const sol = $derived(SOLUCOES[iSol]);
  const carregadas = $derived(sol.especies.filter((e) => e.z !== 0));
  const naBalanca = $derived(carregadas.filter((e) => postos.includes(e.id)));
  const b = $derived(balancoDeCarga(naBalanca, usarCarga));
  const todas = $derived(naBalanca.length === carregadas.length);
  const cheia = $derived(balancoDeCarga(carregadas, usarCarga));
  const escalaPeso = $derived(Math.max(cheia.positivas, cheia.negativas, 1e-300));
  const peso = (e: { z: number; c: number }) => (usarCarga ? Math.abs(e.z) : 1) * e.c;

  function trocarSolucao(i: number) {
    iSol = i;
    postos = [];
    aviso = '';
  }
  function tocar(id: string) {
    const e = sol.especies.find((x) => x.id === id)!;
    if (e.z === 0) {
      aviso = `${e.rotulo} é neutra: carga zero, fica de fora do balanço de carga (mas entra no de massa).`;
      return;
    }
    aviso = '';
    postos = postos.includes(id) ? postos.filter((x) => x !== id) : [...postos, id];
  }
  const sinalZ = (z: number) => (z === 0 ? '0' : `${z > 0 ? '+' : '−'}${Math.abs(z)}`);

  // balança
  const denom = $derived(Math.max(b.positivas, b.negativas, 1e-300));
  const razao = $derived(naBalanca.length === 0 ? 0 : b.diferenca / denom);
  const ang = $derived(Math.max(-1, Math.min(1, razao)) * 12 * (Math.PI / 180));
  const PX = 160;
  const PY = 44;
  const L = 110;
  const ex = $derived({ e: PX - L * Math.cos(ang), d: PX + L * Math.cos(ang) });
  const ey = $derived({ e: PY + L * Math.sin(ang), d: PY - L * Math.sin(ang) });
  const ALT = 64;
  function pilha(lado: 'pos' | 'neg') {
    let y = 0;
    return naBalanca
      .filter((e) => (lado === 'pos' ? e.z > 0 : e.z < 0))
      .map((e) => {
        const h = Math.max(3, (peso(e) / escalaPeso) * ALT);
        y += h;
        return { e, h, y: -y };
      });
  }
  const pilhaPos = $derived(pilha('pos'));
  const pilhaNeg = $derived(pilha('neg'));

  // massa
  const partesM = $derived(sol.massa.partes.map((id) => sol.especies.find((e) => e.id === id)!));
  const somaPartes = $derived(partesM.reduce((a, e) => a + e.c, 0));

  const estado = $derived(
    naBalanca.length === 0
      ? 'Balança vazia. Toque nas espécies com carga para pô-las nos pratos.'
      : todas && b.neutro
        ? 'Equilibrou: a soma das cargas positivas é igual à das negativas, como exige a neutralidade da solução.'
        : todas
          ? usarCarga
            ? 'Todas no prato e ainda desequilibra: confira as concentrações.'
            : 'Todas no prato e não fecha: faltou multiplicar cada concentração pelo módulo da carga |z|.'
          : `Faltam ${carregadas.length - naBalanca.length} espécie(s) com carga.`
  );
  const leitura = $derived(`${sol.titulo}. Cargas positivas: ${cientifico(b.positivas, 3)} mol/L; negativas: ${cientifico(b.negativas, 3)} mol/L. ${estado}`);
</script>

<section class="bal" data-area="acidos" aria-label="Balança de balanço de carga e de massa">
  <div class="botoes" role="group" aria-label="Solução">
    {#each SOLUCOES as s, i (s.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={iSol === i} onclick={() => trocarSolucao(i)}>{s.titulo}</button>
    {/each}
  </div>
  <p class="nota">{sol.descricao} São {sol.incognitas} incógnitas e {sol.equacoes.length} equações: {sol.equacoes.join('; ')}.</p>

  <div class="botoes" role="group" aria-label="Espécies da solução">
    {#each sol.especies as e (e.id)}
      <button type="button" class="chip" class:neutra={e.z === 0} aria-pressed={postos.includes(e.id)} onclick={() => tocar(e.id)}>
        <span class="chip-nome">{e.rotulo}</span>
        <span class="chip-z">{e.z === 0 ? 'neutra' : `carga ${sinalZ(e.z)}`}</span>
        <span class="chip-c">{cientifico(e.c, 2)} M</span>
      </button>
    {/each}
  </div>
  <div class="botoes">
    <button type="button" class="botao botao-secundario" aria-pressed={usarCarga} onclick={() => (usarCarga = !usarCarga)}>
      {usarCarga ? 'Pesando pela carga |z|·c' : 'Pesando só c (erro clássico)'}
    </button>
    <button type="button" class="botao botao-secundario" onclick={() => (postos = carregadas.map((e) => e.id))}>Pôr todas</button>
    <button type="button" class="botao botao-secundario" onclick={() => (postos = [])}>Limpar</button>
  </div>
  {#if aviso}<p class="aviso" role="status">{aviso}</p>{/if}

  <svg viewBox="0 0 320 190" width="100%" role="img" aria-label={`${descricao} Agora: ${leitura}`} class="balanca">
    <path d={`M ${PX} ${PY} l -10 22 h 20 z`} class="base" />
    <line x1={ex.e} y1={ey.e} x2={ex.d} y2={ey.d} class="viga" />
    <circle cx={PX} cy={PY} r="4" class="pivo" />
    {#each [{ x: ex.e, y: ey.e, pilha: pilhaPos, nome: 'cátions (+)', cls: 'pos' }, { x: ex.d, y: ey.d, pilha: pilhaNeg, nome: 'ânions (−)', cls: 'neg' }] as p (p.nome)}
      <line x1={p.x} y1={p.y} x2={p.x - 34} y2={p.y + 76} class="fio" />
      <line x1={p.x} y1={p.y} x2={p.x + 34} y2={p.y + 76} class="fio" />
      <line x1={p.x - 40} y1={p.y + 76} x2={p.x + 40} y2={p.y + 76} class="prato" />
      <g transform="translate({p.x} {p.y + 76})">
        {#each p.pilha as bl (bl.e.id)}
          <rect x="-28" y={bl.y} width="56" height={bl.h} class={`bloco ${p.cls}`}><title>{bl.e.rotulo}: {cientifico(peso(bl.e), 2)} mol/L</title></rect>
          {#if bl.h >= 14}<text x="0" y={bl.y + bl.h / 2 + 4} text-anchor="middle" class="bloco-txt">{usarCarga && Math.abs(bl.e.z) > 1 ? `${Math.abs(bl.e.z)}` : ''}{usarCarga && Math.abs(bl.e.z) > 1 ? '·' : ''}{bl.e.rotulo}</text>{/if}
        {/each}
      </g>
      <text x={p.x} y="184" text-anchor="middle" class="rotulo">{p.nome}</text>
    {/each}
  </svg>
  <p class="leitura" aria-live="polite">{leitura}</p>

  <div class="massa">
    <p class="nota"><strong>Balanço de massa:</strong> {sol.massa.rotulo}</p>
    <svg viewBox="0 0 320 44" width="100%" role="img" aria-label={`Barra de balanço de massa: o total, ${sol.massa.totalTexto}, e as partes que o formam, somando ${cientifico(somaPartes, 3)} mol/L.`} class="massa-svg">
      <rect x="4" y="4" width="312" height="14" class="massa-total" />
      {#each partesM as p, k (p.id)}
        {@const antes = partesM.slice(0, k).reduce((a, e) => a + e.c, 0)}
        {@const larg = Math.max(0, (p.c / sol.massa.total) * 312)}
        <rect x={4 + (antes / sol.massa.total) * 312} y="24" width={larg} height="14" class={`massa-parte m${k % 3}`}><title>{p.rotulo}: {cientifico(p.c, 2)} M</title></rect>
      {/each}
      <text x="316" y="15" text-anchor="end" class="massa-txt">total</text>
    </svg>
    <p class="nota">Partes: {partesM.map((p) => `${p.rotulo} ${cientifico(p.c, 2)} M`).join(' + ')}. As partes somam o total: o átomo não some, só muda de forma.</p>
  </div>
</section>

<style>
  .bal {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao[aria-pressed='true'],
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible,
  .chip:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .chip {
    display: grid;
    gap: 1px;
    min-height: var(--altura-toque);
    min-width: 7rem;
    padding: var(--espaco-2);
    text-align: left;
    background: var(--superficie);
    color: var(--texto);
    border: 1px solid var(--borda);
    border-radius: var(--raio, 8px);
    cursor: pointer;
    font: inherit;
  }
  .chip.neutra {
    border-style: dashed;
  }
  .chip-nome {
    font-weight: 700;
  }
  .chip-z,
  .chip-c {
    font-family: var(--fonte-mono);
    font-size: 0.75rem;
  }
  .nota,
  .leitura {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
  .nota {
    color: var(--texto-secundario);
  }
  .leitura {
    min-height: 4.5em;
    color: var(--texto);
  }
  .aviso {
    margin: 0;
    padding: var(--espaco-2);
    border-left: 4px solid var(--destaque);
    background: var(--superficie);
    font-size: var(--tamanho-rotulo);
  }
  .balanca {
    max-width: 34rem;
    height: auto;
    overflow: visible;
  }
  .base,
  .pivo {
    fill: var(--texto);
  }
  .viga {
    stroke: var(--texto);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .fio {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .prato {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .bloco {
    stroke: var(--superficie);
    stroke-width: 1;
  }
  .bloco.pos {
    fill: var(--area);
  }
  .bloco.neg {
    fill: var(--area-suave);
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 4 2;
  }
  .bloco-txt {
    font-size: 11px;
    font-weight: 700;
    fill: var(--texto);
  }
  .bloco.pos + .bloco-txt {
    fill: var(--superficie);
  }
  .rotulo {
    font-size: 12px;
    fill: var(--texto);
  }
  .massa {
    display: grid;
    gap: var(--espaco-1, 4px);
    max-width: 34rem;
  }
  .massa-svg {
    height: auto;
  }
  .massa-total {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .massa-parte {
    stroke: var(--texto);
    stroke-width: 1;
  }
  .massa-parte.m0 {
    fill: var(--area);
  }
  .massa-parte.m1 {
    fill: var(--area-suave);
  }
  .massa-parte.m2 {
    fill: var(--texto-secundario);
  }
  .massa-txt {
    font-size: 11px;
    fill: var(--texto-secundario);
  }
</style>
