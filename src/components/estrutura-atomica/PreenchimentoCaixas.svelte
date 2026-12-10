<script lang="ts">
  // ============================================================
  // PreenchimentoCaixas.svelte — "Preenchendo: Aufbau, Hund e Pauli" (cena "ordem-de-preenchimento" do módulo 1).
  // O aluno ARRASTA setas ↑ ↓ até as caixas (ou toca nas metades, ou usa o teclado) e confere; o erro abre num cartão
  // COLADO ao subnível errado, com a regra e a página. Desenho: DiagramaCaixas (biblioteca genérica). Regras e resposta:
  // src/lib/estrutura-atomica-caixas.ts (testado, com controles plantados). Configurações: CRC 84ª ed., p. 1-19/1-20.
  //
  // Botões: "Próximo elétron" (modo guiado: põe UM elétron onde ele vai, na ordem n + ℓ e com Hund), "Conferir",
  // "Recomeçar" e "Mostrar a resposta". Cr e Cu (exceções) têm atalho: o cartão mostra a configuração esperada pela regra
  // n + ℓ, riscada, ao lado da observada, com o aviso do Miessler (p. 34–35) de que "semipreenchido" explica pouco.
  //
  // Props:
  //   elemento   símbolo ao abrir (padrão 'N')
  //   zMax       maior Z escolhível (padrão 36)
  //   descricao  (obrigatório) frase para leitor de tela
  // ============================================================
  import { untrack } from 'svelte';
  import DiagramaCaixas, { type MarcaCaixa } from '../visuais/DiagramaCaixas.svelte';
  import type { Ocupacao } from '../../lib/diagrama-energia';
  import { comSobrescritos, porSimbolo, porZ } from '../../lib/estrutura-atomica';
  import {
    PAGINAS,
    conferirCaixas,
    excecao,
    ocupacaoFundamental,
    ocupacaoVaziaDoElemento,
    proximoEletron,
    subniveisDoDiagrama,
  } from '../../lib/estrutura-atomica-caixas';

  interface Props {
    elemento?: string;
    zMax?: number;
    descricao: string;
  }
  let { elemento = 'N', zMax = 36, descricao }: Props = $props();

  let Z = $state(untrack(() => porSimbolo(elemento)?.Z ?? 7));
  let ocupacao = $state<Ocupacao>(ocupacaoVaziaDoElemento(untrack(() => Z)));
  let marcas = $state<Record<string, MarcaCaixa>>({});
  let mensagem = $state<{ tipo: 'certo' | 'aviso' | 'info'; texto: string } | null>(null);
  let sugestao = $state<ReturnType<typeof proximoEletron>>(null);
  let diagrama: DiagramaCaixas | undefined = $state();

  const el = $derived(porZ(Z)!);
  const subs = $derived(subniveisDoDiagrama(Z));
  const ex = $derived(excecao(Z));
  const colocados = $derived(Object.values(ocupacao).flat().flat().filter((v) => v !== 0).length);

  function irPara(novoZ: number) {
    Z = Math.min(zMax, Math.max(1, novoZ));
    recomecar();
  }
  function recomecar() {
    ocupacao = ocupacaoVaziaDoElemento(Z);
    marcas = {};
    mensagem = null;
    sugestao = null;
  }
  function aoMudar(nova: Ocupacao) {
    ocupacao = nova;
    marcas = {}; // mexeu: os avisos antigos saem (o aluno confere de novo)
    mensagem = null;
    sugestao = null;
  }

  const TITULO = { pauli: 'Pauli', hund: 'Regra de Hund', aufbau: 'Aufbau (ordem n + ℓ)', excecao: 'Uma exceção', contagem: 'Contagem' } as const;
  function conferir() {
    const r = conferirCaixas(Z, ocupacao);
    if (r.certo) {
      marcas = {};
      mensagem = {
        tipo: 'certo',
        texto: `Confere: ${el.nome}, ${comSobrescritos(el.configuracao)} (configuração observada; CRC, p. 1-19/1-20).${ex ? ` Repare: a ordem n + ℓ daria ${ex.esperada}; o ${el.simbolo} é uma exceção.` : ''}`,
      };
      return;
    }
    // cada problema vira uma marca "!" colada ao subnível; o de contagem (sem subnível) vira mensagem
    const novas: Record<string, MarcaCaixa> = {};
    for (const p of r.problemas) {
      if (!p.subnivel) continue;
      const ja = novas[p.subnivel];
      novas[p.subnivel] = { titulo: TITULO[p.regra], texto: ja ? `${ja.texto} ${p.texto}` : p.texto, tipo: p.regra === 'excecao' ? 'info' : 'aviso' };
    }
    marcas = novas;
    const geral = r.problemas.find((p) => !p.subnivel);
    mensagem = geral ? { tipo: 'aviso', texto: geral.texto } : { tipo: 'aviso', texto: 'Toque no ! ao lado do subnível marcado para ver o porquê.' };
    const primeiro = r.problemas.find((p) => p.subnivel)?.subnivel;
    if (primeiro) diagrama?.abrirMarca(primeiro);
  }
  function proximo() {
    const p = proximoEletron(Z, ocupacao);
    if (!p) {
      conferir();
      return;
    }
    const nova = JSON.parse(JSON.stringify(ocupacao)) as Ocupacao;
    nova[p.subnivel][p.orbital][p.vaga] = p.spin;
    ocupacao = nova;
    marcas = {};
    sugestao = p;
    mensagem = {
      tipo: 'info',
      texto: `Elétron ${colocados} de ${Z}: no ${p.subnivel}${p.vaga === 0 ? (subs.find((s) => s.id === p.subnivel)!.orbitais > 1 ? ', numa caixa vazia, spin ↑ (Hund: espalhar antes de emparelhar)' : ', spin ↑') : ', emparelhando com spin oposto (Pauli)'}.`,
    };
  }
  function mostrarResposta() {
    ocupacao = ocupacaoFundamental(Z);
    marcas = {};
    sugestao = null;
    mensagem = { tipo: 'info', texto: `Resposta: ${comSobrescritos(el.configuracao)}.${ex ? ` Pela ordem n + ℓ seria ${ex.esperada}: o ${el.simbolo} é uma exceção.` : ''}` };
  }
