// Gera public/img/og.png (1200×630), a imagem da prévia ao compartilhar o site.
// Usa só a marca (tokens, fontes e símbolo). Uso: node ferramentas/gerar-og.mjs
import { chromium } from 'playwright-core';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const marca = join(raiz, 'chem-livre-marca');
const saida = join(raiz, 'public/img/og.png');

// Mesma busca de ferramentas/auditar-ux.mjs: o Chromium que o Playwright já baixou.
function acharChromium() {
  const cache = join(homedir(), 'Library/Caches/ms-playwright');
  if (!existsSync(cache)) return undefined;
  for (const p of readdirSync(cache).filter((d) => d.startsWith('chromium-')).sort().reverse()) {
    for (const alvo of ['chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium']) {
      const caminho = join(cache, p, alvo);
      if (existsSync(caminho)) return caminho;
    }
  }
  return undefined;
}

// Fontes embutidas em base64: a página é montada na memória, sem servidor.
const tokens = readFileSync(join(marca, 'tokens.css'), 'utf8').replace(
  /url\("fonts\/([^"]+)"\)/g,
  (_, nome) => `url("data:font/woff2;base64,${readFileSync(join(marca, 'fonts', nome)).toString('base64')}")`,
);
const simbolo = readFileSync(join(marca, 'logos/chem-livre-simbolo.svg'), 'utf8');

const html = `<!doctype html><html lang="pt-BR" data-tema="claro"><meta charset="utf-8"><style>
${tokens}
body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; display: flex; flex-direction: column;
  align-items: center; justify-content: center; background: var(--fundo); border-bottom: 20px solid var(--destaque); }
.marca { display: flex; align-items: center; gap: 36px; }
svg { width: 168px; height: 168px; }
h1 { margin: 0; font: 600 144px/1 var(--fonte-titulo); letter-spacing: -0.02em; color: var(--texto); }
p { margin: 56px 0 0; max-width: 1000px; text-align: center; text-wrap: balance;
  font: 500 58px/1.25 var(--fonte-texto); color: var(--texto-corpo); }
</style><div class="marca">${simbolo}<h1>Chem Livre</h1></div>
<p>Química de nível superior,<br>gratuita e visual</p></html>`;

const navegador = await chromium.launch({ executablePath: acharChromium() });
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
await pagina.setContent(html);
await pagina.evaluate(() => document.fonts.ready);
await pagina.screenshot({ path: saida });
await navegador.close();
console.log(`${saida}: ${Math.round(statSync(saida).size / 1024)} KB`);
