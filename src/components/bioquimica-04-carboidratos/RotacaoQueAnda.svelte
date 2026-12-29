<script lang="ts">
  // Cena 3: tubo do polarímetro com α ou β pura. A leitura anda até o mesmo valor vindo dos dois lados; o ácido só acelera.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import AnelAcucar from './AnelAcucar.svelte';
  import FrascoReagenteSvg from '../visuais/FrascoReagenteSvg.svelte';
  import ContaGotasSvg from '../visuais/ContaGotasSvg.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  import { dados, fracaoAlfa } from '../../lib/bioquimica-04-carboidratos';
  import { rotacaoObservada } from '../../lib/organica-03-estereoquimica';
  let { descricao }: { descricao: string } = $props();

  const { alfa: A, beta: B, equilibrio: EQ } = dados.rotacoes, E = dados.escolhas_didaticas;
  const obs = (r: number) => rotacaoObservada(r, E.caminho_dm, E.concentracao_g_mL);
  let forma = $state<null | 'a' | 'b'>(null), acido = $state(false), rot = $state(0), t = $state(0), chute = $state<number | null>(null), aviso = $state('');
  let rastros = $state<{ f: 'a' | 'b'; ac: boolean; p: [number, number][] }[]>([]);
  const k = $derived(acido ? E.k_acido_por_s : E.k_por_s);
  const fim = $derived(forma !== null && Math.abs(rot - EQ) < 0.6);
  const nA = $derived(forma ? Math.round(fracaoAlfa(rot) * 11) : 0);
  // qual dos anéis está aberto agora: só um por vez, para lembrar que a forma aberta é rara
  let aberto = $state(-1), rel = 0;
  $effect(() => { if (!forma) return; return animar((dt) => {
    if (t < 16) { t += dt; rot += (EQ - rot) * (1 - Math.exp(-k * dt)); const r = rastros[rastros.length - 1]; if (r && t - (r.p.at(-1)?.[0] ?? -1) > 0.15) r.p.push([t, rot]); }
    rel += dt; if (rel > (acido ? 0.25 : 0.7)) { rel = 0; aberto = aberto >= 0 ? -1 : Math.floor(Math.random() * 11); }
  }); });
  function por(f: 'a' | 'b') {
    if (chute === null) { aviso = 'Antes, gire o marcador do mostrador até onde você acha que a leitura vai parar.'; return; }
    forma = f; rot = f === 'a' ? A : B; t = 0; acido = false; aviso = '';
    rastros = [...rastros.filter((r) => r.f !== f || r.ac), { f, ac: false, p: [[0, rot]] }];
    if (semMovimento()) { rastros[rastros.length - 1].p = Array.from({ length: 33 }, (_, i) => [i / 2, EQ + (rot - EQ) * Math.exp(-E.k_por_s * (i / 2))]); rot = EQ; t = 16; }
  }
  function pingar() { if (!forma) { aviso = 'Encha o tubo primeiro: arraste o frasco de α ou o de β.'; return; } acido = true; aviso = ''; const r = rastros[rastros.length - 1]; if (r) r.ac = true; }
  // mostrador: 0 a 12° de rotação observada, ampliados num arco de 180°
  const C = { x: 316, y: 128 }, RM = 62;
  const ang = (o: number) => Math.PI * (1 - lim(o, 0, 12) / 12), px = (o: number, r: number) => C.x + r * Math.cos(ang(o)), py = (o: number, r: number) => C.y - r * Math.sin(ang(o));
  const doDedo = (q: { x: number; y: number }) => { const a = Math.atan2(C.y - q.y, q.x - C.x); return lim((1 - (a < -Math.PI / 2 ? Math.PI : Math.max(0, a)) / Math.PI) * 12, 0, 12); };
  const gx = (s: number) => 34 + s * 10.8, gy = (o: number) => 160 - o * 11;
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Mutarrotação no polarímetro">
  <div class="par">
    <svg viewBox="0 0 400 300" class="cena-svg" role="group" aria-label={descricao}>
      <!-- tubo -->
      <line x1="2" y1="104" x2="250" y2="104" class="luz" /><rect x="18" y="62" width="216" height="84" rx="10" class="tubo" class:cheio={forma} /><rect x="12" y="56" width="10" height="96" rx="3" class="tampa" /><rect x="230" y="56" width="10" height="96" rx="3" class="tampa" /><rect x="112" y="46" width="28" height="17" class="boca" />
      {#if forma}{#each Array(11) as _, i (i)}<AnelAcucar x={42 + (i % 4) * 50 + (Math.floor(i / 4) === 1 ? 16 : 0)} y={80 + Math.floor(i / 4) * 25} k={0.36} letras={false} oh4={false} anomero={aberto === i ? 'aberto' : i * 7 % 11 < nA ? 'a' : 'b'} />{/each}{/if}
      <text x="126" y="172" text-anchor="middle" class="rot">{forma ? `${nA} α e ${11 - nA} β${acido ? ', com ácido' : ''}` : 'tubo com água'}</text>
      <!-- mostrador -->
      <path d={`M ${C.x - RM} ${C.y} A ${RM} ${RM} 0 0 1 ${C.x + RM} ${C.y} Z`} class="mostrador" />
      {#each [0, 2, 4, 6, 8, 10, 12] as o (o)}<line x1={px(o, RM - 7)} y1={py(o, RM - 7)} x2={px(o, RM)} y2={py(o, RM)} class="eixo" /><text x={px(o, RM - 17)} y={py(o, RM - 17) + (o % 12 ? 4 : -3)} text-anchor="middle" class="rot">{o}</text>{/each}
      {#if forma}<line x1={C.x} y1={C.y} x2={px(obs(rot), RM - 6)} y2={py(obs(rot), RM - 6)} class="ponteiro" />{/if}<circle cx={C.x} cy={C.y} r="5" class="tampa" />
      <text x={C.x} y="150" text-anchor="middle" class="rot-b">{forma ? `+${fmt(obs(rot), 2)}°` : 'mostrador'}</text><text x={C.x} y="166" text-anchor="middle" class="rot">escala ampliada</text>
      <circle cx={px(chute ?? 6, RM + 13)} cy={py(chute ?? 6, RM + 13)} r="10" class="alca" class:vazia={chute === null} />
      <Alca x={px(chute ?? 6, RM + 13)} y={py(chute ?? 6, RM + 13)} rotulo="Previsão: onde a leitura vai parar" min={0} max={12} valor={Math.round((chute ?? 6) * 10) / 10} texto={chute === null ? 'sem previsão' : `${fmt(chute, 1)} graus`} cursor="grab" aomover={(q) => { if (!forma) { chute = doDedo(q); aviso = ''; } }} aoseta={(d) => { if (!forma) { chute = lim((chute ?? 6) + d * 0.5, 0, 12); aviso = ''; } }} />
      {#if !acido}<text x="244" y="284" class="rot">ácido</text>{/if}
      {#if !acido}<Peca casa={{ x: 286, y: 246 }} w={46} h={92} raio={60} mostrarLugares={false} alvos={[{ id: 't', x: 126, y: 44, nome: 'boca do tubo' }]} rotulo="Conta-gotas com ácido" aoencaixar={pingar}><g transform="translate(0 42)"><ContaGotasSvg altura={84} cor="var(--erro)" /></g></Peca>{/if}
      <Peca casa={{ x: 62, y: 242 }} w={60} h={92} raio={84} mostrarLugares={false} alvos={[{ id: 't', x: 126, y: 104, nome: 'tubo' }]} rotulo="Frasco de α pura" aoencaixar={() => por('a')}><FrascoReagenteSvg altura={88} titulo="α pura" letra={10} cor="var(--redox-suave)" /></Peca>
      <Peca casa={{ x: 142, y: 242 }} w={60} h={92} raio={84} mostrarLugares={false} alvos={[{ id: 't', x: 126, y: 104, nome: 'tubo' }]} rotulo="Frasco de β pura" aoencaixar={() => por('b')}><FrascoReagenteSvg altura={88} titulo="β pura" letra={10} cor="var(--quimiometria-suave)" /></Peca>
    </svg>
    <svg viewBox="0 0 220 196" class="cena-svg grafico" role="img" aria-label="Rotação observada contra o tempo: as curvas que partem de α e de β chegam ao mesmo valor">
      <path d="M 34 22 V 160 H 212" class="eixo" /><text x="34" y="14" class="rot">leitura / grau</text><text x="210" y="188" text-anchor="end" class="rot">tempo</text>
      {#each [obs(B), obs(A)] as o (o)}<text x="29" y={gy(o) + 4} text-anchor="end" class="rot">{fmt(o, 1)}</text>{/each}
      {#if chute !== null}<line x1="34" y1={gy(chute)} x2="208" y2={gy(chute)} class="chute" /><text x="208" y={gy(chute) - 5} text-anchor="end" class="rot">sua previsão</text>{/if}
      {#each rastros as r, i (i)}<polyline points={r.p.map(([s, v]) => `${gx(s)},${gy(obs(v))}`).join(' ')} class="ras" class:beta={r.f === 'b'} />{/each}
      {#if forma}<circle cx={gx(Math.min(t, 16))} cy={gy(obs(rot))} r="5" class="pt" class:beta={forma === 'b'} />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !forma}{chute === null ? 'Onde a leitura vai parar? Gire o marcador do mostrador.' : 'Previsão marcada. Arraste o frasco de α ou o de β até o tubo.'}
    {:else if !fim}A leitura {forma === 'a' ? 'cai' : 'sobe'} sozinha: os anéis abrem e fecham, e a mistura muda. {acido ? 'O ácido acelera a troca.' : 'Pingue ácido para acelerar.'}
    {:else}Parou em +{fmt(obs(EQ), 2)}°, com cerca de 37 % de α e 63 % de β. {Math.abs((chute ?? 0) - obs(EQ)) < 0.8 ? 'Sua previsão chegou perto. ' : ''}{rastros.length > 1 ? 'As duas curvas terminam no mesmo lugar, com ou sem ácido.' : `Agora comece pela ${forma === 'a' ? 'β' : 'α'}.`}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { forma = null; chute = null; rastros = []; acido = false; aviso = ''; }}>Recomeçar</button>
</section>

<style>
  .luz { stroke: var(--solidos); stroke-width: 7; opacity: 0.5; }
  .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .tubo.cheio { fill: var(--destaque-suave); } .tampa { fill: var(--texto-secundario); } .boca { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .mostrador { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .ponteiro { stroke: var(--erro); stroke-width: 3; stroke-linecap: round; }
  .chute { stroke: var(--destaque); stroke-width: 1.6; stroke-dasharray: 5 4; }
  .ras { fill: none; stroke: var(--redox); stroke-width: 2.6; } .ras.beta { stroke: var(--quimiometria); } .pt { fill: var(--redox); } .pt.beta { fill: var(--quimiometria); }
</style>
