<script lang="ts">
  // ============================================================
  // ChamaLaminarEAltura.svelte — cena 3 do M17: chama laminar (ar–acetileno × N₂O–acetileno) e altura de observação.
  //   Tab. 9-1, p. 195; zonas da chama Fig. 9-2, p. 196; perfil de absorbância Fig. 9-4, p. 196: Mg passa por um máximo (átomos que se
  //   formam e depois se oxidam), Ag sobe sempre, Cr só diminui (óxidos muito estáveis). Os valores das curvas são NOSSOS (forma qualitativa).
  // Interação: dois botões de chama e um passo de altura. Sem formulário. Props: descricao.
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { DADOS, fmt, escala, marcas, chamaPorId, perfilAbsorbanciaChama } from '../../lib/instrumental-absorcao-atomica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const ELS = DADOS.perfis_chama.elementos;
  const CHAMAS = [{ id: 'c2h2-ar', rotulo: 'Ar–acetileno' }, { id: 'c2h2-n2o', rotulo: 'N₂O–acetileno' }];
  const ALTURAS = Array.from({ length: 11 }, (_, k) => k / 10);
  let ic = $state(0);
  let ih = $state(5);
  const chama = $derived(chamaPorId(CHAMAS[ic].id));
  const h = $derived(ALTURAS[ih]);

  // esquema da chama (esquerda)
  const FW = 190, FH = 212, FY0 = 170, FY1 = 20; // y do queimador e do topo
  const yh = escala(0, 1, FY0, FY1);
  const ZONAS = [{ a: 0, b: 0.18, nome: 'primária' }, { a: 0.18, b: 0.7, nome: 'entre zonas' }, { a: 0.7, b: 1, nome: 'secundária' }];
  // gráfico (direita)
  const GW = 190, GH = 200, GX0 = 30, GX1 = 182, GYT = 20, GYB = 170;
  const gx = escala(0, 1, GX0, GX1), gy = escala(0, 1.05, GYB, GYT);
  const caminho = (id: string) => Array.from({ length: 81 }, (_, k) => `${k === 0 ? 'M' : 'L'}${gx(k / 80).toFixed(1)},${gy(perfilAbsorbanciaChama(id, k / 80)).toFixed(1)}`).join(' ');
  const estilos = ['', 'tr', 'pt'];
  const valores = $derived(ELS.map((e) => ({ rotulo: e.rotulo, v: perfilAbsorbanciaChama(e.id, h) })));
  const leitura = $derived(
    `Altura ${fmt(100 * h, 0)} % do topo da região observada. Absorbância relativa: ${valores.map((x) => `${x.rotulo} ${fmt(100 * x.v, 0)} %`).join('; ')}. ${CHAMAS[ic].rotulo}: ${chama.t_min_c} a ${chama.t_max_c} °C, velocidade máxima de queima ${chama.v_min_cm_s === chama.v_max_cm_s ? chama.v_max_cm_s : `${chama.v_min_cm_s} a ${chama.v_max_cm_s}`} cm/s.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Chama laminar e altura de observação" aria-describedby={`${uid}-d`}>
  <div><span class="rot-regua">{'Altura do feixe na chama'}: <strong>{`${fmt(100 * h, 0)} %`}</strong></span>
    <Regua rotulo={'Altura do feixe na chama'} min={0} max={ALTURAS.length - 1} marcas={Array.from({ length: ALTURAS.length }, (_, i) => i)} valor={ih} onmudou={(v) => (ih = v)} /></div>
  <div class="duas">
    <figure>
      <svg viewBox={`0 0 ${FW} ${FH + 36}`} role="group" aria-label={`Esquema da chama laminar sobre o queimador, com a zona primária na base, a região entre zonas no meio e a zona secundária no topo. Uma seta horizontal marca onde passa o feixe da lâmpada, a ${fmt(100 * h, 0)} por cento da altura.`}>
      {#each CHAMAS as c, k (c.id)}
          <FichaSvg x={1 + k * 94} y={2} w={90} h={28} rotulo={c.rotulo} ativa={ic === k} aria="Mistura de gases" onescolher={() => (ic = k)} fonte={10} />
        {/each}
      <g transform="translate(0,36)">
        <rect x="35" y={FY0} width="80" height="16" class="queimador" />
        {#each ZONAS as z (z.nome)}
          <rect x="45" y={yh(z.b)} width="60" height={yh(z.a) - yh(z.b)} class={`zona ${z.nome === 'entre zonas' ? 'meio' : ''}`} />
          <text x="112" y={(yh(z.a) + yh(z.b)) / 2 + 4} class="t">{z.nome}</text>
        {/each}
        <line x1="6" x2="44" y1={yh(h)} y2={yh(h)} class="feixe" /><polygon points={`44,${yh(h) - 4} 52,${yh(h)} 44,${yh(h) + 4}`} class="ponta" />
        <text x="6" y={yh(h) - 7} class="t">feixe</text>
        <text x="35" y={FY0 + 32} class="t">queimador</text>
            </g>
    </svg>
      <figcaption>Chama de 5 a 10 cm; o feixe cruza a altura escolhida.</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${GW} ${GH}`} role="img" aria-label={`Absorbância relativa contra a altura na chama para três elementos. Magnésio, linha cheia: sobe, passa por um máximo no meio e cai. Prata, tracejada: sobe até o topo. Cromo, pontilhada: só diminui desde a base. Os valores agora são ${valores.map((x) => `${x.rotulo} ${fmt(100 * x.v, 0)} por cento`).join(', ')}.`}>
        <line x1={GX0} x2={GX1} y1={GYB} y2={GYB} class="eixo" /><line x1={GX0} x2={GX0} y1={GYT} y2={GYB} class="eixo" />
        {#each marcas(0, 1, 3) as t (t)}<line x1={gx(t)} x2={gx(t)} y1={GYB} y2={GYB + 4} class="eixo" /><text x={gx(t)} y={GYB + 17} text-anchor="middle" class="t">{fmt(100 * t, 0)}</text>{/each}
        <line x1={gx(h)} x2={gx(h)} y1={GYT} y2={GYB} class="marca" />
        {#each ELS as e, i (e.id)}
          <path d={caminho(e.id)} class={`curva ${estilos[i]}`} />
          <circle cx={gx(h)} cy={gy(perfilAbsorbanciaChama(e.id, h))} r="4.5" class="ponto" />
        {/each}
        <text x={GX0 + 6} y={gy(1.0) - 4} class="t">Mg</text><text x={gx(0.86)} y={gy(0.9) - 6} class="t">Ag</text><text x={gx(0.1)} y={gy(0.86)} class="t">Cr</text>
        <text x={GX1} y={GH - 4} text-anchor="end" class="t">altura (%) →</text><text x={GX0 + 4} y={GH - 4} class="t">A relativa ↑</text>
      </svg>
      <figcaption>Cheia: Mg. Tracejada: Ag. Pontilhada: Cr. Forma qualitativa da Fig. 9-4.</figcaption>
    </figure>
  </div>
  <p class="leitura" role="status">{leitura}</p>
  <p class="rodape">Livro: com ar as chamas ficam entre 1700 e 2400 °C e só atomizam amostras que se decompõem com facilidade; amostras refratárias pedem O₂ ou N₂O (Tab. 9-1, p. 195). A chama precisa de fluxo acima da velocidade de queima, senão volta ao queimador (flashback), e a câmara guarda mistura potencialmente explosiva (p. 195 e 197). Os valores das curvas e a altura de cada zona do desenho são exemplo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: var(--espaco-3); min-width: 0; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .queimador { fill: var(--texto-secundario); }
  .zona { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.4; }
  .meio { fill: var(--area-suave); }
  .feixe { stroke: var(--texto); stroke-width: 2.4; }
  .ponta { fill: var(--texto); }
  .marca { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .curva { fill: none; stroke: var(--texto); stroke-width: 2.4; }
  .tr { stroke-dasharray: 7 4; stroke: var(--area); }
  .pt { stroke-dasharray: 2 3; stroke: var(--texto-secundario); }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 1.6; }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
</style>
