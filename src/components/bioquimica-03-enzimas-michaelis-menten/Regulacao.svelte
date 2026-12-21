<script lang="ts">
  // Cenas 5 e 6: perfil de pH em sino (modo "ph") e curva sigmoide de enzima alostérica contra Michaelis–Menten (modo "alosterica").
  import './estilo.css';
  import { fracaoAtivaPH, velocidadeHill } from '../../lib/bioquimica-03-enzimas-michaelis-menten';
  import { linear, polilinha, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao, modo = 'ph' }: { descricao: string; modo?: 'ph' | 'alosterica' } = $props();
  let pH = $state(8); let n = $state(1); let palpite = $state<string | null>(null);
  const PKA1 = 6, PKA2 = 10;
  const W = 320, H = 170, fxp = linear(4, 12, 36, W - 8), fxs = linear(0, 8, 36, W - 8), fy = linear(0, 1.05, H - 26, 10);
  const phPts = Array.from({ length: 161 }, (_, k) => { const h = 4 + k * 0.05; return { x: h, y: fracaoAtivaPH(h, PKA1, PKA2) / fracaoAtivaPH(8, PKA1, PKA2) }; });
  const hill = $derived(Array.from({ length: 161 }, (_, k) => { const s = k * 0.05; return { x: s, y: velocidadeHill(s, 2, n) }; }));
  const mm = Array.from({ length: 161 }, (_, k) => { const s = k * 0.05; return { x: s, y: velocidadeHill(s, 2, 1) }; });
  const ativ = $derived(fracaoAtivaPH(pH, PKA1, PKA2) / fracaoAtivaPH(8, PKA1, PKA2));
  const certa = $derived(modo === 'ph' ? 'sino' : 'sigmoide');
  const opc = $derived<[string, string][]>(modo === 'ph' ? [['sino', 'sobe e desce, com um máximo'], ['sobe', 'só sobe com o pH']] : [['hiperbole', 'uma hipérbole, como Michaelis–Menten'], ['sigmoide', 'uma curva em S']]);
  const pergunta = $derived(modo === 'ph' ? 'Antes de ver: a atividade da enzima em função do pH…' : 'Antes de ver: uma enzima alostérica com ligação cooperativa dá…');
  function responder(o: string) { palpite = o; if (modo === 'alosterica') n = 4; }
</script>

<section role="group" class="bloco bq3" data-area="acidos" aria-label={modo === 'ph' ? 'Perfil de pH' : 'Enzima alostérica'}>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">{pergunta}</span>{#each opc as o}<button type="button" class="botao botao-secundario" onclick={() => responder(o[0])}>{o[1]}</button>{/each}</div>
  {:else}
    {#if modo === 'ph'}
      <div class="grupo" role="group" aria-label="pH"><span class="et">pH</span>{#each [5, 6, 7, 8, 9, 10, 11] as v}<button type="button" class="botao botao-secundario" aria-pressed={pH === v} onclick={() => (pH = v)}>{v}</button>{/each}</div>
    {:else}
      <div class="grupo" role="group" aria-label="Cooperatividade"><span class="et">Coeficiente de Hill n</span>{#each [1, 2, 4] as v}<button type="button" class="botao botao-secundario" aria-pressed={n === v} onclick={() => (n = v)}>{v}</button>{/each}</div>
    {/if}
    <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
      <line x1="36" y1={H - 26} x2={W - 8} y2={H - 26} class="eixo" /><line x1="36" y1="10" x2="36" y2={H - 26} class="eixo" />
      {#if modo === 'ph'}
        <polyline points={polilinha(phPts, fxp, fy)} class="curva" />
        <circle cx={fxp(pH)} cy={fy(ativ)} r="5" class="ponto" />
        {#each [4, 6, 8, 10, 12] as t}<text x={fxp(t)} y={H - 12} text-anchor="middle" class="rot">{t}</text>{/each}
        <text x={(36 + W) / 2} y={H - 2} text-anchor="middle" class="rot">pH</text><text x="4" y="14" class="rot">atividade relativa</text>
      {:else}
        <polyline points={polilinha(mm, fxs, fy)} class="curva sec" /><polyline points={polilinha(hill, fxs, fy)} class="curva" />
        <line x1={fxs(2)} y1="10" x2={fxs(2)} y2={H - 26} class="ref" /><text x={fxs(2) + 3} y="20" class="rot">K0,5</text>
        {#each [0, 2, 4, 6, 8] as t}<text x={fxs(t)} y={H - 12} text-anchor="middle" class="rot">{t}</text>{/each}
        <text x={(36 + W) / 2} y={H - 2} text-anchor="middle" class="rot">[S] (unidades de K0,5)</text><text x="4" y="14" class="rot">v0/Vmax</text>
      {/if}
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      {#if modo === 'ph'}
        <strong>{palpite === certa ? 'Acertou. ' : 'Não era isso. '}Em pH {pH}, a atividade é {fmt(ativ * 100, 0)} % da máxima.</strong>
        <span>Dois grupos do sítio precisam estar em estados opostos: um desprotonado (pKa ≈ {PKA1}) e outro protonado (pKa ≈ {PKA2}). A quimotripsina rende mais perto de pH 8. Os pKa do desenho são ilustrativos.</span>
      {:else}
        <strong>{palpite === certa ? 'Acertou. ' : 'Não era isso. '}Com n = {n}, v0 em [S] = K0,5 é sempre 50 % de Vmax; abaixo dele a curva fica {n > 1 ? 'mais baixa' : 'igual'} à de Michaelis–Menten (tracejada).</strong>
        <span>A enzima alostérica muda de conformação ao ligar moduladores, e a ligação cooperativa dá uma sigmoide, que não segue Michaelis–Menten (Lehninger, Seção 6.5). O Km não vale aqui; usa-se K0,5. Parâmetros ilustrativos.</span>
      {/if}
      <button type="button" class="botao botao-secundario" onclick={() => { palpite = null; pH = 8; n = 1; }}>Prever de novo</button>
    </div>
  {/if}
</section>
