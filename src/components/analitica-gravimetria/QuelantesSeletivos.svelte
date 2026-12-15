<script lang="ts">
  // ============================================================
  // QuelantesSeletivos.svelte — cena 6 do módulo 5 da Analítica.
  // (1) Esquema 2D do bis(dimetilglioximato)níquel(II): quadrado planar, dois anéis quelato de cinco membros, duas ligações O–H···O
  //     intramoleculares (Skoog et al., 8ª ed., p. 334, reação e secagem a 110 °C; Housecroft e Sharpe, 2ª ed., p. 632–633, Fig. 21.28a). Esquema, fora de escala.
  // (2) Quanto de sólido a balança vê para 1 mg de analito (= 1/FG) em vários sistemas; a incerteza de 0,1 mg é exemplo nosso.
  //     A relação entre FG pequeno e erro relativo menor é dedução nossa a partir da definição de FG (Fund8, p. 329–330).
  // Modelo: fgDoSistema, massaPesadaPorAnalito, erroRelativoPesagem (src/lib/analitica-gravimetria.ts). Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { BALANCA, SISTEMAS, composto, erroRelativoPesagem, fgDoSistema, fmt, massaPesadaPorAnalito, sistema } from '../../lib/analitica-gravimetria';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const IDS = ['Ni-NiDMG2', 'Ca-CaO', 'Fe-Fe2O3', 'Mg-Mg2P2O7', 'Cl-AgCl', 'Ba-BaSO4', 'Al-Al2O3'];
  const LISTA = IDS.map((id) => SISTEMAS.find((s) => s.id === id)!);
  let id = $state('Ni-NiDMG2');
  const sis = $derived(sistema(id));
  const fg = $derived(fgDoSistema(id));
  const pesada = $derived(massaPesadaPorAnalito(id, BALANCA.analito_mg));
  const erroAnalito = $derived(erroRelativoPesagem(BALANCA.analito_mg, BALANCA.incerteza_mg));
  const erroPesada = $derived(erroRelativoPesagem(pesada, BALANCA.incerteza_mg));
  const maxMg = $derived(Math.max(5.2, pesada));
  const barra = (mg: number) => (mg / maxMg) * 250;
  const nomeAn = $derived(composto(sis.analito).rotulo);
  const nomePe = $derived(composto(sis.pesada).rotulo);

  const leituraEstr =
    'Complexo plano com o níquel no centro, ligado a quatro nitrogênios de duas moléculas de dimetilglioxima. Cada molécula forma com o metal um anel de cinco membros. Duas ligações de hidrogênio O–H···O ligam as moléculas, uma acima e outra abaixo do plano do níquel.';
  const leitura = $derived(
    `${nomeAn} pesado como ${nomePe}: FG = ${fmt(fg, 4)}. 1 mg de analito vira ${fmt(pesada, 2)} mg lidos; com leitura de ±${fmt(BALANCA.incerteza_mg, 1)} mg (exemplo), o erro cai de ${fmt(erroAnalito, 1)}% para ${fmt(erroPesada, 1)}%.`
  );
</script>

