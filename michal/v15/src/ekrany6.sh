# ekrany muru v15 (bez kodu): ekrany6.html -> tex/m6_{zam,roz,wdr}.png
T=$(mktemp -d); "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --user-data-dir=$T/p --window-size=2460,2172 --virtual-time-budget=6000 --screenshot=$T/e.png "file://$PWD/ekrany6.html" 2>/dev/null
python3 -c "
from PIL import Image
i=Image.open('$T/e.png').convert('RGB'); [i.crop((0,k*724,2460,k*724+724)).save(f'tex/m6_{n}.png') for k,n in enumerate(('zam','roz','wdr'))]; i.resize((1230,1086)).save('tex/m6_podglad.png')"
