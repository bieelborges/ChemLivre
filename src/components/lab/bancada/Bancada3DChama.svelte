<script lang="ts">
  // ============================================================
  // Bancada3DChama.svelte — liga MOTOR (teste-de-chama.svelte.ts) à CENA (cenaChama.ts).
  // Controles diretos na cena (régua de ar sem botões +/-, toque nos objetos, espectroscópio e lupa).
  // ============================================================
  import { onMount } from 'svelte';
  import dados from '../../../data/lab/teste-de-chama.json';
  import { criarCenaChama, type CenaChama, type EstadoCena } from '../../../lab/cena/cenaChama';
  import { AMOSTRAS, TRATAMENTOS, type BancadaChama } from '../../../lab/motor/teste-de-chama.svelte';
  import { ELEMENTOS, composicaoAmostra, elemento, type IdElemento } from '../../../lab/modelos/espectro-chama';
  import { JanelaAcoes, rotulosDaVez } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import EspectroChama from './EspectroChama.svelte';
  import LupaChama from './LupaChama.svelte';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';
  import Regua from '../../visuais/Regua.svelte';
  import './bancada3d.css';

  let { b, aoQuadro }: { b: BancadaChama; aoQuadro: (alvo: string) => void } = $props();

  let palco: HTMLDivElement;
  let cena = $state<CenaChama | null>(null);
  let erro = $state('');
  let painel = $state<'espectro' | 'desafios' | null>(null);
  let lupaVisivel = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  // Palpites dos dois desafios
  let palpiteA = $state<IdElemento>('li');
  let palpiteB = $state<IdElemento>('sr');
  let marcaNa = $state(true);
  let marcaK = $state(false);

  const CENA_NOME: Record<string, string> = {
    bunsen: 'bunsen',
    'bunsen-ar': 'bunsen',
    chama: 'bunsen',
    alca: 'alca',
    'frasco-hcl': 'frasco-hcl',
    estante: 'estante',
    espectroscopio: 'espectroscopio',
    cobalto: 'cobalto',
    residuos: 'residuos',
  };
  const OBJETOS = [
    { id: 'bunsen', nome: 'Bico de Bunsen' },
    { id: 'alca', nome: 'Alça Ni-Cr' },
    { id: 'frasco-hcl', nome: 'HCl 6 mol/L' },
    { id: 'estante', nome: 'Amostras' },
    { id: 'espectroscopio', nome: 'Espectroscópio' },
    { id: 'cobalto', nome: 'Vidro azul' },
    { id: 'residuos', nome: 'Resíduos' },
  ];
  const MARGEM: Record<string, number> = { bunsen: 2.8, alca: 3.4, 'frasco-hcl': 3.5, estante: 2.6, espectroscopio: 3.2, cobalto: 3.4, residuos: 2.4 };

  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => CENA_NOME[a] ?? a,
    margem: (nome) => MARGEM[nome] ?? 3,
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
  });
  const sel = $derived(jan.sel);
  const objetoSel = $derived(OBJETOS.find((o) => o.id === (CENA_NOME[sel ?? ''] ?? sel)) ?? null);

  onMount(() => {
    try {
      cena = criarCenaChama(palco);
    } catch {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). O espectroscópio, o fluxograma e a discussão continuam abaixo.';
      return;
    }
    const c = cena;
    c.aoTocar((a) => jan.escolher(a));
    c.anticolisaoRotulos([]);
    c.aoSoltarResiduo((_item, destino) => b.destinar(destino));
    return () => c.destruir();
  });

  const amostraInfo = $derived(AMOSTRAS.find((a) => a.id === b.amostraNaAlca) ?? null);
  const estado = $derived<EstadoCena>({
    gasLigado: b.gasLigado,
    ar: b.ar,
    corChamaHex: b.corChamaHex,
    alcaSuja: b.alcaSuja,
    molhadaHcl: b.molhadaHcl,
    alcaNaChama: b.alcaNaChama,
    amostraRotulo: amostraInfo?.rotulo ?? null,
    espectroscopioApontado: b.espectroscopioApontado,
    vidroCobalto: b.vidroCobalto,
    niveisBombonas: { metais: b.destino === 'metais' ? 0.45 : 0.12, aquoso: 0.1 },
  });
  $effect(() => cena?.aplicar(estado));
  $effect(() => cena?.mostrarLupa(lupaVisivel && b.gasLigado));
  $effect(() => cena?.definirArrastaveis(b.misturaResolvida && !b.destino ? ['estante'] : []));

  // Abrir espectroscópio automaticamente quando o aluno aponta para a chama
  $effect(() => {
    if (b.espectroscopioApontado && b.alcaNaChama && painel === null) {
      painel = 'espectro';
    }
  });

  const ROT_ETAPA: Record<string, string[]> = {
    chama: ['bunsen'],
    limpar: ['alca', 'bunsen'],
    ensaio: ['alca', 'espec'],
    vermelhas: ['alca', 'espec'],
    mistura: ['alca', 'espec'],
    encerrar: ['bunsen'],
  };
  const ROT_OBJ: Record<string, string[]> = {
    bunsen: ['bunsen'],
    alca: ['alca', 'bunsen'],
    espectroscopio: ['espec', 'bunsen'],
  };
  $effect(() => cena?.mostrarRotulos(rotulosDaVez(b, objetoSel?.id ?? null, ROT_ETAPA, ROT_OBJ)));

  // Dados para a lupa atômica (elemento principal na chama ou Na)
  const lupaInfo = $derived.by(() => {
    if (!b.alcaNaChama || !b.amostraNaAlca || b.alcaSuja) return { simbolo: 'Na', nm: 589.59 };
    const comp = composicaoAmostra(b.amostraNaAlca);
    const el = elemento(comp[0].id);
    return { simbolo: el.simbolo, nm: el.linhas[0]?.nm ?? 589.59 };
  });

  // Demonstração narrada
  const DEMO = [
    { titulo: 'Segurança', fala: 'Confirmamos as fichas e o EPI: HCl 6 M é corrosivo e BaCl₂ é tóxico.', cam: 'geral' },
    { titulo: 'Chama azul', fala: 'Acendemos o bico de Bunsen e abrimos o anel de ar até a chama ficar azul não luminosa.', cam: 'bunsen' },
    { titulo: 'Limpar a alça', fala: 'Mergulhamos a alça no HCl e flambamos até sumir qualquer brilho amarelo de sódio.', cam: 'alca' },
    { titulo: 'Padrão de Na', fala: 'Com o espectroscópio apontado, o NaCl mostra o dubleto intenso em 589 nm.', cam: 'bunsen' },
    { titulo: 'Padrão de Ba', fala: 'O BaCl₂ mostra a linha de Ba I (553,6 nm) e faixas largas de BaOH/BaCl no verde.', cam: 'bunsen' },
    { titulo: 'Vermelha A', fala: 'Vermelha A tem só linhas finas em 670,8 e 610,4 nm: é lítio.', cam: 'bunsen' },
    { titulo: 'Vermelha B', fala: 'Vermelha B tem linha azul em 460,7 nm e faixas largas de SrOH/SrCl: é estrôncio.', cam: 'bunsen' },
    { titulo: 'Distinguir Li × Sr', fala: 'Confirmamos: a cor engana, mas o espectroscópio separa Li⁺ de Sr²⁺ sem dúvida.', cam: 'geral' },
    { titulo: 'Mistura Na + K', fala: 'O vidro azul de cobalto bloqueia o 589 nm do Na⁺ e revela o lilás do K⁺.', cam: 'bunsen' },
    { titulo: 'Confirmar mistura', fala: 'Confirmamos Na⁺ e K⁺ presentes na Mistura M.', cam: 'geral' },
    { titulo: 'Encerramento', fala: 'Fechamos o gás e recolhemos as soluções na bombona de metais pesados.', cam: 'geral' },
  ];
  const demo = new Demonstracao(b, DEMO);

  // Portal da lupa dentro da âncora 3D
  let lupaEl: HTMLDivElement | undefined = $state();
  $effect(() => {
    if (cena && lupaEl) cena.ancoraLupa.replaceChildren(lupaEl);
  });
