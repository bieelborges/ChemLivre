<script lang="ts">
  // Cena 1 (âncora): o mesmo alcino em dois lugares. Na placa, dois H entram pela mesma face (cis); na amônia, e⁻ e H⁺ um de cada vez (trans).
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { ESTAGIOS, passoAmonia, type Especie } from '../../lib/organica-06-alquinos-radicais';
  let { descricao }: { descricao: string } = $props();

  let via = $state<'placa' | 'amonia' | null>(null);
  let est = $state(0), aviso = $state(''), feitos = $state<string[]>([]);
  // desenho de cada estágio: posição dos grupos R e dos H em relação ao centro
  type G = { r: [number, number][]; h: [number, number][]; lig: number; marca?: [number, number, string]; carga?: string };
  const F: G[] = [
    { r: [[-92, 0], [92, 0]], h: [], lig: 3 },
    { r: [[-90, -10], [90, 10]], h: [], lig: 2, marca: [-24, -20, '•'], carga: '−' },
    { r: [[-72, -50], [80, 34]], h: [[-66, 48]], lig: 2, marca: [36, -20, '•'] },
    { r: [[-72, -50], [72, 50]], h: [[-66, 48]], lig: 2, marca: [38, -20, '••'], carga: '−' },
    { r: [[-72, -50], [72, 50]], h: [[-66, 48], [66, -48]], lig: 2 },
  ];
  const CIS: G = { r: [[-72, -50], [72, -50]], h: [[-60, 50], [60, 50]], lig: 2 };
  const g = $derived(via === 'placa' ? CIS : F[est]);
  const c = $derived(via === 'placa' ? { x: 180, y: 160 } : via === 'amonia' ? { x: 180, y: 120 } : { x: 180, y: 76 });
  const pronto = $derived(via === 'placa' || est === 4);
  const marcar = (s: string) => { if (!feitos.includes(s)) feitos = [...feitos, s]; };
  function escolher(l: string) { via = l as 'placa' | 'amonia'; est = 0; aviso = ''; if (l === 'placa') marcar('cis'); }
  function entregar(p: Especie) {
    const n = passoAmonia(est, p);
    aviso = n === est ? (p === 'h' ? 'O H⁺ não tem onde se prender: a molécula ainda não tem par de elétrons sobrando. Entregue um elétron antes.' : 'Ela já está carregada negativamente e repele outro elétron. Antes, dê um H⁺ da amônia.') : '';
    est = n; if (est === 4) marcar('trans');
  }
  const deNovo = () => { via = null; est = 0; aviso = ''; };
</script>

