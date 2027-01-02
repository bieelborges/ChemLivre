// busca.json — índice da busca do site, montado no build a partir dos próprios módulos, catálogos e acervo.
// Nada é digitado aqui: conteúdo novo entra sozinho. O navegador só baixa este arquivo quando a busca abre.
import { getCollection } from 'astro:content';
import { CONCEITOS, linkDoLugar } from '../components/visuais/conceitos';
import { linkDaFicha } from '../../ferramentas/links-biblioteca.mjs';
import { itensClassicos, itensTrilhas, itensUfsc } from '../lib/biblioteca-estante';
import type { ItemBusca } from '../lib/busca';
import { url } from '../lib/caminhos';
import { equipamentos } from '../lib/catalogo-equipamentos';
import { gruposLaboratorio } from '../lib/catalogo-laboratorio';
import { fimDoMenu, secoes } from '../lib/navegacao';
import { categorias, nomes } from '../lib/processos-seletivos';

const TRILHAS: Record<string, string> = { ...nomes, bioquimica: 'Bioquímica' };
const cortar = (t: string, n: number) => (t.length > n ? `${t.slice(0, t.lastIndexOf(' ', n))}…` : t);

export async function GET() {
  const itens: ItemBusca[] = [];
  const titulos = new Map<string, string>();

  for (const [rota, trilha] of Object.entries(TRILHAS)) {
    itens.push({ t: 'pagina', n: trilha === 'Química Geral' ? trilha : `Trilha de ${trilha}`, c: 'Todos os módulos da trilha', u: url(`/${rota}`) });
    for (const m of (await getCollection(rota as 'inorganica')).sort((a, b) => a.data.numero - b.data.numero)) {
      const endereco = url(`/${rota}/${m.id}`);
      titulos.set(`${rota}/${m.id}`, m.data.titulo);
      itens.push({ t: 'modulo', n: m.data.titulo, c: `${trilha} · Módulo ${m.data.numero}`, u: endereco, x: `${m.data.resumo} ${m.id}` });
      const texto = (m.body ?? '').replace(/\{\/\*[\s\S]*?\*\/\}/g, ''); // sem os comentários do autor
      for (const [, atributos] of texto.matchAll(/<Cena\b([^>]*)>/g)) {
        const id = atributos.match(/\bid="([^"]+)"/)?.[1];
        const titulo = atributos.match(/\btitulo="([^"]+)"/)?.[1];
        if (id && titulo) itens.push({ t: 'cena', n: titulo, c: `${trilha} · ${m.data.titulo}`, u: `${endereco}#${id}` });
      }
    }
  }

  for (const c of CONCEITOS) {
    const trilha = c.trilha ?? 'inorganica';
    itens.push({
      t: 'conceito', n: c.nome, c: `${TRILHAS[trilha]} · ${titulos.get(`${trilha}/${c.modulo_principal}`) ?? ''}`,
      u: linkDoLugar({ modulo: c.modulo_principal, cena: c.cena, trilha: c.trilha }), x: cortar(c.definicao, 160),
    });
  }
  for (const g of gruposLaboratorio) {
    for (const b of g.bancadas) itens.push({ t: 'bancada', n: b.titulo, c: `${g.area}${'emBreve' in b && b.emBreve ? ' · em breve' : ''}`, u: url(`/laboratorio/${b.slug}`), x: b.resumo });
  }
  for (const e of equipamentos) {
    itens.push({ t: 'equipamento', n: e.nome, c: `${e.tecnica}${e.estado === 'em-breve' ? ' · em breve' : ''}`, u: url(`/equipamentos/${e.slug}`), x: e.resumo });
  }
  for (const o of itensClassicos()) itens.push({ t: 'obra', n: o.titulo, c: `${o.autor} · ${o.obra.ano}`, u: url(`/biblioteca/${o.chave}`) });
  for (const o of [...itensTrilhas(), ...itensUfsc().filter((i) => i.tipo === 'qmc')]) {
    itens.push({ t: 'obra', n: o.titulo, c: `${o.autor}${o.obra.ano ? ` · ${o.obra.ano}` : ''}`, u: linkDaFicha(o.chave, url('/')) });
  }
  for (const c of categorias) {
    itens.push({ t: 'processo', n: c.nome, c: 'Edital oficial e trilhas relacionadas', u: `${url('/processos-seletivos')}#${c.id}`, x: `${c.resumo} ${c.fontes.map((f) => f.rotulo).join(' ')}` });
  }
  // As áreas já entraram como trilhas. Se a seção e um item são a mesma página (Laboratório e Bancadas), fica uma entrada só.
  for (const s of secoes) {
    const mesma = s.itens.find((i) => i.caminho === s.caminho);
    itens.push({ t: 'pagina', n: s.rotulo, c: mesma?.resumo ?? s.resumo ?? '', u: url(s.caminho), x: mesma?.rotulo });
    for (const i of s.itens) if (!i.area && i !== mesma) itens.push({ t: 'pagina', n: i.rotulo, c: s.rotulo, u: url(i.caminho), x: i.resumo });
  }
  for (const i of fimDoMenu) itens.push({ t: 'pagina', n: i.rotulo, c: 'O projeto', u: url(i.caminho) });

  return new Response(JSON.stringify(itens), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
