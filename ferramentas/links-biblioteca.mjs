// links-biblioteca.mjs — reconhece os livros citados nas referências dos módulos e põe, em cada uma,
// o link para a ficha da obra na Biblioteca (plugin rehype usado no astro.config.mjs).
// O CRC Handbook e os artigos ficam sem link porque não estão no acervo.

/** `chave` é a da ficha na estante (src/lib/biblioteca-estante.ts); a regra pede autor e título, para não pegar artigo. */
export const OBRAS_CITADAS = [
  { chave: 'qmc-157', curto: 'Skoog, Fundamentos', nome: 'Skoog, Fundamentos de química analítica', regra: /Skoog.*Fundamentos de Qu/i },
  { chave: 'qmc-162', curto: 'Skoog, Análise instrumental', nome: 'Skoog, Princípios de análise instrumental', regra: /Skoog.*An[áa]lise Instrumental/i },
  { chave: 't-miessler', curto: 'Miessler', nome: 'Miessler, Química inorgânica', regra: /Miessler.*Química Inorgânica/i },
  { chave: 't-housecroft', curto: 'Housecroft', nome: 'Housecroft, Química inorgânica', regra: /Housecroft.*(Inorganic Chemistry|Química Inorgânica)/i },
  { chave: 't-cotton-adv', curto: 'Cotton', nome: 'Cotton, Advanced inorganic chemistry', regra: /Cotton.*Advanced Inorganic Chemistry/i },
  { chave: 'qmc-235', curto: 'Russell', nome: 'Russell, Química geral', regra: /Russell.*Química Geral/i },
  { chave: 'qmc-252', curto: 'Brady', nome: 'Brady, Química geral', regra: /Brady.*Química Geral/i },
  { chave: 't-atkins-jones', curto: 'Atkins e Jones', nome: 'Atkins e Jones, Princípios de química', regra: /Atkins.*Jones.*Princípios de Química/i },
  { chave: 't-atkins-fq', curto: 'Atkins', nome: 'Atkins, Físico-química', regra: /Atkins.*(Physical Chemistry|Físico-Química)/i },
  { chave: 'qmc-318', curto: 'McMurry', nome: 'McMurry, Química orgânica', regra: /McMurry/ },
  { chave: 'qmc-317', curto: 'Solomons', nome: 'Solomons, Química orgânica', regra: /Solomons.*Química Orgânica/i },
  { chave: 'qmc-337', curto: 'Nelson e Cox', nome: 'Nelson e Cox (Lehninger), Princípios de bioquímica', regra: /(Nelson|Lehninger).*Bioqu[íi]mica/i },
];

/** @param {string} chave @param {string} [base] */
export const linkDaFicha = (chave, base = '/') => `${base.replace(/\/?$/, '/')}biblioteca/?ficha=${chave}`;

/** Obras do acervo citadas numa referência (uma linha). @param {string} linha */
export const obrasDaLinha = (linha) => OBRAS_CITADAS.filter((o) => o.regra.test(linha.replace(/[*_]/g, '')));

/** Obras citadas na seção "Referências" do texto de um módulo, sem repetir. @param {string} mdx */
export function obrasDoModulo(mdx) {
  const secao = mdx.split(/^## Referências\s*$/m)[1] ?? '';
  const linhas = secao.split('\n');
  return OBRAS_CITADAS.filter((o) => linhas.some((l) => obrasDaLinha(l).includes(o)));
}

const texto = (no) => (no.type === 'text' ? no.value : (no.children ?? []).map(texto).join(''));

/** Plugin rehype: nos itens da lista de "Referências", acrescenta o link de cada obra que está no acervo. */
export function rehypeBiblioteca({ base = '/' } = {}) {
  return (arvore) => {
    let dentro = false;
    for (const no of arvore.children) {
      if (no.type !== 'element') continue;
      if (/^h[1-6]$/.test(no.tagName)) dentro = texto(no).trim() === 'Referências';
      else if (dentro && no.tagName === 'ul') {
        for (const li of no.children) {
          if (li.tagName !== 'li') continue;
          for (const o of obrasDaLinha(texto(li))) {
            li.children.push({ type: 'text', value: ' ' }, {
              type: 'element', tagName: 'a',
              properties: { href: linkDaFicha(o.chave, base), className: ['na-biblioteca'] },
              children: [{ type: 'text', value: `${o.curto} na Biblioteca` }],
            });
          }
        }
      }
    }
  };
}
