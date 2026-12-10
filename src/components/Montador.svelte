<script lang="ts">
  // ============================================================
  // Montador.svelte — recurso âncora do módulo 2 (VSEPR).
  // Etapa 1: camada de valência do átomo central (Pauli e Hund).
  // Etapas 2 e 3: o aluno MONTA a molécula (3D com Threlte; versão leve
  // em 2D) e organiza pela repulsão; um quadro ao lado faz a contagem.
  // Nenhum número é inventado: tudo vem dos arquivos de src/data/.
  // ============================================================
  import atomos from '../data/atomos-valencia.json';
  import dados from '../data/montador.json';
  import Montagem2D from './montagem/Montagem2D.svelte';
  import { Montagem } from '../lib/montagem.svelte';

  type Spin = 0 | 1 | -1; // 0 = vazio, 1 = ↑, -1 = ↓
  type Caixa = [Spin, Spin];
  type Simbolo = keyof typeof atomos.elementos;
  type Msg = { tipo: 'erro' | 'aviso' | 'certo'; texto: string };

  const exercicios = dados.exercicios;
  let indice = $state(5); // começa no SF4
  const ex = $derived(exercicios[indice]);
  const central = $derived(atomos.elementos[ex.central as Simbolo]);
  const V = $derived(central.eletrons_valencia);

  // ---------- utilidades de texto ----------
  const sobrescrito = (k: number) => String(k).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
  const subscrito = (f: string) => f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
  const virgula = (x: number) => String(x).replace('.', ',');
  // singular ou plural: plural(1, 'par isolado', 'pares isolados') -> "1 par isolado"
  const plural = (k: number, um: string, varios: string) => `${k} ${k === 1 ? um : varios}`;

  // ---------- ETAPA 1: orbitais ----------
  let s = $state<Caixa>([0, 0]);
  let p = $state<Caixa[]>([[0, 0], [0, 0], [0, 0]]);
  let msgs1 = $state<Msg[]>([]);
  let etapa1Certa = $state(false);
  let dicaVista = $state(false);
  const temP = $derived(central.n > 1); // a camada n = 1 não tem orbitais p

  function trocarExercicio(i: number) {
    indice = i;
    s = [0, 0];
    p = [[0, 0], [0, 0], [0, 0]];
    msgs1 = [];
    etapa1Certa = false;
    dicaVista = false;
    montagem = new Montagem(exercicios[i]);
  }

  // Cada clique troca a vaga: vazia → ↑ → ↓ → vazia.
  const proximo = (v: Spin): Spin => (v === 0 ? 1 : v === 1 ? -1 : 0);
  function clicarS(k: 0 | 1) {
    s[k] = proximo(s[k]);
    etapa1Certa = false;
    msgs1 = regras();
  }
  function clicarP(i: number, k: 0 | 1) {
    p[i][k] = proximo(p[i][k]);
    etapa1Certa = false;
    msgs1 = regras();
  }
  const conta = (c: Caixa) => c.filter((v) => v !== 0).length;
  const nS = $derived(conta(s));
  const nP = $derived(p.reduce((t, c) => t + conta(c), 0));
  const seta = (v: Spin) => (v === 1 ? '↑' : v === -1 ? '↓' : '');
  const nomeVaga = (v: Spin) => (v === 1 ? 'elétron com spin para cima' : v === -1 ? 'elétron com spin para baixo' : 'vazia');

  // Regras verificadas a cada clique (validação ao vivo).
  function regras(): Msg[] {
    const m: Msg[] = [];
    const caixas = [s, ...(temP ? p : [])];
    if (caixas.some((c) => c[0] !== 0 && c[0] === c[1])) {
      m.push({ tipo: 'erro', texto: 'Princípio de exclusão de Pauli: dois elétrons no mesmo orbital precisam ter spins opostos (↑↓).' });
    }
    if (temP && nP > 0 && nS < 2) {
      m.push({ tipo: 'aviso', texto: `Preencha primeiro o orbital de menor energia (${central.n}s) antes do ${central.n}p.` });
    }
    if (temP) {
      const cheias = p.filter((c) => conta(c) === 2).length;
      const vazias = p.filter((c) => conta(c) === 0).length;
      if (cheias > 0 && vazias > 0) {
        m.push({ tipo: 'aviso', texto: 'Regra de Hund: ocupe todos os orbitais p com um elétron antes de emparelhar.' });
      }
      const sozinhos = p.filter((c) => conta(c) === 1).map((c) => (c[0] || c[1]) as Spin);
      if (new Set(sozinhos).size > 1) {
        m.push({ tipo: 'aviso', texto: 'Regra de Hund: os elétrons desemparelhados do mesmo subnível ficam com spins paralelos (todos ↑).' });
      }
    }
    return m;
  }

  function verificar1() {
    const m = regras();
    const total = nS + nP;
    if (total !== V) {
      m.unshift({
        tipo: 'erro',
        texto: `Você colocou ${total} elétron(s). Confira quantos elétrons o ${ex.central} tem na camada de valência (${central.n}s e ${central.n}p): eles dependem do grupo do elemento.`,
      });
    }
    etapa1Certa = m.length === 0;
    msgs1 = etapa1Certa
      ? [{ tipo: 'certo', texto: `Certo! ${ex.central}: ${configuracao()} · ${V} elétrons de valência.` }]
      : m;
  }

  function configuracao() {
    const cerne = central.cerne ? central.cerne + ' ' : '';
    const pTxt = central.np > 0 ? ` ${central.n}p${sobrescrito(central.np)}` : '';
    return `${cerne}${central.n}s${sobrescrito(central.ns)}${pTxt}`;
  }

  // ---------- ETAPAS 2 e 3: montagem visual (Threlte 3D ou versão leve 2D) ----------
  // A montagem guarda o estado; os desenhos (3D e 2D) só leem e mostram.
  let montagem = $state<Montagem>(new Montagem(exercicios[5]));
  let versaoLeve = $state(false);
  // O 3D (Three.js, ~800 KB) só é baixado quando o aluno chega à montagem.
  let carregar3D = $state<Promise<typeof import('./montagem/Montagem3D.svelte')> | null>(null);
  $effect(() => {
    if (etapa1Certa && !versaoLeve && !carregar3D) carregar3D = import('./montagem/Montagem3D.svelte');
  });
