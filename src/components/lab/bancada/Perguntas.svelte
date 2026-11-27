<script lang="ts">
  // ============================================================
  // Perguntas.svelte — 5 perguntas do fim da bancada 1.
  // As 3 primeiras são conferidas com o ESTADO do experimento do
  // próprio aluno (a reta dele, a leitura dele); as 2 últimas são
  // conceituais, com explicação. Questões novas, escritas para o site.
  // ============================================================
  import type { Bancada } from '../../../lab/motor/bancada.svelte';
  import { erroSemBranco } from '../../../lab/modelos/instrumento';
  import dadosBancada from '../../../data/lab/co-acac3-bancada.json';

  let { b }: { b: Bancada } = $props();
  const num = (s: string) => Number(String(s).replace(',', '.'));
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',');
  const desvio = erroSemBranco(dadosBancada.espectrofotometro.perda_por_reflexao.fracao);

  let r1 = $state(''), r2 = $state(''), r3 = $state('');
  let ok = $state<(boolean | null)[]>([null, null, null, null, null]);
  let e4 = $state(''), e5 = $state('');

  function conferir(k: number) {
    if (k === 0 && b.reta) ok[0] = Math.abs(num(r1) - b.reta.inclinacao) <= 0.03 * b.reta.inclinacao;
    if (k === 1 && b.cAmostraMedida !== null) ok[1] = Math.abs(num(r2) - b.cAmostraMedida) <= 0.03 * b.cAmostraMedida;
    if (k === 2) ok[2] = Math.abs(num(r3) - desvio) <= 0.004;
    if (k === 3) ok[3] = e4 === 'b';
    if (k === 4) ok[4] = e5 === 'c';
  }
</script>

<ol class="perguntas">
  <li>
    <p>Pela <strong>sua</strong> curva, qual é a inclinação (L mol⁻¹)? Ela é ε·b; compare com ε ≈ 126 L mol⁻¹ cm⁻¹ (Barnum, 1961).</p>
    {#if b.reta}
      <input inputmode="decimal" bind:value={r1} aria-label="Inclinação da curva" />
      <button type="button" class="botao botao-secundario" onclick={() => conferir(0)}>Conferir</button>
    {:else}<p class="legenda">Meça ao menos 2 padrões primeiro.</p>{/if}
    {#if ok[0] !== null}<p class={ok[0] ? 'certo' : 'erro'} role="status">{ok[0] ? `Certo: ${fmt(b.reta!.inclinacao, 1)} L/mol.` : 'Use a inclinação mostrada abaixo do gráfico (a reta é A = a·c + b).'}</p>{/if}
  </li>
  <li>
    <p>Qual a concentração do produto pela curva (mmol/L)? Use c = (A − intercepto) / inclinação.</p>
    {#if b.cAmostraMedida !== null}
      <input inputmode="decimal" bind:value={r2} aria-label="Concentração do produto" />
      <button type="button" class="botao botao-secundario" onclick={() => conferir(1)}>Conferir</button>
    {:else}<p class="legenda">Meça o produto primeiro.</p>{/if}
    {#if ok[1] !== null}<p class={ok[1] ? 'certo' : 'erro'} role="status">{ok[1] ? `Certo: ${fmt(b.cAmostraMedida!, 2)} mmol/L.` : 'Lembre de converter mol/L em mmol/L (× 1000).'}</p>{/if}
  </li>
  <li>
    <p>Sem o branco, a cubeta perde ≈ 8,5% da luz por reflexão (Skoog, pp. 276–277). Quanto isso soma à absorbância? (A = −log T)</p>
    <input inputmode="decimal" bind:value={r3} aria-label="Desvio de absorbância sem o branco" />
    <button type="button" class="botao botao-secundario" onclick={() => conferir(2)}>Conferir</button>
    {#if ok[2] !== null}<p class={ok[2] ? 'certo' : 'erro'} role="status">{ok[2] ? `Certo: −log(1 − 0,085) ≈ ${fmt(desvio, 3)}. Por isso o 100% T se ajusta com a cubeta só com solvente.` : 'Calcule −log(0,915).'}</p>{/if}
  </li>
  <li>
    <fieldset>
      <legend>Por que medir em 595 nm?</legend>
      <label><input type="radio" bind:group={e4} value="a" /> Porque é onde o etanol absorve mais.</label>
      <label><input type="radio" bind:group={e4} value="b" /> Porque é o máximo da banda d–d: maior sensibilidade e menor efeito de um pequeno erro de λ.</label>
      <label><input type="radio" bind:group={e4} value="c" /> Porque a lei de Beer só vale no visível.</label>
    </fieldset>
    <button type="button" class="botao botao-secundario" onclick={() => conferir(3)}>Conferir</button>
    {#if ok[3] !== null}<p class={ok[3] ? 'certo' : 'erro'} role="status">{ok[3] ? 'Certo: no máximo, dA/dλ ≈ 0, e o erro de ±2,5 nm do seletor quase não muda a leitura.' : 'O branco já desconta o solvente; pense em onde a curva de ε é plana e mais alta.'}</p>{/if}
  </li>
  <li>
    <fieldset>
      <legend>Por que escolher padrões com A entre 0,1 e 1?</legend>
      <label><input type="radio" bind:group={e5} value="a" /> Porque acima de 1 a solução muda de cor.</label>
      <label><input type="radio" bind:group={e5} value="b" /> Porque o aparelho não lê abaixo de 0,1.</label>
      <label><input type="radio" bind:group={e5} value="c" /> Porque, com ruído fixo em T, o erro relativo em c é menor nessa faixa (Skoog, Eq. 13-13).</label>
    </fieldset>
    <button type="button" class="botao botao-secundario" onclick={() => conferir(4)}>Conferir</button>
    {#if ok[4] !== null}<p class={ok[4] ? 'certo' : 'erro'} role="status">{ok[4] ? 'Certo: s_c/c = 0,434·s_T/(T log T) é mínimo perto de T ≈ 0,37 (A ≈ 0,43).' : 'Pense no erro relativo quando quase toda a luz passa (T → 1) ou quase nada passa (T → 0).'}</p>{/if}
  </li>
</ol>

<style>
  .perguntas {
    display: grid;
    gap: var(--espaco-4);
    margin: 0;
    padding-left: var(--espaco-4);
  }
  li {
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
  }
  li p {
    margin: 0;
  }
  fieldset {
    border: 0;
    padding: 0;
    margin: 0;
    display: grid;
    gap: var(--espaco-1);
  }
  legend {
    margin-bottom: var(--espaco-1);
  }
  input:not([type='radio']) {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
  }
  .certo {
    color: var(--destaque-texto);
  }
  .erro {
    color: var(--erro);
  }
</style>
