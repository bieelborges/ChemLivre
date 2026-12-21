<script lang="ts">
  // ExploradorJohnstone.svelte — âncora do módulo 1 de Química Geral: o mesmo sistema nos três níveis (Johnstone).
  // Dados: src/data/quimica-geral-01-materia-medidas-ghs.json (Russell, vol. 1, Seção 1.3, p. 22–28). Desenho esquemático, fora de escala.
  import { SISTEMAS, gerarParticulas, type EspecieParticulas } from '../../lib/quimica-geral-01-materia-medidas-ghs';
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';

  let { descricao }: { descricao: string } = $props();
  const NIVEIS = [
    { id: 'macro', rotulo: 'Macroscópico' },
    { id: 'sub', rotulo: 'Submicroscópico' },
    { id: 'simb', rotulo: 'Simbólico' },
  ] as const;
  const FORMA: Record<string, { r: number; rotulo: string }> = {
    H2O: { r: 5, rotulo: '' }, 'Na+': { r: 8, rotulo: 'Na⁺' }, 'Cl-': { r: 9, rotulo: 'Cl⁻' }, Cu: { r: 8, rotulo: 'Cu' }, Zn: { r: 8, rotulo: 'Zn' },
    SiO2: { r: 8, rotulo: 'SiO₂' }, N2: { r: 7, rotulo: 'N₂' }, O2: { r: 7, rotulo: 'O₂' },
  };
  const L = 300, A = 170;
  let idSistema = $state('agua-pura');
  let nivel = $state<'macro' | 'sub' | 'simb'>('macro');
  const s = $derived(SISTEMAS.find((x) => x.id === idSistema)!);
  const pontos = $derived(gerarParticulas(s.particulas as EspecieParticulas[], L, A));
  const classe = $derived((dados.classificacoes as Record<string, string>)[s.classificacao]);
  const especiesUsadas = $derived([...new Set(pontos.map((p) => p.especie))]);
  const texto = $derived(nivel === 'macro' ? s.macroscopico : nivel === 'sub' ? s.submicroscopico : s.simbolico);
  const nFases = $derived(s.fases);
  const CURTO: Record<string, string> = { 'agua-pura': 'Água', latao: 'Latão', salmoura: 'Salmoura', 'suspensao-areia': 'Areia+água', 'gelo-agua': 'Gelo+água', 'ar-n2-o2': 'Ar' };
  const ativar = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
</script>

