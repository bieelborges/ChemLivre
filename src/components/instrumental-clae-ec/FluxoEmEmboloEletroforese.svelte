<script lang="ts">
  // ============================================================
  // FluxoEmEmboloEletroforese.svelte — cena 4 do M21: perfil parabólico da bomba (CLAE) × perfil plano do fluxo eletrosmótico (EOF), e a corrida de cátions, neutros e ânions
  //   num capilar de sílica rumo ao detector no cátodo (Inst5, p. 688–690, Fig. 30-3 e 30-4; MECC, p. 701). Raios hidratados, D e o pH do EOF abaixo de 8 são EXEMPLO NOSSO;
  //   o EOF de 5 cm/min em pH 8 (50 cm, 25 kV) é do livro (p. 689). Sem formulário. Props: descricao.
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { DADOS, fmt, escala, marcas, eletroferograma, ordemDeChegadaEC, compararPerfis, mobilidadeEOF, curvaAdaptativa } from '../../lib/instrumental-clae-ec';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const EC = DADOS.eletroforese;
  const ROT: Record<string, string> = { cation_pequeno: 'C1', cation_grande: 'C2', neutro_polar: 'N1', neutro_apolar: 'N2', anion: 'A' };

  let iPh = $state(EC.padrao_ph_idx);
  let micelas = $state(false);
  let eof = $state(true);
  const ph = $derived(EC.passos_ph[iPh]);
  const picos = $derived(eletroferograma(ph, { eof, micelas }));
  const chegam = $derived(picos.filter((p) => p.chega));
  const naoChegam = $derived(picos.filter((p) => !p.chega));
  const ordem = $derived(ordemDeChegadaEC(picos));
  const uEOF = $derived(eof ? mobilidadeEOF(ph) * EC.campo_V_cm : 0);
  const perfis = $derived(uEOF > 0 ? compararPerfis(uEOF) : null);
  const juntos = $derived(!micelas && chegam.filter((p) => p.tipo === 'neutro').length === 2);

  const W = 330, H = 336, X0 = 34, X1 = 320;
  // painel de perfis
  const TY = [28, 82], TH = 36;
  const setas = [0.12, 0.3, 0.5, 0.7, 0.88];
  const compr = (perfil: 'parab' | 'plano', f: number) => (perfil === 'plano' ? 74 : 12 + 62 * (1 - ((f - 0.5) / 0.5) ** 2));
  // painel do eletroferograma
  const EY0 = 146, EY1 = 270;
  const xMax = $derived(Math.max(12, Math.min(60, Math.max(...chegam.map((p) => p.tR), 5) * 1.12)));
  const xs = $derived(escala(0, xMax, X0, X1));
  const sigmaVis = (p: { tR: number; sigma: number }) => Math.max(p.sigma, xMax * 0.006);
  const picosDesenho = $derived(chegam.map((p) => ({ ...p, sigma: sigmaVis(p), area: sigmaVis(p) * Math.sqrt(2 * Math.PI) })));
  const ys = escala(0, 1.15, EY1, EY0);
  const caminho = $derived(curvaAdaptativa(picosDesenho, 0, xMax, 300).map((q, i) => `${i ? 'L' : 'M'}${xs(q.t).toFixed(1)} ${ys(q.y).toFixed(1)}`).join(' '));
  const ticks = $derived(marcas(0, xMax, 5));
  const rotulos = $derived(
    (() => {
      const vistos: { tR: number; txt: string }[] = [];
      for (const p of [...chegam].sort((a, b) => a.tR - b.tR)) {
        const ult = vistos[vistos.length - 1];
        if (ult && Math.abs(ult.tR - p.tR) < 1e-6) ult.txt = ult.txt.startsWith('N') ? 'N' : ult.txt;
        else vistos.push({ tR: p.tR, txt: ROT[p.id] });
      }
      return vistos;
    })(),
  );
  const min = (v: number) => `${fmt(v, v >= 10 ? 0 : 1)} min`;
  const nome = (id: string) => EC.analitos.find((a) => a.id === id)!.nome.toLowerCase();

  const leitura = $derived(
    `Tampão em pH ${ph}${eof ? '' : ', capilar revestido (sem EOF)'}${micelas ? ', com micelas de SDS' : ''}. ` +
      (eof ? (uEOF > 0 ? `O EOF empurra a solução a ${fmt(uEOF * 60, 1)} cm/min rumo ao cátodo. ` : 'Em pH 3 os silanóis não ionizam e não há EOF. ') : '') +
      (chegam.length ? `Chegam ao detector, em ordem: ${[...chegam].sort((a, b) => a.tR - b.tR).map((p) => `${nome(p.id)} (${min(p.tR)})`).join(', ')}. ` : 'Nada chega ao detector. ') +
      (juntos ? 'Os dois neutros saem juntos, na velocidade do EOF, num pico só. ' : '') +
      (naoChegam.length ? `Não chegam ao cátodo: ${naoChegam.map((p) => nome(p.id)).join(', ')}. ` : '') +
      (perfis ? `Com o perfil plano do EOF, N ≈ ${fmt(perfis.NPlano / 1000, 0)} mil pratos; o mesmo capilar com perfil parabólico, N ≈ ${fmt(perfis.NParabolico / 1000, 0)} mil.` : ''),
  );