</script>

<section class="montador cartao" aria-labelledby="titulo-montador">
  <header class="topo">
    <h3 id="titulo-montador">Montador de geometria</h3>
    <label class="rotulo escolha">
      Molécula
      <select value={indice} onchange={(e) => trocarExercicio(Number((e.currentTarget as HTMLSelectElement).value))}>
        {#each exercicios as e, i}<option value={i}>{subscrito(e.formula)}</option>{/each}
      </select>
    </label>
  </header>

  <!-- ETAPA 1 -->
  <div class="etapa" aria-labelledby="t-etapa1">
    <h4 id="t-etapa1" class="rotulo">Etapa 1 · Camada de valência do átomo central</h4>
    <p>
      Átomo central: <strong>{ex.central}</strong> (Z = {central.Z}){#if central.cerne}, cerne {central.cerne}{/if}.
      Clique nas vagas para colocar os elétrons: vazia → ↑ → ↓.
    </p>

    <div class="diagrama" role="group" aria-label="Diagrama de energia dos orbitais de valência">
      {#if temP}
        <div class="nivel">
          <span class="mono nome">{central.n}p</span>
          <div class="caixas">
            {#each p as caixa, i}
              <div class="caixa">
                {#each [0, 1] as k}
                  <button
                    type="button"
                    class="vaga"
                    onclick={() => clicarP(i, k as 0 | 1)}
                    aria-label={`${central.n}p, orbital ${i + 1}, vaga ${k + 1}: ${nomeVaga(caixa[k])}`}
                  >{seta(caixa[k])}</button>
                {/each}
              </div>
            {/each}
          </div>
        </div>
      {/if}
      <div class="nivel">
        <span class="mono nome">{central.n}s</span>
        <div class="caixas">
          <div class="caixa">
            {#each [0, 1] as k}
              <button
                type="button"
                class="vaga"
                onclick={() => clicarS(k as 0 | 1)}
                aria-label={`${central.n}s, vaga ${k + 1}: ${nomeVaga(s[k])}`}
              >{seta(s[k])}</button>
            {/each}
          </div>
        </div>
      </div>
      <p class="legenda eixo">↑ energia</p>
    </div>

    <!-- Só um botão principal por tela: os botões somem quando a etapa é aceita. -->
    {#if !etapa1Certa}
      <div class="acoes">
        <button type="button" class="botao botao-principal" onclick={verificar1}>Verificar</button>
        <button type="button" class="botao botao-secundario" onclick={() => (dicaVista = true)}>Pedir uma dica</button>
      </div>
    {/if}
    {#if dicaVista}
      <p class="legenda" role="status">Dica: o {ex.central} tem {V} elétrons na camada de valência.</p>
    {/if}
    <ul class="mensagens" aria-live="polite">
      {#each msgs1 as m}<li class={`msg ${m.tipo}`}><strong>{m.tipo === 'erro' ? 'Erro' : m.tipo === 'aviso' ? 'Atenção' : 'Muito bem'}:</strong> {m.texto}</li>{/each}
    </ul>
  </div>

  <!-- ETAPAS 2 e 3: montagem -->
  {#if etapa1Certa}
    <div class="etapa" aria-labelledby="t-montagem">
      <div class="cabeca-etapa">
        <h4 id="t-montagem" class="rotulo">Etapas 2 e 3 · Monte o {subscrito(ex.formula)} ao redor do {ex.central}</h4>
        <button type="button" class="botao botao-secundario" onclick={() => (versaoLeve = !versaoLeve)}>
          {versaoLeve ? 'Voltar ao 3D' : 'Versão leve (2D)'}
        </button>
      </div>
      {#if versaoLeve}
        <Montagem2D m={montagem} />
      {:else if carregar3D}
        {#await carregar3D}
          <p class="legenda" role="status">Carregando o 3D…</p>
        {:then mod}
          <mod.default m={montagem} />
        {:catch}
          <p class="legenda" role="status">O 3D não carregou neste aparelho. Use a versão leve:</p>
          <Montagem2D m={montagem} />
        {/await}
      {/if}
    </div>
  {/if}
</section>

<style>
  .montador {
    display: grid;
    gap: var(--espaco-4);
    min-width: 0; /* filho de grid não alarga a página: quebra linha em vez de vazar (celular de 390 px) */
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-3);
  }
  h4 {
    margin: 0;
    color: var(--destaque-texto);
  }
  .escolha {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  select,
  input {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
  }
  .etapa {
    display: grid;
    gap: var(--espaco-3);
    padding-top: var(--espaco-4);
    border-top: var(--borda-fina) solid var(--borda);
  }
  .diagrama {
    display: grid;
    gap: var(--espaco-3);
    justify-items: start;
  }
  .nivel {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-3);
  }
  .nome {
    min-width: var(--espaco-5);
  }
  .caixas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .caixa {
    display: flex;
    border: var(--contorno-foco) solid var(--texto);
    border-radius: var(--raio-sm);
    overflow: hidden;
  }
  .vaga {
    width: var(--altura-toque);
    height: var(--altura-toque);
    border: 0;
    background: var(--superficie);
    color: var(--texto);
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-h3);
    cursor: pointer;
  }
  .vaga + .vaga {
    border-left: var(--borda-fina) solid var(--borda);
  }
  .vaga:focus-visible {
    outline-offset: calc(-1 * var(--contorno-foco));
  }
  .eixo {
    margin: 0;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .mensagens {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-2);
  }
  .cabeca-etapa {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .msg {
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
  }
  .msg.erro {
    background: var(--erro-suave);
    color: var(--erro);
  }
  .msg.aviso {
    background: var(--aviso-suave);
    color: var(--aviso);
  }
  /* acerto usa o par de destaque (cores de área são só para as áreas) */
  .msg.certo {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
</style>
