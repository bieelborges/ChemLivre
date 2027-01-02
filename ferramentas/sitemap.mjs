// Gera o sitemap.xml a partir da lista de páginas que o próprio build do Astro produziu
// (inclui as rotas dinâmicas, sem dependência extra).
import { writeFile } from 'node:fs/promises';

const FORA = new Set(['404/', 'conta/', 'equipe/', 'busca.json/']); // páginas que não vão para os buscadores

export default function sitemap() {
  let site;
  return {
    name: 'chemlivre-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = new URL(config.base.replace(/\/?$/, '/'), config.site);
      },
      'astro:build:done': async ({ pages, dir, logger }) => {
        const enderecos = pages
          .map(({ pathname }) => pathname.replace(/([^/])$/, '$1/'))
          .filter((caminho) => !FORA.has(caminho))
          .sort()
          .map((caminho) => new URL(caminho, site).href);
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...enderecos.map((e) => `  <url><loc>${e}</loc></url>`),
          '</urlset>',
          '',
        ].join('\n');
        await writeFile(new URL('sitemap.xml', dir), xml);
        logger.info(`sitemap.xml com ${enderecos.length} páginas`);
      },
    },
  };
}
