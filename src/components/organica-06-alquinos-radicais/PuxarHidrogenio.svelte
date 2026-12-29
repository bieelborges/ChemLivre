<script lang="ts">
  // Cena 6: três tipos de H no ciclo-hexeno, puxados com um dinamômetro. O alílico cede primeiro e o elétron se divide entre duas pontas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados } from '../../lib/organica-06-alquinos-radicais';
  let { descricao }: { descricao: string } = $props();

  const E = dados.energias_kJ_mol, CX = 150, CY = 148, R = 58;
  // C1=C2 embaixo à direita; C3 alílico; C5 alquílico
  const v = (k: number, r = R) => { const a = ((60 * k - 90) * Math.PI) / 180; return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) }; };
  const H = [{ id: 'vinilico', nome: 'vinílico', c: 2, D: E.vinilico }, { id: 'alilico', nome: 'alílico', c: 1, D: E.alilico }, { id: 'alquilico', nome: 'alquílico', c: 5, D: E.alquilico }];
  let forca = $state<Record<string, number>>({}), saiu = $state<string | null>(null), br = $state<string | null>(null), ultimo = $state('');
  let testados = $state<string[]>([]);
  const puxa = (h: (typeof H)[number], f: number) => {
    if (saiu) return; forca = { [h.id]: lim(f, 0, h.D) }; ultimo = h.id;
    if (f >= h.D) { if (!testados.includes(h.id)) testados = [...testados, h.id]; forca = {}; saiu = h.id; br = null; }
  };
  const alongada = (id: string) => 26 + ((forca[id] ?? 0) / 445) * 44;
  const atual = $derived(forca[ultimo] ?? 0);
  const voltar = () => { saiu = null; forca = {}; br = null; };
  const des = $derived(saiu === 'alilico' && !br);
  const h = $derived(H.find((x) => x.id === saiu));
  const lado = (a: number, b: number, d: number) => { const p = v(a, R - d), q = v(b, R - d); return `M ${p.x} ${p.y} L ${q.x} ${q.y}`; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Puxar um hidrogênio">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`${[0, 1, 2, 3, 4, 5].map((k) => `${k ? 'L' : 'M'} ${v(k).x} ${v(k).y}`).join(' ')} Z`} class="lig" />
    <!-- dupla C2=C3; no radical alílico ela se espalha por C1–C2–C3; no brometo pela outra ponta, muda de lugar -->
    {#if des}<path d={`${lado(1, 2, 9)} ${lado(2, 3, 9)}`} class="lig meia" />{:else}<path d={br === 'c3' ? lado(1, 2, 9) : lado(2, 3, 9)} class="lig" />{/if}
    {#if des}{#each [1, 3] as k (k)}<circle cx={v(k).x} cy={v(k).y} r="15" class="nuvem" /><text x={v(k, R + 26).x} y={v(k, R + 26).y + 5} text-anchor="middle" class="rot-b">½•</text>{/each}
    {:else if saiu && !br}<text x={v(h!.c, R + 11).x} y={v(h!.c, R + 11).y + 8} text-anchor="middle" class="solto">•</text>{/if}
    {#if br}{@const q = v(br === 'c1' ? 1 : 3, R + 34)}{@const o = v(br === 'c1' ? 1 : 3)}<line x1={o.x} y1={o.y} x2={q.x} y2={q.y} class="lig" /><circle cx={q.x} cy={q.y} r="15" class="bola bromo" /><text x={q.x} y={q.y + 5} text-anchor="middle" class="bola-t">Br</text>{/if}
    {#each H as a (a.id)}{#if !saiu}
      {@const o = v(a.c)}{@const q = v(a.c, R + alongada(a.id))}
      <line x1={o.x} y1={o.y} x2={q.x} y2={q.y} class="lig" style={`stroke-width:${2.6 - ((forca[a.id] ?? 0) / a.D) * 1.6}`} /><circle cx={q.x} cy={q.y} r="12" class="bola" /><text x={q.x} y={q.y + 4} text-anchor="middle" class="bola-t">H</text>
      <text x={v(a.c, R + 40).x + (a.c === 5 ? -14 : 16)} y={v(a.c, R + 40).y + (a.c === 1 ? -14 : a.c === 5 ? -14 : 24)} text-anchor={a.c === 5 ? 'middle' : 'start'} class="rot">{a.nome}</text>
      <Alca x={q.x} y={q.y} rotulo={`Hidrogênio ${a.nome}: puxar para fora`} min={0} max={a.D} valor={Math.round(forca[a.id] ?? 0)} texto={`${Math.round(forca[a.id] ?? 0)} de energia gasta`} aomover={(p) => puxa(a, ((Math.hypot(p.x - CX, p.y - CY) - R - 26) / 44) * 445)} aoseta={(d) => puxa(a, (forca[a.id] ?? 0) + Math.abs(d) * 90)} aosoltar={() => {}} />
    {/if}{/each}
    <!-- medidor de energia gasta -->
    <rect x="312" y="40" width="22" height="200" rx="11" class="tubo" /><rect x="312" y={240 - ((saiu ? h!.D : atual) / 445) * 200} width="22" height={((saiu ? h!.D : atual) / 445) * 200} rx="11" class="cheio" />
    <text x="323" y="262" text-anchor="middle" class="rot-b">{Math.round(saiu ? h!.D : atual)}</text><text x="323" y="278" text-anchor="middle" class="rot">kJ/mol</text>
    {#each H.filter((x) => testados.includes(x.id)) as t (t.id)}<path d={`M 300 ${240 - (t.D / 445) * 200} h 12`} class="lig" /><text x="296" y={244 - (t.D / 445) * 200} text-anchor="end" class="rot">{t.nome}</text>{/each}
    {#if des}<Peca casa={{ x: 40, y: 254 }} raio={44} alvos={[{ id: 'c1', x: v(1, R + 20).x, y: v(1, R + 20).y, nome: 'uma ponta do radical' }, { id: 'c3', x: v(3, R + 20).x, y: v(3, R + 20).y, nome: 'outra ponta do radical' }]} rotulo="Bromo" aoencaixar={(i) => (br = i)}><circle r="17" class="bola bromo" /><text y="5" text-anchor="middle" class="bola-t">Br</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if br}{br === 'c3' ? 'O Br entrou na outra ponta e a dupla mudou de lugar.' : 'O Br entrou onde o H estava.'} Neste anel as duas entradas dão a mesma molécula, 3-bromociclo-hexeno. Numa cadeia como a do 1-octeno, elas dão produtos diferentes.
    {:else if des}Cedeu com {h!.D} kJ/mol, o menor dos três: o elétron sozinho se divide entre as duas pontas, e isso estabiliza o radical. Leve o Br a uma delas.
    {:else if saiu}Este custou {h!.D} kJ/mol, e o elétron ficou preso num carbono só. {testados.length < 3 ? 'Ponha o H de volta e puxe outro tipo.' : 'Compare as marcas no medidor.'}
    {:else if atual}Esticando: {Math.round(atual)} kJ/mol.
    {:else}Três tipos de H neste anel. Puxe cada um até a ligação ceder. Qual você acha que sai mais barato?{/if}
  </p>
  {#if saiu}<button type="button" class="recomecar" onclick={voltar}>Pôr o H de volta</button>{/if}
</section>

<style>
  .bola { fill: var(--superficie); } .bromo.bola { fill: var(--redox-suave); stroke: var(--redox); }
  .meia { stroke-dasharray: 5 4; } .nuvem { fill: var(--quimiometria-suave); stroke: var(--quimiometria); } .solto { font-size: 26px; font-weight: 700; fill: var(--erro); }
  .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; } .cheio { fill: var(--destaque); }
</style>
