<script lang="ts">
  // ============================================================
  // Bancada3DChama.svelte — a bancada 3D do teste de chama.
  // Liga o MOTOR (src/lab/motor/teste-de-chama.svelte.ts) à CENA (src/lab/cena/cenaChama.ts).
  // Gestos centrais: girar o anel de ar, levar o fio ao tubo e à chama, puxar o espectroscópio e o vidro azul.
  // ============================================================
  import { onMount, untrack } from 'svelte';
  import dados from '../../../data/lab/teste-de-chama.json';
  import { criarCenaChama, type CenaChama, type EstadoCena } from '../../../lab/cena/cenaChama';
  import { DESTINOS, INCOGNITAS, PADROES, nomeDe, type BancadaChama } from '../../../lab/motor/teste-de-chama.svelte';
  import { elemento, type IdAmostra } from '../../../lab/modelos/espectro-chama';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import ControlesChama from './ControlesChama.svelte';
  import LupaChama from './LupaChama.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaChama; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'tubo-hcl': 0, 'tubo-ba': 1, 'tubo-cu': 2, 'tubo-sr': 3, 'tubo-li': 4, 'tubo-ca': 5, 'tubo-na': 6, 'tubo-k': 7 };

  let palco: HTMLDivElement;
  let cena = $state<CenaChama | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(paraObjeto(a)),
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  type Painel = 'etapa' | 'lupa';
  let erro = $state('');
  let painel = $state<Painel | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaChama(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    const vale = () => b.modo !== 'demonstracao';
    c.aoTocar((a) => void jan.escolher(a));
    c.anticolisaoRotulos([]);
    c.aoLevar((a) => { if (vale()) { jan.limpar(); if (a === 'chama') b.levar(); else b.molhar(a as 'hcl' | IdAmostra); } });
    c.aoGirar((v) => { if (vale()) b.girarAr(v); });
    c.aoPuxar((o) => { if (vale()) void (o === 'vidro' ? b.porVidro() : o === 'tubo' ? b.aproximarTubo() : b.apontar()); });
    c.aoSoltarResiduo((_item, destino) => b.descartar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const sobra = $derived(b.resolvida('M') && !b.fora);
  const estado = $derived<EstadoCena>({
    gas: b.gas, ar: b.ar, cor: b.cor.cor, forca: b.gas && b.azul ? b.cor.forca : 0, lugar: b.lugar, molhado: b.acido || !!b.carga, espectro: b.espectro, vidro: b.vidro,
    rotFio: b.carga ? `<b>${b.carga.length === 1 && 'ABM'.includes(b.carga) ? `amostra ${b.carga}` : nomeDe(b.carga)}</b>${b.suja ? ' + resto' : ''}` : b.acido ? 'com <b>HCl</b>' : b.suja ? 'fio <b>sujo</b>' : 'fio <b>limpo</b>',
    rotBico: b.gas ? `ar <b>${Math.round(b.ar * 100)}%</b>` : '', sobras: sobra, niveisBombonas: { metais: b.fora ? 0.3 : 0.16, aquosos: 0.2 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(sobra ? ['res-sais'] : []));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const painelDaEtapa = () => (painel = b.concluido ? 'etapa' : b.modo === 'livre' ? (b.fichasLidas ? 'etapa' : null) : b.atual.id === 'fichas' ? null : 'etapa');
  // cada etapa tem o seu lugar na bancada; com o vidro azul, a câmera chega perto da chama
  const VISAO: Record<string, string> = { chama: 'bico', limpar: 'bancada', padroes: 'bancada', vermelhas: 'bancada', linhas: 'bancada', mistura: 'bancada', residuos: 'fim' };
  const visao = $derived(b.modo === 'livre' ? (b.fichasLidas ? 'bancada' : null) : b.vidro && b.lugar === 'chama' && b.atual.id !== 'residuos' ? 'chama' : (VISAO[b.atual.id] ?? null));
  $effect(() => { void b.atual.id; void b.fichasLidas; const v = visao; untrack(() => { painelDaEtapa(); if (b.modo !== 'demonstracao' && !b.concluido && v) jan.verVisao(v); }); });

  // ---------- tutorial: objeto da vez ----------
  const fazerFio = (a: IdAmostra): string => (b.lugar === 'chama' && b.carga === a ? '' : b.carga === a ? 'chama' : b.acido ? 'chama' : b.suja || b.carga ? 'hcl' : a);
  /** a amostra que falta em cada etapa */
  const falta = $derived.by((): IdAmostra | null => {
    switch (b.atual.id) {
      case 'padroes': return !b.viuLinhas ? 'li' : 'ba';
      case 'vermelhas': return !b.vistos.A ? 'A' : !b.vistos.B ? 'B' : null;
      case 'linhas': return !b.resolvida('A') ? 'A' : 'B';
      case 'mistura': return 'M';
      default: return null;
    }
  });
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'tubo-hcl';
      case 'chama': return b.gas ? 'anel' : 'bunsen';
      case 'limpar': return b.acido ? 'bunsen' : 'tubo-hcl';
      case 'residuos': return b.fora ? 'bunsen' : 'res-sais';
    }
    if ((b.atual.id === 'padroes' || b.atual.id === 'linhas') && !b.espectro) return 'espectroscopio';
    const p = falta ? fazerFio(falta) : '';
    return p === 'chama' ? 'bunsen' : p ? `tubo-${p}` : b.atual.id === 'mistura' && !b.vidro && !b.espectro ? 'vidro' : null;
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    const id = b.atual.id, onde = proximo;
    if (id === 'fichas') return 'Toque no tubo de HCl e confirme a leitura das fichas.';
    if (id === 'chama') return b.gas ? 'Amarela. Gire o anel até ficar azul.' : 'Acenda o bico.';
    if (id === 'limpar') return b.acido ? 'Agora, o fio na chama.' : b.lugar === 'chama' ? 'Ainda há cor. HCl de novo.' : 'Mergulhe o fio no HCl.';
    if (id === 'residuos') return b.fora ? 'Feche o gás.' : 'Arraste o béquer das sobras até o destino.';
    if (onde === 'espectroscopio') return 'Puxe o espectroscópio até a chama.';
    if (onde === 'vidro') return 'Só sódio? Ponha o vidro azul na frente.';
    if (onde === 'tubo-hcl') return 'Antes de trocar, limpe o fio no HCl.';
    if (onde === 'bunsen') return b.acido ? 'Queime o que o HCl soltou.' : 'Leve o fio à borda da chama.';
    if (onde) return id === 'padroes' ? (b.viuLinhas ? 'Agora um metal de faixas: bário, por exemplo.' : 'Molhe o fio num padrão, como o LiCl.') : `Molhe o fio na amostra ${falta}.`;
    return id === 'vermelhas' ? 'As duas são vermelhas. É o mesmo metal?' : id === 'mistura' ? 'Toque nos dois padrões que casam.' : 'Meça as linhas e toque no padrão que casa.';
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'bunsen', nome: 'Bico de Bunsen', sobre: 'Gire o anel de baixo: mais ar, chama azul.' },
    { id: 'fio', nome: 'Fio', sobre: 'Níquel-cromo com argola na ponta. Arraste até um tubo ou até a chama.' },
    { id: 'tubo-hcl', nome: 'HCl', sobre: '6 mol/L. Transforma os restos em cloretos, que a chama leva embora.' },
    ...PADROES.map((p) => ({ id: `tubo-${p}`, nome: elemento(p).sal, sobre: `Padrão de ${elemento(p).nome}, em água.${p === 'na' ? ' Difícil de tirar do fio: deixe por último.' : ''}` })),
    ...INCOGNITAS.map((p) => ({ id: `tubo-${p}`, nome: `Amostra ${p}`, sobre: p === 'M' ? 'Dois metais juntos.' : 'Um metal desconhecido.' })),
    { id: 'espectroscopio', nome: 'Espectroscópio', sobre: 'Separa a luz da chama por comprimento de onda.' },
    { id: 'vidro', nome: 'Vidro azul', sobre: 'Vidro de cobalto: segura o amarelo do sódio.' },
    { id: 'res-sais', nome: 'Sobras', sobre: 'Soluções de sais e HCl. Há bário e cobre.' },
    { id: 'bombonas', nome: 'Bombonas e pia', sobre: 'Escolha o destino das sobras.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a.startsWith('residuo-') || a === 'pia' ? 'bombonas' : a === 'anel' ? 'bunsen' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-metais pesados' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { bunsen: 2, fio: 2.4, espectroscopio: 2.2, vidro: 2, 'res-sais': 4, 'residuo-metais pesados': 2.4 };
  const ROT_ETAPA: Record<string, string[]> = { chama: ['bunsen'], limpar: ['fio'], padroes: ['fio'], vermelhas: ['fio'], linhas: ['fio'], mistura: ['fio'] };
  const ROT_OBJ: Record<string, string> = { bunsen: 'bunsen', fio: 'fio' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'tubo-hcl', legenda: 'HCl 6 mol/L queima, sal de bário é tóxico: óculos, luvas e cabelo preso.' },
    acender: { cam: 'bico', legenda: 'Sem ar, a fuligem quente brilha em amarelo e esconde qualquer cor.' },
    chama: { cam: 'bico', legenda: 'Com o anel aberto, a chama fica azul e quase sem brilho.' },
    limpar: { cam: 'bancada', legenda: 'HCl e chama, duas vezes: o sódio dos dedos insiste.' },
    linha: { cam: 'bancada', legenda: 'Potássio: chama lilás e poucas linhas finas. São átomos soltos.' },
    faixa: { cam: 'bancada', legenda: 'Bário: chama verde e faixas largas. São moléculas de BaOH e BaCl.' },
    A: { cam: 'bancada', legenda: 'Amostra A, a olho nu: vermelha.' },
    B: { cam: 'bancada', legenda: 'Amostra B: vermelha também. É o mesmo metal?' },
    linhas: { cam: 'bancada', legenda: 'Pelo espectro, não: A tem a linha do lítio em 671 nm, e B, as faixas do estrôncio.' },
    M: { cam: 'bancada', legenda: 'Amostra M: amarelo de sódio. Será só isso?' },
    mistura: { cam: 'chama', legenda: 'O vidro azul segura o amarelo, e aparece o potássio escondido.' },
    residuos: { cam: 'fim', legenda: 'Gás fechado, sobras na bombona de metais pesados.' },
  };
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
    if (['bico', 'bancada', 'chama', 'fim'].includes(nome)) return void jan.verVisao(nome);
    const n = cenaNome(nome);
    cena.anticolisaoRotulos([n]);
    void cena.focarObjeto(n, MARGEM[n] ?? 2.4);
  }
  $effect(() => { if (b.modo !== 'demonstracao') { demo.zerar(); rep?.parar(); } });

  /** ação feita na janela de um objeto: fecha e volta à vista da etapa */
  const voltar = (fn: () => unknown) => { jan.limpar(); fn(); if (visao) jan.verVisao(visao); };
  const alternar = (p: Painel) => (painel = painel === p ? null : p);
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
        <button type="button" class="mini" aria-pressed={painel === 'etapa'} onclick={() => alternar('etapa')}>Etapa</button>
        <button type="button" class="mini" aria-pressed={painel === 'lupa'} onclick={() => alternar('lupa')}>Lupa</button>
      </div>
    </div>

    {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS{links[ficha[id]].url.includes('pubchem') ? ' no PubChem' : ''}</a>. {links[ficha[id]].frases}.</p>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => { jan.limpar(); b.lerFichas(); }}>Li as fichas e vou usar EPI</button>
          {:else if id === 'bunsen'}
            <button type="button" class="botao botao-principal" onclick={() => b.acender()}>{b.gas ? 'Fechar o gás' : 'Acender'}</button>
            {#if b.gas}<button type="button" class="botao botao-secundario" onclick={() => voltar(() => b.levar())}>Fio na chama</button>{/if}
            <div class="ar"><span class="legenda">Anel de ar</span><Regua valor={b.ar} min={0} max={1} passo={0.05} rotulo="Anel de ar na bancada" falado={(v) => `${Math.round(v * 100)}% aberto`} onmudou={(v) => b.girarAr(v)} /></div>
          {:else if id === 'fio'}
            <button type="button" class="botao botao-secundario" onclick={() => voltar(() => b.molhar('hcl'))}>Mergulhar no HCl</button>
            <button type="button" class="botao botao-secundario" onclick={() => voltar(() => b.levar())}>Levar à chama</button>
          {:else if id.startsWith('tubo-')}
            <button type="button" class="botao botao-principal" onclick={() => voltar(() => b.molhar(id.slice(5) as 'hcl' | IdAmostra))}>Molhar o fio</button>
            {#if b.modo === 'livre'}<button type="button" class="botao botao-secundario" onclick={() => b.aproximarTubo()}>Levar o tubo à chama</button>{/if}
          {:else if id === 'espectroscopio'}
            <button type="button" class="botao botao-principal" onclick={() => voltar(() => b.apontar())}>{b.espectro ? 'Pôr de lado' : 'Apontar para a chama'}</button>
          {:else if id === 'vidro'}
            <button type="button" class="botao botao-principal" onclick={() => voltar(() => b.porVidro())}>{b.vidro ? 'Pôr de lado' : 'Pôr na frente da chama'}</button>
          {:else if id === 'res-sais'}
            {#if sobra}
              <div class="botoes" role="group" aria-label="Destino do resíduo">
                <span class="legenda">Levar para:</span>
                {#each DESTINOS as t}<button type="button" class="mini" onclick={() => b.descartar(t.id)}>{t.nome}</button>{/each}
              </div>
            {:else}<p class="legenda">Nada para recolher agora.</p>{/if}
          {:else if id === 'bombonas'}
            <p class="legenda">No fim, arraste as sobras até o lugar certo.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'etapa'}<ControlesChama {b} />{:else}<LupaChama />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada. Arraste o fio até um tubo e até a chama, gire o anel do bico e puxe o espectroscópio ou o vidro azul. Os dois enxágues com água do roteiro ficaram de fora.</p>
</div>

<style>
  /* largura fixa e contorno no lugar da borda: medida arredondada quebrava o texto e cortava o botão */
  .palco :global(.acoes) { width: min(22rem, calc(100% - 16px)); border-width: 0; outline: var(--borda-fina) solid var(--borda); }
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .ar { flex-basis: 100%; }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
