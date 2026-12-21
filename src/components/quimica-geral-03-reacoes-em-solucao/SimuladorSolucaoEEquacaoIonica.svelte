<script lang="ts">
  // Âncora da cena 1: duas vistas acopladas — condutividade (eletrólitos) e mistura (íons espectadores).
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { brilhoRelativo, ion, ionsDepois, textoDe } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao }: { descricao: string } = $props();
  let vista = $state<'condutividade' | 'mistura'>('condutividade');
  let soluto = $state('NaCl');
  let reacaoId = $state('agcl');
  let depois = $state(false);
  let destacar = $state(true);
  let previu = $state<string | null>(null);
  const NIVEIS = [['alta', 'Acende forte'], ['baixa', 'Fraca'], ['nula', 'Apagada']] as const;
  const CURTOS: Record<string, string> = { NaCl: 'NaCl', HCl: 'HCl', acetico: 'CH₃COOH', amonia: 'NH₃', sacarose: 'Sacarose' };
  const CURTO: Record<string, string> = { agcl: 'AgNO₃ + NaCl', pbi2: 'Pb(NO₃)₂ + KI', baso4: 'BaCl₂ + Na₂SO₄', 'hcl-naoh': 'HCl + NaOH', 'h2so4-naoh': 'H₂SO₄ + NaOH', 'na2co3-hcl': 'Na₂CO₃ + HCl' };

  const atual = $derived(dados.solutos_condutividade.find((s) => s.id === soluto)!);
  const brilho = $derived(brilhoRelativo(atual.percentual_ionizado));
  const N = 18; // unidades desenhadas por vista (escala didática)
  const pos = (i: number, desloca = 0) => ({ x: 20 + (i % 6) * 36 + desloca, y: 22 + Math.floor(i / 6) * 30 });
  const rotuloClasse = (c: string) => (c === 'forte' ? 'eletrólito forte' : c === 'fraco' ? 'eletrólito fraco' : 'não eletrólito');
  const nivel = $derived(brilho >= 0.5 ? 'alta' : brilho > 0 ? 'baixa' : 'nula');

  const reacao = $derived(dados.reacoes.find((r) => r.id === reacaoId)!);
  const espectadores = $derived(new Set(reacao.espectadores));
  const fichas = $derived.by(() => {
    if (!depois) return reacao.antes.flatMap((x) => Array.from({ length: x.n }, () => ({ id: x.id, produto: false })));
    const ions = ionsDepois(reacao).filter((x) => x.n > 0).flatMap((x) => Array.from({ length: x.n }, () => ({ id: x.id, produto: false })));
    const prods = reacao.liquida.produtos.flatMap((p) => Array.from({ length: p.coef }, () => ({ id: p.id, produto: true, estado: p.estado })));
    return [...ions, ...prods];
  });
  const estadoNome: Record<string, string> = { s: 'sólido', g: 'gás', l: 'líquido' };
</script>

