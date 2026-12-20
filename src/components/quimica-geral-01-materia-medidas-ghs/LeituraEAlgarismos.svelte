<script lang="ts">
  // LeituraEAlgarismos.svelte — cena 4: o último algarismo da leitura é o duvidoso (casa da incerteza) e a paralaxe.
  // Incertezas: [PENDENTE_FONTE] (ISO 385/648/4788; valores do contrato). Algarismos: Russell, vol. 1, p. 38–43. Esquemático.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';
  import { registrarLeitura } from '../../lib/quimica-geral-01-materia-medidas-ghs';

  let { descricao }: { descricao: string } = $props();
  const VISTAS = [
    { id: 'cima', rotulo: 'Olhar de cima', efeito: 'a marca parece mais baixa: a leitura sai menor que a real', dy: -9 },
    { id: 'frente', rotulo: 'Olhar de frente', efeito: 'a marca é lida na altura do menisco: leitura correta', dy: 0 },
    { id: 'baixo', rotulo: 'Olhar de baixo', efeito: 'a marca parece mais alta: a leitura sai maior que a real', dy: 9 },
  ] as const;
  let id = $state('bureta');
  let vista = $state<'cima' | 'frente' | 'baixo'>('frente');
  const inst = $derived(dados.vidrarias_e_instrumentos.find((x) => x.id === id)!);
  const leit = $derived(registrarLeitura(inst.leitura_exemplo, inst.incerteza));
  const v = $derived(VISTAS.find((x) => x.id === vista)!);
  const fmt = (n: number) => n.toLocaleString('pt-BR');
  const leitura = $derived(`${inst.nome}: incerteza de ±${fmt(inst.incerteza)} ${inst.unidade}. Leitura ${leit.texto} ${inst.unidade}: ${leit.significativos} algarismos, os certos "${leit.certos}" e o duvidoso "${leit.duvidoso}". Paralaxe: ${v.efeito}.`);
</script>

<section class="leit" data-area="solidos" aria-label="Leitura de instrumentos e algarismos significativos">
  <div class="botoes" role="group" aria-label="Instrumento">
    {#each dados.vidrarias_e_instrumentos as x (x.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={id === x.id} onclick={() => (id = x.id)}>{x.nome}</button>
    {/each}
  </div>
  <div class="botoes" role="group" aria-label="Posição do olhar">
    {#each VISTAS as x (x.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={vista === x.id} onclick={() => (vista = x.id)}>{x.rotulo}</button>
    {/each}
  </div>
  <svg viewBox="0 0 260 120" width="100%" role="img" aria-label={`Menisco ampliado. ${leitura}`} class="fig">
    <rect x="40" y="10" width="60" height="100" class="tubo" />
    {#each [20, 40, 60, 80, 100] as y (y)}<line x1="40" y1={y} x2="58" y2={y} class="marca" />{/each}
    <path d="M41 56 Q70 74 99 56 L99 109 L41 109 Z" class="liquido" />
    <line x1="30" y1={64 + v.dy} x2="40" y2={64 + v.dy} class="olho" /><text x="4" y={67 + v.dy} class="rot">olho</text>
    <text x="115" y="50" class="num">{leit.certos}<tspan class="duv">{leit.duvidoso}</tspan> {inst.unidade}</text>
    <text x="115" y="68" class="rot">sublinhado: algarismo duvidoso</text>
  </svg>
  <p class="leitura" aria-live="polite">{leitura}</p>
</section>

<style>
  .leit { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .fig { max-width: 30rem; height: auto; overflow: visible; }
  .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .marca { stroke: var(--texto); stroke-width: 1; }
  .liquido { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .olho { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 3 2; }
  .rot { font-size: 8px; fill: var(--texto-secundario); }
  .num { font-size: 22px; font-weight: 700; fill: var(--texto); }
  .duv { text-decoration: underline; fill: var(--area); }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>
