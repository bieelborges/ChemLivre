<script lang="ts">
  // ============================================================
  // Bancada3DCinetica.svelte — a bancada 3D da fosfatase alcalina.
  // Liga o MOTOR (src/lab/motor/cinetica-enzimatica.svelte.ts) à CENA (src/lab/cena/cenaCinetica.ts).
  // Gestos centrais: girar a micropipeta, soltar a enzima numa cubeta e arrastar os marcadores dos gráficos.
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/cinetica-enzimatica.json';
  import { criarCenaCinetica, type CenaCinetica, type CubetaVis, type EstadoCena } from '../../../lab/cena/cenaCinetica';
  import { SIM, TRATAMENTOS, type BancadaCinetica, type Serie } from '../../../lab/motor/cinetica-enzimatica.svelte';
  import { corAmarela, naCubeta } from '../../../lab/modelos/cinetica-enzimatica';
  import { corDoComprimentoDeOnda } from '../../../lab/modelos/cor';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import GraficoCinetica from './GraficoCinetica.svelte';
  import GradeCubetas from './GradeCubetas.svelte';
  import LupaCinetica from './LupaCinetica.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaCinetica; aoQuadro: (alvo: string) => void } = $props();

  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number[]> = { 'frasco-tampao': [0], 'frasco-pnpp': [1, 3], 'frasco-fosfato': [2] };

  let palco: HTMLDivElement;
  let cena = $state<CenaCinetica | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  let erro = $state('');
  let painel = $state<'grafico' | 'lupa' | null>(null);
  let ocupado = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaCinetica(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => jan.escolher(a));
    c.anticolisaoRotulos([]);
    c.aoArrastarLambda((p) => mudarLambda(b.lambdaNm + 5 * p));
    c.aoGirarPipeta((p) => b.girarPipeta(b.volume + SIM.passo_uL * p));
    c.aoSoltarResiduo((_item, destino) => b.destinar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const vis = (s: Serie): CubetaVis[] => (b.destino ? [] : b.daSerie(s).map((_, k) => { const a = b.absorbanciaDe(s, k); return { cheia: true, cor: corAmarela(a), forte: a > 0.05 }; }));
  const estado = $derived<EstadoCena>({
    niveis: { tampao: 0.85 - 0.03 * b.cubetas.length, pnpp: 0.8 - 0.02 * b.cubetas.length, fosfato: 0.8 - 0.02 * b.daSerie('b').length, tampao6: 0.8 },
    a: vis('a'), b: vis('b'),
    branco: b.fichasLidas && !b.destino,
    volume_uL: b.volume,
    gelo: b.gelo,
    niveisBombonas: { organico: b.destino ? 0.35 : 0.1, aquoso: 0.1 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(b.resultado && !b.destino ? ['estante'] : []));
  $effect(() => cena?.aparelho.setLambda(b.lambdaNm, corDoComprimentoDeOnda(b.lambdaNm)));
  let brancoDentro = $state(false);
  const leitura = $derived.by((): { T: number; A: number } | null => {
    if (!b.zeroFeito) return null;
    if (b.corrida) { const A = b.tracoVisivel.at(-1)?.a ?? 0; return { T: 10 ** -A, A }; }
    return brancoDentro ? { T: b.brancoFeito ? 1 : 1 - SIM.perda_reflexao, A: b.brancoFeito ? 0 : -Math.log10(1 - SIM.perda_reflexao) } : { T: 0, A: 9.999 };
  });
  $effect(() => cena?.aparelho.setLeitura(leitura, 'ajuste 0% T'));
  $effect(() => cena?.aparelho.setCubeta(brancoDentro || !!b.noAparelho, leitura?.T ?? 1));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null; brancoDentro = false;
    cena?.arrumar();
    jan.limpar();
  });
  // o gráfico aparece com a primeira leitura e sai quando chega a hora de descartar
  let tinhaTraco = false;
  $effect(() => {
    const tem = b.ultima !== null;
    if (tem && !tinhaTraco) painel = 'grafico';
    tinhaTraco = tem;
  });
  $effect(() => { if (b.resultado && b.atual.id === 'residuos') painel = null; });
  $effect(() => { if (['km', 'janela', 'comparar'].includes(b.atual.id) && !b.concluido) painel = 'grafico'; });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-pnpp';
      case 'aparelho': return b.lambdaNm !== SIM.lambda_nm ? 'lambda' : !b.zeroFeito ? 'zero' : 'cem';
      case 'pipetar': return 'micropipeta';
      case 'primeira': case 'serie': case 'residuos': return 'estante';
      case 'fosfato': return b.completa('b') ? 'estante' : 'micropipeta';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    switch (b.atual.id) {
      case 'fichas': return 'Toque no frasco de pNPP e confirme a leitura das fichas.';
      case 'aparelho': return b.lambdaNm !== SIM.lambda_nm ? 'Arraste o botão de λ até 405 nm.' : !b.zeroFeito ? 'Toque no botão da esquerda: 0% T, sem cubeta.' : 'Toque no botão da direita: 100% T com o branco.';
      case 'pipetar': return `Arraste a micropipeta para girar o volume e pipete: ${b.daSerie('a').length} de 6 cubetas.`;
      case 'primeira': return 'Toque na estante, faça a previsão e solte a enzima na primeira cubeta.';
      case 'janela': return 'No gráfico, arraste o fim da reta para perto do começo.';
      case 'serie': return 'Toque na estante e meça as cubetas que faltam.';
      case 'km': return 'No gráfico, arraste o marcador até a metade de Vmáx.';
      case 'fosfato': return b.completa('b') ? 'Meça as cinco cubetas com fosfato.' : 'Pipete a segunda série: agora cada cubeta leva fosfato.';
      case 'comparar': return 'No gráfico, arraste o marcador até as retas se cruzarem.';
      case 'residuos': return 'Arraste a estante até a bombona de orgânicos.';
      default: return '';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-tampao', nome: 'Tampão pH 9,8', sobre: 'Dietanolamina 1 mol/L com MgCl₂ 0,5 mmol/L. Mantém a enzima ativa e o produto amarelo.' },
    { id: 'frasco-pnpp', nome: 'pNPP', sobre: 'p-Nitrofenilfosfato 50 mmol/L, o substrato: incolor.' },
    { id: 'frasco-fosfato', nome: 'Fosfato', sobre: 'Na₂HPO₄ 0,100 mol/L. Na cubeta, 3,6 mmol/L.' },
    { id: 'frasco-tampao6', nome: 'Tampão pH 6', sobre: 'Um frasco parecido, com o pH errado para esta enzima.' },
    { id: 'enzima', nome: 'Enzima', sobre: 'Fosfatase alcalina no bloco frio. Cada cubeta leva 50 µL.' },
    { id: 'micropipeta', nome: 'Micropipeta', sobre: 'Duas: até 200 µL e até 1000 µL. Arraste para girar o volume.' },
    { id: 'estante', nome: 'Cubetas', sobre: 'Caminho óptico de 1 cm, 3,00 mL em cada uma.' },
    { id: 'lambda', nome: 'Seletor de λ', sobre: 'Arraste para escolher a luz que atravessa a cubeta.' },
    { id: 'zero', nome: 'Botão 0% T', sobre: 'Ajusta o zero sem cubeta, com o feixe bloqueado.' },
    { id: 'cem', nome: 'Botão 100% T', sobre: 'Ajusta o branco: tampão e pNPP, sem enzima.' },
    { id: 'mostrador', nome: 'Mostrador', sobre: 'Absorbância ao vivo em 405 nm.' },
    { id: 'aparelho', nome: 'Espectrofotômetro', sobre: 'Feixe único, o mesmo da bancada do cobalto.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'Orgânicos não halogenados e ácidos e bases aquosos.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino errado para o p-nitrofenol.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a === 'compartimento' ? 'aparelho' : a.startsWith('residuo-') ? 'bombonas' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-orgânico não halogenado' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { aparelho: 1.5, lambda: 7, zero: 6, cem: 6, mostrador: 2.6, estante: 2, micropipeta: 1.9, enzima: 3, pia: 2.2, 'residuo-orgânico não halogenado': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { pipetar: ['pip', 'est'], serie: ['est'], fosfato: ['pip', 'est'] };
  const ROT_OBJ: Record<string, string> = { micropipeta: 'pip', estante: 'est' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-pnpp', legenda: 'Primeiro, as fichas. O produto da reação, p-nitrofenol, é tóxico e atravessa a pele. Óculos, jaleco e luvas.' },
    lambda: { cam: 'lambda', legenda: 'Ajustamos 405 nm, luz violeta. É a que o produto amarelo retém.' },
    zero: { cam: 'zero', legenda: 'Sem cubeta, o feixe fica bloqueado: 0% T.' },
    branco: { cam: 'cem', legenda: 'Com tampão e pNPP, sem enzima, 100% T. Agora só a cor da reação conta.' },
    pipetar: { cam: 'micropipeta', legenda: 'Giramos a micropipeta para 20 µL de pNPP. Na cubeta de 3,00 mL, isso dá 0,33 mmol/L.' },
    resto: { cam: 'estante', legenda: 'Mais cinco cubetas, até 900 µL. A série vai de 0,2 a 10 vezes o Kₘ.' },
    primeira: { cam: 'estante', legenda: 'A enzima entra na cubeta com menos substrato, e seguimos 15 minutos. O traço sobe e vai deitando, porque o substrato acaba.' },
    janela: { cam: 'mostrador', legenda: 'Só o começo é reto. No primeiro minuto, o [S] ainda é o que pipetamos, e a inclinação dá a velocidade inicial.' },
    serie: { cam: 'estante', legenda: 'As outras cinco, 60 segundos cada. Quanto mais substrato, mais amarelo, mas o ganho vai diminuindo: a enzima satura.' },
    km: { cam: 'aparelho', legenda: 'Na curva, metade de Vmáx fica perto de 1,5 mmol/L. Esse [S] é o Kₘ.' },
    fosfato: { cam: 'estante', legenda: 'Agora com fosfato em todas. As cubetas de pouco substrato quase não amarelam; a de muito substrato resiste.' },
    comparar: { cam: 'aparelho', legenda: 'No duplo recíproco, as retas se cruzam no eixo vertical: mesmo Vmáx, Kₘ aparente três vezes maior. O fosfato disputa o sítio.' },
    residuos: { cam: 'bombonas', legenda: 'As cubetas vão para a bombona de orgânicos. Nada na pia.' },
  };
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
    const n = cenaNome(nome);
    cena.anticolisaoRotulos([n]);
    void cena.focarObjeto(n, MARGEM[n] ?? 2.4);
  }
  $effect(() => { if (b.modo !== 'demonstracao') { demo.zerar(); rep?.parar(); } });

  // ---------- ações ----------
  const mudarLambda = (nm: number) => b.ajustarLambda(Math.min(625, Math.max(340, Math.round(nm / 5) * 5)));
  function zero() {
    if (ocupado) return;
    cena?.aparelho.girarZero();
    b.fazerZero();
  }
  async function cem() {
    if (ocupado || !cena || !b.zeroFeito || b.lambdaNm !== SIM.lambda_nm) { if (!ocupado) b.fazerBranco(); return; }
    ocupado = true;
    try {
      await cena.levar({ serie: 'branco', k: 0 }, true);
      brancoDentro = true;
      cena.aparelho.girarCem();
      b.fazerBranco();
      await quadros(700, () => {});
      brancoDentro = false;
      await cena.levar({ serie: 'branco', k: 0 }, false);
    } finally { ocupado = false; }
  }
  /** chama fn(0..1) por `ms`, no ritmo da tela */
  const quadros = (ms: number, fn: (k: number) => void) => new Promise<void>((fim) => {
    const dur = reduz ? 60 : ms;
    let ini = 0;
    const passo = (t: number) => {
      ini ||= t;
      const k = Math.min(1, (t - ini) / dur);
      fn(k);
      if (k < 1) requestAnimationFrame(passo); else fim();
    };
    requestAnimationFrame(passo);
  });
  async function pipetarUma() {
    if (ocupado) return;
    const s = b.serieAtual, vol = b.volume;
    const antes = b.cubetas.length;
    b.pipetar(vol);
    if (b.cubetas.length === antes || !cena) return;
    ocupado = true;
    const k = Math.max(0, b.daSerie(s).findIndex((c) => c.volume === vol));
    try { await cena.pingar(vol > SIM.troca_de_pipeta_uL ? 'p1000' : 'p200', { serie: s, k }); } finally { ocupado = false; }
  }
  async function medir(s: Serie, k: number) {
    if (ocupado) return;
    const motivo = b.motivoSemEnzima(s, k);
    if (motivo || !cena) { if (!b.porEnzima(s, k)) return; b.avancar(1); return; }
    ocupado = true;
    const g = b.geracao;
    const casa = { serie: s, k };
    try {
      await cena.pingar('p200', casa);
      await cena.misturar(casa);
      if (g !== b.geracao || !b.porEnzima(s, k)) return;
      await cena.levar(casa, true);
      await quadros(b.corrida && b.corrida.fim > SIM.tempo_curto_s ? 5000 : 1800, (f) => { if (g === b.geracao) b.avancar(f); });
      if (g === b.geracao) await cena.levar(casa, false);
    } finally { ocupado = false; }
  }
  async function medirResto() {
    const s = b.serieAtual, g = b.geracao;
    for (let k = b.proximaSemEnzima(s); k >= 0 && g === b.geracao && !b.motivoSemEnzima(s, k); k = b.proximaSemEnzima(s)) await medir(s, k);
  }
  const alternar = (p: 'grafico' | 'lupa') => (painel = painel === p ? null : p);
  const serie = $derived(b.serieAtual);
  const faltaMedir = $derived(b.daSerie(serie).filter((c) => !c.enzima).length);
</script>

<div class="bancada3d">
  <div class="moldura">
  <div class="palco" bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <div class="topo-palco">
      {#if !b.concluido && guiado && !objetoSel && b.modo !== 'demonstracao'}
        <div class="balao" aria-live="polite">
          <p><strong>{b.atual.titulo}.</strong> {dica}</p>
          <details>
            <summary class="legenda">Por quê?</summary>
            <p class="legenda">{b.atual.instrucao}</p>
          </details>
        </div>
      {:else}
        <span></span>
      {/if}
      <div class="cantos" role="group" aria-label="Câmera e painéis">
        <button type="button" class="mini" onclick={() => jan.verVisao('geral')}>Visão geral</button>
        <button type="button" class="mini" onclick={() => jan.verVisao('quadros')}>Quadros</button>
        <button type="button" class="mini" aria-pressed={painel === 'grafico'} onclick={() => alternar('grafico')}>Gráfico</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#each ficha[id] ?? [] as k}
          <p class="legenda"><a href={links[k].url} target="_blank" rel="noopener">{links[k].nome}: ficha GHS no PubChem</a>. {links[k].frases}.</p>
        {/each}
        {#if id === 'estante' && !b.destino}<GradeCubetas {b} {medir} {ocupado} />{/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => b.lerFichas()}>Li as fichas e vou usar EPI</button>
          {/if}
          {#if id === 'frasco-tampao' || id === 'frasco-tampao6'}
            {@const este = id === 'frasco-tampao' ? 'ph98' : 'ph6'}
            {#if b.modo !== 'tutorial'}<button type="button" class="botao botao-secundario" disabled={b.tampao === este} onclick={() => b.trocarTampao(este)}>{b.tampao === este ? 'Em uso ✓' : 'Usar este tampão'}</button>{:else if id === 'frasco-tampao6'}<p class="legenda">Para ver o que ele causa, use o modo Bancada livre.</p>{/if}
          {:else if id === 'enzima'}
            <p class="mono">atividade: {fmt(b.atividade * 100, 0)}%</p>
            {#if b.modo !== 'tutorial'}<button type="button" class="botao botao-secundario" onclick={() => b.guardarEnzima(!b.gelo)}>{b.gelo ? 'Tirar do bloco frio' : 'Devolver ao bloco frio'}</button>{/if}
          {:else if id === 'micropipeta'}
            <p class="mono">{b.volume} µL → [S] = {fmt(naCubeta(SIM.estoque_pnpp_mM, b.volume), 2)} mmol/L</p>
            <div class="regua"><Regua valor={b.volume} min={SIM.volume_min_uL} max={SIM.volume_max_uL} passo={SIM.passo_uL} marcas={b.volumesDe(serie)} rotulo="Volume da micropipeta" falado={(v) => `${v} microlitros`} onmudou={(v) => b.girarPipeta(v)} /></div>
            <button type="button" class="botao" class:botao-principal={!b.completa(serie)} class:botao-secundario={b.completa(serie)} disabled={ocupado || b.completa(serie)} onclick={pipetarUma}>{b.completa(serie) ? 'Série montada ✓' : 'Pipetar numa cubeta'}</button>
            {#if b.daSerie(serie).length > 0 && !b.completa(serie)}<button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => b.pipetarResto()}>Completar a série</button>{/if}
          {:else if id === 'estante'}
            {#if b.resultado && !b.destino}
              <div class="botoes" role="group" aria-label="Destino das cubetas">
                <span class="legenda">Destino:</span>
                {#each TRATAMENTOS as t}<button type="button" class="mini" onclick={() => b.destinar(t.id)}>{t.nome}</button>{/each}
              </div>
            {:else if b.primeira?.v0 != null && faltaMedir > 0}
              <button type="button" class="botao botao-secundario" disabled={ocupado || !b.completa(serie)} onclick={medirResto}>{ocupado ? 'Medindo…' : 'Medir as que faltam'}</button>
            {/if}
            {#if b.erros.some((e) => ['ph6', 'enzimaMorna', 'soAlto'].includes(e)) && !b.destino}<button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => b.novasCubetas()}>Descartar e refazer</button>{/if}
          {:else if id === 'lambda'}
            <p class="mono">{b.lambdaNm} nm</p>
            <div class="regua"><Regua valor={b.lambdaNm} min={340} max={625} passo={5} marcas={[SIM.lambda_nm]} rotulo="Comprimento de onda" falado={(v) => `${v} nanômetros`} onmudou={mudarLambda} /></div>
          {:else if id === 'zero'}
            <button type="button" class="botao botao-principal" disabled={b.zeroFeito} onclick={zero}>{b.zeroFeito ? '0% T ajustado ✓' : 'Ajustar 0% T'}</button>
          {:else if id === 'cem'}
            <button type="button" class="botao botao-principal" disabled={b.brancoFeito || ocupado} onclick={cem}>{b.brancoFeito ? '100% T ajustado ✓' : 'Pôr o branco e ajustar 100% T'}</button>
          {:else if id === 'mostrador' || id === 'aparelho'}
            <p class="mono">{b.corrida ? `A = ${fmt(leitura?.A ?? 0, 3)}` : b.aparelhoPronto ? 'zerado em 405 nm' : 'falta zerar'}</p>
            <button type="button" class="botao botao-secundario" aria-pressed={painel === 'grafico'} onclick={() => alternar('grafico')}>{painel === 'grafico' ? 'Fechar o gráfico' : 'Ver o gráfico'}</button>
          {:else if id === 'bombonas'}
            <p class="legenda">No fim, arraste a estante até a bombona certa.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'grafico'}<GraficoCinetica {b} />{:else}<LupaCinetica cubeta={b.emFoco} />{/if}
    </div>
  {/if}
  </div>

  <div class="lista" role="toolbar" aria-label="Objetos da bancada">
    {#each QUADROS as q}
      <button type="button" class="mini" onclick={() => jan.escolher(q.id)}>{q.nome}</button>
    {/each}
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && proximo === o.id} aria-pressed={objetoSel?.id === o.id} onclick={() => jan.escolher(o.id)}>{o.nome}</button>
    {/each}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada. Arraste a micropipeta para girar o volume e o botão do aparelho para mudar λ; no fim, arraste a estante até a bombona; arraste o fundo para girar a câmera.</p>
</div>

<style>
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
