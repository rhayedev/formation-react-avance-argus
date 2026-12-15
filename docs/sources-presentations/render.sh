#!/bin/bash
# usage: render.sh deck.pptx outdir
S=/root/.claude/skills/synced/0aa5bffa-4c79-431d-abcf-7f21c8dd564f_e8a9ee94-e1ff-4af3-9478-5dbfedf63798/pptx/scripts
rm -rf "$2"; mkdir -p "$2"; cp "$1" "$2/d.pptx"; cd "$2"
python3 $S/office/soffice.py --headless --convert-to pdf d.pptx >/dev/null 2>&1
pdftoppm -jpeg -r 60 d.pdf s
python3 $S/thumbnail.py d.pptx grid >/dev/null 2>&1
ls grid*
