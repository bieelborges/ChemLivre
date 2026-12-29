<script lang="ts">
  // Cena 4: três venenos desconhecidos; pelos tanques cheios e vazios, achar onde a corrente entupiu.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { cheio, dados } from '../../lib/bioquimica-09-ciclo-e-fosforilacao-oxidativa';
  let { descricao }: { descricao: string } = $props();
  const V = dados.venenos, T = V.transportadores, X = (i: number) => 28 + i * 50.5;
  let r = $state(0), ok = $state(false), errou = $state(0);
  const v = $derived(V.itens[r]);
  function poe(id: string) { if (+id === v.depois_de) { ok = true; errou = 0; } else errou = errou + 1; }
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Onde entupiu">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    <text x="8" y="24" class="rot-b">veneno {r + 1} de 3{ok ? `: ${v.nome}` : ': ?'}</text>
    {#each T as t, i (t)}{@const c = cheio(i, r)}<rect x={X(i) - 18} y="78" width="36" height="86" rx="7" class="tq" />{#if i < 6}<rect x={X(i) - 15} y={c ? 84 : 150} width="30" height={c ? 77 : 11} rx="5" class="el" />{:else}<circle cx={X(i)} cy="121" r="13" class="ox" />{/if}<text x={X(i)} y="184" text-anchor="middle" class="bola-t">{t}</text>{#if i < 6}<path d={`M ${X(i) + 18} 130 h 14`} class="cano" />{/if}{/each}
    <text x="8" y="60" class="rot">cheio = com elétrons</text>
    {#if ok}<rect x={X(v.depois_de) + 18} y="112" width="15" height="36" rx="4" class="rolha" />{/if}
    {#if !ok}<Peca casa={{ x: 180, y: 252 }} w={56} h={56} raio={26} alvos={T.slice(0, 6).map((t, i) => ({ id: String(i), x: X(i) + 25, y: 130, nome: `entre ${t} e ${T[i + 1]}` }))} rotulo="Rolha" aoencaixar={poe}><rect x="-10" y="-20" width="20" height="40" rx="5" class="rolha" /></Peca><text x="180" y="296" text-anchor="middle" class="rot">rolha: ponha onde a corrente parou</text>{:else}<text x="180" y="236" text-anchor="middle" class="rot-b">{v.onde}</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}{v.nome[0].toUpperCase() + v.nome.slice(1)}. Antes da rolha os elétrons se acumulam; depois dela, tudo esvazia. {r === 2 ? 'Foi assim que se descobriu a ordem da cadeia.' : ''}
    {:else if errou}Aí não: {errou > 1 ? 'procure o último tanque cheio ao lado do primeiro vazio.' : 'os dois vizinhos estão iguais. A rolha fica onde a cor muda.'}
    {:else}Um veneno parou a respiração. Alguns transportadores ficaram cheios de elétrons, outros vazios. Onde está o entupimento?{/if}
  </p>
  {#if ok}<button type="button" class="recomecar" onclick={() => { r = (r + 1) % 3; ok = false; errou = 0; }}>{r === 2 ? 'Recomeçar' : 'Próximo veneno'}</button>{/if}
</section>

<style>
  .tq { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .el { fill: var(--redox); } .cano { stroke: var(--texto-secundario); stroke-width: 7; } .rolha { fill: var(--aviso); stroke: var(--texto); stroke-width: 1.6; } .ox { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.2; }
</style>
