<script lang="ts">
  // Cena 6: titulação com NaOH 0,1000 mol/L; compara os mols adicionados com os necessários.
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import { estadoTitulacao } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao }: { descricao: string } = $props();
  let id = $state('hcl');
  let v = $state(0);
  const t = $derived(dados.titulacoes.find((x) => x.id === id)!);
  const e = $derived(estadoTitulacao({ cTitulante_mol_L: dados.c_titulante_mol_L, vTitulante_mL: v, cAnalito_mol_L: t.c_analito_mol_L, vAnalito_mL: t.v_analito_mL, coefTitulante: t.coef_titulante, coefAnalito: t.coef_analito }));
  const fmt = (x: number, c = 2) => x.toFixed(c).replace('.', ',');
  const pct = $derived(Math.min(100, (e.molsTitulante / e.molsTitulanteNecessarios) * 100));
  const mensagem = $derived(
    e.estado === 'antes' ? `Falta base: ainda há ácido sem reagir (faltam ${fmt(-e.excesso_mol * 1000)} mmol de NaOH).`
    : e.estado === 'equivalencia' ? 'Ponto de equivalência: a base adicionada reage exatamente com todo o ácido.'
    : `Passou: sobram ${fmt(e.excesso_mol * 1000)} mmol de NaOH sem reagir.`,
  );
  function somar(d: number) { v = Math.max(0, Math.min(60, Math.round((v + d) * 100) / 100)); }
</script>

<section class="tit" data-area="solidos" aria-label="Titulação até o ponto de equivalência">
  <div class="grupo" role="group" aria-label="Analito">
    {#each dados.titulacoes as x (x.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={id === x.id} onclick={() => { id = x.id; v = 0; }}>{x.nome}</button>
    {/each}
  </div>
  <p class="dado">{fmt(t.v_analito_mL)} mL de {t.analito} {fmt(t.c_analito_mol_L, 4)} mol L⁻¹ · titulante NaOH {fmt(dados.c_titulante_mol_L, 4)} mol L⁻¹ · razão {t.coef_analito} : {t.coef_titulante}.</p>
  <div class="grupo" role="group" aria-label="Adicionar titulante">
    <button type="button" class="botao botao-secundario" onclick={() => somar(5)}>+5 mL</button>
    <button type="button" class="botao botao-secundario" onclick={() => somar(1)}>+1 mL</button>
    <button type="button" class="botao botao-secundario" onclick={() => somar(0.1)}>+0,1 mL</button>
    <button type="button" class="botao botao-secundario" onclick={() => somar(-0.1)}>−0,1 mL</button>
    <button type="button" class="botao botao-secundario" onclick={() => (v = 0)}>Zerar</button>
  </div>
  <div class="barra" role="img" aria-label={`NaOH adicionado: ${fmt(pct, 0)} por cento do necessário`}>
    <div class="cheio" class:ok={e.estado === 'equivalencia'} class:passou={e.estado === 'depois'} style={`width:${pct}%`}></div>
  </div>
  <div class="resultado" role="status" aria-live="polite">
    <strong>Adicionado: {fmt(v)} mL ({fmt(e.molsTitulante * 1000)} mmol de NaOH; necessários {fmt(e.molsTitulanteNecessarios * 1000)} mmol).</strong>
    <span>{mensagem}</span>
  </div>
</section>

<style>
  .tit { display: grid; gap: var(--espaco-3); min-width: 0; }
  .dado { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .barra { height: 1.25rem; border: 2px solid var(--area); border-radius: var(--raio-md); overflow: hidden; }
  .cheio { height: 100%; background: var(--area); opacity: 0.55; }
  .cheio.ok { opacity: 1; }
  .cheio.passou { background: var(--texto-secundario); opacity: 1; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
