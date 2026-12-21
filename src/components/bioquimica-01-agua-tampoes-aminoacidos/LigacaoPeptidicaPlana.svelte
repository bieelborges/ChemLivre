<script lang="ts">
  // Cena 6: ligação peptídica. Ressonância entre C=O/C–N e C–O⁻/C=N⁺ deixa o C–N com 1,32 Å (entre 1,49 e 1,27) e o grupo plano.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import dados from '../../data/bioquimica-01-agua-tampoes-aminoacidos.json';
  import { linear, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const FORMAS = [{ id: 'a', n: 'Forma A (C=O)' }, { id: 'b', n: 'Forma B (C=N⁺)' }, { id: 'h', n: 'Híbrido' }] as const;
  let fi = $state(0); let palpite = $state<string | null>(null);
  const forma = $derived(FORMAS[fi].id);
  const p = dados.peptideo;
  const x = linear(1.2, 1.55, 20, 300);
  const dupCO = $derived(forma === 'a' ? 2 : forma === 'b' ? 1 : 1.5);
  const dupCN = $derived(forma === 'a' ? 1 : forma === 'b' ? 2 : 1.5);
</script>

<section role="group" class="bloco bq1" data-area="acidos" aria-label="Ligação peptídica plana">
  <svg viewBox="0 0 400 {palpite === null ? 102 : 44}" width="100%" role="group" aria-label="Escolhas e previsão" class="palco">
    {#each FORMAS as o, i (o.id)}
      <FichaSvg x={4 + (i % 99) * 130} y={4 + Math.floor(i / 99) * 36} w={124} h={30} rotulo={o.n} fonte={9.5} ativa={fi === i} onescolher={() => (fi = i)} />
    {/each}
    {#if palpite === null}
      <text x="4" y="58" class="rot">O comprimento da C–N do peptídeo é…</text>
      <FichaSvg x={4} y={66} w={150} h={30} rotulo="igual ao de C–N simples" fonte={9.5} onescolher={() => (palpite = 'simples')} />
      <FichaSvg x={160} y={66} w={110} h={30} rotulo="igual ao de C=N" fonte={9.5} onescolher={() => (palpite = 'dupla')} />
      <FichaSvg x={276} y={66} w={110} h={30} rotulo="intermediário" fonte={9.5} onescolher={() => (palpite = 'meio')} />
    {/if}
  </svg>
  {#if palpite !== null}
    <svg viewBox="0 0 320 150" role="img" aria-label={descricao}>
      <rect x="62" y="18" width="196" height="64" rx="8" class="faixa" />
      <text x="160" y="14" text-anchor="middle" class="rot">seis átomos no mesmo plano</text>
      <text x="40" y="62" text-anchor="middle" class="rot">Cα</text><text x="130" y="62" text-anchor="middle" class="rot">C</text><text x="190" y="62" text-anchor="middle" class="rot">N</text><text x="280" y="62" text-anchor="middle" class="rot">Cα</text>
      <line x1="50" y1="58" x2="120" y2="58" class="eixo" /><line x1="200" y1="58" x2="268" y2="58" class="eixo" />
      <line x1="140" y1="58" x2="180" y2="58" class="curva" stroke-width={dupCN * 2} /><text x="160" y="52" text-anchor="middle" class="rot">C–N</text>
      <line x1="130" y1="50" x2="130" y2="32" class="curva" stroke-width={dupCO * 2} /><text x="130" y="28" text-anchor="middle" class="rot">O{forma === 'b' ? '⁻' : forma === 'h' ? 'δ⁻' : ''}</text>
      <text x="190" y="82" text-anchor="middle" class="rot">H{forma === 'b' ? ' (N⁺)' : forma === 'h' ? ' (Nδ⁺)' : ''}</text>
      <line x1="20" y1="124" x2="300" y2="124" class="eixo" />
      {#each [[p.ligacao_dupla_CN_angstrom, 'C=N'], [p.ligacao_CN_angstrom, 'peptídeo'], [p.ligacao_simples_CN_angstrom, 'C–N']] as t}<line x1={x(t[0] as number)} y1="118" x2={x(t[0] as number)} y2="130" class="eixo" /><text x={x(t[0] as number)} y="142" text-anchor="middle" class="rot">{t[1]} {fmt(t[0] as number, 2)} Å</text>{/each}
      <circle cx={x(p.ligacao_CN_angstrom)} cy="124" r="5" class="ponto" />
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'meio' ? 'Acertou. ' : 'Não era isso. '}A C–N do peptídeo mede {fmt(p.ligacao_CN_angstrom, 2)} Å, entre a simples ({fmt(p.ligacao_simples_CN_angstrom, 2)}) e a dupla ({fmt(p.ligacao_dupla_CN_angstrom, 2)}).</strong>
      <span>As duas formas de ressonância contribuem, então a C–N tem caráter parcial de dupla e quase não gira: o grupo fica plano. A hidrólise da ligação é favorável, mas muito lenta: meia-vida de cerca de {p.meia_vida_anos} anos em condições intracelulares.</span>
    </div>
  {/if}
</section>