<section role="group" class="expl" data-area="solidos" aria-label="Mesmo sistema em três níveis de descrição">
  <svg viewBox="0 0 360 290" width="100%" role="group" aria-label={descricao} class="fig">
    {#each SISTEMAS as x, k (x.id)}
      <FichaSvg x={4 + k * 59} y={4} w={55} rotulo={CURTO[x.id] ?? x.nome} fonte={9.5} aria={x.nome} ativa={idSistema === x.id} onescolher={() => (idSistema = x.id)} />
    {/each}
    <defs><clipPath id="lupa-johnstone"><circle cx="262" cy="130" r="82" /></clipPath></defs>
    <!-- macroscópico: o frasco -->
    <g class="nivel" class:on={nivel === 'macro'}>
      <g transform="translate(10 88) scale(0.5)">
        <rect x="1" y="1" width={L - 2} height={A - 2} rx="8" class="frasco" />
      {#if s.id === 'suspensao-areia'}
            <rect x="2" y={A * 0.7} width={L - 4} height={A * 0.3 - 2} class="solido" />
            <rect x="2" y="30" width={L - 4} height={A * 0.7 - 30} class="liquido" />
          {:else if s.id === 'gelo-agua'}
            <rect x="2" y="50" width={L - 4} height={A - 52} class="liquido" />
            <rect x="70" y="40" width="50" height="34" rx="4" class="solido" /><rect x="150" y="46" width="44" height="30" rx="4" class="solido" />
          {:else if s.id === 'latao'}
            <rect x="60" y="50" width="180" height="70" rx="4" class="metal" />
          {:else if s.id === 'ar-n2-o2'}
            <rect x="2" y="2" width={L - 4} height={A - 4} rx="8" class="gas" />
          {:else}
            <rect x="2" y="30" width={L - 4} height={A - 32} class="liquido" />
          {/if}
      </g>
      <text x="85" y="190" text-anchor="middle" class="tit">macroscópico</text>
    </g>
    <line x1="160" y1="96" x2="200" y2="72" class="raio" /><line x1="160" y1="164" x2="200" y2="188" class="raio" />
    <circle cx="140" cy="130" r="16" class="mira" />
    <!-- submicroscópico: a lupa -->
    <g class="nivel" class:on={nivel === 'sub'}>
      <circle cx="262" cy="130" r="82" class="lupa-fundo" />
      <g clip-path="url(#lupa-johnstone)"><g transform="translate(182 85) scale(0.533)">
      {#each pontos as p, i (i)}
            {@const f = FORMA[p.especie]}
            <circle cx={p.x} cy={p.y} r={f.r} class="sp sp-{p.especie.replace(/[^A-Za-z0-9]/g, '')}" />
            {#if f.rotulo}<text x={p.x} y={p.y + 3} text-anchor="middle" class="at">{f.rotulo}</text>{/if}
          {/each}
      </g></g>
      <circle cx="262" cy="130" r="82" class="lupa" />
      <text x="262" y="228" text-anchor="middle" class="tit">submicroscópico</text>
    </g>
    <!-- simbólico -->
    <g class="nivel" class:on={nivel === 'simb'}>
      <rect x="40" y="240" width="280" height="44" rx="8" class="placa" />
      <text x="180" y="269" text-anchor="middle" class="simb">{s.simbolico}</text>
    </g>
    <rect x="8" y="86" width="154" height="112" class="toque" role="button" tabindex="0" aria-label="Ler o nível macroscópico" aria-pressed={nivel === 'macro'} onclick={() => (nivel = 'macro')} onkeydown={(e) => ativar(e, () => (nivel = 'macro'))} />
    <circle cx="262" cy="130" r="84" class="toque" role="button" tabindex="0" aria-label="Ler o nível submicroscópico" aria-pressed={nivel === 'sub'} onclick={() => (nivel = 'sub')} onkeydown={(e) => ativar(e, () => (nivel = 'sub'))} />
    <rect x="40" y="240" width="280" height="44" class="toque" role="button" tabindex="0" aria-label="Ler o nível simbólico" aria-pressed={nivel === 'simb'} onclick={() => (nivel = 'simb')} onkeydown={(e) => ativar(e, () => (nivel = 'simb'))} />
  </svg>

  <p class="leitura" aria-live="polite">{texto}</p>
  <dl class="ficha">
    <div><dt>Fases</dt><dd>{nFases}</dd></div>
    <div><dt>Componentes</dt><dd>{s.componentes}</dd></div>
    <div><dt>Classificação</dt><dd>{classe}</dd></div>
  </dl>
  {#if nivel === 'sub' && especiesUsadas.includes('H2O')}<p class="nota">Círculos pequenos sem letra: moléculas de H₂O.</p>{/if}
</section>

<style>
  .expl { display: grid; gap: var(--espaco-3); min-width: 0; }
  .fig { max-width: 38rem; height: auto; user-select: none; }
  .lupa-fundo { fill: var(--superficie); }
  .lupa { fill: none; stroke: var(--texto); stroke-width: 4; }
  .nivel.on .lupa, .nivel.on .placa { stroke: var(--area); stroke-width: 5; }
  .nivel.on .frasco { stroke: var(--area); stroke-width: 5; }
  .placa { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .mira { fill: none; stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 3 3; }
  .raio { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .tit { font-size: 10px; fill: var(--texto-secundario); }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .frasco { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .liquido { fill: var(--area-suave); }
  .solido { fill: var(--texto-secundario); fill-opacity: 0.35; stroke: var(--texto); stroke-width: 1; }
  .metal { fill: var(--texto-secundario); fill-opacity: 0.5; stroke: var(--texto); stroke-width: 1.5; }
  .gas { fill: var(--area-suave); fill-opacity: 0.4; }
  .sp { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.2; }
  .sp-H2O { fill: var(--area-suave); stroke: var(--area); }
  .sp-Cu, .sp-SiO2 { fill: var(--area-suave); }
  .at { font-size: 7px; font-weight: 700; fill: var(--texto); }
  .simb { font-size: 18px; font-weight: 600; fill: var(--texto); }
  .leitura { margin: 0; min-height: 3em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .ficha { display: flex; flex-wrap: wrap; gap: var(--espaco-3); margin: 0; }
  .ficha div { display: grid; gap: 2px; }
  .ficha dt { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .ficha dd { margin: 0; font-weight: 600; }
  .nota { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>
