<script lang="ts" module>
  // ============================================================
  // PontosPKa.svelte — peça de desenho do EscalaPKa: um "gráfico de pontos" em linhas.
  // Cada linha é UM botão (espécie, valor); o ponto fica na posição do valor no eixo horizontal.
  // Por que linhas em vez de pontos soltos num eixo vertical: vários ácidos têm pKa quase igual
  // (HClO₄ −1,6 e HSCN −1,8; HClO₂ 1,94 e HSO₄⁻ 1,99) e os rótulos se atropelariam; em linhas nada se sobrepõe.
  // Só desenha e avisa (aoTocar); quem sabe a química é o EscalaPKa e o modelo.
  //
  // Props:
  //   linhas    [{ id, rotulo, x (null = sem valor), valorTexto, fundo, texto, nivelada? }]
  //   min, max, passo   o eixo (em unidades de pKa)
  //   zonaAte   se dado, pinta (hachurado) o trecho do eixo à esquerda desse valor (ex.: 0 = "nivelado na água")
  //   rotuloZona  texto da zona
  //   rotuloEixo  texto do eixo
  //   descricao   (obrigatório)
  //   aoTocar(id, elemento)
  // ============================================================
  export interface LinhaPontos {
    id: string;
    rotulo: string;
    x: number | null;
    valorTexto: string;
    fundo?: string;
    nivelada?: boolean;
    nota?: string;
  }
</script>

<script lang="ts">
  interface Props {
    linhas: LinhaPontos[];
    min: number;
    max: number;
    passo?: number;
    zonaAte?: number | null;
    rotuloZona?: string;
    rotuloEixo?: string;
    descricao: string;
    aoTocar?: (id: string, el: HTMLElement) => void;
  }
  let { linhas, min, max, passo = 2, zonaAte = null, rotuloZona = '', rotuloEixo = 'pKa', descricao, aoTocar }: Props = $props();

  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const marcas = $derived.by(() => {
    const m: number[] = [];
    for (let v = Math.ceil(min / passo) * passo; v <= max + 1e-9; v += passo) m.push(Number(v.toFixed(6)));
    return m;
  });

  // ↑ ↓ passam de linha em linha
  function aoTeclar(ev: KeyboardEvent) {
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
    const botoes = [...(ev.currentTarget as HTMLElement).closest('.pontos')!.querySelectorAll<HTMLElement>('button.linha')];
    const i = botoes.indexOf(ev.currentTarget as HTMLElement);
    const alvo = botoes[Math.max(0, Math.min(botoes.length - 1, i + (ev.key === 'ArrowDown' ? 1 : -1)))];
    if (alvo) {
      ev.preventDefault();
      alvo.focus();
    }
  }
</script>

<div class="pontos" role="group" aria-label={descricao}>
  {#each linhas as l (l.id)}
    <button type="button" class="linha" class:nivelada={l.nivelada} aria-label={`${l.rotulo}: ${l.valorTexto}${l.nivelada ? ', nivelado em água' : ''}`} onkeydown={aoTeclar} onclick={(ev) => aoTocar?.(l.id, ev.currentTarget)}>
      <span class="rotulo">{l.rotulo}</span>
      <span class="faixa" aria-hidden="true">
        {#if zonaAte !== null}<span class="zona" style={`width: ${pct(zonaAte)}%`}></span>{/if}
        {#if l.x !== null}
          <span class="ponto" style={`left: ${pct(l.x)}%; ${l.fundo ? `background: ${l.fundo};` : ''}`}></span>
          <span class="valor" class:inverso={pct(l.x) > 70} style={`left: ${pct(l.x)}%`}>{l.valorTexto}</span>
        {:else}
          <span class="sem-valor">{l.valorTexto}</span>
        {/if}
      </span>
    </button>
  {/each}
  <div class="eixo" aria-hidden="true">
    <span></span>
    <span class="regua">
      {#each marcas as m}<span style={`left: ${pct(m)}%`}>{m}</span>{/each}
    </span>
  </div>
  <div class="eixo" aria-hidden="true">
    <span></span>
    <span class="nome-eixo">{rotuloEixo}{#if zonaAte !== null && rotuloZona} · zona hachurada: {rotuloZona}{/if}</span>
  </div>
</div>

<style>
  .pontos {
    display: grid;
    gap: 0;
  }
  .linha {
    display: grid;
    grid-template-columns: minmax(4.5rem, 7.5rem) 1fr;
    align-items: center;
    gap: var(--espaco-2);
    min-height: 1.75rem; /* linhas compactas: 30+ espécies sem rolagem longa */
    padding: 0 var(--espaco-1);
    font: inherit;
    text-align: left;
    color: var(--texto);
    background: none;
    border: var(--borda-fina) solid transparent;
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  @media (max-width: 520px) {
    .linha {
      min-height: 2.75rem;
    }
  }
  .linha:hover {
    background: var(--area-suave);
  }
  .linha:focus-visible {
    outline: var(--contorno-foco) solid var(--texto);
    outline-offset: 1px;
  }
  .rotulo {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-formula);
  }
  .faixa {
    position: relative;
    height: 1.25rem;
    margin-inline: 0.75rem;
    border-bottom: var(--borda-fina) solid var(--borda);
  }
  .zona {
    position: absolute;
    inset-block: 0;
    left: 0;
    background: repeating-linear-gradient(135deg, var(--area-suave) 0 4px, var(--superficie) 4px 8px);
    border-right: 2px dashed var(--area);
  }
  .ponto {
    position: absolute;
    top: 50%;
    width: 0.8rem;
    height: 0.8rem;
    transform: translate(-50%, -50%);
    background: var(--area);
    border: 2px solid var(--area);
    border-radius: 50%;
    transition: left 400ms ease;
  }
  .valor {
    position: absolute;
    top: 50%;
    transform: translate(0.9rem, -50%);
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    white-space: nowrap;
    color: var(--texto);
    transition: left 400ms ease;
    opacity: 0; /* o valor aparece ao passar o mouse ou focar a linha */
  }
  .linha:hover .valor,
  .linha:focus-visible .valor {
    opacity: 1;
  }
  .valor.inverso {
    transform: translate(calc(-100% - 0.9rem), -50%);
  }
  .sem-valor {
    position: absolute;
    top: 50%;
    left: 0;
    transform: translateY(-50%);
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .eixo {
    display: grid;
    grid-template-columns: minmax(4.5rem, 7.5rem) 1fr;
    gap: var(--espaco-2);
    padding: 0 var(--espaco-1);
  }
  .regua {
    position: relative;
    height: 1.25rem;
    margin-inline: 0.75rem;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .regua span {
    position: absolute;
    transform: translateX(-50%);
  }
  .nome-eixo {
    margin-inline: 0.75rem;
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .linha {
    position: relative;
  }
  @media (prefers-reduced-motion: reduce) {
    .ponto,
    .valor {
      transition: none;
    }
  }
</style>
