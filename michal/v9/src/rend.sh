# rend.sh : jedna kolejka, wznawia od pierwszej brakujacej klatki, staje gdy malo miejsca na dysku
B=/Applications/Blender.app/Contents/MacOS/Blender
miejsce(){ while :; do w=$(df -g /System/Volumes/Data | tail -1 | awk '{print $4}'); [ "$w" -ge 6 ] && return; sleep 20; done; }
r(){ # out od do w h probki krok tryb ; porcje po 6 klatek, przed kazda czeka na miejsce na dysku
  o=$1; proby=0
  while :; do
    a=$2; while [ $a -le $3 ] && [ -s "$(printf '%s_%03d.png' $o $a)" ]; do a=$((a+$7)); done
    [ $a -gt $3 ] && return
    b=$((a+5*$7)); [ $b -gt $3 ] && b=$3
    proby=$((proby+1)); [ $proby -gt 40 ] && { echo "POMIJAM $o"; return; }
    miejsce; echo "$(date +%H:%M) $o $a-$b"
    nice -n 10 "$B" -b -t 4 --factory-startup --python-exit-code 1 --python mur.py -- $8 $o $a $b $4 $5 $6 $7 > $o.log 2>&1 || sleep 15
    python3 spr.py $o
  done
}
for k in kamera sklep teren glos; do r d/hole-$k 0 0 1600 1000 48 1 hole:$k; done
r d/teren 5 32 1600 1000 32 1 teren
r d/glos 1 32 1600 1000 32 1 glos
export N=72; r p2/proces 0 72 960 860 28 1 proces; unset N
r d2/kamera 0 18 1600 1000 36 1 kamera
r p2/kontakt 0 0 2560 1600 48 1 kontakt
export M=1
r m2/kamera 0 18 864 1152 32 1 kamera
for k in kamera sklep teren glos; do r m/hole-$k 0 0 864 1152 40 1 hole:$k; done
r m/glos 15 32 864 1152 32 1 glos
r p2/kontakt-m 0 0 864 1152 48 1 kontakt
unset M
export N=64; for k in kamera sklep teren glos; do r d2/$k-h 21 45 1600 1000 32 2 $k; done
export M=1; for k in kamera sklep teren glos; do r m2/$k-h 21 45 864 1152 32 2 $k; done; unset M; unset N
r hi/sciana 0 0 2560 1600 48 1 kamera
for k in kamera sklep teren glos; do r hi/$k 32 32 2560 1600 48 1 $k; done
echo KONIEC