</script>

<div class="palco-caixa">
  {#if erro}
    <p class="msg aviso" role="status">{erro}</p>
  {:else}
    <div class="barra-topo">
      <div class="atalhos" role="group" aria-label="Objetos da bancada">
        {#each OBJETOS as o}
          <button type="button" class="chip" aria-pressed={objetoSel?.id === o.id} onclick={() => jan.escolher(o.id)}>{o.nome}</button>
        {/each}
      </div>
      <div class="acoes-vista">
        <button type="button" class="chip" aria-pressed={painel === 'espectro'} onclick={() => (painel = painel === 'espectro' ? null : 'espectro')}>Espectroscópio</button>
        <button type="button" class="chip" aria-pressed={painel === 'desafios'} onclick={() => (painel = painel === 'desafios' ? null : 'desafios')}>Desafios</button>
        <button type="button" class="chip" aria-pressed={lupaVisivel} onclick={() => (lupaVisivel = !lupaVisivel)}>Lupa 3s–3p</button>
        <button type="button" class="chip" onclick={() => jan.verVisao('geral')}>Vista geral</button>
      </div>
    </div>

    {#if b.mensagem}
      <p class={`msg-palco ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
    {/if}

    <div class="palco" bind:this={palco}>
      {#if b.modo === 'demonstracao'}
        <ReprodutorDemonstracao
          bind:this={rep}
          passos={demo.passos()}
          aoCamera={(cam) => (cam === 'geral' ? jan.verVisao('geral') : jan.escolher(cam))}
          aoMudar={() => {}}
          aoFim={() => {}}
        />
      {/if}

      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if objetoSel?.id === 'bunsen'}
          <div class="acoes-obj">
            <button type="button" class="botao botao-principal" onclick={() => b.ligarGas(!b.gasLigado)}>
              {b.gasLigado ? 'Fechar gás' : 'Acender bico de Bunsen'}
            </button>
            <div class="regua-bloco">
              <span class="rot-regua">Anel de ar ({Math.round(b.ar * 100)}%)</span>
              <Regua min={0} max={1} passo={0.05} valor={b.ar} aoMudar={(v) => b.ajustarAr(v)} rotulo="Abertura do anel de ar" />
            </div>
            {#if b.gasLigado}
              <button type="button" class="botao botao-secundario" onclick={() => b.levarAChama()}>
                {b.amostraNaAlca ? `Levar ${amostraInfo?.rotulo} à chama` : 'Flambar alça na chama'}
              </button>
            {/if}
          </div>
        {:else if objetoSel?.id === 'alca'}
          <div class="acoes-obj">
            <button type="button" class="botao botao-secundario" onclick={() => b.molharHcl()}>Mergulhar no HCl 6 M</button>
            <button type="button" class="botao botao-principal" onclick={() => b.flambarAlca()}>Flambar na chama (limpar)</button>
            {#if b.amostraNaAlca}
              <button type="button" class="botao botao-principal" onclick={() => b.levarAChama()}>Levar {amostraInfo?.rotulo} à chama</button>
            {/if}
          </div>
        {:else if objetoSel?.id === 'frasco-hcl'}
          <div class="acoes-obj">
            <button type="button" class="botao botao-principal" onclick={() => b.molharHcl()}>Molhar a alça no HCl</button>
            <button type="button" class="botao botao-secundario" onclick={() => b.aproximarFrascoDaChama()}>Aproximar frasco da chama</button>
            <a class="link-ficha" href={dados.reagentes_seguranca.lista[0].url} target="_blank" rel="noopener">Ficha GHS (PubChem) ↗</a>
          </div>
        {:else if objetoSel?.id === 'estante'}
          <div class="grade-amostras">
            {#each AMOSTRAS as a}
              <button
                type="button"
                class="botao botao-secundario btn-amostra"
                aria-pressed={b.amostraNaAlca === a.id}
                onclick={() => { b.molharAmostra(a.id); if (b.gasLigado) b.levarAChama(); }}
              >
                {a.rotulo}
              </button>
            {/each}
          </div>
        {:else if objetoSel?.id === 'espectroscopio'}
          <div class="acoes-obj">
            <button type="button" class="botao botao-principal" onclick={() => { b.apontarEspectroscopio(!b.espectroscopioApontado); if (b.espectroscopioApontado) painel = 'espectro'; }}>
              {b.espectroscopioApontado ? 'Afastar espectroscópio' : 'Apontar para a chama'}
            </button>
            <button type="button" class="botao botao-secundario" onclick={() => (painel = 'espectro')}>Abrir escala 380–780 nm</button>
          </div>
        {:else if objetoSel?.id === 'cobalto'}
          <div class="acoes-obj">
            <button type="button" class="botao botao-principal" onclick={() => b.usarCobalto(!b.vidroCobalto)}>
              {b.vidroCobalto ? 'Retirar vidro azul' : 'Posicionar diante da chama'}
            </button>
          </div>
        {:else if objetoSel?.id === 'residuos'}
          <div class="acoes-obj">
            {#each TRATAMENTOS as t}
              <button type="button" class="botao botao-secundario" onclick={() => b.destinar(t.id)}>{t.nome}</button>
            {/each}
          </div>
        {/if}
      </JanelaDoObjeto>

      {#if painel === 'espectro'}
        <aside class="painel-flutuante" aria-label="Leitura do espectroscópio">
          <div class="painel-topo">
            <span>Leitura espectral</span>
            <button type="button" class="fechar-painel" aria-label="Fechar espectroscópio" onclick={() => (painel = null)}>×</button>
          </div>
          <EspectroChama {b} compacto />
        </aside>
      {:else if painel === 'desafios'}
        <aside class="painel-flutuante" aria-label="Responder desafios">
          <div class="painel-topo">
            <span>Desafios da bancada</span>
            <button type="button" class="fechar-painel" aria-label="Fechar desafios" onclick={() => (painel = null)}>×</button>
          </div>
          <div class="desafio-bloco">
            <strong>1. Duas chamas vermelhas (Li × Sr)</strong>
            <div class="linha-sel">
              <label>Vermelha A:
                <select bind:value={palpiteA}>
                  {#each ELEMENTOS as el}<option value={el.id}>{el.ion} ({el.nome})</option>{/each}
                </select>
              </label>
              <label>Vermelha B:
                <select bind:value={palpiteB}>
                  {#each ELEMENTOS as el}<option value={el.id}>{el.ion} ({el.nome})</option>{/each}
                </select>
              </label>
            </div>
            <button type="button" class="botao botao-principal" disabled={b.vermelhasResolvidas} onclick={() => b.identificarVermelhas(palpiteA, palpiteB)}>
              {b.vermelhasResolvidas ? 'Resolvido ✓' : 'Confirmar Vermelha A e B'}
            </button>
          </div>
          <div class="desafio-bloco">
            <strong>2. Mistura M (quais metais estão presentes?)</strong>
            <div class="linha-sel">
              <label><input type="checkbox" bind:checked={marcaNa} /> Na⁺ (589 nm)</label>
              <label><input type="checkbox" bind:checked={marcaK} /> K⁺ (766 / 404 nm)</label>
            </div>
            <button type="button" class="botao botao-principal" disabled={b.misturaResolvida} onclick={() => b.identificarMistura(marcaNa, marcaK)}>
              {b.misturaResolvida ? 'Resolvido ✓' : 'Confirmar Mistura M'}
            </button>
          </div>
        </aside>
      {/if}
    </div>

    <div hidden>
      <div bind:this={lupaEl}>
        <LupaChama corHex={b.corChamaHex} lambdaNm={lupaInfo.nm} simbolo={lupaInfo.simbolo} />
      </div>
    </div>
  {/if}
</div>

<style>
  .palco-caixa { display: grid; gap: var(--espaco-2); }
  .barra-topo { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--espaco-2); }
  .atalhos, .acoes-vista { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { min-height: 36px; padding: 4px 10px; border-radius: var(--raio-pilula); border: 1px solid var(--borda); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-legenda); cursor: pointer; }
  .chip[aria-pressed='true'] { background: var(--destaque-suave); border-color: var(--destaque); color: var(--destaque-texto); font-weight: 600; }
  .msg-palco { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); font-size: var(--tamanho-rotulo); }
  .msg-palco.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  .msg-palco.erro { background: var(--erro-suave); color: var(--erro); }
  .msg-palco.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg-palco.info { background: var(--fundo); color: var(--texto-secundario); }
  .acoes-obj { display: grid; gap: 8px; }
  .regua-bloco { display: grid; gap: 4px; }
  .rot-regua { font-size: var(--tamanho-legenda); color: var(--texto-secundario); }
  .grade-amostras { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
  .btn-amostra { padding: 6px 8px; font-size: var(--tamanho-legenda); }
  .link-ficha { font-size: var(--tamanho-legenda); color: var(--destaque-texto); }
  .painel-flutuante { position: absolute; right: 12px; bottom: 12px; z-index: 6; width: min(460px, calc(100% - 24px)); background: var(--superficie); border: 1px solid var(--borda); border-radius: var(--raio-md); padding: var(--espaco-3); box-shadow: 0 12px 30px rgb(0 0 0 / 0.25); display: grid; gap: var(--espaco-2); }
  .painel-topo { display: flex; justify-content: space-between; align-items: center; font-weight: 600; font-size: var(--tamanho-rotulo); }
  .fechar-painel { border: 0; background: transparent; color: var(--texto); font-size: 1.25rem; cursor: pointer; width: 32px; height: 32px; }
  .desafio-bloco { display: grid; gap: 6px; padding-top: 6px; border-top: 1px solid var(--borda); font-size: var(--tamanho-legenda); }
  .linha-sel { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .linha-sel select { font: inherit; padding: 4px 6px; border: 1px solid var(--borda); border-radius: var(--raio-sm); background: var(--superficie); color: var(--texto); }
</style>
