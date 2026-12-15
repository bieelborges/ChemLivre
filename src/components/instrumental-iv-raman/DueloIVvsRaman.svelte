<script lang="ts">
  // ============================================================
  // DueloIVvsRaman.svelte — cena 6 do M16: dipolo (IV: Δμ ≠ 0) × polarizabilidade (Raman: Δα ≠ 0) nos modos do CO₂ e da H₂O.
  // Fonte: Inst5, p. 343 e 348 (IV exige variação do dipolo), p. 387–388 (Raman exige variação da polarizabilidade; CO₂ simétrico só Raman,
  // antissimétrico só IV) e p. 392 (água); frequências: CRC-84, p. 9-75. O desenho vem do MODELO do projeto (instrumental-iv-raman.ts):
  // dipolo = soma dos dipolos de ligação; polarizabilidade = soma de tensores de ligação (elipse). Esquema qualitativo (exemplo nosso).
  // Interação: dois botões (molécula), um passo (modo) e um botão "Percorrer" que realça os três instantes (parado com prefers-reduced-motion).
  // Props: descricao.
  // ============================================================
  import { onMount } from 'svelte';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import {
    MOLECULAS, fmt, ligacoesDoModo, dipoloTotal, tensorPolarizabilidade, elipseDoTensor, atividadeDoModo, modosDaMolecula, DADOS,
    type MoleculaId, type ModoId,
  } from '../../lib/instrumental-iv-raman';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  let mol = $state<MoleculaId>('co2');
  let im = $state(0);
  let foco = $state(1);
  let tocando = $state(false);
  let reduzido = $state(false);
  onMount(() => { reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches; });
  $effect(() => {
    if (!tocando) return;
    let k = 0;
    const seq = [0, 1, 2, 1];
    const id = setInterval(() => { k = (k + 1) % seq.length; foco = seq[k]; }, 650);
    return () => clearInterval(id);
  });

  const modos = $derived(modosDaMolecula(mol));
  const modo = $derived(modos[im]);
  const at = $derived(atividadeDoModo(mol, modo.id));
  const QS = [-1, 0, 1];
  const ESC = 30; // px por unidade de comprimento de ligação
  const quadro = $derived(
    QS.map((q) => {
      const lig = ligacoesDoModo(mol, modo.id, q);
      const mu = dipoloTotal(mol, modo.id, q);
      const el = elipseDoTensor(tensorPolarizabilidade(mol, modo.id, q));
      return { q, lig, mu, el };
    }),
  );
  const rotuloQ = ['−', 'equilíbrio', '+'];
  const trocaMol = (m: MoleculaId) => { mol = m; im = 0; };
  const rotMol = (m: { id: string; rotulo: string }) => m.rotulo;
  const leitura = $derived(
    `${MOLECULAS.find((m) => m.id === mol)!.rotulo}, ${modo.rotulo.toLowerCase()} (${modo.nu_cm1} cm⁻¹): ` +
      `${at.ativoIV ? 'o dipolo total varia (seta muda de tamanho ou direção): ativo no infravermelho' : 'o dipolo total fica em zero (ou não muda): inativo no infravermelho'}; ` +
      `${at.ativoRaman ? 'a elipse da polarizabilidade muda: ativo no Raman' : 'a elipse da polarizabilidade volta igual nas duas pontas: inativo no Raman'}. ` +
      (mol === 'co2' ? 'Com centro de inversão, nenhum modo é ativo nos dois (exclusão mútua).' : `Sem centro de inversão, os modos podem ser ativos nos dois; na água, o Raman espalha pouco e o IV absorve forte (Inst5, p. 392).`),
  );
</script>

