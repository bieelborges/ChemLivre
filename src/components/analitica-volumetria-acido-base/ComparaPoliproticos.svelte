<script lang="ts">
  // ============================================================
  // ComparaPoliproticos.svelte — cena 4 do módulo 7 da Analítica.
  // Quatro ácidos (H₃PO₄, ácido maleico, ácido oxálico e H₂SO₄), 25,00 mL de 0,1000 M com NaOH 0,1000 M, como na Fig. 15.4 (p. 420–421) e Ex. 15.9 (p. 415–420
  // do Skoog et al., 8ª ed.). O eixo x é "mol de OH⁻ por mol de ácido", para alinhar os pontos de equivalência. Regra prática do livro (p. 420):
  // dois pontos finais úteis se Ka1/Ka2 > 10⁴ e o Ka mais fraco > 10⁻⁸ (o corte de 10³ para "pequeno" é nosso).
  // Química: src/lib/analitica-volumetria-acido-base.ts. Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { curvaTitulacaoExata, sistemaDeFamilia, familia, pKa, cientifico, fmt, type Nitidez } from '../../lib/analitica-volumetria-acido-base';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPH from './CurvaPH.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const V0 = 25;
  const C = 0.1;
  const ACIDOS = [
    { id: 'fosforico', nome: 'H₃PO₄' },
    { id: 'maleico', nome: 'Ácido maleico' },
    { id: 'oxalico', nome: 'Ácido oxálico' },
    { id: 'bissulfato', nome: 'H₂SO₄' },
  ];
  const XS = [0, 0.25, 0.5, 0.75, 0.9, 0.99, 1, 1.01, 1.1, 1.5, 1.9, 1.99, 2, 2.01, 2.1, 2.5, 2.9, 2.99, 3, 3.01, 3.1];
  let iX = $state(0);
  const x = $derived(XS[iX]);

  const TXT: Record<Nitidez, string> = { nitido: 'nítido', marginal: 'pequeno', ausente: 'sem salto útil' };
  const tiles = ACIDOS.map((a) => {
    const s = sistemaDeFamilia(a.id);
    const f = familia(a.id);
    const curva = curvaTitulacaoExata(s, C, V0, C, 3.2 * V0);
    const razao = f.kas.length > 1 ? `Ka1/Ka2 = ${cientifico(f.kas[0] / f.kas[1], 1)}` : `1º próton forte; Ka2 = ${cientifico(f.kas[0], 2)}`;
    return {
      ...a, s, f, curva, razao,
      pka: f.kas.map((k) => fmt(pKa(k), 2)).join(' · '),
      pontos: curva.pontos.map((p) => ({ x: p.v / V0, y: p.pH })),
      pes: curva.equivalencias.map((e) => ({ v: e.v / V0, rotulo: e.rotulo, nitidez: e.nitidez })),
    };
  });
  const leituras = $derived(tiles.map((t) => ({ pH: t.curva.phEmVolume(x * V0) })));
  const leitura = $derived(
    `Com ${fmt(x, 2)} mol de OH⁻ por mol de ácido: ` + tiles.map((t, i) => `${t.nome} pH ${fmt(leituras[i].pH, 2)}`).join('; ') + '.'
  );
</script>

<section class="pol" data-area="acidos" aria-label="Comparação de ácidos polipróticos">
  <div class="controles"><Passo rotulo="OH⁻ por mol de ácido" valor={fmt(x, 2)} indice={iX} total={XS.length} aoMudar={(i) => (iX = i)} /></div>

  <div class="grade">
    {#each tiles as t, i (t.id)}
      <article class="tile" aria-label={`${t.nome}: ${t.pes.map((p) => `${p.rotulo} ${TXT[p.nitidez]}`).join(', ')}`}>
        <h3 class="nome">{t.nome}</h3>
        <p class="info">pKa {t.pka} · {t.razao}</p>
        <CurvaPH
          series={[{ id: 'c', rotulo: 'pH', pontos: t.pontos, marca: { x, y: leituras[i].pH } }]}
          xMax={3.2}
          verticais={t.pes.map((p) => ({ v: p.v, rotulo: p.rotulo }))}
          yMin={0}
          yMax={14}
          yRotuloEixo="pH"
          xRotuloEixo="mol de OH⁻ por mol de ácido"
          casasX={1}
          altura={190}
          descricao={`Curva de titulação de ${t.nome} com NaOH. ${t.pes.map((p) => `${p.rotulo}: salto ${TXT[p.nitidez]}`).join('; ')}. ${i === 0 ? descricao : ''} pH atual: ${fmt(leituras[i].pH, 2)}.`}
        />
        <ul class="saltos">
          {#each t.pes as p (p.rotulo)}<li>{p.rotulo}: <strong>{TXT[p.nitidez]}</strong></li>{/each}
        </ul>
      </article>
    {/each}
  </div>

  <p class="so-leitor" aria-live="polite">{leitura}</p>
  <p class="rodape">
    Ka: Apêndice 3 do Skoog (p. A-9 e A-10); regra de 10⁴ e 10⁻⁸: p. 420; o corte de 10³ é nosso.
  </p>
</section>

<style>
  .pol { display: grid; gap: var(--espaco-3); min-width: 0; }
  .controles { max-width: 34rem; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grade { display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); }
  .tile { display: grid; gap: var(--espaco-2); min-width: 0; padding: var(--espaco-3); border: 1px solid var(--borda); border-radius: var(--raio-md); background: var(--superficie); }
  .nome { margin: 0; font-size: var(--tamanho-h3); font-family: var(--fonte-titulo); color: var(--texto); }
  .info, .saltos, .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .info { color: var(--texto-secundario); }
  .saltos { display: flex; flex-wrap: wrap; gap: var(--espaco-3); padding: 0; list-style: none; }
  .leitura { min-height: 4.5em; }
  .rodape { color: var(--texto-secundario); }
</style>