</script>

<div class="preenchimento" data-area="estrutura">
  <div class="topo">
    <div class="escolha" role="group" aria-label="Escolher o elemento">
      <button type="button" class="botao botao-secundario passo" aria-label="Elemento anterior (Z − 1)" disabled={Z <= 1} onclick={() => irPara(Z - 1)}>−</button>
      <span class="elemento" aria-live="polite"><strong>{el.nome}</strong> <span class="mono">Z = {Z}</span><br /><span class="legenda">{colocados} de {Z} elétrons</span></span>
      <button type="button" class="botao botao-secundario passo" aria-label="Próximo elemento (Z + 1)" disabled={Z >= zMax} onclick={() => irPara(Z + 1)}>+</button>
    </div>
    <div class="atalhos" role="group" aria-label="Exceções à ordem n + ℓ">
      <span class="rotulo">Exceções:</span>
      <button type="button" class="pilula" aria-pressed={Z === 24} onclick={() => irPara(24)}>Cr</button>
      <button type="button" class="pilula" aria-pressed={Z === 29} onclick={() => irPara(29)}>Cu</button>
    </div>
  </div>

  <div class="acoes">
    <button type="button" class="botao botao-principal" onclick={conferir}>Conferir</button>
    <button type="button" class="botao botao-secundario" onclick={proximo}>Próximo elétron</button>
    <button type="button" class="botao botao-secundario" onclick={recomecar}>Recomeçar</button>
    <button type="button" class="botao botao-secundario" onclick={mostrarResposta}>Mostrar a resposta</button>
  </div>

  <DiagramaCaixas
    bind:this={diagrama}
    subniveis={subs}
    {ocupacao}
    {aoMudar}
    {marcas}
    destaque={sugestao}
    descricao={`${descricao} Elemento: ${el.nome}, ${Z} elétrons para colocar.`}
  />

  {#if mensagem}
    <p class={`mensagem ${mensagem.tipo}`} aria-live="polite">{mensagem.texto}</p>
  {/if}
  {#if ex && (mensagem?.tipo === 'certo' || Object.values(marcas).some((m) => m.tipo === 'info') || mensagem?.texto.startsWith('Resposta'))}
    <p class="excecao">
      <span class="riscado mono" aria-label={`Esperado pela regra n + ℓ: ${ex.esperada}`}>{ex.esperada}</span>
      <span aria-hidden="true">→</span>
      <strong class="mono">{ex.observada}</strong> (observada)
      <span class="legenda">"Semipreenchido é mais estável" explica pouco: pesam a energia de troca e a repulsão ({PAGINAS.excecao}).</span>
    </p>
  {/if}
</div>

<style>
  .preenchimento {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .escolha {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .acoes button {
    min-width: 9rem; /* posição e largura estáveis dos botões */
  }
  .atalhos,
  .acoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .passo {
    min-width: var(--altura-toque);
    padding: 0;
    font-size: var(--tamanho-h3);
  }
  .elemento {
    flex: none;
    width: 10rem; /* largura fixa: o − e o + não mudam de lugar com o nome do elemento */
    text-align: center;
  }
  .pilula {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    color: var(--area);
    font-weight: 600;
  }
  .mensagem {
    margin: 0;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
  }
  .mensagem.certo,
  .mensagem.info {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
  .mensagem.aviso {
    background: var(--aviso-suave);
    color: var(--aviso);
  }
  .excecao {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--espaco-1) var(--espaco-2);
    margin: 0;
  }
  .riscado {
    text-decoration: line-through;
    text-decoration-thickness: 2px;
    color: var(--texto-secundario);
  }
</style>