{#snippet mol(m: G)}
  {#each m.r as [x, y], k (k)}<line x1={k ? 24 : -24} y1="0" x2={x} y2={y} class="lig" />{/each}
  {#each m.h as [x, y], k (k)}<line x1={x > 0 ? 24 : -24} y1="0" x2={x} y2={y} class="lig" />{/each}
  {#each Array(m.lig) as _, k (k)}<line x1="-24" x2="24" y1={(k - (m.lig - 1) / 2) * 7} y2={(k - (m.lig - 1) / 2) * 7} class="lig" />{/each}
  {#each [-24, 24] as x (x)}<circle cx={x} r="12" class="bola carb" /><text {x} y="4" text-anchor="middle" class="bola-t claro">C</text>{/each}
  {#each m.r as [x, y], k (k)}<circle cx={x} cy={y} r="17" class="bola grupo" /><text {x} y={y + 4} text-anchor="middle" class="bola-t">Pr</text>{/each}
  {#each m.h as [x, y], k (k)}<circle cx={x} cy={y} r="11" class="bola novo" /><text {x} y={y + 4} text-anchor="middle" class="bola-t">H</text>{/each}
  {#if m.marca}<text x={m.marca[0]} y={m.marca[1]} text-anchor="middle" class="solto">{m.marca[2]}{m.carga ?? ''}</text>{/if}
{/snippet}

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Uma tripla, dois alcenos">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    {#if via !== 'amonia'}
      <g transform={via === 'placa' ? 'translate(0 14)' : 'translate(-86 0)'}>
        <rect x="104" y="222" width="152" height="34" rx="4" class="metal" /><text x="180" y="244" text-anchor="middle" class="rot-b">Pd de Lindlar</text>
        {#each via === 'placa' ? [152, 180, 208] : [124, 152, 180, 208, 236] as x (x)}<circle cx={x} cy="212" r="10" class="bola novo" /><text {x} y="216" text-anchor="middle" class="bola-t">H</text>{/each}
      </g>
    {/if}
    {#if via !== 'placa'}
      <g transform={via === 'amonia' ? 'translate(-92 0)' : ''}>
        <path d={via === 'amonia' ? 'M 104 30 V 200 q 0 12 12 12 H 428 q 12 0 12 -12 V 30' : 'M 200 178 V 250 q 0 10 10 10 H 338 q 10 0 10 -10 V 178'} class="vidro-c" />
        <path d={via === 'amonia' ? 'M 106 42 V 200 q 0 10 10 10 H 428 q 10 0 10 -10 V 42 Z' : 'M 202 192 V 250 q 0 8 8 8 H 338 q 8 0 8 -8 V 192 Z'} class="azul" />
        <text x="274" y={via === 'amonia' ? 202 : 230} text-anchor="middle" class="rot-b">Li em NH₃ líquida</text>
      </g>
    {/if}
    {#if via}<g transform={`translate(${c.x} ${c.y})`}>{@render mol(g)}</g>{/if}
    <text x="180" y="18" text-anchor="middle" class="rot-b">{!via ? '4-octino' : via === 'placa' ? 'cis-4-octeno' : est === 4 ? 'trans-4-octeno' : ESTAGIOS[est]}</text>
    {#if !via}
      <Peca casa={{ x: 180, y: 76 }} w={220} h={60} raio={74} alvos={[{ id: 'placa', x: 94, y: 190, nome: 'placa de paládio com hidrogênio' }, { id: 'amonia', x: 274, y: 205, nome: 'cuba de amônia com lítio' }]} rotulo="Molécula de 4-octino" aoencaixar={escolher}>{@render mol(F[0])}</Peca>
    {:else if via === 'amonia' && est < 4}
      {#key est}
        <Peca casa={{ x: 120, y: 252 }} raio={90} alvos={[{ id: 'e', x: c.x, y: c.y, nome: 'molécula' }]} mostrarLugares={false} rotulo="Elétron do lítio" aoencaixar={() => entregar('e')}><circle r="15" class="bola eletron" /><text y="5" text-anchor="middle" class="bola-t claro">e⁻</text></Peca>
        <Peca casa={{ x: 240, y: 252 }} raio={90} alvos={[{ id: 'h', x: c.x, y: c.y, nome: 'molécula' }]} mostrarLugares={false} rotulo="Próton da amônia" aoencaixar={() => entregar('h')}><circle r="15" class="bola novo" /><text y="5" text-anchor="middle" class="bola-t">H⁺</text></Peca>
      {/key}
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !via}Os dois caminhos põem dois H na tripla. Em qual deles as cadeias Pr ficam do mesmo lado? Leve a molécula a um deles.
    {:else if via === 'placa'}A molécula deitou na placa e recebeu os dois H pela mesma face. As cadeias foram empurradas para o outro lado, juntas: <em>cis</em>. O paládio desativado para aqui, sem chegar ao alcano.
    {:else if est === 0}Aqui não há placa: os elétrons estão soltos no líquido azul. Entregue as peças uma a uma.
    {:else if est === 1}Um elétron entrou na tripla. A molécula agora é um ânion e quer um próton.
    {:else if est === 2}Entrou um H. Sobrou um elétron sozinho no outro carbono.
    {:else if est === 3}O segundo elétron formou um par, e as cadeias se afastaram: em lados opostos elas se atrapalham menos.
    {:else}O último H entrou do lado que sobrou: <em>trans</em>.{/if}
    {pronto && feitos.length < 2 ? ' Teste o outro caminho.' : pronto ? ' Mesmo alcino, dois alcenos: quem decide é o reagente.' : ''}
  </p>
  {#if via}<button type="button" class="recomecar" onclick={deNovo}>Voltar ao alcino</button>{/if}
</section>

<style>
  .carb { fill: var(--texto-secundario); } .claro { fill: var(--superficie); } .grupo { fill: var(--borda); }
  .novo { fill: var(--destaque-suave); stroke: var(--destaque); } .eletron { fill: var(--quimiometria); }
  .metal { fill: var(--borda); stroke: var(--texto); stroke-width: 2; }
  .azul { fill: var(--estrutura-suave, var(--destaque-suave)); }
  .solto { font-size: 20px; font-weight: 700; fill: var(--erro); }
</style>
