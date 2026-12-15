#!/usr/bin/env python3
"""
Validador de conformidade visual, detector de sobreposicao traco-sobre-texto
e gerador de galeria HTML (Claro / Escuro / Lado a lado / Mobile 390px)
para os lotes diarios de ilustracoes cientificas do Chem Livre.

Uso:
    python3 docs/ilustracoes/validar_lote.py docs/ilustracoes/lotes/YYYY-MM-DD
"""
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FILA_PATH = ROOT / "FILA_ILUSTRACOES.json"


def parse_num(val, default=0.0):
    if val is None:
        return default
    m = re.search(r"[-+]?\d*\.?\d+", str(val))
    return float(m.group(0)) if m else default


def parse_translate(transform_str):
    if not transform_str:
        return 0.0, 0.0
    dx, dy = 0.0, 0.0
    for m in re.finditer(r"translate\(\s*([-+]?\d*\.?\d+)(?:[\s,]+([-+]?\d*\.?\d+))?\s*\)", transform_str):
        dx += float(m.group(1))
        dy += float(m.group(2)) if m.group(2) is not None else 0.0
    return dx, dy


def seg_intersects_box(x1, y1, x2, y2, bx1, by1, bx2, by2):
    """Liang-Barsky clipping test for segment (x1,y1)-(x2,y2) vs box [bx1,by1,bx2,by2]."""
    dx = x2 - x1
    dy = y2 - y1
    p = [-dx, dx, -dy, dy]
    q = [x1 - bx1, bx2 - x1, y1 - by1, by2 - y1]
    u1, u2 = 0.0, 1.0
    for pi, qi in zip(p, q):
        if abs(pi) < 1e-9:
            if qi < 0:
                return False
        else:
            t = qi / pi
            if pi < 0:
                if t > u2:
                    return False
                if t > u1:
                    u1 = t
            else:
                if t < u1:
                    return False
                if t < u2:
                    u2 = t
    return u1 <= u2


def extract_path_segments(d):
    """Extracts straight M/L/H/V segments from an SVG path d attribute."""
    tokens = re.findall(r"[A-Za-z]|[-+]?\d*\.?\d+", d or "")
    segs = []
    cx, cy = 0.0, 0.0
    sx, sy = 0.0, 0.0
    cmd = None
    i = 0
    arity = {"C": 6, "c": 6, "S": 4, "s": 4, "Q": 4, "q": 4, "T": 2, "t": 2, "A": 7, "a": 7}

    def is_num(idx):
        return idx < len(tokens) and not re.match(r"^[A-Za-z]$", tokens[idx])

    while i < len(tokens):
        tk = tokens[i]
        if re.match(r"^[A-Za-z]$", tk):
            cmd = tk
            i += 1
            if cmd in ("Z", "z"):
                segs.append((cx, cy, sx, sy))
                cx, cy = sx, sy
            continue
        if cmd == "M" and is_num(i) and is_num(i + 1):
            nx, ny = float(tokens[i]), float(tokens[i + 1])
            cx, cy = nx, ny
            sx, sy = nx, ny
            cmd = "L"
            i += 2
        elif cmd == "m" and is_num(i) and is_num(i + 1):
            nx, ny = cx + float(tokens[i]), cy + float(tokens[i + 1])
            cx, cy = nx, ny
            sx, sy = nx, ny
            cmd = "l"
            i += 2
        elif cmd == "L" and is_num(i) and is_num(i + 1):
            nx, ny = float(tokens[i]), float(tokens[i + 1])
            segs.append((cx, cy, nx, ny))
            cx, cy = nx, ny
            i += 2
        elif cmd == "l" and is_num(i) and is_num(i + 1):
            nx, ny = cx + float(tokens[i]), cy + float(tokens[i + 1])
            segs.append((cx, cy, nx, ny))
            cx, cy = nx, ny
            i += 2
        elif cmd == "H" and is_num(i):
            nx = float(tokens[i])
            segs.append((cx, cy, nx, cy))
            cx = nx
            i += 1
        elif cmd == "h" and is_num(i):
            nx = cx + float(tokens[i])
            segs.append((cx, cy, nx, cy))
            cx = nx
            i += 1
        elif cmd == "V" and is_num(i):
            ny = float(tokens[i])
            segs.append((cx, cy, cx, ny))
            cy = ny
            i += 1
        elif cmd == "v" and is_num(i):
            ny = cy + float(tokens[i])
            segs.append((cx, cy, cx, ny))
            cy = ny
            i += 1
        elif cmd in arity and all(is_num(i + k) for k in range(arity[cmd])):
            n = arity[cmd]
            ex, ey = float(tokens[i + n - 2]), float(tokens[i + n - 1])
            cx, cy = (cx + ex, cy + ey) if cmd.islower() else (ex, ey)
            i += n
        else:
            i += 1
    return segs


