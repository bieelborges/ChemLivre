<script lang="ts">
  // ============================================================
  // ListaSeguranca.svelte — segurança em UMA linha por reagente (nome, fórmula, pictogramas GHS
  // miniatura, link PubChem). Recolhida por padrão. Os pictogramas aqui são ícones simplificados
  // (losango vermelho + símbolo); a classificação oficial é a do link e da FISPQ do fornecedor.
  // ============================================================
  import { formulaUnicode } from '../../../lib/formula-unicode';

  interface Reagente {
    nome: string;
    formula: string;
    ghs: string[];
    cid?: string | null;
    url: string;
  }
  interface Props {
    reagentes: Reagente[];
    confirmado: boolean;
    aoConfirmar: () => void;
  }
  let { reagentes, confirmado, aoConfirmar }: Props = $props();

  const GHS: Record<string, { s: string; nome: string }> = {
    GHS01: { s: '✹', nome: 'explosivo' },
    GHS02: { s: '♨', nome: 'inflamável' },
    GHS03: { s: '◎', nome: 'oxidante' },
    GHS04: { s: '⬮', nome: 'gás sob pressão' },
    GHS05: { s: '⚗', nome: 'corrosivo' },
    GHS06: { s: '☠', nome: 'toxicidade aguda' },
    GHS07: { s: '!', nome: 'nocivo ou irritante' },
    GHS08: { s: '✚', nome: 'perigo à saúde' },
    GHS09: { s: '✿', nome: 'perigoso ao meio ambiente' },
  };
  const info = (c: string) => GHS[c.toUpperCase()] ?? { s: '?', nome: c };
  const fmtCid = (c?: string | null) => (c && /^\d+$/.test(c) ? `CID ${c}` : null);
</script>

<details class="seguranca">
  <summary>
    <span class="escudo" aria-hidden="true">⛑</span> Segurança ({reagentes.length} reagentes)
    {#if confirmado}<span class="ok">✓ fichas vistas</span>{/if}
  </summary>
  <ul class="lista">
    {#each reagentes as r}
      <li>
        <span class="nome">{r.nome}</span>
        <span class="formula">{formulaUnicode(r.formula)}</span>
        <span class="picto">
          {#each r.ghs as c}{@const g = info(c)}<svg class="ghs" viewBox="0 0 28 28" role="img" aria-label="{c}: {g.nome}"><title>{c}: {g.nome}</title><polygon points="14,1.5 26.5,14 14,26.5 1.5,14" fill="#fff" stroke="#c8281e" stroke-width="3" /><text x="14" y="19" text-anchor="middle" font-size="14" font-weight="700" fill="#111">{g.s}</text></svg>{:else}<span class="legenda">sem pictograma</span>{/each}
        </span>
        <a class="ficha" href={r.url} target="_blank" rel="noopener" aria-label="Ficha de {r.nome} no PubChem (abre em outra aba)">
          PubChem ↗{#if fmtCid(r.cid)}<span class="cid"> {fmtCid(r.cid)}</span>{/if}
        </a>
      </li>
    {/each}
  </ul>
  <div class="rodape">
    <p class="legenda">A classificação oficial está no link e na FISPQ do fornecedor.</p>
    <button type="button" class="botao botao-secundario" onclick={aoConfirmar} disabled={confirmado}>{confirmado ? '✓ Li as fichas' : 'Li as fichas'}</button>
  </div>
</details>

<style>
  .seguranca { border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-sm); background: var(--superficie); }
  summary { cursor: pointer; padding: var(--espaco-2) var(--espaco-3); min-height: var(--altura-toque); display: flex; align-items: center; gap: var(--espaco-2); font-weight: 600; color: var(--texto); }
  summary:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: 2px; border-radius: var(--raio-sm); }
  .ok { margin-left: auto; font-weight: 500; font-size: var(--tamanho-legenda); color: var(--acidos); }
  .lista { list-style: none; margin: 0; padding: 0 var(--espaco-3); }
  li { display: grid; grid-template-columns: minmax(7rem, 1.4fr) minmax(5rem, 1fr) auto auto; align-items: center; gap: var(--espaco-2) var(--espaco-3); padding: var(--espaco-1) 0; border-top: var(--borda-fina) solid var(--borda); font-size: var(--tamanho-rotulo); }
  .formula { font-family: var(--fonte-mono); color: var(--texto-secundario); }
  .picto { display: inline-flex; gap: var(--espaco-1); min-width: 3.4rem; }
  .ghs { width: 28px; height: 28px; flex: none; }
  .ficha { color: var(--destaque-texto); white-space: nowrap; min-height: var(--altura-toque); display: inline-flex; align-items: center; }
  .cid { margin-left: var(--espaco-1); color: var(--texto-secundario); font-size: var(--tamanho-legenda); }
  .rodape { display: flex; gap: var(--espaco-3); align-items: center; justify-content: space-between; flex-wrap: wrap; padding: var(--espaco-2) var(--espaco-3) var(--espaco-3); }
  .rodape p { margin: 0; }
  @media (max-width: 640px) {
    li { grid-template-columns: 1fr auto; }
    .formula { grid-column: 1; }
    .picto { grid-column: 1; grid-row: 3; }
    .ficha { grid-column: 2; grid-row: 1 / span 3; }
  }
</style>
