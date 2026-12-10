<script lang="ts">
  // ============================================================
  // TendenciasPeriodo.svelte — a MESMA tendência da tabela periódica viva (a âncora), agora como linha:
  // a propriedade ao longo do período 2, 3 e 4 (só blocos s e p, para os períodos caberem no mesmo eixo).
  // Cena "Tendências" do módulo 1. Desenho: GraficoSVG (biblioteca genérica); dados: src/data/estrutura-atomica.json
  // pelo modelo (valorDe; nenhum número digitado aqui).
  //
  // Props:
  //   propriedade  a que aparece ao abrir: 'raio' | 'ei' | 'afinidade' | 'eletronegatividade' | 'zef' (padrão 'raio')
  //   periodos     períodos ligados ao abrir (padrão [2, 3])
  //   descricao    (obrigatório) frase para leitor de tela
  //
  // Interação: botões escolhem a propriedade e ligam/desligam cada período; tocar num ponto abre o cartão colado a ele
  // (valor, unidade, fonte, "sem dado" com o motivo). Na EI₁, os pontos que andam na CONTRAMÃO do período ganham um anel
  // (calculado por quebrasDeTendencia, não marcado à mão).
  // ============================================================
  import { untrack } from 'svelte';
  import GraficoSVG, { type SerieGrafico } from '../visuais/GraficoSVG.svelte';
  import { PROPRIEDADES, fonteDe, textoComSubscrito, type Propriedade } from '../../lib/estrutura-atomica';
  import { GRUPOS_SP, quebrasDeTendencia, seriePeriodo } from '../../lib/estrutura-atomica-figuras';

  interface Props {
    propriedade?: Propriedade;
    periodos?: number[];
    descricao: string;
  }
  let { propriedade = 'raio', periodos = [2, 3], descricao }: Props = $props();

  const OPCOES: Propriedade[] = ['raio', 'ei', 'afinidade', 'eletronegatividade', 'zef'];
  const CORES: Record<number, string> = { 2: 'var(--area)', 3: 'var(--elementos)', 4: 'var(--redox)' };
  const TRACOS: Record<number, 'cheio' | 'tracejado' | 'pontilhado'> = { 2: 'cheio', 3: 'tracejado', 4: 'pontilhado' };
  const MARCADORES: Record<number, 'circulo' | 'quadrado' | 'triangulo'> = { 2: 'circulo', 3: 'quadrado', 4: 'triangulo' };

  let prop = $state<Propriedade>(untrack(() => propriedade));
  let ligados = $state<number[]>(untrack(() => [...periodos]));
  const alternar = (p: number) => (ligados = ligados.includes(p) ? (ligados.length > 1 ? ligados.filter((x) => x !== p) : ligados) : [...ligados, p].sort());

  const series = $derived<SerieGrafico[]>(
    ligados.map((per) => {
      const pts = seriePeriodo(per, prop);
      const quebras = prop === 'ei' ? quebrasDeTendencia(pts.map((p) => p.y)) : [];
      return {
        id: `p${per}`,
        rotulo: `Período ${per}`,
        cor: CORES[per],
        traco: TRACOS[per],
        marcador: MARCADORES[per],
        pontos: pts.map((p, i) => ({
          x: p.x,
          y: p.y,
          rotulo: p.el.simbolo,
          chave: p.el.simbolo,
          destaque: quebras.includes(i),
          semDado: p.estado === 'pendente' ? 'Ainda sem fonte com página (pendente).' : p.nota,
          nota: [
            `${p.el.nome}, Z = ${p.el.Z}, grupo ${p.el.grupo}.`,
            p.estado === 'ok' && p.nota ? `(${p.nota})` : '',
            quebras.includes(i) ? 'Este ponto anda na contramão da tendência do período.' : '',
          ].filter(Boolean).join(' '),
        })),
      };
    }),
  );

  // Convenções que a figura precisa declarar (decisões do mapa de fontes, docs/fontes/estrutura-atomica.md)
  const CONVENCAO: Record<Propriedade, string> = {
    raio: 'Raio covalente de Cordero et al. (2008), lido numa tabela secundária: a conferir no artigo. O Miessler (Tab. 2.8, p. 39) usa outra definição, com outros números.',
    ei: '1ª energia de ionização do átomo neutro (CRC, 84ª ed., p. 10-178). Anel = ponto na contramão da subida do período.',
    afinidade: 'Positiva quando o ânion é estável (convenção do CRC, p. 10-147/148, e do Miessler, p. 37–38). Gases nobres, Be, N e Mg: o ânion não é estável (sem valor, não é zero).',
    eletronegatividade: 'Escala de Pauling (CRC, p. 9-74). O Miessler (Tab. 3.5) usa a escala de Allen; os gases nobres não têm valor de Pauling.',
    zef: 'Carga nuclear efetiva do elétron mais externo pelas regras de Slater (aproximação; Miessler, p. 30–33), calculada pelo modelo.',
  };
  const info = $derived(PROPRIEDADES[prop]);
  const marcasX = GRUPOS_SP.map((g, k) => ({ valor: k + 1, rotulo: String(g) }));
</script>

<div class="tendencias" data-area="estrutura">
  <div class="controles">
    <div class="pilulas" role="group" aria-label="Propriedade">
      {#each OPCOES as p}
        <button type="button" class="pilula" aria-pressed={prop === p} onclick={() => (prop = p)}>{#each textoComSubscrito(PROPRIEDADES[p].curto) as pedaco}{#if pedaco.sub}<sub>{pedaco.t}</sub>{:else}{pedaco.t}{/if}{/each}</button>
      {/each}
    </div>
    <div class="pilulas" role="group" aria-label="Períodos mostrados">
      {#each [2, 3, 4] as per}
        <button type="button" class="pilula" aria-pressed={ligados.includes(per)} onclick={() => alternar(per)}>Período {per}</button>
      {/each}
    </div>
  </div>

  <GraficoSVG
    {series}
    titulo={info.rotulo}
    eixoX={{ rotulo: 'grupo (blocos s e p)', marcas: marcasX }}
    eixoY={{ rotulo: info.curto, unidade: info.unidade || undefined, casas: info.casas, min: prop === 'afinidade' || prop === 'zef' ? 0 : undefined }}
    fonte={fonteDe(prop)}
    descricao={`${descricao} Propriedade mostrada: ${info.rotulo}, nos períodos ${ligados.join(' e ')}.`}
  />
  <p class="legenda convencao">{CONVENCAO[prop]} O bloco d (período 4) fica de fora para os três períodos usarem o mesmo eixo.</p>
</div>

<style>
  .tendencias {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2) var(--espaco-4);
  }
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    color: var(--area);
    font-weight: 600;
  }
  .pilula:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .convencao {
    margin: 0;
  }
</style>
