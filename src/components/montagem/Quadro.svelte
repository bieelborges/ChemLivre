<script lang="ts">
  // Quadro.svelte — o "quadro ao lado" da montagem: mostra, a cada clique,
  // a contagem que o aluno está fazendo com as mãos na molécula.
  // Usado pelos dois protótipos (A e B).
  import type { Montagem } from '../../lib/montagem.svelte';

  let { m }: { m: Montagem } = $props();
  const livres = $derived(m.eletrons - m.emLigacoes - m.naoLigantes);
  // vírgula decimal e sinal de menos tipográfico (−), como pede o guia da marca
  const virgula = (x: number) => String(x).replace('.', ',').replace('-', '−');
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

    <!-- ETAPA 4: polaridade (o aluno prevê ANTES de ver as setas) -->
    <div class="polaridade" aria-live="polite">
      {#if !m.previsao}
        <p><strong>Agora preveja:</strong> o {m.formula} é polar ou apolar?</p>
        <div class="botoes">
          <button type="button" class="botao botao-principal" onclick={() => m.prever('polar')}>Polar</button>
          <button type="button" class="botao botao-secundario" onclick={() => m.prever('apolar')}>Apolar</button>
        </div>
      {:else}
        {@const acertou = (m.previsao === 'polar') === m.polar}
        {@const en = m.eletronegatividades}
        <p class={`msg ${acertou ? 'certo' : 'erro'}`}>
          <strong>{acertou ? 'Muito bem' : 'Atenção'}:</strong> o {m.formula} é <strong>{m.polar ? 'polar' : 'apolar'}</strong>.
        </p>
        <p>
          Cada ligação {m.ex.central}–{m.ex.ligante} é polar: χ({m.ex.ligante}) − χ({m.ex.central}) =
          <span class="mono">{virgula(en.ligante)} − {virgula(en.central)} = {virgula(m.deltaEN)}</span>, então o
          {m.deltaNegativo === 'ligante' ? m.ex.ligante : m.ex.central} fica com δ− e o
          {m.deltaNegativo === 'ligante' ? m.ex.central : m.ex.ligante} com δ+.
        </p>
        <p>
          {#if m.polar}
            Na geometria {geo.geometria}, os dipolos das ligações <strong>não se cancelam</strong>: sobra um momento de dipolo resultante.
          {:else}
            Na geometria {geo.geometria}, os dipolos das ligações são iguais e simétricos: <strong>se cancelam</strong>, e o momento de dipolo resultante é zero.
          {/if}
        </p>
        <p>
          <strong>Momento de dipolo medido:</strong>
          {#if m.dipoloMedido}
            <span class="mono">{virgula(m.dipoloMedido.valor)} D</span> <span class="legenda">({m.dipoloMedido.fonte})</span>
          {:else}
            não listado nas fontes (nulo por simetria).
          {/if}
        </p>
        <p class="legenda">
          Setas no desenho: um vetor por ligação, na <strong>convenção IUPAC</strong> (do δ− para o δ+). Muitos livros de
          Química Geral desenham o contrário (seta para o δ−). Os pares isolados também contribuem para o dipolo; por isso
          o valor vem da medida, não do desenho.
        </p>
      {/if}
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
  .polaridade {
    display: grid;
    gap: var(--espaco-2);
  }
  .polaridade p {
    margin: 0;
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