</script>

<section class="painel" data-area="solidos" aria-label="Fluxo eletrosmótico e eletroforese capilar" aria-describedby={`${uid}-d`}>
  <div class="controles">
    <span class="rot-regua">pH do tampão: <strong>{ph}</strong></span>
    <Regua rotulo="pH do tampão" min={0} max={EC.passos_ph.length - 1} marcas={EC.passos_ph.map((_: number, i: number) => i)} bind:valor={iPh} falado={(v) => `pH ${EC.passos_ph[v]}`} />
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H + 36}`} role="group" aria-label={`Perfis de velocidade parabólico e plano e eletroferograma. ${leitura}`}>
      <FichaSvg x={2} y={2} w={78} h={28} rotulo="Só tampão" ativa={!micelas} aria="Meio de separação: tampão simples" onescolher={() => (micelas = false)} />
      <FichaSvg x={84} y={2} w={78} h={28} rotulo="Com micelas" ativa={micelas} aria="Meio de separação: com micelas de SDS" onescolher={() => (micelas = true)} />
      <FichaSvg x={168} y={2} w={78} h={28} rotulo="Sílica nua" ativa={eof} aria="Parede do capilar: sílica nua, com fluxo eletrosmótico" onescolher={() => (eof = true)} />
      <FichaSvg x={250} y={2} w={78} h={28} rotulo="Revestido" ativa={!eof} aria="Parede do capilar: revestido, sem fluxo eletrosmótico" onescolher={() => (eof = false)} />
      <g transform="translate(0,36)">
      {#each [['parab', 'Bomba (CLAE): perfil parabólico'], ['plano', 'EOF: perfil plano']] as [tipo, titulo], i (tipo)}
        <text x={X0} y={TY[i] - 5} class="rot forte">{titulo}</text>
        <rect x={X0} y={TY[i]} width={X1 - X0} height={TH} class="tubo" />
        {#each setas as f (f)}
          {@const y = TY[i] + f * TH}
          {@const c = compr(tipo as 'parab' | 'plano', f)}
          <line x1={X0 + 8} x2={X0 + 8 + c} y1={y} y2={y} class="seta" /><path d={`M${X0 + 8 + c} ${y} l-5 -3 m5 3 l-5 3`} class="seta" />
        {/each}
      {/each}

      <text x="4" y={EY0 - 14} class="rot">sinal no detector (cátodo); altura normalizada</text>
      <line x1={X0} x2={X1} y1={EY1} y2={EY1} class="eixo" />
      {#each ticks as v (v)}<text x={xs(v)} y={EY1 + 13} text-anchor="middle" class="rot">{v}</text>{/each}
      <text x={X1} y={EY1 + 27} text-anchor="end" class="rot">tempo de migração (min)</text>
      {#if chegam.length}
        <path d={`${caminho} L${xs(xMax)} ${EY1} L${xs(0)} ${EY1} Z`} class="area" /><path d={caminho} class="linha" />
        {#each rotulos as r, i (r.tR)}
          <text x={Math.min(X1 - 8, xs(r.tR))} y={ys(1) - 5 - (i % 2) * 12} text-anchor="middle" class="rot forte">{r.txt}</text>
        {/each}
      {:else}<text x={X0 + 10} y={(EY0 + EY1) / 2} class="rot">nenhum analito passa pelo detector</text>{/if}
      </g>
    </svg>
    <figcaption>
      Paredes de sílica negativas (Si–O⁻) puxam a solução ao cátodo. C1 cátion pequeno · C2 cátion maior · N neutros (juntos) ou N1 polar e N2 apolar (micelas) · A ânion. Picos mais estreitos que o desenho são alargados para caber; a largura real está no número de pratos.
    </figcaption>
  </figure>
  <p class="leitura" role="status">{leitura}</p>
  <p class="rodape">Livro: EOF ≈ 5 cm/min em pH 8, 50 cm e 25 kV (Inst5, p. 689); ordem cátions, neutros juntos, ânions (Fig. 30-4, p. 690); N = μV/(2D), 100 mil a 200 mil pratos (p. 688–689). Raios hidratados, D, a rampa de pH 3 a 8 e a micela são didáticos. Alta tensão: intertravamento na porta e aterramento (Agilent CE / Beckman P/ACE).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .tubo { fill: var(--area-suave); stroke: var(--texto-secundario); stroke-width: 1.4; }
  .seta { stroke: var(--texto); stroke-width: 1.8; fill: none; stroke-linecap: round; }
  .area { fill: var(--area-suave); opacity: 0.85; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.2; stroke-linejoin: round; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 10em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
