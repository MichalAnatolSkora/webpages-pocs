B=/Applications/Blender.app/Contents/MacOS/Blender; mkdir -p g
r(){ nice -n 5 "$B" -b -t 4 --factory-startup --python-exit-code 1 --python mur.py -- "$@" > $2.log 2>&1 || echo "BLAD $2"; }
W=${1:-4800}; H=${2:-3000}; P=${3:-56}
STOI=1 BORDER=.27,.28,.89,.88 r kamera g/kamera 18 18 $W $H $P
STOI=1 BORDER=.20,.26,.90,.93 r sklep g/sklep 20 20 $W $H $P
STOI=1 SAM=1 BORDER=.24,.30,.89,.93 r teren g/teren 19 19 $W $H $P
STOI=1 BORDER=.25,.26,.84,.86 r glos g/glos 18 18 $W $H $P
r front g/front 0 0 $((W/2)) $((W/2*9/10)) $P
[ -f hi/sciana_000.png ] || r kamera hi/sciana 0 0 2560 1600 $P
echo KONIEC
