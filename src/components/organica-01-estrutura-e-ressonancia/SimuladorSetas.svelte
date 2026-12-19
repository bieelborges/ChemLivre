<script lang="ts">
  // Cena 4: o aluno liga um ponto de partida (De) a um ponto de chegada (Para); o modelo valida a seta curva.
  import { validarSetaCurva, type TipoSitio, type ErroSeta } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao }: { descricao: string } = $props();
  const SITIOS: { id: string; texto: string; tipo: TipoSitio }[] = [
    { id: 'o-oh', texto: 'Par isolado do O do OH⁻', tipo: 'par-isolado' },
    { id: 'o-eter', texto: 'Par isolado do O do éter dimetílico', tipo: 'par-isolado' },
    { id: 'pi', texto: 'Ligação π do eteno', tipo: 'ligacao-pi' },
    { id: 'h-hcl', texto: 'H do HCl', tipo: 'proton-acido' },
    { id: 'b-bf3', texto: 'Orbital vazio do B no BF₃', tipo: 'orbital-vazio' },
    { id: 'c-ch4', texto: 'Carbono do CH₄ (quatro ligações)', tipo: 'carbono-saturado' },
  ];
  let de = $state<string | null>(null);
  let para = $state<string | null>(null);
  const sd = $derived(SITIOS.find((s) => s.id === de));
  const sp = $derived(SITIOS.find((s) => s.id === para));
  const v = $derived(sd && sp ? validarSetaCurva(sd, sp) : null);
  const MOTIVO: Record<ErroSeta, string> = {
    'seta-invertida-eletrofilo-para-nucleofilo': 'A seta sai de quem recebe elétrons ou chega em quem já os tem. Ela deve sair do nucleófilo (par ou ligação π) e chegar no eletrófilo.',
    'carbono-pentavalente': 'O carbono ficaria com cinco ligações. Só é possível se outra ligação se romper ao mesmo tempo (um grupo de saída).',
    'origem-sem-eletrons': 'Um orbital vazio não tem elétrons para mover. A seta nasce em par isolado ou em ligação.',
  };
  const trocar = () => { if (de && para) { const t = de; de = para; para = t; } };
</script>

<section class="seta" data-area="estrutura" aria-label="Simulador de setas curvas">
  <div class="grupo" role="group" aria-label="De: onde a seta nasce">
    <strong>De</strong>
    {#each SITIOS as s}<button type="button" class="botao botao-secundario" aria-pressed={de === s.id} onclick={() => (de = s.id)}>{s.texto}</button>{/each}
  </div>
  <div class="grupo" role="group" aria-label="Para: onde a seta termina">
    <strong>Para</strong>
    {#each SITIOS as s}<button type="button" class="botao botao-secundario" aria-pressed={para === s.id} onclick={() => (para = s.id)}>{s.texto}</button>{/each}
  </div>
  <div class="grupo"><button type="button" class="botao botao-secundario" onclick={trocar} disabled={!de || !para}>Inverter a seta</button></div>
  <div class="resultado" role="status" aria-live="polite">
    {#if !v}
      <span>Escolha de onde sai e aonde chega a seta de um par de elétrons.</span>
    {:else if v.valida}
      <strong>✔ {sd?.texto} → {sp?.texto}</strong>
      <span>Seta válida: um par de elétrons vai do doador para o receptor e forma uma ligação nova.</span>
    {:else}
      <strong>✘ {sd?.texto} → {sp?.texto}</strong>
      <span>{MOTIVO[v.erro as ErroSeta]}</span>
    {/if}
  </div>
</section>

<style>
  .seta { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