<section class="que" data-area="solidos" aria-label="Quelante dimetilglioxima e fator gravimétrico">
  <svg viewBox="0 0 360 190" width="100%" role="img" aria-label={`Esquema do Ni(DMG)₂. ${leituraEstr}`} class="fig">
    <!-- anéis quelato de 5 membros -->
    <path d="M 180 95 L 148 62 L 126 80 L 126 110 L 148 128 Z" class="anel" />
    <path d="M 180 95 L 212 62 L 234 80 L 234 110 L 212 128 Z" class="anel" />
    <!-- esqueleto -->
    <g class="lig">
      <line x1="180" y1="95" x2="148" y2="62" /><line x1="180" y1="95" x2="148" y2="128" />
      <line x1="180" y1="95" x2="212" y2="62" /><line x1="180" y1="95" x2="212" y2="128" />
      <line x1="148" y1="62" x2="126" y2="80" /><line x1="126" y1="80" x2="126" y2="110" /><line x1="126" y1="110" x2="148" y2="128" />
      <line x1="212" y1="62" x2="234" y2="80" /><line x1="234" y1="80" x2="234" y2="110" /><line x1="234" y1="110" x2="212" y2="128" />
      <line x1="148" y1="62" x2="148" y2="40" /><line x1="212" y1="62" x2="212" y2="40" />
      <line x1="148" y1="128" x2="148" y2="150" /><line x1="212" y1="128" x2="212" y2="150" />
      <line x1="126" y1="80" x2="104" y2="72" /><line x1="126" y1="110" x2="104" y2="118" />
      <line x1="234" y1="80" x2="256" y2="72" /><line x1="234" y1="110" x2="256" y2="118" />
    </g>
    <!-- ligações de hidrogênio -->
    <line x1="156" y1="32" x2="204" y2="32" class="hb" />
    <line x1="156" y1="158" x2="204" y2="158" class="hb" />
    <text x="180" y="24" text-anchor="middle" class="rot">O–H···O</text>
    <text x="180" y="176" text-anchor="middle" class="rot">O···H–O</text>
    <circle cx="180" cy="95" r="13" class="ni" /><text x="180" y="99" text-anchor="middle" class="at">Ni</text>
    {#each [[148, 62], [212, 62], [148, 128], [212, 128]] as [x, y] (`${x}-${y}`)}
      <circle cx={x} cy={y} r="9" class="n" /><text {x} y={y + 4} text-anchor="middle" class="at">N</text>
    {/each}
    {#each [[148, 38], [212, 38], [148, 152], [212, 152]] as [x, y] (`o${x}-${y}`)}
      <circle cx={x} cy={y} r="8" class="o" /><text {x} y={y + 4} text-anchor="middle" class="at">O</text>
    {/each}
    <text x="100" y="68" text-anchor="end" class="rot">CH₃</text><text x="100" y="126" text-anchor="end" class="rot">CH₃</text>
    <text x="260" y="68" class="rot">CH₃</text><text x="260" y="126" class="rot">CH₃</text>
    <text x="14" y="14" class="rot">esquema, fora de escala</text>
  </svg>

  <div class="botoes" role="group" aria-label="Sistema gravimétrico">
    {#each LISTA as s (s.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={id === s.id} onclick={() => (id = s.id)}>{composto(s.analito).rotulo} → {composto(s.pesada).rotulo}</button>
    {/each}
  </div>

  <svg viewBox="0 0 360 96" width="100%" role="img" aria-label={`Barras: ${leitura}`} class="barras">
    <text x="4" y="16" class="rot">1 mg de {nomeAn}</text>
    <rect x="4" y="22" width={barra(BALANCA.analito_mg)} height="16" class="b1" />
    <text x={barra(BALANCA.analito_mg) + 10} y="35" class="rot">{fmt(erroAnalito, 1)}%</text>
    <text x="4" y="62" class="rot">sólido lido: {nomePe}</text>
    <rect x="4" y="68" width={barra(pesada)} height="16" class="b2" />
    <text x={Math.min(barra(pesada) + 10, 250)} y="81" class="rot">{fmt(pesada, 2)} mg; {fmt(erroPesada, 1)}%</text>
  </svg>
  <p class="leitura" aria-live="polite">{leitura}</p>
</section>

<style>
  .que {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .fig,
  .barras {
    max-width: 34rem;
    height: auto;
    overflow: visible;
  }
  .anel {
    fill: var(--area-suave);
    stroke: none;
  }
  .lig line {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .hb {
    stroke: var(--texto);
    stroke-width: 2;
    stroke-dasharray: 3 3;
  }
  .ni {
    fill: var(--area-suave);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .n,
  .o {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .at {
    font-size: 10px;
    font-weight: 700;
    fill: var(--texto);
  }
  .rot {
    font-size: 11px;
    fill: var(--texto-secundario);
  }
  .b1 {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 4 2;
  }
  .b2 {
    fill: var(--area);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .leitura {
    margin: 0;
    min-height: 4.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
</style>
