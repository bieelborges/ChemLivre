// ============================================================
// astro.config.mjs — a "receita" do forno Astro.
// Diz ao Astro onde o site vai morar, quais ferramentas extras
// usar (Svelte, MDX) e como desenhar as fórmulas (KaTeX).
// ============================================================
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte'; // ilhas interativas
import mdx from '@astrojs/mdx'; // Markdown + componentes
// O Astro 7 lê Markdown com um motor novo (Sätteri), que ainda não desenha
// fórmulas. Usamos o processador "clássico" (unified), que aceita os plugins
// de matemática. Os arquivos .mdx herdam esta mesma configuração.
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math'; // reconhece $...$ e $$...$$ no texto
import rehypeKatex from 'rehype-katex'; // transforma a matemática em HTML
// Liga a extensão mhchem (\ce{...}) no MESMO KaTeX usado pelo rehype-katex.
// Por isso o katex está fixado numa versão só (0.19.1) pelo "overrides" do package.json.
import 'katex/contrib/mhchem';
import sitemap from './ferramentas/sitemap.mjs'; // gera o sitemap.xml no build
import { rehypeBiblioteca } from './ferramentas/links-biblioteca.mjs'; // liga as referências às fichas da Biblioteca

export default defineConfig({
  // Endereço público: domínio próprio, site na raiz (base '/').
  site: 'https://chemlivre.com.br',
  base: '/',

  integrations: [svelte(), mdx(), sitemap()],

  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      // 'htmlAndMathml': gera o desenho (HTML) e uma versão MathML escondida,
      // que os leitores de tela sabem ler em voz alta (acessibilidade).
      rehypePlugins: [[rehypeKatex, { output: 'htmlAndMathml', strict: 'ignore' }], rehypeBiblioteca],
    }),
  },
});
