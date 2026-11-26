<script lang="ts">
  // Quadro.svelte — o "quadro ao lado" da montagem: mostra, a cada clique,
  // a contagem que o aluno está fazendo com as mãos na molécula.
  // Usado pelos dois protótipos (A e B).
  import type { Montagem } from '../../lib/montagem.svelte';

  let { m }: { m: Montagem } = $props();
  const livres = $derived(m.eletrons - m.emLigacoes - m.naoLigantes);
  const virgula = (x: number) => String(x).replace('.', ',');
  const geo = $derived(m.arranjo);
  // Frase sobre o desvio dos ângulos reais em relação aos ideais.
  // Compara os ângulos reais com os ideais antes de escolher o texto:
  // no XeF2 e no XeF4 os pares isolados são simétricos e os ângulos ficam ideais.
  const iguaisAosIdeais = $derived(
    !!m.angulosReais && !!geo && m.angulosReais.every((a) => geo.angulos_ideais.some((i) => Math.abs(i - a.valor) < 1)),
  );
  const desvio = $derived(
    m.isolados.length === 0
      ? 'Sem pares isolados, os ângulos reais ficam muito próximos dos ideais.'
      : iguaisAosIdeais
        ? 'Os pares isolados ficam em posições simétricas (opostas): as repulsões se equilibram e os ângulos reais são os ideais.'
        : m.isolados.length === 1
          ? 'O par isolado ocupa mais espaço que um par ligante e repele mais: as ligações se fecham e os ângulos reais ficam menores que os ideais.'
          : 'Os pares isolados ocupam mais espaço que os pares ligantes e repelem mais: as ligações se fecham e os ângulos reais ficam menores que os ideais.',
  );
</script>

<aside class="quadro" aria-label="Contagem da montagem">
  <div class="botoes">
    <button type="button" class="botao botao-secundario" onclick={() => m.adicionarEletron()}>+ elétron do {m.ex.central}</button>
    <button type="button" class="botao botao-secundario" onclick={() => m.adicionarLigante()}>+ {m.ex.ligante}</button>
    <button type="button" class="botao botao-secundario" onclick={() => m.recomecar()}>Recomeçar</button>
  </div>

  <dl class="linhas" aria-live="polite">
    <dt>Elétrons de valência do {m.ex.central}</dt>
    <dd class="mono">{m.eletrons}/{m.V}</dd>
    <dt class="sub">em ligações</dt>
    <dd class="mono">{m.emLigacoes}</dd>
    <dt class="sub">não ligantes (pares isolados)</dt>
    <dd class="mono">{m.naoLigantes}</dd>
    <dt class="sub">ainda livres</dt>
    <dd class="mono">{livres}</dd>
    <dt>{m.ex.ligante} no lugar</dt>
    <dd class="mono">{m.ligantes}/{m.ex.n}</dd>
    <dt class="sub">elétrons trazidos para as ligações</dt>
    <dd class="mono">{m.ligacoes.length}</dd>
    <dt class="total">Ao redor do {m.ex.central}</dt>
    <dd class="mono total">{m.aoRedor} e⁻ = {m.aoRedor / 2} pares</dd>
    <dt class="total">Fórmula</dt>
    <dd class="mono total">{m.axe}</dd>
  </dl>

  {#if m.completo && !m.organizado}
    <button type="button" class="botao botao-principal" onclick={() => m.organizar()}>Organizar pela repulsão</button>
  {/if}

  {#if m.organizado && geo}
    <div class="resultado" aria-live="polite">
      <p><strong>Geometria molecular:</strong> {geo.geometria}</p>
      <p><strong>Arranjo dos pares:</strong> {geo.arranjo} ({m.axe})</p>
      <p><strong>Ângulos ideais:</strong> <span class="mono">{geo.angulos_ideais.map((a) => virgula(a) + '°').join(' · ')}</span></p>
      {#if m.angulosReais}
        <p>
          <strong>Ângulos reais:</strong>
          <span class="mono">{m.angulosReais.map((a) => `${a.nome} ${virgula(Number(a.valor.toFixed(1)))}°`).join(' · ')}</span>
          <span class="legenda"> ({m.fonteAngulos})</span>
        </p>
      {:else}
        <p class="legenda">Ângulos reais desta molécula: sem dado na fonte (a buscar).</p>
      {/if}
      <p class="legenda">{desvio}</p>
    </div>
  {:else if m.mensagem}
    <p class={`msg ${m.mensagem.tipo}`} role="status">
      <strong>{m.mensagem.tipo === 'erro' ? 'Atenção' : 'Muito bem'}:</strong> {m.mensagem.texto}
    </p>
  {:else if !m.completo}
    <p class="legenda">
      Coloque os elétrons do {m.ex.central} e os {m.ex.ligante}. Para ligar, clique num elétron do {m.ex.central} e no
      elétron destacado de um {m.ex.ligante}. Para um par isolado, clique em dois elétrons livres do {m.ex.central}.
    </p>
  {/if}
</aside>

<style>
  .quadro {
    display: grid;
    gap: var(--espaco-3);
    align-content: start;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .linhas {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--espaco-1) var(--espaco-3);
    margin: 0;
  }
  dt {
    color: var(--texto);
  }
  dt.sub {
    padding-left: var(--espaco-3);
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  dd {
    margin: 0;
    text-align: right;
  }
  .total {
    padding-top: var(--espaco-2);
    border-top: var(--borda-fina) solid var(--borda);
    font-weight: 600;
    color: var(--texto);
  }
  .resultado {
    display: grid;
    gap: var(--espaco-1);
    padding: var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--destaque-suave);
    color: var(--texto);
  }
  .resultado p {
    margin: 0;
  }
  .msg {
    margin: 0;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
  }
  .msg.erro {
    background: var(--aviso-suave);
    color: var(--aviso);
  }
  .msg.certo {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
</style>
