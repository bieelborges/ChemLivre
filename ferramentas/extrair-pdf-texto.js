// extrair-pdf-texto.js — extrai a CAMADA DE TEXTO de um PDF, página por página (PDFKit do macOS).
// Uso: osascript -l JavaScript ferramentas/extrair-pdf-texto.js ENTRADA.pdf SAIDA.txt
// Imprime "paginas caracteres" para o script extrair-texto.py registrar no índice.
// Não faz OCR: PDF escaneado dá caracteres ≈ 0 e é marcado como precisa_ocr.
ObjC.import('Foundation'); ObjC.import('Quartz');
function run(argv) {
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(argv[0]));
  if (!doc || doc.isNil()) return 'ERRO abrir';
  if (doc.isLocked) doc.unlockWithPassword('');
  const n = Number(doc.pageCount);
  let saida = '', chars = 0;
  for (let i = 0; i < n; i++) {
    const s = doc.pageAtIndex(i).string;
    const t = (s && !s.isNil()) ? ObjC.unwrap(s) : '';
    chars += t.replace(/\s/g, '').length;
    saida += '=== p. ' + (i + 1) + ' (PDF) ===\n' + t + '\n';
  }
  $(saida).writeToFileAtomicallyEncodingError(argv[1], true, $.NSUTF8StringEncoding, $());
  return n + ' ' + chars;
}
