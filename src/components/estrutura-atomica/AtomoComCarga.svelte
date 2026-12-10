<script lang="ts">
  // ============================================================
  // AtomoComCarga.svelte — o átomo como MODELO ESQUEMÁTICO: núcleo com Z prótons e os elétrons em camadas (n),
  // desenhadas como NUVENS de densidade com um anel pontilhado onde a densidade é maior (recomendação do curador de
  // figuras; decisão final do Gabriel). Cenas 1 ("o átomo e a carga que ele sente") e 2 (Z_ef = Z − σ) do módulo 1.
  //
  // O que a figura NÃO diz (e o aviso na tela repete): não é escala e não são órbitas. Os pontos dos elétrons estão
  // espalhados dentro da nuvem de propósito, para não parecerem planetas numa trilha (erro do modelo de Bohr).
  //
  // Modos:
  //   'carga'      núcleo + camadas; tocar numa camada (ou no núcleo) abre o cartão colado a ela (n, subníveis, elétrons).
  //   'blindagem'  escolhe-se UM elétron (o "estudado"); as nuvens que o blindam ficam cinzentas, tanto mais opacas quanto
  //                maior o fator de Slater (1,00 tapa tudo; 0,85; 0,35; quem está "à direita" na ordem de Slater não tapa nada);
  //                embaixo, a barra Z = σ + Z_ef. Valores: src/lib/estrutura-atomica-figuras.ts (blindagemPorSubnivel),
  //                que só lê o modelo de Slater (src/lib/estrutura-atomica.ts; Miessler, p. 30–33).
  //
  // Props:
  //   Z            ($bindable) número atômico ao abrir (padrão 8, o oxigênio do Exemplo 2.3 do Miessler)
  //   alvo         ($bindable) subnível do elétron estudado, ex.: '2p' (padrão: o mais externo)
  //   modo         'carga' | 'blindagem' (padrão 'carga')
  //   destaque     'Z' | 'sigma' | 'zef' | null: o que a FormulaViva ligada pediu para realçar
  //   zMax         maior Z escolhível (padrão 36, onde a figura cabe com 4 camadas)
  //   escolherElemento  mostra os botões − e + (padrão true)
  //   descricao    (obrigatório) frase para leitor de tela
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { alvoMaisExterno, formatar, nomeSubnivel, porZ, subniveis, type Letra } from '../../lib/estrutura-atomica';
  import { blindagemPorSubnivel, camadas } from '../../lib/estrutura-atomica-figuras';

  interface Props {
    Z?: number;
    alvo?: string;
    modo?: 'carga' | 'blindagem';
    destaque?: 'Z' | 'sigma' | 'zef' | null;
    zMax?: number;
    escolherElemento?: boolean;
    descricao: string;
  }
  let { Z = $bindable(8), alvo = $bindable(''), modo = 'carga', destaque = null, zMax = 36, escolherElemento = true, descricao }: Props = $props();
  const uid = $props.id();

  const el = $derived(porZ(Z)!);
  const subs = $derived(subniveis(el.configuracao));
  const lista = $derived(camadas(Z));
  // o elétron estudado: o pedido (se existir neste elemento) ou o mais externo
  const alvoValido = $derived(subs.some((s) => nomeSubnivel(s) === alvo) ? alvo : nomeSubnivel(alvoMaisExterno(subs)));
  const alvoObj = $derived({ n: Number(alvoValido[0]), l: alvoValido[1] as Letra });
  const b = $derived(blindagemPorSubnivel(Z, alvoObj));
  const fatorDe = (nome: string) => b.partes.find((p) => p.nome === nome)?.fator ?? 0;

  function trocarZ(passo: number) {
    Z = Math.min(zMax, Math.max(1, Z + passo));
    alvo = ''; // o novo elemento começa pelo elétron mais externo
  }

  // ---------- geometria (esquemática) ----------
  const RAIO_CAMADA = [0, 44, 78, 111, 143]; // por n: posições fixas, NÃO em escala
  const raioNucleo = $derived(7 + 2.4 * Math.cbrt(Z));
  // dentro da camada, cada subnível um pouco mais para fora (s, p, d): só para os pontos não se sobreporem
  const desvio: Record<Letra, number> = { s: -6, p: 0, d: 6, f: 7 };
  // Todo ponto fica DENTRO da faixa da camada (meia largura = 14): |desvio| + |vaivém| + raio do ponto ≤ 14

  /** Posições dos elétrons: espalhados pela nuvem com o "ângulo de ouro" e um vaivém fixo (sem sorteio, igual no servidor e no navegador). */
  function pontosDe(n: number, l: Letra, quantos: number, inicio: number) {
    const ouro = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: quantos }, (_, k) => {
      const t = inicio + k;
      const ang = t * ouro + n * 0.9;
      const vaivem = Math.sin(t * 12.9898 + n * 78.233) * 3; // ±3 px em volta do anel
      const r = RAIO_CAMADA[n] + desvio[l] + vaivem;
      return { x: r * Math.cos(ang), y: r * Math.sin(ang) };
    });
  }
  const eletrons = $derived.by(() => {
    const todos: { x: number; y: number; sub: string; fator: number; alvo: boolean }[] = [];
    for (const c of lista) {
      let inicio = 0;
      for (const s of c.subniveis) {
        const nome = nomeSubnivel(s);
        pontosDe(s.n, s.l, s.eletrons, inicio).forEach((p, k) =>
          todos.push({ ...p, sub: nome, fator: fatorDe(nome), alvo: modo === 'blindagem' && nome === alvoValido && k === s.eletrons - 1 }),
        );
        inicio += s.eletrons;
      }
    }
    return todos;
  });
  /** Maior fator de blindagem entre os subníveis de uma camada (para realçar a camada quando o aluno toca em σ). */
  const cortina = (n: number) => Math.max(0, ...lista.find((c) => c.n === n)!.subniveis.map((s) => fatorDe(nomeSubnivel(s))));
  /** Opacidade da cortina de UM subnível (revisão, achado 13): sombreia-se por subnível, não por camada, porque na mesma
   *  camada os fatores podem ser diferentes (Ni 3d: os 3s e 3p tapam 1,00 e os outros 3d, 0,35; Miessler, p. 32).
   *  O subnível do próprio alvo também entra: os OUTROS elétrons dele blindam 0,35. */
  const opacidade = (fator: number) => (fator > 0 ? 0.15 + 0.55 * fator : 0);

  // ---------- cartão ----------
  let cartao: CartaoItem | undefined = $state();
  let noCartao = $state<{ tipo: 'nucleo' } | { tipo: 'camada'; n: number } | null>(null);
  function abrir(alvoCartao: typeof noCartao, ev: Event) {
    noCartao = alvoCartao;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
  const tecla = (ev: KeyboardEvent, a: typeof noCartao) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(a, ev);
    }
  };
  function estudar(nome: string) {
    alvo = nome;
    cartao?.fechar();
  }

  const escalaBarra = $derived(Math.max(Z, 1));
  const sobrescrito = (k: number) => String(k).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
