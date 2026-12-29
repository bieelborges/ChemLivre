// ============================================================
// content.config.ts — o "contrato" do conteúdo do site.
// Diz ao Astro onde estão os arquivos de conteúdo e quais campos
// cada um precisa ter. Se faltar um campo ou vier um valor errado,
// a construção do site PARA e mostra onde está o problema.
// ============================================================
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { AREAS } from "./lib/areas";
import { ESTADOS_DE_REVISAO } from "./lib/revisao";

/** Molde de módulo, compartilhado pelas trilhas (um arquivo .mdx por módulo). */
const schemaModulo = z.object({
  /** Posição na trilha (1 a 16 na Inorgânica; 1 a 9 na Analítica; 1 a 12 na Instrumental). */
  numero: z.number().int().min(1),
  titulo: z.string(),
  /** Família de cor do módulo (ver PLANO_MODULOS.md, seção 4). */
  area: z.enum(AREAS),
  /** Uma frase sobre o que o módulo cobre (aparece no cartão da trilha). */
  resumo: z.string(),
  /** 'em-breve' até o módulo ser escrito e publicado. */
  estado: z.enum(["disponivel", "em-breve"]).default("em-breve"),
  /** Módulos opcionais aparecem marcados na trilha. */
  opcional: z.boolean().default(false),
  /** 'texto' = módulo escrito no modelo antigo (texto primeiro); 'visual' = molde de cenas (docs/arquivo/PLANO_VISUAL.md).
   *  Só os módulos 'visual' passam pelas regras de src/lib/visual-integridade.ts (toda cena com figura, legenda curta...). */
  formato: z.enum(["texto", "visual"]).default("texto"),
});

const colecaoDeModulos = (pasta: string) =>
  defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx}", base: `./src/content/${pasta}` }),
    schema: schemaModulo,
  });

const inorganica = colecaoDeModulos("inorganica");
const analitica = colecaoDeModulos("analitica");
const instrumental = colecaoDeModulos("instrumental");
const quimicaGeral = colecaoDeModulos("quimica-geral");
const organica = colecaoDeModulos("organica");
const fisicoQuimica = colecaoDeModulos("fisico-quimica");
const bioquimica = colecaoDeModulos("bioquimica");

/** Páginas de texto corrido (Sobre e, no futuro, outras), uma por arquivo .md. */
const paginas = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/paginas" }),
  schema: z.object({
    titulo: z.string(),
    /** Uma frase para buscadores e para quando o link é compartilhado. */
    descricao: z.string(),
  }),
});

/**
 * Questões interativas (uma por arquivo .json em src/content/questoes/).
 * Quatro tipos: múltipla escolha, arrastar (associar), slider e preencher diagrama.
 * Toda questão PRECISA ter fonte, dicas em passos, resolução e estado de revisão.
 * Textos podem ter fórmulas: \ce{SF4} e $104{,}5^\circ$ (desenhadas na construção).
 */
const fonteQuestao = z.object({
  /** autoral = criada para o Chem Livre; inspirada = modelo de prova/livro, enunciado e dados novos;
   *  adaptada = exercício de livro reescrito (citar livro, edição e nº). exemplo = só para testar o motor. */
  tipo: z.enum(["autoral", "inspirada", "adaptada", "exemplo"]),
  /** Referência legível: "Russell, Química Geral, vol. 1, p. 410" ou "modelo: EUQ 2026/1". */
  referencia: z.string(),
  /** Dados numéricos usados e de onde vêm (ex.: "ângulo H–O–H: CRC 84ª ed., p. 9-19"). */
  dados: z.string().optional(),
});
const base = {
  modulo: z.string(),
  enunciado: z.string(),
  dicas: z.array(z.string()).min(1),
  resolucao: z.string(),
  fonte: fonteQuestao,
  /** ia = conferido com a fonte por IA; comunidade = ≥ 2 pessoas, com nome ou usuário público; autor = só o Gabriel. */
  revisao: z.enum(ESTADOS_DE_REVISAO).default("ia"),
};
const questoes = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/questoes" }),
  schema: z.discriminatedUnion("tipo", [
    z.object({
      tipo: z.literal("multipla"),
      ...base,
      alternativas: z
        .array(
          z.object({
            texto: z.string(),
            correta: z.boolean(),
            porque: z.string(),
          }),
        )
        .min(2),
    }),
    z.object({
      tipo: z.literal("arrastar"),
      ...base,
      /** Itens (que o aluno arrasta) e alvos (onde solta); 'resposta' diz o alvo certo de cada item. */
      itens: z.array(z.object({ id: z.string(), texto: z.string() })).min(2),
      alvos: z.array(z.object({ id: z.string(), texto: z.string() })).min(2),
      resposta: z.record(z.string(), z.string()),
      /** Outras associações também corretas (ex.: ordens equivalentes pela lei de Hess). */
      respostasEquivalentes: z
        .array(z.record(z.string(), z.string()))
        .optional(),
    }),
    z.object({
      tipo: z.literal("slider"),
      ...base,
      min: z.number(),
      max: z.number(),
      passo: z.number(),
      unidade: z.string(),
      resposta: z.number(),
      /** Aceita respostas a até ± tolerância da resposta. */
      tolerancia: z.number(),
    }),
    z.object({
      tipo: z.literal("diagrama"),
      ...base,
      /** Lacunas de um esquema: cada uma com as opções e a certa. */
      lacunas: z
        .array(
          z.object({
            rotulo: z.string(),
            opcoes: z.array(z.string()).min(2),
            correta: z.string(),
          }),
        )
        .min(1),
    }),
  ]),
});

/** Provas oficiais transcritas (uma por arquivo). O crédito e o gabarito definitivo vêm de ferramentas/provas-oficiais. */
const mapaDeTextos = z.record(z.string(), z.string());
const provasOficiais = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/provas-oficiais" }),
  schema: z.object({
    prova: z.string(),
    /** Textos de apoio, usados por mais de uma questão. */
    textos: mapaDeTextos,
    questoes: z.array(
      z.object({
        numero: z.number().int(),
        pagina: z.number().int().optional(),
        grupo: z.string().optional(),
        enunciado: z.string().optional(),
        alternativas: z.array(z.object({ letra: z.string(), texto: z.string() })).optional(),
        /** Justificativa publicada pela própria banca, por alternativa. */
        comentarioOficial: mapaDeTextos.optional(),
        /** Motivo para não mostrar (PDF oficial ilegível). */
        fora: z.string().optional(),
        /** "prova#numero" da questão idêntica já transcrita. */
        igualA: z.string().optional(),
      }),
    ),
    figurasPendentes: mapaDeTextos.optional(),
    adaptacoes: mapaDeTextos.optional(),
    notas: mapaDeTextos.optional(),
  }),
});

/** Biblioteca clássica: um .md por obra traduzida (nome do arquivo = slug de src/data/biblioteca.json). */
const biblioteca = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/biblioteca" }),
  schema: z.object({
    n: z.number().int(),
    /** Edição original usada na tradução (título, editora/ano, URL da cópia em domínio público). */
    fonte: z.string().min(1),
    traducao: z.string().default("Tradução do Chem Livre"),
    revisao: z.enum(ESTADOS_DE_REVISAO).default("ia"),
  }),
});

export const collections = {
  biblioteca,
  inorganica,
  analitica,
  instrumental,
  "quimica-geral": quimicaGeral,
  organica,
  "fisico-quimica": fisicoQuimica,
  bioquimica,
  paginas,
  questoes,
  "provas-oficiais": provasOficiais,
};
