<script lang="ts">
  // ConversaoCubica.svelte — cena 3: 1 dm = 10 cm vale 10 na linha, 10² na área e 10³ no volume; prefixos SI.
  // Prefixos: Russell, vol. 1, Tab. 1.5, p. 46; Brady, vol. 1, Tab. 1.2, p. 9. Desenho esquemático.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';

  let { descricao }: { descricao: string } = $props();
  const DIMS = [
    { id: 1, rotulo: 'Comprimento', un: '1 dm = 10 cm', fator: '10¹ = 10' },
    { id: 2, rotulo: 'Área', un: '1 dm² = 10² cm²', fator: '10² = 100' },
    { id: 3, rotulo: 'Volume', un: '1 dm³ = 10³ cm³', fator: '10³ = 1000' },
  ] as const;
  let dim = $state<1 | 2 | 3>(3);
  let idPref = $state('c');
  const d = $derived(DIMS.find((x) => x.id === dim)!);
  const pref = $derived(dados.prefixos_si.find((p) => p.simbolo === idPref)!);
  const camadas = $derived(dim === 3 ? 10 : 1);
  const linhas = $derived(dim === 1 ? 1 : 10);
  // régua por posição (não proporcional ao expoente): cada prefixo numa casa, a unidade no meio
  const ORD = [...dados.prefixos_si].map((p) => p.expoente).concat(0).sort((x, y) => x - y);
  const XP = (e: number) => 22 + ORD.indexOf(e) * 28.5;
  const sup = (n: number) => `10${n < 0 ? '⁻' : ''}${String(Math.abs(n)).replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])}`;
  const leitura = $derived(`${d.un}: o fator ${d.fator} aparece porque cada dimensão multiplica por 10. 1 L = 1 dm³ = 1000 cm³ = 1000 mL.`);
  const textoPref = $derived(`${pref.nome} (${pref.simbolo}) = 10${pref.expoente < 0 ? '⁻' : ''}${String(Math.abs(pref.expoente)).replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])}: ${pref.exemplo}.`);
</script>

<section role="group" class="cub" data-area="solidos" aria-label="Conversão de unidades elevadas ao cubo e prefixos SI">
  <svg viewBox="0 0 330 256" width="100%" role="group" aria-label={descricao} class="fig">
    {#each DIMS as x, k (x.id)}
      <FichaSvg x={6} y={30 + k * 40} w={84} rotulo={x.rotulo} sub={x.fator} h={32} ativa={dim === x.id} onescolher={() => (dim = x.id)} />
    {/each}
    <g transform="translate(96 0)">
      {#each Array(camadas) as _, c (c)}
        <g transform={`translate(${c * 4},${-c * 4 + 56})`} opacity={1 - c * 0.04}>
          {#each Array(linhas) as __, l (l)}
            {#each Array(10) as ___, k (k)}
              <rect x={10 + k * 12} y={l * 12 + (dim === 1 ? 20 : 0)} width="11" height="11" class="bloco" />
            {/each}
          {/each}
        </g>
      {/each}
      <text x="10" y="14" class="rot">cada quadradinho = 1 cm; lado = 1 dm (10 cm)</text>
      <text x="176" y="150" class="fator">{d.un}</text>
    </g>
    <!-- régua de potências de dez: toque num prefixo -->
    <line x1="20" y1="208" x2="310" y2="208" class="eixo" />
    <text x={XP(0)} y="232" text-anchor="middle" class="rot">1</text>
    <text x={XP(0)} y="248" text-anchor="middle" class="rot">10⁰</text>
    {#each dados.prefixos_si as p (p.simbolo)}<text x={XP(p.expoente)} y="248" text-anchor="middle" class="rot">{sup(p.expoente)}</text>{/each}
    {#each dados.prefixos_si as p (p.simbolo)}
      <FichaSvg x={XP(p.expoente) - 11} y={214} w={22} h={24} rotulo={p.simbolo} fonte={11} ativa={idPref === p.simbolo} aria={`Prefixo ${p.nome}, 10 elevado a ${p.expoente}`} onescolher={() => (idPref = p.simbolo)} />
    {/each}
  </svg>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="leitura" aria-live="polite">{textoPref}</p>
</section>

<style>
  .cub { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { max-width: 36rem; height: auto; overflow: visible; }
  .bloco { fill: var(--area-suave); stroke: var(--area); stroke-width: 0.8; }
  .rot { font-size: 8px; fill: var(--texto-secundario); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .fator { font-size: 12px; font-weight: 700; fill: var(--texto); }
  .leitura { margin: 0; min-height: 3em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
