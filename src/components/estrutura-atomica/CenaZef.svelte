<script lang="ts">
  // ============================================================
  // CenaZef.svelte — a fórmula Z_ef = Z − σ como OBJETO, ligada ao átomo (cena "formula-zef" do módulo 1).
  // Junta duas peças da biblioteca: a FormulaViva (genérica) e o AtomoComCarga no modo "blindagem".
  //   · tocar em Z      → o núcleo e a barra inteira se acendem (a carga do núcleo);
  //   · tocar em σ      → as nuvens que blindam e as partes cinzentas da barra se acendem;
  //   · tocar em Z_ef   → o elétron estudado e o pedaço que sobra da barra se acendem.
  // Os números da fórmula acompanham o átomo (outro elemento, outro elétron estudado): vêm do modelo de Slater.
  // Começa no exemplo do livro: O, elétron 2p, σ = 3,45 e Z_ef = 4,55 (Miessler, 5ª ed., Ex. 2.3, p. 32).
  //
  // Props:
  //   elemento   símbolo ao abrir (padrão 'O')
  //   alvo       subnível do elétron estudado ao abrir (padrão '2p')
  //   descricao  (obrigatório) frase para leitor de tela
  // ============================================================
  import { untrack } from 'svelte';
  import FormulaViva, { type TermoFormula } from '../visuais/FormulaViva.svelte';
  import AtomoComCarga from './AtomoComCarga.svelte';
  import { alvoMaisExterno, formatar, nomeSubnivel, porSimbolo, porZ, subniveis, type Letra } from '../../lib/estrutura-atomica';
  import { blindagemPorSubnivel } from '../../lib/estrutura-atomica-figuras';
  import slater from '../../data/slater.json';

  interface Props {
    elemento?: string;
    alvo?: string;
    descricao: string;
  }
  let { elemento = 'O', alvo = '2p', descricao }: Props = $props();

  let Z = $state(untrack(() => porSimbolo(elemento)?.Z ?? 8));
  let alvoAtual = $state(untrack(() => alvo));
  let ativo = $state<string | null>(null);

  const el = $derived(porZ(Z)!);
  // nome no meio da frase vai em minúscula ("elétron 2p do oxigênio")
  const nome = $derived(el.nome.toLowerCase());
  const subs = $derived(subniveis(el.configuracao));
  const nomeAlvo = $derived(subs.some((s) => nomeSubnivel(s) === alvoAtual) ? alvoAtual : nomeSubnivel(alvoMaisExterno(subs)));
  const b = $derived(blindagemPorSubnivel(Z, { n: Number(nomeAlvo[0]), l: nomeAlvo[1] as Letra }));

  // se o par elemento + elétron é um exemplo IMPRESSO no livro, a fonte diz a página; senão, é conta do modelo
  const exemplo = $derived(slater.exemplos_do_livro.itens.find((x) => x.Z === Z && x.alvo === nomeAlvo));
  const fonteValor = $derived(exemplo ? `Miessler, 5ª ed., Exemplo 2.3, p. ${exemplo.pagina}` : 'calculado aqui pelas regras de Slater (Miessler, 5ª ed., p. 30–33)');

  const termos = $derived<TermoFormula[]>([
    {
      id: 'zef',
      simbolo: 'Z',
      sub: 'ef',
      nome: 'carga nuclear efetiva',
      explicacao: `A carga que o elétron ${nomeAlvo} do ${nome} realmente sente: a do núcleo menos o que os outros elétrons tapam.`,
      valor: formatar(b.zef, 2),
      fonte: fonteValor,
    },
    '=',
    {
      id: 'Z',
      simbolo: 'Z',
      nome: 'número atômico (carga do núcleo)',
      explicacao: `Prótons no núcleo: ${Z}. Seria a carga sentida se nenhum outro elétron atrapalhasse.`,
      valor: String(Z),
    },
    '−',
    {
      id: 'sigma',
      simbolo: 'σ',
      nome: 'constante de blindagem',
      explicacao: `Quanto da carga do núcleo os outros elétrons tapam para o elétron ${nomeAlvo}. Os do mesmo grupo de Slater tapam pouco (0,35 cada); os de grupos mais internos, mais (0,85 ou 1,00). Atenção: para um elétron d ou f, até os s e p da mesma camada tapam 1,00 (Miessler, p. 32).`,
      valor: formatar(b.sigma, 2),
      fonte: fonteValor,
    },
  ]);
</script>

<div class="cena-zef">
  <FormulaViva {termos} bind:ativo mostrarValores descricao={`Fórmula: Z efetiva igual a Z menos sigma. Para o elétron ${nomeAlvo} do ${nome}: ${formatar(b.zef, 2)} = ${Z} − ${formatar(b.sigma, 2)}.`} />
  <AtomoComCarga
    bind:Z
    bind:alvo={alvoAtual}
    modo="blindagem"
    destaque={ativo as 'Z' | 'sigma' | 'zef' | null}
    descricao={descricao}
  />
</div>

<style>
  .cena-zef {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
</style>
