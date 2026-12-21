<script lang="ts">
  // Cenas 5 e 6: mioglobina (hipérbole) contra hemoglobina (sigmoide); no modo "modulacao", pH e BPG deslocam a curva da Hb.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { saturacaoHill, MB, HB, OX, p50Efetivo, entrega } from '../../lib/bioquimica-02-estrutura-proteinas';
  import { linear, polilinha, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao, modo = 'cooperatividade' }: { descricao: string; modo?: 'cooperatividade' | 'modulacao' } = $props();
  let pH = $state(7.4); let bpg = $state<0 | 5 | 8>(5); let palpite = $state<string | null>(null);
  const p50 = $derived(p50Efetivo(pH, bpg));
  const e = $derived(entrega(pH, bpg));
  const eMb = $derived(saturacaoHill(OX.pO2_pulmoes_kPa, MB.P50_kPa, MB.nH) - saturacaoHill(OX.pO2_tecidos_kPa, MB.P50_kPa, MB.nH));
  const W = 340, H = 190, fx = linear(0, 16, 36, W - 10), fy = linear(0, 1, H - 28, 10);
  const pts = (P50: number, n: number) => Array.from({ length: 161 }, (_, k) => { const p = k * 0.1; return { x: p, y: saturacaoHill(p, P50, n) }; });
  const certa = $derived(modo === 'cooperatividade' ? 'Hb' : 'direita');
  const pergunta = $derived(modo === 'cooperatividade' ? 'Antes de ver: entre os pulmões (13,3 kPa) e os tecidos (4 kPa), quem entrega mais O₂?' : 'Antes de ver: se o pH dos tecidos cair de 7,4 para 7,2, a curva da hemoglobina vai para…');
  const opcoes = $derived<[string, string][]>(modo === 'cooperatividade' ? [['Mb', 'mioglobina'], ['Hb', 'hemoglobina']] : [['esquerda', 'a esquerda'], ['direita', 'a direita']]);
  function responder(o: string) { palpite = o; if (modo === 'modulacao') pH = 7.2; }
</script>

<section class="bloco bq2" data-area="acidos" aria-label="Curvas de ligação de oxigênio">
  <svg viewBox="0 0 400 {(modo === 'modulacao' ? 80 : 0) + (palpite === null ? 52 : 0) + 4}" width="100%" role="group" aria-label="Condições e previsão" class="palco">
    {#if modo === 'modulacao'}
      <text x="4" y="22" class="rot">pH dos tecidos</text>
      {#each [7.2, 7.4, 7.6] as v, k (v)}
        <FichaSvg x={110 + k * 66} y={4} w={60} h={30} rotulo={fmt(v, 1)} aria={`pH ${fmt(v, 1)}`} ativa={pH === v} onescolher={() => (pH = v)} />
      {/each}
      <text x="4" y="62" class="rot">BPG (mM)</text>
      {#each [0, 5, 8] as v, k (v)}
        <FichaSvg x={110 + k * 66} y={44} w={60} h={30} rotulo={String(v)} aria={`BPG ${v} mM`} ativa={bpg === v} onescolher={() => (bpg = v as 0 | 5 | 8)} />
      {/each}
    {/if}
    {#if palpite === null}
      <text x="4" y={(modo === 'modulacao' ? 80 : 0) + 12} class="rot">{pergunta.replace('Antes de ver: ', '')}</text>
      {#each opcoes as o, k (o[0])}
        <FichaSvg x={4 + k * 136} y={(modo === 'modulacao' ? 80 : 0) + 20} w={130} h={30} rotulo={o[1]} ativa={false} onescolher={() => responder(o[0])} />
      {/each}
    {/if}
  </svg>
  {#if palpite !== null}
    <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
      <line x1={fx(OX.pO2_tecidos_kPa)} y1="10" x2={fx(OX.pO2_tecidos_kPa)} y2={H - 28} class="ref" /><line x1={fx(OX.pO2_pulmoes_kPa)} y1="10" x2={fx(OX.pO2_pulmoes_kPa)} y2={H - 28} class="ref" />
      <text x={fx(OX.pO2_tecidos_kPa)} y="20" text-anchor="middle" class="regiao">tecidos</text><text x={fx(OX.pO2_pulmoes_kPa)} y="20" text-anchor="middle" class="regiao">pulmões</text>
      <polyline points={polilinha(pts(MB.P50_kPa, MB.nH), fx, fy)} class="curva sec" />
      <polyline points={polilinha(pts(modo === 'modulacao' ? p50 : HB.P50_kPa, HB.nH), fx, fy)} class="curva" />
      <line x1="36" y1={H - 28} x2={W - 10} y2={H - 28} class="eixo" /><line x1="36" y1="10" x2="36" y2={H - 28} class="eixo" />
      {#each [0, 4, 8, 12, 16] as t}<text x={fx(t)} y={H - 14} text-anchor="middle" class="rot">{t}</text>{/each}
      {#each [0, 0.5, 1] as t}<text x="32" y={fy(t) + 3} text-anchor="end" class="rot">{fmt(t, 1)}</text>{/each}
      <text x={(36 + W - 10) / 2} y={H - 2} text-anchor="middle" class="rot">pO₂ (kPa)</text>
      <text x={fx(1.2)} y={fy(0.93)} class="rot">Mb (tracejada)</text><text x={fx(9.5)} y={fy(0.3)} class="rot">Hb (cheia)</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      {#if modo === 'cooperatividade'}
        <strong>{palpite === certa ? 'Acertou. ' : 'Não era isso. '}A Hb entrega {fmt(e.entregue * 100, 0)} % do que carrega; a Mb, só {fmt(eMb * 100, 0)} %.</strong>
        <span>A Mb tem P50 = {fmt(MB.P50_kPa, 2)} kPa e n_H = 1: já está quase cheia nos tecidos, serve de reserva. A Hb tem n_H ≈ 3 e uma sigmoide: cai de {fmt(e.pulmoes * 100, 0)} % para {fmt(e.tecidos * 100, 0)} % neste intervalo (o livro cita 96 % e 64 %). P50 da Hb = {fmt(HB.P50_kPa, 1)} kPa é valor usual, ainda sem fonte do acervo.</span>
      {:else}
        <strong>{palpite === certa ? 'Acertou. ' : 'Não era isso. '}P50 da Hb = {fmt(p50, 2)} kPa; entrega de O₂ = {fmt(e.entregue * 100, 0)} %.</strong>
        <span>H⁺ (efeito Bohr, pelo par His146β–Asp94β) e BPG estabilizam o estado T: a curva vai para a direita e os tecidos recebem mais O₂. Os números do deslocamento são ilustrativos; o sentido é o do livro (Figs. 5-16 e 5-17).</span>
      {/if}
      <svg viewBox="0 0 400 34" width="100%" class="palco" role="group" aria-label="Recomeçar"><FichaSvg x={4} y={2} w={130} h={30} rotulo="prever de novo" onescolher={() => { palpite = null; pH = 7.4; bpg = 5; }} /></svg>
    </div>
  {/if}
</section>