def validate_svg(svg_path: Path):
    errors = []
    warnings = []
    raw = svg_path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError as exc:
        return [f"XML invalido: {exc}"], []

    if "viewBox" not in root.attrib:
        errors.append("Falta atributo viewBox no <svg>.")
    if root.attrib.get("role") != "img":
        warnings.append('Recomendado role="img" no <svg>.')
    if not root.attrib.get("aria-label"):
        warnings.append("Recomendado aria-label descritivo no <svg>.")

    if re.search(r"<(linearGradient|radialGradient)\b", raw):
        errors.append("Proibido usar linearGradient/radialGradient (PROMPT_ESTILO_ILUSTRACAO Secao 1 e 6).")

    text_boxes = []
    segments = []

    def walk(el, tx=0.0, ty=0.0, inherited_anchor="start", inherited_fs=13.0):
        dx, dy = parse_translate(el.attrib.get("transform", ""))
        cx_t, cy_t = tx + dx, ty + dy
        anchor = el.attrib.get("text-anchor", inherited_anchor)
        fs = parse_num(el.attrib.get("font-size"), inherited_fs)
        tag = el.tag.split("}")[-1]

        if tag == "text":
            txt = "".join(el.itertext()).strip()
            style = el.attrib.get("style", "") + " " + el.attrib.get("paint-order", "")
            has_halo = "stroke" in style and el.attrib.get("stroke", "none") != "none"
            if txt and not has_halo and "rotate" not in el.attrib.get("transform", ""):
                x = parse_num(el.attrib.get("x"), 0.0) + cx_t
                y = parse_num(el.attrib.get("y"), 0.0) + cy_t
                w = max(fs * 0.52 * len(txt), fs * 0.6)
                h = fs * 0.78
                if anchor == "middle":
                    bx1, bx2 = x - w / 2 + 2, x + w / 2 - 2
                elif anchor == "end":
                    bx1, bx2 = x - w + 2, x - 2
                else:
                    bx1, bx2 = x + 2, x + w - 2
                by1, by2 = y - h + 2, y - 1
                if bx2 > bx1 and by2 > by1:
                    text_boxes.append((txt, bx1, by1, bx2, by2))

        elif tag == "line":
            stroke = el.attrib.get("stroke", "")
            if stroke != "none":
                x1 = parse_num(el.attrib.get("x1")) + cx_t
                y1 = parse_num(el.attrib.get("y1")) + cy_t
                x2 = parse_num(el.attrib.get("x2")) + cx_t
                y2 = parse_num(el.attrib.get("y2")) + cy_t
                segments.append(("line", x1, y1, x2, y2))

        elif tag == "path":
            stroke = el.attrib.get("stroke", "")
            fill = el.attrib.get("fill", "")
            if stroke != "none" and (fill in ("none", "", "transparent")):
                for x1, y1, x2, y2 in extract_path_segments(el.attrib.get("d", "")):
                    segments.append(("path", x1 + cx_t, y1 + cy_t, x2 + cx_t, y2 + cy_t))

        for child in el:
            walk(child, cx_t, cy_t, anchor, fs)

    walk(root)

    collisions = []
    for txt, bx1, by1, bx2, by2 in text_boxes:
        for kind, x1, y1, x2, y2 in segments:
            if math_len := ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5:
                if math_len < 4:
                    continue
            if seg_intersects_box(x1, y1, x2, y2, bx1, by1, bx2, by2):
                collisions.append(f'Traco ({kind}) cruza rotulo "{txt}" em ({bx1:.0f},{by1:.0f})-({bx2:.0f},{by2:.0f})')
                break

    if collisions:
        for c in collisions[:6]:
            warnings.append("SOBREPOSICAO DETECTADA: " + c)

    return errors, warnings


