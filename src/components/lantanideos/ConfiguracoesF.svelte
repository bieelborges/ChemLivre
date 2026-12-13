<script lang="ts">
  // ============================================================
  // ConfiguracoesF.svelte — cena "configurações 4f e 5f": as duas fileiras do bloco f (La–Lu e Ac–Lr)
  // numa grade LARGA (uma coluna por elemento, como na tabela periódica).
  //
  // Cada casa mostra o símbolo e uma régua de 14 tracinhos: quantos elétrons f há (o número também aparece,
  // a cor nunca é a única pista). Um selo "d" (ou "p", no Lr) marca quem tem um elétron fora do f no átomo neutro.
  // O seletor troca "átomo neutro" ↔ "íon M³⁺": no íon, o 5d/6s some e sobra 4fⁿ (Housecroft Tab. 24.1, p. 742).
  // Tocar numa casa abre o cartão colado a ela: configurações, estados de oxidação (actinídeos, Tab. 24.2, p. 743)
  // e as notas de divergência (Lr: CRC × Housecroft; Pa: a tabela impressa não destaca nenhum estado).
  //
  // Teclado: seletor com ← →; casas são botões (Tab, Enter abre; Esc fecha).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    ACTINIDEOS,
    FONTE_CONFIGURACOES,
    LANTANIDEOS,
    configuracaoExibida,
    configuracaoLegivel,
    eletronsF,
    estadosActinideo,
    lerConfiguracao,
  } from '../../lib/lantanideos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  type Modo = 'atomo' | 'ion';
  let modo = $state<Modo>('atomo');

  interface Casa {
    simbolo: string;
    nome: string;
    Z: number;
    serie: '4f' | '5f';
    atomo: string;
    M3: string;
    M2: string | null;
    M4: string | null;
    nota: string | null;
  }
  const casa = (e: { simbolo: string; nome: string; Z: number; M3: string; M4: string | null; M2?: string | null }, serie: '4f' | '5f'): Casa => {
    const ex = configuracaoExibida(e.simbolo);
    return { simbolo: e.simbolo, nome: e.nome, Z: e.Z, serie, atomo: ex.config, M3: e.M3, M2: e.M2 ?? null, M4: e.M4, nota: ex.nota };
  };
  const FILEIRAS: { serie: '4f' | '5f'; titulo: string; casas: Casa[] }[] = [
    { serie: '4f', titulo: 'Lantanídeos (4f)', casas: LANTANIDEOS.map((l) => casa(l, '4f')) },
    { serie: '5f', titulo: 'Actínio e actinídeos (5f)', casas: ACTINIDEOS.map((a) => casa(a, '5f')) },
  ];

  /** o elétron "fora do f" no átomo neutro (d ou p), para o selo */
  function fora(c: Casa): string | null {
    const s = lerConfiguracao(c.atomo).subcamadas.find((x) => (x.letra === 'd' || x.letra === 'p') && x.eletrons > 0);
    return s ? s.nome : null;
  }
  const nF = (c: Casa) => eletronsF(modo === 'atomo' ? c.atomo : c.M3);

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<Casa | null>(null);
  function abrir(ev: MouseEvent, c: Casa) {
    sel = c;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
  function teclaModo(ev: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) return;
    ev.preventDefault();
    modo = modo === 'atomo' ? 'ion' : 'atomo';
    (ev.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
  }
  const fmtEstado = (k: number) => `+${k}`;
</script>

<section class="configs cartao" data-area="elementos" aria-label={descricao}>
  <div class="topo">
    <span class="rot" id="rot-modo">Mostrar</span>
    <div class="seletor" role="radiogroup" aria-labelledby="rot-modo">
      {#each [{ m: 'atomo', t: 'Átomo neutro' }, { m: 'ion', t: 'Íon M³⁺' }] as op}
        <button type="button" role="radio" aria-checked={modo === op.m} tabindex={modo === op.m ? 0 : -1} onclick={() => (modo = op.m as Modo)} onkeydown={teclaModo}>{op.t}</button>
      {/each}
    </div>
  </div>

  {#each FILEIRAS as f}
    <div class="fileira">
      <span class="rot">{f.titulo}</span>
      <div class="grade" role="list" aria-label={f.titulo}>
        {#each f.casas as c (c.simbolo)}
          {@const n = nF(c)}
          {@const foraF = modo === 'atomo' ? fora(c) : null}
          <div role="listitem">
            <button
              type="button"
              class="casa"
              class:ativa={sel?.simbolo === c.simbolo}
              aria-label={`${c.nome}: ${modo === 'atomo' ? 'átomo' : 'íon 3+'} com ${n} elétrons ${f.serie}${foraF ? `, e elétron em ${foraF}` : ''}`}
              onclick={(ev) => abrir(ev, c)}
            >
              <span class="z">{c.Z}</span>
              <span class="simb">{c.simbolo}</span>
              <span class="regua" aria-hidden="true">
                {#each Array(14) as _, k}<i class:cheio={k < n}></i>{/each}
              </span>
              <span class="n mono" aria-hidden="true">{f.serie}<sup>{n}</sup></span>
              {#if foraF}<span class="selo" aria-hidden="true">{foraF.slice(1)}</span>{/if}
            </button>
          </div>
        {/each}
      </div>
    </div>
  {/each}

  <p class="sec">
    Régua: 14 lugares f; o selo d (ou p) marca um elétron fora do f no átomo neutro. {FONTE_CONFIGURACOES.split('(')[0].trim()}, p. 742.
  </p>

  <CartaoItem bind:this={cartao} rotulo={sel ? `Configuração: ${sel.nome}` : 'Configuração'} titulo={sel ? `${sel.nome} (Z = ${sel.Z})` : ''}>
    {#if sel}
      <p>Átomo: <span class="mono">{configuracaoLegivel(sel.atomo)}</span></p>
      <p>M³⁺: <span class="mono">{configuracaoLegivel(sel.M3)}</span></p>
      {#if sel.serie === '4f'}
        {#if sel.M2}<p>M²⁺: <span class="mono">{configuracaoLegivel(sel.M2)}</span></p>{/if}
        {#if sel.M4}<p>M⁴⁺: <span class="mono">{configuracaoLegivel(sel.M4)}</span></p>{/if}
        <p class="sec">Housecroft Tab. 24.1, p. 742 (íons M²⁺ e M⁴⁺ só onde o livro os lista).</p>
      {:else}
        {@const e = estadosActinideo(sel.simbolo)}
        <p>
          Estados de oxidação:
          {#each e.estados as k, j}<span class="mono" class:forte={e.maisEstaveis.includes(k)}>{fmtEstado(k)}</span>{j < e.estados.length - 1 ? ', ' : ''}{/each}
        </p>
        <p class="sec">
          {#if e.maisEstaveis.length}Em negrito, o mais estável ({e.maisEstaveis.map(fmtEstado).join(' e ')}).{:else}A tabela impressa não destaca nenhum estado como o mais estável para o Pa.{/if}
          Housecroft Tab. 24.2, p. 743.
        </p>
      {/if}
      {#if sel.nota}<p class="sec">{sel.nota}</p>{/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .configs {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2) var(--espaco-3);
  }
  .rot {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .forte {
    font-weight: 800;
    color: var(--texto);
    text-decoration: underline;
  }
  .seletor {
    display: inline-flex;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    padding: 2px;
  }
  .seletor button {
    min-height: var(--altura-toque);
    min-width: 9rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: none;
    border: 0;
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .seletor button[aria-checked='true'] {
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--area);
  }
  .fileira {
    display: grid;
    gap: var(--espaco-1);
  }
  .grade {
    display: grid;
    grid-template-columns: repeat(15, minmax(0, 1fr));
    gap: var(--espaco-1);
  }
  @media (max-width: 760px) {
    .grade {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
  }
  .casa {
    position: relative;
    display: grid;
    justify-items: center;
    gap: 2px;
    width: 100%;
    min-height: var(--altura-toque);
    padding: var(--espaco-1) 2px;
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .casa:hover,
  .casa.ativa {
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .casa:focus-visible,
  .seletor button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .z {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .simb {
    font-family: var(--fonte-titulo);
    font-size: var(--tamanho-h3);
    line-height: 1;
  }
  .regua {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 1px;
    width: 100%;
    max-width: 2.6rem;
  }
  .regua i {
    display: block;
    height: 4px;
    border: 1px solid var(--area);
    border-radius: 1px;
  }
  .regua i.cheio {
    background: var(--area);
  }
  .n :global(sup) {
    font-size: 12px; /* o expoente não desce de 12 px */
    line-height: 0;
  }
  .n {
    font-size: var(--tamanho-legenda);
  }
  .selo {
    position: absolute;
    top: 2px;
    right: 2px;
    padding: 0 3px;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    font-weight: 700;
    color: var(--area);
    background: var(--area-suave);
    border-radius: 4px;
  }
</style>