</script>

<figure class="atomo" class:blindagem={modo === 'blindagem'} data-area="estrutura" aria-describedby={`${uid}-aviso`}>
  {#if escolherElemento}
    <div class="escolha" role="group" aria-label="Escolher o elemento">
      <button type="button" class="botao botao-secundario passo" aria-label="Elemento anterior (Z − 1)" disabled={Z <= 1} onclick={() => trocarZ(-1)}>−</button>
      <span class="elemento" aria-live="polite"><strong>{el.nome}</strong> <span class="mono">Z = {Z}</span></span>
      <button type="button" class="botao botao-secundario passo" aria-label="Próximo elemento (Z + 1)" disabled={Z >= zMax} onclick={() => trocarZ(1)}>+</button>
    </div>
  {/if}

  <svg viewBox="-160 -160 320 320" class="desenho" role="group" aria-label={`${descricao} ${el.nome}: ${Z} prótons no núcleo e ${Z} elétrons em ${lista.length} camada${lista.length > 1 ? 's' : ''} (${lista.map((c) => `n = ${c.n}: ${c.eletrons}`).join('; ')}).${modo === 'blindagem' ? ` Elétron estudado: ${alvoValido}; blindagem σ = ${formatar(b.sigma, 2)}; Z efetiva = ${formatar(b.zef, 2)}.` : ''}`}>
    <!-- nuvens (uma por camada) -->
    {#each lista as c (c.n)}
      {@const fator = modo === 'blindagem' ? cortina(c.n) : 0}
      <g
        class="camada"
        class:tapa={modo === 'blindagem' && fator > 0}
        class:realce={destaque === 'sigma' && fator > 0}
        role="button"
        tabindex="0"
        aria-label={`Camada n = ${c.n}: ${c.subniveis.map((s) => `${nomeSubnivel(s)}${sobrescrito(s.eletrons)}`).join(' ')}. Enter abre os detalhes.`}
        onclick={(ev) => abrir({ tipo: 'camada', n: c.n }, ev)}
        onkeydown={(ev) => tecla(ev, { tipo: 'camada', n: c.n })}
      >
        <circle r={RAIO_CAMADA[c.n]} class="nuvem" />
        {#if modo === 'blindagem'}
          <!-- uma faixa por subnível (s por dentro, depois p, depois d), cada uma tão cinzenta quanto o seu fator -->
          {#each c.subniveis as s, i}
            {@const largura = 28 / c.subniveis.length}
            <circle r={RAIO_CAMADA[c.n] - 14 + largura * (i + 0.5)} class="cortina" style={`--cortina: ${opacidade(fatorDe(nomeSubnivel(s)))}; stroke-width: ${largura}px`} />
          {/each}
        {/if}
        <circle r={RAIO_CAMADA[c.n]} class="anel" />
        <circle r={RAIO_CAMADA[c.n]} class="alvo-toque" />
        <text x="0" y={-RAIO_CAMADA[c.n] - 16} class="rotulo-camada" text-anchor="middle">n = {c.n}</text>
      </g>
    {/each}

    <!-- elétrons -->
    {#each eletrons as e, k (k)}
      <circle
        cx={e.x}
        cy={e.y}
        r={e.alvo ? 5 : 3}
        class="eletron"
        class:estudado={e.alvo}
        class:blinda={modo === 'blindagem' && !e.alvo && e.fator > 0}
        class:realce-zef={destaque === 'zef' && e.alvo}
        aria-hidden="true"
      />
    {/each}
    {#each eletrons.filter((e) => e.alvo) as e}
      <text x={e.x} y={e.y - 10} class="rotulo-alvo" text-anchor="middle" aria-hidden="true">e⁻ {alvoValido}</text>
    {/each}

    <!-- núcleo -->
    <g
      class="nucleo"
      class:realce={destaque === 'Z'}
      role="button"
      tabindex="0"
      aria-label={`Núcleo: ${Z} prótons, carga +${Z}. Enter abre os detalhes.`}
      onclick={(ev) => abrir({ tipo: 'nucleo' }, ev)}
      onkeydown={(ev) => tecla(ev, { tipo: 'nucleo' })}
    >
      <circle r={raioNucleo} class="disco" />
      <text y="1" text-anchor="middle" dominant-baseline="middle" class="carga">{Z}+</text>
    </g>
  </svg>

  {#if modo === 'blindagem'}
    <!-- barra: o comprimento todo é Z; as partes cinzentas são a blindagem de cada subnível; o resto, a Z_ef -->
    <div class="barra-z" class:realce-z={destaque === 'Z'}>
      <div class="barra" role="img" aria-label={`Barra de comprimento Z = ${Z}: blindagem σ = ${formatar(b.sigma, 2)} e Z efetiva = ${formatar(b.zef, 2)}.`}>
        {#each b.partes.filter((p) => p.total > 0) as p (p.nome)}
          <span
            class="parte sigma"
            class:realce={destaque === 'sigma'}
            style={`width: ${(p.total / escalaBarra) * 100}%; --cortina: ${opacidade(p.fator)}`}
            title={`${p.nome}: ${p.eletrons} × ${formatar(p.fator, 2)} = ${formatar(p.total, 2)}`}
          ></span>
        {/each}
        <span class="parte zef" class:realce={destaque === 'zef'} style={`width: ${(b.zef / escalaBarra) * 100}%`}></span>
      </div>
      <div class="numeros-barra mono" aria-hidden="true">
        <span>σ = {formatar(b.sigma, 2)}</span>
        <span class="zef-num">Z<sub>ef</sub> = {formatar(b.zef, 2)}</span>
        <span>Z = {Z}</span>
      </div>
    </div>
  {/if}

  <p id={`${uid}-aviso`} class="legenda aviso-modelo">
    <strong>Modelo esquemático</strong>, fora de escala. Cada faixa é uma camada; os pontos só contam elétrons, não são posições.{modo === 'blindagem' ? ' Mais cinza = mais blindagem.' : ''}
  </p>
</figure>

<CartaoItem bind:this={cartao} rotulo={noCartao?.tipo === 'nucleo' ? 'Núcleo' : noCartao ? `Camada n = ${noCartao.n}` : 'Detalhes'} titulo={noCartao?.tipo === 'nucleo' ? `Núcleo do ${el.nome.toLowerCase()}` : noCartao ? `Camada n = ${noCartao.n}` : undefined}>
  {#if noCartao?.tipo === 'nucleo'}
    <p>{Z} prótons: carga <span class="mono">+{Z}</span> (é o Z). Os nêutrons, cujo número varia de um isótopo para outro, não mudam a carga.</p>
    {#if modo === 'blindagem'}<p>O elétron {alvoValido} não sente os {Z} inteiros: sente <span class="mono">Z<sub>ef</sub> = {formatar(b.zef, 2)}</span>.</p>{/if}
  {:else if noCartao}
    {@const c = lista.find((x) => x.n === noCartao.n)}
    {#if c}
      <ul class="subs">
        {#each c.subniveis as s}
          {@const nome = nomeSubnivel(s)}
          {@const p = b.partes.find((x) => x.nome === nome)}
          <li>
            <span class="mono"><strong>{nome}{sobrescrito(s.eletrons)}</strong> (n = {s.n}, ℓ = {['s', 'p', 'd', 'f'].indexOf(s.l)})</span>
            {#if modo === 'blindagem' && p}
              <span class="mono">blinda o {alvoValido}: {p.eletrons} × {formatar(p.fator, 2)} = {formatar(p.total, 2)}</span>
              {#if nome !== alvoValido}
                <button type="button" class="botao botao-secundario pequeno" onclick={() => estudar(nome)}>Estudar um elétron {nome}</button>
              {/if}
            {/if}
          </li>
        {/each}
      </ul>
      <p class="legenda">Os pontos só contam os elétrons: cada um fica em algum lugar da faixa da camada, sem posição nem trajetória definidas.</p>
      {#if modo === 'blindagem'}<p class="legenda">Fatores de Slater: Miessler, 5ª ed., p. 30–32.</p>{/if}
    {/if}
  {/if}
</CartaoItem>

<style>
  .atomo {
    display: grid;
    justify-items: center;
    gap: var(--espaco-2);
    margin: 0;
    min-width: 0;
  }
  .escolha {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  .passo {
    min-width: var(--altura-toque);
    padding: 0;
    font-size: var(--tamanho-h3);
  }
  .elemento {
    width: 10rem; /* largura fixa: os botões − e + não andam conforme o nome do elemento */
    text-align: center;
  }
  .desenho {
    width: min(100%, 300px); /* menor: a figura não precisa ocupar a coluna inteira */
    height: auto;
    overflow: visible;
  }
  .nuvem {
    fill: none;
    stroke: var(--area);
    stroke-width: 28;
    stroke-opacity: 0.16; /* traço chapado: a faixa onde a camada fica; sem desfoque nem brilho */
  }
  .cortina {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 28;
    stroke-opacity: var(--cortina);
  }
  .anel {
    fill: none;
    stroke: var(--area);
    stroke-width: 1.2;
    stroke-dasharray: 2 4;
  }
  .alvo-toque {
    fill: none;
    stroke: transparent;
    stroke-width: 28;
    cursor: pointer;
  }
  .camada {
    outline: none;
  }
  .camada:focus-visible .anel,
  .camada:hover .anel {
    stroke: var(--area);
    stroke-width: 2.4;
    stroke-dasharray: none;
  }
  .camada.realce .cortina {
    stroke: var(--aviso);
  }
  .rotulo-camada {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 10px;
  }
  .eletron {
    fill: var(--texto);
    fill-opacity: 0.75;
  }
  .eletron.blinda {
    fill: var(--texto-secundario);
  }
  .eletron.estudado {
    fill: var(--area);
    fill-opacity: 1;
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .eletron.realce-zef {
    stroke: var(--aviso);
    stroke-width: 3;
  }
  .rotulo-alvo {
    fill: var(--area);
    font-family: var(--fonte-mono);
    font-size: 11px;
    font-weight: 700;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 3px;
  }
  .nucleo {
    cursor: pointer;
    outline: none;
  }
  .disco {
    fill: var(--texto);
  }
  .nucleo.realce .disco,
  .nucleo:focus-visible .disco {
    stroke: var(--aviso);
    stroke-width: 4;
  }
  .carga {
    fill: var(--superficie);
    font-family: var(--fonte-mono);
    font-size: 10px;
    font-weight: 700;
  }
  .barra-z {
    width: min(100%, 420px);
    display: grid;
    gap: var(--espaco-1);
  }
  .barra {
    display: flex;
    height: var(--espaco-5);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    overflow: hidden;
    background: var(--superficie);
  }
  .realce-z .barra {
    outline: 3px solid var(--aviso);
    outline-offset: 2px;
  }
  .parte {
    height: 100%;
  }
  .parte + .parte {
    border-left: var(--borda-fina) solid var(--superficie);
  }
  .parte.sigma {
    background: color-mix(in srgb, var(--texto-secundario) calc(var(--cortina) * 100%), var(--superficie));
  }
  .parte.zef {
    background: var(--area);
  }
  .parte.realce {
    box-shadow: inset 0 0 0 3px var(--aviso);
  }
  .numeros-barra {
    display: flex;
    justify-content: space-between;
    gap: var(--espaco-2);
    font-size: var(--tamanho-rotulo);
  }
  .zef-num {
    color: var(--area);
    font-weight: 700;
  }
  .aviso-modelo {
    max-width: 36rem;
    margin: 0;
  }
  .subs {
    display: grid;
    gap: var(--espaco-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .subs li {
    display: grid;
    gap: 2px;
    justify-items: start;
  }
  .pequeno {
    min-height: 36px;
    font-size: var(--tamanho-rotulo);
  }
</style>
