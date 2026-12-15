<script lang="ts">
  // ============================================================
  // GraficoTStudent.svelte — cena 4: o fator t do intervalo de confiança cai com os graus de liberdade e tende ao z.
  //
  // Pontos = Tab. 7.3 (Skoog, p. 150), níveis 90, 95 e 99%; as linhas horizontais são os z da Tab. 7.1 (p. 147), que são os limites
  // de t quando ν → ∞. ν = 1 fica de fora do desenho (t = 12,7 a 63,7 esmagaria o resto), mas continua na tabela do JSON.
  // Tocar num ponto mostra quanto o intervalo é mais largo que o de z. Gráfico: GraficoSVG (genérico). Props: descricao (obrigatório)
  // ============================================================
  import GraficoSVG from '../visuais/GraficoSVG.svelte';
  import { TABELAS, fmt, zCritico } from '../../lib/analitica-estatistica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const NIVEIS = [90, 95, 99] as const;
  const GLS = Object.keys(TABELAS.t.linhas).filter((k) => k !== 'inf' && k !== '1').map(Number);
  const col = (nivel: number) => (TABELAS.t.niveis as number[]).indexOf(nivel);
  const linhas = TABELAS.t.linhas as Record<string, number[]>;
  const series = NIVEIS.map((n) => ({
    id: `t${n}`,
    rotulo: `t a ${n}%`,
    ligar: true,
    pontos: GLS.map((gl) => ({ x: gl, y: linhas[String(gl)][col(n)], chave: `${gl}|${n}` })),
  }));
  let escolhido = $state<{ gl: number; nivel: number } | null>({ gl: 2, nivel: 95 });
  const t = $derived(escolhido ? linhas[String(escolhido.gl)][col(escolhido.nivel)] : 0);
  const z = $derived(escolhido ? zCritico(escolhido.nivel) : 0);
</script>

<div class="tt" data-area="quimiometria">
  <GraficoSVG
    {series}
    eixoX={{ rotulo: 'graus de liberdade ν', min: 1.5, max: 70, escala: 'log' }}
    eixoY={{ rotulo: 't crítico', min: 0, max: 10, casas: 0 }}
    linhasY={NIVEIS.map((n) => ({ valor: zCritico(n), rotulo: `z ${n}%` }))}
    rotulosNosPontos={false}
    altura={280}
    area="quimiometria"
    fonte="Skoog et al., 8ª ed., Tab. 7.3 (p. 150) e Tab. 7.1 (p. 147)"
    aoEscolherPonto={(_s, p) => {
      const [gl, nivel] = String(p.chave).split('|').map(Number);
      escolhido = { gl, nivel };
    }}
    {descricao}
  />
  <p class="leitura" aria-live="polite">
    {#if escolhido}
      ν = {escolhido.gl}, {escolhido.nivel}%: t = {fmt(t, 2)} contra z = {fmt(z, 2)}. O intervalo fica {fmt((t / z - 1) * 100, 0)}% mais largo que o de uma curva normal.
    {:else}
      Toque num ponto para comparar t com z.
    {/if}
  </p>
</div>

<style>
  .tt {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .leitura {
    margin: 0;
    min-height: 2.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto);
  }
</style>
