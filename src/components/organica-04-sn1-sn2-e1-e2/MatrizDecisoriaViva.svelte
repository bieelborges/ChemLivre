<script lang="ts">
  // Âncora: monta as condições (4 grupos de botões), prevê o mecanismo antes de ver e compara com a regra prática do modelo.
  import { preverMecanismoDominante, type Substrato, type Reagente, type Solvente, type Temperatura } from '../../lib/organica-04-sn1-sn2-e1-e2';
  import dados from '../../data/organica-04-sn1-sn2-e1-e2.json';
  let { descricao, inicial = {} }: { descricao: string; inicial?: Partial<{ substrato: Substrato; reagente: Reagente; solvente: Solvente; temperatura: Temperatura }> } = $props();

  const SUBS: [Substrato, string][] = [['metila', 'Metila'], ['1ario', 'Primário'], ['2ario', 'Secundário'], ['3ario', 'Terciário'], ['neopentila', 'Neopentila'], ['alilico-benzilico', 'Alílico/benzílico'], ['vinilico-arilico', 'Vinílico/arílico']];
  const REAG: [Reagente, string][] = [['nu-forte-base-fraca', 'Nucleófilo forte, base fraca (CN⁻, I⁻)'], ['base-forte-pequena', 'Base forte pequena (HO⁻, EtO⁻)'], ['base-forte-impedida', 'Base forte volumosa (t-BuO⁻)'], ['nu-fraco-protico', 'Nucleófilo fraco (H₂O, ROH)']];
  const SOLV: [Solvente, string][] = [['aprotico-polar', 'Aprótico polar (DMSO, DMF)'], ['protico-polar', 'Prótico polar (H₂O, ROH)']];
  const TEMP: [Temperatura, string][] = [['ambiente', 'Ambiente'], ['aquecimento', 'Aquecimento']];
  const OPCOES = [['SN2', 'SN2'], ['SN1', 'SN1'], ['E2', 'E2'], ['E1', 'E1'], ['sem-reacao', 'Sem reação']] as const;

  let substrato = $state<Substrato>(inicial.substrato ?? '2ario');
  let reagente = $state<Reagente>(inicial.reagente ?? 'nu-forte-base-fraca');
  let solvente = $state<Solvente>(inicial.solvente ?? 'aprotico-polar');
  let temperatura = $state<Temperatura>(inicial.temperatura ?? 'ambiente');
  let palpite = $state<string | null>(null);

  const p = $derived(preverMecanismoDominante({ substrato, reagente, solvente, temperatura }));
  const dois = $derived(p.etapas === 2);
  function mudar(f: () => void) { f(); palpite = null; }
  const NOME: Record<string, string> = { SN2: 'SN2', SN1: 'SN1', E2: 'E2', E1: 'E1', 'sem-reacao': 'sem reação' };
</script>

<section role="group" class="mx" data-area="estrutura" aria-label="Condições da reação e mecanismo previsto">
  <div class="grupo" role="group" aria-label="Substrato (haleto de alquila)"><span class="et">Substrato</span>
    {#each SUBS as [v, n]}<button type="button" class="botao botao-secundario" aria-pressed={substrato === v} onclick={() => mudar(() => (substrato = v))}>{n}</button>{/each}
  </div>
  <div class="grupo" role="group" aria-label="Reagente"><span class="et">Reagente</span>
    {#each REAG as [v, n]}<button type="button" class="botao botao-secundario" aria-pressed={reagente === v} onclick={() => mudar(() => (reagente = v))}>{n}</button>{/each}
  </div>
  <div class="grupo" role="group" aria-label="Solvente"><span class="et">Solvente</span>
    {#each SOLV as [v, n]}<button type="button" class="botao botao-secundario" aria-pressed={solvente === v} onclick={() => mudar(() => (solvente = v))}>{n}</button>{/each}
  </div>
  <div class="grupo" role="group" aria-label="Temperatura"><span class="et">Temperatura</span>
    {#each TEMP as [v, n]}<button type="button" class="botao botao-secundario" aria-pressed={temperatura === v} onclick={() => mudar(() => (temperatura = v))}>{n}</button>{/each}
  </div>

  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever o mecanismo principal"><span class="et">Antes de ver, qual domina?</span>
      {#each OPCOES as [v, n]}<button type="button" class="botao botao-secundario" onclick={() => (palpite = v)}>{n}</button>{/each}
    </div>
  {:else}
    <svg viewBox="0 0 320 130" role="img" aria-label={descricao}>
      <line x1="30" y1="110" x2="300" y2="110" class="eixo" /><line x1="30" y1="10" x2="30" y2="110" class="eixo" />
      <text x="34" y="14" class="rot">G</text><text x="300" y="124" text-anchor="end" class="rot">coordenada de reação</text>
      {#if p.etapas === 1}
        <path d="M30 85 C90 85 100 30 160 30 C220 30 230 100 300 100" class="curva" /><text x="160" y="24" text-anchor="middle" class="rot">1 etapa: estado de transição</text>
      {:else if dois}
        <path d="M30 90 C60 90 70 25 100 25 C130 25 140 65 160 65 C180 65 190 45 210 45 C240 45 250 100 300 100" class="curva" />
        <text x="100" y="18" text-anchor="middle" class="rot">ET 1 (limitante)</text><text x="160" y="80" text-anchor="middle" class="rot">carbocátion</text>
      {:else}
        <path d="M30 85 L300 85" class="curva tracejada" /><text x="165" y="75" text-anchor="middle" class="rot">sem caminho favorável</text>
      {/if}
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === p.principal ? 'Acertou. ' : 'Não era isso. '}Principal: {NOME[p.principal]}{p.secundario ? `; secundário: ${p.secundario}` : ''}.</strong>
      <span>{p.justificativa}</span>
      {#if p.principal !== 'sem-reacao'}<span>Estereoquímica: {p.estereoquimica}{p.regiosseletividade ? ` Regiosseletividade: ${p.regiosseletividade}.` : ''}</span>{/if}
      <span class="peq">Regra prática qualitativa (McMurry, seção 11.12, p. 393–395, faixa do contrato). Sinal: {dados.revisao}.</span>
      <button type="button" class="botao botao-secundario" onclick={() => (palpite = null)}>Tentar outra previsão</button>
    </div>
  {/if}
</section>

<style>
  .mx { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .et { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); min-width: 5.5rem; }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  svg { width: 100%; height: auto; max-height: 190px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .curva { stroke: var(--area); stroke-width: 3; fill: none; }
  .curva.tracejada { stroke-dasharray: 6 5; stroke: var(--texto-secundario); }
  .rot { font-size: 11px; fill: var(--texto); }
  .peq { font-size: 0.85em; color: var(--texto-secundario); }
  .resultado { display: grid; gap: 6px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); justify-items: start; }
</style>