GALLERY_TEMPLATE = """<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Galeria de Revisão · Lote {lote_nome} · Chem Livre</title>
<style>
  :root, [data-tema="claro"] {{
    --fundo: #F6F7F9; --superficie: #FFFFFF; --borda: #E3E6EB;
    --texto: #0E1116; --texto-corpo: #2B313B; --texto-secundario: #4A5260;
    --destaque: #1F5FD1; --destaque-contraste: #FFFFFF; --destaque-suave: #E8F0FC; --destaque-texto: #1F5FD1;
    --redox: #6B2FA3; --redox-suave: #F1EAF8;
    --coordenacao: #A82A5A; --coordenacao-suave: #FBE9F0;
    --solidos: #7A5C00; --solidos-suave: #FDF3D0;
    --acidos: #17704A; --acidos-suave: #E6F4EC;
    --elementos: #A3440B; --elementos-suave: #FDEEE4;
  }}
  [data-tema="escuro"] {{
    --fundo: #0E1116; --superficie: #171B22; --borda: #2A303A;
    --texto: #F2F4F7; --texto-corpo: #D5DAE2; --texto-secundario: #A3ACBA;
    --destaque: #7DAAF5; --destaque-contraste: #0E1116; --destaque-suave: #16263F; --destaque-texto: #8FB8F2;
    --redox: #C7A6EE; --redox-suave: #2A1F3A;
    --coordenacao: #F29BBE; --coordenacao-suave: #3A1B28;
    --solidos: #F2C94C; --solidos-suave: #352B0E;
    --acidos: #6FD3A3; --acidos-suave: #13301F;
    --elementos: #F5A26E; --elementos-suave: #3A2213;
  }}
  * {{ box-sizing: border-box; }}
  body {{
    margin: 0; padding: 32px 24px 64px;
    background: var(--fundo); color: var(--texto);
    font-family: "Hubot Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }}
  header {{
    max-width: 1200px; margin: 0 auto 28px;
    display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between;
  }}
  h1 {{ margin: 0; font-size: 26px; letter-spacing: -0.02em; }}
  .sub {{ margin: 4px 0 0; color: var(--texto-secundario); font-size: 14px; }}
  .controles {{ display: flex; flex-wrap: wrap; gap: 8px; }}
  button {{
    min-height: 40px; padding: 0 16px; border-radius: 999px;
    border: 1px solid var(--borda); background: var(--superficie); color: var(--texto);
    font-weight: 600; font-size: 13px; cursor: pointer;
  }}
  button.ativo {{ background: var(--destaque); color: var(--destaque-contraste); border-color: var(--destaque); }}
  .grade {{
    max-width: 1200px; margin: 0 auto;
    display: grid; grid-template-columns: repeat(auto-fit, minmax(480px, 1fr)); gap: 24px;
  }}
  body.mobile .grade {{ max-width: 390px; grid-template-columns: 1fr; }}
  .cartao {{
    background: var(--superficie); border: 1px solid var(--borda);
    border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 14px;
  }}
  .meta {{ display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }}
  .tag {{
    font-family: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 12px; padding: 3px 10px; border-radius: 999px;
    background: var(--destaque-suave); color: var(--destaque-texto);
  }}
  .palco {{ width: 100%; overflow: hidden; border-radius: 12px; border: 1px solid var(--borda); padding: 14px; background: var(--superficie); }}
  .palco svg, .palco img {{ display: block; width: 100%; height: auto; }}
  .duplo {{ display: none; grid-template-columns: 1fr 1fr; gap: 12px; }}
  body.lado-a-lado .unico {{ display: none; }}
  body.lado-a-lado .duplo {{ display: grid; }}
</style>
</head>
<body>
<header>
  <div>
    <h1>Chem Livre · Lote {lote_nome}</h1>
    <p class="sub">{qtd} ilustrações científicas · Tokens oficiais Claro/Escuro · Validação automática concluída</p>
  </div>
  <div class="controles">
    <button id="b-claro" class="ativo" onclick="setModo('claro')">Tema Claro</button>
    <button id="b-escuro" onclick="setModo('escuro')">Tema Escuro</button>
    <button id="b-duplo" onclick="setModo('duplo')">Claro × Escuro</button>
    <button id="b-mobile" onclick="toggleMobile()">Simular Celular (390px)</button>
  </div>
</header>
<main class="grade">
{cartoes}
</main>
<script>
function setModo(m) {{
  document.body.classList.toggle('lado-a-lado', m === 'duplo');
  if (m === 'claro' || m === 'escuro') document.documentElement.setAttribute('data-tema', m);
  ['claro','escuro','duplo'].forEach(k => document.getElementById('b-' + k).classList.toggle('ativo', k === m));
}}
function toggleMobile() {{
  const on = document.body.classList.toggle('mobile');
  document.getElementById('b-mobile').classList.toggle('ativo', on);
}}
</script>
</body>
</html>
"""


