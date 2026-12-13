<script lang="ts">
  // ============================================================
  // DeltaGeK.svelte — cena da ponte com a termodinâmica: ΔG° = −RT ln K (T = 298,15 K).
  //
  // Gráfico (GraficoSVG, reaproveitado): ΔG° × log K. A reta é a fórmula; os pontos são constantes do livro:
  //  · Tab. 10.2 (Miessler p. 351) com o ΔG IMPRESSO no livro (fica um pouco fora da reta: arredondamento);
  //  · K₁…K₅ do Cu²⁺/NH₃ (p. 385) e K₁ do Fe³⁺/SCN⁻ (p. 349), com ΔG° calculado aqui.
  // Escolher um K (chip ou ponto) mostra a conta por extenso e, quando o livro traz ΔG, a diferença.
  // Regra de bolso derivada: cada fator 10 em K vale RT ln 10 ≈ 5,7 kJ/mol a 298,15 K.
  //
  // Props: descricao (obrigatório).
  // ============================================================
  import GraficoSVG, { type SerieGrafico } from '../visuais/GraficoSVG.svelte';
  import { CU_NH3, EXEMPLOS_P349, R, T_PADRAO, TAB_10_2, cientifico, deltaG, formulaCuNH3, num } from '../../lib/equilibrio-complexos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  interface Caso {
    chave: string;
    rotulo: string;
    K: number;
    dGlivro: number | null; // ΔG impresso no livro, quando há
    fonte: string;
  }
  const sub = (n: number) => '₀₁₂₃₄₅₆'[n];
  const CASOS: Caso[] = [
    ...TAB_10_2.linhas.map((l) => ({ chave: l.id, rotulo: l.produto, K: l.K, dGlivro: l.dG_kJ_mol, fonte: 'Miessler, p. 351 (Tab. 10.2)' })),
    ...CU_NH3.K.map((k, i) => ({ chave: `cu-K${i + 1}`, rotulo: `K${sub(i + 1)}: ${formulaCuNH3(i + 1)}`, K: k, dGlivro: null, fonte: 'Miessler, p. 385' })),
    { chave: 'fe-scn', rotulo: EXEMPLOS_P349[0].reacao, K: EXEMPLOS_P349[0].K, dGlivro: null, fonte: 'Miessler, p. 349' },
  ];

  let atual = $state<Caso>(CASOS[1]);
  const dG = $derived(deltaG(atual.K));
  const RTln10 = (R * T_PADRAO * Math.log(10)) / 1000;

  const X_MIN = -1;
  const X_MAX = 12;
  const series = $derived<SerieGrafico[]>([
    {
      id: 'reta',
      rotulo: 'ΔG° = −RT ln K (calculado)',
      traco: 'cheio',
      marcador: 'circulo',
      pontos: [X_MIN, X_MAX].map((x) => ({ x, y: deltaG(10 ** x), nota: 'Ponta da reta: só a fórmula, não é dado.' })),
    },
    {
      id: 'livro',
      rotulo: 'Tab. 10.2: ΔG impresso',
      ligar: false,
      marcador: 'quadrado',
      pontos: CASOS.filter((c) => c.dGlivro !== null).map((c) => ({
        x: Math.log10(c.K),
        y: c.dGlivro,
        chave: c.chave,
        rotulo: c.rotulo,
        destaque: c.chave === atual.chave,
        nota: `K = ${cientifico(c.K)}; −RT ln K = ${num(deltaG(c.K))} kJ/mol. ${c.fonte}.`,
      })),
    },
    {
      id: 'outros',
      rotulo: 'outros K do livro: ΔG° calculado',
      ligar: false,
      marcador: 'triangulo',
      pontos: CASOS.filter((c) => c.dGlivro === null).map((c) => ({
        x: Math.log10(c.K),
        y: deltaG(c.K),
        chave: c.chave,
        rotulo: c.rotulo,
        destaque: c.chave === atual.chave,
        nota: `K = ${cientifico(c.K)}. ${c.fonte}.`,
      })),
    },
  ]);
</script>

<section class="dgk cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="grupo" role="group" aria-label="Escolher uma constante do livro">
    {#each CASOS as c (c.chave)}
      <button type="button" class="botao chip" aria-pressed={atual.chave === c.chave} aria-label={`${c.rotulo}, K = ${cientifico(c.K)}`} onclick={() => (atual = c)}>
        <span class="mono">{cientifico(c.K)}</span>
      </button>
    {/each}
  </div>

  <div class="conta" aria-live="polite">
    <p class="reacao">{atual.rotulo} <span class="sec">({atual.fonte})</span></p>
    <p class="mono formula">
      ΔG° = −({num(R, 3)} J mol⁻¹ K⁻¹)({num(T_PADRAO, 2)} K) ln({cientifico(atual.K)}) = <strong>{num(dG)} kJ/mol</strong>
    </p>
    <p class="sec">
      {#if atual.dGlivro !== null}
        O livro imprime {num(atual.dGlivro)} kJ/mol: diferença de {num(Math.abs(dG - atual.dGlivro))} kJ/mol (K com 2 algarismos).
      {:else if atual.K < 1}
        K &lt; 1, então ΔG° &gt; 0: a etapa não é favorecida no padrão.
      {:else}
        Cada fator 10 em K vale {num(RTln10)} kJ/mol a {num(T_PADRAO, 2)} K.
      {/if}
    </p>
  </div>

  <GraficoSVG
    {series}
    eixoX={{ rotulo: 'log K', min: X_MIN, max: X_MAX, casas: 2 }}
    eixoY={{ rotulo: 'ΔG°', unidade: 'kJ/mol', casas: 1 }}
    descricao="ΔG° padrão contra log K: uma reta descendente de inclinação −RT ln 10, cerca de −5,7 kJ/mol por unidade de log K. Os quadrados (ΔG impresso na Tab. 10.2) ficam sobre a reta, a menos de 0,4 kJ/mol; os triângulos são as constantes do Cu²⁺/NH₃ e do Fe³⁺/SCN⁻."
    fonte="Miessler, 5ª ed., p. 349, 351 e 385; R: CODATA"
    rotulosNosPontos={false}
    linhasY={[{ valor: 0, rotulo: 'ΔG° = 0 (K = 1)' }]}
    altura={300}
    area="coordenacao"
    aoEscolherPonto={(_s, p) => {
      const c = CASOS.find((k) => k.chave === p.chave);
      if (c) atual = c;
    }}
  />
</section>

<style>
  .dgk {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .chip {
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  .conta {
    display: grid;
    gap: var(--espaco-1);
    min-height: 6.5em; /* reserva o lugar: o gráfico não pula quando a frase muda */
  }
  .conta p {
    margin: 0;
  }
  .formula {
    overflow-wrap: anywhere;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
</style>