<section class="painel" data-area="elementos" aria-label="Dipolo contra polarizabilidade: infravermelho contra Raman" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Molécula">
    {#each MOLECULAS as m (m.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={mol === m.id} onclick={() => trocaMol(m.id as MoleculaId)}>{rotMol(m)}</button>
    {/each}
  </div>
  <div class="controles">
    <Passo rotulo="Modo" valor={modo.rotulo} indice={im} total={modos.length} aoMudar={(k) => (im = k)} />
    {#if !reduzido}<button type="button" class="botao botao-secundario opcao" aria-pressed={tocando} onclick={() => { tocando = !tocando; if (!tocando) foco = 1; }}>{tocando ? 'Parar' : 'Percorrer'}</button>{/if}
  </div>
  <figure>
    <svg viewBox="0 0 330 170" role="img" aria-label={`Três instantes da vibração (uma ponta, equilíbrio, outra ponta). Em cada um: os átomos, a seta do dipolo total e a elipse tracejada da polarizabilidade. ${at.ativoIV ? 'O dipolo muda.' : 'O dipolo total é nulo ou não muda.'} ${at.ativoRaman ? 'A elipse muda de tamanho ou forma.' : 'A elipse é igual nas duas pontas.'}`}>
      {#each quadro as f, k (f.q)}
        {@const cx = 55 + k * 110}
        <g class:foco={foco === k}>
          <rect x={cx - 52} y="6" width="104" height="132" class="moldura" class:destaque={foco === k} />
          <g transform={`translate(${cx},62)`}>
            <ellipse rx={Math.max(2, f.el.maior * 20)} ry={Math.max(2, f.el.menor * 20)} transform={`rotate(${(-f.el.angulo * 180) / Math.PI})`} class="elipse" />
            {#each f.lig as v, j (j)}
              <line x1="0" y1="0" x2={v.x * ESC} y2={-v.y * ESC} class="lig" />
              <circle cx={v.x * ESC} cy={-v.y * ESC} r="7" class="atomo" />
            {/each}
            <circle cx="0" cy="0" r={mol === 'co2' ? 8 : 9} class="atomo central" />
            {#if Math.hypot(f.mu.x, f.mu.y) > 1e-6}
              <line x1="0" y1="40" x2={f.mu.x * 14} y2={40 - f.mu.y * 14} class="dipolo" marker-end={`url(#seta-${uid})`} />
            {:else}
              <text x="0" y="44" text-anchor="middle" class="t">μ = 0</text>
            {/if}
          </g>
          <text x={cx} y="132" text-anchor="middle" class="t">{rotuloQ[k]}</text>
        </g>
      {/each}
      <defs><marker id={`seta-${uid}`} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" class="ponta" /></marker></defs>
      <text x="8" y="152" class="t">elipse tracejada = polarizabilidade; seta = dipolo total</text>
      <text x="8" y="166" class="t">tamanhos da figura: esquema nosso (exagerado)</text>
    </svg>
  </figure>
  <div class="veredito" role="group" aria-label="Atividade do modo">
    <p class="chip" class:sim={at.ativoIV}><strong>Infravermelho:</strong> {at.ativoIV ? 'ativo' : 'inativo'} (Δμ {at.ativoIV ? '≠' : '='} 0)</p>
    <p class="chip" class:sim={at.ativoRaman}><strong>Raman:</strong> {at.ativoRaman ? 'ativo' : 'inativo'} (Δα {at.ativoRaman ? '≠' : '='} 0)</p>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Números de onda: CRC-84, p. 9-75; regra: Inst5, p. 343 e 387–388. Ativos nos dois métodos na H₂O: dedução de simetria. {reduzido ? 'Movimento reduzido: o percurso é desligado.' : ''}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao} {DADOS.complementaridade_iv_raman.agua_espalhador_fraco}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo, .controles { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .moldura { fill: none; stroke: var(--texto-secundario); stroke-width: 1; }
  .moldura.destaque { stroke: var(--destaque); stroke-width: 2.5; }
  .lig { stroke: var(--texto); stroke-width: 2.5; }
  .atomo { fill: var(--area-suave); stroke: var(--texto); stroke-width: 2; }
  .atomo.central { fill: var(--area); }
  .elipse { fill: none; stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 5 3; }
  .dipolo { stroke: var(--texto); stroke-width: 3; }
  .ponta { fill: var(--texto); }
  .veredito { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); }
  @media (min-width: 520px) { .veredito { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
  .chip { margin: 0; padding: var(--espaco-2) var(--espaco-3); border: 2px dashed var(--texto-secundario); border-radius: var(--raio, 6px); font-size: var(--tamanho-rotulo); color: var(--texto); }
  .chip.sim { border-style: solid; border-color: var(--area); background: var(--area-suave); }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
