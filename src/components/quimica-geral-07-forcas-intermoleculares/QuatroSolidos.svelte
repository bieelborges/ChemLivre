<script lang="ts">
  // Cena 6: pôr quatro sólidos no forno com dois fios e uma lâmpada; depois dizer o que segura cada um.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { conduz, dados, faseDe } from '../../lib/quimica-geral-07-forcas-intermoleculares';
  let { descricao }: { descricao: string } = $props();
  const S = dados.solidos.itens, X = [48, 136, 224, 312], NOME: Record<string, string> = { ionico: 'íons', molecular: 'moléculas', covalente: 'rede', metalico: 'elétrons' };
  const TIPOS = ['covalente', 'ionico', 'metalico', 'molecular'];
  let no = $state(0), T = $state(25), visto = $state<Record<string, number>>({}), certo = $state<Record<string, string>>({}), aviso = $state('');
  const s = $derived(S[no]), fase = $derived(faseDe(s, T)), luz = $derived(conduz(s, T)), TM = 3000, ty = $derived(196 - (Math.sqrt(T) / Math.sqrt(TM)) * 160);
  const muda = (t: number) => { T = lim(t, 25, TM); visto = { ...visto, [s.id]: Math.max(visto[s.id] ?? 0, T) }; aviso = ''; };
  const POR: Record<string, string> = { ionico: 'só conduz depois de derreter', molecular: 'derrete já a 114 °C', covalente: 'resiste a quase 3000 °C e não conduz', metalico: 'conduz já como sólido' };
  function rotular(tipo: string, id: string) { const q = S.find((x) => x.id === id)!; if (q.tipo === tipo) { certo = { ...certo, [tipo]: id }; aviso = `Isso: ${q.nome} ${POR[tipo]}.`; } else aviso = `${q.nome} ${POR[q.tipo]}. Isso não combina com ${NOME[tipo]}.`; }
  const fim = $derived(Object.keys(certo).length === 4);
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Quatro sólidos no forno">
  <svg viewBox="0 0 360 366" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="70" y="86" width="190" height="112" rx="10" class="forno" style={`fill-opacity:${lim(T / 1600, 0.04, 1)}`} />
    <!-- fios e lâmpada -->
    <path d="M 122 150 V 46 H 148 M 208 150 V 46 H 182" class="fio" /><circle cx="165" cy="40" r="19" class="lamp" class:luz /><path d="M 157 46 q 4 -14 8 0 q 4 -14 8 0" class="fio fino" />
    <!-- amostra -->
    <path d="M 98 132 V 180 A 8 8 0 0 0 106 188 H 224 A 8 8 0 0 0 232 180 V 132" class="vidro-c" />
    {#if fase === 'solido'}<path d="M 116 186 L 112 152 L 140 138 L 196 136 L 218 154 L 212 186 Z" class={`am ${s.id}`} />{:else if fase === 'liquido'}<path d="M 100 150 H 230 V 180 A 7 7 0 0 1 224 187 H 106 A 7 7 0 0 1 100 180 Z" class={`am ${s.id}`} />{:else}{#each Array(14) as _, i (i)}<circle cx={106 + ((i * 37) % 120)} cy={98 + ((i * 23) % 82)} r="4" class={`am ${s.id}`} />{/each}{/if}
    <text x="78" y="78" class="rot-b">{s.nome}</text><text x="256" y="78" text-anchor="end" class="rot-b">{fase === 'solido' ? 'sólido' : fase === 'liquido' ? 'líquido' : 'gás'}</text>
    <!-- termômetro -->
    <rect x="306" y="30" width="13" height="172" rx="6.5" class="vidro-c" /><rect x="309" y={ty} width="7" height={200 - ty} class="merc" /><path d={`M 303 ${ty} l -11 -7 v 14 Z`} class="alca" /><text x="354" y="20" text-anchor="end" class="rot-b">{Math.round(T)} °C</text>
    <Alca x={300} y={ty} rotulo="Temperatura do forno" min={25} max={TM} valor={Math.round(T)} texto={`${Math.round(T)} graus, ${fase === 'solido' ? 'sólido' : fase === 'liquido' ? 'líquido' : 'gás'}, lâmpada ${luz ? 'acesa' : 'apagada'}`} cursor="ns-resize" aomover={(p) => muda(((196 - lim(p.y, 36, 196)) / 160) ** 2 * TM)} aoseta={(d) => muda((Math.sqrt(T) + d * 1.4) ** 2)} />
    <!-- prateleira -->
    <path d="M 8 278 H 352" class="prat" />
    {#each S as q, k (q.id)}<text x={X[k]} y="296" text-anchor="middle" class="rot-b">{q.nome}</text>{@const tp = TIPOS.find((t) => certo[t] === q.id)}{#if tp}<text x={X[k]} y="314" text-anchor="middle" class="rot ok">{NOME[tp]}</text>{/if}
      {#if k !== no}<Peca casa={{ x: X[k], y: 252 }} raio={90} alvos={[{ id: q.id, x: 165, y: 162, nome: 'forno' }]} rotulo={`Amostra de ${q.nome}`} aoencaixar={() => { no = k; T = 25; aviso = ''; }}><path d="M -20 20 L -22 -2 L -8 -16 L 12 -17 L 22 -3 L 19 20 Z" class={`am ${q.id}`} /></Peca>{/if}{/each}
    {#if Object.keys(visto).length >= 2}{#each TIPOS as t, k (t)}{#if !certo[t]}<Peca casa={{ x: 46 + k * 89, y: 340 }} w={88} h={44} raio={42} alvos={S.map((q, j) => ({ id: q.id, x: X[j], y: 292, nome: q.nome }))} rotulo={`O que segura: ${NOME[t]}`} aoencaixar={(id) => rotular(t, id)}><rect x="-43" y="-13" width="86" height="26" rx="13" class="etiq-c" /><text y="4" text-anchor="middle" class="bola-t">{NOME[t]}</text></Peca>{/if}{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim}Os quatro resolvidos. Derreter diz a força do que segura; a lâmpada diz se há cargas livres para andar.
    {:else if aviso}{aviso}
    {:else if luz && fase === 'liquido' && s.id === 'nacl'}Derretido, o sal acende a lâmpada: os íons se soltaram. Sólido, ele não conduzia.
    {:else if visto[s.id]}{s.nome} a {Math.round(T)} °C: {fase === 'solido' ? 'ainda sólido' : fase === 'liquido' ? 'derreteu' : 'virou gás'}, lâmpada {luz ? 'acesa' : 'apagada'}. {Object.keys(visto).length < 2 ? 'Leve outro sólido ao forno e compare.' : 'Leve as etiquetas ao que segura cada sólido.'}
    {:else}{s.nome} no forno, com dois fios. {luz ? 'A lâmpada já está acesa! ' : ''}Suba a temperatura e veja quando ele derrete e se conduz.{/if}
  </p>
</section>

<style>
  .forno { fill: var(--erro-suave); stroke: var(--texto-secundario); stroke-width: 1.8; } .fio { fill: none; stroke: var(--texto); stroke-width: 2.6; } .fino { stroke-width: 1.4; } .lamp { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; } .lamp.luz { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 4; }
  .am { stroke: var(--texto); stroke-width: 1.6; } .nacl { fill: var(--superficie); } .i2 { fill: var(--redox); } .sic { fill: var(--acidos-suave); } .cu { fill: var(--erro); } .merc { fill: var(--erro); } .prat { stroke: var(--texto-secundario); stroke-width: 4; } .ok { fill: var(--destaque); }
</style>
