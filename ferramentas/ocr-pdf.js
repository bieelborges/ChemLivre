// ocr-pdf.js — lê o TEXTO de um PDF escaneado (livro, manual) usando o reconhecimento de texto nativo do macOS (framework Vision).
//
// Para que serve: os livros do acervo (referencias/) e muitos manuais são imagens, não texto. Este script "lê" as páginas e imprime o
// texto, para o agente (ou você) conferir a página impressa de cada afirmação. Funciona só no Mac e não instala nada.
//
// Como usar (páginas do PDF, contadas a partir de 1):
//   osascript -l JavaScript ferramentas/ocr-pdf.js "referencias/colegas:externo/Analise Instrumental.pdf" 140 150 > saida.txt
//
// Atenção: a página IMPRESSA quase nunca é igual à página do PDF. Descubra a conversão olhando o cabeçalho/rodapé do texto lido
// (ex.: no Skoog, página impressa = 2 × página do PDF − 6 para a esquerda, +1 para a direita; no Miessler, PDF − 15) e anote em docs/regras/REFERENCIAS.md.
// O OCR erra: números, expoentes e fórmulas SEMPRE devem ser conferidos olhando a imagem da página antes de entrar no site.
ObjC.import('Foundation'); ObjC.import('Quartz'); ObjC.import('Vision'); ObjC.import('AppKit');
function run(argv) {
  const caminho = argv[0], ini = parseInt(argv[1]), fim = parseInt(argv[2]);
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(caminho));
  if (doc.isLocked) doc.unlockWithPassword('');
  const total = doc.pageCount;
  let saida = 'paginas: ' + total + '\n';
  for (let i = ini - 1; i < Math.min(fim, total); i++) {
    const pag = doc.pageAtIndex(i);
    const box = pag.boundsForBox($.kPDFDisplayBoxMediaBox);
    const w = box.size.width, h = box.size.height, esc = 2200 / Math.max(w, h);
    const img = pag.thumbnailOfSizeForBox($.NSMakeSize(w * esc, h * esc), $.kPDFDisplayBoxMediaBox);
    const cg = img.CGImageForProposedRectContextHints($(), $(), $());
    const req = $.VNRecognizeTextRequest.alloc.init;
    req.recognitionLevel = 0; // 0 = preciso
    req.usesLanguageCorrection = true;
    const h2 = $.VNImageRequestHandler.alloc.initWithCGImageOptions(cg, $({}));
    h2.performRequestsError($([req]), $());
    let txt = '';
    const res = req.results;
    for (let j = 0; j < res.count; j++) txt += ObjC.unwrap(res.objectAtIndex(j).topCandidates(1).objectAtIndex(0).string) + '\n';
    saida += '=== PAGINA PDF ' + (i + 1) + ' ===\n' + txt;
  }
  return saida;
}
