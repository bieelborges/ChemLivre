// Gera src/data/biblioteca.json a partir da planilha do acervo (CSV na raiz do repo).
// Uso: node ferramentas/gerar-biblioteca.mjs  (rode de novo sempre que a planilha mudar)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const CSV = readdirSync('.').find((n) => n.normalize('NFC').startsWith('Biblioteca Clássica da Química'.normalize('NFC')) && n.endsWith('.csv'));
if (!CSV) throw new Error('Planilha do acervo (.csv) não encontrada na raiz.');

function lerCsv(texto) {
  const linhas = []; let campo = ''; let linha = []; let aspas = false;
  texto = texto.replace(/^\uFEFF/, '');
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ',') { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      linha.push(campo); campo = '';
      if (linha.some((x) => x.trim())) linhas.push(linha);
      linha = [];
    } else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas;
}

const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const slug = (s) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 5).join('-');

const [cab, ...dados] = lerCsv(readFileSync(CSV, 'utf8'));
const col = (nome) => cab.findIndex((c) => c.trim() === nome);
const C = {
  n: col('Nº'), titulo: col('Título'), autor: col('Autor'), ano: col('Ano'), idioma: col('Idioma original'),
  periodo: col('Período'), prioridade: col('Prioridade'), status: col('Status'), dominio: col('Domínio público (BR)'),
  pergunta: col('Pergunta filosófica'), onde: col('Onde procurar'), obs: col('Observações'),
};

const obras = dados.map((l) => {
  const v = (k) => (l[C[k]] ?? '').trim();
  const n = Number(v('n'));
  const sobrenome = v('autor').split(',')[0].split(' ').filter(Boolean).pop() ?? '';
  const dom = v('dominio');
  return {
    n,
    slug: `${String(n).padStart(2, '0')}-${slug(sobrenome)}-${slug(v('titulo'))}`.slice(0, 60).replace(/-$/, ''),
    titulo: v('titulo'), autor: v('autor'), ano: v('ano'), idioma: v('idioma'), periodo: v('periodo'),
    prioridade: v('prioridade').toLowerCase(), status: v('status'),
    dominioPublicoBR: /^sim/i.test(dom), dominioNota: /^sim$/i.test(dom) ? '' : dom,
    pergunta: v('pergunta'), ondeProcurar: v('onde'), observacoes: v('obs'),
  };
});

const periodos = [...new Set(obras.map((o) => o.periodo))];
writeFileSync('src/data/biblioteca.json', JSON.stringify({
  fonte: 'Planilha "Biblioteca Clássica da Química — acervo e pipeline" (Gabriel Borges, 21/12/2026); datas e domínio público a conferir obra a obra.',
  revisao: 'ia', periodos, obras,
}, null, 2) + '\n');
console.log(`${obras.length} obras, ${periodos.length} períodos → src/data/biblioteca.json`);