def build_gallery(lote_dir: Path):
    fila_map = {}
    if FILA_PATH.exists():
        data = json.loads(FILA_PATH.read_text(encoding="utf-8"))
        fila_map = {it["id"]: it for it in data.get("itens", [])}

    svgs = sorted(lote_dir.glob("*.svg"))
    pngs = sorted(lote_dir.glob("*.png"))
    cards = []

    for svg in svgs:
        stem = svg.stem
        info = fila_map.get(stem, {})
        titulo = info.get("titulo", stem)
        reg = info.get("registro", "SVG")
        mod = info.get("destino_modulo", "")
        content = svg.read_text(encoding="utf-8")
        content = re.sub(r"<\?xml[^>]*\?>", "", content).strip()
        cards.append(f"""
  <article class="cartao">
    <div class="meta">
      <strong>{titulo}</strong>
      <span class="tag">Reg. {reg} · {mod or stem}</span>
    </div>
    <div class="palco unico">{content}</div>
    <div class="duplo">
      <div class="palco" data-tema="claro">{content}</div>
      <div class="palco" data-tema="escuro">{content}</div>
    </div>
    <small style="color:var(--texto-secundario);font-family:monospace">{svg.name}</small>
  </article>""")

    for png in pngs:
        stem = png.stem
        cards.append(f"""
  <article class="cartao">
    <div class="meta">
      <strong>{stem}</strong>
      <span class="tag">PNG Conceitual</span>
    </div>
    <div class="palco"><img src="{png.name}" alt="{stem}" /></div>
    <small style="color:var(--texto-secundario);font-family:monospace">{png.name}</small>
  </article>""")

    html = GALLERY_TEMPLATE.format(
        lote_nome=lote_dir.name,
        qtd=len(svgs) + len(pngs),
        cartoes="\n".join(cards),
    )
    out = lote_dir / "galeria.html"
    out.write_text(html, encoding="utf-8")
    update_index()
    return out


def update_index():
    lotes_root = ROOT / "lotes"
    lotes = sorted([d for d in lotes_root.iterdir() if d.is_dir() and (d / "galeria.html").exists()], reverse=True)
    total, revisao, aprovadas = 0, 0, 0
    if FILA_PATH.exists():
        itens = json.loads(FILA_PATH.read_text(encoding="utf-8")).get("itens", [])
        total = len(itens)
        revisao = sum(1 for x in itens if x.get("status") == "em-revisao")
        aprovadas = sum(1 for x in itens if x.get("status") == "aprovada")

    rows = "\n".join(
        f'<li><a href="lotes/{d.name}/galeria.html"><strong>Lote {d.name}</strong></a> — {len(list(d.glob("*.svg")))} SVGs / {len(list(d.glob("*.png")))} PNGs</li>'
        for d in lotes
    ) or "<li>Nenhum lote gerado ainda.</li>"

    idx_html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"/><title>Índice de Lotes · Ilustrações Chem Livre</title>
<style>
body{{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;max-width:820px;margin:40px auto;padding:0 20px;background:#F6F7F9;color:#0E1116}}
.card{{background:#fff;border:1px solid #E3E6EB;border-radius:16px;padding:24px;margin-top:20px}}
a{{color:#1F5FD1;text-decoration:none}} a:hover{{text-decoration:underline}}
li{{margin:10px 0}}
</style></head><body>
<h1>Ilustrações Científicas — Chem Livre</h1>
<p>Progresso da fila: <strong>{revisao + aprovadas} / {total}</strong> produzidas ({revisao} em revisão · {aprovadas} aprovadas · {total - revisao - aprovadas} pendentes).</p>
<div class="card"><h2>Lotes diários para revisão</h2><ul>{rows}</ul></div>
</body></html>"""
    (ROOT / "INDICE_GALERIAS.html").write_text(idx_html, encoding="utf-8")


def main():
    if len(sys.argv) < 2:
        update_index()
        print("Indice atualizado em docs/ilustracoes/INDICE_GALERIAS.html")
        return 0

    lote_dir = Path(sys.argv[1]).resolve()
    if not lote_dir.exists():
        print(f"Diretorio nao encontrado: {lote_dir}", file=sys.stderr)
        return 1

    svgs = sorted(lote_dir.glob("*.svg"))
    total_err = 0
    for svg in svgs:
        errs, warns = validate_svg(svg)
        status = "ERRO" if errs else ("AVISO" if warns else "OK")
        print(f"[{status}] {svg.name}")
        for e in errs:
            print(f"   ERRO: {e}")
            total_err += 1
        for w in warns:
            print(f"   AVISO: {w}")

    gal = build_gallery(lote_dir)
    print(f"\nGaleria gerada: {gal}")
    return 1 if total_err > 0 else 0


if __name__ == "__main__":
    sys.exit(main())
