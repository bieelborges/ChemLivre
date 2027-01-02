// contagens.ts — na construção: quantos itens há em cada página do menu. Tudo contado nos catálogos, nada digitado.
import { getCollection } from 'astro:content';
import { CONCEITOS } from '../components/visuais/conceitos';
import { obras } from './biblioteca';
import { equipamentos } from './catalogo-equipamentos';
import { gruposLaboratorio } from './catalogo-laboratorio';
import { EXPERIMENTOS } from './dados-reais';
import { AREAS } from './navegacao';
import { categorias } from './processos-seletivos';
import { PROVAS } from './provas-oficiais';

const contar = (n: number, um: string, varios: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;

/** Texto por endereço do menu, ex.: '/equipamentos' → '8 equipamentos'. Endereço sem contagem não aparece. */
export async function contagens(): Promise<Record<string, string>> {
  const areas = await Promise.all(
    AREAS.map(async (a) => {
      const m = await getCollection(a.rota);
      return { caminho: `/${a.rota}`, total: m.length, prontos: m.filter((x) => x.data.estado === 'disponivel').length };
    }),
  );
  return {
    '/trilhas': contar(areas.reduce((n, a) => n + a.total, 0), 'módulo', 'módulos'),
    ...Object.fromEntries(areas.map((a) => [a.caminho, contar(a.total, 'módulo', 'módulos') + (a.prontos < a.total ? ` · ${contar(a.prontos, 'disponível', 'disponíveis')}` : '')])),
    '/laboratorio': contar(gruposLaboratorio.reduce((n, g) => n + g.bancadas.length, 0), 'bancada', 'bancadas'),
    '/equipamentos': contar(equipamentos.length, 'equipamento', 'equipamentos'),
    '/dados-reais': contar(EXPERIMENTOS.length, 'experimento', 'experimentos'),
    '/questoes': contar((await getCollection('questoes')).length, 'questão', 'questões'),
    '/questoes/provas': contar(PROVAS.length, 'prova', 'provas'),
    '/processos-seletivos': contar(categorias.length, 'tipo de seleção', 'tipos de seleção'),
    '/biblioteca': contar(obras.length, 'clássico', 'clássicos'),
    '/conceitos': contar(CONCEITOS.length, 'conceito', 'conceitos'),
  };
}
