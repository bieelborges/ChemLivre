<script lang="ts">
  // ============================================================
  // TiposDeEtapa.svelte — cena "tipos de etapa" do módulo 14b: as etapas elementares numa grade larga.
  //
  // Cada cartão é um tipo de etapa com o que ele muda no metal: número de coordenação (NC), estado de oxidação (EO)
  // e contagem de elétrons (CE). Cada Δ é uma barra que cresce para a direita (+) ou para a esquerda (−) a partir
  // do zero, COM o número escrito ao lado (a cor nunca é a única pista). Os Δ vêm de TIPOS_DE_ETAPA
  // (src/data/organometalica.json): adição oxidativa e eliminação redutiva pela tabela do Miessler (p. 535);
  // os demais pelo texto e pelas legendas das Fig. 14.18 e 14.20 (p. 540, 544, 547). O "EO não muda" das etapas
  // sem oxidação é derivado pelo método A (o livro não o escreve etapa a etapa): a tela diz isso.
  // Tocar num cartão abre o cartão colado com a fonte e um exemplo tirado dos próprios ciclos (percursoDoCiclo).
  //
  // Teclado: os cartões são botões (Tab, Enter abre; Esc fecha).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { CICLOS, SIGLA_DO_TIPO, TIPOS_DE_ETAPA, formulaLegivel, percursoDoCiclo, sinal, type TipoDeEtapa } from '../../lib/organometalica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const EIXOS: { campo: 'd_NC' | 'd_EO' | 'd_CE'; rotulo: string }[] = [
    { campo: 'd_NC', rotulo: 'NC' },
    { campo: 'd_EO', rotulo: 'EO' },
    { campo: 'd_CE', rotulo: 'elétrons' },
  ];
  const MAX = 2; // maior |Δ| dos dados: a barra cheia vale 2

  /** Primeiro exemplo de cada tipo nos ciclos, numa etapa que o modelo confere. */
  function exemplo(tipo: string): string | null {
    for (const c of CICLOS) {
      const p = percursoDoCiclo(c);
      const t = p.transicoes.find((x) => x.tipo === tipo && x.situacao === 'confere');
      if (!t) continue;
      const de = p.nos.find((n) => n.chave === t.de)!;
      const para = p.nos.find((n) => n.chave === t.para)!;
      return `${c.nome.split(' (')[0].split(':')[0]}: ${formulaLegivel(de.especie)} (${de.estado!.CE} e⁻) → ${formulaLegivel(para.especie)} (${para.estado!.CE} e⁻)`;
    }
    return null;
  }

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<TipoDeEtapa | null>(null);
  function abrir(ev: MouseEvent, t: TipoDeEtapa) {
    sel = t;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
  const nomeCurto = (t: TipoDeEtapa) => t.nome.replace(/ \(.*\)$/, '');
  const texto = (v: number) => (v === 0 ? '0' : sinal(v));
</script>

<section class="tipos cartao" data-area="elementos" aria-label={descricao}>
  <ul class="grade">
    {#each TIPOS_DE_ETAPA as t (t.tipo)}
      <li>
        <button
          type="button"
          class="tipo"
          aria-label={`${t.nome}: NC ${texto(t.d_NC)}, estado de oxidação ${texto(t.d_EO)}, elétrons ${texto(t.d_CE)}`}
          onclick={(ev) => abrir(ev, t)}
        >
          <span class="cab"><span class="sigla">{SIGLA_DO_TIPO[t.tipo]}</span><span class="nome">{nomeCurto(t)}</span></span>
          {#each EIXOS as e}
            {@const v = t[e.campo]}
            <span class="linha" aria-hidden="true">
              <span class="eixo">{e.rotulo}</span>
              <span class="barra">
                <span class="zero"></span>
                {#if v !== 0}
                  <span class="cheio" class:neg={v < 0} style:width={`${(Math.abs(v) / MAX) * 50}%`}></span>
                {/if}
              </span>
              <span class="valor">{texto(v)}</span>
            </span>
          {/each}
        </button>
      </li>
    {/each}
  </ul>
  <p class="sec">Barra para a direita: aumenta; para a esquerda: diminui. EO 0 nas etapas sem oxidação é derivado pelo método A.</p>

  <CartaoItem bind:this={cartao} rotulo={sel ? `Etapa: ${sel.nome}` : 'Etapa'} titulo={sel?.nome ?? ''}>
    {#if sel}
      {@const ex = exemplo(sel.tipo)}
      <p>NC {texto(sel.d_NC)} · EO {texto(sel.d_EO)} · elétrons {texto(sel.d_CE)}.</p>
      {#if ex}<p><span class="sec">Nos ciclos:</span> {ex}</p>{:else}<p class="sec">Nenhum ciclo do módulo tem esta etapa com números.</p>{/if}
      {#if sel.nota}<p class="sec">{sel.nota}.</p>{/if}
      <p class="sec">Fonte: {sel.fonte}.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .tipos {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .grade {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
    gap: var(--espaco-2);
    margin: 0;
    padding: 0;
    list-style: none;
    min-width: 0;
  }
  .grade li {
    display: grid;
    min-width: 0;
  }
  .tipo {
    display: grid;
    gap: var(--espaco-1);
    align-content: start;
    min-width: 0;
    padding: var(--espaco-2) var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    text-align: left;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .tipo:hover {
    border-color: var(--area);
  }
  .tipo:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .cab {
    display: flex;
    align-items: baseline;
    gap: var(--espaco-2);
    min-height: 2.6rem;
  }
  .sigla {
    flex: none;
    min-width: 2.6rem;
    font-family: var(--fonte-mono);
    font-weight: 700;
    color: var(--area);
  }
  .nome {
    font-weight: 600;
  }
  .linha {
    display: grid;
    grid-template-columns: 4.2rem minmax(0, 1fr) 2rem;
    align-items: center;
    gap: var(--espaco-2);
  }
  .eixo {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .barra {
    position: relative;
    height: 0.75rem;
    background: var(--fundo);
    border-radius: var(--raio-pilula);
  }
  .zero {
    position: absolute;
    left: 50%;
    top: -2px;
    bottom: -2px;
    width: 2px;
    background: var(--texto-secundario);
  }
  .cheio {
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    background: var(--area);
    border-radius: 0 var(--raio-pilula) var(--raio-pilula) 0;
  }
  .cheio.neg {
    left: auto;
    right: 50%;
    background: var(--texto-secundario);
    border-radius: var(--raio-pilula) 0 0 var(--raio-pilula);
  }
  .valor {
    font-family: var(--fonte-mono);
    font-weight: 700;
    text-align: right;
  }
  @media (prefers-reduced-motion: no-preference) {
    .tipo {
      transition: border-color 0.15s;
    }
  }
</style>