<section role="group" class="sim" data-area="solidos" aria-label="Simulador de solução e equação iônica">
  <svg viewBox="0 0 340 290" width="100%" role="group" aria-label={descricao} class="fig">
    <FichaSvg x={6} y={4} w={160} h={28} rotulo="Condutividade" ativa={vista === 'condutividade'} onescolher={() => (vista = 'condutividade')} />
    <FichaSvg x={174} y={4} w={160} h={28} rotulo="Mistura e espectadores" ativa={vista === 'mistura'} onescolher={() => (vista = 'mistura')} />
    {#if vista === 'condutividade'}
      <text x="6" y="52" class="rot">soluto na água</text>
      {#each dados.solutos_condutividade as s, k (s.id)}
        <FichaSvg x={6} y={58 + k * 38} w={78} h={30} rotulo={CURTOS[s.id] ?? s.nome} aria={s.nome} ativa={soluto === s.id} onescolher={() => { soluto = s.id; previu = null; }} />
      {/each}
      <g transform="translate(92 60) scale(0.88)">
        <rect x="6" y="40" width="228" height="104" rx="6" class="bequer" />
        {#each Array.from({ length: N }) as _, i (i)}
          {#if atual.classe === 'forte'}
            <circle cx={pos(i).x} cy={pos(i).y + 40} r="7" class="cation" />
            <circle cx={pos(i, 17).x} cy={pos(i, 17).y + 52} r="7" class="anion" />
          {:else}
            <rect x={pos(i).x - 7} y={pos(i).y + 44} width="14" height="14" rx="3" class="molecula" />
          {/if}
        {/each}
        {#if atual.classe === 'fraco'}
          <circle cx="228" cy="132" r="5" class="cation" /><circle cx="214" cy="132" r="5" class="anion" />
        {/if}
        <circle cx="258" cy="40" r="16" fill="var(--destaque)" fill-opacity={previu && brilho > 0 ? Math.max(0.15, brilho) : 0} class="lampada" />
        {#if !previu}<text x="258" y="45" text-anchor="middle" class="interroga">?</text>{/if}
        <path d="M244 40 h-8 M258 56 v10 M180 66 h78 v-6" class="fio" />
      </g>
      {#if !previu}
        <text x="96" y="214" class="rot">Como fica a lâmpada?</text>
        {#each NIVEIS as [k, rot], j}
          <FichaSvg x={96 + j * 80} y={222} w={74} h={28} rotulo={rot} aria={`Prever: ${rot}`} onescolher={() => (previu = k)} />
        {/each}
      {:else}
        <text x="96" y="214" class="rot forte">{previu === nivel ? 'Acertou.' : 'Não foi isso.'} Lâmpada {nivel}.</text>
      {/if}
    {:else}
      {#each dados.reacoes as r, k (r.id)}
        <FichaSvg x={6 + (k % 3) * 112} y={42 + Math.floor(k / 3) * 34} w={106} h={28} rotulo={CURTO[r.id] ?? r.nome} fonte={9.5} aria={r.nome} ativa={reacaoId === r.id} onescolher={() => { reacaoId = r.id; depois = false; }} />
      {/each}
      <rect x="20" y="114" width="300" height="118" rx="8" class="bequer" />
      {#each fichas as f, i (f.id + i)}
        {@const x = 32 + (i % 5) * 57}
        {@const y = 128 + Math.floor(i / 5) * 34}
        <g class:espectador={destacar && !f.produto && espectadores.has(f.id)} class:produto={f.produto}>
          <rect {x} {y} width="52" height="24" rx="12" class="ion" />
          <text x={x + 26} y={y + 16} text-anchor="middle" class="ion-t">{textoDe(f.id)}{#if f.produto}({f.estado}){/if}</text>
        </g>
      {/each}
      <FichaSvg x={20} y={244} w={140} h={30} rotulo={depois ? '↺ Antes de misturar' : 'Misturar ▶'} aria={depois ? 'Voltar para antes de misturar' : 'Misturar as duas soluções'} ativa={depois} onescolher={() => (depois = !depois)} />
      <FichaSvg x={180} y={244} w={140} h={30} rotulo="Destacar espectadores" ativa={destacar} onescolher={() => (destacar = !destacar)} />
    {/if}
  </svg>
  {#if vista === 'condutividade'}
    {#if previu}
      <div class="resultado" role="status" aria-live="polite">
        <strong>{atual.nome}: {rotuloClasse(atual.classe)}; lâmpada {nivel}.</strong>
        <span>
          {#if atual.classe === 'forte'}Os íons separados (círculo cheio e vazio) carregam a corrente; ~100 % dissociado.
          {:else if atual.classe === 'fraco'}Só {String(atual.percentual_ionizado).replace('.', ',')} % vira íon ({atual.referencia}); o desenho exagera para 1 par de íons ficar visível.
          {:else}Moléculas neutras hidratadas (quadrados): sem íons livres, a lâmpada não acende.{/if}
        </span>
      </div>
    {:else}
      <p class="nota" role="status" aria-live="polite">{atual.nome} dissolvido. Preveja no desenho como fica a lâmpada.</p>
    {/if}
  {:else}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{reacao.liquida.reagentes.map((r) => (r.coef > 1 ? r.coef + ' ' : '') + textoDe(r.id)).join(' + ')} → {reacao.liquida.produtos.map((p) => (p.coef > 1 ? p.coef + ' ' : '') + textoDe(p.id) + '(' + p.estado + ')').join(' + ')}</strong>
      <span>Espectadores (contorno tracejado): {reacao.espectadores.map((e) => ion(e).texto).join(', ')}. Produto em destaque: {reacao.liquida.produtos.map((p) => estadoNome[p.estado]).join(' e ')}.</span>
    </div>
  {/if}
</section>

<style>
  .sim { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { max-width: 36rem; height: auto; user-select: none; }
  .bequer { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .cation { fill: var(--area); }
  .anion { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .molecula { fill: none; stroke: var(--texto-secundario); stroke-width: 2; }
  .lampada { stroke: var(--texto-secundario); stroke-width: 2.5; }
  .interroga { font-size: 16px; font-weight: 700; fill: var(--texto-secundario); }
  .fio { fill: none; stroke: var(--texto-secundario); stroke-width: 2; }
  .ion { fill: var(--superficie); stroke: var(--area); stroke-width: 2; }
  .ion-t { font-size: 10px; fill: var(--texto); }
  .espectador .ion { stroke-dasharray: 4 3; stroke: var(--texto-secundario); }
  .espectador .ion-t { fill: var(--texto-secundario); }
  .produto .ion { fill: var(--area); }
  .produto .ion-t { fill: var(--fundo); font-weight: 700; }
  .rot { font-size: 9.5px; fill: var(--texto-secundario); }
  .forte { font-weight: 600; fill: var(--texto); }
  .nota { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
