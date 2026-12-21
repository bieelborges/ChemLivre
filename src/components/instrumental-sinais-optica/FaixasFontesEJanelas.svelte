<script lang="ts">
  // ============================================================
  // FaixasFontesEJanelas.svelte — cena 3 do M13: fontes contínuas × de linha e janelas ópticas, num eixo de comprimento de onda logarítmico.
  //   Fontes contínuas: Fund8, Tab. 25.1, p. 756 (Globar a 1300–1500 K: Inst5, p. 350); fonte de linha: cátodo oco (Inst5, Seção 7B-2, p. 142);
  //   janelas: Inst5, Fig. 7-2a, p. 141 e texto da p. 159 (quartzo < 350 nm até 3 µm; vidro 350–2000 nm; NaCl no IV, p. 364). Os limites do NaCl e o limite
  //   inferior do quartzo são leitura aproximada do gráfico (sem número impresso). KBr e ZnSe conferidos (Fig. 7-2a e óptica), mantidos fora do SVG para clareza.
  // Interação: um passo escolhe uma região de interesse (exemplo nosso); sem formulário. Props: descricao (obrigatório).
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';
  import { DADOS, fmt, cmParaNm, fontesQueCobrem, janelasQueTransmitem } from '../../lib/instrumental-sinais-optica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const CU = DADOS.fontes_opticas.linhas.exemplo_cu_nm;
  const PONTOS = [
    { rotulo: '220 nm · UV', nm: 220 },
    { rotulo: '520 nm · visível', nm: 520 },
    { rotulo: 'Cu 324,7 nm · linha atômica', nm: CU },
    { rotulo: '1700 cm⁻¹ · IV médio', nm: cmParaNm(1700) },
  ];
  const CURTO: Record<string, string> = {
    xenonio: 'Xenônio', deuterio: 'D₂ / H₂', 'tungstenio-halogenio': 'W-halogênio', tungstenio: 'Tungstênio', nernst: 'Nernst', nicromo: 'Nicromo', globar: 'Globar',
    quartzo: 'Quartzo', 'vidro-silicato': 'Vidro', nacl: 'NaCl',
  };
  let i = $state(0);
  const p = $derived(PONTOS[i]);
  const fontes = $derived(fontesQueCobrem(p.nm));
  const janelas = $derived(janelasQueTransmitem(p.nm).filter((j) => j.id in CURTO));
  const ehLinha = $derived(Math.abs(p.nm - CU) < 1);

  const W = 330, H = 258, X0 = 92, X1 = 322, Y0 = 22, DY = 18;
  const xl = escala(2, Math.log10(40000), X0, X1);
  const FS = DADOS.fontes_opticas.itens;
  const JS = DADOS.materiais_janelas.itens.filter((j) => j.id in CURTO && j.faixa_nm);
  const yFonte = (k: number) => Y0 + k * DY;
  const yCatodo = Y0 + FS.length * DY;
  const yJan = (k: number) => Y0 + (FS.length + 1) * DY + 10 + k * DY;
  const YB = yJan(JS.length - 1) + 16;
  const MARC = [100, 200, 400, 700, 1000, 2000, 5000, 10000, 40000];
  const nomeNm = (v: number) => (v >= 1000 ? `${fmt(v / 1000, 0)} µm` : `${v}`);
  const lista = (xs: { rotulo: string }[]) => (xs.length ? xs.map((x) => x.rotulo).join('; ') : 'nenhuma da lista');
  const leitura = $derived(
    `${p.rotulo} (${fmt(p.nm, p.nm < 1000 ? 1 : 0)} nm). ${ehLinha ? 'Linha atômica: pede fonte de linha, a lâmpada de cátodo oco do próprio elemento. ' : ''}Fontes contínuas que cobrem: ${lista(fontes)}. Janelas ou cubetas que transmitem: ${lista(janelas)}.`
  );
</script>

<section class="painel" data-area="elementos" aria-label="Faixas de fontes ópticas e de janelas de transparência" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Região de interesse" valor={p.rotulo} indice={i} total={PONTOS.length} aoMudar={(k) => (i = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Faixas de comprimento de onda de sete fontes contínuas, de uma fonte de linha e de três materiais de janela, em escala logarítmica de 100 a 40 mil nanômetros. Linha vertical em ${fmt(p.nm, 1)} nanômetros. Cobrem este ponto: ${lista(fontes)}; janelas: ${lista(janelas)}.`}>
      <text x="4" y="12" class="t forte">Fontes</text>
      {#each FS as f, k (f.id)}
        {@const dentro = fontes.some((x) => x.id === f.id)}
        <text x={X0 - 6} y={yFonte(k) + 15} text-anchor="end" class={dentro ? 't forte' : 't'}>{CURTO[f.id]}</text>
        <rect x={xl(Math.log10(f.faixa_nm[0]))} y={yFonte(k) + 6} width={xl(Math.log10(f.faixa_nm[1])) - xl(Math.log10(f.faixa_nm[0]))} height="10" class={dentro ? 'cheia' : 'vazia'} />
      {/each}
      <text x={X0 - 6} y={yCatodo + 15} text-anchor="end" class={ehLinha ? 't forte' : 't'}>Cátodo oco</text>
      <line x1={xl(Math.log10(CU))} x2={xl(Math.log10(CU))} y1={yCatodo + 3} y2={yCatodo + 19} class={ehLinha ? 'linhaAt cheiaL' : 'linhaAt'} />
      <text x={xl(Math.log10(CU)) + 6} y={yCatodo + 15} class="t">linha do Cu</text>
      <text x="4" y={yJan(0) - 6} class="t forte">Janelas</text>
      {#each JS as j, k (j.id)}
        {@const dentro = janelas.some((x) => x.id === j.id)}
        <text x={X0 - 6} y={yJan(k) + 15} text-anchor="end" class={dentro ? 't forte' : 't'}>{CURTO[j.id]}</text>
        <rect x={xl(Math.log10(j.faixa_nm![0]))} y={yJan(k) + 6} width={xl(Math.log10(j.faixa_nm![1])) - xl(Math.log10(j.faixa_nm![0]))} height="10" class={dentro ? 'cheia' : 'vazia'} />
      {/each}
      <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" />
      {#each MARC as m (m)}<line x1={xl(Math.log10(m))} x2={xl(Math.log10(m))} y1={YB} y2={YB + 4} class="eixo" /><text x={xl(Math.log10(m))} y={YB + 16} text-anchor="middle" class="t">{nomeNm(m)}</text>{/each}
      <line x1={xl(Math.log10(p.nm))} x2={xl(Math.log10(p.nm))} y1={Y0 - 4} y2={YB} class="marca" />
      <text x={X1} y={H - 2} text-anchor="end" class="t">λ (nm) →</text>
    </svg>
    <figcaption>Barra cheia: cobre a região escolhida. Janelas com limites lidos no gráfico do livro (aproximados).</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .forte { font-weight: 700; }
  .cheia { fill: var(--area); stroke: var(--area); stroke-width: 1.5; }
  .vazia { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.2; stroke-dasharray: 3 2; }
  .linhaAt { stroke: var(--texto-secundario); stroke-width: 2; }
  .cheiaL { stroke: var(--area); stroke-width: 3; }
  .marca { stroke: var(--texto); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .leitura { margin: 0; min-height: 6.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
