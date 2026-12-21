<script lang="ts">
  // Cena 1: coordenada de reação. Sem enzima, enzima complementar ao substrato (armadilha) e enzima complementar ao estado de transição.
  import './estilo.css';
  import { perfilEnergia } from '../../lib/bioquimica-03-enzimas-michaelis-menten';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  type Modo = 'sem' | 'complementar-substrato' | 'complementar-ts';
  const MODOS: [Modo, string][] = [['sem', 'Sem enzima'], ['complementar-substrato', 'Enzima que abraça o substrato'], ['complementar-ts', 'Enzima que abraça o estado de transição']];
  let modo = $state<Modo>('sem'); let palpite = $state<Modo | null>(null);
  const p = $derived(perfilEnergia(modo)); const base = perfilEnergia('sem');
  const W = 340, H = 200, fy = linear(-60, 90, H - 20, 12), x = [40, 120, 210, 300];
  const caminho = $derived(`M ${x[0] - 25} ${fy(p.G_S)} L ${x[0] + 25} ${fy(p.G_S)} ` + (p.G_ES !== null ? `L ${x[1] - 25} ${fy(p.G_ES)} L ${x[1] + 25} ${fy(p.G_ES)} ` : '') + `Q ${x[2] - 40} ${fy(p.G_TS)} ${x[2]} ${fy(p.G_TS)} Q ${x[2] + 40} ${fy(p.G_TS)} ${x[3] - 25} ${fy(p.G_P)} L ${x[3] + 25} ${fy(p.G_P)}`);
  const ordem = (m: Modo) => perfilEnergia(m).dGbarreira;
</script>

<section role="group" class="bloco bq3" data-area="acidos" aria-label="Energia de ativação com e sem enzima">
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: qual enzima acelera a reação?</span>
      {#each MODOS.slice(1) as m}<button type="button" class="botao botao-secundario" onclick={() => { palpite = m[0]; modo = m[0]; }}>{m[1]}</button>{/each}</div>
  {:else}
    <div class="grupo" role="group" aria-label="Situação">{#each MODOS as m}<button type="button" class="botao botao-secundario" aria-pressed={modo === m[0]} onclick={() => (modo = m[0])}>{m[1]}</button>{/each}</div>
    <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
      <line x1="30" y1="10" x2="30" y2={H - 14} class="eixo" /><line x1="30" y1={H - 14} x2={W - 6} y2={H - 14} class="eixo" />
      <text x="4" y="14" class="rot">G</text><text x={W - 70} y={H - 2} class="rot">progresso da reação</text>
      {#if modo !== 'sem'}<path d={`M ${x[0] - 25} ${fy(base.G_S)} L ${x[0] + 25} ${fy(base.G_S)} Q ${x[2] - 40} ${fy(base.G_TS)} ${x[2]} ${fy(base.G_TS)} Q ${x[2] + 40} ${fy(base.G_TS)} ${x[3] - 25} ${fy(base.G_P)} L ${x[3] + 25} ${fy(base.G_P)}`} class="reta ctl" />{/if}
      <path d={caminho} class="reta" />
      <text x={x[0]} y={fy(p.G_S) - 6} text-anchor="middle" class="rot">E + S</text>
      {#if p.G_ES !== null}<text x={x[1]} y={fy(p.G_ES) + 14} text-anchor="middle" class="rot">ES</text>{/if}
      <text x={x[2]} y={fy(p.G_TS) - 6} text-anchor="middle" class="rot">‡</text>
      <text x={x[3]} y={fy(p.G_P) - 6} text-anchor="middle" class="rot">E + P</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'complementar-ts' ? 'Acertou. ' : 'Não era isso. '}Barreira a vencer: {p.dGbarreira} kJ/mol (sem enzima: {base.dGbarreira}).</strong>
      <span>
        {#if modo === 'sem'}Linha tracejada nas outras telas: a reação sem enzima. S e P ficam nos mesmos níveis em todas, então o equilíbrio (K'eq) não muda.{/if}
        {#if modo === 'complementar-substrato'}Armadilha: se a enzima se encaixa melhor no substrato, ES afunda e a barreira a partir dele fica {p.dGbarreira > base.dGbarreira ? 'maior' : 'menor'} do que sem enzima. Ficaria mais lenta.{/if}
        {#if modo === 'complementar-ts'}A energia de ligação se paga no estado de transição: a barreira cai de {base.dGbarreira} para {p.dGbarreira} kJ/mol. A reação direta e a inversa aceleram igualmente.{/if}
        Alturas ilustrativas, sem valor do livro.
      </span>
    </div>
  {/if}
</section>
