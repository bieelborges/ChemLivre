<script lang="ts">
  // Cena 3: ponte de H da hélice α (C=O de i com N–H de i+4) e comprimento (1,5 Å por resíduo).
  import './estilo.css';
  import { parceiroPonteH, pontesH, comprimentoHelice_A, HELICE } from '../../lib/bioquimica-02-estrutura-proteinas';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const N = 14, dx = 22;
  let i = $state(2); let palpite = $state<number | null>(null); let nres = $state(80);
  const alvo = $derived(parceiroPonteH(i, N));
  const cx = (k: number) => 16 + (k - 1) * dx;
  function escolher(k: number) { i = k; palpite = null; }
</script>

<section class="bloco bq2" data-area="acidos" aria-label="Hélice alfa e pontes de hidrogênio">
  <div class="grupo" role="group" aria-label="resíduo escolhido"><span class="et">C=O do resíduo</span>{#each Array.from({ length: N }, (_, k) => k + 1) as k}<button type="button" class="botao botao-secundario" aria-pressed={i === k} onclick={() => escolher(k)}>{k}</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: o C=O do resíduo {i} liga-se ao N–H do resíduo…</span>
      {#each [i + 2, i + 3, i + 4, i + 7] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o)}>{o}</button>{/each}</div>
  {:else}
    <svg viewBox="0 0 {cx(N) + 20} 90" role="img" aria-label={descricao}>
      <line x1={cx(1)} y1="60" x2={cx(N)} y2="60" class="eixo" />
      {#each Array.from({ length: N }, (_, k) => k + 1) as k}
        <circle cx={cx(k)} cy="60" r="8" class="no" class:sel={k === i || k === alvo} />
        <text x={cx(k)} y="78" text-anchor="middle" class="rot">{k}</text>
      {/each}
      {#if alvo}<path d="M {cx(i)} 52 Q {(cx(i) + cx(alvo)) / 2} {-6} {cx(alvo)} 52" class="arco" />{/if}
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{alvo === null ? `O resíduo ${i} está perto demais do fim: não há i+4 nesta cadeia de ${N}.` : `${palpite === alvo ? 'Acertou. ' : 'Não era isso. '}C=O do ${i} → N–H do ${alvo} (i → i+4).`}</strong>
      <span>Uma volta tem {fmt(HELICE.residuos_por_volta, 1)} resíduos e avança {fmt(HELICE.avanco_por_volta_A, 1)} Å; cada ponte fecha uma volta e as pontes ficam quase paralelas ao eixo. Nesta cadeia de {N} resíduos há {pontesH(N)} pontes.</span>
    </div>
    <div class="grupo" role="group" aria-label="número de resíduos da hélice"><span class="et">Comprimento da hélice de</span>{#each [10, 20, 80, 150] as n}<button type="button" class="botao botao-secundario" aria-pressed={nres === n} onclick={() => (nres = n)}>{n} resíduos</button>{/each}</div>
    <p class="et" role="status">{nres} × {fmt(HELICE.avanco_por_residuo_A, 1)} Å = {fmt(comprimentoHelice_A(nres), 0)} Å ({fmt(comprimentoHelice_A(nres) / 10, 1)} nm), se fosse uma única hélice contínua.</p>
  {/if}
</section>
