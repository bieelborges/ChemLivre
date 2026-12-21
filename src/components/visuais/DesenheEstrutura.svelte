<script lang="ts">
  // DesenheEstrutura.svelte — exercício "desenhe a molécula": o aluno desenha no JSME (BSD-3, public/vendor/jsme) e o desenho é
  // comparado com a resposta (grafo de átomos e ligações, src/lib/molgrafo.ts). O editor só carrega no clique (~1 MB).
  // A resposta esperada vem em SMILES e é lida pelo próprio JSME num editor invisível. Sem formulário de texto.
  import { comparar } from '../../lib/molgrafo';

  interface Desafio { nome: string; smiles: string; dica?: string; estereo?: boolean }
  let { desafios, descricao }: { desafios: Desafio[]; descricao: string } = $props();
  const uid = $props.id();
  const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

  let estado = $state<'fechado' | 'carregando' | 'pronto' | 'erro'>('fechado');
  let k = $state(0);
  let resultado = $state<'' | 'certo' | 'ligacoes' | 'errado' | 'vazio' | 'estereo'>('');
  let tentativas = $state(0);
  let editor: any = null;
  let alvo: any = null;
  const d = $derived(desafios[k]);

  function carregarScript(): Promise<void> {
    if ((window as any).JSApplet) return Promise.resolve();
    return new Promise((ok, falha) => {
      (window as any).jsmeOnLoad = () => ok();
      const s = document.createElement('script');
      s.src = `${BASE}/vendor/jsme/jsme.nocache.js`;
      s.onerror = () => falha(new Error('jsme'));
      document.head.appendChild(s);
      setTimeout(() => falha(new Error('tempo')), 20000);
    });
  }

  async function abrir() {
    estado = 'carregando';
    try {
      await carregarScript();
      const J = (window as any).JSApplet.JSME;
      const largura = Math.min(420, Math.max(260, (document.getElementById(`${uid}-caixa`)?.clientWidth ?? 360) - 4));
      editor = new J(`${uid}-jsme`, `${largura}px`, '340px', { options: 'nosearchinchikey', guicolor: '#ffffff' });
      alvo = new J(`${uid}-alvo`, '400px', '340px');
      (document.getElementById(`${uid}-caixa`) as any).__editor = editor; // para testes automáticos
      estado = 'pronto';
    } catch {
      estado = 'erro';
    }
  }

  function conferir() {
    tentativas += 1;
    const mol = editor.molFile();
    if (!mol || !/^\s*\d+\s*\d+/m.test(mol.split('\n')[3] ?? '') || /^\s*0\s+0/.test(mol.split('\n')[3] ?? '')) { resultado = 'vazio'; return; }
    alvo.readGenericMolecularInput(d.smiles);
    try {
      const v = comparar(mol, alvo.molFile());
      // com estereo: o SMILES canônico do JSME inclui @/@@ e E/Z lidos das cunhas e ligações; igual = mesma configuração
      resultado = v === 'certo' && d.estereo && editor.smiles() !== alvo.smiles() ? 'estereo' : v;
    } catch { resultado = 'errado'; }
  }
  function proximo() { k = (k + 1) % desafios.length; resultado = ''; tentativas = 0; editor?.reset(); }
  function limpar() { editor?.reset(); resultado = ''; }

  const msg: Record<string, string> = {
    vazio: 'Ainda não há nada desenhado. Use as ferramentas do editor para montar a molécula.',
    certo: 'Certo! É essa molécula.',
    estereo: 'A conectividade está certa, mas a estereoquímica não é a pedida: confira as cunhas e os tracejados (ou a geometria da dupla).',
    ligacoes: 'O esqueleto de átomos está certo, mas confira as ligações simples e duplas (e onde ficam as cargas).',
    errado: 'Ainda não é essa molécula: confira quantos átomos há, de quais elementos, e como estão ligados.',
  };
</script>

<section class="des" data-area="estrutura" role="group" aria-label="Exercício de desenho de estruturas" aria-describedby={`${uid}-d`}>
  <p class="enunciado"><strong>Desafio {k + 1} de {desafios.length}:</strong> desenhe {d.nome}.</p>
  {#if estado === 'fechado'}
    <button type="button" class="botao" onclick={abrir}>Abrir o editor de desenho</button>
    <p class="legenda">O editor (JSME) só é carregado agora, para não pesar a página.</p>
  {:else if estado === 'carregando'}
    <p role="status">Carregando o editor…</p>
  {:else if estado === 'erro'}
    <p role="alert">Não consegui carregar o editor. Verifique a conexão e tente de novo.</p>
    <button type="button" class="botao botao-secundario" onclick={abrir}>Tentar de novo</button>
  {/if}
  <div class="caixa" id={`${uid}-caixa`} hidden={estado !== 'pronto'}>
    <div id={`${uid}-jsme`}></div>
  </div>
  <div class="oculto-alvo" aria-hidden="true"><div id={`${uid}-alvo`}></div></div>
  {#if estado === 'pronto'}
    <div class="acoes">
      <button type="button" class="botao" onclick={conferir}>Conferir</button>
      <button type="button" class="botao botao-secundario" onclick={limpar}>Limpar</button>
      {#if resultado === 'certo' && desafios.length > 1}<button type="button" class="botao botao-secundario" onclick={proximo}>Próximo desafio</button>{/if}
    </div>
    <p class="msg" role="status">{resultado ? msg[resultado] : d.dica ?? 'Desenhe e toque em Conferir.'}{#if resultado === 'errado' && tentativas >= 2 && d.dica} Dica: {d.dica}{/if}</p>
    <p class="legenda">A conferência compara átomos e ligações{#if d.estereo} e também a configuração (cunhas, tracejados, E/Z){:else}; neste desafio ela não avalia a estereoquímica{/if}. As cargas formais são conferidas.</p>
  {/if}
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .des { display: grid; gap: var(--espaco-3); min-width: 0; max-width: 34rem; }
  .enunciado { margin: 0; }
  .caixa { border: 1px solid var(--borda); border-radius: var(--raio-md); overflow: auto; background: #fff; width: fit-content; max-width: 100%; }
  .caixa[hidden] { display: none; }
  .oculto-alvo { position: absolute; left: -9999px; top: 0; width: 400px; height: 340px; overflow: hidden; opacity: 0; pointer-events: none; }
  .acoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .msg { margin: 0; min-height: 3em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .legenda { margin: 0; font-size: var(--tamanho-legenda); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
