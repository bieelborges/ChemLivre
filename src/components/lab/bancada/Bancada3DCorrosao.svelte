<script lang="ts">
  // ============================================================
  // Bancada3DCorrosao.svelte — a bancada 3D da corrosão em gel com indicadores.
  // Liga o MOTOR (src/lab/motor/corrosao-galvanica.svelte.ts) à CENA (src/lab/cena/cenaCorrosao.ts).
  // Gestos centrais: dobrar o prego, enrolar os metais, pintar a previsão nas próprias placas e verter o gel.
  // ============================================================
  import { onMount, untrack } from 'svelte';
  import dados from '../../../data/lab/corrosao-galvanica.json';
  import { criarCenaCorrosao, type CenaCorrosao, type EstadoCena } from '../../../lab/cena/cenaCorrosao';
  import { CHAVES, DESTINOS, SIM, type BancadaCorrosao } from '../../../lab/motor/corrosao-galvanica.svelte';
  import type { Cor, Placa, Zona } from '../../../lab/modelos/corrosao-galvanica';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import ControlesCorrosao, { type Acoes } from './ControlesCorrosao.svelte';
  import LupaCorrosao from './LupaCorrosao.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaCorrosao; aoQuadro: (alvo: string) => void } = $props();

  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-ferri': 0, 'frasco-feno': 1 };

  let palco: HTMLDivElement;
  let cena = $state<CenaCorrosao | null>(null);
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
  let ocupado = $state(false);
  let aberta = $state<Placa | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  onMount(() => {
    try {
      cena = criarCenaCorrosao(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O roteiro, os quadros e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    const vale = () => !ocupado && b.modo !== 'demonstracao';
    c.aoTocar((a) => {
      if (ocupado) return;
      if (a?.startsWith('zona-')) { if (vale()) b.pintar(a.slice(5)); return; }
      void jan.escolher(a);
    });
    c.anticolisaoRotulos([]);
    c.aoArrastar((o) => { if (vale()) void ({ lixa: ac.lixar, dobra: ac.dobrar, cobre: ac.cobre, zinco: ac.zinco, verter: ac.verter })[o](); });
    c.aoTempo((dt) => { if (!ocupado) b.passar(dt); });
    c.aoSoltarResiduo((_item, destino) => b.descartar(destino));
    return () => c.destruir();
  });

  // ---------- motor → cena ----------
  const sobra = $derived(b.vistas.length === 3 && !b.fora && !ocupado);
  const pintando = $derived(b.indicadores && !b.previsto && !b.vertido && !ocupado);
  const estado = $derived<EstadoCena>({
    lixados: b.lixados, dobrado: b.pecas.includes('dobra'), cobre: b.pecas.includes('cobre'), zinco: b.pecas.includes('zinco'), chapa: b.chapa, T: Math.round(b.T), sal: b.sal, agar: b.agar, indicadores: b.indicadores, vertido: b.vertido,
    halo: b.halo, misturado: b.misturado, cores: Object.fromEntries(CHAVES.map((k) => { const [p, z] = k.split('-') as [Placa, Zona]; return [k, b.corDe(p, z)]; })) as Record<string, Cor>,
    previsao: pintando ? b.previsao : null, resGel: sobra, fora: b.fora, niveisBombonas: { solidos: b.fora ? 0.24 : 0.14, acidos: 0.2 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.definirArrastaveis(sobra ? ['res-gel'] : []));

  let geracaoVista = 0;
  $effect(() => {
    if (b.geracao === geracaoVista) return;
    geracaoVista = b.geracao;
    painel = null;
    aberta = null;
    jan.limpar();
  });
  // o painel acompanha a etapa e sai da frente durante os movimentos
  const PAINEL: Record<string, Painel> = { pregos: 'etapa', gel: 'etapa', prever: 'etapa', verter: 'etapa', esperar: 'etapa', comparar: 'etapa', residuos: 'etapa' };
  const painelDaEtapa = () => (painel = b.concluido ? 'etapa' : b.modo === 'livre' ? painel : (PAINEL[b.atual.id] ?? null));
  // cada etapa tem o seu lugar na bancada
  const VISAO: Record<string, string> = { pregos: 'pregos', gel: 'gel', prever: 'placas', verter: 'gel', esperar: 'placas', comparar: 'placas', residuos: 'fim' };
  // na bancada livre a etapa não anda: a vista segue o que já foi feito
  const visaoDe = (id: string) => (b.modo !== 'livre' ? (VISAO[id] ?? null) : b.vertido || b.indicadores ? 'placas' : b.montados ? 'gel' : b.fichasLidas ? 'pregos' : null);
  $effect(() => { const id = b.atual.id; if (!ocupado) untrack(() => { painelDaEtapa(); const v = visaoDe(id); if (b.modo !== 'demonstracao' && !b.concluido && v) { jan.limpar(); jan.verVisao(v); } }); });

  // ---------- tutorial: objeto da vez ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido || ocupado) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-ferri';
      case 'pregos': return !b.lixados ? 'lixa' : !b.pecas.includes('dobra') ? 'placa-dobrado' : !b.pecas.includes('cobre') ? 'solto-cobre' : 'solto-zinco';
      case 'gel': return !b.sal ? 'frasco-nacl' : !b.agar ? (b.T >= 90 ? 'frasco-agar' : b.chapa ? null : 'chapa') : b.chapa ? 'chapa' : b.T <= SIM.T_pinga_C ? 'frasco-ferri' : null;
      case 'verter': return b.T <= SIM.T_verte_C ? 'bequer' : null;
      case 'residuos': return 'res-gel';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado && proximo ? proximo : null));
  const dica = $derived.by((): string => {
    if (ocupado) return 'Acompanhe na bancada.';
    const id = b.atual.id;
    switch (id) {
      case 'fichas': return 'Toque no frasco de ferricianeto e confirme a leitura das fichas.';
      case 'pregos': return !b.lixados ? 'Pregos foscos: é óxido, e ele isola. Lixe.' : !b.pecas.includes('dobra') ? 'Brilhando. Dobre o primeiro prego.' : 'Enrole bem: metal tem de encostar em metal.';
      case 'gel': return !b.sal ? 'O sal vai na água fria.' : !b.agar ? (b.T >= 90 ? 'Fervendo. Junte o ágar aos poucos.' : b.chapa ? 'Espere ferver.' : 'Ligue a chapa.') : b.chapa ? 'Dissolvido. Desligue a chapa.' : b.T > SIM.T_pinga_C ? 'Ainda quente demais para os indicadores.' : 'Morno. Pingue os dois indicadores.';
      case 'prever': return 'Toque nas bolinhas: azul, rosa ou sem cor?';
      case 'verter': return b.T > SIM.T_verte_C ? 'Espere engrossar um pouco.' : 'No ponto. Verta sobre os pregos.';
      case 'esperar': return b.corre ? 'Olhe de perto: onde nasce cada cor?' : 'Solte o relógio.';
      case 'comparar': return 'Abra cada placa e veja o cruzamento das correntes.';
      default: return 'Arraste o gel até o destino. Longe de ácido.';
    }
  });

  // ---------- objetos ----------
  const OBJETOS = [
    { id: 'frasco-nacl', nome: 'Sal', sobre: '7,5 g em 250 mL. Os íons fecham o circuito.' },
    { id: 'frasco-agar', nome: 'Ágar', sobre: '5,0 g. Faz o gel que segura as cores no lugar.' },
    { id: 'frasco-ferri', nome: 'Ferricianeto', sobre: 'Fica azul onde encontra Fe²⁺. De 5 a 10 gotas.' },
    { id: 'frasco-feno', nome: 'Fenolftaleína', sobre: 'Fica rosa onde encontra OH⁻. 5 gotas.' },
    { id: 'chapa', nome: 'Chapa', sobre: 'Ferve a água para dissolver o ágar.' },
    { id: 'bequer', nome: 'Béquer', sobre: 'Quando o gel estiver no ponto, arraste para verter.' },
    { id: 'lixa', nome: 'Lixa', sobre: 'Arraste sobre os pregos: tira o óxido, que não conduz.' },
    { id: 'placa-dobrado', nome: 'Prego dobrado', sobre: 'Um ferro só, com uma região deformada.' },
    { id: 'solto-cobre', nome: 'Fio de cobre', sobre: 'Duas voltas apertadas no segundo prego.' },
    { id: 'placa-cobre', nome: 'Prego com cobre', sobre: 'Ferro encostado num metal mais nobre.' },
    { id: 'solto-zinco', nome: 'Tira de zinco', sobre: 'Duas voltas apertadas no terceiro prego.' },
    { id: 'placa-zinco', nome: 'Prego com zinco', sobre: 'Ferro encostado num metal menos nobre.' },
    { id: 'res-gel', nome: 'Gel usado', sobre: 'Tem ferricianeto e fenolftaleína.' },
    { id: 'bombonas', nome: 'Bombonas e pia', sobre: 'Escolha o destino do gel.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => (a.startsWith('residuo-') || a === 'pia' ? 'bombonas' : a.startsWith('chapa') ? 'chapa' : a);
  const cenaNome = (id: string) => (id === 'bombonas' ? 'residuo-sólidos contaminados' : id);
  const objetoSel = $derived(sel ? (OBJETOS.find((o) => o.id === paraObjeto(sel)) ?? null) : null);
  const MARGEM: Record<string, number> = { chapa: 2, bequer: 2.4, lixa: 5, 'placa-dobrado': 3.2, 'placa-cobre': 3.2, 'placa-zinco': 3.2, 'solto-cobre': 9, 'solto-zinco': 9, 'res-gel': 4, 'residuo-sólidos contaminados': 2.4 };
  const TRES = ['placa-dobrado', 'placa-cobre', 'placa-zinco'];
  const ROT_ETAPA: Record<string, string[]> = { gel: ['bequer'], prever: TRES, verter: ['bequer'], esperar: TRES, comparar: TRES };
  const ROT_OBJ: Record<string, string> = { bequer: 'bequer', chapa: 'bequer' };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id, ROT_ETAPA, ROT_OBJ)));

  // ---------- demonstração narrada ----------
  const DEMO: Record<string, { legenda: string; cam: string }> = {
    fichas: { cam: 'frasco-ferri', legenda: 'Dois indicadores: luvas, e ferricianeto sempre longe de ácido.' },
    pregos: { cam: 'pregos', legenda: 'Lixar para dar contato. Um prego dobrado, um com cobre, um com zinco.' },
    gel: { cam: 'gel', legenda: 'Sal para conduzir, ágar para segurar. Morno, recebe os dois indicadores.' },
    prever: { cam: 'placas', legenda: 'Azul onde o ferro sai, rosa onde o oxigênio reage. Onde será?' },
    verter: { cam: 'placas', legenda: 'O gel morno cobre os três pregos e firma.' },
    esperar: { cam: 'placas', legenda: 'Uma hora: azul na dobra e nas pontas, rosa no cobre, e nenhum azul junto do zinco.' },
    comparar: { cam: 'placas', legenda: 'O cobre acelera a corrosão do ferro. O zinco se gasta no lugar dele.' },
    residuos: { cam: 'bombonas', legenda: 'Gel nos sólidos contaminados, longe de ácidos.' },
  };
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
    if (['pregos', 'gel', 'placas'].includes(nome)) return void jan.verVisao(nome);
    const n = cenaNome(nome);
    cena.anticolisaoRotulos([n]);
    void cena.focarObjeto(n, MARGEM[n] ?? 2.4);
  }
  $effect(() => { if (b.modo !== 'demonstracao') { demo.zerar(); rep?.parar(); } });

  // ---------- ações ----------
  /** movimento da cena com a tela livre; o painel da etapa volta no fim */
  async function mover(visao: string | null, fn: () => Promise<void> | undefined) {
    ocupado = true;
    painel = null;
    jan.limpar();
    if (visao) jan.verVisao(visao);
    try { await fn(); } finally { ocupado = false; if (b.modo === 'livre') painel = 'etapa'; painelDaEtapa(); }
  }
  const ir = async (ok: boolean, visao: string | null, fn: () => Promise<void> | undefined) => { if (ok) await mover(visao, fn); };
  const ac: Acoes = {
    async lixar() { if (!ocupado) await ir(b.lixar(), 'pregos', () => cena?.lixar()); },
    async dobrar() { if (!ocupado) await ir(b.montar('dobra'), 'pregos', () => cena?.dobrar()); },
    async cobre() { if (!ocupado) await ir(b.montar('cobre'), 'pregos', () => cena?.enrolar('cobre')); },
    async zinco() { if (!ocupado) await ir(b.montar('zinco'), 'pregos', () => cena?.enrolar('zinco')); },
    ligar() { if (!ocupado) b.ligar(); },
    async sal() { if (!ocupado) await ir(b.porSal(), 'gel', () => cena?.porSal()); },
    async agar() { if (!ocupado) await ir(b.porAgar(), 'gel', () => cena?.porAgar()); },
    async pingar() { if (!ocupado) await ir(b.pingar(), 'gel', () => cena?.pingar()); },
    async verter() { if (!ocupado) await ir(b.verter(), 'verter', () => cena?.verter()); },
    tempo() { if (!ocupado) b.soltarTempo(); },
    abrir(p) { if (!ocupado && b.abrir(p)) aberta = p; },
  };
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

    {#if b.mensagem && !ocupado}<p class={`msg ${b.mensagem.tipo}`} class:ao-lado={painel !== null} role="status">{b.mensagem.texto}</p>{/if}

    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">{links[ficha[id]].nome}: ficha GHS{links[ficha[id]].url.includes('pubchem') ? ' no PubChem' : ''}</a>. {links[ficha[id]].frases}.</p>
        {/if}
        <div class="botoes">
          {#if ficha[id] !== undefined && !b.fichasLidas}
            <button type="button" class="botao botao-principal" onclick={() => { b.lerFichas(); jan.limpar(); if (b.modo === 'livre') { painel = 'etapa'; jan.verVisao('pregos'); } }}>Li as fichas e vou usar EPI</button>
          {:else if id === 'frasco-nacl'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.sal} onclick={ac.sal}>{b.sal ? 'Na água' : 'Pôr 7,5 g na água'}</button>
          {:else if id === 'frasco-agar'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.agar} onclick={ac.agar}>{b.agar ? 'Dissolvido' : 'Juntar 5,0 g'}</button>
          {:else if id === 'frasco-ferri' || id === 'frasco-feno'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.indicadores} onclick={ac.pingar}>{b.indicadores ? 'No gel' : 'Pingar os dois indicadores'}</button>
          {:else if id === 'chapa'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.vertido} onclick={ac.ligar}>{b.chapa ? 'Desligar' : 'Ligar'}</button>
          {:else if id === 'bequer'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.vertido || !b.indicadores} onclick={ac.verter}>Verter nas placas</button>
          {:else if id === 'lixa'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.lixados} onclick={ac.lixar}>{b.lixados ? 'Tudo lixado' : 'Lixar tudo'}</button>
          {:else if id === 'solto-cobre'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.pecas.includes('cobre')} onclick={ac.cobre}>{b.pecas.includes('cobre') ? 'No prego' : 'Enrolar no prego'}</button>
          {:else if id === 'solto-zinco'}
            <button type="button" class="botao botao-principal" disabled={ocupado || b.pecas.includes('zinco')} onclick={ac.zinco}>{b.pecas.includes('zinco') ? 'No prego' : 'Enrolar no prego'}</button>
          {:else if id.startsWith('placa-')}
            {#if id === 'placa-dobrado' && !b.pecas.includes('dobra')}<button type="button" class="botao botao-principal" disabled={ocupado} onclick={ac.dobrar}>Dobrar o prego</button>
            {:else}<button type="button" class="botao botao-principal" disabled={ocupado || b.min < SIM.min_total} onclick={() => { jan.limpar(); painel = 'etapa'; jan.verVisao('placas'); ac.abrir(id.slice(6) as Placa); }}>Ver as correntes</button>{/if}
          {:else if id === 'res-gel'}
            {#if sobra}
              <div class="botoes" role="group" aria-label="Destino do resíduo">
                <span class="legenda">Levar para:</span>
                {#each DESTINOS as t}<button type="button" class="mini" onclick={() => b.descartar(t.id)}>{t.nome}</button>{/each}
              </div>
            {:else}<p class="legenda">Nada para recolher agora.</p>{/if}
          {:else if id === 'bombonas'}
            <p class="legenda">No fim, arraste o gel até o lugar certo.</p>
          {/if}
        </div>
      </JanelaDoObjeto>
    {/if}
  </div>
  {#if painel}
    <div class="lupa-fixa">
      {#if painel === 'etapa'}<ControlesCorrosao {b} {ac} {aberta} />{:else}<LupaCorrosao />{/if}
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
  <p class="legenda">Peças genéricas, sem marca, em escala aproximada; pregos mais grossos que os reais. Arraste a lixa, o prego para dobrar, os metais para enrolar e o béquer para verter. Na previsão, toque nas bolinhas.</p>
</div>

<style>
  /* largura fixa e contorno no lugar da borda: medida arredondada quebrava o texto e cortava o botão */
  .palco :global(.acoes) { width: min(22rem, calc(100% - 16px)); border-width: 0; outline: var(--borda-fina) solid var(--borda); }
  .palco .msg.msg { top: auto; bottom: var(--espaco-3); left: var(--espaco-2); right: var(--espaco-2); transform: none; width: fit-content; max-width: 34rem; margin-inline: auto; }
  @media (min-width: 60.01rem) { .palco .msg.ao-lado { left: 20.5rem; margin-inline: 0; } }
  .parar { position: absolute; z-index: 3; left: 0; right: 0; bottom: var(--espaco-3); width: fit-content; margin-inline: auto; }
  @media (min-width: 60.01rem) { .parar.ao-lado { left: 20rem; } }
  .prever { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .prever p { flex-basis: 100%; }
  .moldura { position: relative; }
  .lupa-fixa { position: absolute; z-index: 2; left: var(--espaco-2); bottom: var(--espaco-2); width: 19rem; padding: var(--espaco-2); background: var(--superficie); border: var(--borda-fina) solid var(--destaque); border-radius: var(--raio-md); }
  @media (max-width: 60rem) { .lupa-fixa { position: static; width: auto; max-width: 26rem; margin: var(--espaco-2) auto 0; } }
</style>
