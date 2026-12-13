#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

XELATEX="/Library/TeX/texbin/xelatex"
MAKEINDEX="/Library/TeX/texbin/makeindex"
OUT_PDF="InterLab2027_AssocProf_Textbook_B5.pdf"

echo "=== [Pass 1/4] XeLaTeX initial pass ==="
"$XELATEX" -interaction=nonstopmode -halt-on-error main.tex

echo "=== [Pass 2/4] MakeIndex bilingual subject index ==="
if [ -f main.idx ]; then
  "$MAKEINDEX" main.idx
fi

echo "=== [Pass 3/4] XeLaTeX integrating TOC/LOF/LOT/Index ==="
"$XELATEX" -interaction=nonstopmode -halt-on-error main.tex

echo "=== [Pass 4/4] XeLaTeX final cross-references pass ==="
"$XELATEX" -interaction=nonstopmode -halt-on-error main.tex

cp -f main.pdf "$OUT_PDF"
echo "=== Build complete: $OUT_PDF ==="

if command -v pdfinfo >/dev/null 2>&1; then
  pdfinfo "$OUT_PDF" | grep -E "Pages|Page size|Title|Author" || true
fi
