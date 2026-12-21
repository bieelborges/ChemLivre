<script lang="ts">
  // Cena 5: migração em campo elétrico. Z > 0 vai ao cátodo (−); Z < 0 vai ao ânodo (+); em pH = pI não migra.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { aminoacidoPorTres, gruposDoAminoacido, gruposDoPeptideo, cargaLiquida, pontoIsoeletrico, migracao, type Grupo } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const ESPECIES: { id: string; n: string; g: Grupo[] }[] = [
    ...['Gly', 'Asp', 'Lys', 'His'].map((t) => ({ id: t, n: aminoacidoPorTres(t).nome, g: gruposDoAminoacido(aminoacidoPorTres(t)) })),
    { id: 'DHK', n: 'Asp-His-Lys', g: gruposDoPeptideo(['Asp', 'His', 'Lys']) },
  ];
  const PHS = [3, 7, 11];
  let ei = $state(1); let pi = $state(1); let palpite = $state<string | null>(null);
  const esp = $derived(ESPECIES[ei]);
  const pH = $derived(PHS[pi]);
  const Z = $derived(cargaLiquida(pH, esp.g));
  const pI = $derived(pontoIsoeletrico(esp.g));
  const mig = $derived(migracao(Z));
  const NOME = { catodo: 'cátodo (−)', anodo: 'ânodo (+)', parado: 'fica parado' } as const;
  function mudar(f: () => void) { f(); palpite = null; }
  const dx = $derived(mig === 'catodo' ? -1 : mig === 'anodo' ? 1 : 0);
</script>

<section role="group" class="bloco bq1" data-area="acidos" aria-label="Eletroforese">
  <svg viewBox="0 0 400 {palpite === null ? 158 : 100}" width="100%" role="group" aria-label="Escolhas e previsão" class="palco">
    {#each ESPECIES as o, i (o.id)}
      <FichaSvg x={4 + (i % 99) * 80} y={4 + Math.floor(i / 99) * 36} w={74} h={30} rotulo={o.n} fonte={9.5} ativa={ei === i} onescolher={() => mudar(() => (ei = i))} />
    {/each}
    <text x="4" y="54" class="rot">pH do tampão</text>
    {#each PHS as o, i (o)}
      <FichaSvg x={80 + (i % 99) * 66} y={60 + Math.floor(i / 99) * 36} w={60} h={30} rotulo={`pH ${o}`} fonte={9.5} ativa={pi === i} onescolher={() => mudar(() => (pi = i))} />
    {/each}
    {#if palpite === null}
      <text x="4" y="114" class="rot">Com o campo ligado, {esp.n} vai para…</text>
      <FichaSvg x={4} y={122} w={120} h={30} rotulo="o cátodo (−)" fonte={9.5} onescolher={() => (palpite = 'catodo')} />
      <FichaSvg x={130} y={122} w={120} h={30} rotulo="o ânodo (+)" fonte={9.5} onescolher={() => (palpite = 'anodo')} />
      <FichaSvg x={256} y={122} w={120} h={30} rotulo="fica parado" fonte={9.5} onescolher={() => (palpite = 'parado')} />
    {/if}
  </svg>
  {#if palpite !== null}
    <svg viewBox="0 0 300 70" role="img" aria-label={descricao}>
      <rect x="20" y="22" width="260" height="26" rx="4" class="faixa" />
      <text x="10" y="39" text-anchor="middle" class="rot">−</text><text x="290" y="39" text-anchor="middle" class="rot">+</text>
      <text x="26" y="16" class="rot">cátodo</text><text x="274" y="16" text-anchor="end" class="rot">ânodo</text>
      <circle cx="150" cy="35" r="4" class="agua-ord" opacity="0.4" />
      <circle cx={150 + dx * 70} cy="35" r="6" class="ponto" />
      {#if dx !== 0}<line x1="150" y1="35" x2={150 + dx * 58} y2="35" class="curva" />{/if}
      <text x="150" y="64" text-anchor="middle" class="rot">posição inicial no centro</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === mig ? 'Acertou. ' : 'Não era isso. '}Em pH {pH}, Z = {fmt(Z, 2)} e {esp.n} vai para: {NOME[mig]}.</strong>
      <span>pI = {fmt(pI, 2)}. pH &lt; pI deixa a molécula positiva (cátodo); pH &gt; pI, negativa (ânodo). É isso que separa proteínas na focalização isoelétrica. Para o tripeptídeo, os pKa terminais são os do aminoácido livre (aproximação).</span>
    </div>
  {/if}
</section>
<style>
  .agua-ord { fill: var(--texto-secundario); }
</style>
